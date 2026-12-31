import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
};

const variantClasses = {
  primary: "gel text-stone-950",
  secondary:
    "border border-stone-300 glass-field text-stone-800 dark:border-white/20 dark:text-stone-100",
};

/** Shared button. Large tap target (min 48px high) for phones. */
export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`min-h-12 rounded-2xl px-5 font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 disabled:opacity-50 ${variantClasses[variant]} ${className}`}
      {...props}
    />
  );
}

/** The Start button of a mode. On phones it stays at the bottom of the screen while the page above it is longer. */
export function StartButton({ className = "", ...props }: ButtonProps) {
  return <Button className={`w-full max-sm:enabled:sticky max-sm:bottom-[max(0.75rem,env(safe-area-inset-bottom))] max-sm:z-5 ${className}`} {...props} />;
}
