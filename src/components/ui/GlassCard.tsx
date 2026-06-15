import type { HTMLAttributes, ReactNode } from "react";
import styles from "./GlassCard.module.css";

type GlassCardProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

export function GlassCard({ children, className, ...props }: GlassCardProps) {
  return (
    <div
      className={[styles.card, className].filter(Boolean).join(" ")}
      {...props}
    >
      {children}
    </div>
  );
}
