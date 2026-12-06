import { NextRequest, NextResponse } from "next/server";
import * as oidc from "openid-client";
import { authConfig, streamOrigin } from "@/features/account/server/config";
import { signInProvider } from "@/features/account/server/oidc";
import { attemptCookie, readCookie, sessionCookie, writeCookie, type Attempt } from "@/features/account/server/session";

export async function GET(request: NextRequest) {
  const origin = streamOrigin(request.nextUrl);
  const failure = NextResponse.redirect(new URL("/settings?auth=failed", origin));
  failure.cookies.delete(attemptCookie);
  const config = authConfig();
  const attempt = await readCookie<Attempt>(attemptCookie);
  if (!config || !attempt) return failure;

  try {
    const provider = await signInProvider();
    const callback = new URL("/api/auth/callback" + request.nextUrl.search, config.origin);
    const tokens = await oidc.authorizationCodeGrant(provider, callback, {
      pkceCodeVerifier: attempt.verifier, expectedState: attempt.state, expectedNonce: attempt.nonce, idTokenExpected: true,
    });
    const claims = tokens.claims();
    if (!claims || !tokens.access_token) return failure;
    const profile = await oidc.fetchUserInfo(provider, tokens.access_token, claims.sub).catch(() => claims);
    const name = typeof profile.preferred_username === "string" ? profile.preferred_username.trim().slice(0, 80) : "";
    const session = { viewer: { name: name || "Viewer" }, subject: claims.sub, accessToken: tokens.access_token,
      expiresAt: Date.now() + Math.min(tokens.expires_in ?? 3600, 3600) * 1000 };
    const response = NextResponse.redirect(new URL("/settings", origin));
    response.cookies.delete(attemptCookie);
    await writeCookie(response, sessionCookie, session);
    return response;
  } catch {
    return failure;
  }
}
