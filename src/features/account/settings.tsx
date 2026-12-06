"use client";

import { useState } from "react";
import { CircleUser, LogIn } from "lucide-react";
import { useLibrary, useLibraryActions } from "@/features/library/library";
import type { ExperienceMode, Viewer } from "./experience";
import styles from "./settings.module.css";

export function Settings({ mode, viewer, canSignIn, authError }: {
  mode: ExperienceMode; viewer?: Viewer; canSignIn: boolean; authError?: string;
}) {
  const { preferences, profile } = useLibrary();
  const { setPreference, setProfile } = useLibraryActions();
  const [notice, setNotice] = useState("");

  return (
    <div className={styles.settings}>
      <section id="account" aria-labelledby="account-heading">
        <div className={styles.accountHeader}>
          <span className={styles.accountIcon}><CircleUser size={22} aria-hidden="true" /></span>
          <h2 id="account-heading">Account</h2>
        </div>
        {mode === "live" ? <>
          {authError && <p className={styles.authError} role="alert">{authError}</p>}
          {viewer ? <>
            <p className={styles.accountIdentity}>Signed in as <strong>{viewer.name}</strong></p>
            <div className={styles.accountActions}>
              <a className={styles.accountAction} href="/api/auth/login">Switch account</a>
              <form method="post" action="/api/auth/logout"><button type="submit">Sign out of Stream</button></form>
            </div>
          </> : canSignIn
            ? <a className={styles.accountAction} href="/api/auth/login">
                <LogIn size={17} aria-hidden="true" /> Sign in with ReelTone
              </a>
            : !authError && <p className={styles.authError} role="status">ReelTone sign-in is unavailable.</p>}
          <p className={styles.accountNote}>My List, viewing progress, and preferences are saved in this browser.</p>
        </> : <>
          <p>Switch to Live to sign in with ReelTone.</p>
          <form key={profile} onSubmit={(event) => {
            event.preventDefault();
            setProfile(String(new FormData(event.currentTarget).get("name") ?? ""));
            setNotice("Demo profile saved.");
          }}>
            <label className={styles.textLabel}>
              Demo display name
              <input name="name" type="text" maxLength={40} defaultValue={profile ?? ""} placeholder="Guest" />
            </label>
            <button type="submit">Save demo profile</button>
            {profile && <button type="button" onClick={() => { setProfile(null); setNotice("Demo profile cleared."); }}>Clear demo profile</button>}
          </form>
          {notice && <p role="status">{notice}</p>}
        </> }
      </section>
      <section id="playback">
        <h2>Playback</h2>
        <label className={styles.textLabel}>
          Default viewing mode
          <select value={preferences.viewingMode} onChange={(event) => setPreference("viewingMode", event.target.value === "standard" ? "standard" : "cinema")}>
            <option value="cinema">Cinema Mode</option>
            <option value="standard">Standard view</option>
          </select>
        </label>
        <label className={styles.toggle}>
          <input type="checkbox" checked={preferences.autoplayNext} onChange={(event) => setPreference("autoplayNext", event.target.checked)} />
          Automatically play the next episode
        </label>
      </section>
      <section id="accessibility">
        <h2>Accessibility</h2>
        <label className={styles.textLabel}>Caption size
          <select value={preferences.captionSize} onChange={(event) => setPreference("captionSize", event.target.value === "large" ? "large" : "normal")}>
            <option value="normal">Standard</option><option value="large">Large</option>
          </select>
        </label>
        <label className={styles.toggle}>
          <input type="checkbox" checked={preferences.captionBackground} onChange={(event) => setPreference("captionBackground", event.target.checked)} />
          Show a background behind captions
        </label>
        <label className={styles.toggle}>
          <input type="checkbox" checked={preferences.reducedMotion} onChange={(event) => setPreference("reducedMotion", event.target.checked)} />
          Reduce interface motion
        </label>
      </section>
    </div>
  );
}
