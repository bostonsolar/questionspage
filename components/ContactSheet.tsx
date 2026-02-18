"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";

interface ContactSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ContactSheet({ open, onOpenChange }: ContactSheetProps) {
  const { toast } = useToast();
  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [bestTime, setBestTime] = React.useState("");

  const submitRequest = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const payload = {
      type: "request_call",
      name,
      phone,
      bestTime,
      createdAt: new Date().toISOString(),
    };

    console.log(payload);
    toast({ title: "Request received", description: "We’ll reach out at your preferred time." });
    setName("");
    setPhone("");
    setBestTime("");
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="md:max-w-lg md:rounded-2xl">
        <SheetHeader>
          <SheetTitle>Contact Boston Solar</SheetTitle>
          <SheetDescription>
            Need help now? Reach us directly or send a quick call request below.
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={submitRequest}
          className="mt-2 space-y-3 rounded-2xl border border-brand-orange/40 bg-orange-50 p-4"
        >
          <p className="text-base font-semibold text-foreground">Request a call</p>
          <p className="text-sm text-muted">Share your details and our team will call you back.</p>
          <label className="grid gap-1 text-sm">
            <span className="font-medium text-foreground">Name</span>
            <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" />
          </label>
          <label className="grid gap-1 text-sm">
            <span className="font-medium text-foreground">Phone</span>
            <Input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="(617) 555-1234"
              inputMode="tel"
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span className="font-medium text-foreground">Best time to call</span>
            <Input
              value={bestTime}
              onChange={(event) => setBestTime(event.target.value)}
              placeholder="Weekdays after 5pm"
            />
          </label>
          <Button type="submit" className="w-full">
            Send call request
          </Button>
        </form>

        <div className="mt-4 space-y-2 rounded-xl border border-border bg-surface-soft p-4">
          <a
            href="tel:+16178581645"
            className="block rounded-lg border border-border bg-white px-4 py-3 text-base font-semibold text-brand-navy"
          >
            Call now: (617) 858-1645
          </a>
          <a
            href="mailto:insidesales@bostonsolar.us"
            className="block rounded-lg border border-border bg-white px-4 py-3 text-base font-semibold text-brand-navy"
          >
            Email: insidesales@bostonsolar.us
          </a>
        </div>
      </SheetContent>
    </Sheet>
  );
}
