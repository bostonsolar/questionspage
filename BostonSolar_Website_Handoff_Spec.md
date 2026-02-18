# Boston Solar Questionnaire - Website Team Handoff Spec

## 1) Deliverable Summary
This package is a **Next.js + TypeScript** questionnaire frontend.
It is **not** a plain static HTML bundle.

Current behavior on submit is intentionally placeholder-only:
- `console.log(payload)`
- success toast/confirmation UI

No production data destination is wired yet.

## 2) Recommended Deployment Paths
Choose one:

1. Deploy as a standalone app (recommended)
- Host as a separate Next.js app (example: `quote.bostonsolar.us`)
- Link to it from outreach emails

2. Integrate into existing site codebase
- Use this directly if current site stack is already Next.js/React-compatible

3. Non-React CMS host (Wix/Squarespace/etc.)
- Keep this app separately hosted and link to it

## 3) Required Backend Wiring (Production)
Implement a POST endpoint and connect submissions to a real system.

Example endpoint:
- `POST /api/solar-consultation`

Minimum required backend behavior:
1. Validate payload server-side
2. Store data in destination system (CRM, DB, Airtable, etc.)
3. Send internal notification email to your sales workflow
4. Return success/failure JSON response for frontend handling

## 4) Submission Payload Contract
```json
{
  "submittedAt": "ISO-8601",
  "addressMode": "lookup | manual",
  "addressSearch": "string",
  "streetAddress": "string",
  "streetLine1": "string",
  "streetLine2": "string",
  "city": "string",
  "state": "string",
  "zipCode": "string",
  "phone": "string",
  "ownsProperty": "Yes | No",
  "roofAge": "0-5 | 6-10 | 11-15 | 16-20 | 21+ | Not sure | ''",
  "treeSunlight": "Yes | Maybe | No | Not applicable | ''",
  "panelPlacementPreferences": "string",
  "batteryInterest": "Yes | No | Not sure | ''",
  "averageMonthlyBill": 250,
  "usageChanges": ["Renovations", "Pool"],
  "usageChangesOther": "string",
  "financePreference": ["Purchase", "Finance"],
  "hearAboutUs": "Facebook | Instagram | TikTok | Radio | Billboard | TV/Streaming | Google | Yelp | Referral (Friend/Family) | Other | ''",
  "referralThankYou": "string",
  "otherLeadSource": "string",
  "bestDays": ["Mon", "Wed"],
  "bestTimeWindow": "Morning | Midday | Afternoon | Evening | ''",
  "meetingNotes": "string"
}
```

## 5) Environment Configuration
For Step 1 address autocomplete:
- `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=...`

Security requirements:
- Restrict API key by domain
- Restrict API key by allowed Google APIs (Maps JavaScript + Places only)

## 6) QA / UAT Checklist
1. Mobile QA at 360px-430px widths
2. Verify required validations block Next/Submit correctly
3. Verify Step 9 "Other" value persists and appears in review payload
4. Verify successful submit creates a real record in destination
5. Verify internal notification email is delivered
6. Verify email campaign link opens this page directly
7. Verify no calendar integration is present

## 7) Final Handoff Note for Website Team
Use this project as the frontend source of truth and keep UX intact.
Primary implementation task is backend/API integration for submission routing and storage.

