// src/components/ui/UnderlineLink.tsx
import type { AnchorHTMLAttributes, ReactNode } from "react";
import styles from "./UnderlineLink.module.css";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { children: ReactNode };

export function UnderlineLink({ children, className, ...props }: Props) {
  return (
    <a
      className={[styles.link, className].filter(Boolean).join(" ")}
      {...props}
    >
      <span className={styles.text}>{children}</span>
      <span className={styles.rule} aria-hidden="true">
        <span className={styles.out} />
        <span className={styles.in} />
      </span>
    </a>
  );
}

export default UnderlineLink;
