import { useState, useEffect } from "react";
import { Link } from "wouter";
import {
  LayoutDashboard, Briefcase, Users, BarChart3, Settings,
  Plus, Search, Eye, Edit, Trash2, ChevronRight,
  TrendingUp, Clock, CheckCircle, Target, Sparkles,
  Building2, MapPin, Bell, ArrowUpRight
} from "lucide-react";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

const SIDEBAR_ITEMS = [
  { id: "overview", label: "نظرة عامة", icon: LayoutDashboard },
  { id: "jobs", label: "الوظائف المنشورة", icon: Briefcase },
  { id: "candidates", label: "المرشحون", icon: Users },
  { id: "pipeline", label: "خط التوظيف", icon: Target },
  { id: "analytics", label: "الإحصائيات", icon: BarChart3 },
  { id: "settings", label: "الإعدادات", icon: Settings },
];

const MOCK_JOBS = [
  { id: "1", title: "مطور Full Stack", status: "active", applicants: 34, views: 210, posted: "منذ 3 أيام", location: "الرياض" },
  { id: "2", title: "مدير تسويق رقمي", status: "active", applicants: 18, views: 145, posted: "منذ أسبوع", location: "جدة" },
  { id: "3", title: "محلل بيانات", status: "paused", applicants: 9, views: 88, posted: "منذ أسبوعين", location: "الدمام" },
  { id: "4", title: "مصمم UX", status: "closed", applicants: 27, views: 190, posted: "منذ شهر", location: "دبي" },
];

const MOCK_CANDIDATES = [
  { id: "1", name: "أحمد محمد الزهراني", role: "مطور Full Stack", score: 94, status: "interview", location: "الرياض" },
  { id: "2", name: "سارة عبدالله الحربي", role: "مدير تسويق", score: 88, status: "review", location: "جدة" },
  { id: "3", name: "خالد عمر الغامدي", role: "محلل بيانات", score: 91, status: "offer", location: "الدمام" },
  { id: "4", name: "نورة سعد العتيبي", role: "مصمم UX", score: 85, status: "applied", location: "الرياض" },
  { id: "5", name: "فيصل ناصر الشمري", role: "مطور Backend", score: 79, status: "rejected", location: "دبي" },
];

const PIPELINE_STAGES = [
  { id: "applied", label: "متقدمون", color: "var(--color-ink-400)", count: 24 },
  { id: "review", label: "قيد المراجعة", color: "#d97706", count: 12 },
  { id: "interview", label: "مقابلة", color: "var(--color-sage-600)", count: 6 },
  { id: "offer", label: "عرض عمل", color: "#2563eb", count: 3 },
  { id: "hired", label: "تم التوظيف", color: "#16a34a", count: 2 },
];

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; bg: string; color: string }> = {
    active: { label: "نشط", bg: "var(--color-sage-100)", color: "var(--color-sage-700)" },
    paused: { label: "موقوف", bg: "#fffbeb", color: "#b45309" },
    closed: { label: "مغلق", bg: "#fef2f2", color: "#dc2626" },
    applied: { label: "متقدم", bg: "var(--color-cream-200)", color: "var(--color-ink-600)" },
    review: { label: "مراجعة", bg: "#fffbeb", color: "#b45309" },
    interview: { label: "مقابلة", bg: "var(--color-sage-100)", color: "var(--color-sage-700)" },
    offer: { label: "عرض", bg: "#eff6ff", color: "#1d4ed8" },
    rejected: { label: "مرفوض", bg: "#fef2f2", color: "#dc2626" },
    hired: { label: "موظّف", bg: "#f0fdf4", color: "#15803d" },
  };
  const s = map[status] || map.applied;
  return <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ background: s.bg, color: s.color }}>{s.label}</span>;
}

function OverviewTab() {
  const stats = [
    { label: "وظائف نشطة", value: "4", icon: Briefcase, color: "var(--color-sage-600)" },
    { label: "إجمالي المتقدمين", value: "88", icon: Users, color: "#2563eb" },
    { label: "مقابلات هذا الأسبوع", value: "6", icon: Clock, color: "#d97706" },
    { label: "تم التوظيف", value: "2", icon: CheckCircle, color: "#16a34a" },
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
              <TrendingUp className="w-3.5 h-3.5" style={{ color: "var(--color-sage-500)" }} />
            </div>
            <div className="text-2xl font-bold mb-1" style={{ color: "var(--color-ink-800)" }}>{s.value}</div>
            <div className="text-xs" style={{ color: "var(--color-ink-500)" }}>{s.label}</div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl p-5" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
          <h3 className="font-semibold mb-4 flex items-center gap-2" style={{ color: "var(--color-ink-800)" }}>
            <Sparkles className="w-4 h-4" style={{ color: "var(--color-sage-600)" }} />أفضل المرشحين
          </h3>
          <div className="space-y-3">
            {MOCK_CANDIDATES.slice(0, 3).map(c => (
              <div key={c.id} className="flex items-center justify-between py-2" style={{ borderBottom: "1px solid var(--color-border)" }}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                    style={{ background: "var(--color-cream-200)", color: "var(--color-ink-600)" }}>{c.name[0]}</div>
                  <div>
                    <p className="text-sm font-medium" style={{ color: "var(--color-ink-800)" }}>{c.name}</p>
                    <p className="text-xs" style={{ color: "var(--color-ink-500)" }}>{c.role}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2 py-1 rounded-lg" style={{ background: "var(--color-sage-100)", color: "var(--color-sage-700)" }}>{c.score}%</span>
                  <StatusBadge status={c.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl p-5" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
          <h3 className="font-semibold mb-4 flex items-center gap-2" style={{ color: "var(--color-ink-800)" }}>
            <Target className="w-4 h-4" style={{ color: "#2563eb" }} />خط التوظيف
          </h3>
          <div className="space-y-3">
            {PIPELINE_STAGES.map(stage => (
              <div key={stage.id} className="flex items-center gap-3">
                <div className="w-24 text-xs" style={{ color: "var(--color-ink-600)" }}>{stage.label}</div>
                <div className="flex-1 rounded-full h-2" style={{ background: "var(--color-cream-200)" }}>
                  <div className="h-2 rounded-full" style={{ width: `${(stage.count / 24) * 100}%`, background: stage.color }} />
                </div>
                <div className="w-6 text-xs font-bold text-right" style={{ color: "var(--color-ink-700)" }}>{stage.count}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function JobsTab() {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold" style={{ color: "var(--color-ink-800)" }}>الوظائف المنشورة</h3>
        <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium"
          style={{ background: "var(--color-sage-600)", color: "white" }}>
          <Plus className="w-4 h-4" />نشر وظيفة جديدة
        </button>
      </div>
      <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid var(--color-border)" }}>
        <table className="w-full">
          <thead>
            <tr style={{ background: "var(--color-cream-50)", borderBottom: "1px solid var(--color-border)" }}>
              {["الوظيفة", "الحالة", "المتقدمون", "المشاهدات", "تاريخ النشر", "إجراءات"].map(h => (
                <th key={h} className="text-right px-4 py-3 text-xs font-semibold" style={{ color: "var(--color-ink-600)" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MOCK_JOBS.map((job, i) => (
              <tr key={job.id} style={{ borderBottom: i < MOCK_JOBS.length - 1 ? "1px solid var(--color-border)" : "none", background: "var(--color-card)" }}>
                <td className="px-4 py-3">
                  <p className="text-sm font-medium" style={{ color: "var(--color-ink-800)" }}>{job.title}</p>
                  <p className="text-xs" style={{ color: "var(--color-ink-400)" }}>{job.location}</p>
                </td>
                <td className="px-4 py-3"><StatusBadge status={job.status} /></td>
                <td className="px-4 py-3 text-sm font-medium" style={{ color: "var(--color-ink-700)" }}>{job.applicants}</td>
                <td className="px-4 py-3 text-sm" style={{ color: "var(--color-ink-500)" }}>{job.views}</td>
                <td className="px-4 py-3 text-xs" style={{ color: "var(--color-ink-400)" }}>{job.posted}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "var(--color-cream-100)" }}><Eye className="w-3.5 h-3.5" style={{ color: "var(--color-ink-500)" }} /></button>
                    <button className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "var(--color-cream-100)" }}><Edit className="w-3.5 h-3.5" style={{ color: "var(--color-ink-500)" }} /></button>
                    <button className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "#fef2f2" }}><Trash2 className="w-3.5 h-3.5" style={{ color: "#dc2626" }} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CandidatesTab() {
  const [search, setSearch] = useState("");
  const filtered = MOCK_CANDIDATES.filter(c => c.name.includes(search) || c.role.includes(search));
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold" style={{ color: "var(--color-ink-800)" }}>المرشحون</h3>
        <div className="relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--color-ink-400)" }} />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="ابحث عن مرشح..."
            className="pr-9 pl-4 py-2 rounded-xl text-sm outline-none"
            style={{ background: "var(--color-cream-50)", border: "1px solid var(--color-border)", color: "var(--color-ink-800)", width: "220px" }} />
        </div>
      </div>
      <div className="space-y-3">
        {filtered.map(c => (
          <div key={c.id} className="rounded-2xl p-4 flex items-center justify-between"
            style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold"
                style={{ background: "var(--color-cream-200)", color: "var(--color-ink-600)" }}>{c.name[0]}</div>
              <div>
                <p className="text-sm font-medium" style={{ color: "var(--color-ink-800)" }}>{c.name}</p>
                <p className="text-xs" style={{ color: "var(--color-ink-500)" }}>{c.role} · {c.location}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg"
                style={{ background: "var(--color-sage-100)", color: "var(--color-sage-700)" }}>
                <Sparkles className="w-3 h-3" />{c.score}%
              </span>
              <StatusBadge status={c.status} />
              <button className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg"
                style={{ background: "var(--color-cream-100)", color: "var(--color-ink-600)", border: "1px solid var(--color-border)" }}>
                عرض <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PipelineTab() {
  return (
    <div>
      <h3 className="font-semibold mb-4" style={{ color: "var(--color-ink-800)" }}>خط التوظيف</h3>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {PIPELINE_STAGES.map(stage => (
          <div key={stage.id} className="rounded-2xl p-4" style={{ background: "var(--color-cream-50)", border: "1px solid var(--color-border)" }}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold" style={{ color: "var(--color-ink-700)" }}>{stage.label}</span>
              <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                style={{ background: stage.color, color: "white" }}>{stage.count}</span>
            </div>
            <div className="space-y-2">
              {MOCK_CANDIDATES.filter(c => c.status === stage.id).slice(0, 2).map(c => (
                <div key={c.id} className="rounded-xl p-3" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
                  <p className="text-xs font-medium mb-0.5" style={{ color: "var(--color-ink-800)" }}>{c.name}</p>
                  <p className="text-xs" style={{ color: "var(--color-ink-400)" }}>{c.role}</p>
                  <div className="flex items-center gap-1 mt-1.5">
                    <Sparkles className="w-3 h-3" style={{ color: "var(--color-sage-500)" }} />
                    <span className="text-xs font-medium" style={{ color: "var(--color-sage-600)" }}>{c.score}%</span>
                  </div>
                </div>
              ))}
              {stage.count > 2 && (
                <p className="text-xs text-center py-1" style={{ color: "var(--color-ink-400)" }}>+{stage.count - 2} آخرين</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CompanyDashboard() {
  const { isAuthenticated, user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [apiStats, setApiStats] = useState<any>(null);

  useEffect(() => {
    fetch("https://api.wazafni.net/api/stats")
      .then(r => r.json())
      .then(d => setApiStats(d))
      .catch(() => {});
  }, []);

  if (!isAuthenticated) {
    return (
      <div dir="rtl" style={{ background: "var(--color-background)", minHeight: "100vh" }}>
        <Navbar />
        <div className="container py-20 text-center">
          <Building2 className="w-12 h-12 mx-auto mb-4" style={{ color: "var(--color-ink-300)" }} />
          <h2 className="text-xl font-bold mb-2" style={{ color: "var(--color-ink-800)" }}>يتطلب تسجيل الدخول</h2>
          <p className="text-sm mb-6" style={{ color: "var(--color-ink-500)" }}>سجّل دخولك للوصول للوحة تحكم الشركة</p>
          <a href={getLoginUrl()} className="px-6 py-3 rounded-xl text-sm font-semibold"
            style={{ background: "var(--color-sage-600)", color: "white" }}>تسجيل الدخول</a>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case "overview": return <OverviewTab />;
      case "jobs": return <JobsTab />;
      case "candidates": return <CandidatesTab />;
      case "pipeline": return <PipelineTab />;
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
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-base font-bold"
                  style={{ background: "var(--color-cream-200)", color: "var(--color-ink-600)" }}>
                  {user?.name?.[0] || "ش"}
                </div>
                <div>
                  <p className="text-sm font-semibold" style={{ color: "var(--color-ink-800)" }}>{user?.name || "الشركة"}</p>
                  <p className="text-xs" style={{ color: "var(--color-ink-400)" }}>حساب شركة</p>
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
            <div className="flex items-center justify-between mb-5">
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
