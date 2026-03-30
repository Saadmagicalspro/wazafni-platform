import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X, Globe, Briefcase, Brain, DollarSign, ChevronDown, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";

const navLinks = [
  { href: "/jobs", labelAr: "الوظائف", labelEn: "Jobs", icon: Briefcase },
  { href: "/cv-analyzer", labelAr: "محلل السيرة الذاتية", labelEn: "CV Analyzer", icon: Brain },
  { href: "/pricing", labelAr: "الأسعار", labelEn: "Pricing", icon: DollarSign },
];

interface NavbarProps {
  lang?: "ar" | "en";
  onLangToggle?: () => void;
}

export default function Navbar({ lang = "ar", onLangToggle }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [location] = useLocation();

  const isAr = lang === "ar";

  return (
    <header
      className="sticky top-0 z-50 glass border-b border-border/50"
      dir={isAr ? "rtl" : "ltr"}
    >
      <div className="container">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center glow-blue">
              <span className="text-primary-foreground font-bold text-sm">و</span>
            </div>
            <span className="font-bold text-lg text-foreground">
              {isAr ? "وظفني" : "Wazafni"}
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = location === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    active
                      ? "bg-primary/15 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`}
                >
                  <link.icon className="w-4 h-4" />
                  {isAr ? link.labelAr : link.labelEn}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-2">
            {/* Language Toggle */}
            <button
              onClick={onLangToggle}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
            >
              <Globe className="w-4 h-4" />
              <span>{isAr ? "EN" : "عربي"}</span>
            </button>

            {/* Company Login */}
            <Link href="/company">
              <Button variant="outline" size="sm" className="gap-1.5 border-border/60">
                <LogIn className="w-4 h-4" />
                {isAr ? "دخول الشركات" : "Company Login"}
              </Button>
            </Link>

            {/* CTA */}
            <Link href="/cv-analyzer">
              <Button size="sm" className="gap-1.5 bg-primary hover:bg-primary/90 glow-blue">
                {isAr ? "ابدأ مجاناً" : "Get Started Free"}
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-border/50 py-3 space-y-1">
            {navLinks.map((link) => {
              const active = location === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    active
                      ? "bg-primary/15 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`}
                >
                  <link.icon className="w-4 h-4" />
                  {isAr ? link.labelAr : link.labelEn}
                </Link>
              );
            })}
            <div className="flex items-center gap-2 pt-2 border-t border-border/50">
              <button
                onClick={onLangToggle}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
              >
                <Globe className="w-4 h-4" />
                {isAr ? "English" : "عربي"}
              </button>
              <Link href="/cv-analyzer" className="flex-1" onClick={() => setMobileOpen(false)}>
                <Button size="sm" className="w-full bg-primary hover:bg-primary/90">
                  {isAr ? "ابدأ مجاناً" : "Get Started Free"}
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
