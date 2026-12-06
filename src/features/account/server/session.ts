import "server-only";
import { createHash } from "node:crypto";
import { CompactEncrypt, compactDecrypt } from "jose";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { cache } from "react";
import * as oidc from "openid-client";
import type { Viewer } from "../experience";
import { authConfig } from "./config";
import { signInProvider } from "./oidc";

export const sessionCookie = "reeltone_stream_session";
export const attemptCookie = "reeltone_stream_signin";
type Timed = { expiresAt: number };
export type Attempt = Timed & { state: string; verifier: string; nonce: string };
type Session = Timed & { viewer: Viewer; subject: string; accessToken: string };

function key(secret: string) {
  return createHash("sha256").update(secret).digest();
}

export async function readCookie<T extends Timed>(name: string): Promise<T | undefined> {
  const value = (await cookies()).get(name)?.value;
  const config = authConfig();
  if (!value || !config) return;
  try {
    const { plaintext } = await compactDecrypt(value, key(config.secret), {
      keyManagementAlgorithms: ["dir"], contentEncryptionAlgorithms: ["A256GCM"],
    });
    const decoded = JSON.parse(new TextDecoder().decode(plaintext)) as { name: string; value: T };
    if (decoded.name === name && decoded.value.expiresAt > Date.now()) return decoded.value;
  } catch { /* Expired or invalid cookies require a new sign-in. */ }
}

export async function writeCookie(response: NextResponse, name: string, value: Timed) {
  const config = authConfig();
  if (!config) throw new Error("ReelTone Auth is unavailable");
  const payload = new TextEncoder().encode(JSON.stringify({ name, value }));
  const token = await new CompactEncrypt(payload).setProtectedHeader({ alg: "dir", enc: "A256GCM" }).encrypt(key(config.secret));
  response.cookies.set(name, token, {
    httpOnly: true, sameSite: "lax", secure: config.origin.protocol === "https:", path: "/",
    maxAge: Math.max(1, Math.floor((value.expiresAt - Date.now()) / 1000)),
  });
}

export const getViewer = cache(async () => {
  const session = await readCookie<Session>(sessionCookie);
  if (!session?.subject || !session.accessToken) return;
  try {
    await oidc.fetchUserInfo(await signInProvider(), session.accessToken, session.subject);
    return session.viewer;
  } catch { return undefined; }
});
