# Wazafni SaaS Platform — TODO

## المرحلة 1: Landing Page + Navigation
- [x] تصميم Navbar (Logo + Jobs + Companies + CV Analyzer + Pricing + Sign In + Get Started Free + عربي/English)
- [x] Hero Section مع إحصائيات
- [x] Featured Jobs Section
- [x] Why Wazafni Section (GCC Coverage + One-Click Apply + Verified Companies + AI CV Analyzer)
- [x] How It Works Section
- [x] Pricing Section
- [x] Footer

## المرحلة 2: Jobs Board
- [x] صفحة /jobs — قائمة الوظائف مع فلترة
- [x] فلترة الوظائف (دولة + تخصص + نوع عمل + راتب)
- [x] بطاقة وظيفة مع تفاصيل كاملة
- [x] صفحة تفاصيل وظيفة /jobs/:id

## المرحلة 3: CV Upload + AI Analysis
- [x] صفحة /cv-analyzer
- [x] نموذج رفع CV مع AI Score + Skills + Matches
- [x] عرض نتائج تفصيلية

## المرحلة 4: Pricing + Subscriptions
- [x] صفحة /pricing
- [x] عرض 4 خطط (Free / Starter 299 / Growth 799 / Pro 1999 ر.س)
- [x] FAQ section

## المرحلة 5: Company Dashboard
- [x] صفحة /company/dashboard
- [x] عرض المرشحين المطابقين مع CRM Pipeline
- [x] Analytics + Stats

## المرحلة 6: Candidate Dashboard
- [x] صفحة /candidate/dashboard
- [x] AI Score + Skills Analysis
- [x] Top Matches + Application Status

## المرحلة 7: Database Schema + Backend
- [x] Drizzle schema (7 tables: users, candidates, companies, jobs, applications, cv_analyses, subscriptions)
- [x] db.ts helpers لجميع الجداول
- [x] tRPC procedures (platform, jobs, applications, candidate, company)
- [x] DB migration pushed بنجاح
- [x] Vitest tests (11 passing)

## المرحلة 8: ثنائي اللغة + جودة
- [x] i18n عربي/إنجليزي كامل في جميع الصفحات
- [x] RTL support
- [x] Responsive design (Mobile + Tablet + Desktop)

## المرحلة 9: القادم
- [ ] Admin dashboard page
- [ ] Payment integration (Stripe)
- [ ] Real CV upload to S3 + AI analysis endpoint
- [ ] SEO meta tags
