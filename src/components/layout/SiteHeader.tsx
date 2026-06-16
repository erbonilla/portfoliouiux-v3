// src/components/layout/SiteHeader.tsx
"use client";

import { useState } from "react";
import { SITE } from "@/lib/site";
import { ActionButton } from "@/components/ui/ActionButton";
import { IconSquareButton } from "@/components/ui/IconSquareButton";
import { MenuOverlay } from "./MenuOverlay";
import styles from "./SiteHeader.module.css";

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className={styles.header}>
        <div className={styles.bar}>
          <a
            href="#hero"
            className={styles.wordmark}
            aria-label={`${SITE.wordmark} home`}
          >
            {SITE.wordmark}
          </a>

          <button
            type="button"
            className={styles.menuTrigger}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls="menu-overlay"
            onClick={() => setOpen(true)}
          >
            <span>Menu</span>
            <span className={styles.bars} aria-hidden="true">
              <span />
              <span />
            </span>
          </button>

          <div className={styles.actions}>
            <ActionButton href={SITE.cta.href} className={styles.ctaDesktop}>
              {SITE.cta.label}
            </ActionButton>
            <IconSquareButton label="Open menu" onClick={() => setOpen(true)} />
          </div>
        </div>
      </header>

      <MenuOverlay open={open} onClose={() => setOpen(false)} />
    </>
  );
}

export default SiteHeader;
