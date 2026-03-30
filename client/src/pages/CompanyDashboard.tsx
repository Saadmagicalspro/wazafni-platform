/*
 * Design: Command Center Dark — Company Portal
 * RTL Arabic-first, IBM Plex Sans Arabic
 * Company Dashboard: View matched candidates, manage job postings
 */

import { useState } from "react";
import { Link } from "wouter";

interface Candidate {
  name: string;
  position: string;
  score: number;
  skills: string[];
  experience: string;
  status: string;
}

const MOCK_CANDIDATES: Candidate[] = [
  { name: "سارة خالد الأحمد", position: "مصممة UI/UX", score: 96, skills: ["Figma", "Adobe XD", "React"], experience: "5 سنوات", status: "متاح" },
  { name: "أحمد محمد العلي", position: "مطور Full Stack", score: 88, skills: ["React", "Node.js", "PostgreSQL"], experience: "3 سنوات", status: "متاح" },
  { name: "فاطمة حسن الزهراني", position: "مديرة مشاريع", score: 91, skills: ["PMP", "Agile", "Scrum"], experience: "7 سنوات", status: "متاح" },
];

function ScoreBadge({ score }: { score: number }) {
  const color = score >= 90 ? "#22c55e" : score >= 75 ? "#3b82f6" : "#f59e0b";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${score}%`, background: color }} />
      </div>
      <span className="text-xs font-bold tabular-nums" style={{ color }}>{score}%</span>
    </div>
  );
}

export default function CompanyDashboard() {
  const [activeJob, setActiveJob] = useState(0);

  const jobs = [
    { title: "مطور Full Stack", candidates: 2, status: "نشط" },
    { title: "مصمم UI/UX", candidates: 1, status: "نشط" },
  ];

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between h-14">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
              <span className="text-blue-400 text-sm">🏢</span>
            </div>
            <div>
              <h1 className="text-sm font-bold text-foreground">بوابة الشركات</h1>
              <p className="text-xs text-muted-foreground">مجموعة الأعمال الرقمية</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs px-2 py-1 rounded-full bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
              خطة تجريبية
            </span>
            <Link href="/admin">
              <button className="text-xs text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-lg border border-border">
                لوحة Admin
              </button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container py-6">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: "وظائف نشطة", value: "2", color: "#3b82f6", icon: "💼" },
            { label: "مرشحون مطابقون", value: "3", color: "#22c55e", icon: "👥" },
            { label: "متوسط التطابق", value: "92%", color: "#8b5cf6", icon: "🎯" },
          ].map((s, i) => (
            <div key={i} className="bg-card border border-border rounded-xl p-4 text-center"
              style={{ borderColor: `${s.color}30` }}>
              <div className="text-xl mb-1">{s.icon}</div>
              <div className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</div>
              <div className="text-xs text-muted-foreground mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Jobs List */}
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="font-bold text-foreground mb-3">وظائفي</h3>
            <div className="space-y-2">
              {jobs.map((job, i) => (
                <button key={i} onClick={() => setActiveJob(i)}
                  className={`w-full text-right p-3 rounded-lg border transition-all ${
                    activeJob === i ? "border-primary/50 bg-primary/10" : "border-border hover:bg-muted/30"
                  }`}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">{job.title}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-400">{job.status}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{job.candidates} مرشح مطابق</p>
                </button>
              ))}
            </div>

            {/* Upgrade Banner */}
            <div className="mt-4 p-3 rounded-xl border border-yellow-500/30 bg-yellow-500/10">
              <p className="text-xs font-bold text-yellow-400 mb-1">🔓 ترقية للخطة المدفوعة</p>
              <p className="text-xs text-muted-foreground">احصل على تفاصيل كاملة + تواصل مباشر مع المرشحين</p>
              <button className="mt-2 w-full py-1.5 rounded-lg bg-yellow-500 text-black text-xs font-bold hover:bg-yellow-400 transition-colors">
                ترقية الآن
              </button>
            </div>
          </div>

          {/* Candidates */}
          <div className="lg:col-span-2 bg-card border border-border rounded-xl p-4">
            <h3 className="font-bold text-foreground mb-3">
              المرشحون المطابقون — {jobs[activeJob]?.title}
            </h3>
            <div className="space-y-3">
              {MOCK_CANDIDATES.map((c, i) => (
                <div key={i} className="p-4 rounded-xl border border-border hover:border-primary/30 transition-all hover:bg-muted/20">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                        {c.name[0]}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{c.name}</p>
                        <p className="text-xs text-muted-foreground">{c.position} · {c.experience}</p>
                      </div>
                    </div>
                    <span className="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-400 border border-green-500/30">
                      {c.status}
                    </span>
                  </div>
                  <div className="mb-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-muted-foreground">درجة التطابق</span>
                    </div>
                    <ScoreBadge score={c.score} />
                  </div>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {c.skills.map((skill, j) => (
                      <span key={j} className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border">
                        {skill}
                      </span>
                    ))}
                  </div>
                  <button className="w-full py-2 rounded-lg border border-primary/30 text-primary text-xs font-medium hover:bg-primary/10 transition-colors">
                    🔒 عرض التفاصيل الكاملة (يتطلب ترقية)
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
