"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

type ToastVariant = "default" | "error";

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  toast: (opts: { title: string; description?: string; variant?: ToastVariant }) => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<ToastItem[]>([]);

  const toast = React.useCallback(
    ({ title, description, variant = "default" }: { title: string; description?: string; variant?: ToastVariant }) => {
      const id = Math.random().toString(36).slice(2);
      setItems((prev) => [...prev, { id, title, description, variant }]);
      window.setTimeout(() => {
        setItems((prev) => prev.filter((item) => item.id !== id));
      }, 3200);
    },
    [],
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] right-3 z-[90] grid max-w-[calc(100%-1.5rem)] gap-2 md:bottom-4 md:max-w-sm"
      >
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              "rounded-xl border bg-white px-4 py-3 shadow-soft",
              item.variant === "error" ? "border-red-300" : "border-border",
            )}
          >
            <p className="text-sm font-semibold text-foreground">{item.title}</p>
            {item.description ? <p className="text-sm text-muted">{item.description}</p> : null}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = React.useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }

  return context;
}

export function Toaster() {
  return null;
}
