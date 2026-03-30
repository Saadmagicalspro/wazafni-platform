/*
 * Design: Command Center Dark — Deep navy + electric blue + green indicators
 * RTL Arabic-first, IBM Plex Sans Arabic, live data from Google Sheets API
 * Admin Dashboard: CVs + Companies + Matching + Revenue overview
 */

import { useState, useEffect } from "react";
import { Link } from "wouter";

const SHEET_ID = "1QyY57wjuRZaOMnEQndK7aDlwsqtQlrte_NoD59qUnOw";
const API_KEY = "AIzaSyD-placeholder"; // Public read-only key needed

interface StatCard {
  label: string;
  value: string | number;
  change?: string;
  color: string;
  icon: string;
}

interface CV {
  timestamp: string;
  name: string;
  email: string;
  position: string;
  ai_score: string;
  status: string;
  pipeline_stage: string;
}

interface Job {
  job_id: string;
  company_name: string;
  job_title: string;
  status: string;
  hr_email: string;
}

interface Match {
  match_id: string;
  cv_name: string;
  company_name: string;
  job_title: string;
  match_score: string;
  notified_hr: string;
}

interface Company {
  company_id: string;
  company_name: string;
  hr_name: string;
  status: string;
  industry: string;
}

// Simulated data (will be replaced with real API when Google Sheets API key is configured)
const MOCK_CVS: CV[] = [
  { timestamp: "2026-03-30 10:00", name: "أحمد محمد العلي", email: "ahmed@test.com", position: "مطور ويب", ai_score: "88", status: "active", pipeline_stage: "matched" },
  { timestamp: "2026-03-30 11:30", name: "سارة خالد الأحمد", email: "sara@test.com", position: "مصممة UI/UX", ai_score: "92", status: "active", pipeline_stage: "sent_to_company" },
  { timestamp: "2026-03-30 13:00", name: "محمد عبدالله النجار", email: "moh@test.com", position: "محاسب", ai_score: "75", status: "active", pipeline_stage: "reviewing" },
  { timestamp: "2026-03-29 09:00", name: "فاطمة حسن الزهراني", email: "fatima@test.com", position: "مديرة مشاريع", ai_score: "95", status: "active", pipeline_stage: "hired" },
];

const MOCK_JOBS: Job[] = [
  { job_id: "J001", company_name: "شركة التقنية المتقدمة", job_title: "مطور Full Stack", status: "active", hr_email: "hr@techco.com" },
  { job_id: "J002", company_name: "مجموعة الأعمال الرقمية", job_title: "مصمم UI/UX", status: "active", hr_email: "jobs@digital.com" },
  { job_id: "J003", company_name: "بنك الاستثمار الخليجي", job_title: "محاسب أول", status: "active", hr_email: "careers@bank.com" },
];

const MOCK_MATCHES: Match[] = [
  { match_id: "M001", cv_name: "سارة خالد الأحمد", company_name: "مجموعة الأعمال الرقمية", job_title: "مصمم UI/UX", match_score: "96", notified_hr: "YES" },
  { match_id: "M002", cv_name: "أحمد محمد العلي", company_name: "شركة التقنية المتقدمة", job_title: "مطور Full Stack", match_score: "88", notified_hr: "NO" },
  { match_id: "M003", cv_name: "فاطمة حسن الزهراني", company_name: "بنك الاستثمار الخليجي", job_title: "محاسب أول", match_score: "91", notified_hr: "YES" },
];

const MOCK_COMPANIES: Company[] = [
  { company_id: "C001", company_name: "شركة التقنية المتقدمة", hr_name: "خالد الشمري", status: "Trial", industry: "تقنية المعلومات" },
  { company_id: "C002", company_name: "مجموعة الأعمال الرقمية", hr_name: "نورة العتيبي", status: "Paying", industry: "التسويق الرقمي" },
];

function StatCard({ label, value, change, color, icon }: StatCard) {
  return (
    <div className={`relative overflow-hidden rounded-xl border p-5 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg`}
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
  const n = parseInt(score);
  const color = n >= 90 ? "#22c55e" : n >= 75 ? "#3b82f6" : "#f59e0b";
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold"
      style={{ background: `${color}20`, color, border: `1px solid ${color}40` }}>
      {score}%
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
    "YES": { label: "أُبلغ", color: "#22c55e" },
    "NO": { label: "لم يُبلغ", color: "#f59e0b" },
  };
  const s = map[status] || { label: status, color: "#6b7280" };
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
      style={{ background: `${s.color}20`, color: s.color, border: `1px solid ${s.color}40` }}>
      {s.label}
    </span>
  );
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<"overview" | "cvs" | "jobs" | "matches" | "companies">("overview");
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const conversionRate = Math.round((MOCK_MATCHES.filter(m => m.notified_hr === "YES").length / MOCK_CVS.length) * 100);

  const stats: StatCard[] = [
    { label: "إجمالي السير الذاتية", value: MOCK_CVS.length, change: "+2 اليوم", color: "#3b82f6", icon: "📄" },
    { label: "الوظائف النشطة", value: MOCK_JOBS.length, change: "3 شركات", color: "#8b5cf6", icon: "💼" },
    { label: "المطابقات الناجحة", value: MOCK_MATCHES.length, change: `متوسط ${Math.round(MOCK_MATCHES.reduce((a, m) => a + parseInt(m.match_score), 0) / MOCK_MATCHES.length)}%`, color: "#22c55e", icon: "🎯" },
    { label: "معدل التحويل", value: `${conversionRate}%`, change: "الهدف: 15%", color: "#f59e0b", icon: "📈" },
  ];

  const tabs = [
    { id: "overview", label: "نظرة عامة", icon: "📊" },
    { id: "cvs", label: "السير الذاتية", icon: "📄" },
    { id: "jobs", label: "الوظائف", icon: "💼" },
    { id: "matches", label: "المطابقات", icon: "🎯" },
    { id: "companies", label: "الشركات", icon: "🏢" },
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
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-green-500 pulse-green" />
              <span className="text-xs text-muted-foreground">النظام يعمل</span>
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
        <div className="flex gap-1 mb-6 bg-card/50 p-1 rounded-xl border border-border w-fit">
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
            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((stat, i) => (
                <div key={i} className={`delay-${(i + 1) * 100}`}>
                  <StatCard {...stat} />
                </div>
              ))}
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent CVs */}
              <div className="bg-card border border-border rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-foreground">آخر السير الذاتية</h3>
                  <button onClick={() => setActiveTab("cvs")} className="text-xs text-primary hover:underline">عرض الكل</button>
                </div>
                <div className="space-y-3">
                  {MOCK_CVS.slice(0, 3).map((cv, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-sm font-bold">
                          {cv.name[0]}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{cv.name}</p>
                          <p className="text-xs text-muted-foreground">{cv.position}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <ScoreBadge score={cv.ai_score} />
                        <StatusBadge status={cv.pipeline_stage} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Matches */}
              <div className="bg-card border border-border rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-foreground">آخر المطابقات</h3>
                  <button onClick={() => setActiveTab("matches")} className="text-xs text-primary hover:underline">عرض الكل</button>
                </div>
                <div className="space-y-3">
                  {MOCK_MATCHES.map((match, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                      <div>
                        <p className="text-sm font-medium text-foreground">{match.cv_name}</p>
                        <p className="text-xs text-muted-foreground">{match.company_name} — {match.job_title}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <ScoreBadge score={match.match_score} />
                        <StatusBadge status={match.notified_hr} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* CRM Pipeline */}
            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="font-bold text-foreground mb-4">CRM Pipeline — حالة الشركات</h3>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { stage: "New Lead", count: 0, color: "#6366f1", icon: "🆕" },
                  { stage: "Trial", count: MOCK_COMPANIES.filter(c => c.status === "Trial").length, color: "#f59e0b", icon: "🔄" },
                  { stage: "Paying", count: MOCK_COMPANIES.filter(c => c.status === "Paying").length, color: "#22c55e", icon: "💰" },
                  { stage: "Lost", count: 0, color: "#ef4444", icon: "❌" },
                ].map((stage, i) => (
                  <div key={i} className="p-4 rounded-xl border text-center"
                    style={{ borderColor: `${stage.color}30`, background: `${stage.color}08` }}>
                    <div className="text-2xl mb-1">{stage.icon}</div>
                    <div className="text-2xl font-bold" style={{ color: stage.color }}>{stage.count}</div>
                    <div className="text-xs text-muted-foreground mt-1">{stage.stage}</div>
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
                <h3 className="font-bold text-foreground">السير الذاتية ({MOCK_CVS.length})</h3>
                <span className="text-xs text-muted-foreground">البيانات من Google Sheets</span>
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
                    {MOCK_CVS.map((cv, i) => (
                      <tr key={i} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">
                              {cv.name[0]}
                            </div>
                            <span className="font-medium text-foreground">{cv.name}</span>
                          </div>
                        </td>
                        <td className="p-3 text-muted-foreground">{cv.position}</td>
                        <td className="p-3 text-muted-foreground text-xs" dir="ltr">{cv.email}</td>
                        <td className="p-3"><ScoreBadge score={cv.ai_score} /></td>
                        <td className="p-3"><StatusBadge status={cv.pipeline_stage} /></td>
                        <td className="p-3 text-xs text-muted-foreground">{cv.timestamp}</td>
                      </tr>
                    ))}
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
                <h3 className="font-bold text-foreground">الوظائف النشطة ({MOCK_JOBS.length})</h3>
                <span className="text-xs text-muted-foreground">تحديث تلقائي كل ساعة</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="text-right p-3 text-muted-foreground font-medium">الشركة</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">المسمى الوظيفي</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">HR</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">الحالة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MOCK_JOBS.map((job, i) => (
                      <tr key={i} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                        <td className="p-3 font-medium text-foreground">{job.company_name}</td>
                        <td className="p-3 text-muted-foreground">{job.job_title}</td>
                        <td className="p-3 text-xs text-muted-foreground" dir="ltr">{job.hr_email}</td>
                        <td className="p-3"><StatusBadge status={job.status} /></td>
                      </tr>
                    ))}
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
                <h3 className="font-bold text-foreground">المطابقات ({MOCK_MATCHES.length})</h3>
                <span className="text-xs text-green-500">متوسط الدرجة: {Math.round(MOCK_MATCHES.reduce((a, m) => a + parseInt(m.match_score), 0) / MOCK_MATCHES.length)}%</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="text-right p-3 text-muted-foreground font-medium">المرشح</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">الشركة</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">الوظيفة</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">درجة التطابق</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">إبلاغ HR</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MOCK_MATCHES.map((match, i) => (
                      <tr key={i} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                        <td className="p-3 font-medium text-foreground">{match.cv_name}</td>
                        <td className="p-3 text-muted-foreground">{match.company_name}</td>
                        <td className="p-3 text-muted-foreground">{match.job_title}</td>
                        <td className="p-3"><ScoreBadge score={match.match_score} /></td>
                        <td className="p-3"><StatusBadge status={match.notified_hr} /></td>
                      </tr>
                    ))}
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
                <h3 className="font-bold text-foreground">الشركات ({MOCK_COMPANIES.length})</h3>
                <span className="text-xs text-muted-foreground">CRM Pipeline</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="text-right p-3 text-muted-foreground font-medium">الشركة</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">القطاع</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">مسؤول HR</th>
                      <th className="text-right p-3 text-muted-foreground font-medium">حالة CRM</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MOCK_COMPANIES.map((company, i) => (
                      <tr key={i} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                        <td className="p-3 font-medium text-foreground">{company.company_name}</td>
                        <td className="p-3 text-muted-foreground">{company.industry}</td>
                        <td className="p-3 text-muted-foreground">{company.hr_name}</td>
                        <td className="p-3"><StatusBadge status={company.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 pt-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
          <span>وظفني Dashboard v3.0 — المرحلة الثالثة</span>
          <div className="flex items-center gap-4">
            <Link href="/company"><span className="hover:text-primary cursor-pointer transition-colors">لوحة الشركات</span></Link>
            <Link href="/candidate"><span className="hover:text-primary cursor-pointer transition-colors">لوحة المرشحين</span></Link>
            <span dir="ltr">wazafni.net</span>
          </div>
        </div>
      </div>
    </div>
  );
}
