"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface TopProgressBarProps {
  currentStep: number;
  totalSteps: number;
  progress: number;
  savedState: "idle" | "saving" | "saved";
  onClear: () => void;
}

export function TopProgressBar({
  currentStep,
  totalSteps,
  progress,
  savedState,
  onClear,
}: TopProgressBarProps) {
  const [isCondensed, setIsCondensed] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => {
      setIsCondensed(window.scrollY > 18);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-border/80 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80",
        isCondensed ? "pt-safe-top pb-2" : "pt-safe-top pb-3",
      )}
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-2 px-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-brand-navy">
            Step {Math.min(currentStep + 1, totalSteps)} of {totalSteps}
          </p>
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "text-xs",
                savedState === "saved"
                  ? "text-emerald-700"
                  : savedState === "saving"
                    ? "text-slate-500"
                    : "text-transparent",
              )}
              aria-live="polite"
            >
              {savedState === "saved" ? "Saved" : savedState === "saving" ? "Saving..." : "Saved"}
            </span>
            <div className="relative">
              <Button
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                variant="ghost"
                className="h-8 min-h-8 rounded-lg px-2 text-xs"
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                More
              </Button>
              {menuOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 top-9 z-50 w-40 rounded-xl border border-border bg-white p-1 shadow-soft"
                >
                  <button
                    role="menuitem"
                    type="button"
                    className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-surface-soft"
                    onClick={() => {
                      setMenuOpen(false);
                      onClear();
                    }}
                  >
                    Clear answers
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
        <Progress value={progress} className={cn(isCondensed ? "h-1.5" : "h-2")} />
      </div>
    </header>
  );
}
