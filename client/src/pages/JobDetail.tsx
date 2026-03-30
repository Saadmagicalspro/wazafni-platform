import { useState } from "react";
import { Link, useParams } from "wouter";
import {
  MapPin, Briefcase, DollarSign, Clock, Building2, ArrowRight,
  ArrowLeft, CheckCircle, Share2, Bookmark, ExternalLink, Brain
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function JobDetail() {
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const params = useParams<{ id: string }>();
  const isAr = lang === "ar";

  // Mock job data
  const job = {
    id: params.id,
    title: "مطور واجهات أمامية Senior",
    company: "أرامكو السعودية",
    location: "الرياض، السعودية",
    type: "دوام كامل",
    salary: "15,000 - 25,000 ر.س",
    ai_score: 92,
    posted_at: "منذ يومين",
    description: `نبحث عن مطور واجهات أمامية متمرس للانضمام إلى فريق التطوير التقني في أرامكو السعودية.

**المهام والمسؤوليات:**
- تطوير وصيانة تطبيقات الويب باستخدام React.js و TypeScript
- التعاون مع فريق التصميم لتنفيذ واجهات مستخدم احترافية
- تحسين أداء التطبيقات وضمان تجربة مستخدم ممتازة
- المشاركة في مراجعات الكود وضمان جودة البرمجيات

**المتطلبات:**
- خبرة 4+ سنوات في تطوير الواجهات الأمامية
- إتقان React.js و TypeScript و Tailwind CSS
- معرفة بـ REST APIs و GraphQL
- خبرة في Git و CI/CD pipelines`,
    requirements: ["React.js", "TypeScript", "Tailwind CSS", "REST APIs", "Git"],
    benefits: ["تأمين صحي", "بدل سكن", "بدل مواصلات", "إجازة سنوية 30 يوم", "تدريب مستمر"],
  };

  return (
    <div className="min-h-screen" dir={isAr ? "rtl" : "ltr"}>
      <Navbar lang={lang} onLangToggle={() => setLang(isAr ? "en" : "ar")} />

      <div className="container py-8">
        {/* Back */}
        <Link href="/jobs">
          <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
            {isAr ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
            {isAr ? "العودة للوظائف" : "Back to Jobs"}
          </button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-5">
            {/* Job Header */}
            <div className="p-6 rounded-xl card-gradient border border-border/50">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-14 h-14 rounded-xl bg-secondary flex items-center justify-center text-2xl flex-shrink-0">
                  🏢
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <h1 className="text-xl font-bold text-foreground">{job.title}</h1>
                    {job.ai_score && (
                      <span className="badge-blue text-xs px-2.5 py-1 rounded-full font-medium flex-shrink-0 flex items-center gap-1">
                        <Brain className="w-3 h-3" />
                        AI {job.ai_score}%
                      </span>
                    )}
                  </div>
                  <p className="text-muted-foreground mt-1">{job.company}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mb-4">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" />
                  {job.location}
                </span>
                <span className="flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4" />
                  {job.type}
                </span>
                <span className="flex items-center gap-1.5" style={{ color: "oklch(0.65 0.18 145)" }}>
                  <DollarSign className="w-4 h-4" />
                  {job.salary}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  {job.posted_at}
                </span>
              </div>

              <div className="flex gap-2">
                <Button className="flex-1 bg-primary hover:bg-primary/90 glow-blue">
                  {isAr ? "تقديم الآن" : "Apply Now"}
                </Button>
                <Button variant="outline" size="icon" className="border-border/60">
                  <Bookmark className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="icon" className="border-border/60">
                  <Share2 className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Description */}
            <div className="p-6 rounded-xl card-gradient border border-border/50">
              <h2 className="font-semibold text-foreground mb-4">
                {isAr ? "وصف الوظيفة" : "Job Description"}
              </h2>
              <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                {job.description}
              </div>
            </div>

            {/* Requirements */}
            <div className="p-6 rounded-xl card-gradient border border-border/50">
              <h2 className="font-semibold text-foreground mb-4">
                {isAr ? "المهارات المطلوبة" : "Required Skills"}
              </h2>
              <div className="flex flex-wrap gap-2">
                {job.requirements.map((req) => (
                  <span key={req} className="badge-blue text-xs px-3 py-1.5 rounded-lg font-medium">
                    {req}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Benefits */}
            <div className="p-5 rounded-xl card-gradient border border-border/50">
              <h3 className="font-semibold text-foreground mb-4 text-sm">
                {isAr ? "المزايا والمكافآت" : "Benefits & Perks"}
              </h3>
              <ul className="space-y-2.5">
                {job.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle className="w-4 h-4 flex-shrink-0" style={{ color: "oklch(0.65 0.18 145)" }} />
                    {benefit}
                  </li>
                ))}
              </ul>
            </div>

            {/* AI Score Card */}
            <div className="p-5 rounded-xl border"
              style={{ background: "oklch(0.60 0.22 255 / 0.08)", borderColor: "oklch(0.60 0.22 255 / 0.3)" }}>
              <div className="flex items-center gap-2 mb-3">
                <Brain className="w-4 h-4" style={{ color: "oklch(0.60 0.22 255)" }} />
                <h3 className="font-semibold text-sm" style={{ color: "oklch(0.75 0.18 255)" }}>
                  {isAr ? "تقييم AI للتوافق" : "AI Match Score"}
                </h3>
              </div>
              <div className="text-3xl font-bold mb-2" style={{ color: "oklch(0.60 0.22 255)" }}>
                {job.ai_score}%
              </div>
              <p className="text-xs text-muted-foreground mb-3">
                {isAr
                  ? "ارفع سيرتك الذاتية للحصول على تقييم دقيق"
                  : "Upload your CV for an accurate match score"}
              </p>
              <Link href="/cv-analyzer">
                <Button size="sm" className="w-full bg-primary/15 text-primary hover:bg-primary hover:text-primary-foreground border border-primary/30 transition-all">
                  {isAr ? "تحليل سيرتي الذاتية" : "Analyze My CV"}
                </Button>
              </Link>
            </div>

            {/* Company Info */}
            <div className="p-5 rounded-xl card-gradient border border-border/50">
              <h3 className="font-semibold text-foreground mb-3 text-sm">
                {isAr ? "عن الشركة" : "About the Company"}
              </h3>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center text-lg">🏢</div>
                <div>
                  <p className="font-medium text-sm">{job.company}</p>
                  <p className="text-xs text-muted-foreground">{isAr ? "شركة موثّقة" : "Verified Company"}</p>
                </div>
              </div>
              <Button variant="outline" size="sm" className="w-full gap-1.5 border-border/60 text-xs">
                <ExternalLink className="w-3 h-3" />
                {isAr ? "عرض الملف الكامل" : "View Full Profile"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Footer lang={lang} />
    </div>
  );
}
