import { useState, useEffect } from "react";
import { Link } from "wouter";
import {
  Users, Briefcase, TrendingUp, Brain, CheckCircle, Clock,
  Search, Filter, ArrowUpRight, Eye, MessageSquare, Plus,
  Crown, BarChart3, MapPin, Bell
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface Candidate {
  id: string;
  name: string;
  title: string;
  location: string;
  ai_score: number;
  skills: string[];
  stage: "new" | "screening" | "interview" | "offer" | "hired";
  applied_at: string;
  experience_years: number;
}

const CRM_STAGES = [
  { id: "new", labelAr: "جديد", labelEn: "New", color: "oklch(0.55 0.01 240)" },
  { id: "screening", labelAr: "فرز أولي", labelEn: "Screening", color: "oklch(0.60 0.22 255)" },
  { id: "interview", labelAr: "مقابلة", labelEn: "Interview", color: "oklch(0.62 0.20 220)" },
  { id: "offer", labelAr: "عرض", labelEn: "Offer", color: "oklch(0.70 0.18 60)" },
  { id: "hired", labelAr: "تم التوظيف", labelEn: "Hired", color: "oklch(0.65 0.18 145)" },
];

const MOCK_CANDIDATES: Candidate[] = [
  { id: "1", name: "أحمد محمد", title: "Senior Frontend Developer", location: "الرياض", ai_score: 94, skills: ["React", "TypeScript", "Node.js"], stage: "new", applied_at: "منذ يوم", experience_years: 6 },
  { id: "2", name: "سارة عبدالله", title: "UX/UI Designer", location: "دبي", ai_score: 89, skills: ["Figma", "Adobe XD", "CSS"], stage: "screening", applied_at: "منذ يومين", experience_years: 4 },
  { id: "3", name: "محمد الأحمدي", title: "Backend Developer", location: "جدة", ai_score: 91, skills: ["Python", "Django", "PostgreSQL"], stage: "interview", applied_at: "منذ 3 أيام", experience_years: 5 },
  { id: "4", name: "نورة الزهراني", title: "Data Analyst", location: "الرياض", ai_score: 86, skills: ["Python", "SQL", "Tableau"], stage: "offer", applied_at: "منذ أسبوع", experience_years: 3 },
  { id: "5", name: "خالد العمري", title: "DevOps Engineer", location: "الكويت", ai_score: 93, skills: ["Docker", "Kubernetes", "AWS"], stage: "hired", applied_at: "منذ أسبوعين", experience_years: 7 },
  { id: "6", name: "فاطمة الشمري", title: "Product Manager", location: "دبي", ai_score: 88, skills: ["Agile", "Jira", "Analytics"], stage: "new", applied_at: "منذ ساعات", experience_years: 5 },
  { id: "7", name: "عمر البلوشي", title: "Mobile Developer", location: "مسقط", ai_score: 85, skills: ["React Native", "Flutter", "iOS"], stage: "screening", applied_at: "منذ يوم", experience_years: 4 },
  { id: "8", name: "ريم الحربي", title: "Marketing Manager", location: "الرياض", ai_score: 82, skills: ["SEO", "SEM", "Analytics"], stage: "interview", applied_at: "منذ 4 أيام", experience_years: 6 },
];

export default function CompanyDashboard() {
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const [candidates, setCandidates] = useState<Candidate[]>(MOCK_CANDIDATES);
  const [activeTab, setActiveTab] = useState<"pipeline" | "candidates" | "analytics">("pipeline");
  const [stats, setStats] = useState({
    total_candidates: 156,
    active_jobs: 8,
    interviews_this_week: 12,
    hired_this_month: 3,
  });
  const isAr = lang === "ar";

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("https://api.wazafni.net/api/stats");
        if (res.ok) {
          const data = await res.json();
          setStats({
            total_candidates: data.total_candidates || 156,
            active_jobs: data.total_jobs || 8,
            interviews_this_week: 12,
            hired_this_month: 3,
          });
        }
      } catch {}
    };
    fetchData();
  }, []);

  const getCandidatesByStage = (stage: string) =>
    candidates.filter((c) => c.stage === stage);

  const moveCandidate = (candidateId: string, newStage: Candidate["stage"]) => {
    setCandidates((prev) =>
      prev.map((c) => (c.id === candidateId ? { ...c, stage: newStage } : c))
    );
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return "oklch(0.65 0.18 145)";
    if (score >= 80) return "oklch(0.60 0.22 255)";
    return "oklch(0.70 0.18 60)";
  };

  const STAT_CARDS = [
    { value: stats.total_candidates, labelAr: "مرشح في الخط", labelEn: "Candidates in Pipeline", icon: Users, color: "oklch(0.60 0.22 255)" },
    { value: stats.active_jobs, labelAr: "وظيفة نشطة", labelEn: "Active Jobs", icon: Briefcase, color: "oklch(0.62 0.20 220)" },
    { value: stats.interviews_this_week, labelAr: "مقابلة هذا الأسبوع", labelEn: "Interviews This Week", icon: Clock, color: "oklch(0.70 0.18 60)" },
    { value: stats.hired_this_month, labelAr: "توظيف هذا الشهر", labelEn: "Hired This Month", icon: CheckCircle, color: "oklch(0.65 0.18 145)" },
  ];

  return (
    <div className="min-h-screen" dir={isAr ? "rtl" : "ltr"}>
      {/* Dashboard Header */}
      <header className="sticky top-0 z-50 glass border-b border-border/50">
        <div className="container">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-4">
              <Link href="/">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
                    <span className="text-primary-foreground font-bold text-xs">و</span>
                  </div>
                  <span className="font-bold text-sm">{isAr ? "وظفني" : "Wazafni"}</span>
                </div>
              </Link>
              <span className="text-muted-foreground text-xs hidden sm:block">
                / {isAr ? "لوحة الشركة" : "Company Dashboard"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setLang(isAr ? "en" : "ar")}
                className="text-xs text-muted-foreground hover:text-foreground px-2 py-1 rounded transition-colors"
              >
                {isAr ? "EN" : "عربي"}
              </button>
              <Button variant="outline" size="sm" className="gap-1.5 border-border/60 text-xs">
                <Plus className="w-3.5 h-3.5" />
                {isAr ? "نشر وظيفة" : "Post Job"}
              </Button>
              <button className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
                <Bell className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container py-6">
        {/* Welcome */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-foreground">
            {isAr ? "مرحباً، أرامكو السعودية 👋" : "Welcome, Aramco Saudi Arabia 👋"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isAr ? "لديك 8 وظائف نشطة و 156 مرشح في الخط" : "You have 8 active jobs and 156 candidates in pipeline"}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          {STAT_CARDS.map((stat, i) => (
            <div key={i} className="p-4 rounded-xl card-gradient border border-border/50">
              <div className="flex items-center justify-between mb-2">
                <stat.icon className="w-4 h-4" style={{ color: stat.color }} />
                <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground" />
              </div>
              <div className="text-2xl font-bold" style={{ color: stat.color }}>
                {stat.value}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {isAr ? stat.labelAr : stat.labelEn}
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-secondary mb-6 w-fit">
          {[
            { id: "pipeline", ar: "خط الأنابيب", en: "Pipeline" },
            { id: "candidates", ar: "المرشحون", en: "Candidates" },
            { id: "analytics", ar: "التحليلات", en: "Analytics" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {isAr ? tab.ar : tab.en}
            </button>
          ))}
        </div>

        {/* Pipeline View */}
        {activeTab === "pipeline" && (
          <div className="overflow-x-auto pb-4">
            <div className="flex gap-4 min-w-max">
              {CRM_STAGES.map((stage) => {
                const stageCandidates = getCandidatesByStage(stage.id);
                return (
                  <div key={stage.id} className="w-64 flex-shrink-0">
                    <div
                      className="flex items-center justify-between px-3 py-2 rounded-lg mb-3"
                      style={{ background: `${stage.color}12`, border: `1px solid ${stage.color}25` }}
                    >
                      <span className="text-sm font-medium" style={{ color: stage.color }}>
                        {isAr ? stage.labelAr : stage.labelEn}
                      </span>
                      <span
                        className="w-5 h-5 rounded-full text-xs flex items-center justify-center font-bold"
                        style={{ background: stage.color, color: "oklch(0.1 0.01 255)" }}
                      >
                        {stageCandidates.length}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {stageCandidates.map((candidate) => (
                        <div
                          key={candidate.id}
                          className="p-3 rounded-xl card-gradient border border-border/50 hover:border-primary/30 transition-all cursor-pointer group"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-sm font-bold text-primary">
                              {candidate.name.charAt(0)}
                            </div>
                            <span
                              className="text-xs font-bold px-1.5 py-0.5 rounded"
                              style={{
                                background: `${getScoreColor(candidate.ai_score)}15`,
                                color: getScoreColor(candidate.ai_score),
                                border: `1px solid ${getScoreColor(candidate.ai_score)}30`,
                              }}
                            >
                              {candidate.ai_score}%
                            </span>
                          </div>
                          <p className="font-medium text-xs text-foreground mb-0.5">{candidate.name}</p>
                          <p className="text-xs text-muted-foreground mb-2">{candidate.title}</p>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
                            <MapPin className="w-3 h-3" />
                            {candidate.location}
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {candidate.skills.slice(0, 2).map((skill) => (
                              <span key={skill} className="text-xs px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">
                                {skill}
                              </span>
                            ))}
                          </div>
                          <div className="mt-2 pt-2 border-t border-border/50 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            {CRM_STAGES.filter((s) => s.id !== stage.id).slice(0, 2).map((nextStage) => (
                              <button
                                key={nextStage.id}
                                onClick={() => moveCandidate(candidate.id, nextStage.id as any)}
                                className="flex-1 text-xs py-1 rounded transition-all hover:opacity-80"
                                style={{ background: `${nextStage.color}15`, color: nextStage.color }}
                              >
                                → {isAr ? nextStage.labelAr : nextStage.labelEn}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                      {stageCandidates.length === 0 && (
                        <div className="p-4 rounded-xl border border-dashed border-border/40 text-center">
                          <p className="text-xs text-muted-foreground">{isAr ? "لا يوجد مرشحون" : "No candidates"}</p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Candidates List */}
        {activeTab === "candidates" && (
          <div className="space-y-3">
            {candidates.map((candidate) => (
              <div key={candidate.id} className="p-4 rounded-xl card-gradient border border-border/50 hover:border-primary/30 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-base font-bold text-primary flex-shrink-0">
                    {candidate.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-semibold text-sm">{candidate.name}</span>
                      <span
                        className="text-xs px-2 py-0.5 rounded-full font-medium"
                        style={{ background: `${getScoreColor(candidate.ai_score)}15`, color: getScoreColor(candidate.ai_score) }}
                      >
                        AI {candidate.ai_score}%
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">{candidate.title} · {candidate.location}</p>
                  </div>
                  <div className="hidden sm:flex items-center gap-2">
                    {CRM_STAGES.find((s) => s.id === candidate.stage) && (
                      <span
                        className="text-xs px-2.5 py-1 rounded-full"
                        style={{
                          background: `${CRM_STAGES.find((s) => s.id === candidate.stage)!.color}15`,
                          color: CRM_STAGES.find((s) => s.id === candidate.stage)!.color,
                        }}
                      >
                        {isAr ? CRM_STAGES.find((s) => s.id === candidate.stage)!.labelAr : CRM_STAGES.find((s) => s.id === candidate.stage)!.labelEn}
                      </span>
                    )}
                    <Button variant="outline" size="sm" className="border-border/60 text-xs gap-1">
                      <Eye className="w-3 h-3" />
                      {isAr ? "عرض" : "View"}
                    </Button>
                    <Button size="sm" className="bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground border border-primary/30 text-xs gap-1 transition-all">
                      <MessageSquare className="w-3 h-3" />
                      {isAr ? "تواصل" : "Contact"}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Analytics */}
        {activeTab === "analytics" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-5 rounded-xl card-gradient border border-border/50">
              <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-primary" />
                {isAr ? "توزيع خط الأنابيب" : "Pipeline Distribution"}
              </h3>
              <div className="space-y-3">
                {CRM_STAGES.map((stage) => {
                  const count = getCandidatesByStage(stage.id).length;
                  const pct = Math.round((count / candidates.length) * 100);
                  return (
                    <div key={stage.id}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-muted-foreground">{isAr ? stage.labelAr : stage.labelEn}</span>
                        <span className="font-medium">{count}</span>
                      </div>
                      <div className="h-2 rounded-full bg-secondary overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: stage.color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-5 rounded-xl card-gradient border border-border/50">
              <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
                <Brain className="w-4 h-4 text-primary" />
                {isAr ? "توزيع نقاط AI" : "AI Score Distribution"}
              </h3>
              <div className="space-y-3">
                {[
                  { label: isAr ? "ممتاز (90-100%)" : "Excellent (90-100%)", min: 90, max: 100, color: "oklch(0.65 0.18 145)" },
                  { label: isAr ? "جيد جداً (80-89%)" : "Very Good (80-89%)", min: 80, max: 89, color: "oklch(0.60 0.22 255)" },
                  { label: isAr ? "جيد (70-79%)" : "Good (70-79%)", min: 70, max: 79, color: "oklch(0.70 0.18 60)" },
                ].map((range) => {
                  const count = candidates.filter((c) => c.ai_score >= range.min && c.ai_score <= range.max).length;
                  const pct = Math.round((count / candidates.length) * 100);
                  return (
                    <div key={range.label}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-muted-foreground">{range.label}</span>
                        <span className="font-medium">{count}</span>
                      </div>
                      <div className="h-2 rounded-full bg-secondary overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: range.color }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="md:col-span-2 p-5 rounded-xl"
              style={{ background: "oklch(0.70 0.18 60 / 0.08)", border: "1px solid oklch(0.70 0.18 60 / 0.3)" }}>
              <div className="flex items-center gap-3">
                <Crown className="w-8 h-8" style={{ color: "oklch(0.70 0.18 60)" }} />
                <div className="flex-1">
                  <p className="font-semibold text-sm">
                    {isAr ? "ترقّ إلى خطة Pro للحصول على تحليلات متقدمة" : "Upgrade to Pro for Advanced Analytics"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {isAr ? "تقارير مفصّلة، مقارنة بالسوق، وتوقعات AI" : "Detailed reports, market benchmarks, and AI predictions"}
                  </p>
                </div>
                <Link href="/pricing">
                  <Button size="sm" style={{ background: "oklch(0.70 0.18 60)", color: "oklch(0.1 0.01 60)" }}>
                    {isAr ? "ترقية الآن" : "Upgrade Now"}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
