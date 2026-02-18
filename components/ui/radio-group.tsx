import * as React from "react";
import { cn } from "@/lib/utils";

interface RadioGroupProps {
  value: string;
  onValueChange: (value: string) => void;
  options: string[];
  name: string;
  className?: string;
}

export function RadioGroup({ value, onValueChange, options, name, className }: RadioGroupProps) {
  return (
    <div className={cn("grid gap-2", className)} role="radiogroup" aria-label={name}>
      {options.map((option) => {
        const id = `${name}-${option}`;
        const checked = value === option;
        return (
          <label
            key={option}
            htmlFor={id}
            className={cn(
              "flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-base transition-colors",
              checked
                ? "border-brand-orange bg-orange-50 text-foreground"
                : "border-border bg-white hover:bg-surface-soft",
            )}
          >
            <input
              id={id}
              name={name}
              type="radio"
              value={option}
              checked={checked}
              onChange={(event) => onValueChange(event.target.value)}
              className="h-4 w-4 accent-[var(--brand-orange)]"
            />
            <span>{option}</span>
          </label>
        );
      })}
    </div>
  );
}

export function RadioGroupItem() {
  return null;
}
