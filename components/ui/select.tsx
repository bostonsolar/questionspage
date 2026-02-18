import { cn } from "@/lib/utils";

interface SelectProps {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  className?: string;
}

export function Select({
  id,
  value,
  onValueChange,
  options,
  placeholder,
  className,
}: SelectProps) {
  return (
    <select
      id={id}
      value={value}
      onChange={(event) => onValueChange(event.target.value)}
      className={cn(
        "h-12 w-full rounded-xl border border-border bg-white px-4 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy",
        className,
      )}
    >
      <option value="">{placeholder ?? "Select an option"}</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}
