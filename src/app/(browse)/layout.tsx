import type { ReactNode } from "react";
import { getMode } from "@/features/account/server/mode";
import { getViewer } from "@/features/account/server/session";
import { Navigation } from "@/components/navigation";

export default async function BrowseLayout({ children, modal }: { children: ReactNode; modal: ReactNode }) {
  const mode = await getMode();
  const viewer = mode === "live" ? await getViewer() : undefined;
  return (
    <>
      <Navigation mode={mode} viewer={viewer} />
      <main id="main-content" tabIndex={-1}>{children}</main>
      {modal}
    </>
  );
}
