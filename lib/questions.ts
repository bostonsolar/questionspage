import { Answers, QuestionConfig } from "@/lib/types";

export const leadSourceOptions = [
  "Facebook",
  "Instagram",
  "TikTok",
  "Radio",
  "Billboard",
  "TV/Streaming",
  "Google",
  "Yelp",
  "Referral (Friend/Family)",
  "Other",
] as const;

export const usageChangeOptions = [
  "Renovations",
  "Home Additions",
  "Pool",
  "Switching to HVAC",
  "Electric Vehicles",
] as const;

export const financeOptions = ["Purchase", "Finance", "Lease", "Not sure"] as const;

export const dayOptions = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export const questionConfigs: QuestionConfig[] = [
  {
    id: "q1",
    field: "streetAddress",
    title: "What is the street address in question?",
    required: true,
  },
  {
    id: "q2",
    field: "fullName",
    title: "What is your name?",
    required: true,
  },
  {
    id: "q3",
    field: "phone",
    title: "What is the best phone number to reach you at?",
    required: true,
  },
  {
    id: "q4",
    field: "ownsProperty",
    title: "Do you own this property?",
    required: true,
  },
  {
    id: "q5",
    field: "roofAge",
    title: "Do you know the age of your roof?",
    required: false,
  },
  {
    id: "q6",
    field: "treeSunlight",
    title: "If trees limit sunlight on your roof, would you consider trimming or cutting them?",
    required: false,
  },
  {
    id: "q7",
    field: "panelPlacementPreferences",
    title:
      "Do you have preferences for panel placement (roof-mounted vs. ground-mounted, aesthetic concerns, etc.)?",
    required: false,
  },
  {
    id: "q8",
    field: "batteryInterest",
    title: "Are you interested in adding a battery backup/energy storage system?",
    required: false,
  },
  {
    id: "q9",
    field: "averageMonthlyBill",
    title: "What is your average monthly electric bill?",
    required: true,
  },
  {
    id: "q10",
    field: "usageChanges",
    title:
      "Do you anticipate any major changes in electricity usage (renovations, additions, EVs, pools, switching heating/cooling to electric, etc.)?",
    required: false,
  },
  {
    id: "q11",
    field: "financePreference",
    title:
      "Which option are you most interested in exploring: purchasing outright, financing, or leasing?",
    required: false,
  },
  {
    id: "q12",
    field: "hearAboutUs",
    title: "How did you hear about us?",
    required: true,
  },
  {
    id: "q13",
    field: null,
    title: "What days and times are best for you to meet?",
    required: true,
  },
];

export const initialAnswers: Answers = {
  addressMode: "lookup",
  addressSearch: "",
  streetAddress: "",
  streetLine1: "",
  streetLine2: "",
  city: "",
  state: "",
  zipCode: "",
  fullName: "",
  phone: "",
  ownsProperty: "",
  roofAge: "",
  treeSunlight: "",
  panelPlacementPreferences: "",
  batteryInterest: "",
  averageMonthlyBill: null,
  usageChanges: [],
  usageChangesOther: "",
  financePreference: [],
  hearAboutUs: "",
  referralThankYou: "",
  otherLeadSource: "",
  bestDays: [],
  bestTimeWindow: "",
  meetingNotes: "",
};

function short(value: string, fallback = "Not answered") {
  const cleaned = value.trim();
  if (!cleaned) return fallback;
  return cleaned.length > 64 ? `${cleaned.slice(0, 64)}…` : cleaned;
}

function summarizeAddress(answers: Answers): string {
  if (answers.streetAddress.trim()) return short(answers.streetAddress);

  const manual = [answers.streetLine1, answers.city, answers.state, answers.zipCode]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");

  return short(manual, "Not answered");
}

export function getStepSummary(step: number, answers: Answers): string {
  switch (step) {
    case 0:
      return summarizeAddress(answers);
    case 1:
      return short(answers.fullName);
    case 2:
      return short(answers.phone);
    case 3:
      return short(answers.ownsProperty);
    case 4:
      return short(answers.roofAge);
    case 5:
      return short(answers.treeSunlight);
    case 6:
      return short(answers.panelPlacementPreferences);
    case 7:
      return short(answers.batteryInterest);
    case 8:
      return answers.averageMonthlyBill ? `$${answers.averageMonthlyBill.toLocaleString()}` : "Not answered";
    case 9:
      if (!answers.usageChanges.length && !answers.usageChangesOther.trim()) return "No changes selected";
      return [
        answers.usageChanges.length ? answers.usageChanges.join(", ") : "",
        answers.usageChangesOther.trim() ? `Other: ${short(answers.usageChangesOther)}` : "",
      ]
        .filter(Boolean)
        .join(" | ");
    case 10:
      return answers.financePreference.length ? answers.financePreference.join(", ") : "Not answered";
    case 11: {
      if (!answers.hearAboutUs) return "Not answered";
      if (answers.hearAboutUs === "Referral (Friend/Family)") {
        const person = short(answers.referralThankYou, "Name not provided");
        return `Referral (${person})`;
      }
      if (answers.hearAboutUs === "Other") {
        return `Other (${short(answers.otherLeadSource, "Not specified")})`;
      }
      return answers.hearAboutUs;
    }
    case 12: {
      const dayText = answers.bestDays.length ? answers.bestDays.join(", ") : "No days";
      const timeText = answers.bestTimeWindow || "No time";
      return `${dayText} • ${timeText}`;
    }
    default:
      return "";
  }
}

export function isConditionalFieldRequired(answers: Answers, field: keyof Answers): boolean {
  if (field === "referralThankYou") {
    return answers.hearAboutUs === "Referral (Friend/Family)";
  }

  if (field === "otherLeadSource") {
    return answers.hearAboutUs === "Other";
  }

  return false;
}
