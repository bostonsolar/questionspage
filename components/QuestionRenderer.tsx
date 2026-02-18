"use client";

import * as React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { RadioGroup } from "@/components/ui/radio-group";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { dayOptions, financeOptions, leadSourceOptions, usageChangeOptions } from "@/lib/questions";
import { AnswerField, Answers, ErrorMap, WarningMap } from "@/lib/types";
import { cn } from "@/lib/utils";

declare global {
  interface Window {
    google?: any;
  }
}

interface QuestionRendererProps {
  step: number;
  answers: Answers;
  errors: ErrorMap;
  warnings: WarningMap;
  onChange: <K extends AnswerField>(field: K, value: Answers[K]) => void;
  onBlur: (field: AnswerField) => void;
  onEnterAdvance: () => void;
}

interface PlaceSuggestion {
  description: string;
  placeId: string;
}

function Message({ error, warning }: { error?: string; warning?: string }) {
  return (
    <p className="min-h-5 pt-1 text-sm" role="status" aria-live="polite">
      {error ? <span className="text-red-600">{error}</span> : null}
      {!error && warning ? <span className="text-amber-700">{warning}</span> : null}
      {!error && !warning ? <span className="text-transparent">.</span> : null}
    </p>
  );
}

function handleEnter(
  event: React.KeyboardEvent<HTMLInputElement>,
  onEnterAdvance: () => void,
  blocked: boolean,
) {
  if (event.key !== "Enter") return;
  event.preventDefault();
  if (!blocked) onEnterAdvance();
}

function composeManualAddress(values: {
  streetLine1: string;
  streetLine2: string;
  city: string;
  state: string;
  zipCode: string;
}) {
  const line = [values.streetLine1.trim(), values.streetLine2.trim()].filter(Boolean).join(", ");
  const region = [values.city.trim(), values.state.trim().toUpperCase(), values.zipCode.trim()]
    .filter(Boolean)
    .join(" ");

  return [line, region].filter(Boolean).join(", ");
}

function loadGoogleMapsPlacesScript(apiKey: string): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.google?.maps?.places) return Promise.resolve();

  const existing = document.getElementById("google-maps-places-js") as HTMLScriptElement | null;
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Google script failed")));
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.id = "google-maps-places-js";
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Unable to load Google Maps script."));
    document.head.appendChild(script);
  });
}

export function QuestionRenderer({
  step,
  answers,
  errors,
  warnings,
  onChange,
  onBlur,
  onEnterAdvance,
}: QuestionRendererProps) {
  const googleMapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
  const [suggestions, setSuggestions] = React.useState<PlaceSuggestion[]>([]);
  const [mapsReady, setMapsReady] = React.useState(false);
  const [mapsError, setMapsError] = React.useState("");
  const autocompleteRef = React.useRef<any>(null);
  const placesRef = React.useRef<any>(null);

  React.useEffect(() => {
    if (step !== 0 || answers.addressMode !== "lookup") return;

    if (!googleMapsApiKey) {
      setMapsError("Google lookup is unavailable right now. You can add your address manually.");
      setMapsReady(false);
      return;
    }

    let mounted = true;
    loadGoogleMapsPlacesScript(googleMapsApiKey)
      .then(() => {
        if (!mounted || !window.google?.maps?.places) return;
        autocompleteRef.current = new window.google.maps.places.AutocompleteService();
        const serviceNode = document.createElement("div");
        placesRef.current = new window.google.maps.places.PlacesService(serviceNode);
        setMapsReady(true);
        setMapsError("");
      })
      .catch(() => {
        if (!mounted) return;
        setMapsError("Google lookup is unavailable right now. You can add your address manually.");
      });

    return () => {
      mounted = false;
    };
  }, [step, answers.addressMode, googleMapsApiKey]);

  React.useEffect(() => {
    if (step !== 0 || answers.addressMode !== "lookup") return;

    const query = answers.addressSearch.trim();
    if (!mapsReady || !autocompleteRef.current || query.length < 3) {
      setSuggestions([]);
      return;
    }

    const timer = window.setTimeout(() => {
      autocompleteRef.current.getPlacePredictions(
        {
          input: query,
          componentRestrictions: { country: "us" },
          types: ["address"],
        },
        (predictions: any[] | null, status: string) => {
          if (!predictions || status !== "OK") {
            setSuggestions([]);
            return;
          }

          setSuggestions(
            predictions.slice(0, 5).map((prediction) => ({
              description: prediction.description,
              placeId: prediction.place_id,
            })),
          );
        },
      );
    }, 200);

    return () => window.clearTimeout(timer);
  }, [step, answers.addressMode, answers.addressSearch, mapsReady]);

  const applyManualAddress = (patch: Partial<Pick<Answers, "streetLine1" | "streetLine2" | "city" | "state" | "zipCode">>) => {
    const next = {
      streetLine1: patch.streetLine1 ?? answers.streetLine1,
      streetLine2: patch.streetLine2 ?? answers.streetLine2,
      city: patch.city ?? answers.city,
      state: patch.state ?? answers.state,
      zipCode: patch.zipCode ?? answers.zipCode,
    };

    if (patch.streetLine1 !== undefined) onChange("streetLine1", patch.streetLine1);
    if (patch.streetLine2 !== undefined) onChange("streetLine2", patch.streetLine2);
    if (patch.city !== undefined) onChange("city", patch.city);
    if (patch.state !== undefined) onChange("state", patch.state);
    if (patch.zipCode !== undefined) onChange("zipCode", patch.zipCode);

    onChange("streetAddress", composeManualAddress(next));
  };

  const selectSuggestion = (suggestion: PlaceSuggestion) => {
    const service = placesRef.current;
    if (!service) {
      onChange("addressSearch", suggestion.description);
      onChange("streetAddress", suggestion.description);
      setSuggestions([]);
      onBlur("streetAddress");
      return;
    }

    service.getDetails(
      {
        placeId: suggestion.placeId,
        fields: ["formatted_address", "address_components"],
      },
      (place: any, status: string) => {
        const baseAddress = place?.formatted_address || suggestion.description;
        onChange("addressSearch", baseAddress);
        onChange("streetAddress", baseAddress);

        const components: any[] = place?.address_components ?? [];
        const byType = (type: string) => components.find((component) => component.types?.includes(type));

        const streetNumber = byType("street_number")?.long_name ?? "";
        const route = byType("route")?.long_name ?? "";
        const locality =
          byType("locality")?.long_name ??
          byType("postal_town")?.long_name ??
          byType("sublocality")?.long_name ??
          "";
        const stateShort = byType("administrative_area_level_1")?.short_name ?? "";
        const zip = byType("postal_code")?.long_name ?? "";

        const parsedStreet = [streetNumber, route].filter(Boolean).join(" ");
        if (parsedStreet) onChange("streetLine1", parsedStreet);
        if (locality) onChange("city", locality);
        if (stateShort) onChange("state", stateShort);
        if (zip) onChange("zipCode", zip);

        setSuggestions([]);
        onBlur("streetAddress");
        if (status !== "OK") {
          // Keep the selected description even if details are incomplete.
        }
      },
    );
  };

  switch (step) {
    case 0:
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              className={cn(
                "min-h-11 rounded-xl border px-3 py-2 text-sm font-semibold",
                answers.addressMode === "lookup"
                  ? "border-brand-orange bg-orange-50 text-foreground"
                  : "border-border bg-white text-muted",
              )}
              onClick={() => {
                onChange("addressMode", "lookup");
                onChange("addressSearch", answers.streetAddress || answers.addressSearch);
                onBlur("addressMode");
              }}
            >
              Google Maps lookup
            </button>
            <button
              type="button"
              className={cn(
                "min-h-11 rounded-xl border px-3 py-2 text-sm font-semibold",
                answers.addressMode === "manual"
                  ? "border-brand-orange bg-orange-50 text-foreground"
                  : "border-border bg-white text-muted",
              )}
              onClick={() => {
                onChange("addressMode", "manual");
                onChange("addressSearch", "");
                applyManualAddress({});
                onBlur("addressMode");
              }}
            >
              Add manually
            </button>
          </div>

          {answers.addressMode === "lookup" ? (
            <div className="relative">
              <label htmlFor="addressSearch" className="mb-1 block text-sm font-medium text-foreground">
                Search your address
              </label>
              <Input
                id="addressSearch"
                autoComplete="street-address"
                value={answers.addressSearch}
                onChange={(event) => {
                  const value = event.target.value;
                  onChange("addressSearch", value);
                  onChange("streetAddress", value);
                }}
                onBlur={() => onBlur("streetAddress")}
                aria-invalid={Boolean(errors.streetAddress)}
                placeholder="Start typing your address"
                onKeyDown={(event) => {
                  if (event.key === "Enter" && suggestions.length > 0) {
                    event.preventDefault();
                    selectSuggestion(suggestions[0]);
                    return;
                  }
                  handleEnter(event, onEnterAdvance, Boolean(errors.streetAddress));
                }}
              />
              {suggestions.length > 0 ? (
                <ul className="absolute z-20 mt-1 w-full overflow-hidden rounded-xl border border-border bg-white shadow-soft">
                  {suggestions.map((suggestion) => (
                    <li key={suggestion.placeId}>
                      <button
                        type="button"
                        className="w-full border-b border-border px-4 py-3 text-left text-sm hover:bg-surface-soft"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => selectSuggestion(suggestion)}
                      >
                        {suggestion.description}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
              <Message error={errors.streetAddress} />
              {mapsError ? <p className="text-sm text-muted">{mapsError}</p> : null}
            </div>
          ) : (
            <div className="space-y-2 rounded-xl border border-border bg-surface-soft p-3">
              <label className="grid gap-1 text-sm">
                <span className="font-medium text-foreground">Street address</span>
                <Input
                  value={answers.streetLine1}
                  onChange={(event) => applyManualAddress({ streetLine1: event.target.value })}
                  onBlur={() => onBlur("streetLine1")}
                  placeholder="123 Main St"
                  aria-invalid={Boolean(errors.streetLine1)}
                />
                <Message error={errors.streetLine1} />
              </label>

              <label className="grid gap-1 text-sm">
                <span className="font-medium text-foreground">Apartment, suite, etc. (optional)</span>
                <Input
                  value={answers.streetLine2}
                  onChange={(event) => applyManualAddress({ streetLine2: event.target.value })}
                  onBlur={() => onBlur("streetLine2")}
                  placeholder="Unit 2B"
                />
                <Message error={errors.streetLine2} />
              </label>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <label className="grid gap-1 text-sm sm:col-span-2">
                  <span className="font-medium text-foreground">City</span>
                  <Input
                    value={answers.city}
                    onChange={(event) => applyManualAddress({ city: event.target.value })}
                    onBlur={() => onBlur("city")}
                    placeholder="Boston"
                    aria-invalid={Boolean(errors.city)}
                  />
                  <Message error={errors.city} />
                </label>

                <label className="grid gap-1 text-sm">
                  <span className="font-medium text-foreground">State</span>
                  <Input
                    value={answers.state}
                    onChange={(event) => applyManualAddress({ state: event.target.value.toUpperCase() })}
                    onBlur={() => onBlur("state")}
                    placeholder="MA"
                    maxLength={2}
                    aria-invalid={Boolean(errors.state)}
                  />
                  <Message error={errors.state} />
                </label>
              </div>

              <label className="grid gap-1 text-sm sm:max-w-[12rem]">
                <span className="font-medium text-foreground">ZIP code</span>
                <Input
                  value={answers.zipCode}
                  onChange={(event) => applyManualAddress({ zipCode: event.target.value })}
                  onBlur={() => onBlur("zipCode")}
                  placeholder="02110"
                  inputMode="numeric"
                  aria-invalid={Boolean(errors.zipCode)}
                />
                <Message error={errors.zipCode} />
              </label>
            </div>
          )}
        </div>
      );

    case 1:
      return (
        <div>
          <label htmlFor="fullName" className="mb-1 block text-sm font-medium text-foreground">
            Full name
          </label>
          <Input
            id="fullName"
            autoComplete="name"
            value={answers.fullName}
            onChange={(event) => onChange("fullName", event.target.value)}
            onBlur={() => onBlur("fullName")}
            aria-invalid={Boolean(errors.fullName)}
            placeholder="Your name"
            onKeyDown={(event) => handleEnter(event, onEnterAdvance, Boolean(errors.fullName))}
          />
          <Message error={errors.fullName} />
        </div>
      );

    case 2:
      return (
        <div>
          <label htmlFor="phone" className="mb-1 block text-sm font-medium text-foreground">
            Best phone number
          </label>
          <Input
            id="phone"
            autoComplete="tel-national"
            inputMode="tel"
            value={answers.phone}
            onChange={(event) => onChange("phone", event.target.value)}
            onBlur={() => onBlur("phone")}
            aria-invalid={Boolean(errors.phone)}
            placeholder="(617) 555-1234"
            onKeyDown={(event) => handleEnter(event, onEnterAdvance, Boolean(errors.phone))}
          />
          <Message error={errors.phone} />
        </div>
      );

    case 3:
      return (
        <div>
          <RadioGroup
            name="ownsProperty"
            value={answers.ownsProperty}
            options={["Yes", "No"]}
            onValueChange={(value) => {
              onChange("ownsProperty", value as Answers["ownsProperty"]);
              onBlur("ownsProperty");
            }}
          />
          <Message error={errors.ownsProperty} />
        </div>
      );

    case 4:
      return (
        <div>
          <label htmlFor="roofAge" className="mb-1 block text-sm font-medium text-foreground">
            Roof age
          </label>
          <Select
            id="roofAge"
            value={answers.roofAge}
            onValueChange={(value) => {
              onChange("roofAge", value as Answers["roofAge"]);
              onBlur("roofAge");
            }}
            options={["0-5", "6-10", "11-15", "16-20", "21+", "Not sure"]}
            placeholder="Choose an option"
          />
          <Message error={errors.roofAge} />
        </div>
      );

    case 5:
      return (
        <div>
          <RadioGroup
            name="treeSunlight"
            value={answers.treeSunlight}
            options={["Yes", "Maybe", "No", "Not applicable"]}
            onValueChange={(value) => {
              onChange("treeSunlight", value as Answers["treeSunlight"]);
              onBlur("treeSunlight");
            }}
          />
          <Message error={errors.treeSunlight} />
        </div>
      );

    case 6:
      return (
        <div>
          <label htmlFor="panelPlacementPreferences" className="mb-1 block text-sm font-medium text-foreground">
            Placement preferences (optional)
          </label>
          <Textarea
            id="panelPlacementPreferences"
            value={answers.panelPlacementPreferences}
            onChange={(event) => onChange("panelPlacementPreferences", event.target.value)}
            onBlur={() => onBlur("panelPlacementPreferences")}
            placeholder="Any aesthetic preferences or roof/ground placement notes"
          />
          <Message error={errors.panelPlacementPreferences} />
        </div>
      );

    case 7:
      return (
        <div>
          <RadioGroup
            name="batteryInterest"
            value={answers.batteryInterest}
            options={["Yes", "No", "Not sure"]}
            onValueChange={(value) => {
              onChange("batteryInterest", value as Answers["batteryInterest"]);
              onBlur("batteryInterest");
            }}
          />
          <Message error={errors.batteryInterest} />
        </div>
      );

    case 8:
      return (
        <div>
          <label htmlFor="averageMonthlyBill" className="mb-1 block text-sm font-medium text-foreground">
            Average monthly electric bill
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base text-slate-500">$</span>
            <Input
              id="averageMonthlyBill"
              inputMode="decimal"
              value={answers.averageMonthlyBill ?? ""}
              onChange={(event) => {
                const raw = event.target.value;
                if (raw === "") {
                  onChange("averageMonthlyBill", null);
                  return;
                }
                const parsed = Number(raw);
                onChange("averageMonthlyBill", Number.isNaN(parsed) ? null : parsed);
              }}
              onBlur={() => onBlur("averageMonthlyBill")}
              aria-invalid={Boolean(errors.averageMonthlyBill)}
              placeholder="250"
              className="pl-8"
              onKeyDown={(event) => handleEnter(event, onEnterAdvance, Boolean(errors.averageMonthlyBill))}
            />
          </div>
          <Message error={errors.averageMonthlyBill} warning={warnings.averageMonthlyBill} />
        </div>
      );

    case 9:
      return (
        <div className="space-y-2">
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-foreground">Select all that apply</legend>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {usageChangeOptions.map((option) => {
                const checked = answers.usageChanges.includes(option);
                return (
                  <label
                    key={option}
                    className={cn(
                      "flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-base",
                      checked ? "border-brand-orange bg-orange-50" : "border-border bg-white",
                    )}
                  >
                    <Checkbox
                      checked={checked}
                      onChange={(event) => {
                        const next = event.target.checked
                          ? [...answers.usageChanges, option]
                          : answers.usageChanges.filter((value) => value !== option);
                        onChange("usageChanges", next);
                        onBlur("usageChanges");
                      }}
                      aria-label={option}
                    />
                    <span>{option}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
          <div>
            <label htmlFor="usageChangesOther" className="mb-1 block text-sm font-medium text-foreground">
              Other
            </label>
            <Input
              id="usageChangesOther"
              value={answers.usageChangesOther}
              onChange={(event) => onChange("usageChangesOther", event.target.value)}
              onBlur={() => onBlur("usageChangesOther")}
              placeholder="Other usage change"
            />
          </div>
          <Message error={errors.usageChanges} />
        </div>
      );

    case 10:
      return (
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-foreground">
            Choose one or more options, or select Not sure
          </legend>
          <div className="grid gap-2">
            {financeOptions.map((option) => {
              const checked = answers.financePreference.includes(option);
              return (
                <label
                  key={option}
                  className={cn(
                    "flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-base",
                    checked ? "border-brand-orange bg-orange-50" : "border-border bg-white",
                  )}
                >
                  <Checkbox
                    checked={checked}
                    onChange={(event) => {
                      const isChecked = event.target.checked;
                      let next = answers.financePreference;

                      if (option === "Not sure") {
                        next = isChecked ? ["Not sure"] : [];
                      } else if (isChecked) {
                        next = [...answers.financePreference.filter((item) => item !== "Not sure"), option];
                      } else {
                        next = answers.financePreference.filter((item) => item !== option);
                      }

                      onChange("financePreference", Array.from(new Set(next)));
                      onBlur("financePreference");
                    }}
                    aria-label={option}
                  />
                  <span>{option}</span>
                </label>
              );
            })}
          </div>
          <Message error={errors.financePreference} />
        </fieldset>
      );

    case 11:
      return (
        <div className="space-y-1">
          <label htmlFor="hearAboutUs" className="mb-1 block text-sm font-medium text-foreground">
            Select one
          </label>
          <Select
            id="hearAboutUs"
            value={answers.hearAboutUs}
            onValueChange={(value) => {
              onChange("hearAboutUs", value as Answers["hearAboutUs"]);
              if (value !== "Referral (Friend/Family)") onChange("referralThankYou", "");
              if (value !== "Other") onChange("otherLeadSource", "");
              onBlur("hearAboutUs");
            }}
            options={[...leadSourceOptions]}
            placeholder="Choose where you heard about us"
          />
          <Message error={errors.hearAboutUs} />

          {answers.hearAboutUs === "Referral (Friend/Family)" ? (
            <div>
              <label htmlFor="referralThankYou" className="mb-1 block pt-2 text-sm font-medium text-foreground">
                Who can we thank?
              </label>
              <Input
                id="referralThankYou"
                value={answers.referralThankYou}
                onChange={(event) => onChange("referralThankYou", event.target.value)}
                onBlur={() => onBlur("referralThankYou")}
                aria-invalid={Boolean(errors.referralThankYou)}
                placeholder="Friend or family name"
                onKeyDown={(event) => handleEnter(event, onEnterAdvance, Boolean(errors.referralThankYou))}
              />
              <Message error={errors.referralThankYou} />
            </div>
          ) : null}

          {answers.hearAboutUs === "Other" ? (
            <div>
              <label htmlFor="otherLeadSource" className="mb-1 block pt-2 text-sm font-medium text-foreground">
                Please specify
              </label>
              <Input
                id="otherLeadSource"
                value={answers.otherLeadSource}
                onChange={(event) => onChange("otherLeadSource", event.target.value)}
                onBlur={() => onBlur("otherLeadSource")}
                aria-invalid={Boolean(errors.otherLeadSource)}
                placeholder="Please specify"
                onKeyDown={(event) => handleEnter(event, onEnterAdvance, Boolean(errors.otherLeadSource))}
              />
              <Message error={errors.otherLeadSource} />
            </div>
          ) : null}
        </div>
      );

    case 12:
      return (
        <div className="space-y-4">
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-foreground">Choose at least one day</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {dayOptions.map((day) => {
                const checked = answers.bestDays.includes(day);
                return (
                  <label
                    key={day}
                    className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-base ${
                      checked ? "border-brand-orange bg-orange-50" : "border-border bg-white"
                    }`}
                  >
                    <Checkbox
                      checked={checked}
                      onChange={(event) => {
                        const next = event.target.checked
                          ? [...answers.bestDays, day]
                          : answers.bestDays.filter((value) => value !== day);
                        onChange("bestDays", next);
                        onBlur("bestDays");
                      }}
                      aria-label={day}
                    />
                    <span>{day}</span>
                  </label>
                );
              })}
            </div>
            <Message error={errors.bestDays} />
          </fieldset>

          <div>
            <label htmlFor="bestTimeWindow" className="mb-1 block text-sm font-medium text-foreground">
              Preferred time window
            </label>
            <Select
              id="bestTimeWindow"
              value={answers.bestTimeWindow}
              onValueChange={(value) => {
                onChange("bestTimeWindow", value as Answers["bestTimeWindow"]);
                onBlur("bestTimeWindow");
              }}
              options={["Morning", "Midday", "Afternoon", "Evening"]}
              placeholder="Choose a time window"
            />
            <Message error={errors.bestTimeWindow} />
          </div>

          <div>
            <label htmlFor="meetingNotes" className="mb-1 block text-sm font-medium text-foreground">
              Notes (optional)
            </label>
            <Textarea
              id="meetingNotes"
              value={answers.meetingNotes}
              onChange={(event) => onChange("meetingNotes", event.target.value)}
              onBlur={() => onBlur("meetingNotes")}
              placeholder="Anything else our team should know about timing"
            />
            <Message error={errors.meetingNotes} />
          </div>
        </div>
      );

    default:
      return null;
  }
}
