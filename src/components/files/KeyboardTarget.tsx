import type { CSSProperties, KeyboardEvent, ReactNode } from "react";

interface KeyboardTargetProps {
  children: ReactNode;
  style?: CSSProperties;
}

export default function KeyboardTarget({ children, style }: KeyboardTargetProps) {
  const onKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    event.currentTarget.click();
  };

  return (
    <span role="button" tabIndex={0} style={style} onKeyDown={onKeyDown}>
      {children}
    </span>
  );
}
