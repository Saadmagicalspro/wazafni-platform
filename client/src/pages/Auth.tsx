/**
 * Auth Page — Login + Register + Password Reset
 * Design: Minimal Zen (Cream + Green)
 * Supports: Candidate / Company roles
 * Connected to: Supabase Auth via tRPC
 */

import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  Eye, EyeOff, Mail, Lock, User, Building2,
  ArrowRight, CheckCircle, Briefcase, ChevronLeft
} from "lucide-react";

type AuthMode = "login" | "register" | "reset";
type UserRole = "candidate" | "company";

// ─── Shared helpers ──────────────────────────────────────────────────────────

function saveSession(data: {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: { id: string; email: string; role: string; fullName: string };
}) {
  localStorage.setItem("wazafni_access_token", data.accessToken);
  localStorage.setItem("wazafni_refresh_token", data.refreshToken);
  localStorage.setItem("wazafni_user", JSON.stringify(data.user));
  const expiresAt = Date.now() + data.expiresIn * 1000;
  localStorage.setItem("wazafni_expires_at", String(expiresAt));
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function Auth() {
  const [, navigate] = useLocation();

  // Determine initial mode from URL hash
  const hash = typeof window !== "undefined" ? window.location.hash : "";
  const [mode, setMode] = useState<AuthMode>(
    hash === "#register" ? "register" : hash === "#reset" ? "reset" : "login"
  );
  const [role, setRole] = useState<UserRole>("candidate");
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  // Form fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [resetSent, setResetSent] = useState(false);

  // tRPC mutations
  const signIn = trpc.auth.signIn.useMutation();
  const signUp = trpc.auth.signUp.useMutation();
  const resetPassword = trpc.auth.resetPassword.useMutation();

  const isLoading = signIn.isPending || signUp.isPending || resetPassword.isPending;

  // Redirect if already logged in
  useEffect(() => {
    const token = localStorage.getItem("wazafni_access_token");
    const expiresAt = Number(localStorage.getItem("wazafni_expires_at") || 0);
    if (token && expiresAt > Date.now()) {
      const user = JSON.parse(localStorage.getItem("wazafni_user") || "{}");
      navigate(user.role === "company" ? "/company" : "/candidate");
    }
  }, [navigate]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    try {
      const result = await signIn.mutateAsync({ email, password });
      saveSession(result);
      toast.success(`مرحباً ${result.user.fullName || result.user.email}!`);
      navigate(result.user.role === "company" ? "/company" : "/candidate");
    } catch (err: any) {
      toast.error(err.message || "تحقق من البريد وكلمة المرور");
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error("كلمتا المرور غير متطابقتين");
      return;
    }
    try {
      const result = await signUp.mutateAsync({
        email, password, fullName, role,
        companyName: role === "company" ? companyName : undefined,
        origin: window.location.origin,
      });
      // If Supabase requires email confirmation, access_token may be empty
      if (result.accessToken) {
        saveSession(result);
        toast.success(`مرحباً ${result.user.fullName || result.user.email}! تم إنشاء حسابك بنجاح.`);
        navigate(role === "company" ? "/company" : "/candidate");
      } else {
        // Email confirmation required
        setMode("login");
        toast.success(
          `✅ تم إنشاء حسابك! تحقق من بريدك الإلكتروني (${email}) وانقر رابط التأكيد ثم سجّل الدخول.`,
          { duration: 10000 }
        );
      }
    } catch (err: any) {
      toast.error(err.message || "حدث خطأ، حاول مرة أخرى");
    }
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    try {
      await resetPassword.mutateAsync({ email });
      setResetSent(true);
    } catch (err: any) {
      toast.error(err.message || "تعذر إرسال رابط الاستعادة");
    }
  }

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <div
      className="min-h-screen flex"
      dir="rtl"
      style={{ background: "oklch(0.98 0.005 100)", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}
    >
      {/* Left Panel — Branding */}
      <div
        className="hidden lg:flex flex-col justify-between w-[45%] p-12"
        style={{ background: "oklch(0.30 0.08 145)", color: "white" }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg"
            style={{ background: "oklch(0.55 0.15 145)", color: "white" }}
          >
            و
          </div>
          <span className="text-2xl font-bold">وظفني</span>
        </div>

        {/* Middle content */}
        <div>
          <h2 className="text-4xl font-bold leading-snug mb-6" style={{ color: "oklch(0.95 0.03 145)" }}>
            {mode === "register"
              ? "انضم لأكبر منصة توظيف في المنطقة"
              : "مرحباً بعودتك إلى وظفني"}
          </h2>
          <p className="text-lg opacity-80 mb-10">
            {mode === "register"
              ? "سواء كنت باحثاً عن عمل أو شركة تبحث عن المواهب — وظفني يربطك بالفرص المناسبة."
              : "تابع مسيرتك المهنية وابحث عن أفضل الفرص في المنطقة."}
          </p>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { value: "+660", label: "وظيفة نشطة" },
              { value: "6", label: "دول عربية" },
              { value: "94%", label: "دقة الـ AI" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl p-4 text-center"
                style={{ background: "oklch(0.38 0.07 145)" }}
              >
                <div className="text-2xl font-bold" style={{ color: "oklch(0.85 0.12 145)" }}>
                  {stat.value}
                </div>
                <div className="text-sm opacity-70 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonial */}
        <div
          className="rounded-xl p-5"
          style={{ background: "oklch(0.38 0.07 145)" }}
        >
          <p className="text-sm opacity-90 mb-3">
            "وجدت وظيفتي المثالية خلال أسبوع واحد فقط بفضل تحليل السيرة الذاتية بالذكاء الاصطناعي"
          </p>
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
              style={{ background: "oklch(0.55 0.15 145)" }}
            >
              أ
            </div>
            <div>
              <div className="text-sm font-medium">أحمد الرشيدي</div>
              <div className="text-xs opacity-60">مهندس برمجيات — الرياض</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel — Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">

          {/* Back to home */}
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-sm mb-8 hover:opacity-70 transition-opacity"
            style={{ color: "oklch(0.45 0.06 145)" }}
          >
            <ChevronLeft className="w-4 h-4" />
            العودة للرئيسية
          </button>

          {/* ── LOGIN FORM ── */}
          {mode === "login" && (
            <>
              <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2" style={{ color: "oklch(0.20 0.04 145)" }}>
                  تسجيل الدخول
                </h1>
                <p className="text-sm" style={{ color: "oklch(0.50 0.03 145)" }}>
                  ليس لديك حساب؟{" "}
                  <button
                    onClick={() => setMode("register")}
                    className="font-semibold hover:underline"
                    style={{ color: "oklch(0.40 0.12 145)" }}
                  >
                    سجّل الآن مجاناً
                  </button>
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <Label className="text-sm font-medium mb-1.5 block" style={{ color: "oklch(0.30 0.04 145)" }}>
                    البريد الإلكتروني
                  </Label>
                  <div className="relative">
                    <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "oklch(0.55 0.05 145)" }} />
                    <Input
                      type="email"
                      placeholder="example@email.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      required
                      className="pr-10 h-12 text-right"
                      style={{ background: "white", border: "1.5px solid oklch(0.88 0.02 145)" }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <button
                      type="button"
                      onClick={() => setMode("reset")}
                      className="text-xs hover:underline"
                      style={{ color: "oklch(0.40 0.12 145)" }}
                    >
                      نسيت كلمة المرور؟
                    </button>
                    <Label className="text-sm font-medium" style={{ color: "oklch(0.30 0.04 145)" }}>
                      كلمة المرور
                    </Label>
                  </div>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute left-3 top-1/2 -translate-y-1/2"
                      style={{ color: "oklch(0.55 0.05 145)" }}
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "oklch(0.55 0.05 145)" }} />
                    <Input
                      type={showPass ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      required
                      className="pr-10 pl-10 h-12 text-right"
                      style={{ background: "white", border: "1.5px solid oklch(0.88 0.02 145)" }}
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-12 text-base font-semibold flex items-center justify-center gap-2"
                  style={{ background: "oklch(0.40 0.12 145)", color: "white" }}
                >
                  {isLoading ? "جاري الدخول..." : (
                    <>
                      <ArrowRight className="w-4 h-4" />
                      تسجيل الدخول
                    </>
                  )}
                </Button>
              </form>
            </>
          )}

          {/* ── REGISTER FORM ── */}
          {mode === "register" && (
            <>
              <div className="mb-6">
                <h1 className="text-3xl font-bold mb-2" style={{ color: "oklch(0.20 0.04 145)" }}>
                  إنشاء حساب جديد
                </h1>
                <p className="text-sm" style={{ color: "oklch(0.50 0.03 145)" }}>
                  لديك حساب بالفعل؟{" "}
                  <button
                    onClick={() => setMode("login")}
                    className="font-semibold hover:underline"
                    style={{ color: "oklch(0.40 0.12 145)" }}
                  >
                    سجّل دخولك
                  </button>
                </p>
              </div>

              {/* Role selector */}
              <div
                className="grid grid-cols-2 gap-3 p-1 rounded-xl mb-6"
                style={{ background: "oklch(0.93 0.01 145)" }}
              >
                {([
                  { value: "candidate", label: "باحث عن عمل", icon: <Briefcase className="w-4 h-4" /> },
                  { value: "company", label: "شركة / صاحب عمل", icon: <Building2 className="w-4 h-4" /> },
                ] as { value: UserRole; label: string; icon: React.ReactNode }[]).map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setRole(opt.value)}
                    className="flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-medium transition-all"
                    style={role === opt.value
                      ? { background: "white", color: "oklch(0.30 0.10 145)", boxShadow: "0 1px 4px oklch(0.30 0.10 145 / 0.15)" }
                      : { color: "oklch(0.50 0.04 145)" }
                    }
                  >
                    {opt.icon}
                    {opt.label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <Label className="text-sm font-medium mb-1.5 block" style={{ color: "oklch(0.30 0.04 145)" }}>
                    الاسم الكامل
                  </Label>
                  <div className="relative">
                    <User className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "oklch(0.55 0.05 145)" }} />
                    <Input
                      type="text"
                      placeholder="محمد أحمد"
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      required
                      className="pr-10 h-12 text-right"
                      style={{ background: "white", border: "1.5px solid oklch(0.88 0.02 145)" }}
                    />
                  </div>
                </div>

                {role === "company" && (
                  <div>
                    <Label className="text-sm font-medium mb-1.5 block" style={{ color: "oklch(0.30 0.04 145)" }}>
                      اسم الشركة
                    </Label>
                    <div className="relative">
                      <Building2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "oklch(0.55 0.05 145)" }} />
                      <Input
                        type="text"
                        placeholder="شركة التقنية المتقدمة"
                        value={companyName}
                        onChange={e => setCompanyName(e.target.value)}
                        required
                        className="pr-10 h-12 text-right"
                        style={{ background: "white", border: "1.5px solid oklch(0.88 0.02 145)" }}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <Label className="text-sm font-medium mb-1.5 block" style={{ color: "oklch(0.30 0.04 145)" }}>
                    البريد الإلكتروني
                  </Label>
                  <div className="relative">
                    <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "oklch(0.55 0.05 145)" }} />
                    <Input
                      type="email"
                      placeholder="example@email.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      required
                      className="pr-10 h-12 text-right"
                      style={{ background: "white", border: "1.5px solid oklch(0.88 0.02 145)" }}
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium mb-1.5 block" style={{ color: "oklch(0.30 0.04 145)" }}>
                    كلمة المرور
                  </Label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute left-3 top-1/2 -translate-y-1/2"
                      style={{ color: "oklch(0.55 0.05 145)" }}
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "oklch(0.55 0.05 145)" }} />
                    <Input
                      type={showPass ? "text" : "password"}
                      placeholder="8 أحرف على الأقل"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      required
                      minLength={8}
                      className="pr-10 pl-10 h-12 text-right"
                      style={{ background: "white", border: "1.5px solid oklch(0.88 0.02 145)" }}
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium mb-1.5 block" style={{ color: "oklch(0.30 0.04 145)" }}>
                    تأكيد كلمة المرور
                  </Label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowConfirmPass(!showConfirmPass)}
                      className="absolute left-3 top-1/2 -translate-y-1/2"
                      style={{ color: "oklch(0.55 0.05 145)" }}
                    >
                      {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "oklch(0.55 0.05 145)" }} />
                    <Input
                      type={showConfirmPass ? "text" : "password"}
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      required
                      className="pr-10 pl-10 h-12 text-right"
                      style={{
                        background: "white",
                        border: `1.5px solid ${confirmPassword && confirmPassword !== password ? "oklch(0.55 0.18 25)" : "oklch(0.88 0.02 145)"}`,
                      }}
                    />
                  </div>
                  {confirmPassword && confirmPassword !== password && (
                    <p className="text-xs mt-1" style={{ color: "oklch(0.55 0.18 25)" }}>
                      كلمتا المرور غير متطابقتين
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={isLoading || (!!confirmPassword && confirmPassword !== password)}
                  className="w-full h-12 text-base font-semibold flex items-center justify-center gap-2 mt-2"
                  style={{ background: "oklch(0.40 0.12 145)", color: "white" }}
                >
                  {isLoading ? "جاري إنشاء الحساب..." : (
                    <>
                      <ArrowRight className="w-4 h-4" />
                      إنشاء الحساب مجاناً
                    </>
                  )}
                </Button>

                <p className="text-xs text-center" style={{ color: "oklch(0.60 0.03 145)" }}>
                  بالتسجيل، أنت توافق على{" "}
                  <a href="/terms" className="underline">شروط الاستخدام</a>
                  {" "}و{" "}
                  <a href="/privacy" className="underline">سياسة الخصوصية</a>
                </p>
              </form>
            </>
          )}

          {/* ── RESET PASSWORD FORM ── */}
          {mode === "reset" && (
            <>
              <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2" style={{ color: "oklch(0.20 0.04 145)" }}>
                  استعادة كلمة المرور
                </h1>
                <p className="text-sm" style={{ color: "oklch(0.50 0.03 145)" }}>
                  أدخل بريدك الإلكتروني وسنرسل لك رابط الاستعادة
                </p>
              </div>

              {resetSent ? (
                <div
                  className="rounded-xl p-6 text-center"
                  style={{ background: "oklch(0.65 0.15 145 / 0.10)", border: "1px solid oklch(0.65 0.15 145 / 0.25)" }}
                >
                  <CheckCircle className="w-12 h-12 mx-auto mb-4" style={{ color: "oklch(0.45 0.12 145)" }} />
                  <h3 className="font-bold text-lg mb-2" style={{ color: "oklch(0.30 0.08 145)" }}>
                    تم إرسال الرابط!
                  </h3>
                  <p className="text-sm mb-4" style={{ color: "oklch(0.50 0.04 145)" }}>
                    تحقق من بريدك الإلكتروني واتبع التعليمات لإعادة تعيين كلمة المرور.
                  </p>
                  <button
                    onClick={() => { setMode("login"); setResetSent(false); }}
                    className="text-sm font-semibold hover:underline"
                    style={{ color: "oklch(0.40 0.12 145)" }}
                  >
                    العودة لتسجيل الدخول
                  </button>
                </div>
              ) : (
                <form onSubmit={handleReset} className="space-y-5">
                  <div>
                    <Label className="text-sm font-medium mb-1.5 block" style={{ color: "oklch(0.30 0.04 145)" }}>
                      البريد الإلكتروني
                    </Label>
                    <div className="relative">
                      <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "oklch(0.55 0.05 145)" }} />
                      <Input
                        type="email"
                        placeholder="example@email.com"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        required
                        className="pr-10 h-12 text-right"
                        style={{ background: "white", border: "1.5px solid oklch(0.88 0.02 145)" }}
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full h-12 text-base font-semibold"
                    style={{ background: "oklch(0.40 0.12 145)", color: "white" }}
                  >
                    {isLoading ? "جاري الإرسال..." : "إرسال رابط الاستعادة"}
                  </Button>

                  <button
                    type="button"
                    onClick={() => setMode("login")}
                    className="w-full text-sm text-center hover:underline"
                    style={{ color: "oklch(0.50 0.04 145)" }}
                  >
                    العودة لتسجيل الدخول
                  </button>
                </form>
              )}
            </>
          )}

        </div>
      </div>
    </div>
  );
}
