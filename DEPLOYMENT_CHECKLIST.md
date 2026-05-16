# Deployment Checklist

Complete these steps in order before going live.

## 1. Supabase — apply migrations

- [ ] Log into Supabase at https://supabase.com/dashboard
- [ ] Open your project (ID: `jzhmweesstyqgefeqtbq`)
- [ ] Go to SQL Editor
- [ ] Run `supabase/migrations/20260515003926_...sql` (creates bookings table + RLS policy)
- [ ] Run `supabase/migrations/20260515013229_...sql` (creates admins table + admin policies)

## 2. Supabase — verify Row Level Security

- [ ] Confirm `bookings` table has RLS enabled
- [ ] Confirm anon users can INSERT (public booking form will fail if missing)
- [ ] Confirm authenticated admins can SELECT and UPDATE

## 3. Resend — create account and API key

- [ ] Sign up at https://resend.com (free, 3,000 emails/month)
- [ ] Go to API Keys → Create API Key
- [ ] Copy the key (you only see it once)
- [ ] Optional but recommended: verify a custom domain so emails come from your address

## 4. GitHub — push code

- [ ] Create a new GitHub repository (private is fine)
- [ ] Push this project:
  ```bash
  cd ~/projects/irmas-home-care
  git init
  git add .
  git commit -m "Initial production build"
  git remote add origin https://github.com/YOUR_USERNAME/irmas-home-care.git
  git push -u origin main
  ```

## 5. Netlify — connect GitHub

- [ ] Log into Netlify at https://app.netlify.com
- [ ] Click "Add new site" → "Import an existing project"
- [ ] Connect GitHub → select the `irmas-home-care` repo
- [ ] Build settings (auto-detected from netlify.toml):
  - Build command: `npm run build`
  - Publish directory: `dist`
- [ ] Click "Deploy site" (it will fail until env vars are added — that's OK)

## 6. Netlify — add environment variables

Go to Site settings → Environment variables → Add a variable:

| Key | Value |
|-----|-------|
| `VITE_SUPABASE_URL` | `https://jzhmweesstyqgefeqtbq.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | (anon key from Supabase → Settings → API) |
| `SUPABASE_URL` | `https://jzhmweesstyqgefeqtbq.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | (service_role key from Supabase → Settings → API) |
| `RESEND_API_KEY` | (from Resend dashboard) |
| `NOTIFY_EMAIL` | `irmacano1520@gmail.com` |

- [ ] All 6 variables added
- [ ] Trigger a new deploy (Deploys → Trigger deploy → Deploy site)

## 7. Verify the booking flow end-to-end

- [ ] Go to your Netlify URL (e.g. `https://your-site.netlify.app`)
- [ ] Click "Book Now" → booking page loads
- [ ] Select a date → time slots appear (green = available)
- [ ] Fill in name, email, phone, address
- [ ] Click "Request booking"
- [ ] Success screen appears ("Request received")
- [ ] Check Supabase → Table Editor → bookings → new row exists
- [ ] Check `irmacano1520@gmail.com` → notification email received
- [ ] Check the customer email address → confirmation email received

## 8. Verify admin dashboard

- [ ] Go to `/login` on your site
- [ ] Create an account with Irma's email
- [ ] Check that email for a confirmation link — click it
- [ ] Sign in at `/login`
- [ ] Run this SQL in Supabase to grant admin access (replace UUID):
  ```sql
  INSERT INTO public.admins (user_id)
  VALUES ('paste-auth-user-uuid-here');
  ```
  (Find the UUID: Supabase → Authentication → Users)
- [ ] Visit `/admin/bookings` — booking rows appear
- [ ] Change a booking's status → change persists on reload

## 9. Custom domain (optional)

- [ ] In Netlify → Domain management → Add custom domain
- [ ] Follow DNS instructions to point your domain at Netlify
- [ ] HTTPS is automatic (Netlify provisions a Let's Encrypt cert)
- [ ] Update `NOTIFY_EMAIL` if needed

## 10. Final checks

- [ ] Site loads on mobile (iPhone/Android)
- [ ] "Book Now" button visible and tappable on mobile
- [ ] Contact form sends real email
- [ ] Hiring form sends real email
- [ ] No console errors in browser DevTools
- [ ] Run `npm run build` locally — zero TypeScript errors
