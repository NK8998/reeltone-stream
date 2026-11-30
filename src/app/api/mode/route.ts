import { NextRequest, NextResponse } from "next/server";
import { returnPath, streamOrigin } from "@/features/account/server/config";
import { modeCookie } from "@/features/account/server/mode";

export async function POST(request: NextRequest) {
  const origin = streamOrigin(request.nextUrl);
  if (request.headers.get("origin") !== origin.origin) return new NextResponse(null, { status: 403 });
  const data = await request.formData();
  const mode = data.get("mode");
  if (mode !== "live" && mode !== "demo") return new NextResponse(null, { status: 400 });
  const next = data.get("next");
  const response = NextResponse.redirect(new URL(returnPath(typeof next === "string" ? next : null, "/"), origin), 303);
  response.cookies.set(modeCookie, mode, {
    httpOnly: true, sameSite: "lax", secure: origin.protocol === "https:", path: "/", maxAge: 365 * 86400,
  });
  return response;
}
