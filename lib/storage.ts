import { Answers } from "@/lib/types";

const STORAGE_KEY = "boston-solar-questionnaire-v1";

interface StoredPayload {
  answers: Answers;
  activeStep: number;
  updatedAt: string;
}

export function loadQuestionnaire(): StoredPayload | null {
  if (typeof window === "undefined") return null;

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as StoredPayload;
    if (!parsed.answers || typeof parsed.activeStep !== "number") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveQuestionnaire(payload: StoredPayload): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function clearQuestionnaire(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}
