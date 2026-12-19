import type { ReactNode } from "react";

type CardProps = {
  children: ReactNode;
  className?: string;
};

/** A white rounded box. The basic container for content on every screen. */
export function Card({ children, className = "" }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900 ${className}`}
    >
      {children}
    </div>
  );
}
