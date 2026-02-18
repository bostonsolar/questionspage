import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "default" | "outline" | "ghost" | "secondary";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

const variants: Record<ButtonVariant, string> = {
  default:
    "bg-brand-orange text-white hover:bg-[#e86220] focus-visible:ring-brand-orange border border-transparent",
  outline:
    "bg-white text-foreground border border-border hover:bg-surface-soft focus-visible:ring-brand-navy",
  ghost:
    "bg-transparent text-foreground border border-transparent hover:bg-surface-soft focus-visible:ring-brand-navy",
  secondary:
    "bg-brand-navy text-white hover:bg-[#033b64] border border-transparent focus-visible:ring-brand-navy",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        "inline-flex h-11 min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        variants[variant],
        className,
      )}
      {...props}
    />
  ),
);
Button.displayName = "Button";
