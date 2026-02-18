import { Answers, ErrorMap, WarningMap } from "@/lib/types";

export function normalizePhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) {
    return digits.slice(1);
  }
  return digits;
}

export function formatPhoneForDisplay(input: string): string {
  const digits = normalizePhone(input);
  if (digits.length !== 10) return input;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

export function isValidUsPhone(input: string): boolean {
  const digits = normalizePhone(input);
  if (digits.length !== 10) return false;

  const area = Number(digits.slice(0, 3));
  const exchange = Number(digits.slice(3, 6));
  const line = Number(digits.slice(6));

  if (Number.isNaN(area) || Number.isNaN(exchange) || Number.isNaN(line)) return false;
  if (digits[0] === "0" || digits[0] === "1") return false;
  if (digits[3] === "0" || digits[3] === "1") return false;
  if (/^(\d)\1+$/.test(digits)) return false;

  return true;
}

function isValidStateCode(state: string): boolean {
  return /^[A-Za-z]{2}$/.test(state.trim());
}

function isValidZip(zip: string): boolean {
  return /^\d{5}(-\d{4})?$/.test(zip.trim());
}

export function formatManualAddress(answers: Answers): string {
  const part1 = [answers.streetLine1.trim(), answers.streetLine2.trim()].filter(Boolean).join(", ");
  const part2 = [answers.city.trim(), answers.state.trim().toUpperCase(), answers.zipCode.trim()]
    .filter(Boolean)
    .join(" ");

  return [part1, part2].filter(Boolean).join(", ");
}

function hasValidAddress(answers: Answers): boolean {
  if (answers.addressMode === "lookup") {
    return Boolean(answers.streetAddress.trim());
  }

  return (
    Boolean(answers.streetLine1.trim()) &&
    Boolean(answers.city.trim()) &&
    isValidStateCode(answers.state) &&
    isValidZip(answers.zipCode)
  );
}

export function validateAll(answers: Answers): { errors: ErrorMap; warnings: WarningMap } {
  const errors: ErrorMap = {};
  const warnings: WarningMap = {};

  if (answers.addressMode === "lookup") {
    if (!answers.streetAddress.trim()) {
      errors.streetAddress = "Please search and select your address.";
    }
  } else {
    if (!answers.streetLine1.trim()) {
      errors.streetLine1 = "Please enter your street address.";
    }
    if (!answers.city.trim()) {
      errors.city = "Please enter your city.";
    }
    if (!answers.state.trim()) {
      errors.state = "Please enter your 2-letter state code.";
    } else if (!isValidStateCode(answers.state)) {
      errors.state = "Use a 2-letter state code, for example MA.";
    }
    if (!answers.zipCode.trim()) {
      errors.zipCode = "Please enter your ZIP code.";
    } else if (!isValidZip(answers.zipCode)) {
      errors.zipCode = "Use a valid ZIP code (e.g., 02110).";
    }
  }

  if (!answers.fullName.trim()) {
    errors.fullName = "Please tell us your name.";
  }

  if (!answers.phone.trim()) {
    errors.phone = "Please add a phone number so our team can reach you.";
  } else if (!isValidUsPhone(answers.phone)) {
    errors.phone = "Please enter a valid US phone number.";
  }

  if (!answers.ownsProperty) {
    errors.ownsProperty = "Please let us know if you own this property.";
  }

  if (answers.averageMonthlyBill === null || Number.isNaN(answers.averageMonthlyBill)) {
    errors.averageMonthlyBill = "Please enter your average monthly electric bill.";
  } else if (answers.averageMonthlyBill <= 0) {
    errors.averageMonthlyBill = "The amount should be more than 0.";
  } else if (answers.averageMonthlyBill > 2000) {
    warnings.averageMonthlyBill = "That is higher than typical; we can still work with it.";
  }

  if (!answers.hearAboutUs) {
    errors.hearAboutUs = "Please tell us how you heard about Boston Solar.";
  }

  if (answers.hearAboutUs === "Referral (Friend/Family)" && !answers.referralThankYou.trim()) {
    errors.referralThankYou = "Who can we thank for the referral?";
  }

  if (answers.hearAboutUs === "Other" && !answers.otherLeadSource.trim()) {
    errors.otherLeadSource = "Please specify how you heard about us.";
  }

  if (answers.bestDays.length === 0) {
    errors.bestDays = "Pick at least one preferred day.";
  }

  if (!answers.bestTimeWindow) {
    errors.bestTimeWindow = "Pick a preferred time window.";
  }

  if (answers.financePreference.includes("Not sure") && answers.financePreference.length > 1) {
    errors.financePreference = "Choose Not sure by itself, or select specific options.";
  }

  return { errors, warnings };
}

function fieldsForStep(step: number): Array<keyof Answers> {
  switch (step) {
    case 0:
      return [
        "addressMode",
        "addressSearch",
        "streetAddress",
        "streetLine1",
        "streetLine2",
        "city",
        "state",
        "zipCode",
      ];
    case 1:
      return ["fullName"];
    case 2:
      return ["phone"];
    case 3:
      return ["ownsProperty"];
    case 4:
      return ["roofAge"];
    case 5:
      return ["treeSunlight"];
    case 6:
      return ["panelPlacementPreferences"];
    case 7:
      return ["batteryInterest"];
    case 8:
      return ["averageMonthlyBill"];
    case 9:
      return ["usageChanges", "usageChangesOther"];
    case 10:
      return ["financePreference"];
    case 11:
      return ["hearAboutUs", "referralThankYou", "otherLeadSource"];
    case 12:
      return ["bestDays", "bestTimeWindow", "meetingNotes"];
    default:
      return [];
  }
}

export function validateStep(step: number, answers: Answers): { errors: ErrorMap; warnings: WarningMap } {
  const { errors: allErrors, warnings: allWarnings } = validateAll(answers);
  const keys = fieldsForStep(step);

  const errors: ErrorMap = {};
  const warnings: WarningMap = {};
  keys.forEach((key) => {
    if (allErrors[key]) errors[key] = allErrors[key];
    if (allWarnings[key]) warnings[key] = allWarnings[key];
  });

  if (step === 11) {
    if (answers.hearAboutUs !== "Referral (Friend/Family)") {
      delete errors.referralThankYou;
    }
    if (answers.hearAboutUs !== "Other") {
      delete errors.otherLeadSource;
    }
  }

  if (step === 0 && answers.addressMode === "lookup") {
    delete errors.streetLine1;
    delete errors.streetLine2;
    delete errors.city;
    delete errors.state;
    delete errors.zipCode;
  }

  if (step === 0 && answers.addressMode === "manual") {
    delete errors.streetAddress;
    delete errors.addressSearch;
  }

  return { errors, warnings };
}

export function isStepValid(step: number, answers: Answers): boolean {
  const { errors } = validateStep(step, answers);
  return Object.keys(errors).length === 0;
}

export function getRequiredProgress(answers: Answers): number {
  const requiredChecks: boolean[] = [
    hasValidAddress(answers),
    Boolean(answers.fullName.trim()),
    isValidUsPhone(answers.phone),
    Boolean(answers.ownsProperty),
    typeof answers.averageMonthlyBill === "number" && answers.averageMonthlyBill > 0,
    Boolean(answers.hearAboutUs),
    answers.hearAboutUs === "Referral (Friend/Family)" ? Boolean(answers.referralThankYou.trim()) : true,
    answers.hearAboutUs === "Other" ? Boolean(answers.otherLeadSource.trim()) : true,
    answers.bestDays.length > 0,
    Boolean(answers.bestTimeWindow),
  ];

  const completed = requiredChecks.filter(Boolean).length;
  return Math.round((completed / requiredChecks.length) * 100);
}
