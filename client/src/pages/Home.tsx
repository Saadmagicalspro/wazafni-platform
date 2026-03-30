import { useState, useEffect } from "react";
import { Link } from "wouter";
import {
  Search, MapPin, Briefcase, Building2, Sparkles, ArrowLeft,
  TrendingUp, Users, Award, CheckCircle, Star, ChevronRight,
  FileText, BarChart3, Zap, Shield, Clock, Globe
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { trpc } from "@/lib/trpc";

// ─── Stats Counter ────────────────────────────────────────────────────────────

function StatCard({ value, label, suffix = "" }: { value: number; label: string; suffix?: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const duration = 1800;
    const steps = 60;
    const increment = value / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) { setCount(value); clearInterval(timer); }
      else setCount(Math.floor(current));
    }, duration / steps);
    return () => clearInterval(timer);
  }, [value]);

  return (
    <div className="text-center">
      <div className="text-3xl font-bold mb-1" style={{ color: "var(--color-ink-800)" }}>
        +{count.toLocaleString("ar")}{suffix}
      </div>
      <div className="text-sm" style={{ color: "var(--color-ink-400)" }}>{label}</div>
    </div>
  );
}

// ─── Job Card ─────────────────────────────────────────────────────────────────

function JobCard({ job }: { job: { title: string; company: string; location: string; type: string; salary?: string; match?: number; logo?: string } }) {
  return (
    <Link href="/jobs">
      <div
        className="p-5 rounded-2xl cursor-pointer transition-all duration-200 group"
        style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLElement).style.borderColor = "var(--color-sage-300)";
          (e.currentTarget as HTMLElement).style.boxShadow = "var(--shadow-md)";
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLElement).style.borderColor = "var(--color-border)";
          (e.currentTarget as HTMLElement).style.boxShadow = "none";
        }}
      >
        <div className="flex items-start gap-3 mb-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0"
            style={{ background: "var(--color-sage-100)", color: "var(--color-sage-700)" }}
          >
            {job.logo || job.company.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm leading-tight mb-0.5 group-hover:text-sage-700 transition-colors" style={{ color: "var(--color-ink-800)" }}>
              {job.title}
            </h3>
            <p className="text-xs" style={{ color: "var(--color-ink-500)" }}>{job.company}</p>
          </div>
          {job.match && (
            <span
              className="text-xs px-2 py-1 rounded-full font-medium flex-shrink-0"
              style={{ background: "var(--color-sage-100)", color: "var(--color-sage-700)" }}
            >
              {job.match}% تطابق
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <span className="flex items-center gap-1 text-xs" style={{ color: "var(--color-ink-400)" }}>
            <MapPin className="w-3 h-3" /> {job.location}
          </span>
          <span
            className="text-xs px-2 py-0.5 rounded-full"
            style={{ background: "var(--color-cream-200)", color: "var(--color-ink-500)" }}
          >
            {job.type}
          </span>
          {job.salary && (
            <span className="text-xs font-medium" style={{ color: "var(--color-sage-600)" }}>{job.salary}</span>
          )}
        </div>
      </div>
    </Link>
  );
}

// ─── Feature Card ─────────────────────────────────────────────────────────────

function FeatureCard({ icon, title, desc, color }: { icon: React.ReactNode; title: string; desc: string; color: string }) {
  return (
    <div
      className="p-6 rounded-2xl"
      style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}
    >
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
        style={{ background: color + "20", color }}
      >
        {icon}
      </div>
      <h3 className="font-semibold mb-2" style={{ color: "var(--color-ink-800)" }}>{title}</h3>
      <p className="text-sm leading-relaxed" style={{ color: "var(--color-ink-500)" }}>{desc}</p>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLocation, setSearchLocation] = useState("");
  const [activeTab, setActiveTab] = useState<"seeker" | "company">("seeker");

  const { data: platformStats } = trpc.platform.stats.useQuery();
  const { data: featuredJobsData } = trpc.jobs.list.useQuery({ limit: 6 });

  const mockJobs = [
    { title: "مهندس برمجيات أول", company: "أرامكو السعودية", location: "الرياض", type: "دوام كامل", salary: "25,000 ر.س", match: 94 },
    { title: "مدير تسويق رقمي", company: "نون", location: "دبي", type: "دوام كامل", salary: "18,000 ر.س", match: 87 },
    { title: "محلل بيانات", company: "STC", location: "الرياض", type: "دوام كامل", salary: "15,000 ر.س", match: 82 },
    { title: "مصمم UX/UI", company: "Careem", location: "دبي", type: "عن بُعد", salary: "12,000 ر.س", match: 79 },
    { title: "مدير مشاريع", company: "NEOM", location: "تبوك", type: "دوام كامل", salary: "30,000 ر.س", match: 76 },
    { title: "محاسب قانوني", company: "Deloitte", location: "الكويت", type: "دوام كامل", salary: "9,000 د.ك", match: 73 },
  ];

  const popularSearches = ["مهندس برمجيات", "محاسب", "مدير مبيعات", "مصمم جرافيك", "محلل بيانات", "طبيب", "مدرس"];

  const features = [
    { icon: <Sparkles className="w-5 h-5" />, title: "مطابقة ذكية بالـ AI", desc: "يحلل الذكاء الاصطناعي سيرتك ويطابقها مع الوظائف المناسبة بدقة 94%", color: "var(--color-sage-600)" },
    { icon: <FileText className="w-5 h-5" />, title: "تحليل وتحسين السيرة", desc: "احصل على تقرير مفصّل لسيرتك الذاتية مع اقتراحات تحسين فورية", color: "var(--color-blue-600)" },
    { icon: <BarChart3 className="w-5 h-5" />, title: "رؤى سوق العمل", desc: "إحصائيات حية عن الرواتب والمهارات المطلوبة في كل قطاع", color: "var(--color-amber-600)" },
    { icon: <Zap className="w-5 h-5" />, title: "تقديم بنقرة واحدة", desc: "قدّم على عشرات الوظائف في ثوانٍ مع ملفك الشخصي المحفوظ", color: "var(--color-purple-600)" },
    { icon: <Shield className="w-5 h-5" />, title: "خصوصية تامة", desc: "تحكم كامل بمن يرى سيرتك — أخفها عن شركتك الحالية بنقرة", color: "var(--color-red-600)" },
    { icon: <Globe className="w-5 h-5" />, title: "6 دول خليجية", desc: "وظائف في السعودية والإمارات والكويت وقطر والبحرين وعُمان", color: "var(--color-teal-600)" },
  ];

  const companyFeatures = [
    { icon: <Users className="w-5 h-5" />, title: "قاعدة مرشحين ضخمة", desc: "وصول فوري لأكثر من 5,200 مرشح مؤهل في الخليج", color: "var(--color-sage-600)" },
    { icon: <Sparkles className="w-5 h-5" />, title: "فرز AI للمرشحين", desc: "دع الذكاء الاصطناعي يختار أفضل 10 مرشحين من مئات الطلبات", color: "var(--color-blue-600)" },
    { icon: <BarChart3 className="w-5 h-5" />, title: "لوحة CRM متكاملة", desc: "تتبع كل مرحلة من التوظيف — من الطلب حتى التعيين", color: "var(--color-amber-600)" },
    { icon: <Clock className="w-5 h-5" />, title: "توفير 80% من الوقت", desc: "أتمتة الفرز والتواصل الأولي مع المرشحين", color: "var(--color-purple-600)" },
  ];

  const testimonials = [
    { name: "أحمد الشمري", role: "مهندس برمجيات", company: "أرامكو", text: "وجدت وظيفتي الحالية خلال أسبوع واحد فقط. محلل الـ AI أعطاني نقاط تحسين دقيقة جداً لسيرتي.", rating: 5 },
    { name: "سارة المنصور", role: "مدير موارد بشرية", company: "STC", text: "وفّرنا أكثر من 70% من وقت الفرز. الـ AI يختار المرشحين المناسبين بدقة مذهلة.", rating: 5 },
    { name: "خالد العتيبي", role: "محلل مالي", company: "بنك الراجحي", text: "الواجهة سهلة جداً وتنبيهات الوظائف دقيقة. أنصح كل باحث عن عمل باستخدامها.", rating: 5 },
  ];

  return (
    <div dir="rtl" style={{ background: "var(--color-background)", minHeight: "100vh" }}>
      <Navbar />

      {/* ─── Hero Section ─────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden" style={{ background: "var(--color-cream-50)", borderBottom: "1px solid var(--color-border)" }}>
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-30" style={{
          backgroundImage: `radial-gradient(circle at 20% 50%, var(--color-sage-200) 0%, transparent 50%), radial-gradient(circle at 80% 20%, var(--color-cream-300) 0%, transparent 40%)`
        }} />

        <div className="container relative py-20 lg:py-28">
          <div className="max-w-3xl mx-auto text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-6"
              style={{ background: "var(--color-sage-100)", color: "var(--color-sage-700)", border: "1px solid var(--color-sage-200)" }}>
              <Sparkles className="w-3.5 h-3.5" />
              منصة التوظيف الذكية #1 في الخليج
            </div>

            {/* Headline */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-5" style={{ color: "var(--color-ink-900)" }}>
              اعثر على{" "}
              <span style={{ color: "var(--color-sage-600)" }}>وظيفتك المثالية</span>
              {" "}بالذكاء الاصطناعي
            </h1>
            <p className="text-lg md:text-xl leading-relaxed mb-10" style={{ color: "var(--color-ink-500)" }}>
              وظفني يستخدم الذكاء الاصطناعي لمطابقة مهاراتك مع أفضل الوظائف في 6 دول خليجية — بدقة 94% وفي أقل من 24 ساعة
            </p>

            {/* Tab Switcher */}
            <div className="inline-flex rounded-xl p-1 mb-8" style={{ background: "var(--color-cream-200)" }}>
              {[
                { id: "seeker", label: "أبحث عن وظيفة", icon: <Briefcase className="w-4 h-4" /> },
                { id: "company", label: "أبحث عن موظفين", icon: <Building2 className="w-4 h-4" /> },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as "seeker" | "company")}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all"
                  style={{
                    background: activeTab === tab.id ? "var(--color-card)" : "transparent",
                    color: activeTab === tab.id ? "var(--color-ink-800)" : "var(--color-ink-500)",
                    boxShadow: activeTab === tab.id ? "var(--shadow-sm)" : "none",
                  }}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search Bar */}
            <div
              className="flex flex-col md:flex-row gap-3 p-2 rounded-2xl mb-5"
              style={{ background: "var(--color-card)", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-md)" }}
            >
              <div className="flex items-center gap-2 flex-1 px-3">
                <Search className="w-4 h-4 flex-shrink-0" style={{ color: "var(--color-ink-400)" }} />
                <input
                  type="text"
                  placeholder={activeTab === "seeker" ? "المسمى الوظيفي أو الشركة أو المهارة" : "القطاع أو المسمى الوظيفي المطلوب"}
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="flex-1 bg-transparent outline-none text-sm"
                  style={{ color: "var(--color-ink-800)" }}
                />
              </div>
              <div className="w-px hidden md:block" style={{ background: "var(--color-border)" }} />
              <div className="flex items-center gap-2 flex-1 px-3">
                <MapPin className="w-4 h-4 flex-shrink-0" style={{ color: "var(--color-ink-400)" }} />
                <input
                  type="text"
                  placeholder="الدولة أو المدينة"
                  value={searchLocation}
                  onChange={e => setSearchLocation(e.target.value)}
                  className="flex-1 bg-transparent outline-none text-sm"
                  style={{ color: "var(--color-ink-800)" }}
                />
              </div>
              <Link href={`/jobs?q=${searchQuery}&loc=${searchLocation}`}>
                <button
                  className="px-8 py-3 rounded-xl text-sm font-semibold text-white transition-all"
                  style={{ background: "var(--color-sage-600)" }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "var(--color-sage-700)"}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "var(--color-sage-600)"}
                >
                  {activeTab === "seeker" ? "ابحث عن وظيفة" : "ابحث عن مرشح"}
                </button>
              </Link>
            </div>

            {/* Popular Searches */}
            <div className="flex items-center gap-2 flex-wrap justify-center">
              <span className="text-xs" style={{ color: "var(--color-ink-400)" }}>الأكثر بحثاً:</span>
              {popularSearches.map((term, i) => (
                <Link key={i} href={`/jobs?q=${term}`}>
                  <span
                    className="text-xs px-3 py-1 rounded-full cursor-pointer transition-all"
                    style={{ background: "var(--color-cream-200)", color: "var(--color-ink-600)" }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "var(--color-sage-100)"}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "var(--color-cream-200)"}
                  >
                    {term}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Stats Bar ────────────────────────────────────────────────────────── */}
      <section style={{ background: "var(--color-card)", borderBottom: "1px solid var(--color-border)" }}>
        <div className="container py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <StatCard value={platformStats?.totalJobs || 660} label="وظيفة نشطة" suffix="" />
            <StatCard value={platformStats?.totalCompanies || 5200} label="شركة موثّقة" suffix="" />
            <StatCard value={94} label="دقة مطابقة AI" suffix="%" />
            <StatCard value={6} label="دول خليجية" suffix="" />
          </div>
        </div>
      </section>

      {/* ─── Featured Jobs ────────────────────────────────────────────────────── */}
      <section className="container py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold mb-1" style={{ color: "var(--color-ink-800)" }}>
              وظائف مميزة
            </h2>
            <p className="text-sm" style={{ color: "var(--color-ink-400)" }}>
              مختارة بالذكاء الاصطناعي بناءً على الطلب الأعلى
            </p>
          </div>
          <Link href="/jobs">
            <button className="flex items-center gap-1.5 text-sm font-medium" style={{ color: "var(--color-sage-600)" }}>
              عرض الكل
              <ArrowLeft className="w-4 h-4" />
            </button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(featuredJobsData?.length ? featuredJobsData : mockJobs).map((job: any, i: number) => (
            <JobCard key={i} job={job} />
          ))}
        </div>

        <div className="text-center mt-8">
          <Link href="/jobs">
            <button
              className="px-8 py-3 rounded-xl text-sm font-semibold"
              style={{ background: "var(--color-cream-200)", color: "var(--color-ink-700)", border: "1px solid var(--color-border)" }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "var(--color-sage-100)"}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "var(--color-cream-200)"}
            >
              استعرض جميع الوظائف
            </button>
          </Link>
        </div>
      </section>

      {/* ─── Features for Job Seekers ─────────────────────────────────────────── */}
      <section style={{ background: "var(--color-cream-100)", borderTop: "1px solid var(--color-border)", borderBottom: "1px solid var(--color-border)" }}>
        <div className="container py-16">
          <div className="text-center mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest mb-3 block" style={{ color: "var(--color-sage-600)" }}>
              للباحثين عن عمل
            </span>
            <h2 className="text-3xl font-bold mb-3" style={{ color: "var(--color-ink-800)" }}>
              كل ما تحتاجه للحصول على وظيفتك
            </h2>
            <p className="text-base max-w-xl mx-auto" style={{ color: "var(--color-ink-500)" }}>
              أدوات مدعومة بالذكاء الاصطناعي تساعدك على التميز وإيجاد الفرصة المناسبة بأسرع وقت
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <FeatureCard key={i} {...f} />
            ))}
          </div>

          <div className="text-center mt-10">
            <Link href="/cv-analyzer">
              <button
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl text-sm font-semibold text-white"
                style={{ background: "var(--color-sage-600)" }}
              >
                <Sparkles className="w-4 h-4" />
                حلّل سيرتك الذاتية مجاناً
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── CV Analyzer CTA ──────────────────────────────────────────────────── */}
      <section className="container py-16">
        <div
          className="rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center gap-8"
          style={{ background: "var(--color-sage-600)" }}
        >
          <div className="flex-1 text-center md:text-right">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
              كيف تبدو سيرتك الذاتية للمسؤولين؟
            </h2>
            <p className="text-base mb-6" style={{ color: "oklch(0.92 0.04 145)" }}>
              محلل AI يعطيك نقاطاً من 100 ويحدد نقاط القوة والضعف وكيفية التحسين — مجاناً
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
              <Link href="/cv-analyzer">
                <button className="px-6 py-3 rounded-xl text-sm font-semibold text-white" style={{ background: "rgba(255,255,255,0.2)" }}>
                  ارفع سيرتك الآن
                </button>
              </Link>
              <Link href="/cv-builder">
                <button className="px-6 py-3 rounded-xl text-sm font-semibold" style={{ background: "white", color: "var(--color-sage-700)" }}>
                  أنشئ سيرة ذاتية جديدة
                </button>
              </Link>
            </div>
          </div>
          <div className="flex-shrink-0">
            <div className="w-40 h-40 rounded-2xl flex items-center justify-center" style={{ background: "rgba(255,255,255,0.15)" }}>
              <div className="text-center">
                <div className="text-5xl font-bold text-white mb-1">94</div>
                <div className="text-sm" style={{ color: "oklch(0.92 0.04 145)" }}>نقطة من 100</div>
                <div className="text-xs mt-1" style={{ color: "oklch(0.85 0.04 145)" }}>متوسط نتائجنا</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── For Companies ────────────────────────────────────────────────────── */}
      <section style={{ background: "var(--color-cream-100)", borderTop: "1px solid var(--color-border)", borderBottom: "1px solid var(--color-border)" }}>
        <div className="container py-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest mb-3 block" style={{ color: "var(--color-sage-600)" }}>
                للشركات وأصحاب العمل
              </span>
              <h2 className="text-3xl font-bold mb-4" style={{ color: "var(--color-ink-800)" }}>
                وظّف أفضل المواهب بذكاء وسرعة
              </h2>
              <p className="text-base leading-relaxed mb-8" style={{ color: "var(--color-ink-500)" }}>
                منصة متكاملة لإدارة التوظيف من نشر الوظيفة حتى تعيين الموظف — مع ذكاء اصطناعي يوفّر 80% من وقتك
              </p>

              <div className="space-y-4 mb-8">
                {companyFeatures.map((f, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: f.color + "20", color: f.color }}>
                      {f.icon}
                    </div>
                    <div>
                      <div className="font-semibold text-sm mb-0.5" style={{ color: "var(--color-ink-800)" }}>{f.title}</div>
                      <div className="text-sm" style={{ color: "var(--color-ink-500)" }}>{f.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-3">
                <Link href="/company/post-job">
                  <button className="px-6 py-3 rounded-xl text-sm font-semibold text-white" style={{ background: "var(--color-sage-600)" }}>
                    انشر وظيفة مجاناً
                  </button>
                </Link>
                <Link href="/pricing">
                  <button className="px-6 py-3 rounded-xl text-sm font-semibold" style={{ background: "var(--color-cream-200)", color: "var(--color-ink-700)" }}>
                    عرض الأسعار
                  </button>
                </Link>
              </div>
            </div>

            {/* Company Stats */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { value: "5,200+", label: "شركة تثق بنا", icon: <Building2 className="w-5 h-5" /> },
                { value: "80%", label: "توفير في وقت الفرز", icon: <Clock className="w-5 h-5" /> },
                { value: "660+", label: "وظيفة منشورة", icon: <Briefcase className="w-5 h-5" /> },
                { value: "24h", label: "متوسط وقت التوظيف", icon: <Zap className="w-5 h-5" /> },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="p-5 rounded-2xl text-center"
                  style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}
                >
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-3" style={{ background: "var(--color-sage-100)", color: "var(--color-sage-600)" }}>
                    {stat.icon}
                  </div>
                  <div className="text-2xl font-bold mb-1" style={{ color: "var(--color-ink-800)" }}>{stat.value}</div>
                  <div className="text-xs" style={{ color: "var(--color-ink-400)" }}>{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── Market Insights Preview ──────────────────────────────────────────── */}
      <section className="container py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold mb-1" style={{ color: "var(--color-ink-800)" }}>رؤى سوق العمل</h2>
            <p className="text-sm" style={{ color: "var(--color-ink-400)" }}>أحدث البيانات والإحصائيات من الخليج</p>
          </div>
          <Link href="/insights">
            <button className="flex items-center gap-1.5 text-sm font-medium" style={{ color: "var(--color-sage-600)" }}>
              عرض الكل <ArrowLeft className="w-4 h-4" />
            </button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { title: "أعلى الرواتب في السعودية 2025", category: "رواتب", time: "منذ يومين", icon: <TrendingUp className="w-4 h-4" /> },
            { title: "أكثر 10 مهارات مطلوبة في الإمارات", category: "مهارات", time: "منذ أسبوع", icon: <Award className="w-4 h-4" /> },
            { title: "توقعات سوق العمل الخليجي 2025", category: "تقارير", time: "منذ أسبوعين", icon: <BarChart3 className="w-4 h-4" /> },
          ].map((article, i) => (
            <Link key={i} href="/insights">
              <div
                className="p-5 rounded-2xl cursor-pointer transition-all"
                style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = "var(--color-sage-300)"}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = "var(--color-border)"}
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs px-2 py-1 rounded-full" style={{ background: "var(--color-sage-100)", color: "var(--color-sage-700)" }}>
                    {article.category}
                  </span>
                  <span className="text-xs" style={{ color: "var(--color-ink-400)" }}>{article.time}</span>
                </div>
                <h3 className="font-semibold text-sm mb-3" style={{ color: "var(--color-ink-800)" }}>{article.title}</h3>
                <div className="flex items-center gap-1 text-xs font-medium" style={{ color: "var(--color-sage-600)" }}>
                  {article.icon}
                  اقرأ المزيد
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ─── Testimonials ─────────────────────────────────────────────────────── */}
      <section style={{ background: "var(--color-cream-100)", borderTop: "1px solid var(--color-border)" }}>
        <div className="container py-16">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold mb-2" style={{ color: "var(--color-ink-800)" }}>ماذا يقول مستخدمونا</h2>
            <p className="text-sm" style={{ color: "var(--color-ink-400)" }}>آراء حقيقية من باحثين عن عمل وشركات</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {testimonials.map((t, i) => (
              <div key={i} className="p-6 rounded-2xl" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(t.rating)].map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-current" style={{ color: "var(--color-amber-500)" }} />
                  ))}
                </div>
                <p className="text-sm leading-relaxed mb-4" style={{ color: "var(--color-ink-600)" }}>"{t.text}"</p>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: "var(--color-sage-100)", color: "var(--color-sage-700)" }}>
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-semibold" style={{ color: "var(--color-ink-800)" }}>{t.name}</div>
                    <div className="text-xs" style={{ color: "var(--color-ink-400)" }}>{t.role} · {t.company}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Final CTA ────────────────────────────────────────────────────────── */}
      <section className="container py-16">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold mb-4" style={{ color: "var(--color-ink-800)" }}>
            ابدأ رحلتك المهنية اليوم
          </h2>
          <p className="text-base mb-8" style={{ color: "var(--color-ink-500)" }}>
            انضم لأكثر من 50,000 محترف يستخدمون وظفني للعثور على فرصهم المثالية
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/register">
              <button className="px-8 py-3.5 rounded-xl text-sm font-semibold text-white" style={{ background: "var(--color-sage-600)" }}>
                أنشئ حسابك مجاناً
              </button>
            </Link>
            <Link href="/jobs">
              <button className="px-8 py-3.5 rounded-xl text-sm font-semibold" style={{ background: "var(--color-cream-200)", color: "var(--color-ink-700)" }}>
                تصفح الوظائف
              </button>
            </Link>
          </div>
          <p className="text-xs mt-4" style={{ color: "var(--color-ink-400)" }}>
            <CheckCircle className="w-3.5 h-3.5 inline ml-1" style={{ color: "var(--color-sage-500)" }} />
            مجاني تماماً للباحثين عن عمل — لا بطاقة ائتمانية مطلوبة
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
}
