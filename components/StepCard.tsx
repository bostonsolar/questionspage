import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StepCardProps {
  stepNumber: number;
  title: string;
  summary: string;
  isActive: boolean;
  isCompleted: boolean;
  onExpand: () => void;
  children?: React.ReactNode;
}

export function StepCard({
  stepNumber,
  title,
  summary,
  isActive,
  isCompleted,
  onExpand,
  children,
}: StepCardProps) {
  if (!isActive) {
    return (
      <button
        type="button"
        onClick={onExpand}
        className="flex w-full items-center justify-between rounded-2xl border border-border bg-white px-4 py-4 text-left shadow-soft transition-colors hover:bg-surface-soft"
      >
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-navy">Step {stepNumber}</p>
          <p className="truncate text-sm font-semibold text-foreground">{title}</p>
          <p className="truncate text-sm text-muted">{summary}</p>
        </div>
        <span
          aria-hidden="true"
          className={cn(
            "ml-3 inline-flex h-6 min-h-6 w-6 items-center justify-center rounded-full border text-xs",
            isCompleted
              ? "border-brand-orange bg-orange-50 text-brand-orange"
              : "border-border text-muted",
          )}
        >
          {isCompleted ? "✓" : stepNumber}
        </span>
      </button>
    );
  }

  return (
    <Card className="border-brand-navy/20">
      <CardHeader className="pb-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-navy">Step {stepNumber}</p>
        <CardTitle className="text-[1.05rem] leading-tight text-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
