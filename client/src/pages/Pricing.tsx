import { useState, useEffect } from "react";
import { Link } from "wouter";
import {
  CheckCircle, X, Zap, Building2, TrendingUp, Crown,
  ArrowRight, ArrowLeft, Loader2, Star, Users, Brain
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface Plan {
  id: string;
  name: string;
  name_ar: string;
  price: number;
  currency: string;
  period: string;
  description: string;
  description_ar: string;
  features: string[];
  features_ar: string[];
  highlighted?: boolean;
  cta: string;
  cta_ar: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    name_ar: "مجاني",
    price: 0,
    currency: "ر.س",
    period: "/شهر",
    description: "Perfect for job seekers starting their journey",
    description_ar: "مثالي للباحثين عن عمل في بداية رحلتهم",
    features: ["Browse 100 jobs/month", "1 CV upload", "Basic AI score", "Email alerts"],
    features_ar: ["تصفح 100 وظيفة/شهر", "رفع سيرة ذاتية واحدة", "نقاط AI أساسية", "تنبيهات بريد إلكتروني"],
    cta: "Get Started Free",
    cta_ar: "ابدأ مجاناً",
    icon: Zap,
    color: "oklch(0.55 0.01 240)",
  },
  {
    id: "starter",
    name: "Starter",
    name_ar: "المبتدئ",
    price: 299,
    currency: "ر.س",
    period: "/شهر",
    description: "For active job seekers who want more visibility",
    description_ar: "للباحثين النشطين الذين يريدون ظهوراً أكبر",
    features: [
      "Unlimited job browsing",
      "3 CV uploads/month",
      "Full AI analysis",
      "Priority applications",
      "WhatsApp alerts",
      "Market salary insights",
    ],
    features_ar: [
      "تصفح وظائف غير محدود",
      "3 سير ذاتية/شهر",
      "تحليل AI كامل",
      "تقديم أولوية",
      "تنبيهات واتساب",
      "رؤى رواتب السوق",
    ],
    cta: "Start Starter Plan",
    cta_ar: "ابدأ الخطة المبتدئة",
    icon: Users,
    color: "oklch(0.62 0.20 220)",
  },
  {
    id: "growth",
    name: "Growth",
    name_ar: "النمو",
    price: 799,
    currency: "ر.س",
    period: "/شهر",
    description: "For companies hiring 1-10 positions monthly",
    description_ar: "للشركات التي توظف 1-10 مناصب شهرياً",
    features: [
      "Everything in Starter",
      "Post up to 10 jobs",
      "Access to 500 candidates/month",
      "AI candidate ranking",
      "CRM pipeline",
      "Company profile page",
      "Priority support",
    ],
    features_ar: [
      "كل مميزات المبتدئ",
      "نشر حتى 10 وظائف",
      "الوصول لـ 500 مرشح/شهر",
      "تصنيف AI للمرشحين",
      "خط أنابيب CRM",
      "صفحة ملف الشركة",
      "دعم أولوية",
    ],
    highlighted: true,
    cta: "Start Growth Plan",
    cta_ar: "ابدأ خطة النمو",
    icon: TrendingUp,
    color: "oklch(0.60 0.22 255)",
  },
  {
    id: "pro",
    name: "Pro",
    name_ar: "الاحترافي",
    price: 1999,
    currency: "ر.س",
    period: "/شهر",
    description: "For enterprise companies with high-volume hiring",
    description_ar: "للشركات الكبرى ذات التوظيف المكثف",
    features: [
      "Everything in Growth",
      "Unlimited job postings",
      "Unlimited candidate access",
      "Dedicated AI matching engine",
      "Custom integrations",
      "Advanced analytics",
      "Dedicated account manager",
      "SLA guarantee",
    ],
    features_ar: [
      "كل مميزات النمو",
      "نشر وظائف غير محدود",
      "وصول غير محدود للمرشحين",
      "محرك AI مخصص",
      "تكاملات مخصصة",
      "تحليلات متقدمة",
      "مدير حساب مخصص",
      "ضمان SLA",
    ],
    cta: "Contact Sales",
    cta_ar: "تواصل مع المبيعات",
    icon: Crown,
    color: "oklch(0.70 0.18 60)",
  },
];

const FAQ = [
  {
    q: "هل يمكنني إلغاء الاشتراك في أي وقت؟",
    a: "نعم، يمكنك إلغاء اشتراكك في أي وقت دون أي رسوم إضافية.",
  },
  {
    q: "هل هناك فترة تجريبية مجانية؟",
    a: "نعم، جميع الخطط المدفوعة تأتي مع 14 يوم تجريبي مجاني.",
  },
  {
    q: "كيف يتم الدفع؟",
    a: "نقبل جميع بطاقات الائتمان والخصم، وكذلك التحويل البنكي للخطط السنوية.",
  },
  {
    q: "هل يمكنني الترقية أو التخفيض في أي وقت؟",
    a: "بالطبع، يمكنك تغيير خطتك في أي وقت وسيتم احتساب الفرق بشكل تناسبي.",
  },
];

export default function Pricing() {
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "annual">("monthly");
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [plans, setPlans] = useState<Plan[]>(PLANS);
  const isAr = lang === "ar";

  // Fetch plans from API
  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const res = await fetch("https://api.wazafni.net/api/plans");
        if (res.ok) {
          const data = await res.json();
          // Merge API data with local plan definitions if available
        }
      } catch {}
    };
    fetchPlans();
  }, []);

  const getPrice = (plan: Plan) => {
    if (plan.price === 0) return isAr ? "مجاني" : "Free";
    const price = billingPeriod === "annual" ? Math.floor(plan.price * 0.8) : plan.price;
    return `${price.toLocaleString()} ${plan.currency}`;
  };

  return (
    <div className="min-h-screen" dir={isAr ? "rtl" : "ltr"}>
      <Navbar lang={lang} onLangToggle={() => setLang(isAr ? "en" : "ar")} />

      {/* Header */}
      <div className="py-14 text-center border-b border-border/50">
        <div className="container">
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            {isAr ? "خطط الاشتراك" : "Subscription Plans"}
          </h1>
          <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
            {isAr
              ? "اختر الخطة المناسبة لاحتياجاتك — للباحثين عن عمل والشركات على حد سواء"
              : "Choose the right plan for your needs — for job seekers and companies alike"}
          </p>

          {/* Billing Toggle */}
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-secondary">
            <button
              onClick={() => setBillingPeriod("monthly")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                billingPeriod === "monthly"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {isAr ? "شهري" : "Monthly"}
            </button>
            <button
              onClick={() => setBillingPeriod("annual")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
                billingPeriod === "annual"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {isAr ? "سنوي" : "Annual"}
              <span className="text-xs px-1.5 py-0.5 rounded-full badge-green">
                {isAr ? "وفّر 20%" : "Save 20%"}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Plans Grid */}
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {plans.map((plan, i) => (
            <div
              key={plan.id}
              className={`fade-in-up relative rounded-2xl p-6 flex flex-col transition-all ${
                plan.highlighted
                  ? "border-2 scale-105"
                  : "border border-border/50 card-gradient"
              }`}
              style={{
                animationDelay: `${i * 0.1}s`,
                opacity: 0,
                ...(plan.highlighted
                  ? {
                      background: `radial-gradient(ellipse at top, ${plan.color}15, oklch(0.15 0.012 245))`,
                      borderColor: `${plan.color}50`,
                    }
                  : {}),
              }}
            >
              {plan.highlighted && (
                <div
                  className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-bold"
                  style={{ background: plan.color, color: "oklch(0.1 0.01 255)" }}
                >
                  {isAr ? "الأكثر شيوعاً" : "Most Popular"}
                </div>
              )}

              {/* Plan Header */}
              <div className="mb-5">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                  style={{ background: `${plan.color}18`, color: plan.color }}
                >
                  <plan.icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-lg text-foreground">
                  {isAr ? plan.name_ar : plan.name}
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {isAr ? plan.description_ar : plan.description}
                </p>
              </div>

              {/* Price */}
              <div className="mb-5">
                <div className="text-3xl font-bold" style={{ color: plan.highlighted ? plan.color : "oklch(0.95 0.005 240)" }}>
                  {getPrice(plan)}
                </div>
                {plan.price > 0 && (
                  <div className="text-xs text-muted-foreground mt-1">
                    {billingPeriod === "annual"
                      ? (isAr ? "مدفوع سنوياً" : "billed annually")
                      : (isAr ? "مدفوع شهرياً" : "billed monthly")}
                  </div>
                )}
              </div>

              {/* Features */}
              <ul className="space-y-2.5 flex-1 mb-6">
                {(isAr ? plan.features_ar : plan.features).map((feature, j) => (
                  <li key={j} className="flex items-start gap-2 text-sm">
                    <CheckCircle
                      className="w-4 h-4 mt-0.5 flex-shrink-0"
                      style={{ color: plan.highlighted ? plan.color : "oklch(0.65 0.18 145)" }}
                    />
                    <span className="text-muted-foreground">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Link href={plan.id === "pro" ? "mailto:sales@wazafni.net" : `/candidate`}>
                <Button
                  className={`w-full ${
                    plan.highlighted
                      ? "bg-primary hover:bg-primary/90 glow-blue"
                      : "bg-secondary hover:bg-secondary/80 text-foreground"
                  }`}
                >
                  {isAr ? plan.cta_ar : plan.cta}
                </Button>
              </Link>
            </div>
          ))}
        </div>

        {/* Enterprise Note */}
        <div className="mt-8 p-5 rounded-xl text-center"
          style={{ background: "oklch(0.70 0.18 60 / 0.08)", border: "1px solid oklch(0.70 0.18 60 / 0.25)" }}>
          <p className="text-sm text-muted-foreground">
            {isAr
              ? "هل تحتاج خطة مخصصة لمؤسستك؟ "
              : "Need a custom plan for your organization? "}
            <a href="mailto:enterprise@wazafni.net" className="text-primary hover:underline font-medium">
              {isAr ? "تواصل مع فريق المبيعات" : "Contact our sales team"}
            </a>
          </p>
        </div>

        {/* FAQ */}
        <div className="mt-14 max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">
            {isAr ? "الأسئلة الشائعة" : "Frequently Asked Questions"}
          </h2>
          <div className="space-y-3">
            {FAQ.map((item, i) => (
              <div
                key={i}
                className="rounded-xl card-gradient border border-border/50 overflow-hidden"
              >
                <button
                  className="w-full flex items-center justify-between p-4 text-right hover:bg-secondary/30 transition-colors"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                >
                  <span className="font-medium text-sm text-foreground">{item.q}</span>
                  <span className="text-muted-foreground text-lg ml-3 flex-shrink-0">
                    {openFaq === i ? "−" : "+"}
                  </span>
                </button>
                {openFaq === i && (
                  <div className="px-4 pb-4 text-sm text-muted-foreground border-t border-border/50 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer lang={lang} />
    </div>
  );
}
