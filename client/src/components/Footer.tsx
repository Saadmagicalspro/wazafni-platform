import { Link } from "wouter";
import { Globe, Twitter, Linkedin, Instagram, Mail } from "lucide-react";

interface FooterProps {
  lang?: "ar" | "en";
}

export default function Footer({ lang = "ar" }: FooterProps) {
  const isAr = lang === "ar";

  return (
    <footer
      className="border-t border-border/50 bg-card/50"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">و</span>
              </div>
              <span className="font-bold text-lg">{isAr ? "وظفني" : "Wazafni"}</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">
              {isAr
                ? "منصة التوظيف الذكية في الخليج — نربط المرشحين بأفضل الفرص بتقنية الذكاء الاصطناعي"
                : "The smart hiring platform for the Gulf — connecting candidates with top opportunities using AI"}
            </p>
            <div className="flex items-center gap-3">
              <a href="https://twitter.com/wazafni" target="_blank" rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="https://linkedin.com/company/wazafni" target="_blank" rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="https://instagram.com/wazafni" target="_blank" rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="mailto:hello@wazafni.net"
                className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all">
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* For Candidates */}
          <div>
            <h4 className="font-semibold text-foreground mb-4 text-sm">
              {isAr ? "للباحثين عن عمل" : "For Job Seekers"}
            </h4>
            <ul className="space-y-2.5">
              {[
                { href: "/jobs", ar: "تصفح الوظائف", en: "Browse Jobs" },
                { href: "/cv-analyzer", ar: "تحليل السيرة الذاتية", en: "CV Analyzer" },
                { href: "/candidate", ar: "لوحة المرشح", en: "Candidate Dashboard" },
                { href: "/pricing", ar: "الأسعار", en: "Pricing" },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    {isAr ? item.ar : item.en}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* For Companies */}
          <div>
            <h4 className="font-semibold text-foreground mb-4 text-sm">
              {isAr ? "للشركات" : "For Companies"}
            </h4>
            <ul className="space-y-2.5">
              {[
                { href: "/company", ar: "لوحة الشركة", en: "Company Dashboard" },
                { href: "/pricing", ar: "خطط الاشتراك", en: "Subscription Plans" },
                { href: "/jobs", ar: "نشر وظيفة", en: "Post a Job" },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    {isAr ? item.ar : item.en}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Coverage */}
          <div>
            <h4 className="font-semibold text-foreground mb-4 text-sm">
              {isAr ? "التغطية الجغرافية" : "GCC Coverage"}
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {["🇸🇦 السعودية", "🇦🇪 الإمارات", "🇰🇼 الكويت", "🇶🇦 قطر", "🇧🇭 البحرين", "🇴🇲 عُمان"].map((country) => (
                <span key={country} className="text-xs text-muted-foreground">
                  {country}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            {isAr
              ? `© ${new Date().getFullYear()} وظفني. جميع الحقوق محفوظة.`
              : `© ${new Date().getFullYear()} Wazafni. All rights reserved.`}
          </p>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <a href="#" className="hover:text-primary transition-colors">
              {isAr ? "سياسة الخصوصية" : "Privacy Policy"}
            </a>
            <a href="#" className="hover:text-primary transition-colors">
              {isAr ? "شروط الاستخدام" : "Terms of Service"}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
