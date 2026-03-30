import { useState } from "react";
import { Link } from "wouter";
import {
  Brain, Target, TrendingUp, CheckCircle, Clock, Star,
  MapPin, Briefcase, Upload, Bell, ArrowUpRight, Eye,
  Award, Zap, MessageSquare
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface JobMatch {
  id: string;
  title: string;
  company: string;
  location: string;
  match_score: number;
  salary?: string;
  type: string;
  status?: "applied" | "viewed" | null;
}

interface Application {
  id: string;
  title: string;
  company: string;
  applied_at: string;
  status: "pending" | "viewed" | "interview" | "offer" | "rejected";
}

const MOCK_MATCHES: JobMatch[] = [
  { id: "1", title: "Senior Frontend Developer", company: "أرامكو السعودية", location: "الرياض", match_score: 96, salary: "15,000 - 25,000 ر.س", type: "دوام كامل", status: "applied" },
  { id: "2", title: "Full Stack Developer", company: "STC", location: "الرياض", match_score: 91, salary: "18,000 - 28,000 ر.س", type: "دوام كامل", status: null },
  { id: "3", title: "React Developer", company: "Careem", location: "دبي", match_score: 88, salary: "12,000 - 20,000 ر.س", type: "عن بُعد", status: "viewed" },
  { id: "4", title: "Software Engineer", company: "Noon", location: "دبي", match_score: 85, salary: "14,000 - 22,000 ر.س", type: "دوام كامل", status: null },
  { id: "5", title: "Frontend Lead", company: "Talabat", location: "الكويت", match_score: 83, salary: "1,500 - 2,500 د.ك", type: "دوام كامل", status: null },
];

const MOCK_APPLICATIONS: Application[] = [
  { id: "1", title: "Senior Frontend Developer", company: "أرامكو السعودية", applied_at: "منذ 3 أيام", status: "interview" },
  { id: "2", title: "React Developer", company: "Careem", applied_at: "منذ أسبوع", status: "viewed" },
  { id: "3", title: "UX Engineer", company: "Uber", applied_at: "منذ أسبوعين", status: "pending" },
  { id: "4", title: "Mobile Developer", company: "Snapchat", applied_at: "منذ شهر", status: "rejected" },
];

const STATUS_CONFIG = {
  pending: { labelAr: "قيد المراجعة", labelEn: "Pending", color: "oklch(0.55 0.01 240)" },
  viewed: { labelAr: "تمت المشاهدة", labelEn: "Viewed", color: "oklch(0.60 0.22 255)" },
  interview: { labelAr: "مقابلة", labelEn: "Interview", color: "oklch(0.70 0.18 60)" },
  offer: { labelAr: "عرض عمل", labelEn: "Offer", color: "oklch(0.65 0.18 145)" },
  rejected: { labelAr: "مرفوض", labelEn: "Rejected", color: "oklch(0.65 0.22 25)" },
};

export default function CandidateDashboard() {
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const [activeTab, setActiveTab] = useState<"matches" | "applications" | "profile">("matches");
  const cvScore = 87;
  const skills = ["React.js", "TypeScript", "Node.js", "Python", "SQL", "Git", "REST APIs", "Agile"];
  const isAr = lang === "ar";

  const getScoreColor = (score: number) => {
    if (score >= 90) return "oklch(0.65 0.18 145)";
    if (score >= 80) return "oklch(0.60 0.22 255)";
    return "oklch(0.70 0.18 60)";
  };

  const PROFILE_STATS = [
    { value: cvScore + "%", labelAr: "نقاط AI", labelEn: "AI Score", icon: Brain, color: "oklch(0.60 0.22 255)" },
    { value: MOCK_MATCHES.length, labelAr: "وظيفة مطابقة", labelEn: "Job Matches", icon: Target, color: "oklch(0.65 0.18 145)" },
    { value: MOCK_APPLICATIONS.filter((a) => a.status !== "rejected").length, labelAr: "طلب نشط", labelEn: "Active Applications", icon: Briefcase, color: "oklch(0.62 0.20 220)" },
    { value: MOCK_APPLICATIONS.filter((a) => a.status === "interview").length, labelAr: "مقابلة قادمة", labelEn: "Upcoming Interviews", icon: Clock, color: "oklch(0.70 0.18 60)" },
  ];

  return (
    <div className="min-h-screen" dir={isAr ? "rtl" : "ltr"}>
      {/* Header */}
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
                / {isAr ? "لوحة المرشح" : "Candidate Dashboard"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setLang(isAr ? "en" : "ar")}
                className="text-xs text-muted-foreground hover:text-foreground px-2 py-1 rounded transition-colors"
              >
                {isAr ? "EN" : "عربي"}
              </button>
              <Link href="/cv-analyzer">
                <Button variant="outline" size="sm" className="gap-1.5 border-border/60 text-xs">
                  <Upload className="w-3.5 h-3.5" />
                  {isAr ? "تحديث CV" : "Update CV"}
                </Button>
              </Link>
              <button className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
                <Bell className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="container py-6">
        {/* Profile Header */}
        <div className="flex items-center gap-4 mb-6 p-5 rounded-xl card-gradient border border-border/50">
          <div className="w-14 h-14 rounded-2xl bg-primary/15 flex items-center justify-center text-2xl font-bold text-primary flex-shrink-0">
            أ
          </div>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-foreground">
              {isAr ? "أحمد محمد العلي" : "Ahmed Mohammed Al-Ali"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isAr ? "مطور واجهات أمامية · 5 سنوات خبرة" : "Frontend Developer · 5 years experience"}
            </p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold" style={{ color: getScoreColor(cvScore) }}>
              {cvScore}%
            </div>
            <div className="text-xs text-muted-foreground">{isAr ? "نقاط AI" : "AI Score"}</div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          {PROFILE_STATS.map((stat, i) => (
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
            { id: "matches", ar: "الوظائف المطابقة", en: "Job Matches" },
            { id: "applications", ar: "طلباتي", en: "My Applications" },
            { id: "profile", ar: "ملفي الشخصي", en: "My Profile" },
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

        {/* Job Matches */}
        {activeTab === "matches" && (
          <div className="space-y-3">
            {MOCK_MATCHES.map((job) => (
              <Link key={job.id} href={`/jobs/${job.id}`}>
                <div className="group p-5 rounded-xl card-gradient border border-border/50 hover:border-primary/40 transition-all cursor-pointer">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl bg-secondary flex items-center justify-center text-lg flex-shrink-0">
                      🏢
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 mb-1">
                        <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                          {job.title}
                        </h3>
                        <span
                          className="text-sm font-bold px-2.5 py-1 rounded-lg flex-shrink-0"
                          style={{
                            background: `${getScoreColor(job.match_score)}15`,
                            color: getScoreColor(job.match_score),
                            border: `1px solid ${getScoreColor(job.match_score)}30`,
                          }}
                        >
                          {job.match_score}%
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{job.company}</p>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {job.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Briefcase className="w-3 h-3" />
                          {job.type}
                        </span>
                        {job.salary && (
                          <span style={{ color: "oklch(0.65 0.18 145)" }}>{job.salary}</span>
                        )}
                      </div>
                    </div>
                    <div className="hidden sm:block flex-shrink-0">
                      {job.status === "applied" ? (
                        <span className="badge-green text-xs px-2.5 py-1 rounded-full">
                          {isAr ? "تم التقديم" : "Applied"}
                        </span>
                      ) : (
                        <Button size="sm" className="bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground border border-primary/30 transition-all text-xs">
                          {isAr ? "تقديم" : "Apply"}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Applications */}
        {activeTab === "applications" && (
          <div className="space-y-3">
            {MOCK_APPLICATIONS.map((app) => {
              const statusConfig = STATUS_CONFIG[app.status];
              return (
                <div key={app.id} className="p-4 rounded-xl card-gradient border border-border/50">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-base flex-shrink-0">
                      🏢
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-foreground">{app.title}</p>
                      <p className="text-xs text-muted-foreground">{app.company} · {app.applied_at}</p>
                    </div>
                    <span
                      className="text-xs px-2.5 py-1 rounded-full font-medium flex-shrink-0"
                      style={{
                        background: `${statusConfig.color}15`,
                        color: statusConfig.color,
                        border: `1px solid ${statusConfig.color}30`,
                      }}
                    >
                      {isAr ? statusConfig.labelAr : statusConfig.labelEn}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Profile */}
        {activeTab === "profile" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* AI Score */}
            <div className="p-5 rounded-xl text-center"
              style={{
                background: `radial-gradient(ellipse at center, ${getScoreColor(cvScore)}15, oklch(0.15 0.012 245))`,
                border: `1px solid ${getScoreColor(cvScore)}30`,
              }}>
              <div className="text-5xl font-bold mb-2" style={{ color: getScoreColor(cvScore) }}>
                {cvScore}%
              </div>
              <p className="font-semibold text-foreground mb-1">{isAr ? "نقاط AI للسيرة الذاتية" : "CV AI Score"}</p>
              <p className="text-xs text-muted-foreground mb-4">
                {isAr ? "سيرتك الذاتية قوية جداً" : "Your CV is very strong"}
              </p>
              <Link href="/cv-analyzer">
                <Button size="sm" className="bg-primary/15 text-primary hover:bg-primary hover:text-primary-foreground border border-primary/30 transition-all">
                  {isAr ? "تحسين السيرة الذاتية" : "Improve CV"}
                </Button>
              </Link>
            </div>

            {/* Skills */}
            <div className="p-5 rounded-xl card-gradient border border-border/50">
              <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                <Award className="w-4 h-4 text-primary" />
                {isAr ? "مهاراتي" : "My Skills"}
              </h3>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span key={skill} className="badge-blue text-xs px-2.5 py-1 rounded-lg font-medium">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Tips */}
            <div className="p-5 rounded-xl card-gradient border border-border/50">
              <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" style={{ color: "oklch(0.70 0.18 60)" }} />
                {isAr ? "نصائح لتحسين فرصك" : "Tips to Improve Your Chances"}
              </h3>
              <ul className="space-y-2.5">
                {[
                  isAr ? "أضف مشاريع GitHub لإثبات مهاراتك" : "Add GitHub projects to showcase skills",
                  isAr ? "أضف شهادة AWS أو Azure" : "Add AWS or Azure certification",
                  isAr ? "وضّح نتائج عملك بأرقام" : "Quantify your work achievements",
                ].map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <Zap className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" style={{ color: "oklch(0.70 0.18 60)" }} />
                    {tip}
                  </li>
                ))}
              </ul>
            </div>

            {/* Upgrade */}
            <div className="p-5 rounded-xl"
              style={{ background: "oklch(0.60 0.22 255 / 0.08)", border: "1px solid oklch(0.60 0.22 255 / 0.3)" }}>
              <div className="flex items-center gap-2 mb-3">
                <Star className="w-4 h-4" style={{ color: "oklch(0.60 0.22 255)" }} />
                <h3 className="font-semibold text-sm" style={{ color: "oklch(0.75 0.18 255)" }}>
                  {isAr ? "ترقّ للخطة المميزة" : "Upgrade to Premium"}
                </h3>
              </div>
              <ul className="space-y-1.5 mb-4">
                {[
                  isAr ? "تقديم أولوية للشركات" : "Priority applications to companies",
                  isAr ? "تنبيهات واتساب فورية" : "Instant WhatsApp alerts",
                  isAr ? "تحليل AI متقدم" : "Advanced AI analysis",
                ].map((feature, i) => (
                  <li key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <CheckCircle className="w-3 h-3 flex-shrink-0" style={{ color: "oklch(0.60 0.22 255)" }} />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link href="/pricing">
                <Button size="sm" className="w-full bg-primary hover:bg-primary/90">
                  {isAr ? "ترقية الآن — 299 ر.س/شهر" : "Upgrade Now — 299 SAR/month"}
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
