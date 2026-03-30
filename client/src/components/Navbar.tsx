import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import {
  Search, Briefcase, Building2, TrendingUp, Tag, ChevronDown,
  LayoutDashboard, FileText, Sparkles, Bell, User, LogOut,
  PlusCircle, Users, Kanban, BarChart3, Settings, Menu, X,
  Globe, BookOpen, DollarSign, Award, ChevronRight
} from "lucide-react";
// Auth helpers using Supabase localStorage session
function useWazafniAuth() {
  const [user, setUser] = useState<{ name: string; email: string; role: string } | null>(null);
  const [, navigate] = useLocation();

  useEffect(() => {
    const token = localStorage.getItem("wazafni_access_token");
    const expiresAt = Number(localStorage.getItem("wazafni_expires_at") || 0);
    const stored = localStorage.getItem("wazafni_user");
    if (token && expiresAt > Date.now() && stored) {
      const u = JSON.parse(stored);
      setUser({ name: u.fullName || u.email, email: u.email, role: u.role });
    }
  }, []);

  const logout = () => {
    localStorage.removeItem("wazafni_access_token");
    localStorage.removeItem("wazafni_refresh_token");
    localStorage.removeItem("wazafni_user");
    localStorage.removeItem("wazafni_expires_at");
    setUser(null);
    navigate("/");
  };

  return { user, logout };
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface NavItem {
  label: string;
  href?: string;
  icon: React.ReactNode;
  description?: string;
  children?: NavItem[];
  badge?: string;
}

// ─── Navigation Data ──────────────────────────────────────────────────────────

const jobSeekerItems: NavItem[] = [
  { label: "تصفح الوظائف", href: "/jobs", icon: <Search className="w-4 h-4" />, description: "آلاف الوظائف في 6 دول خليجية" },
  { label: "وظائف بالذكاء الاصطناعي", href: "/jobs?ai=true", icon: <Sparkles className="w-4 h-4" />, description: "مطابقة ذكية بناءً على سيرتك", badge: "جديد" },
  { label: "محلل السيرة الذاتية", href: "/cv-analyzer", icon: <FileText className="w-4 h-4" />, description: "احصل على نقاط AI وتوصيات تحسين" },
  { label: "بناء وتحسين السيرة", href: "/cv-builder", icon: <Award className="w-4 h-4" />, description: "أنشئ سيرة ذاتية احترافية" },
  { label: "لوحة التحكم", href: "/candidate/dashboard", icon: <LayoutDashboard className="w-4 h-4" />, description: "طلباتك ومطابقاتك وإشعاراتك" },
  { label: "تنبيهات الوظائف", href: "/alerts", icon: <Bell className="w-4 h-4" />, description: "كن أول من يعرف عن وظائف جديدة" },
];

const companyItems: NavItem[] = [
  { label: "نشر وظيفة", href: "/company/post-job", icon: <PlusCircle className="w-4 h-4" />, description: "انشر وظيفتك وابدأ استقبال الطلبات", badge: "مجاناً" },
  { label: "البحث عن مرشحين", href: "/company/candidates", icon: <Users className="w-4 h-4" />, description: "تصفح آلاف المرشحين المؤهلين" },
  { label: "فرز AI للمرشحين", href: "/company/ai-filter", icon: <Sparkles className="w-4 h-4" />, description: "دع الذكاء الاصطناعي يختار الأفضل" },
  { label: "لوحة CRM", href: "/company/dashboard", icon: <Kanban className="w-4 h-4" />, description: "تتبع مراحل التوظيف بالكامل" },
  { label: "صفحة الشركة", href: "/company/profile", icon: <Building2 className="w-4 h-4" />, description: "عزّز حضور شركتك للمرشحين" },
  { label: "التقارير والإحصائيات", href: "/company/analytics", icon: <BarChart3 className="w-4 h-4" />, description: "تحليل أداء حملات التوظيف" },
  { label: "خطط الاشتراك", href: "/pricing", icon: <Tag className="w-4 h-4" />, description: "Starter 299 / Growth 799 / Pro 1999 ر.س" },
];

const insightsItems: NavItem[] = [
  { label: "إحصائيات سوق العمل", href: "/insights", icon: <TrendingUp className="w-4 h-4" />, description: "أحدث بيانات التوظيف في الخليج" },
  { label: "دليل الرواتب", href: "/insights/salaries", icon: <DollarSign className="w-4 h-4" />, description: "متوسطات الرواتب حسب المجال والدولة" },
  { label: "أكثر المهارات طلباً", href: "/insights/skills", icon: <Award className="w-4 h-4" />, description: "المهارات التقنية والإدارية الأعلى قيمة" },
  { label: "مقالات ونصائح", href: "/blog", icon: <BookOpen className="w-4 h-4" />, description: "نصائح مهنية وأخبار سوق العمل" },
];

// ─── Dropdown Component ───────────────────────────────────────────────────────

function NavDropdown({ label, items, icon }: { label: string; items: NavItem[]; icon?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150"
        style={{
          color: open ? "var(--color-sage-700)" : "var(--color-ink-600)",
          background: open ? "var(--color-sage-50)" : "transparent",
        }}
      >
        {icon && <span style={{ color: "var(--color-sage-500)" }}>{icon}</span>}
        {label}
        <ChevronDown
          className="w-3.5 h-3.5 transition-transform duration-200"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)", color: "var(--color-ink-400)" }}
        />
      </button>

      {open && (
        <div
          className="absolute top-full mt-2 rounded-xl overflow-hidden z-50"
          style={{
            right: 0,
            minWidth: "280px",
            background: "var(--color-card)",
            border: "1px solid var(--color-border)",
            boxShadow: "0 20px 40px oklch(0.14 0.010 240 / 0.12)",
          }}
        >
          <div className="p-2">
            {items.map((item, i) => (
              <Link
                key={i}
                href={item.href || "#"}
                onClick={() => setOpen(false)}
                className="flex items-start gap-3 px-3 py-2.5 rounded-lg group transition-all duration-150"
                style={{ color: "var(--color-ink-700)" }}
              >
                <div
                  className="mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: "var(--color-sage-100)", color: "var(--color-sage-600)" }}
                >
                  {item.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium" style={{ color: "var(--color-ink-800)" }}>
                      {item.label}
                    </span>
                    {item.badge && (
                      <span
                        className="text-xs px-1.5 py-0.5 rounded-full font-medium"
                        style={{ background: "var(--color-sage-100)", color: "var(--color-sage-700)" }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                  {item.description && (
                    <p className="text-xs mt-0.5" style={{ color: "var(--color-ink-400)" }}>
                      {item.description}
                    </p>
                  )}
                </div>
                <ChevronRight
                  className="w-3.5 h-3.5 mt-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                  style={{ color: "var(--color-sage-500)" }}
                />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Mobile Menu ──────────────────────────────────────────────────────────────

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, logout } = useWazafniAuth();
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const sections = [
    { id: "seeker", label: "للباحثين عن عمل", icon: <User className="w-4 h-4" />, items: jobSeekerItems },
    { id: "company", label: "للشركات", icon: <Building2 className="w-4 h-4" />, items: companyItems },
    { id: "insights", label: "رؤى السوق", icon: <TrendingUp className="w-4 h-4" />, items: insightsItems },
  ];

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col" style={{ background: "var(--color-background)" }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b" style={{ borderColor: "var(--color-border)" }}>
        <Link href="/" onClick={onClose} className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "var(--color-sage-600)" }}>
            <Briefcase className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-bold" style={{ color: "var(--color-ink-800)" }}>وظفني</span>
        </Link>
        <button
          onClick={onClose}
          className="w-9 h-9 rounded-lg flex items-center justify-center"
          style={{ background: "var(--color-cream-200)", color: "var(--color-ink-600)" }}
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {sections.map(section => (
          <div key={section.id} className="rounded-xl overflow-hidden" style={{ border: "1px solid var(--color-border)" }}>
            <button
              className="w-full flex items-center justify-between px-4 py-3.5"
              style={{ background: "var(--color-card)", color: "var(--color-ink-800)" }}
              onClick={() => setExpandedSection(expandedSection === section.id ? null : section.id)}
            >
              <div className="flex items-center gap-2">
                <span style={{ color: "var(--color-sage-500)" }}>{section.icon}</span>
                <span className="font-semibold text-sm">{section.label}</span>
              </div>
              <ChevronDown
                className="w-4 h-4 transition-transform duration-200"
                style={{
                  transform: expandedSection === section.id ? "rotate(180deg)" : "rotate(0deg)",
                  color: "var(--color-ink-400)"
                }}
              />
            </button>

            {expandedSection === section.id && (
              <div className="divide-y" style={{ borderColor: "var(--color-cream-200)" }}>
                {section.items.map((item, i) => (
                  <Link
                    key={i}
                    href={item.href || "#"}
                    onClick={onClose}
                    className="flex items-center gap-3 px-4 py-3"
                    style={{ background: "var(--color-cream-50)", color: "var(--color-ink-700)" }}
                  >
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "var(--color-sage-100)", color: "var(--color-sage-600)" }}>
                      {item.icon}
                    </div>
                    <div>
                      <div className="text-sm font-medium flex items-center gap-1.5">
                        {item.label}
                        {item.badge && (
                          <span className="text-xs px-1.5 py-0.5 rounded-full" style={{ background: "var(--color-sage-100)", color: "var(--color-sage-700)" }}>
                            {item.badge}
                          </span>
                        )}
                      </div>
                      {item.description && (
                        <div className="text-xs mt-0.5" style={{ color: "var(--color-ink-400)" }}>{item.description}</div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}

        <Link
          href="/pricing"
          onClick={onClose}
          className="flex items-center gap-3 px-4 py-3.5 rounded-xl"
          style={{ background: "var(--color-card)", border: "1px solid var(--color-border)", color: "var(--color-ink-800)" }}
        >
          <Tag className="w-4 h-4" style={{ color: "var(--color-sage-500)" }} />
          <span className="font-semibold text-sm">الأسعار</span>
        </Link>
      </div>

      {/* Footer CTA */}
      <div className="p-4 space-y-3 border-t" style={{ borderColor: "var(--color-border)" }}>
        {user ? (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm" style={{ background: "var(--color-sage-100)", color: "var(--color-sage-700)" }}>
              {user.name?.charAt(0) || "م"}
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium" style={{ color: "var(--color-ink-800)" }}>{user.name}</div>
              <div className="text-xs" style={{ color: "var(--color-ink-400)" }}>{user.email}</div>
            </div>
            <button onClick={() => { logout(); onClose(); }} style={{ color: "var(--color-ink-400)" }}>
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <>
            <Link
              href="/auth"
              onClick={onClose}
              className="block w-full text-center py-3 rounded-xl text-sm font-semibold"
              style={{ background: "var(--color-cream-200)", color: "var(--color-ink-700)" }}
            >
              تسجيل الدخول
            </Link>
            <Link
              href="/auth#register"
              onClick={onClose}
              className="block w-full text-center py-3 rounded-xl text-sm font-semibold text-white"
              style={{ background: "var(--color-sage-600)" }}
            >
              ابدأ مجاناً
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Main Navbar ──────────────────────────────────────────────────────────────

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, logout } = useWazafniAuth();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) setUserMenuOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <>
      <header
        className="fixed top-0 inset-x-0 z-40 transition-all duration-200"
        style={{
          background: scrolled ? "rgba(253, 251, 247, 0.96)" : "var(--color-cream-50)",
          backdropFilter: scrolled ? "blur(12px)" : "none",
          borderBottom: `1px solid ${scrolled ? "var(--color-border)" : "transparent"}`,
          boxShadow: scrolled ? "var(--shadow-sm)" : "none",
        }}
      >
        <div className="container">
          <div className="flex items-center justify-between h-16">

            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 flex-shrink-0">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "var(--color-sage-600)" }}>
                <Briefcase className="w-4 h-4 text-white" />
              </div>
              <div>
                <span className="text-lg font-bold" style={{ color: "var(--color-ink-800)" }}>وظفني</span>
                <span className="text-xs block leading-none" style={{ color: "var(--color-ink-400)" }}>wazafni.net</span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1">
              <NavDropdown label="للباحثين عن عمل" items={jobSeekerItems} icon={<User className="w-3.5 h-3.5" />} />
              <NavDropdown label="للشركات" items={companyItems} icon={<Building2 className="w-3.5 h-3.5" />} />
              <NavDropdown label="رؤى السوق" items={insightsItems} icon={<TrendingUp className="w-3.5 h-3.5" />} />
              <Link
                href="/pricing"
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                style={{ color: "var(--color-ink-600)" }}
              >
                <Tag className="w-3.5 h-3.5" style={{ color: "var(--color-sage-500)" }} />
                الأسعار
              </Link>
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              <button
                className="hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium"
                style={{ background: "var(--color-cream-200)", color: "var(--color-ink-600)" }}
              >
                <Globe className="w-3.5 h-3.5" />
                EN
              </button>

              {user ? (
                <div ref={userMenuRef} className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl"
                    style={{ background: "var(--color-cream-200)" }}
                  >
                    <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold" style={{ background: "var(--color-sage-500)", color: "white" }}>
                      {user.name?.charAt(0) || "م"}
                    </div>
                    <span className="text-sm font-medium hidden md:block" style={{ color: "var(--color-ink-700)" }}>
                      {user.name?.split(" ")[0]}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5" style={{ color: "var(--color-ink-400)" }} />
                  </button>

                  {userMenuOpen && (
                    <div
                      className="absolute top-full mt-2 rounded-xl overflow-hidden z-50"
                      style={{ right: 0, minWidth: "200px", background: "var(--color-card)", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-lg)" }}
                    >
                      <div className="p-3 border-b" style={{ borderColor: "var(--color-border)" }}>
                        <div className="text-sm font-medium" style={{ color: "var(--color-ink-800)" }}>{user.name}</div>
                        <div className="text-xs" style={{ color: "var(--color-ink-400)" }}>{user.email}</div>
                      </div>
                      <div className="p-2">
                        {[
                          { href: "/candidate/dashboard", icon: <LayoutDashboard className="w-4 h-4" />, label: "لوحة التحكم" },
                          { href: "/candidate/profile", icon: <User className="w-4 h-4" />, label: "ملفي الشخصي" },
                          { href: "/settings", icon: <Settings className="w-4 h-4" />, label: "الإعدادات" },
                        ].map((item, i) => (
                          <Link
                            key={i}
                            href={item.href}
                            onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm"
                            style={{ color: "var(--color-ink-700)" }}
                          >
                            <span style={{ color: "var(--color-sage-500)" }}>{item.icon}</span>
                            {item.label}
                          </Link>
                        ))}
                        <div className="border-t mt-1 pt-1" style={{ borderColor: "var(--color-border)" }}>
                          <button
                            onClick={() => { logout(); setUserMenuOpen(false); }}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm w-full"
                            style={{ color: "var(--color-destructive)" }}
                          >
                            <LogOut className="w-4 h-4" />
                            تسجيل الخروج
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Link
                    href="/auth"
                    className="hidden md:block px-4 py-2 rounded-xl text-sm font-medium"
                    style={{ color: "var(--color-ink-700)" }}
                  >
                    دخول
                  </Link>
                  <Link
                    href="/auth#register"
                    className="px-4 py-2 rounded-xl text-sm font-semibold text-white"
                    style={{ background: "var(--color-sage-600)" }}
                  >
                    ابدأ مجاناً
                  </Link>
                </>
              )}

              <button
                className="lg:hidden w-9 h-9 rounded-lg flex items-center justify-center"
                style={{ background: "var(--color-cream-200)", color: "var(--color-ink-600)" }}
                onClick={() => setMobileOpen(true)}
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Spacer */}
      <div className="h-16" />

      {/* Mobile Menu */}
      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  );
}
