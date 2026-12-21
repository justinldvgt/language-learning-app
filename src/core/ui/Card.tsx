import type { ReactNode } from "react";

type CardProps = {
  children: ReactNode;
  className?: string;
};

/** A rounded glass panel. The basic container for content on every screen. */
export function Card({ children, className = "" }: CardProps) {
  return (
    <div
      className={`rounded-3xl glass p-5 ${className}`}
    >
      {children}
    </div>
  );
}
