import type { Metadata } from "next";
import { authConfig } from "@/features/account/server/config";
import { getMode } from "@/features/account/server/mode";
import { getViewer } from "@/features/account/server/session";
import { Settings } from "@/features/account/settings";
import { CatalogPage } from "@/features/catalog/catalog-layout";

export const metadata: Metadata = { title: "Settings", robots: { index: false } };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ auth?: string }> }) {
  const [mode, query] = await Promise.all([getMode(), searchParams]);
  const viewer = mode === "live" ? await getViewer() : undefined;
  const authError = query.auth === "failed" ? "Sign-in could not be completed. Please try again."
    : query.auth === "unavailable" ? "ReelTone Auth is unavailable. Please try again." : undefined;
  return <CatalogPage name="Settings"><Settings mode={mode} viewer={viewer} canSignIn={Boolean(authConfig())} authError={authError} /></CatalogPage>;
}
