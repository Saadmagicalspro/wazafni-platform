import { useState } from "react";
import { TrendingUp, BarChart2, Globe, Briefcase, Users, DollarSign, ArrowUpRight, ArrowDownRight, ChevronDown } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const SALARY_DATA = [
  { role: "مهندس برمجيات أول", min: 15000, max: 28000, avg: 21000, demand: "عالي جداً", growth: 18 },
  { role: "مدير منتج", min: 18000, max: 35000, avg: 26000, demand: "عالي", growth: 22 },
  { role: "محلل بيانات", min: 10000, max: 22000, avg: 15000, demand: "عالي جداً", growth: 31 },
  { role: "مصمم UX/UI", min: 8000, max: 18000, avg: 12000, demand: "متوسط", growth: 14 },
  { role: "مهندس DevOps", min: 14000, max: 26000, avg: 19000, demand: "عالي جداً", growth: 27 },
  { role: "مدير مشاريع", min: 12000, max: 24000, avg: 17000, demand: "متوسط", growth: 8 },
  { role: "متخصص أمن معلومات", min: 16000, max: 30000, avg: 22000, demand: "عالي جداً", growth: 35 },
  { role: "مطور تطبيقات موبايل", min: 10000, max: 20000, avg: 14000, demand: "عالي", growth: 19 },
];

const TOP_SKILLS = [
  { name: "Python", demand: 94, trend: "up" },
  { name: "React.js", demand: 91, trend: "up" },
  { name: "Machine Learning", demand: 88, trend: "up" },
  { name: "Cloud (AWS/Azure)", demand: 86, trend: "up" },
  { name: "TypeScript", demand: 83, trend: "up" },
  { name: "Data Analysis", demand: 80, trend: "up" },
  { name: "Kubernetes", demand: 75, trend: "up" },
  { name: "Cybersecurity", demand: 72, trend: "up" },
];

const COUNTRIES = [
  { name: "السعودية", jobs: 2840, growth: 24, flag: "🇸🇦" },
  { name: "الإمارات", jobs: 2210, growth: 19, flag: "🇦🇪" },
  { name: "قطر", jobs: 980, growth: 31, flag: "🇶🇦" },
  { name: "الكويت", jobs: 620, growth: 12, flag: "🇰🇼" },
  { name: "البحرين", jobs: 410, growth: 16, flag: "🇧🇭" },
  { name: "عُمان", jobs: 380, growth: 9, flag: "🇴🇲" },
];

const SECTORS = [
  { name: "التقنية والبرمجيات", pct: 28, color: "var(--color-sage-500)" },
  { name: "المال والمصارف", pct: 19, color: "#2563eb" },
  { name: "الرعاية الصحية", pct: 14, color: "#d97706" },
  { name: "التجزئة والتجارة", pct: 12, color: "#7c3aed" },
  { name: "الطاقة والنفط", pct: 11, color: "#dc2626" },
  { name: "التعليم", pct: 9, color: "#0891b2" },
  { name: "أخرى", pct: 7, color: "var(--color-ink-300)" },
];

export default function MarketInsights() {
  const [activeSection, setActiveSection] = useState<"salaries" | "skills" | "countries" | "sectors">("salaries");

  const SECTIONS = [
    { id: "salaries", label: "دليل الرواتب", icon: DollarSign },
    { id: "skills", label: "المهارات الأكثر طلباً", icon: TrendingUp },
    { id: "countries", label: "توزيع الوظائف", icon: Globe },
    { id: "sectors", label: "القطاعات", icon: BarChart2 },
  ];

  return (
    <div dir="rtl" style={{ background: "var(--color-background)", minHeight: "100vh" }}>
      <Navbar />

      {/* Hero */}
      <section style={{ background: "var(--color-cream-50)", borderBottom: "1px solid var(--color-border)" }}>
        <div className="container py-12">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full mb-4"
              style={{ background: "var(--color-sage-100)", color: "var(--color-sage-700)" }}>
              <TrendingUp className="w-3.5 h-3.5" />رؤى سوق العمل — تحديث مارس 2026
            </span>
            <h1 className="text-3xl font-bold mb-3" style={{ color: "var(--color-ink-900)", fontFamily: "var(--font-display)" }}>
              رؤى سوق العمل في المنطقة العربية
            </h1>
            <p className="text-base" style={{ color: "var(--color-ink-600)" }}>
              بيانات حقيقية ومحدّثة عن الرواتب والمهارات والقطاعات في 6 دول خليجية — مدعومة بتحليلات الذكاء الاصطناعي
            </p>
          </div>
          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            {[
              { label: "وظيفة متاحة", value: "7,440+", icon: Briefcase, trend: "+24%" },
              { label: "شركة نشطة", value: "5,200+", icon: Users, trend: "+18%" },
              { label: "متوسط الراتب", value: "18,500 ر.س", icon: DollarSign, trend: "+11%" },
              { label: "دولة مغطّاة", value: "6 دول", icon: Globe, trend: "" },
            ].map((s, i) => (
              <div key={i} className="rounded-2xl p-4" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
                <div className="flex items-center justify-between mb-2">
                  <s.icon className="w-4 h-4" style={{ color: "var(--color-sage-600)" }} />
                  {s.trend && <span className="text-xs font-medium" style={{ color: "#16a34a" }}>{s.trend}</span>}
                </div>
                <p className="text-xl font-bold" style={{ color: "var(--color-ink-800)" }}>{s.value}</p>
                <p className="text-xs mt-0.5" style={{ color: "var(--color-ink-500)" }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section Tabs */}
      <div className="sticky top-0 z-10" style={{ background: "var(--color-background)", borderBottom: "1px solid var(--color-border)" }}>
        <div className="container">
          <div className="flex gap-1 py-2 overflow-x-auto">
            {SECTIONS.map(s => (
              <button key={s.id} onClick={() => setActiveSection(s.id as any)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all"
                style={{ background: activeSection === s.id ? "var(--color-sage-600)" : "transparent", color: activeSection === s.id ? "white" : "var(--color-ink-600)" }}>
                <s.icon className="w-4 h-4" />{s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container py-8">
        {/* Salaries */}
        {activeSection === "salaries" && (
          <div>
            <h2 className="text-xl font-bold mb-6" style={{ color: "var(--color-ink-800)" }}>دليل الرواتب — المنطقة العربية 2026</h2>
            <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid var(--color-border)" }}>
              <table className="w-full text-sm">
                <thead style={{ background: "var(--color-cream-100)" }}>
                  <tr>
                    <th className="text-right px-5 py-3 font-semibold" style={{ color: "var(--color-ink-700)" }}>المسمى الوظيفي</th>
                    <th className="text-right px-4 py-3 font-semibold" style={{ color: "var(--color-ink-700)" }}>الحد الأدنى</th>
                    <th className="text-right px-4 py-3 font-semibold" style={{ color: "var(--color-ink-700)" }}>الحد الأعلى</th>
                    <th className="text-right px-4 py-3 font-semibold" style={{ color: "var(--color-ink-700)" }}>المتوسط</th>
                    <th className="text-right px-4 py-3 font-semibold" style={{ color: "var(--color-ink-700)" }}>الطلب</th>
                    <th className="text-right px-4 py-3 font-semibold" style={{ color: "var(--color-ink-700)" }}>النمو السنوي</th>
                  </tr>
                </thead>
                <tbody>
                  {SALARY_DATA.map((row, i) => (
                    <tr key={i} style={{ borderTop: "1px solid var(--color-border)", background: i % 2 === 0 ? "var(--color-card)" : "transparent" }}>
                      <td className="px-5 py-3.5 font-medium" style={{ color: "var(--color-ink-800)" }}>{row.role}</td>
                      <td className="px-4 py-3.5" style={{ color: "var(--color-ink-600)" }}>{row.min.toLocaleString()} ر.س</td>
                      <td className="px-4 py-3.5" style={{ color: "var(--color-ink-600)" }}>{row.max.toLocaleString()} ر.س</td>
                      <td className="px-4 py-3.5 font-semibold" style={{ color: "var(--color-sage-700)" }}>{row.avg.toLocaleString()} ر.س</td>
                      <td className="px-4 py-3.5">
                        <span className="text-xs px-2 py-0.5 rounded-full"
                          style={{ background: row.demand === "عالي جداً" ? "var(--color-sage-100)" : "var(--color-cream-100)", color: row.demand === "عالي جداً" ? "var(--color-sage-700)" : "var(--color-ink-600)" }}>
                          {row.demand}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="flex items-center gap-1 text-xs font-medium" style={{ color: "#16a34a" }}>
                          <ArrowUpRight className="w-3 h-3" />+{row.growth}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Skills */}
        {activeSection === "skills" && (
          <div>
            <h2 className="text-xl font-bold mb-6" style={{ color: "var(--color-ink-800)" }}>المهارات الأكثر طلباً في 2026</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {TOP_SKILLS.map((skill, i) => (
                <div key={i} className="rounded-2xl p-4" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-semibold text-sm" style={{ color: "var(--color-ink-800)" }}>{skill.name}</span>
                    <span className="flex items-center gap-1 text-xs font-bold" style={{ color: "#16a34a" }}>
                      <ArrowUpRight className="w-3 h-3" />{skill.demand}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full" style={{ background: "var(--color-cream-200)" }}>
                    <div className="h-2 rounded-full transition-all" style={{ width: `${skill.demand}%`, background: "var(--color-sage-500)" }} />
                  </div>
                  <p className="text-xs mt-2" style={{ color: "var(--color-ink-400)" }}>مستوى الطلب في السوق</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Countries */}
        {activeSection === "countries" && (
          <div>
            <h2 className="text-xl font-bold mb-6" style={{ color: "var(--color-ink-800)" }}>توزيع الوظائف حسب الدولة</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {COUNTRIES.map((c, i) => (
                <div key={i} className="rounded-2xl p-5" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-3xl">{c.flag}</span>
                    <div>
                      <p className="font-semibold" style={{ color: "var(--color-ink-800)" }}>{c.name}</p>
                      <p className="text-xs" style={{ color: "var(--color-ink-400)" }}>سوق العمل</p>
                    </div>
                  </div>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-2xl font-bold" style={{ color: "var(--color-ink-800)" }}>{c.jobs.toLocaleString()}</p>
                      <p className="text-xs" style={{ color: "var(--color-ink-500)" }}>وظيفة متاحة</p>
                    </div>
                    <span className="flex items-center gap-1 text-sm font-semibold" style={{ color: "#16a34a" }}>
                      <ArrowUpRight className="w-4 h-4" />+{c.growth}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sectors */}
        {activeSection === "sectors" && (
          <div>
            <h2 className="text-xl font-bold mb-6" style={{ color: "var(--color-ink-800)" }}>توزيع الوظائف حسب القطاع</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl p-5" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
                <h3 className="font-semibold mb-4" style={{ color: "var(--color-ink-700)" }}>نسبة الوظائف لكل قطاع</h3>
                <div className="space-y-3">
                  {SECTORS.map((s, i) => (
                    <div key={i}>
                      <div className="flex items-center justify-between text-sm mb-1.5">
                        <span style={{ color: "var(--color-ink-700)" }}>{s.name}</span>
                        <span className="font-semibold" style={{ color: s.color }}>{s.pct}%</span>
                      </div>
                      <div className="h-2 rounded-full" style={{ background: "var(--color-cream-200)" }}>
                        <div className="h-2 rounded-full" style={{ width: `${s.pct}%`, background: s.color }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                {SECTORS.map((s, i) => (
                  <div key={i} className="flex items-center justify-between rounded-xl p-3.5"
                    style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full" style={{ background: s.color }} />
                      <span className="text-sm" style={{ color: "var(--color-ink-700)" }}>{s.name}</span>
                    </div>
                    <span className="text-sm font-bold" style={{ color: s.color }}>{s.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
