import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";
import styles from "./Button.module.css";

type ButtonBaseProps = {
  children: ReactNode;
  iconLeading?: ReactNode;
  iconTrailing?: ReactNode;
};

type ButtonAsButton = ButtonBaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: never;
  };

type ButtonAsAnchor = ButtonBaseProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

const isAnchorButton = (
  props: ButtonAsButton | ButtonAsAnchor,
): props is ButtonAsAnchor => typeof props.href === "string";

export function Button(props: ButtonAsButton | ButtonAsAnchor) {
  const { children, iconLeading, iconTrailing, className } = props;
  const classNames = [styles.button, className].filter(Boolean).join(" ");

  if (isAnchorButton(props)) {
    const anchorProps = { ...props };
    delete anchorProps.children;
    delete anchorProps.iconLeading;
    delete anchorProps.iconTrailing;
    delete anchorProps.className;

    return (
      <a className={classNames} {...anchorProps}>
        {iconLeading}
        <span>{children}</span>
        {iconTrailing}
      </a>
    );
  }

  const buttonProps = { ...props };
  delete buttonProps.children;
  delete buttonProps.iconLeading;
  delete buttonProps.iconTrailing;
  delete buttonProps.className;

  return (
    <button className={classNames} {...buttonProps}>
      {iconLeading}
      <span>{children}</span>
      {iconTrailing}
    </button>
  );
}
