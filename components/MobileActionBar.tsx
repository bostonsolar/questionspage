"use client";

import { Button } from "@/components/ui/button";

interface MobileActionBarProps {
  onBack: () => void;
  onNext: () => void;
  onContact: () => void;
  nextLabel: string;
  disableNext: boolean;
  disableBack?: boolean;
  hide?: boolean;
}

export function MobileActionBar({
  onBack,
  onNext,
  onContact,
  nextLabel,
  disableNext,
  disableBack,
  hide,
}: MobileActionBarProps) {
  if (hide) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-white/95 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-2 backdrop-blur md:hidden">
      <div className="mx-auto grid max-w-3xl grid-cols-[1fr_auto_1fr] items-center gap-2">
        <Button variant="outline" onClick={onBack} disabled={disableBack} className="w-full">
          Back
        </Button>
        <Button variant="ghost" onClick={onContact} className="h-11 min-h-11 rounded-full px-3 text-sm text-brand-navy">
          Contact
        </Button>
        <Button onClick={onNext} disabled={disableNext} className="w-full">
          {nextLabel}
        </Button>
      </div>
    </div>
  );
}
