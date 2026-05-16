# Irma's Home Care — Website

Bay Area house cleaning website. Built with React + TanStack Router, deployed on Netlify, powered by Supabase.

## Project structure

```
irmas-home-care/
├── netlify/functions/        ← Server-side logic (runs on Netlify)
│   ├── send-booking-email    ← Emails Irma + customer on booking
│   ├── send-hiring-email     ← Emails Irma + applicant on job application
│   └── check-availability    ← Returns booked time slots for a date
├── src/
│   ├── routes/               ← Pages (file-based routing via TanStack Router)
│   │   ├── index.tsx         ← Homepage
│   │   ├── book.tsx          ← Booking form
│   │   ├── services.tsx      ← Services & pricing
│   │   ├── about.tsx         ← About Irma
│   │   ├── testimonials.tsx  ← Reviews
│   │   ├── hiring.tsx        ← Job application form
│   │   ├── contact.tsx       ← Contact / quote request
│   │   ├── login.tsx         ← Admin login (Supabase auth)
│   │   └── admin.bookings.tsx ← Admin dashboard
│   ├── integrations/supabase/ ← Supabase client + TypeScript types
│   ├── i18n/                 ← English/Spanish translations
│   └── components/           ← UI components (shadcn/ui)
├── supabase/migrations/      ← Database schema (apply to your Supabase project)
├── .env.example              ← Required environment variables
├── netlify.toml              ← Netlify build config
└── vite.config.ts            ← Vite build config
```

## Local development

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env
```

Fill in your values (see `.env.example` for descriptions of each variable).

### 3. Run locally

```bash
npm run dev
```

The site runs at http://localhost:5173.

> **Note:** Netlify Functions don't run via `vite dev`. To test functions locally,
> install the Netlify CLI (`npm install -g netlify-cli`) and run `netlify dev` instead.
> This starts both Vite and the functions runtime on port 8888.

## Deploying to Netlify

### Automatic deployment (recommended)

1. Push this repo to GitHub.
2. In Netlify → **Add new site** → **Import an existing project** → connect your GitHub repo.
3. Build settings are auto-detected from `netlify.toml` — no changes needed.
4. Go to **Site settings → Environment variables** and add all variables from `.env.example`.
5. Trigger a deploy. Done.

Every push to `main` auto-deploys.

### Environment variables to add in Netlify

| Variable | Where to get it |
|---|---|
| `VITE_SUPABASE_URL` | Supabase → Settings → API |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase → Settings → API (anon key) |
| `SUPABASE_URL` | Same as above |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API (service_role key) |
| `RESEND_API_KEY` | resend.com → API Keys |
| `NOTIFY_EMAIL` | The email that receives booking alerts (Irma's) |

## Database (Supabase)

The migrations in `supabase/migrations/` must be applied to your Supabase project before the booking form works.

### Apply migrations

Option A — Supabase dashboard SQL editor:
1. Go to your Supabase project → SQL Editor.
2. Paste each migration file and run it.

Option B — Supabase CLI:
```bash
npx supabase link --project-ref YOUR_PROJECT_ID
npx supabase db push
```

### Tables

- `bookings` — customer booking requests (inserts are public, reads/updates require admin auth)
- `admins` — admin user IDs (manually insert after creating an account at `/login`)

### Grant admin access

After signing up at `/login`, run this in the Supabase SQL editor (replace with the real UUID):

```sql
INSERT INTO public.admins (user_id)
VALUES ('paste-your-auth-user-uuid-here');
```

Find your UUID in Supabase → Authentication → Users.

## Resend email setup

1. Sign up at [resend.com](https://resend.com).
2. On the free plan, email can only be sent **to verified email addresses** or from `onboarding@resend.dev`.
3. To send from a real address (e.g. `bookings@irmasomecare.com`):
   - Go to Resend → Domains → Add Domain.
   - Follow the DNS instructions (add TXT/MX records to your domain registrar).
   - Once verified, update the `from` field in `netlify/functions/send-booking-email.mts` and `send-hiring-email.mts`.

## Updating content

- **Prices, services, text copy:** Edit `src/i18n/translations.ts` — all English and Spanish text lives here.
- **Images:** Replace files in `src/assets/` (same filenames, any JPEG/PNG).
- **Contact details:** Search for `irmacano1520@gmail.com` and `(650) 224-4277` to update phone/email.
- **Service areas:** Edit the `areaCities` array in `src/i18n/translations.ts`.

## Build

```bash
npm run build   # type-checks then bundles to dist/
```

Output goes to `dist/` — Netlify reads this directory.
