# Boston Solar Consultation Questionnaire

Mobile-first, single-page questionnaire built with Next.js App Router, TypeScript, and Tailwind.

## 1) Create / install dependencies

```bash
pnpm install
```

If you are starting from a brand-new Next app, install Tailwind and initialize it:

```bash
pnpm add -D tailwindcss postcss autoprefixer
pnpm exec tailwindcss init -p
```

## 2) shadcn/ui setup

Initialize shadcn/ui in your project (if not already set up):

```bash
pnpm dlx shadcn@latest init
```

Add components used in this app:

```bash
pnpm dlx shadcn@latest add button card progress input textarea radio-group select checkbox sheet toast
```

## 3) Run locally

```bash
pnpm dev
```

Or with npm:

```bash
npm run dev
```

## Optional: Google Maps address autocomplete

Step 1 supports Google Places autocomplete when an API key is provided:

```bash
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_key_here
```

Without this key, the form still works with manual address entry.
