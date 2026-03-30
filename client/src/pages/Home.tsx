import { useState, useEffect } from "react";
import { Link } from "wouter";
import {
  Search, MapPin, Briefcase, Brain, CheckCircle, ArrowLeft, ArrowRight,
  Star, Users, Building2, Zap, Globe, Shield, TrendingUp, ChevronRight,
  Upload, Target, Award, Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Stats from API
interface PlatformStats {
  total_jobs: number;
  total_candidates: number;
  total_companies: number;
  total_matches: number;
}

// Job card type
interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  salary?: string;
  posted_at?: string;
  ai_score?: number;
}

const GCC_COUNTRIES = [
  { flag: "🇸🇦", name: "السعودية", count: "12,400+" },
  { flag: "🇦🇪", name: "الإمارات", count: "8,200+" },
  { flag: "🇰🇼", name: "الكويت", count: "3,100+" },
  { flag: "🇶🇦", name: "قطر", count: "2,800+" },
  { flag: "🇧🇭", name: "البحرين", count: "1,500+" },
  { flag: "🇴🇲", name: "عُمان", count: "1,900+" },
];

const FEATURES = [
  {
    icon: Brain,
    color: "oklch(0.60 0.22 255)",
    titleAr: "مطابقة بالذكاء الاصطناعي",
    titleEn: "AI-Powered Matching",
    descAr: "نظام AI يحلل سيرتك الذاتية ويطابقها مع أنسب الوظائف بدقة 95%",
    descEn: "AI system analyzes your CV and matches it with the most suitable jobs with 95% accuracy",
  },
  {
    icon: Zap,
    color: "oklch(0.70 0.18 60)",
    titleAr: "تقديم بنقرة واحدة",
    titleEn: "One-Click Apply",
    descAr: "قدّم على مئات الوظائف بنقرة واحدة دون تكرار إدخال بياناتك",
    descEn: "Apply to hundreds of jobs with one click without re-entering your data",
  },
  {
    icon: Shield,
    color: "oklch(0.65 0.18 145)",
    titleAr: "شركات موثّقة",
    titleEn: "Verified Companies",
    descAr: "جميع الشركات على المنصة موثّقة ومراجعة لضمان فرص عمل حقيقية",
    descEn: "All companies on the platform are verified and reviewed to ensure real job opportunities",
  },
  {
    icon: Globe,
    color: "oklch(0.62 0.20 220)",
    titleAr: "تغطية الخليج كاملاً",
    titleEn: "Full GCC Coverage",
    descAr: "أكثر من 30,000 وظيفة في 6 دول خليجية محدّثة يومياً",
    descEn: "More than 30,000 jobs in 6 Gulf countries updated daily",
  },
  {
    icon: TrendingUp,
    color: "oklch(0.65 0.18 25)",
    titleAr: "تحليل السوق",
    titleEn: "Market Insights",
    descAr: "تقارير مفصّلة عن رواتب السوق واتجاهات التوظيف في قطاعك",
    descEn: "Detailed reports on market salaries and hiring trends in your sector",
  },
  {
    icon: Award,
    color: "oklch(0.70 0.15 300)",
    titleAr: "نقاط AI للمرشحين",
    titleEn: "AI Candidate Scoring",
    descAr: "احصل على تقييم AI لسيرتك الذاتية ونصائح لتحسين فرصك",
    descEn: "Get an AI evaluation of your CV and tips to improve your chances",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: Upload,
    titleAr: "ارفع سيرتك الذاتية",
    titleEn: "Upload Your CV",
    descAr: "ارفع سيرتك الذاتية بأي صيغة — PDF أو Word أو LinkedIn",
    descEn: "Upload your CV in any format — PDF, Word, or LinkedIn",
  },
  {
    step: "02",
    icon: Brain,
    titleAr: "تحليل AI الفوري",
    titleEn: "Instant AI Analysis",
    descAr: "يحلل نظامنا مهاراتك وخبراتك ويعطيك نقاط AI فورية",
    descEn: "Our system analyzes your skills and experience and gives you instant AI scores",
  },
  {
    step: "03",
    icon: Target,
    titleAr: "مطابقة ذكية",
    titleEn: "Smart Matching",
    descAr: "نطابقك مع أنسب الوظائف في الخليج بناءً على ملفك الشخصي",
    descEn: "We match you with the most suitable jobs in the Gulf based on your profile",
  },
  {
    step: "04",
    icon: CheckCircle,
    titleAr: "تقديم وتتبع",
    titleEn: "Apply & Track",
    descAr: "قدّم بنقرة واحدة وتابع حالة طلباتك في لوحة تحكم ذكية",
    descEn: "Apply with one click and track your applications in a smart dashboard",
  },
];

export default function Home() {
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLocation, setSearchLocation] = useState("");
  const [stats, setStats] = useState<PlatformStats>({
    total_jobs: 30000,
    total_candidates: 85000,
    total_companies: 1200,
    total_matches: 45000,
  });
  const [featuredJobs, setFeaturedJobs] = useState<Job[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);

  const isAr = lang === "ar";

  // Fetch stats from API
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("https://api.wazafni.net/api/stats");
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch {
        // Use defaults
      } finally {
        setLoadingStats(false);
      }
    };
    fetchStats();
  }, []);

  // Fetch featured jobs
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await fetch("https://api.wazafni.net/api/jobs?limit=6");
        if (res.ok) {
          const data = await res.json();
          setFeaturedJobs(Array.isArray(data) ? data.slice(0, 6) : data.jobs?.slice(0, 6) || []);
        }
      } catch {
        // Use mock data
        setFeaturedJobs([
          { id: "1", title: "مطور واجهات أمامية", company: "أرامكو السعودية", location: "الرياض", type: "دوام كامل", salary: "15,000 - 25,000 ر.س", ai_score: 92 },
          { id: "2", title: "مدير مشاريع", company: "مجموعة الفطيم", location: "دبي", type: "دوام كامل", salary: "18,000 - 30,000 ر.س", ai_score: 87 },
          { id: "3", title: "محلل بيانات", company: "بنك الكويت الوطني", location: "الكويت", type: "دوام كامل", salary: "1,200 - 1,800 د.ك", ai_score: 89 },
          { id: "4", title: "مهندس DevOps", company: "STC", location: "الرياض", type: "دوام كامل", salary: "20,000 - 35,000 ر.س", ai_score: 94 },
          { id: "5", title: "مصمم UX/UI", company: "Careem", location: "دبي", type: "عن بُعد", salary: "12,000 - 20,000 ر.س", ai_score: 85 },
          { id: "6", title: "مدير تسويق رقمي", company: "Noon", location: "دبي", type: "دوام كامل", salary: "15,000 - 22,000 ر.س", ai_score: 88 },
        ]);
      }
    };
    fetchJobs();
  }, []);

  const formatNumber = (n: number) => {
    if (n >= 1000) return `${(n / 1000).toFixed(0)}K+`;
    return `${n}+`;
  };

  const STATS_DISPLAY = [
    { value: formatNumber(stats.total_jobs), labelAr: "وظيفة متاحة", labelEn: "Active Jobs", color: "oklch(0.60 0.22 255)" },
    { value: formatNumber(stats.total_candidates), labelAr: "مرشح مسجّل", labelEn: "Registered Candidates", color: "oklch(0.65 0.18 145)" },
    { value: formatNumber(stats.total_companies), labelAr: "شركة موثّقة", labelEn: "Verified Companies", color: "oklch(0.62 0.20 220)" },
    { value: formatNumber(stats.total_matches), labelAr: "مطابقة ناجحة", labelEn: "Successful Matches", color: "oklch(0.70 0.18 60)" },
  ];

  return (
    <div className="min-h-screen" dir={isAr ? "rtl" : "ltr"}>
      <Navbar lang={lang} onLangToggle={() => setLang(isAr ? "en" : "ar")} />

      {/* ===== HERO SECTION ===== */}
      <section className="relative hero-gradient grid-bg overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute top-20 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl"
          style={{ background: "oklch(0.60 0.22 255)" }} />
        <div className="absolute bottom-10 right-1/4 w-64 h-64 rounded-full opacity-8 blur-3xl"
          style={{ background: "oklch(0.62 0.20 220)" }} />

        <div className="container relative py-20 md:py-28">
          <div className="max-w-3xl mx-auto text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium mb-6 fade-in"
              style={{ background: "oklch(0.60 0.22 255 / 0.12)", border: "1px solid oklch(0.60 0.22 255 / 0.3)", color: "oklch(0.75 0.18 255)" }}>
              <span className="w-1.5 h-1.5 rounded-full pulse-blue inline-block" style={{ background: "oklch(0.60 0.22 255)" }} />
              {isAr ? "منصة التوظيف الذكية #1 في الخليج" : "The #1 Smart Hiring Platform in the Gulf"}
            </div>

            {/* Headline */}
            <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6 fade-in-up">
              {isAr ? (
                <>
                  اعثر على وظيفتك{" "}
                  <span style={{ color: "oklch(0.60 0.22 255)" }}>المثالية</span>
                  {" "}في الخليج
                </>
              ) : (
                <>
                  Find Your{" "}
                  <span style={{ color: "oklch(0.60 0.22 255)" }}>Perfect Job</span>
                  {" "}in the Gulf
                </>
              )}
            </h1>

            <p className="text-lg text-muted-foreground mb-8 leading-relaxed fade-in-up delay-100">
              {isAr
                ? "وظفني تستخدم الذكاء الاصطناعي لمطابقتك مع أنسب الوظائف في السعودية والإمارات والكويت وقطر والبحرين وعُمان"
                : "Wazafni uses AI to match you with the most suitable jobs in Saudi Arabia, UAE, Kuwait, Qatar, Bahrain, and Oman"}
            </p>

            {/* Search Box */}
            <div className="glass rounded-2xl p-2 mb-8 fade-in-up delay-200 max-w-2xl mx-auto">
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="flex-1 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary/50">
                  <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={isAr ? "المسمى الوظيفي أو الشركة..." : "Job title or company..."}
                    className="bg-transparent text-sm outline-none w-full text-foreground placeholder:text-muted-foreground"
                  />
                </div>
                <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-secondary/50 sm:w-48">
                  <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <input
                    type="text"
                    value={searchLocation}
                    onChange={(e) => setSearchLocation(e.target.value)}
                    placeholder={isAr ? "الدولة أو المدينة..." : "Country or city..."}
                    className="bg-transparent text-sm outline-none w-full text-foreground placeholder:text-muted-foreground"
                  />
                </div>
                <Link href={`/jobs?q=${searchQuery}&location=${searchLocation}`}>
                  <Button className="w-full sm:w-auto bg-primary hover:bg-primary/90 px-6 glow-blue">
                    {isAr ? "بحث" : "Search"}
                  </Button>
                </Link>
              </div>
            </div>

            {/* Quick links */}
            <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground fade-in-up delay-300">
              <span>{isAr ? "بحث شائع:" : "Popular:"}</span>
              {["Software Engineer", "مدير مشاريع", "Data Analyst", "UX Designer"].map((tag) => (
                <Link key={tag} href={`/jobs?q=${tag}`}>
                  <span className="px-2.5 py-1 rounded-lg bg-secondary hover:bg-primary/10 hover:text-primary cursor-pointer transition-all text-xs">
                    {tag}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== STATS SECTION ===== */}
      <section className="py-12 border-b border-border/50">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {STATS_DISPLAY.map((stat, i) => (
              <div
                key={i}
                className="fade-in-up text-center p-4 rounded-xl card-gradient border border-border/50"
                style={{ animationDelay: `${i * 0.1}s`, opacity: 0 }}
              >
                <div className="text-3xl font-bold mb-1" style={{ color: stat.color }}>
                  {loadingStats ? "..." : stat.value}
                </div>
                <div className="text-xs text-muted-foreground">
                  {isAr ? stat.labelAr : stat.labelEn}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURED JOBS ===== */}
      <section className="py-16">
        <div className="container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold mb-2">
                {isAr ? "أحدث الوظائف" : "Latest Jobs"}
              </h2>
              <p className="text-muted-foreground text-sm">
                {isAr ? "محدّثة كل 6 ساعات من أبرز المنصات" : "Updated every 6 hours from top platforms"}
              </p>
            </div>
            <Link href="/jobs">
              <Button variant="outline" size="sm" className="gap-1.5 border-border/60">
                {isAr ? "عرض الكل" : "View All"}
                {isAr ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredJobs.map((job, i) => (
              <Link key={job.id} href={`/jobs/${job.id}`}>
                <div
                  className="fade-in-up group p-5 rounded-xl card-gradient border border-border/50 hover:border-primary/40 hover:glow-blue transition-all cursor-pointer"
                  style={{ animationDelay: `${i * 0.08}s`, opacity: 0 }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-lg flex-shrink-0">
                      🏢
                    </div>
                    {job.ai_score && (
                      <span className="badge-blue text-xs px-2 py-0.5 rounded-full font-medium">
                        AI {job.ai_score}%
                      </span>
                    )}
                  </div>
                  <h3 className="font-semibold text-foreground mb-1 group-hover:text-primary transition-colors line-clamp-1">
                    {job.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3">{job.company}</p>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {job.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Briefcase className="w-3 h-3" />
                      {job.type}
                    </span>
                  </div>
                  {job.salary && (
                    <div className="mt-3 pt-3 border-t border-border/50 text-xs font-medium" style={{ color: "oklch(0.65 0.18 145)" }}>
                      {job.salary}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== GCC COVERAGE ===== */}
      <section className="py-14 border-y border-border/50 bg-card/30">
        <div className="container">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold mb-2">
              {isAr ? "تغطية شاملة لدول الخليج" : "Comprehensive GCC Coverage"}
            </h2>
            <p className="text-muted-foreground text-sm">
              {isAr ? "وظائف حقيقية من أبرز الشركات في 6 دول" : "Real jobs from top companies in 6 countries"}
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {GCC_COUNTRIES.map((country, i) => (
              <div
                key={country.name}
                className="fade-in-up text-center p-4 rounded-xl card-gradient border border-border/50 hover:border-primary/30 transition-all"
                style={{ animationDelay: `${i * 0.08}s`, opacity: 0 }}
              >
                <div className="text-3xl mb-2">{country.flag}</div>
                <div className="font-semibold text-sm text-foreground">{country.name}</div>
                <div className="text-xs mt-1" style={{ color: "oklch(0.60 0.22 255)" }}>
                  {country.count}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURES ===== */}
      <section className="py-16">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">
              {isAr ? "لماذا وظفني؟" : "Why Wazafni?"}
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto text-sm">
              {isAr
                ? "منصة متكاملة تجمع أحدث تقنيات الذكاء الاصطناعي مع أوسع قاعدة وظائف في الخليج"
                : "An integrated platform combining the latest AI technologies with the widest job base in the Gulf"}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feature, i) => (
              <div
                key={i}
                className="fade-in-up p-6 rounded-xl card-gradient border border-border/50 hover:border-primary/30 transition-all group"
                style={{ animationDelay: `${i * 0.1}s`, opacity: 0 }}
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: `${feature.color}18`, color: feature.color }}
                >
                  <feature.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                  {isAr ? feature.titleAr : feature.titleEn}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {isAr ? feature.descAr : feature.descEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="py-16 bg-card/30 border-y border-border/50">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">
              {isAr ? "كيف يعمل وظفني؟" : "How Does Wazafni Work?"}
            </h2>
            <p className="text-muted-foreground text-sm">
              {isAr ? "4 خطوات بسيطة للوصول لوظيفة أحلامك" : "4 simple steps to reach your dream job"}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_IT_WORKS.map((step, i) => (
              <div
                key={i}
                className="fade-in-up relative text-center"
                style={{ animationDelay: `${i * 0.15}s`, opacity: 0 }}
              >
                {/* Connector line */}
                {i < HOW_IT_WORKS.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-full w-full h-px border-t border-dashed border-border/60 z-0" />
                )}
                <div className="relative z-10">
                  <div
                    className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center"
                    style={{ background: "oklch(0.60 0.22 255 / 0.12)", border: "1px solid oklch(0.60 0.22 255 / 0.3)" }}
                  >
                    <step.icon className="w-7 h-7" style={{ color: "oklch(0.60 0.22 255)" }} />
                  </div>
                  <div className="text-xs font-mono text-muted-foreground mb-2">{step.step}</div>
                  <h3 className="font-semibold text-foreground mb-2">
                    {isAr ? step.titleAr : step.titleEn}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {isAr ? step.descAr : step.descEn}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section className="py-20">
        <div className="container">
          <div
            className="rounded-2xl p-10 md:p-16 text-center relative overflow-hidden"
            style={{
              background: "radial-gradient(ellipse 80% 60% at 50% 50%, oklch(0.60 0.22 255 / 0.2), oklch(0.15 0.012 245))",
              border: "1px solid oklch(0.60 0.22 255 / 0.3)"
            }}
          >
            <div className="absolute inset-0 grid-bg opacity-30" />
            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                {isAr ? "ابدأ رحلتك المهنية اليوم" : "Start Your Career Journey Today"}
              </h2>
              <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
                {isAr
                  ? "انضم لأكثر من 85,000 مرشح يستخدمون وظفني للعثور على وظائفهم المثالية في الخليج"
                  : "Join over 85,000 candidates using Wazafni to find their perfect jobs in the Gulf"}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link href="/cv-analyzer">
                  <Button size="lg" className="gap-2 bg-primary hover:bg-primary/90 glow-blue px-8">
                    <Upload className="w-4 h-4" />
                    {isAr ? "ارفع سيرتك الذاتية مجاناً" : "Upload Your CV for Free"}
                  </Button>
                </Link>
                <Link href="/jobs">
                  <Button size="lg" variant="outline" className="gap-2 border-border/60 px-8">
                    <Search className="w-4 h-4" />
                    {isAr ? "تصفح الوظائف" : "Browse Jobs"}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer lang={lang} />
    </div>
  );
}
