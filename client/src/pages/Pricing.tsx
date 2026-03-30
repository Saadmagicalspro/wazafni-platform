import { useState } from "react";
import { Check, Sparkles, Zap, Building2, Crown, ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const PLANS_CANDIDATE = [
  {
    id: "free",
    name: "مجاني",
    price: 0,
    period: "دائماً",
    icon: Zap,
    color: "var(--color-ink-400)",
    popular: false,
    features: [
      "تصفح الوظائف بدون حد",
      "تقديم على 5 وظائف شهرياً",
      "تحليل CV أساسي (مرة واحدة)",
      "تنبيهات بريد إلكتروني",
      "ملف شخصي أساسي",
    ],
    missing: ["تحليل CV متقدم", "وظائف AI مقترحة", "تحسين CV", "أولوية في النتائج"],
  },
  {
    id: "pro",
    name: "احترافي",
    price: 49,
    period: "شهرياً",
    icon: Sparkles,
    color: "var(--color-sage-600)",
    popular: true,
    features: [
      "تقديم غير محدود على الوظائف",
      "تحليل CV بالذكاء الاصطناعي (غير محدود)",
      "تحسين CV وتوصيات مخصصة",
      "وظائف AI مقترحة يومياً",
      "أولوية في نتائج البحث",
      "تنبيهات فورية للوظائف",
      "إحصائيات الملف الشخصي",
    ],
    missing: [] as string[],
  },
  {
    id: "elite",
    name: "نخبة",
    price: 99,
    period: "شهرياً",
    icon: Crown,
    color: "#d97706",
    popular: false,
    features: [
      "كل مزايا الاحترافي",
      "مراجعة CV من خبير بشري",
      "تدريب على المقابلات بالذكاء الاصطناعي",
      "مستشار مهني شخصي",
      "وصول مبكر للوظائف الحصرية",
      "شارة 'مرشح مميز'",
      "دعم أولوية 24/7",
    ],
    missing: [] as string[],
  },
];

const PLANS_COMPANY = [
  {
    id: "starter",
    name: "مبتدئ",
    price: 299,
    period: "شهرياً",
    icon: Zap,
    color: "var(--color-ink-400)",
    popular: false,
    features: [
      "5 وظائف نشطة",
      "100 طلب شهرياً",
      "بحث أساسي عن المرشحين",
      "لوحة تحكم بسيطة",
      "دعم بريد إلكتروني",
    ],
    missing: ["فرز AI", "CRM متقدم", "تقارير مفصلة", "مدير حساب"],
  },
  {
    id: "growth",
    name: "نمو",
    price: 799,
    period: "شهرياً",
    icon: Sparkles,
    color: "var(--color-sage-600)",
    popular: true,
    features: [
      "20 وظيفة نشطة",
      "طلبات غير محدودة",
      "فرز AI للمرشحين",
      "CRM متكامل",
      "تقارير وتحليلات",
      "صفحة شركة مميزة",
      "دعم أولوية",
    ],
    missing: [] as string[],
  },
  {
    id: "enterprise",
    name: "مؤسسي",
    price: -1,
    period: "تواصل معنا",
    icon: Building2,
    color: "#2563eb",
    popular: false,
    features: [
      "وظائف غير محدودة",
      "API مخصص",
      "تكامل مع أنظمة HR",
      "مدير حساب مخصص",
      "SLA مضمون 99.9%",
      "تدريب الفريق",
      "تقارير مخصصة",
    ],
    missing: [] as string[],
  },
];

const FAQ = [
  { q: "هل يمكنني إلغاء الاشتراك في أي وقت؟", a: "نعم — يمكنك إلغاء الاشتراك في أي وقت بدون رسوم إضافية." },
  { q: "هل هناك فترة تجريبية مجانية؟", a: "نعم، نقدم 14 يوم تجريبي مجاني لجميع الخطط المدفوعة." },
  { q: "ما طرق الدفع المتاحة؟", a: "نقبل بطاقات Visa وMastercard وMada والتحويل البنكي." },
  { q: "هل البيانات محمية؟", a: "نعم، نستخدم تشفير SSL 256-bit وجميع البيانات محفوظة على خوادم آمنة." },
];

type PlanType = typeof PLANS_CANDIDATE[0];

function PlanCard({ plan }: { plan: PlanType }) {
  return (
    <div className="rounded-2xl p-6 flex flex-col relative"
      style={{ background: "var(--color-card)", border: plan.popular ? `2px solid var(--color-sage-500)` : "1px solid var(--color-border)" }}>
      {plan.popular && (
        <div className="absolute -top-3 right-6">
          <span className="text-xs font-semibold px-3 py-1 rounded-full"
            style={{ background: "var(--color-sage-600)", color: "white" }}>الأكثر شيوعاً</span>
        </div>
      )}
      <div className="flex items-center gap-3 mb-5">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: `${plan.color}20` }}>
          <plan.icon className="w-5 h-5" style={{ color: plan.color }} />
        </div>
        <p className="font-bold" style={{ color: "var(--color-ink-800)" }}>{plan.name}</p>
      </div>
      <div className="mb-5">
        {plan.price === 0 ? (
          <p className="text-3xl font-bold" style={{ color: "var(--color-ink-800)" }}>مجاني</p>
        ) : plan.price === -1 ? (
          <p className="text-xl font-bold" style={{ color: "var(--color-ink-800)" }}>سعر مخصص</p>
        ) : (
          <div className="flex items-end gap-1">
            <span className="text-3xl font-bold" style={{ color: "var(--color-ink-800)" }}>{plan.price}</span>
            <span className="text-sm mb-1" style={{ color: "var(--color-ink-400)" }}>ر.س / {plan.period}</span>
          </div>
        )}
      </div>
      <ul className="space-y-2.5 mb-6 flex-1">
        {plan.features.map((f, i) => (
          <li key={i} className="flex items-start gap-2 text-sm">
            <Check className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: "var(--color-sage-600)" }} />
            <span style={{ color: "var(--color-ink-700)" }}>{f}</span>
          </li>
        ))}
        {plan.missing?.map((f, i) => (
          <li key={`m-${i}`} className="flex items-start gap-2 text-sm opacity-40">
            <span className="w-4 h-4 mt-0.5 flex-shrink-0 text-center">—</span>
            <span style={{ color: "var(--color-ink-500)" }}>{f}</span>
          </li>
        ))}
      </ul>
      <button className="w-full py-3 rounded-xl text-sm font-semibold transition-all"
        style={{ background: plan.popular ? "var(--color-sage-600)" : "transparent", color: plan.popular ? "white" : "var(--color-ink-700)", border: plan.popular ? "none" : "1px solid var(--color-border)" }}>
        {plan.price === 0 ? "ابدأ مجاناً" : plan.price === -1 ? "تواصل معنا" : "اشترك الآن"}
      </button>
    </div>
  );
}

export default function Pricing() {
  const [tab, setTab] = useState<"candidate" | "company">("candidate");
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const plans = tab === "candidate" ? PLANS_CANDIDATE : PLANS_COMPANY;

  return (
    <div dir="rtl" style={{ background: "var(--color-background)", minHeight: "100vh" }}>
      <Navbar />

      {/* Hero */}
      <section style={{ background: "var(--color-cream-50)", borderBottom: "1px solid var(--color-border)" }}>
        <div className="container py-12 text-center">
          <h1 className="text-3xl font-bold mb-3" style={{ color: "var(--color-ink-900)", fontFamily: "var(--font-display)" }}>
            خطط بسيطة وشفافة
          </h1>
          <p className="text-base mb-8" style={{ color: "var(--color-ink-600)" }}>
            ابدأ مجاناً — طوّر تجربتك عندما تحتاج
          </p>
          <div className="inline-flex rounded-2xl p-1 gap-1" style={{ background: "var(--color-cream-200)" }}>
            <button onClick={() => setTab("candidate")}
              className="px-6 py-2.5 rounded-xl text-sm font-medium transition-all"
              style={{ background: tab === "candidate" ? "var(--color-card)" : "transparent", color: tab === "candidate" ? "var(--color-ink-800)" : "var(--color-ink-500)", boxShadow: tab === "candidate" ? "0 1px 3px rgba(0,0,0,0.08)" : "none" }}>
              للباحثين عن عمل
            </button>
            <button onClick={() => setTab("company")}
              className="px-6 py-2.5 rounded-xl text-sm font-medium transition-all"
              style={{ background: tab === "company" ? "var(--color-card)" : "transparent", color: tab === "company" ? "var(--color-ink-800)" : "var(--color-ink-500)", boxShadow: tab === "company" ? "0 1px 3px rgba(0,0,0,0.08)" : "none" }}>
              للشركات
            </button>
          </div>
        </div>
      </section>

      {/* Plans */}
      <div className="container py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {plans.map(plan => (
            <PlanCard key={plan.id} plan={plan} />
          ))}
        </div>

        {/* FAQ */}
        <div className="mt-16 max-w-2xl mx-auto">
          <h2 className="text-xl font-bold mb-6 text-center" style={{ color: "var(--color-ink-800)" }}>أسئلة شائعة</h2>
          <div className="space-y-3">
            {FAQ.map((faq, i) => (
              <div key={i} className="rounded-2xl overflow-hidden" style={{ border: "1px solid var(--color-border)" }}>
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-4 text-right"
                  style={{ background: "var(--color-card)" }}>
                  <span className="text-sm font-medium" style={{ color: "var(--color-ink-800)" }}>{faq.q}</span>
                  <ArrowLeft className={`w-4 h-4 transition-transform flex-shrink-0 ${openFaq === i ? "-rotate-90" : ""}`}
                    style={{ color: "var(--color-ink-400)" }} />
                </button>
                {openFaq === i && (
                  <div className="px-4 pb-4 text-sm" style={{ color: "var(--color-ink-600)", background: "var(--color-card)", borderTop: "1px solid var(--color-border)" }}>
                    <p className="pt-3">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-12 text-center rounded-2xl p-8" style={{ background: "var(--color-sage-50)", border: "1px solid var(--color-sage-200)" }}>
          <h3 className="text-xl font-bold mb-2" style={{ color: "var(--color-sage-800)" }}>هل تحتاج خطة مخصصة؟</h3>
          <p className="text-sm mb-5" style={{ color: "var(--color-sage-600)" }}>تواصل مع فريقنا للحصول على عرض سعر مخصص لمؤسستك</p>
          <a href="mailto:sales@wazafni.net" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold"
            style={{ background: "var(--color-sage-600)", color: "white" }}>
            تواصل مع المبيعات
          </a>
        </div>
      </div>

      <Footer />
    </div>
  );
}
