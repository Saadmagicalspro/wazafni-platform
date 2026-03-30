// Wazafni Stripe Products & Prices
// All prices in SAR (Saudi Riyal)

export interface PlanFeature {
  text: string;
  included: boolean;
}

export interface Plan {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  priceMonthly: number; // SAR
  priceYearly: number;  // SAR
  currency: string;
  type: "candidate" | "company";
  popular?: boolean;
  features: PlanFeature[];
}

export const CANDIDATE_PLANS: Plan[] = [
  {
    id: "candidate_free",
    name: "Free",
    nameAr: "مجاني",
    description: "Start your job search",
    descriptionAr: "ابدأ بحثك عن عمل",
    priceMonthly: 0,
    priceYearly: 0,
    currency: "sar",
    type: "candidate",
    features: [
      { text: "تصفح الوظائف غير محدود", included: true },
      { text: "تحليل CV واحد شهرياً", included: true },
      { text: "التقديم على 5 وظائف شهرياً", included: true },
      { text: "تحسين CV بالذكاء الاصطناعي", included: false },
      { text: "تنبيهات الوظائف الفورية", included: false },
      { text: "رؤى سوق العمل", included: false },
    ],
  },
  {
    id: "candidate_pro",
    name: "Pro",
    nameAr: "احترافي",
    description: "Accelerate your career",
    descriptionAr: "سرّع مسيرتك المهنية",
    priceMonthly: 49,
    priceYearly: 399,
    currency: "sar",
    type: "candidate",
    popular: true,
    features: [
      { text: "تصفح الوظائف غير محدود", included: true },
      { text: "تحليل CV غير محدود", included: true },
      { text: "تقديم غير محدود", included: true },
      { text: "تحسين CV بالذكاء الاصطناعي", included: true },
      { text: "تنبيهات الوظائف الفورية", included: true },
      { text: "رؤى سوق العمل الكاملة", included: true },
    ],
  },
];

export const COMPANY_PLANS: Plan[] = [
  {
    id: "company_starter",
    name: "Starter",
    nameAr: "المبتدئ",
    description: "For small teams",
    descriptionAr: "للفرق الصغيرة",
    priceMonthly: 299,
    priceYearly: 2490,
    currency: "sar",
    type: "company",
    features: [
      { text: "5 وظائف نشطة", included: true },
      { text: "50 طلب شهرياً", included: true },
      { text: "فرز AI للمرشحين", included: true },
      { text: "CRM Pipeline", included: false },
      { text: "تقارير متقدمة", included: false },
      { text: "مدير حساب مخصص", included: false },
    ],
  },
  {
    id: "company_growth",
    name: "Growth",
    nameAr: "النمو",
    description: "For growing companies",
    descriptionAr: "للشركات النامية",
    priceMonthly: 799,
    priceYearly: 6990,
    currency: "sar",
    type: "company",
    popular: true,
    features: [
      { text: "20 وظيفة نشطة", included: true },
      { text: "طلبات غير محدودة", included: true },
      { text: "فرز AI للمرشحين", included: true },
      { text: "CRM Pipeline كامل", included: true },
      { text: "تقارير متقدمة", included: true },
      { text: "مدير حساب مخصص", included: false },
    ],
  },
  {
    id: "company_enterprise",
    name: "Enterprise",
    nameAr: "المؤسسي",
    description: "For large organizations",
    descriptionAr: "للمؤسسات الكبيرة",
    priceMonthly: 1999,
    priceYearly: 17990,
    currency: "sar",
    type: "company",
    features: [
      { text: "وظائف غير محدودة", included: true },
      { text: "طلبات غير محدودة", included: true },
      { text: "فرز AI للمرشحين", included: true },
      { text: "CRM Pipeline كامل", included: true },
      { text: "تقارير متقدمة + API", included: true },
      { text: "مدير حساب مخصص", included: true },
    ],
  },
];

export const ALL_PLANS = [...CANDIDATE_PLANS, ...COMPANY_PLANS];
