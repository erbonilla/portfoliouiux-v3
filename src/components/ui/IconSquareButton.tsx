// src/components/ui/IconSquareButton.tsx
import type { ButtonHTMLAttributes } from "react";
import styles from "./IconSquareButton.module.css";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Required accessible name — this control is icon-only (design system §29.1). */
  label: string;
};

export function IconSquareButton({ label, className, ...props }: Props) {
  return (
    <button
      type="button"
      aria-label={label}
      className={[styles.button, className].filter(Boolean).join(" ")}
      {...props}
    >
      <svg
        viewBox="0 0 12 12"
        width="12"
        height="12"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M6 1v10M1 6h10"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="square"
        />
      </svg>
    </button>
  );
}

export default IconSquareButton;
