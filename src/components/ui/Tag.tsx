import type { HTMLAttributes, ReactNode } from "react";
import styles from "./Tag.module.css";

type TagProps = HTMLAttributes<HTMLSpanElement> & {
  children: ReactNode;
};

export function Tag({ children, className, ...props }: TagProps) {
  return (
    <span
      className={[styles.tag, className].filter(Boolean).join(" ")}
      {...props}
    >
      {children}
    </span>
  );
}
