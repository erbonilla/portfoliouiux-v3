// src/components/ui/ActionButton.tsx
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";
import styles from "./ActionButton.module.css";

function Plus() {
  return (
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
  );
}

type Base = { children: ReactNode; iconLeading?: never };
type AsButton = Base &
  ButtonHTMLAttributes<HTMLButtonElement> & { href?: never };
type AsAnchor = Base &
  AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

const isAnchor = (p: AsButton | AsAnchor): p is AsAnchor =>
  typeof (p as AsAnchor).href === "string";

export function ActionButton(props: AsButton | AsAnchor) {
  const { children, className } = props;
  const cls = [styles.button, className].filter(Boolean).join(" ");

  const inner = (
    <span className={styles.inner}>
      <span className={styles.iconLead} aria-hidden="true">
        <Plus />
      </span>
      <span className={styles.label}>{children}</span>
      <span className={styles.iconTrail} aria-hidden="true">
        <Plus />
      </span>
    </span>
  );

  if (isAnchor(props)) {
    const rest = { ...props };
    delete (rest as Partial<AsAnchor>).children;
    delete (rest as Partial<AsAnchor>).className;
    return (
      <a className={cls} {...rest}>
        {inner}
      </a>
    );
  }
  const rest = { ...props };
  delete (rest as Partial<AsButton>).children;
  delete (rest as Partial<AsButton>).className;
  return (
    <button className={cls} {...rest}>
      {inner}
    </button>
  );
}

export default ActionButton;
