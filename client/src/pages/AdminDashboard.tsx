/**
 * Admin Dashboard - وظفني
 * Design: Command Center Dark — Deep navy + electric blue + green indicators
 * RTL Arabic-first, IBM Plex Sans Arabic, live data from Google Sheets
 * Admin Dashboard: CVs + Companies + Matching + Revenue overview
 */

import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useSheetData } from "@/hooks/useSheetData";

interface StatCard {
  label: string;
  value: string | number;
  change?: string;
  color: string;
  icon: string;
}

function StatCard({ label, value, change, color, icon }: StatCard) {
  return (
    <div className="relative overflow-hidden rounded-xl border p-5 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg"
      style={{ borderColor: `${color}30`, background: `linear-gradient(135deg, ${color}08 0%, transparent 100%)` }}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground mb-1">{label}</p>
          <p className="text-3xl font-bold" style={{ color }}>{value}</p>
          {change && <p className="text-xs text-muted-foreground mt-1">{change}</p>}
        </div>
        <span className="text-2xl opacity-60">{icon}</span>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ background: `linear-gradient(90deg, ${color}80, transparent)` }} />
    </div>
  );
}

function ScoreBadge({ score }: { score: string }) {
  const n = parseInt(score) || 0;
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
    "New Lead": { label: "عميل جديد", color: "#6366f1" },
    "Trial": { label: "تجريبي", color: "#f59e0b" },
    "Paying": { label: "مدفوع", color: "#22c55e" },
    "Lost": { label: "مفقود", color: "#ef4444" },
    "active": { label: "نشط", color: "#22c55e" },
    "matched": { label: "تم المطابقة", color: "#3b82f6" },
    "sent_to_company": { label: "أُرسل للشركة", color: "#8b5cf6" },
    "reviewing": { label: "قيد المراجعة", color: "#f59e0b" },
    "hired": { label: "تم التوظيف", color: "#22c55e" },
    "ranked": { label: "مُقيَّم", color: "#06b6d4" },
    "YES": { label: "أُبلغ", color: "#22c55e" },
    "NO": { label: "لم يُبلغ", color: "#f59e0b" },
  };
  const s = map[status] || { label: status || "—", color: "#6b7280" };
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
      style={{ background: `${s.color}20`, color: s.color, border: `1px solid ${s.color}40` }}>
      {s.label}
    </span>
  );
}

function LoadingRow({ cols }: { cols: number }) {
  return (
    <tr className="border-b border-border/50">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="p-3">
          <div className="h-4 bg-muted/40 rounded animate-pulse" style={{ width: `${60 + Math.random() * 40}%` }} />
        </td>
      ))}
    </tr>
  );
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<"overview" | "cvs" | "jobs" | "matches" | "companies">("overview");
  const [currentTime, setCurrentTime] = useState(new Date());
  const { cvs, jobs, matches, companies, loading, error, lastUpdated, refresh } = useSheetData();

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const avgMatchScore = matches.length > 0
    ? Math.round(matches.reduce((a, m) => a + (parseInt(m.match_score || m.ai_score || "0") || 0), 0) / matches.length)
    : 0;

  const notifiedCount = matches.filter(m => m.notified_hr === "YES").length;
  const conversionRate = cvs.length > 0 ? Math.round((notifiedCount / cvs.length) * 100) : 0;

  const stats: StatCard[] = [
    { label: "إجمالي السير الذاتية", value: loading ? "..." : cvs.length, change: "تحديث تلقائي", color: "#3b82f6", icon: "📄" },
    { label: "الوظائف النشطة", value: loading ? "..." : jobs.filter(j => j.status === "active" || !j.status).length, change: `${companies.length} شركة`, color: "#8b5cf6", icon: "💼" },
    { label: "المطابقات الناجحة", value: loading ? "..." : matches.length, change: avgMatchScore > 0 ? `متوسط ${avgMatchScore}%` : "—", color: "#22c55e", icon: "🎯" },
    { label: "معدل التحويل", value: loading ? "..." : `${conversionRate}%`, change: "الهدف: 15%", color: "#f59e0b", icon: "📈" },
  ];

  const tabs = [
    { id: "overview", label: "نظرة عامة", icon: "📊" },
    { id: "cvs", label: `السير الذاتية${cvs.length > 0 ? ` (${cvs.length})` : ""}`, icon: "📄" },
    { id: "jobs", label: `الوظائف${jobs.length > 0 ? ` (${jobs.length})` : ""}`, icon: "💼" },
    { id: "matches", label: `المطابقات${matches.length > 0 ? ` (${matches.length})` : ""}`, icon: "🎯" },
    { id: "companies", label: `الشركات${companies.length > 0 ? ` (${companies.length})` : ""}`, icon: "🏢" },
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
              <p className="text-xs text-muted-foreground">Admin Control Center</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {error && (
              <span className="text-xs text-red-400 bg-red-400/10 px-2 py-1 rounded-lg border border-red-400/20">
                ⚠️ {error.substring(0, 40)}
              </span>
            )}
            {lastUpdated && !error && (
              <span className="text-xs text-green-400 bg-green-400/10 px-2 py-1 rounded-lg border border-green-400/20">
                ✅ آخر تحديث: {lastUpdated.toLocaleTimeString("ar-SA")}
              </span>
            )}
            <button onClick={refresh} disabled={loading}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded-lg border border-border hover:border-primary/50 disabled:opacity-50">
              {loading ? "⏳" : "🔄"} تحديث
            </button>
            <div className="flex items-center gap-1.5">
              <div className={`w-2 h-2 rounded-full ${loading ? "bg-yellow-500" : "bg-green-500"}`} />
              <span className="text-xs text-muted-foreground">{loading ? "جاري التحميل..." : "متصل"}</span>
            </div>
            <span className="text-xs text-muted-foreground font-mono" dir="ltr">
              {currentTime.toLocaleTimeString("ar-SA")}
            </span>
            <Link href="/">
              <button className="text-xs text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-lg border border-border hover:border-primary/50">
                تقرير الحالة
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
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="space-y-6 fade-in-up">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((stat, i) => (
                <div key={i}>
                  <StatCard {...stat} />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent CVs */}
              <div className="bg-card border border-border rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-foreground">آخر السير الذاتية</h3>
                  <button onClick={() => setActiveTab("cvs")} className="text-xs text-primary hover:underline">عرض الكل</button>
                </div>
                <div className="space-y-3">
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
                    <p className="text-sm text-muted-foreground text-center py-4">لا توجد سير ذاتية بعد</p>
                  ) : (
                    cvs.slice(0, 3).map((cv, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-sm font-bold">
                            {(cv.name || cv.full_name || "؟")[0]}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground">{cv.name || cv.full_name || "—"}</p>
                            <p className="text-xs text-muted-foreground">{cv.position || cv.job_title || "—"}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <ScoreBadge score={cv.ai_score || "0"} />
                          <StatusBadge status={cv.pipeline_stage || cv.status || "active"} />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Recent Matches */}
              <div className="bg-card border border-border rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-foreground">آخر المطابقات</h3>
                  <button onClick={() => setActiveTab("matches")} className="text-xs text-primary hover:underline">عرض الكل</button>
                </div>
                <div className="space-y-3">
                  {loading ? (
                    [1,2,3].map(i => (
                      <div key={i} className="p-3 rounded-lg bg-muted/30">
                        <div className="h-3 bg-muted/60 rounded animate-pulse w-2/3 mb-1" />
                        <div className="h-2 bg-muted/40 rounded animate-pulse w-1/2" />
                      </div>
                    ))
                  ) : matches.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">لا توجد مطابقات بعد</p>
                  ) : (
                    matches.slice(0, 3).map((match, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                        <div>
                          <p className="text-sm font-medium text-foreground">{match.cv_name || match.candidate_name || "—"}</p>
                          <p className="text-xs text-muted-foreground">{match.company_name || "—"} — {match.job_title || "—"}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <ScoreBadge score={match.match_score || match.ai_score || "0"} />
                          <StatusBadge status={match.notified_hr || match.status || "—"} />
                        </div>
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
                  { stage: "New Lead", color: "#6366f1", icon: "🆕" },
                  { stage: "Trial", color: "#f59e0b", icon: "🔄" },
                  { stage: "Paying", color: "#22c55e", icon: "💰" },
                  { stage: "Lost", color: "#ef4444", icon: "❌" },
                ].map((s, i) => {
                  const count = companies.filter(c => c.status === s.stage).length;
                  return (
                    <div key={i} className="p-4 rounded-xl border text-center"
                      style={{ borderColor: `${s.color}30`, background: `${s.color}08` }}>
                      <div className="text-2xl mb-1">{s.icon}</div>
                      <div className="text-2xl font-bold" style={{ color: s.color }}>
                        {loading ? "..." : count}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">{s.stage}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Workflows Status */}
            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="font-bold text-foreground mb-4">حالة الـ Workflows التلقائية</h3>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  { name: "CV Pipeline", schedule: "فوري", status: "active" },
                  { name: "Job Intake", schedule: "كل ساعة", status: "active" },
                  { name: "Matching Engine", schedule: "كل ساعة", status: "active" },
                  { name: "AI Ranking 2.0", schedule: "كل ساعتين", status: "active" },
                  { name: "Job Scraper", schedule: "كل 6 ساعات", status: "active" },
                  { name: "CRM Auto-Mover", schedule: "يومياً 9ص", status: "active" },
                ].map((wf, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/20 border border-border/50">
                    <div>
                      <p className="text-sm font-medium text-foreground">{wf.name}</p>
                      <p className="text-xs text-muted-foreground">{wf.schedule}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                      <span className="text-xs text-green-400">نشط</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* CVs Tab */}
        {activeTab === "cvs" && (
          <div className="fade-in-up">
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h3 className="font-bold text-foreground">السير الذاتية ({loading ? "..." : cvs.length})</h3>
                <span className="text-xs text-muted-foreground">بيانات مباشرة من Google Sheets</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="text-right p-3 text-muted-foreground font-medium">الاسم</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">المنصب</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">الإيميل</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">الدرجة</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">المرحلة</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">التاريخ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      [1,2,3,4].map(i => <LoadingRow key={i} cols={6} />)
                    ) : cvs.length === 0 ? (
                      <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">لا توجد سير ذاتية</td></tr>
                    ) : (
                      cvs.map((cv, i) => (
                        <tr key={i} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                          <td className="p-3">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">
                                {(cv.name || cv.full_name || "؟")[0]}
                              </div>
                              <span className="font-medium text-foreground">{cv.name || cv.full_name || "—"}</span>
                            </div>
                          </td>
                          <td className="p-3 text-muted-foreground">{cv.position || cv.job_title || "—"}</td>
                          <td className="p-3 text-muted-foreground text-xs" dir="ltr">{cv.email || "—"}</td>
                          <td className="p-3"><ScoreBadge score={cv.ai_score || "0"} /></td>
                          <td className="p-3"><StatusBadge status={cv.pipeline_stage || cv.status || "active"} /></td>
                          <td className="p-3 text-xs text-muted-foreground">{cv.timestamp || cv.created_at || "—"}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Jobs Tab */}
        {activeTab === "jobs" && (
          <div className="fade-in-up">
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
                      <th className="text-right p-3 text-muted-foreground font-medium">الشركة</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">الموقع</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">المهارات</th>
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
                          <td className="p-3 font-medium text-foreground">{job.job_title || job.title || "—"}</td>
                          <td className="p-3 text-muted-foreground">{job.company || job.company_name || "—"}</td>
                          <td className="p-3 text-muted-foreground">{job.location || "—"}</td>
                          <td className="p-3 text-xs text-muted-foreground max-w-[200px] truncate">{job.required_skills || job.skills || "—"}</td>
                          <td className="p-3 text-xs text-muted-foreground">{job.source || "Manual"}</td>
                          <td className="p-3"><StatusBadge status={job.status || "active"} /></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Matches Tab */}
        {activeTab === "matches" && (
          <div className="fade-in-up">
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h3 className="font-bold text-foreground">المطابقات ({loading ? "..." : matches.length})</h3>
                {avgMatchScore > 0 && (
                  <span className="text-xs text-green-500">متوسط الدرجة: {avgMatchScore}%</span>
                )}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="text-right p-3 text-muted-foreground font-medium">المرشح</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">الشركة</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">الوظيفة</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">درجة التطابق</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">الحالة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      [1,2,3].map(i => <LoadingRow key={i} cols={5} />)
                    ) : matches.length === 0 ? (
                      <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">لا توجد مطابقات بعد</td></tr>
                    ) : (
                      matches.map((match, i) => (
                        <tr key={i} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                          <td className="p-3 font-medium text-foreground">{match.cv_name || match.candidate_name || "—"}</td>
                          <td className="p-3 text-muted-foreground">{match.company_name || "—"}</td>
                          <td className="p-3 text-muted-foreground">{match.job_title || "—"}</td>
                          <td className="p-3"><ScoreBadge score={match.match_score || match.ai_score || "0"} /></td>
                          <td className="p-3"><StatusBadge status={match.notified_hr || match.status || "—"} /></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Companies Tab */}
        {activeTab === "companies" && (
          <div className="fade-in-up">
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h3 className="font-bold text-foreground">الشركات ({loading ? "..." : companies.length})</h3>
                <span className="text-xs text-muted-foreground">CRM Pipeline</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="text-right p-3 text-muted-foreground font-medium">الشركة</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">HR</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">القطاع</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">المطابقات</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">الحالة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      [1,2].map(i => <LoadingRow key={i} cols={5} />)
                    ) : companies.length === 0 ? (
                      <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">لا توجد شركات بعد</td></tr>
                    ) : (
                      companies.map((company, i) => (
                        <tr key={i} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                          <td className="p-3 font-medium text-foreground">{company.company_name || "—"}</td>
                          <td className="p-3 text-muted-foreground">{company.hr_name || company.contact_name || "—"}</td>
                          <td className="p-3 text-muted-foreground">{company.industry || "—"}</td>
                          <td className="p-3 text-center text-muted-foreground">{company.match_count || "—"}</td>
                          <td className="p-3"><StatusBadge status={company.status || "New Lead"} /></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
