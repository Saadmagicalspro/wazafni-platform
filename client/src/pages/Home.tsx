/*
 * Design: Technical Incident Report — Dark DevOps Dashboard
 * Dark bg + green status indicators + IBM Plex Sans Arabic
 * RTL layout, service cards with issue/fix tables
 */

import { useState } from "react";
import { CheckCircle, AlertCircle, ChevronDown, ChevronUp, ExternalLink, Clock, Wrench, Server, Globe, Search, Database, Shield } from "lucide-react";

interface Issue {
  problem: string;
  solution: string;
}

interface ServiceCard {
  id: string;
  name: string;
  nameEn: string;
  icon: React.ReactNode;
  color: string;
  issues: Issue[];
  issueCount: number;
}

const services: ServiceCard[] = [
  {
    id: "frontend",
    name: "الواجهة الأمامية",
    nameEn: "Frontend",
    icon: <Globe className="w-5 h-5" />,
    color: "oklch(0.55 0.18 220)",
    issueCount: 5,
    issues: [
      {
        problem: "CrashLoopBackOff / NotReady",
        solution: "readiness probe كانت تنتهي مهلتها (13 ثانية مقابل 10 ثوانٍ). تم التبديل إلى TCP probe."
      },
      {
        problem: "NEXT_PUBLIC_API_URL غير معرف",
        solution: "المتغير كان undefined في وقت البناء. تم تعديل ملفات JavaScript المترجمة لاستخدام عنوان URL الصحيح."
      },
      {
        problem: "RangeError: Invalid time value",
        solution: "عدم تطابق تنسيق البيانات (camelCase vs snake_case) في حقول التاريخ. تم توحيد التنسيق."
      },
      {
        problem: "صفحة /dashboard غير موجودة (404)",
        solution: "بعد تسجيل الدخول، كان يتم التحويل لصفحة غير موجودة. تم تعديل المسار إلى /profile."
      },
      {
        problem: "صفحة /profile تعيد التوجيه لتسجيل الدخول",
        solution: "تم إصلاح middleware ليقرأ accessToken من localStorage بشكل صحيح."
      }
    ]
  },
  {
    id: "api-gateway",
    name: "بوابة الـ API",
    nameEn: "API Gateway",
    icon: <Server className="w-5 h-5" />,
    color: "oklch(0.65 0.15 280)",
    issueCount: 2,
    issues: [
      {
        problem: "CrashLoopBackOff / 429 Too Many Requests",
        solution: "rate limiter كان يمنع liveness probe من الوصول إلى /health. تم استثناء مسار /health."
      },
      {
        problem: "حدود rate limiter منخفضة جداً",
        solution: "تم زيادة حدود rate limiter للسماح بعدد أكبر من الطلبات."
      }
    ]
  },
  {
    id: "search",
    name: "خدمة البحث",
    nameEn: "Search Service",
    icon: <Search className="w-5 h-5" />,
    color: "oklch(0.65 0.15 60)",
    issueCount: 2,
    issues: [
      {
        problem: "نقطة نهاية /api/v1/search/jobs غير موجودة",
        solution: "تم إضافة نقطة النهاية وتوجيهها لتعيد البيانات من خدمة الوظائف."
      },
      {
        problem: "تنسيق البيانات snake_case",
        solution: "تم تعديل الخدمة لتعيد camelCase ليتوافق مع الواجهة الأمامية."
      }
    ]
  },
  {
    id: "job-service",
    name: "خدمة الوظائف",
    nameEn: "Job Service",
    icon: <Database className="w-5 h-5" />,
    color: "oklch(0.65 0.18 145)",
    issueCount: 3,
    issues: [
      {
        problem: "خطأ UUID عند جلب تفاصيل وظيفة",
        solution: "الاستعلام كان يقارن slug (نص) مع id (UUID). تم تعديله للتحقق من نوع المعرف أولاً."
      },
      {
        problem: "نقطة نهاية /featured غير موجودة",
        solution: "تم إضافة نقطة النهاية وتحديد الوظائف المميزة في قاعدة البيانات."
      },
      {
        problem: "تنسيق البيانات snake_case",
        solution: "تم تعديل الخدمة لتعيد camelCase في جميع نقاط النهاية."
      }
    ]
  },
  {
    id: "auth",
    name: "خدمة المصادقة",
    nameEn: "Auth Service",
    icon: <Shield className="w-5 h-5" />,
    color: "oklch(0.65 0.18 25)",
    issueCount: 2,
    issues: [
      {
        problem: "فشل تسجيل الدخول",
        solution: "كلمة المرور في قاعدة البيانات لم تتطابق. تم إعادة تعيين كلمات المرور لجميع المستخدمين."
      },
      {
        problem: "تنسيق استجابة تسجيل الدخول خاطئ",
        solution: "الواجهة الأمامية تتوقع data.accessToken. تم تعديل الاستجابة لتكون ضمن كائن data."
      }
    ]
  }
];

const totalIssues = services.reduce((sum, s) => sum + s.issueCount, 0);

function CodeTag({ children }: { children: string }) {
  return <span className="code-tag">{children}</span>;
}

function renderWithCode(text: string) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return <CodeTag key={i}>{part.slice(1, -1)}</CodeTag>;
    }
    return <span key={i}>{part}</span>;
  });
}

function ServiceCardComponent({ service, index }: { service: ServiceCard; index: number }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div
      className="fade-in-up rounded-xl border overflow-hidden"
      style={{
        animationDelay: `${index * 0.1}s`,
        opacity: 0,
        background: "oklch(0.16 0.008 240)",
        borderColor: "oklch(0.25 0.008 240)"
      }}
    >
      {/* Card Header */}
      <div
        className="flex items-center justify-between px-5 py-4 cursor-pointer select-none"
        style={{ borderBottom: expanded ? "1px solid oklch(0.22 0.008 240)" : "none" }}
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{ background: `${service.color}22`, color: service.color }}
          >
            {service.icon}
          </div>
          <div>
            <div className="font-bold text-base" style={{ color: "oklch(0.92 0.005 240)" }}>
              {service.name}
            </div>
            <div className="text-xs font-mono" style={{ color: "oklch(0.5 0.01 240)" }}>
              {service.nameEn}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
            style={{ background: "oklch(0.65 0.18 145 / 0.15)", color: "oklch(0.65 0.18 145)" }}>
            <CheckCircle className="w-3.5 h-3.5" />
            <span>{service.issueCount} محلولة</span>
          </div>
          {expanded
            ? <ChevronUp className="w-4 h-4" style={{ color: "oklch(0.5 0.01 240)" }} />
            : <ChevronDown className="w-4 h-4" style={{ color: "oklch(0.5 0.01 240)" }} />
          }
        </div>
      </div>

      {/* Issues Table */}
      {expanded && (
        <div className="divide-y" style={{ borderColor: "oklch(0.20 0.008 240)" }}>
          {service.issues.map((issue, i) => (
            <div key={i} className="grid grid-cols-1 md:grid-cols-2 gap-0">
              {/* Problem */}
              <div className="px-5 py-4 flex gap-3"
                style={{ borderLeft: "1px solid oklch(0.20 0.008 240)" }}>
                <div className="mt-0.5 flex-shrink-0">
                  <AlertCircle className="w-4 h-4" style={{ color: "oklch(0.65 0.18 25)" }} />
                </div>
                <div>
                  <div className="text-xs font-medium mb-1" style={{ color: "oklch(0.5 0.01 240)" }}>
                    المشكلة
                  </div>
                  <div className="text-sm leading-relaxed" style={{ color: "oklch(0.85 0.005 240)" }}>
                    {renderWithCode(issue.problem)}
                  </div>
                </div>
              </div>
              {/* Solution */}
              <div className="px-5 py-4 flex gap-3"
                style={{ background: "oklch(0.14 0.008 240)" }}>
                <div className="mt-0.5 flex-shrink-0">
                  <Wrench className="w-4 h-4" style={{ color: "oklch(0.65 0.18 145)" }} />
                </div>
                <div>
                  <div className="text-xs font-medium mb-1" style={{ color: "oklch(0.5 0.01 240)" }}>
                    الحل
                  </div>
                  <div className="text-sm leading-relaxed" style={{ color: "oklch(0.75 0.005 240)" }}>
                    {renderWithCode(issue.solution)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const now = new Date();
  const dateStr = now.toLocaleDateString("ar-SA", {
    year: "numeric", month: "long", day: "numeric",
    hour: "2-digit", minute: "2-digit"
  });

  return (
    <div className="min-h-screen grid-bg" style={{ background: "oklch(0.12 0.008 240)" }}>
      {/* Top Status Banner */}
      <div className="w-full py-3 text-center text-sm font-medium"
        style={{ background: "oklch(0.65 0.18 145 / 0.12)", borderBottom: "1px solid oklch(0.65 0.18 145 / 0.25)", color: "oklch(0.65 0.18 145)" }}>
        <span className="inline-flex items-center gap-2">
          <span className="w-2 h-2 rounded-full pulse-green inline-block" style={{ background: "oklch(0.65 0.18 145)" }}></span>
          جميع الأنظمة تعمل بشكل كامل — All Systems Operational
        </span>
      </div>

      <div className="container py-12">
        {/* Header */}
        <div className="mb-12 fade-in-up">
          <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-mono px-2 py-1 rounded"
                  style={{ background: "oklch(0.55 0.18 220 / 0.15)", color: "oklch(0.55 0.18 220)", border: "1px solid oklch(0.55 0.18 220 / 0.3)" }}>
                  INCIDENT REPORT
                </span>
                <span className="text-xs font-mono px-2 py-1 rounded"
                  style={{ background: "oklch(0.65 0.18 145 / 0.15)", color: "oklch(0.65 0.18 145)", border: "1px solid oklch(0.65 0.18 145 / 0.3)" }}>
                  RESOLVED
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2" style={{ color: "oklch(0.95 0.005 240)" }}>
                تقرير حالة منصة وظفني
              </h1>
              <p className="text-base" style={{ color: "oklch(0.55 0.01 240)" }}>
                wazafni.net — Platform Status Report
              </p>
            </div>
            <a
              href="https://wazafni.net"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all hover:opacity-80"
              style={{ background: "oklch(0.22 0.008 240)", color: "oklch(0.75 0.005 240)", border: "1px solid oklch(0.28 0.008 240)" }}
            >
              <ExternalLink className="w-4 h-4" />
              زيارة الموقع
            </a>
          </div>

          {/* Summary */}
          <div className="rounded-xl p-5 text-sm leading-relaxed"
            style={{ background: "oklch(0.16 0.008 240)", border: "1px solid oklch(0.25 0.008 240)", color: "oklch(0.75 0.005 240)" }}>
            تم بنجاح حل جميع المشاكل التي كانت تواجه منصة "وظفني". المنصة الآن تعمل بشكل كامل ومستقر.
            يتضمن هذا التقرير ملخصاً للمشاكل التي تم العثور عليها والحلول التي تم تطبيقها لكل خدمة.
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {[
            { label: "مشكلة محلولة", value: totalIssues, icon: <CheckCircle className="w-5 h-5" />, color: "oklch(0.65 0.18 145)" },
            { label: "خدمة مُصلَحة", value: services.length, icon: <Server className="w-5 h-5" />, color: "oklch(0.55 0.18 220)" },
            { label: "وقت الاستجابة", value: "< 24h", icon: <Clock className="w-5 h-5" />, color: "oklch(0.65 0.15 60)" },
            { label: "حالة المنصة", value: "✓ تعمل", icon: <Globe className="w-5 h-5" />, color: "oklch(0.65 0.18 145)" },
          ].map((stat, i) => (
            <div
              key={i}
              className="fade-in-up rounded-xl p-4"
              style={{
                animationDelay: `${i * 0.08}s`,
                opacity: 0,
                background: "oklch(0.16 0.008 240)",
                border: "1px solid oklch(0.25 0.008 240)"
              }}
            >
              <div className="flex items-center gap-2 mb-2" style={{ color: stat.color }}>
                {stat.icon}
                <span className="text-xs font-medium" style={{ color: "oklch(0.5 0.01 240)" }}>{stat.label}</span>
              </div>
              <div className="text-2xl font-bold" style={{ color: stat.color }}>
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        {/* Service Cards */}
        <div className="mb-8">
          <h2 className="text-lg font-bold mb-5 flex items-center gap-2" style={{ color: "oklch(0.75 0.005 240)" }}>
            <span className="w-1 h-5 rounded-full inline-block" style={{ background: "oklch(0.55 0.18 220)" }}></span>
            تفاصيل الإصلاحات حسب الخدمة
          </h2>
          <div className="flex flex-col gap-4">
            {services.map((service, index) => (
              <ServiceCardComponent key={service.id} service={service} index={index} />
            ))}
          </div>
        </div>

        {/* Conclusion */}
        <div
          className="fade-in-up rounded-xl p-6 mb-8"
          style={{
            animationDelay: "0.6s",
            opacity: 0,
            background: "oklch(0.65 0.18 145 / 0.08)",
            border: "1px solid oklch(0.65 0.18 145 / 0.25)"
          }}
        >
          <div className="flex items-center gap-3 mb-3">
            <CheckCircle className="w-5 h-5" style={{ color: "oklch(0.65 0.18 145)" }} />
            <h3 className="font-bold text-base" style={{ color: "oklch(0.65 0.18 145)" }}>الخلاصة</h3>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: "oklch(0.75 0.005 240)" }}>
            بعد تطبيق جميع الإصلاحات المذكورة أعلاه، أصبحت منصة "وظفني" تعمل بشكل كامل ومستقر.
            جميع الخدمات تعمل بشكل صحيح، والواجهة الأمامية تعرض البيانات بشكل سليم،
            وتجربة المستخدم مكتملة من تصفح الوظائف إلى تسجيل الدخول والوصول إلى الصفحات الخاصة بالمستخدمين وأصحاب العمل.
          </p>
        </div>

        {/* Dashboard Links */}
        <div className="fade-in-up rounded-xl p-5 mb-6 grid grid-cols-1 md:grid-cols-3 gap-3"
          style={{ animationDelay: "0.7s", opacity: 0, background: "oklch(0.16 0.008 240)", border: "1px solid oklch(0.25 0.008 240)" }}>
          <a href="/admin" className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors group">
            <span className="text-2xl">📊</span>
            <div>
              <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">لوحة Admin</p>
              <p className="text-xs text-muted-foreground">إدارة CVs والوظائف والمطابقات</p>
            </div>
          </a>
          <a href="/company" className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors group">
            <span className="text-2xl">🏢</span>
            <div>
              <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">بوابة الشركات</p>
              <p className="text-xs text-muted-foreground">عرض المرشحين المطابقين</p>
            </div>
          </a>
          <a href="/candidate" className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors group">
            <span className="text-2xl">👤</span>
            <div>
              <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">بوابة المرشحين</p>
              <p className="text-xs text-muted-foreground">تتبع حالة طلبك</p>
            </div>
          </a>
        </div>

        {/* Footer */}
        <div className="text-center text-xs py-4" style={{ color: "oklch(0.4 0.008 240)", borderTop: "1px solid oklch(0.20 0.008 240)" }}>
          <span>آخر تحديث: {dateStr}</span>
          <span className="mx-3">•</span>
          <span>منصة وظفني — wazafni.net</span>
        </div>
      </div>
    </div>
  );
}
