import { Link } from "wouter";
import { Briefcase, Twitter, Linkedin, Instagram, Facebook, Youtube, Mail, Phone, MapPin } from "lucide-react";

const footerSections = [
  {
    title: "للباحثين عن عمل",
    links: [
      { label: "تصفح الوظائف", href: "/jobs" },
      { label: "وظائف بالذكاء الاصطناعي", href: "/jobs?ai=true" },
      { label: "محلل السيرة الذاتية", href: "/cv-analyzer" },
      { label: "بناء السيرة الذاتية", href: "/cv-builder" },
      { label: "تنبيهات الوظائف", href: "/alerts" },
      { label: "لوحة التحكم", href: "/candidate/dashboard" },
    ],
  },
  {
    title: "للشركات",
    links: [
      { label: "نشر وظيفة", href: "/company/post-job" },
      { label: "البحث عن مرشحين", href: "/company/candidates" },
      { label: "فرز AI للمرشحين", href: "/company/ai-filter" },
      { label: "لوحة CRM", href: "/company/dashboard" },
      { label: "صفحة الشركة", href: "/company/profile" },
      { label: "خطط الاشتراك", href: "/pricing" },
    ],
  },
  {
    title: "رؤى السوق",
    links: [
      { label: "إحصائيات سوق العمل", href: "/insights" },
      { label: "دليل الرواتب", href: "/insights/salaries" },
      { label: "أكثر المهارات طلباً", href: "/insights/skills" },
      { label: "مقالات ونصائح", href: "/blog" },
    ],
  },
  {
    title: "وظفني",
    links: [
      { label: "عن المنصة", href: "/about" },
      { label: "تواصل معنا", href: "/contact" },
      { label: "الأسعار", href: "/pricing" },
      { label: "سياسة الخصوصية", href: "/privacy" },
      { label: "شروط الاستخدام", href: "/terms" },
      { label: "مركز المساعدة", href: "/help" },
    ],
  },
];

const countries = [
  { flag: "🇸🇦", name: "السعودية" },
  { flag: "🇦🇪", name: "الإمارات" },
  { flag: "🇰🇼", name: "الكويت" },
  { flag: "🇶🇦", name: "قطر" },
  { flag: "🇧🇭", name: "البحرين" },
  { flag: "🇴🇲", name: "عُمان" },
];

const socialLinks = [
  { icon: <Twitter className="w-4 h-4" />, href: "https://twitter.com/wazafni", label: "Twitter" },
  { icon: <Linkedin className="w-4 h-4" />, href: "https://linkedin.com/company/wazafni", label: "LinkedIn" },
  { icon: <Instagram className="w-4 h-4" />, href: "https://instagram.com/wazafni", label: "Instagram" },
  { icon: <Facebook className="w-4 h-4" />, href: "https://facebook.com/wazafni", label: "Facebook" },
  { icon: <Youtube className="w-4 h-4" />, href: "https://youtube.com/@wazafni", label: "YouTube" },
];

export default function Footer() {
  return (
    <footer style={{ background: "var(--color-ink-900)", color: "var(--color-ink-200)" }}>
      {/* Main Footer */}
      <div className="container py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10">

          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "var(--color-sage-600)" }}>
                <Briefcase className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-xl font-bold text-white">وظفني</span>
                <span className="text-xs block leading-none" style={{ color: "var(--color-ink-500)" }}>wazafni.net</span>
              </div>
            </Link>

            <p className="text-sm leading-relaxed mb-6" style={{ color: "var(--color-ink-300)" }}>
              منصة التوظيف الذكية للخليج العربي — نربط أفضل المواهب بأفضل الشركات في 6 دول خليجية باستخدام الذكاء الاصطناعي.
            </p>

            {/* Contact Info */}
            <div className="space-y-2.5 mb-6">
              {[
                { icon: <Mail className="w-3.5 h-3.5" />, text: "hello@wazafni.net" },
                { icon: <Phone className="w-3.5 h-3.5" />, text: "+966 11 000 0000" },
                { icon: <MapPin className="w-3.5 h-3.5" />, text: "الرياض، المملكة العربية السعودية" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-sm" style={{ color: "var(--color-ink-400)" }}>
                  <span style={{ color: "var(--color-sage-500)" }}>{item.icon}</span>
                  {item.text}
                </div>
              ))}
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-2">
              {socialLinks.map((social, i) => (
                <a
                  key={i}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                  style={{ background: "var(--color-ink-800)", color: "var(--color-ink-300)" }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLElement).style.background = "var(--color-sage-600)";
                    (e.currentTarget as HTMLElement).style.color = "white";
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLElement).style.background = "var(--color-ink-800)";
                    (e.currentTarget as HTMLElement).style.color = "var(--color-ink-300)";
                  }}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Nav Columns */}
          {footerSections.map((section, i) => (
            <div key={i}>
              <h4 className="text-sm font-semibold text-white mb-4">{section.title}</h4>
              <ul className="space-y-2.5">
                {section.links.map((link, j) => (
                  <li key={j}>
                    <Link
                      href={link.href}
                      className="text-sm transition-colors"
                      style={{ color: "var(--color-ink-400)" }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = "var(--color-sage-400)"}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = "var(--color-ink-400)"}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Countries */}
        <div className="mt-12 pt-8 border-t" style={{ borderColor: "var(--color-ink-800)" }}>
          <p className="text-xs mb-3" style={{ color: "var(--color-ink-500)" }}>الوظائف متاحة في:</p>
          <div className="flex flex-wrap gap-2">
            {countries.map((country, i) => (
              <span
                key={i}
                className="text-xs px-3 py-1 rounded-full"
                style={{ background: "var(--color-ink-800)", color: "var(--color-ink-300)" }}
              >
                {country.flag} {country.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t" style={{ borderColor: "var(--color-ink-800)" }}>
        <div className="container py-5">
          <div className="flex flex-col md:flex-row items-center justify-between gap-3">
            <p className="text-xs" style={{ color: "var(--color-ink-500)" }}>
              © {new Date().getFullYear()} وظفني. جميع الحقوق محفوظة.
            </p>
            <div className="flex items-center gap-4">
              {[
                { label: "سياسة الخصوصية", href: "/privacy" },
                { label: "شروط الاستخدام", href: "/terms" },
                { label: "ملفات تعريف الارتباط", href: "/cookies" },
              ].map((item, i) => (
                <Link
                  key={i}
                  href={item.href}
                  className="text-xs transition-colors"
                  style={{ color: "var(--color-ink-500)" }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = "var(--color-ink-300)"}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = "var(--color-ink-500)"}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
