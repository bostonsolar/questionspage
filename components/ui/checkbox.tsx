import * as React from "react";
import { cn } from "@/lib/utils";

interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      type="checkbox"
      className={cn(
        "h-5 w-5 rounded border border-border accent-[var(--brand-orange)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy",
        className,
      )}
      {...props}
    />
  ),
);
Checkbox.displayName = "Checkbox";
