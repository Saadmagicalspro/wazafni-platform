# Wazafni Unified Platform — TODO

## Phase 1: Foundation (Completed)
- [x] Basic Navbar + Footer
- [x] Hero Section + Featured Jobs (mock data)
- [x] Jobs Board + Job Detail
- [x] CV Analyzer page
- [x] Pricing page (4 plans)
- [x] Company Dashboard (mock)
- [x] Candidate Dashboard (mock)
- [x] Drizzle schema (7 tables) + migration
- [x] tRPC procedures (basic)
- [x] Vitest tests (11 passing)
- [x] RTL + i18n + Responsive

## Phase 2: Unified Integration (Completed)

### Design System (Minimal Zen)
- [x] Global CSS variables: cream/green OKLCH tokens
- [x] IBM Plex Sans Arabic font integration
- [x] Consistent spacing, radius, shadow tokens
- [x] Light mode default

### Unified Navbar (Accordion Dropdowns)
- [x] For Job Seekers dropdown: Browse Jobs / AI Jobs / CV Analyzer / CV Builder / Dashboard / Alerts
- [x] For Companies dropdown: Post Job / Search Candidates / AI Filter / CRM / Company Page / Pricing / Reports
- [x] Market Insights dropdown: Statistics / Salary Guide / Skills / Articles
- [x] Pricing link
- [x] Mobile hamburger navigation
- [x] Auth state: Login / Register / User menu

### Footer
- [x] 5-column footer with real links
- [x] Social media links
- [x] App store links placeholder

### Landing Page (Real Data)
- [x] Hero with real job search (Supabase)
- [x] Stats bar from Supabase (real counts)
- [x] Featured jobs from Supabase
- [x] CV Analyzer promo section
- [x] Companies section (real data)
- [x] Market insights teaser
- [x] CTA section

### Supabase Integration
- [x] Supabase client config (anon key)
- [x] tRPC: getJobs (real Supabase data)
- [x] tRPC: getStats (real counts)
- [x] tRPC: getCandidates
- [x] tRPC: getCompanies
- [x] tRPC: getMatches
- [x] tRPC: createJob
- [x] tRPC: uploadCV + AI analysis via LLM
- [x] tRPC: subscribe (plans)

### Job Seeker Pages
- [x] Jobs Board with real Supabase data + filters
- [x] Job Detail page (real data)
- [x] CV Analyzer (real upload + AI score)
- [x] Candidate Dashboard (real matches + applications)

### Company Pages
- [x] Company Dashboard (real stats from Supabase)
- [x] Post Job form (saves to Supabase)
- [x] Candidates Search (AI filter)
- [x] CRM Pipeline (kanban)
- [x] Subscription management

### General Pages
- [x] Market Insights (salary guide + trends + countries + sectors)
- [x] Pricing page (Candidate + Company plans with FAQ)

### Tests & Deployment
- [x] 14 Vitest tests passing (3 test files)
- [x] App.tsx routes for all 9 pages
- [x] ThemeProvider set to light mode

## Phase 3: Upcoming
- [ ] Login / Register pages (Supabase Auth)
- [ ] CV Builder (edit + improve)
- [ ] Job alerts settings
- [ ] Company Profile page
- [ ] About / Contact pages
- [x] Stripe payment integration (Checkout + Webhook + Plans)
- [x] DNS: app.wazafni.net CNAME added to DigitalOcean
- [x] Payment Success page (/payment/success)
- [x] Pricing page updated with real Stripe Checkout
- [x] CV Upload + AI Analysis (real file upload to S3 + LLM scoring)
- [x] 14 Vitest tests passing

## Phase 3: Auth System (Completed)
- [x] Supabase Auth tRPC procedures (signUp, signIn, signOut, resetPassword)
- [x] Login page (Minimal Zen design, email + password)
- [x] Register page (Candidate / Company role selection)
- [x] Password Reset page
- [x] Auth context / useAuth hook connected to Supabase
- [x] Protected routes (Candidate Dashboard, Company Dashboard)
- [x] Navbar user menu (avatar + logout)
- [x] Redirect after login to correct dashboard by role
- [x] Auth Confirm page (/auth/confirm) for email verification

## Phase 4: Email & Supabase Config (Completed)
- [x] Supabase Site URL fixed: https://wazafni-status-nxj3vpyb.manus.space
- [x] Redirect URLs added: /auth/confirm + /**
- [x] Email template: Arabic professional design (Subject + HTML body)
- [x] signUp: emailRedirectTo uses caller origin
- [x] handleRegister: smart flow (with/without email confirmation)
- [x] Stripe apiVersion fixed (2026-03-25.dahlia)
- [x] Stripe lazy init (no crash without API key)
