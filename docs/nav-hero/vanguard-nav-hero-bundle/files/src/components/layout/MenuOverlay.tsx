// src/components/layout/MenuOverlay.tsx
"use client";

import { useEffect, useRef } from "react";
import { SITE } from "@/lib/site";
import styles from "./MenuOverlay.module.css";

type Props = { open: boolean; onClose: () => void };

export function MenuOverlay({ open, onClose }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const firstRef = useRef<HTMLAnchorElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    restoreRef.current = document.activeElement as HTMLElement;
    document.body.style.overflow = "hidden";
    firstRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const f = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])',
      );
      if (f.length === 0) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      restoreRef.current?.focus();
    };
  }, [open, onClose]);

  return (
    <div
      id="menu-overlay"
      className={[styles.overlay, open ? styles.open : ""].join(" ")}
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      aria-hidden={!open}
    >
      <div className={styles.topbar}>
        <span className={styles.wordmark}>{SITE.wordmark}</span>
        <button type="button" className={styles.close} onClick={onClose}>
          <span>Close</span>
          <svg
            viewBox="0 0 12 12"
            width="12"
            height="12"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M1 1l10 10M11 1L1 11"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="square"
            />
          </svg>
        </button>
      </div>

      <div ref={panelRef} className={styles.panel}>
        <nav className={styles.nav} aria-label="Primary">
          <ul>
            {SITE.nav.map((l, i) => (
              <li key={l.href}>
                <a
                  ref={i === 0 ? firstRef : undefined}
                  href={l.href}
                  className={styles.navLink}
                  onClick={onClose}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.contact}>
          <p className={styles.contactLabel}>Contact</p>
          <a href={`mailto:${SITE.social.email}`}>{SITE.social.email}</a>
          <a
            href={SITE.social.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn
          </a>
          <a href={SITE.social.resumeEn} download>
            Résumé — EN
          </a>
          <a href={SITE.social.resumeEs} download>
            CV — ES
          </a>
          <p className={styles.avail}>
            Remote-ready · Costa Rica (GMT-6) · ES/EN
          </p>
        </div>
      </div>
    </div>
  );
}

export default MenuOverlay;
