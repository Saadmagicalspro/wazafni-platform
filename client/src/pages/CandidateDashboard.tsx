import { useState } from "react";
import { Link } from "wouter";
import {
  LayoutDashboard, Briefcase, FileText, Bell, Settings,
  Sparkles, MapPin, Clock, CheckCircle, ChevronRight,
  ArrowUpRight, TrendingUp, User, Upload
} from "lucide-react";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

const SIDEBAR_ITEMS = [
  { id: "overview", label: "نظرة عامة", icon: LayoutDashboard },
  { id: "applications", label: "طلباتي", icon: Briefcase },
  { id: "matches", label: "وظائف مقترحة", icon: Sparkles },
  { id: "cv", label: "سيرتي الذاتية", icon: FileText },
  { id: "alerts", label: "تنبيهاتي", icon: Bell },
  { id: "settings", label: "الإعدادات", icon: Settings },
];

const MOCK_APPLICATIONS = [
  { id: "1", title: "مطور Frontend", company: "Noon", location: "دبي", status: "interview", date: "منذ 3 أيام", salary: "12,000 ر.س" },
  { id: "2", title: "مهندس برمجيات", company: "Aramco", location: "الظهران", status: "review", date: "منذ أسبوع", salary: "18,000 ر.س" },
  { id: "3", title: "محلل بيانات", company: "STC", location: "الرياض", status: "applied", date: "منذ أسبوعين", salary: "10,000 ر.س" },
  { id: "4", title: "مطور React", company: "Careem", location: "دبي", status: "rejected", date: "منذ شهر", salary: "14,000 ر.س" },
];

const MOCK_MATCHES = [
  { id: "1", title: "Senior Frontend Developer", company: "Noon", location: "دبي", score: 96, salary: "15,000 ر.س", type: "دوام كامل" },
  { id: "2", title: "React Developer", company: "Jarir", location: "الرياض", score: 91, salary: "12,000 ر.س", type: "دوام كامل" },
  { id: "3", title: "UI Engineer", company: "Zid", location: "الرياض", score: 88, salary: "11,000 ر.س", type: "عن بُعد" },
  { id: "4", title: "Frontend Lead", company: "Tamara", location: "الرياض", score: 85, salary: "18,000 ر.س", type: "هجين" },
];

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; bg: string; color: string }> = {
    applied: { label: "تم التقديم", bg: "var(--color-cream-200)", color: "var(--color-ink-600)" },
    review: { label: "قيد المراجعة", bg: "#fffbeb", color: "#b45309" },
    interview: { label: "مقابلة", bg: "var(--color-sage-100)", color: "var(--color-sage-700)" },
    offer: { label: "عرض عمل", bg: "#eff6ff", color: "#1d4ed8" },
    rejected: { label: "مرفوض", bg: "#fef2f2", color: "#dc2626" },
    hired: { label: "تم التوظيف", bg: "#f0fdf4", color: "#15803d" },
  };
  const s = map[status] || map.applied;
  return <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ background: s.bg, color: s.color }}>{s.label}</span>;
}

function OverviewTab() {
  const stats = [
    { label: "طلبات مقدّمة", value: "12", icon: Briefcase, color: "var(--color-sage-600)" },
    { label: "مقابلات قادمة", value: "2", icon: Clock, color: "#d97706" },
    { label: "وظائف مقترحة", value: "28", icon: Sparkles, color: "#2563eb" },
    { label: "نسبة الاستجابة", value: "67%", icon: TrendingUp, color: "#16a34a" },
  ];
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <div key={i} className="rounded-2xl p-5" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${s.color}15` }}>
                <s.icon className="w-4 h-4" style={{ color: s.color }} />
              </div>
              <ArrowUpRight className="w-3.5 h-3.5" style={{ color: "var(--color-sage-500)" }} />
            </div>
            <div className="text-2xl font-bold mb-1" style={{ color: "var(--color-ink-800)" }}>{s.value}</div>
            <div className="text-xs" style={{ color: "var(--color-ink-500)" }}>{s.label}</div>
          </div>
        ))}
      </div>
      {/* CV Score */}
      <div className="rounded-2xl p-5" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold flex items-center gap-2" style={{ color: "var(--color-ink-800)" }}>
            <Sparkles className="w-4 h-4" style={{ color: "var(--color-sage-600)" }} />تقييم سيرتك الذاتية
          </h3>
          <Link href="/cv-analyzer">
            <button className="text-xs px-3 py-1.5 rounded-lg" style={{ background: "var(--color-sage-100)", color: "var(--color-sage-700)" }}>تحسين السيرة</button>
          </Link>
        </div>
        <div className="flex items-center gap-6">
          <div className="relative w-20 h-20 flex-shrink-0">
            <svg viewBox="0 0 36 36" className="w-20 h-20 -rotate-90">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--color-cream-200)" strokeWidth="3" />
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--color-sage-500)" strokeWidth="3"
                strokeDasharray="78 22" strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-lg font-bold" style={{ color: "var(--color-sage-700)" }}>78</span>
            </div>
          </div>
          <div className="flex-1">
            <div className="grid grid-cols-2 gap-3">
              {[{ label: "المهارات", score: 85 }, { label: "الخبرة", score: 72 }, { label: "التعليم", score: 90 }, { label: "الكلمات المفتاحية", score: 65 }].map(item => (
                <div key={item.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span style={{ color: "var(--color-ink-600)" }}>{item.label}</span>
                    <span style={{ color: "var(--color-ink-700)" }}>{item.score}%</span>
                  </div>
                  <div className="h-1.5 rounded-full" style={{ background: "var(--color-cream-200)" }}>
                    <div className="h-1.5 rounded-full" style={{ width: `${item.score}%`, background: "var(--color-sage-500)" }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {/* Recent Applications */}
      <div className="rounded-2xl p-5" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold" style={{ color: "var(--color-ink-800)" }}>آخر الطلبات</h3>
        </div>
        <div className="space-y-3">
          {MOCK_APPLICATIONS.slice(0, 3).map(app => (
            <div key={app.id} className="flex items-center justify-between py-2" style={{ borderBottom: "1px solid var(--color-border)" }}>
              <div>
                <p className="text-sm font-medium" style={{ color: "var(--color-ink-800)" }}>{app.title}</p>
                <p className="text-xs" style={{ color: "var(--color-ink-500)" }}>{app.company} · {app.location}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={app.status} />
                <span className="text-xs" style={{ color: "var(--color-ink-400)" }}>{app.date}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ApplicationsTab() {
  return (
    <div>
      <h3 className="font-semibold mb-4" style={{ color: "var(--color-ink-800)" }}>طلباتي ({MOCK_APPLICATIONS.length})</h3>
      <div className="space-y-3">
        {MOCK_APPLICATIONS.map(app => (
          <div key={app.id} className="rounded-2xl p-4 flex items-center justify-between"
            style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold"
                style={{ background: "var(--color-cream-200)", color: "var(--color-ink-600)" }}>{app.company[0]}</div>
              <div>
                <p className="text-sm font-medium" style={{ color: "var(--color-ink-800)" }}>{app.title}</p>
                <p className="text-xs" style={{ color: "var(--color-ink-500)" }}>{app.company} · {app.location}</p>
                <p className="text-xs mt-0.5" style={{ color: "var(--color-sage-600)" }}>{app.salary}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge status={app.status} />
              <span className="text-xs" style={{ color: "var(--color-ink-400)" }}>{app.date}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MatchesTab() {
  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-5 h-5" style={{ color: "var(--color-sage-600)" }} />
        <h3 className="font-semibold" style={{ color: "var(--color-ink-800)" }}>وظائف مقترحة بالذكاء الاصطناعي</h3>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {MOCK_MATCHES.map(job => (
          <div key={job.id} className="rounded-2xl p-4" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-sm font-semibold" style={{ color: "var(--color-ink-800)" }}>{job.title}</p>
                <p className="text-xs mt-0.5" style={{ color: "var(--color-ink-500)" }}>{job.company}</p>
              </div>
              <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg"
                style={{ background: "var(--color-sage-100)", color: "var(--color-sage-700)" }}>
                <Sparkles className="w-3 h-3" />{job.score}%
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs mb-3" style={{ color: "var(--color-ink-500)" }}>
              <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>
              <span>{job.salary}</span>
              <span className="px-2 py-0.5 rounded-full" style={{ background: "var(--color-cream-100)", color: "var(--color-ink-600)" }}>{job.type}</span>
            </div>
            <button className="w-full py-2 rounded-xl text-xs font-medium"
              style={{ background: "var(--color-sage-600)", color: "white" }}>تقدّم الآن</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function CVTab() {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl p-6 text-center" style={{ background: "var(--color-card)", border: "2px dashed var(--color-border)" }}>
        <Upload className="w-10 h-10 mx-auto mb-3" style={{ color: "var(--color-ink-300)" }} />
        <p className="text-sm font-medium mb-1" style={{ color: "var(--color-ink-700)" }}>رفع سيرة ذاتية جديدة</p>
        <p className="text-xs mb-4" style={{ color: "var(--color-ink-400)" }}>PDF أو Word — حد أقصى 5 ميجابايت</p>
        <button className="px-5 py-2 rounded-xl text-sm font-medium"
          style={{ background: "var(--color-sage-600)", color: "white" }}>اختر ملف</button>
      </div>
      <Link href="/cv-analyzer">
        <div className="rounded-2xl p-5 cursor-pointer" style={{ background: "var(--color-sage-50)", border: "1px solid var(--color-sage-200)" }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "var(--color-sage-100)" }}>
              <Sparkles className="w-5 h-5" style={{ color: "var(--color-sage-600)" }} />
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: "var(--color-sage-800)" }}>تحليل وتحسين السيرة بالذكاء الاصطناعي</p>
              <p className="text-xs" style={{ color: "var(--color-sage-600)" }}>احصل على تقرير مفصّل وتوصيات للتحسين</p>
            </div>
            <ChevronRight className="w-4 h-4 mr-auto" style={{ color: "var(--color-sage-500)" }} />
          </div>
        </div>
      </Link>
    </div>
  );
}

export default function CandidateDashboard() {
  const { isAuthenticated, user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");

  if (!isAuthenticated) {
    return (
      <div dir="rtl" style={{ background: "var(--color-background)", minHeight: "100vh" }}>
        <Navbar />
        <div className="container py-20 text-center">
          <User className="w-12 h-12 mx-auto mb-4" style={{ color: "var(--color-ink-300)" }} />
          <h2 className="text-xl font-bold mb-2" style={{ color: "var(--color-ink-800)" }}>يتطلب تسجيل الدخول</h2>
          <p className="text-sm mb-6" style={{ color: "var(--color-ink-500)" }}>سجّل دخولك للوصول للوحة التحكم</p>
          <a href={getLoginUrl()} className="px-6 py-3 rounded-xl text-sm font-semibold"
            style={{ background: "var(--color-sage-600)", color: "white" }}>تسجيل الدخول</a>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case "overview": return <OverviewTab />;
      case "applications": return <ApplicationsTab />;
      case "matches": return <MatchesTab />;
      case "cv": return <CVTab />;
      default: return (
        <div className="rounded-2xl p-8 text-center" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
          <Settings className="w-10 h-10 mx-auto mb-3" style={{ color: "var(--color-ink-300)" }} />
          <p style={{ color: "var(--color-ink-500)" }}>قريباً</p>
        </div>
      );
    }
  };

  return (
    <div dir="rtl" style={{ background: "var(--color-background)", minHeight: "100vh" }}>
      <Navbar />
      <div className="container py-6">
        <div className="flex gap-6">
          {/* Sidebar */}
          <aside className="w-56 flex-shrink-0 hidden lg:block">
            <div className="rounded-2xl p-4 sticky top-6" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
              <div className="flex items-center gap-3 mb-5 pb-4" style={{ borderBottom: "1px solid var(--color-border)" }}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-base font-bold"
                  style={{ background: "var(--color-cream-200)", color: "var(--color-ink-600)" }}>
                  {user?.name?.[0] || "م"}
                </div>
                <div>
                  <p className="text-sm font-semibold" style={{ color: "var(--color-ink-800)" }}>{user?.name || "المستخدم"}</p>
                  <p className="text-xs" style={{ color: "var(--color-ink-400)" }}>باحث عن عمل</p>
                </div>
              </div>
              <nav className="space-y-1">
                {SIDEBAR_ITEMS.map(item => (
                  <button key={item.id} onClick={() => setActiveTab(item.id)}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all text-right"
                    style={{ background: activeTab === item.id ? "var(--color-sage-100)" : "transparent", color: activeTab === item.id ? "var(--color-sage-700)" : "var(--color-ink-600)", fontWeight: activeTab === item.id ? "600" : "400" }}>
                    <item.icon className="w-4 h-4" />{item.label}
                  </button>
                ))}
              </nav>
            </div>
          </aside>
          {/* Mobile Tabs */}
          <div className="lg:hidden w-full mb-4">
            <div className="flex gap-2 overflow-x-auto pb-2">
              {SIDEBAR_ITEMS.map(item => (
                <button key={item.id} onClick={() => setActiveTab(item.id)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap flex-shrink-0"
                  style={{ background: activeTab === item.id ? "var(--color-sage-600)" : "var(--color-card)", color: activeTab === item.id ? "white" : "var(--color-ink-600)", border: `1px solid ${activeTab === item.id ? "var(--color-sage-600)" : "var(--color-border)"}` }}>
                  <item.icon className="w-3.5 h-3.5" />{item.label}
                </button>
              ))}
            </div>
          </div>
          {/* Content */}
          <main className="flex-1 min-w-0">
            <div className="mb-5">
              <h2 className="text-lg font-bold" style={{ color: "var(--color-ink-800)" }}>
                {SIDEBAR_ITEMS.find(i => i.id === activeTab)?.label}
              </h2>
            </div>
            {renderContent()}
          </main>
        </div>
      </div>
    </div>
  );
}
