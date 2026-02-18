export type YesNo = "Yes" | "No" | "";
export type YesMaybeNoNA = "Yes" | "Maybe" | "No" | "Not applicable" | "";
export type YesNoUnsure = "Yes" | "No" | "Not sure" | "";
export type FinanceOption = "Purchase" | "Finance" | "Lease" | "Not sure";
export type RoofAge = "0-5" | "6-10" | "11-15" | "16-20" | "21+" | "Not sure" | "";
export type TimeWindow = "Morning" | "Midday" | "Afternoon" | "Evening" | "";
export type AddressMode = "lookup" | "manual";
export type UsageChangeOption =
  | "Renovations"
  | "Home Additions"
  | "Pool"
  | "Switching to HVAC"
  | "Electric Vehicles";

export type LeadSource =
  | "Facebook"
  | "Instagram"
  | "TikTok"
  | "Radio"
  | "Billboard"
  | "TV/Streaming"
  | "Google"
  | "Yelp"
  | "Referral (Friend/Family)"
  | "Other"
  | "";

export type DayOfWeek = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";

export interface Answers {
  addressMode: AddressMode;
  addressSearch: string;
  streetAddress: string;
  streetLine1: string;
  streetLine2: string;
  city: string;
  state: string;
  zipCode: string;
  fullName: string;
  phone: string;
  ownsProperty: YesNo;
  roofAge: RoofAge;
  treeSunlight: YesMaybeNoNA;
  panelPlacementPreferences: string;
  batteryInterest: YesNoUnsure;
  averageMonthlyBill: number | null;
  usageChanges: UsageChangeOption[];
  usageChangesOther: string;
  financePreference: FinanceOption[];
  hearAboutUs: LeadSource;
  referralThankYou: string;
  otherLeadSource: string;
  bestDays: DayOfWeek[];
  bestTimeWindow: TimeWindow;
  meetingNotes: string;
}

export interface ContactRequest {
  name: string;
  phone: string;
  bestTime: string;
}

export type AnswerField = keyof Answers;

export type ErrorMap = Partial<Record<AnswerField, string>>;
export type WarningMap = Partial<Record<AnswerField, string>>;

export interface QuestionConfig {
  id: string;
  field: AnswerField | null;
  title: string;
  description?: string;
  required: boolean;
}
