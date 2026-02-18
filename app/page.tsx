"use client";

import * as React from "react";
import { ContactSheet } from "@/components/ContactSheet";
import { MobileActionBar } from "@/components/MobileActionBar";
import { QuestionRenderer } from "@/components/QuestionRenderer";
import { StepCard } from "@/components/StepCard";
import { TopProgressBar } from "@/components/TopProgressBar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { getStepSummary, initialAnswers, questionConfigs } from "@/lib/questions";
import { clearQuestionnaire, loadQuestionnaire, saveQuestionnaire } from "@/lib/storage";
import { AnswerField, Answers, ErrorMap, WarningMap } from "@/lib/types";
import {
  formatManualAddress,
  formatPhoneForDisplay,
  getRequiredProgress,
  validateAll,
  validateStep,
} from "@/lib/validation";

const REVIEW_STEP = questionConfigs.length;
const TOTAL_STEPS = questionConfigs.length + 1;

const stepFields: Record<number, AnswerField[]> = {
  0: ["addressMode", "addressSearch", "streetAddress", "streetLine1", "streetLine2", "city", "state", "zipCode"],
  1: ["fullName"],
  2: ["phone"],
  3: ["ownsProperty"],
  4: ["roofAge"],
  5: ["treeSunlight"],
  6: ["panelPlacementPreferences"],
  7: ["batteryInterest"],
  8: ["averageMonthlyBill"],
  9: ["usageChanges", "usageChangesOther"],
  10: ["financePreference"],
  11: ["hearAboutUs", "referralThankYou", "otherLeadSource"],
  12: ["bestDays", "bestTimeWindow", "meetingNotes"],
};

const fieldToStep = new Map<AnswerField, number>([
  ["addressMode", 0],
  ["addressSearch", 0],
  ["streetAddress", 0],
  ["streetLine1", 0],
  ["streetLine2", 0],
  ["city", 0],
  ["state", 0],
  ["zipCode", 0],
  ["fullName", 1],
  ["phone", 2],
  ["ownsProperty", 3],
  ["roofAge", 4],
  ["treeSunlight", 5],
  ["panelPlacementPreferences", 6],
  ["batteryInterest", 7],
  ["averageMonthlyBill", 8],
  ["usageChanges", 9],
  ["usageChangesOther", 9],
  ["financePreference", 10],
  ["hearAboutUs", 11],
  ["referralThankYou", 11],
  ["otherLeadSource", 11],
  ["bestDays", 12],
  ["bestTimeWindow", 12],
  ["meetingNotes", 12],
]);

function getDisplayAddress(answers: Answers): string {
  if (answers.streetAddress.trim()) return answers.streetAddress;
  return formatManualAddress(answers);
}

function normalizeRestoredAnswers(value: unknown): Answers {
  if (!value || typeof value !== "object") return initialAnswers;
  const raw = value as Record<string, unknown>;

  const legacyFinance =
    typeof raw.financePreference === "string" && raw.financePreference.trim()
      ? [raw.financePreference]
      : [];

  const normalizedFinance = Array.isArray(raw.financePreference)
    ? raw.financePreference.filter((item): item is string => typeof item === "string")
    : legacyFinance;

  const legacyUsage =
    typeof raw.usageChanges === "string" && raw.usageChanges.trim()
      ? [raw.usageChanges]
      : [];

  const normalizedUsage = Array.isArray(raw.usageChanges)
    ? raw.usageChanges.filter((item): item is string => typeof item === "string")
    : legacyUsage;

  const rawBill =
    typeof raw.averageMonthlyBill === "number"
      ? raw.averageMonthlyBill
      : typeof raw.averageMonthlyBill === "string" && raw.averageMonthlyBill
        ? Number(raw.averageMonthlyBill)
        : null;

  const normalizedBill = rawBill === null || Number.isNaN(rawBill) ? null : rawBill;

  return {
    addressMode: raw.addressMode === "manual" ? "manual" : "lookup",
    addressSearch: typeof raw.addressSearch === "string" ? raw.addressSearch : "",
    streetAddress: typeof raw.streetAddress === "string" ? raw.streetAddress : "",
    streetLine1: typeof raw.streetLine1 === "string" ? raw.streetLine1 : "",
    streetLine2: typeof raw.streetLine2 === "string" ? raw.streetLine2 : "",
    city: typeof raw.city === "string" ? raw.city : "",
    state: typeof raw.state === "string" ? raw.state : "",
    zipCode: typeof raw.zipCode === "string" ? raw.zipCode : "",
    fullName: typeof raw.fullName === "string" ? raw.fullName : "",
    phone: typeof raw.phone === "string" ? raw.phone : "",
    ownsProperty: raw.ownsProperty === "Yes" || raw.ownsProperty === "No" ? raw.ownsProperty : "",
    roofAge:
      raw.roofAge === "0-5" ||
      raw.roofAge === "6-10" ||
      raw.roofAge === "11-15" ||
      raw.roofAge === "16-20" ||
      raw.roofAge === "21+" ||
      raw.roofAge === "Not sure"
        ? raw.roofAge
        : "",
    treeSunlight:
      raw.treeSunlight === "Yes" ||
      raw.treeSunlight === "Maybe" ||
      raw.treeSunlight === "No" ||
      raw.treeSunlight === "Not applicable"
        ? raw.treeSunlight
        : "",
    panelPlacementPreferences:
      typeof raw.panelPlacementPreferences === "string" ? raw.panelPlacementPreferences : "",
    batteryInterest:
      raw.batteryInterest === "Yes" || raw.batteryInterest === "No" || raw.batteryInterest === "Not sure"
        ? raw.batteryInterest
        : "",
    averageMonthlyBill: normalizedBill,
    usageChanges: normalizedUsage as Answers["usageChanges"],
    usageChangesOther: typeof raw.usageChangesOther === "string" ? raw.usageChangesOther : "",
    financePreference: normalizedFinance as Answers["financePreference"],
    hearAboutUs:
      raw.hearAboutUs === "Facebook" ||
      raw.hearAboutUs === "Instagram" ||
      raw.hearAboutUs === "TikTok" ||
      raw.hearAboutUs === "Radio" ||
      raw.hearAboutUs === "Billboard" ||
      raw.hearAboutUs === "TV/Streaming" ||
      raw.hearAboutUs === "Google" ||
      raw.hearAboutUs === "Yelp" ||
      raw.hearAboutUs === "Referral (Friend/Family)" ||
      raw.hearAboutUs === "Other"
        ? raw.hearAboutUs
        : "",
    referralThankYou: typeof raw.referralThankYou === "string" ? raw.referralThankYou : "",
    otherLeadSource: typeof raw.otherLeadSource === "string" ? raw.otherLeadSource : "",
    bestDays: Array.isArray(raw.bestDays)
      ? raw.bestDays.filter((item): item is Answers["bestDays"][number] => typeof item === "string")
      : [],
    bestTimeWindow:
      raw.bestTimeWindow === "Morning" ||
      raw.bestTimeWindow === "Midday" ||
      raw.bestTimeWindow === "Afternoon" ||
      raw.bestTimeWindow === "Evening"
        ? raw.bestTimeWindow
        : "",
    meetingNotes: typeof raw.meetingNotes === "string" ? raw.meetingNotes : "",
  };
}

function getStepAnswerValue(step: number, answers: Answers): string {
  switch (step) {
    case 0:
      return getDisplayAddress(answers) || "Not answered";
    case 1:
      return answers.fullName || "Not answered";
    case 2:
      return formatPhoneForDisplay(answers.phone);
    case 3:
      return answers.ownsProperty || "Not answered";
    case 4:
      return answers.roofAge || "Not answered";
    case 5:
      return answers.treeSunlight || "Not answered";
    case 6:
      return answers.panelPlacementPreferences || "Not provided";
    case 7:
      return answers.batteryInterest || "Not answered";
    case 8:
      return answers.averageMonthlyBill ? `$${answers.averageMonthlyBill.toLocaleString()}` : "Not answered";
    case 9:
      if (!answers.usageChanges.length && !answers.usageChangesOther.trim()) return "No changes selected";
      return [
        answers.usageChanges.length ? answers.usageChanges.join(", ") : "",
        answers.usageChangesOther.trim() ? `Other: ${answers.usageChangesOther}` : "",
      ]
        .filter(Boolean)
        .join(" | ");
    case 10:
      return answers.financePreference.length ? answers.financePreference.join(", ") : "Not answered";
    case 11:
      if (!answers.hearAboutUs) return "Not answered";
      if (answers.hearAboutUs === "Referral (Friend/Family)") {
        return `${answers.hearAboutUs} (${answers.referralThankYou || "name not provided"})`;
      }
      if (answers.hearAboutUs === "Other") {
        return `Other (${answers.otherLeadSource || "not specified"})`;
      }
      return answers.hearAboutUs;
    case 12: {
      const days = answers.bestDays.length ? answers.bestDays.join(", ") : "No preferred days";
      const time = answers.bestTimeWindow || "No preferred time";
      const notes = answers.meetingNotes ? ` | Notes: ${answers.meetingNotes}` : "";
      return `${days} | ${time}${notes}`;
    }
    default:
      return "";
  }
}

export default function Page() {
  const { toast } = useToast();
  const [answers, setAnswers] = React.useState<Answers>(initialAnswers);
  const [activeStep, setActiveStep] = React.useState(0);
  const [savedState, setSavedState] = React.useState<"idle" | "saving" | "saved">("idle");
  const [touched, setTouched] = React.useState<Partial<Record<AnswerField, boolean>>>({});
  const [attemptedStep, setAttemptedStep] = React.useState<number | null>(null);
  const [isContactOpen, setIsContactOpen] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [isHydrated, setIsHydrated] = React.useState(false);

  const stepRefs = React.useRef<Array<HTMLDivElement | null>>([]);

  React.useEffect(() => {
    const restored = loadQuestionnaire();
    if (restored) {
      setAnswers(normalizeRestoredAnswers(restored.answers));
      setActiveStep(Math.min(Math.max(restored.activeStep, 0), REVIEW_STEP));
    }
    setIsHydrated(true);
  }, []);

  React.useEffect(() => {
    if (!isHydrated || submitted) return;

    let settleTimer: number | undefined;
    setSavedState("saving");
    const timer = window.setTimeout(() => {
      saveQuestionnaire({
        answers,
        activeStep,
        updatedAt: new Date().toISOString(),
      });
      setSavedState("saved");
      settleTimer = window.setTimeout(() => setSavedState("idle"), 1300);
    }, 500);

    return () => {
      window.clearTimeout(timer);
      if (settleTimer) window.clearTimeout(settleTimer);
    };
  }, [answers, activeStep, isHydrated, submitted]);

  React.useEffect(() => {
    const element = stepRefs.current[activeStep];
    if (!element) return;
    element.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [activeStep]);

  const progress = React.useMemo(() => getRequiredProgress(answers), [answers]);

  const currentValidation = React.useMemo(() => {
    if (activeStep >= REVIEW_STEP) {
      return { errors: {}, warnings: {} } as {
        errors: ErrorMap;
        warnings: WarningMap;
      };
    }
    return validateStep(activeStep, answers);
  }, [activeStep, answers]);

  const currentVisibleErrors = React.useMemo(() => {
    if (activeStep >= REVIEW_STEP) return {} as ErrorMap;
    const visible: ErrorMap = {};
    Object.entries(currentValidation.errors).forEach(([key, value]) => {
      const field = key as AnswerField;
      if (attemptedStep === activeStep || touched[field]) {
        visible[field] = value;
      }
    });
    return visible;
  }, [activeStep, attemptedStep, currentValidation.errors, touched]);

  const currentVisibleWarnings = React.useMemo(() => {
    if (activeStep >= REVIEW_STEP) return {} as WarningMap;
    const visible: WarningMap = {};
    Object.entries(currentValidation.warnings).forEach(([key, value]) => {
      const field = key as AnswerField;
      if (attemptedStep === activeStep || touched[field]) {
        visible[field] = value;
      }
    });
    return visible;
  }, [activeStep, attemptedStep, currentValidation.warnings, touched]);

  const isCurrentStepValid = React.useMemo(() => {
    if (activeStep >= REVIEW_STEP) {
      return Object.keys(validateAll(answers).errors).length === 0;
    }
    return Object.keys(validateStep(activeStep, answers).errors).length === 0;
  }, [activeStep, answers]);

  const setFieldValue = <K extends AnswerField>(field: K, value: Answers[K]) => {
    setSubmitted(false);
    setAnswers((prev) => ({ ...prev, [field]: value }));
  };

  const markTouched = (field: AnswerField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const goToStep = (step: number) => {
    setSubmitted(false);
    setAttemptedStep(null);
    setActiveStep(step);
  };

  const handleNext = () => {
    if (activeStep < REVIEW_STEP) {
      const { errors } = validateStep(activeStep, answers);
      if (Object.keys(errors).length > 0) {
        const fields = stepFields[activeStep] ?? [];
        setTouched((prev) => {
          const next = { ...prev };
          fields.forEach((field) => {
            next[field] = true;
          });
          return next;
        });
        setAttemptedStep(activeStep);
        return;
      }

      setAttemptedStep(null);
      setActiveStep((prev) => Math.min(prev + 1, REVIEW_STEP));
      return;
    }

    const { errors } = validateAll(answers);
    if (Object.keys(errors).length > 0) {
      const firstField = Object.keys(errors)[0] as AnswerField;
      const firstStep = fieldToStep.get(firstField) ?? 0;
      setAttemptedStep(firstStep);
      setTouched((prev) => ({ ...prev, [firstField]: true }));
      setActiveStep(firstStep);
      toast({
        title: "Please review a required answer",
        description: "We highlighted the first item that needs attention.",
        variant: "error",
      });
      return;
    }

    const payload = {
      submittedAt: new Date().toISOString(),
      ...answers,
    };
    console.log(payload);
    setSubmitted(true);
    clearQuestionnaire();
    toast({ title: "Thanks for sharing your details", description: "We saved your questionnaire." });
  };

  const handleBack = () => {
    if (activeStep === 0) return;
    setSubmitted(false);
    setAttemptedStep(null);
    setActiveStep((prev) => Math.max(prev - 1, 0));
  };

  const clearAll = () => {
    setAnswers(initialAnswers);
    setTouched({});
    setAttemptedStep(null);
    setActiveStep(0);
    setSubmitted(false);
    clearQuestionnaire();
    toast({ title: "Answers cleared", description: "You can start fresh any time." });
  };

  const handleFocusCapture = (event: React.FocusEvent<HTMLElement>) => {
    if (typeof window === "undefined" || window.innerWidth > 767) return;

    const target = event.target as HTMLElement;
    if (!target.matches("input, select, textarea")) return;

    window.setTimeout(() => {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
  };

  return (
    <>
      <TopProgressBar
        currentStep={activeStep}
        totalSteps={TOTAL_STEPS}
        progress={progress}
        savedState={savedState}
        onClear={clearAll}
      />

      <main
        className="mx-auto w-full max-w-3xl px-3 pb-[calc(6.25rem+env(safe-area-inset-bottom))] pt-4 md:px-6 md:pb-16"
        onFocusCapture={handleFocusCapture}
      >
        {!submitted ? (
          <section className="mb-4 rounded-2xl border border-border bg-white/90 px-4 py-4 shadow-soft">
            <h1 className="text-xl font-semibold text-foreground">Solar Consultation Questionnaire</h1>
            <p className="mt-1 text-base text-muted">
              A few quick questions to help Boston Solar tailor your consultation.
            </p>
          </section>
        ) : null}

        {!submitted ? (
          <div className="space-y-3">
            {questionConfigs.map((question, index) => {
              if (index > activeStep) return null;

              return (
                <div
                  key={question.id}
                  ref={(node) => {
                    stepRefs.current[index] = node;
                  }}
                  className="scroll-mt-24 md:scroll-mt-28"
                >
                  <StepCard
                    stepNumber={index + 1}
                    title={question.title}
                    summary={getStepSummary(index, answers)}
                    isActive={index === activeStep}
                    isCompleted={Object.keys(validateStep(index, answers).errors).length === 0}
                    onExpand={() => goToStep(index)}
                  >
                    <QuestionRenderer
                      step={index}
                      answers={answers}
                      errors={currentVisibleErrors}
                      warnings={currentVisibleWarnings}
                      onChange={setFieldValue}
                      onBlur={markTouched}
                      onEnterAdvance={handleNext}
                    />
                    <div className="mt-4 hidden items-center justify-between gap-3 md:flex">
                      <Button variant="outline" onClick={handleBack} disabled={activeStep === 0}>
                        Back
                      </Button>
                      <Button onClick={handleNext} disabled={!isCurrentStepValid}>
                        Next
                      </Button>
                    </div>
                  </StepCard>
                </div>
              );
            })}

            {activeStep === REVIEW_STEP ? (
              <div
                ref={(node) => {
                  stepRefs.current[REVIEW_STEP] = node;
                }}
                className="scroll-mt-24 md:scroll-mt-28"
              >
                <Card className="border-brand-orange/40">
                  <CardHeader>
                    <p className="text-xs font-semibold uppercase tracking-wide text-brand-navy">Final Review</p>
                    <CardTitle>Confirm your answers</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {questionConfigs.map((question, index) => (
                      <details key={question.id} className="rounded-xl border border-border bg-surface-soft px-3 py-2">
                        <summary className="cursor-pointer list-none">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wide text-brand-navy">
                                Step {index + 1}
                              </p>
                              <p className="text-sm font-medium text-foreground">{question.title}</p>
                            </div>
                            <Button
                              variant="ghost"
                              className="h-8 min-h-8 px-2 text-xs"
                              onClick={(event) => {
                                event.preventDefault();
                                goToStep(index);
                              }}
                            >
                              Edit
                            </Button>
                          </div>
                        </summary>
                        <p className="pt-2 text-sm text-muted">{getStepAnswerValue(index, answers)}</p>
                      </details>
                    ))}

                    <div className="hidden items-center justify-between gap-3 pt-2 md:flex">
                      <Button variant="outline" onClick={handleBack}>
                        Back
                      </Button>
                      <Button onClick={handleNext} disabled={!isCurrentStepValid}>
                        Submit
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : null}
          </div>
        ) : (
          <Card className="border-brand-orange/30">
            <CardHeader>
              <CardTitle>Thanks, you're all set!</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-base text-muted">
                Your answers have been received. We’ll be in contact soon to schedule an appointment.
              </p>
              <div>
                <Button onClick={clearAll}>Start over</Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      <MobileActionBar
        onBack={handleBack}
        onNext={handleNext}
        onContact={() => setIsContactOpen(true)}
        nextLabel={activeStep === REVIEW_STEP ? "Submit" : "Next"}
        disableNext={!isCurrentStepValid || submitted}
        disableBack={activeStep === 0}
        hide={submitted}
      />

      <button
        type="button"
        onClick={() => setIsContactOpen(true)}
        className="fixed bottom-6 right-6 z-40 hidden min-h-11 rounded-full border border-border bg-white px-5 text-sm font-semibold text-brand-navy shadow-soft md:inline-flex md:items-center"
      >
        Contact Boston Solar
      </button>

      <ContactSheet open={isContactOpen} onOpenChange={setIsContactOpen} />
    </>
  );
}
