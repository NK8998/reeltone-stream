"use client";

import { usePathname } from "next/navigation";
import { useRef } from "react";
import type { ExperienceMode } from "./experience";
import styles from "./mode-switch.module.css";

export function ModeSwitch({ mode }: { mode: ExperienceMode }) {
  const path = usePathname();
  const next = useRef<HTMLInputElement>(null);
  return <form className={styles.switch} method="post" action="/api/mode" aria-label="Viewing mode"
    onSubmit={() => { if (next.current) next.current.value = path + window.location.search; }}>
    <input type="hidden" name="next" ref={next} value={path} />
    {(["live", "demo"] as const).map((option) => {
      const label = option === "live" ? "Live" : "Demo";
      return option === mode
        ? <span key={option} aria-current="true">{label}</span>
        : <button key={option} type="submit" name="mode" value={option} aria-label={`Switch to ${label}`}>{label}</button>;
    })}
  </form>;
}
