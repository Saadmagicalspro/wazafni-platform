/*
 * Design: Command Center Dark — Candidate Portal
 * RTL Arabic-first, IBM Plex Sans Arabic
 * Candidate Dashboard: Track application status, AI score, pipeline
 */

import { Link } from "wouter";

const PIPELINE_STAGES = [
  { id: "submitted", label: "تم الاستلام", icon: "📥", done: true },
  { id: "analyzed", label: "تحليل AI", icon: "🤖", done: true },
  { id: "matched", label: "مطابقة الوظائف", icon: "🎯", done: true },
  { id: "sent", label: "إرسال للشركات", icon: "📤", done: false },
  { id: "interview", label: "مقابلة", icon: "🤝", done: false },
  { id: "hired", label: "تم التوظيف", icon: "🎉", done: false },
];

const MATCHED_JOBS = [
  { company: "شركة التقنية المتقدمة", title: "مطور Full Stack", score: 88, location: "الرياض", type: "دوام كامل" },
  { company: "مجموعة الأعمال الرقمية", title: "مطور Frontend", score: 82, location: "جدة", type: "عن بُعد" },
];

const AI_FEEDBACK = [
  { type: "strength", text: "خبرة قوية في React و Node.js تتطابق مع 85% من الوظائف المتاحة" },
  { type: "strength", text: "مهارات التواصل والعمل الجماعي مذكورة بوضوح" },
  { type: "improve", text: "أضف شهادات احترافية (AWS, Google Cloud) لرفع درجتك" },
  { type: "improve", text: "أذكر مشاريع حقيقية مع نتائج قابلة للقياس" },
];

export default function CandidateDashboard() {
  const aiScore = 88;
  const scoreColor = aiScore >= 90 ? "#22c55e" : aiScore >= 75 ? "#3b82f6" : "#f59e0b";

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between h-14">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
              أ
            </div>
            <div>
              <h1 className="text-sm font-bold text-foreground">أحمد محمد العلي</h1>
              <p className="text-xs text-muted-foreground">مطور Full Stack</p>
            </div>
          </div>
          <Link href="/admin">
            <button className="text-xs text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-lg border border-border">
              لوحة Admin
            </button>
          </Link>
        </div>
      </header>

      <div className="container py-6 space-y-6">
        {/* AI Score Card */}
        <div className="bg-card border border-border rounded-xl p-6"
          style={{ borderColor: `${scoreColor}30`, background: `linear-gradient(135deg, ${scoreColor}08 0%, transparent 100%)` }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">درجة الذكاء الاصطناعي لسيرتك الذاتية</p>
              <div className="flex items-end gap-2">
                <span className="text-5xl font-bold" style={{ color: scoreColor }}>{aiScore}</span>
                <span className="text-2xl text-muted-foreground mb-1">/100</span>
              </div>
              <p className="text-sm text-muted-foreground mt-2">سيرتك الذاتية قوية وتتطابق مع وظائف متعددة</p>
            </div>
            <div className="text-6xl opacity-20">🤖</div>
          </div>
          <div className="mt-4 h-2 rounded-full bg-muted overflow-hidden">
            <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${aiScore}%`, background: scoreColor }} />
          </div>
        </div>

        {/* Pipeline */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="font-bold text-foreground mb-4">مسار طلبك</h3>
          <div className="flex items-center gap-0 overflow-x-auto pb-2">
            {PIPELINE_STAGES.map((stage, i) => (
              <div key={i} className="flex items-center flex-shrink-0">
                <div className={`flex flex-col items-center gap-1 px-3 ${stage.done ? "opacity-100" : "opacity-40"}`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg border-2 transition-all ${
                    stage.done ? "border-primary bg-primary/20" : "border-border bg-muted/30"
                  }`}>
                    {stage.icon}
                  </div>
                  <span className="text-xs text-center text-muted-foreground whitespace-nowrap">{stage.label}</span>
                </div>
                {i < PIPELINE_STAGES.length - 1 && (
                  <div className={`h-0.5 w-8 flex-shrink-0 ${
                    PIPELINE_STAGES[i + 1].done ? "bg-primary" : "bg-border"
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Matched Jobs */}
          <div className="bg-card border border-border rounded-xl p-5">
            <h3 className="font-bold text-foreground mb-3">الوظائف المطابقة لك</h3>
            <div className="space-y-3">
              {MATCHED_JOBS.map((job, i) => (
                <div key={i} className="p-4 rounded-xl border border-border hover:border-primary/30 transition-all">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-medium text-foreground">{job.title}</p>
                      <p className="text-xs text-muted-foreground">{job.company}</p>
                    </div>
                    <span className="text-sm font-bold" style={{ color: job.score >= 85 ? "#22c55e" : "#3b82f6" }}>
                      {job.score}%
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">📍 {job.location}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">⏰ {job.type}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Feedback */}
          <div className="bg-card border border-border rounded-xl p-5">
            <h3 className="font-bold text-foreground mb-3">تحليل AI لسيرتك الذاتية</h3>
            <div className="space-y-2">
              {AI_FEEDBACK.map((item, i) => (
                <div key={i} className={`flex gap-3 p-3 rounded-lg border ${
                  item.type === "strength"
                    ? "border-green-500/20 bg-green-500/05"
                    : "border-yellow-500/20 bg-yellow-500/05"
                }`}>
                  <span className="text-base flex-shrink-0">
                    {item.type === "strength" ? "✅" : "💡"}
                  </span>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
