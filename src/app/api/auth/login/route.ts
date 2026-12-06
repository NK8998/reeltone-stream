import { NextRequest, NextResponse } from "next/server";
import * as oidc from "openid-client";
import { authConfig, streamOrigin } from "@/features/account/server/config";
import { signInProvider } from "@/features/account/server/oidc";
import { attemptCookie, writeCookie, type Attempt } from "@/features/account/server/session";
import { getMode } from "@/features/account/server/mode";

export async function GET(request: NextRequest) {
  const config = authConfig();
  const failure = () => NextResponse.redirect(new URL("/settings?auth=unavailable", streamOrigin(request.nextUrl)));
  if (!config || await getMode() === "demo") return failure();
  try {
    const attempt: Attempt = {
      state: oidc.randomState(), verifier: oidc.randomPKCECodeVerifier(), nonce: oidc.randomNonce(),
      expiresAt: Date.now() + 600000,
    };
    const destination = oidc.buildAuthorizationUrl(await signInProvider(), {
      redirect_uri: new URL("/api/auth/callback", config.origin).href,
      scope: "openid profile",
      prompt: "login",
      code_challenge: await oidc.calculatePKCECodeChallenge(attempt.verifier), code_challenge_method: "S256",
      state: attempt.state, nonce: attempt.nonce,
    });
    const response = NextResponse.redirect(destination);
    await writeCookie(response, attemptCookie, attempt);
    return response;
  } catch {
    return failure();
  }
}
