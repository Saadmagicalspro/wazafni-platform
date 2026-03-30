/**
 * Admin Dashboard - وظفني Hiring OS v4.0
 * Design: Command Center Dark — Deep navy + electric blue + green indicators
 * RTL Arabic-first, IBM Plex Sans Arabic
 * Data: Supabase (real-time) via FastAPI
 * Tabs: Overview | CVs | Jobs | Matches | Companies | Revenue
 */

import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useSheetData } from "@/hooks/useSheetData";

interface StatCardProps {
  label: string;
  value: string | number;
  change?: string;
  color: string;
  icon: string;
  sub?: string;
}

function StatCard({ label, value, change, color, icon, sub }: StatCardProps) {
  return (
    <div className="relative overflow-hidden rounded-xl border p-5 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg"
      style={{ borderColor: `${color}30`, background: `linear-gradient(135deg, ${color}08 0%, transparent 100%)` }}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground mb-1">{label}</p>
          <p className="text-3xl font-bold" style={{ color }}>{value}</p>
          {sub && <p className="text-xs font-medium mt-0.5" style={{ color: `${color}99` }}>{sub}</p>}
          {change && <p className="text-xs text-muted-foreground mt-1">{change}</p>}
        </div>
        <span className="text-2xl opacity-60">{icon}</span>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ background: `linear-gradient(90deg, ${color}80, transparent)` }} />
    </div>
  );
}

function ScoreBadge({ score }: { score: number | string }) {
  const n = typeof score === "number" ? score : parseInt(score as string) || 0;
  const color = n >= 90 ? "#22c55e" : n >= 75 ? "#3b82f6" : n > 0 ? "#f59e0b" : "#6b7280";
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold"
      style={{ background: `${color}20`, color, border: `1px solid ${color}40` }}>
      {n > 0 ? `${n}%` : "—"}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; color: string }> = {
    "new_lead": { label: "عميل جديد", color: "#6366f1" },
    "trial": { label: "تجريبي", color: "#f59e0b" },
    "paying": { label: "مدفوع", color: "#22c55e" },
    "churned": { label: "مفقود", color: "#ef4444" },
    "active": { label: "نشط", color: "#22c55e" },
    "matched": { label: "تم المطابقة", color: "#3b82f6" },
    "sent_to_company": { label: "أُرسل للشركة", color: "#8b5cf6" },
    "reviewing": { label: "قيد المراجعة", color: "#f59e0b" },
    "hired": { label: "تم التوظيف", color: "#22c55e" },
    "free": { label: "مجاني", color: "#6b7280" },
    "starter": { label: "أساسي", color: "#3b82f6" },
    "growth": { label: "نمو", color: "#8b5cf6" },
    "pro": { label: "احترافي", color: "#f59e0b" },
    "trialing": { label: "تجريبي", color: "#f59e0b" },
    "canceled": { label: "ملغي", color: "#ef4444" },
  };
  const s = map[status?.toLowerCase()] || { label: status || "—", color: "#6b7280" };
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
      style={{ background: `${s.color}20`, color: s.color, border: `1px solid ${s.color}40` }}>
      {s.label}
    </span>
  );
}

function PlanBadge({ plan }: { plan: string }) {
  return <StatusBadge status={plan || "free"} />;
}

function LoadingRow({ cols }: { cols: number }) {
  return (
    <tr className="border-b border-border/50">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="p-3">
          <div className="h-4 bg-muted/40 rounded animate-pulse" style={{ width: `${60 + (i * 13) % 40}%` }} />
        </td>
      ))}
    </tr>
  );
}

function EventTypeLabel({ type }: { type: string }) {
  const map: Record<string, { label: string; color: string; icon: string }> = {
    "CV_UPLOADED": { label: "سيرة ذاتية", color: "#3b82f6", icon: "📄" },
    "MATCH_FOUND": { label: "مطابقة جديدة", color: "#22c55e", icon: "🎯" },
    "JOB_POSTED": { label: "وظيفة جديدة", color: "#8b5cf6", icon: "💼" },
    "SUBSCRIPTION_CREATED": { label: "اشتراك جديد", color: "#f59e0b", icon: "💳" },
    "SUBSCRIPTION_UPGRADED": { label: "ترقية اشتراك", color: "#22c55e", icon: "⬆️" },
    "SUBSCRIPTION_CANCELED": { label: "إلغاء اشتراك", color: "#ef4444", icon: "❌" },
    "CRM_STAGE_CHANGED": { label: "تحديث CRM", color: "#6366f1", icon: "🔄" },
    "AI_RANKED": { label: "تقييم AI", color: "#06b6d4", icon: "🤖" },
  };
  const e = map[type] || { label: type, color: "#6b7280", icon: "📌" };
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium"
      style={{ background: `${e.color}15`, color: e.color, border: `1px solid ${e.color}30` }}>
      <span>{e.icon}</span>
      <span>{e.label}</span>
    </span>
  );
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<"overview" | "cvs" | "jobs" | "matches" | "companies" | "revenue">("overview");
  const [currentTime, setCurrentTime] = useState(new Date());
  const { cvs, jobs, matches, companies, stats, loading, error, lastUpdated, refresh, dataSource } = useSheetData();

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const avgMatchScore = matches.length > 0
    ? Math.round(matches.reduce((a, m) => a + (Number(m.match_score) || 0), 0) / matches.length)
    : 0;

  const statCards: StatCardProps[] = [
    {
      label: "إجمالي السير الذاتية",
      value: loading ? "..." : stats.total_candidates,
      change: "تحديث تلقائي كل 5 دقائق",
      color: "#3b82f6",
      icon: "📄"
    },
    {
      label: "الوظائف النشطة",
      value: loading ? "..." : stats.active_jobs,
      change: `${stats.total_companies} شركة مسجلة`,
      color: "#8b5cf6",
      icon: "💼"
    },
    {
      label: "المطابقات الكلية",
      value: loading ? "..." : stats.total_matches,
      change: avgMatchScore > 0 ? `متوسط ${avgMatchScore}%` : "لا توجد مطابقات بعد",
      color: "#22c55e",
      icon: "🎯"
    },
    {
      label: "الإيرادات الشهرية",
      value: loading ? "..." : `${stats.mrr_sar.toLocaleString()} ر.س`,
      sub: `${stats.arr_sar.toLocaleString()} ر.س سنوياً`,
      change: "Revenue Engine",
      color: "#f59e0b",
      icon: "💰"
    },
  ];

  const tabs = [
    { id: "overview", label: "نظرة عامة", icon: "📊" },
    { id: "cvs", label: `السير الذاتية${stats.total_candidates > 0 ? ` (${stats.total_candidates})` : ""}`, icon: "📄" },
    { id: "jobs", label: `الوظائف${stats.active_jobs > 0 ? ` (${stats.active_jobs})` : ""}`, icon: "💼" },
    { id: "matches", label: `المطابقات${stats.total_matches > 0 ? ` (${stats.total_matches})` : ""}`, icon: "🎯" },
    { id: "companies", label: `الشركات${stats.total_companies > 0 ? ` (${stats.total_companies})` : ""}`, icon: "🏢" },
    { id: "revenue", label: "الإيرادات", icon: "💰" },
  ];

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between h-14">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
              <span className="text-primary text-sm font-bold">و</span>
            </div>
            <div>
              <h1 className="text-sm font-bold text-foreground">لوحة تحكم وظفني</h1>
              <p className="text-xs text-muted-foreground">Hiring OS v4.0 — Supabase</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Data Source Indicator */}
            <span className={`text-xs px-2 py-1 rounded-lg border ${
              dataSource === "supabase"
                ? "text-green-400 bg-green-400/10 border-green-400/20"
                : dataSource === "none"
                ? "text-red-400 bg-red-400/10 border-red-400/20"
                : "text-yellow-400 bg-yellow-400/10 border-yellow-400/20"
            }`}>
              {dataSource === "supabase" ? "🟢 Supabase" : dataSource === "none" ? "🔴 غير متصل" : "🟡 Sheets"}
            </span>
            {error && (
              <span className="text-xs text-red-400 bg-red-400/10 px-2 py-1 rounded-lg border border-red-400/20">
                ⚠️ {error.substring(0, 35)}
              </span>
            )}
            {lastUpdated && !error && (
              <span className="text-xs text-green-400 bg-green-400/10 px-2 py-1 rounded-lg border border-green-400/20 hidden sm:inline">
                ✅ {lastUpdated.toLocaleTimeString("ar-SA")}
              </span>
            )}
            <button onClick={refresh} disabled={loading}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded-lg border border-border hover:border-primary/50 disabled:opacity-50">
              {loading ? "⏳" : "🔄"}
            </button>
            <div className="flex items-center gap-1.5">
              <div className={`w-2 h-2 rounded-full ${loading ? "bg-yellow-500 animate-pulse" : "bg-green-500"}`} />
              <span className="text-xs text-muted-foreground hidden sm:inline">{loading ? "جاري..." : "متصل"}</span>
            </div>
            <span className="text-xs text-muted-foreground font-mono hidden md:inline" dir="ltr">
              {currentTime.toLocaleTimeString("ar-SA")}
            </span>
            <Link href="/">
              <button className="text-xs text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-lg border border-border hover:border-primary/50">
                الرئيسية
              </button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container py-6">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-1 mb-6 bg-card/50 p-1 rounded-xl border border-border w-fit">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
            >
              <span>{tab.icon}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* ── Overview Tab ── */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {statCards.map((stat, i) => <StatCard key={i} {...stat} />)}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent CVs */}
              <div className="bg-card border border-border rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-foreground">آخر السير الذاتية</h3>
                  <button onClick={() => setActiveTab("cvs")} className="text-xs text-primary hover:underline">عرض الكل</button>
                </div>
                <div className="space-y-2">
                  {loading ? (
                    [1,2,3].map(i => (
                      <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                        <div className="w-8 h-8 rounded-full bg-muted/60 animate-pulse" />
                        <div className="flex-1 space-y-1">
                          <div className="h-3 bg-muted/60 rounded animate-pulse w-3/4" />
                          <div className="h-2 bg-muted/40 rounded animate-pulse w-1/2" />
                        </div>
                      </div>
                    ))
                  ) : cvs.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-6">لا توجد سير ذاتية بعد</p>
                  ) : (
                    cvs.slice(0, 4).map((cv, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/20 hover:bg-muted/40 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-sm font-bold">
                            {(cv.full_name || "؟")[0]}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground">{cv.full_name || "—"}</p>
                            <p className="text-xs text-muted-foreground">{cv.current_title || "—"}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <ScoreBadge score={cv.ai_score || 0} />
                          <StatusBadge status={cv.status || "active"} />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Recent Events */}
              <div className="bg-card border border-border rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-foreground">آخر الأحداث</h3>
                  <span className="text-xs text-muted-foreground">{stats.events_today} حدث اليوم</span>
                </div>
                <div className="space-y-2">
                  {loading ? (
                    [1,2,3,4].map(i => (
                      <div key={i} className="p-3 rounded-lg bg-muted/30">
                        <div className="h-3 bg-muted/60 rounded animate-pulse w-2/3 mb-1" />
                        <div className="h-2 bg-muted/40 rounded animate-pulse w-1/2" />
                      </div>
                    ))
                  ) : stats.recent_events.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-6">لا توجد أحداث بعد</p>
                  ) : (
                    stats.recent_events.slice(0, 5).map((event: any, i: number) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/20 hover:bg-muted/40 transition-colors">
                        <EventTypeLabel type={event.type} />
                        <span className="text-xs text-muted-foreground" dir="ltr">
                          {event.created_at ? new Date(event.created_at).toLocaleTimeString("ar-SA") : "—"}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* CRM Pipeline */}
            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="font-bold text-foreground mb-4">CRM Pipeline — حالة الشركات</h3>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { stage: "new_lead", label: "عملاء جدد", color: "#6366f1", icon: "🆕" },
                  { stage: "trial", label: "تجريبي", color: "#f59e0b", icon: "🔄" },
                  { stage: "paying", label: "مدفوع", color: "#22c55e", icon: "💰" },
                  { stage: "churned", label: "مفقود", color: "#ef4444", icon: "❌" },
                ].map((s, i) => {
                  const count = companies.filter(c => c.crm_stage === s.stage).length;
                  return (
                    <div key={i} className="p-4 rounded-xl border text-center transition-all hover:scale-[1.02]"
                      style={{ borderColor: `${s.color}30`, background: `${s.color}08` }}>
                      <div className="text-2xl mb-1">{s.icon}</div>
                      <div className="text-2xl font-bold" style={{ color: s.color }}>
                        {loading ? "..." : count}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Workflows Status */}
            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="font-bold text-foreground mb-4">حالة الـ Workflows (n8n)</h3>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  { name: "CV Pipeline → Supabase", schedule: "فوري", status: "active" },
                  { name: "Matching Engine → Supabase", schedule: "كل ساعة", status: "active" },
                  { name: "AI Ranking 2.0", schedule: "كل ساعتين", status: "active" },
                  { name: "Job Scraper → Supabase", schedule: "كل 6 ساعات", status: "active" },
                  { name: "CRM Auto-Mover", schedule: "يومياً 9ص", status: "active" },
                  { name: "Job Intake", schedule: "كل ساعة", status: "active" },
                ].map((wf, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/20 border border-border/50 hover:border-green-500/30 transition-colors">
                    <div>
                      <p className="text-sm font-medium text-foreground">{wf.name}</p>
                      <p className="text-xs text-muted-foreground">{wf.schedule}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      <span className="text-xs text-green-400">نشط</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── CVs Tab ── */}
        {activeTab === "cvs" && (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="font-bold text-foreground">السير الذاتية ({loading ? "..." : stats.total_candidates})</h3>
              <span className="text-xs text-green-400 bg-green-400/10 px-2 py-1 rounded border border-green-400/20">🟢 Supabase</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="text-right p-3 text-muted-foreground font-medium">الاسم</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">المنصب</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">الخبرة</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">الدرجة</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">المصدر</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">الحالة</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">التاريخ</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    [1,2,3,4,5].map(i => <LoadingRow key={i} cols={7} />)
                  ) : cvs.length === 0 ? (
                    <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">لا توجد سير ذاتية بعد</td></tr>
                  ) : (
                    cvs.map((cv, i) => (
                      <tr key={i} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold flex-shrink-0">
                              {(cv.full_name || "؟")[0]}
                            </div>
                            <span className="font-medium text-foreground">{cv.full_name || "—"}</span>
                          </div>
                        </td>
                        <td className="p-3 text-muted-foreground">{cv.current_title || "—"}</td>
                        <td className="p-3 text-muted-foreground text-center">{cv.years_experience ? `${cv.years_experience} سنة` : "—"}</td>
                        <td className="p-3"><ScoreBadge score={cv.ai_score || 0} /></td>
                        <td className="p-3 text-xs text-muted-foreground">{cv.source || "api"}</td>
                        <td className="p-3"><StatusBadge status={cv.status || "active"} /></td>
                        <td className="p-3 text-xs text-muted-foreground" dir="ltr">
                          {cv.created_at ? new Date(cv.created_at).toLocaleDateString("ar-SA") : "—"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Jobs Tab ── */}
        {activeTab === "jobs" && (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="font-bold text-foreground">الوظائف ({loading ? "..." : jobs.length})</h3>
              <span className="text-xs text-muted-foreground">تحديث تلقائي كل 6 ساعات</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="text-right p-3 text-muted-foreground font-medium">المسمى</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">الموقع</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">النوع</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">الراتب</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">المصدر</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    [1,2,3].map(i => <LoadingRow key={i} cols={6} />)
                  ) : jobs.length === 0 ? (
                    <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">لا توجد وظائف بعد</td></tr>
                  ) : (
                    jobs.map((job, i) => (
                      <tr key={i} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                        <td className="p-3 font-medium text-foreground">{job.title || "—"}</td>
                        <td className="p-3 text-muted-foreground">{job.location || "—"}</td>
                        <td className="p-3 text-muted-foreground text-xs">{job.job_type === "full_time" ? "دوام كامل" : job.job_type || "—"}</td>
                        <td className="p-3 text-xs text-muted-foreground">
                          {job.salary_min ? `${job.salary_min}–${job.salary_max || "?"} ر.س` : "—"}
                        </td>
                        <td className="p-3 text-xs text-muted-foreground">{job.source || "manual"}</td>
                        <td className="p-3"><StatusBadge status={job.status || "active"} /></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Matches Tab ── */}
        {activeTab === "matches" && (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="font-bold text-foreground">المطابقات ({loading ? "..." : stats.total_matches})</h3>
              {avgMatchScore > 0 && (
                <span className="text-xs text-green-500 bg-green-500/10 px-2 py-1 rounded border border-green-500/20">
                  متوسط الدرجة: {avgMatchScore}%
                </span>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="text-right p-3 text-muted-foreground font-medium">معرف المرشح</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">معرف الوظيفة</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">درجة التطابق</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">المهارات</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">الخبرة</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    [1,2,3].map(i => <LoadingRow key={i} cols={6} />)
                  ) : matches.length === 0 ? (
                    <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">لا توجد مطابقات بعد — سيتم توليدها تلقائياً</td></tr>
                  ) : (
                    matches.map((match, i) => (
                      <tr key={i} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                        <td className="p-3 text-xs text-muted-foreground font-mono" dir="ltr">{match.candidate_id?.slice(0, 8)}...</td>
                        <td className="p-3 text-xs text-muted-foreground font-mono" dir="ltr">{match.job_id?.slice(0, 8)}...</td>
                        <td className="p-3"><ScoreBadge score={match.match_score || 0} /></td>
                        <td className="p-3"><ScoreBadge score={match.skills_match || 0} /></td>
                        <td className="p-3"><ScoreBadge score={match.experience_match || 0} /></td>
                        <td className="p-3"><StatusBadge status={match.status || "matched"} /></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Companies Tab ── */}
        {activeTab === "companies" && (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="font-bold text-foreground">الشركات ({loading ? "..." : stats.total_companies})</h3>
              <span className="text-xs text-muted-foreground">CRM Pipeline</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="text-right p-3 text-muted-foreground font-medium">الشركة</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">القطاع</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">مرحلة CRM</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">الخطة</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">المشاهدات</th>
                    <th className="text-right p-3 text-muted-foreground font-medium">تاريخ التسجيل</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    [1,2].map(i => <LoadingRow key={i} cols={6} />)
                  ) : companies.length === 0 ? (
                    <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">لا توجد شركات بعد</td></tr>
                  ) : (
                    companies.map((company, i) => (
                      <tr key={i} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                        <td className="p-3 font-medium text-foreground">{company.name || "—"}</td>
                        <td className="p-3 text-muted-foreground">{company.industry || "—"}</td>
                        <td className="p-3"><StatusBadge status={company.crm_stage || "new_lead"} /></td>
                        <td className="p-3"><PlanBadge plan={company.subscription_plan || "free"} /></td>
                        <td className="p-3 text-center text-muted-foreground">{company.total_views || 0}</td>
                        <td className="p-3 text-xs text-muted-foreground" dir="ltr">
                          {company.created_at ? new Date(company.created_at).toLocaleDateString("ar-SA") : "—"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Revenue Tab ── */}
        {activeTab === "revenue" && (
          <div className="space-y-6">
            {/* Revenue KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard label="الإيرادات الشهرية (MRR)" value={`${stats.mrr_sar.toLocaleString()} ر.س`} color="#22c55e" icon="💰" change="Manual Billing" />
              <StatCard label="الإيرادات السنوية (ARR)" value={`${stats.arr_sar.toLocaleString()} ر.س`} color="#3b82f6" icon="📈" change="ARR = MRR × 12" />
              <StatCard label="إجمالي الشركات" value={stats.total_companies} color="#8b5cf6" icon="🏢" change="CRM Pipeline" />
            </div>

            {/* Plans Pricing Table */}
            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="font-bold text-foreground mb-4">خطط الاشتراك — Revenue Engine</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { id: "free", name: "مجاني", price: 0, cvs: 5, jobs: 1, color: "#6b7280", features: ["3 مرشحين/وظيفة", "وظيفة واحدة"] },
                  { id: "starter", name: "أساسي", price: 299, cvs: 50, jobs: 5, color: "#3b82f6", features: ["50 سيرة/شهر", "5 وظائف", "مطابقة ذكية"] },
                  { id: "growth", name: "نمو ⭐", price: 799, cvs: 200, jobs: 20, color: "#8b5cf6", features: ["200 سيرة/شهر", "AI Ranking", "CRM كامل"], popular: true },
                  { id: "pro", name: "احترافي", price: 1999, cvs: -1, jobs: -1, color: "#f59e0b", features: ["غير محدود", "API كامل", "White Label", "مدير مخصص"] },
                ].map((plan, i) => (
                  <div key={i} className={`relative p-4 rounded-xl border transition-all hover:scale-[1.02] ${plan.popular ? "border-purple-500/50 shadow-lg shadow-purple-500/10" : "border-border"}`}
                    style={{ background: `${plan.color}06` }}>
                    {plan.popular && (
                      <div className="absolute -top-2.5 right-3 text-xs px-2 py-0.5 rounded-full font-bold"
                        style={{ background: plan.color, color: "#fff" }}>الأكثر طلباً</div>
                    )}
                    <div className="mb-3">
                      <h4 className="font-bold text-foreground">{plan.name}</h4>
                      <div className="flex items-baseline gap-1 mt-1">
                        <span className="text-2xl font-bold" style={{ color: plan.color }}>{plan.price.toLocaleString()}</span>
                        <span className="text-xs text-muted-foreground">ر.س/شهر</span>
                      </div>
                    </div>
                    <div className="space-y-1.5 text-xs text-muted-foreground">
                      {plan.features.map((f, j) => (
                        <div key={j} className="flex items-center gap-1.5">
                          <span style={{ color: plan.color }}>✓</span>
                          <span>{f}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-4 text-center">
                💡 Stripe integration جاهزة للتفعيل — حالياً يعمل بـ Manual Billing (تحويل بنكي)
              </p>
            </div>

            {/* Stripe Ready Notice */}
            <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-xl p-4 flex items-start gap-3">
              <span className="text-2xl">⚡</span>
              <div>
                <h4 className="font-bold text-yellow-400 mb-1">Stripe جاهز للتفعيل</h4>
                <p className="text-sm text-muted-foreground">
                  البنية التحتية لـ Stripe مبنية بالكامل في Revenue Engine. بمجرد إنشاء حساب Stripe وإضافة الـ API keys، سيتم تفعيل الدفع الإلكتروني تلقائياً.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
