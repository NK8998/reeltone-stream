import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import type { ExperienceMode } from "../experience";

export const modeCookie = "reeltone_stream_mode";

export const getMode = cache(async (): Promise<ExperienceMode> => {
  const value = (await cookies()).get(modeCookie)?.value;
  if (value === "live" || value === "demo") return value;
  return process.env.REELTONE_SERVER_URL ? "live" : "demo";
});
