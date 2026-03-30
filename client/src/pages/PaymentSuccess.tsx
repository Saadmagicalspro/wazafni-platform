import { useEffect, useState } from "react";
import { CheckCircle, ArrowRight, Loader2, XCircle } from "lucide-react";
import { Link, useLocation } from "wouter";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface SessionData {
  status: string;
  customerEmail: string;
  planId: string;
}

export default function PaymentSuccess() {
  const [location] = useLocation();
  const params = new URLSearchParams(window.location.search);
  const sessionId = params.get("session_id");

  const [sessionData, setSessionData] = useState<SessionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setError("معرّف الجلسة غير موجود");
      setLoading(false);
      return;
    }
    fetch(`/api/stripe/session/${sessionId}`, { credentials: "include" })
      .then(r => r.json())
      .then(data => {
        if (data.error) throw new Error(data.error);
        setSessionData(data);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [sessionId]);

  const planLabels: Record<string, string> = {
    candidate_pro: "الباحث الاحترافي",
    candidate_elite: "الباحث النخبة",
    company_starter: "الشركة المبتدئة",
    company_growth: "شركة النمو",
    company_enterprise: "الشركة المؤسسية",
  };

  return (
    <div dir="rtl" style={{ background: "var(--color-cream-50)", minHeight: "100vh" }}>
      <Navbar />
      <div className="container py-20 flex items-center justify-center">
        <div className="max-w-md w-full text-center">
          {loading ? (
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-12 h-12 animate-spin" style={{ color: "var(--color-sage-600)" }} />
              <p style={{ color: "var(--color-ink-500)" }}>جاري التحقق من الدفع...</p>
            </div>
          ) : error ? (
            <div className="rounded-2xl p-8" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
              <XCircle className="w-14 h-14 mx-auto mb-4" style={{ color: "#ef4444" }} />
              <h1 className="text-xl font-bold mb-2" style={{ color: "var(--color-ink-900)" }}>
                حدث خطأ
              </h1>
              <p className="text-sm mb-6" style={{ color: "var(--color-ink-500)" }}>{error}</p>
              <Link href="/pricing">
                <button className="px-6 py-3 rounded-xl text-sm font-semibold"
                  style={{ background: "var(--color-sage-600)", color: "#fff" }}>
                  العودة للأسعار
                </button>
              </Link>
            </div>
          ) : (
            <div className="rounded-2xl p-8" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
              {/* Success Icon */}
              <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
                style={{ background: "var(--color-sage-100)" }}>
                <CheckCircle className="w-10 h-10" style={{ color: "var(--color-sage-600)" }} />
              </div>

              <h1 className="text-2xl font-bold mb-2" style={{ color: "var(--color-ink-900)" }}>
                تم الاشتراك بنجاح! 🎉
              </h1>
              <p className="text-sm mb-6" style={{ color: "var(--color-ink-500)" }}>
                مرحباً بك في وظفني — اشتراكك الآن نشط
              </p>

              {sessionData && (
                <div className="rounded-xl p-4 mb-6 text-right"
                  style={{ background: "var(--color-cream-100)", border: "1px solid var(--color-border)" }}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs" style={{ color: "var(--color-ink-400)" }}>الخطة</span>
                    <span className="text-sm font-semibold" style={{ color: "var(--color-ink-800)" }}>
                      {planLabels[sessionData.planId] || sessionData.planId}
                    </span>
                  </div>
                  {sessionData.customerEmail && (
                    <div className="flex justify-between items-center">
                      <span className="text-xs" style={{ color: "var(--color-ink-400)" }}>البريد الإلكتروني</span>
                      <span className="text-sm" style={{ color: "var(--color-ink-700)" }}>{sessionData.customerEmail}</span>
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-col gap-3">
                <Link href="/dashboard/candidate">
                  <button className="w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
                    style={{ background: "var(--color-sage-700)", color: "#fff" }}>
                    الذهاب للوحة التحكم
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </Link>
                <Link href="/jobs">
                  <button className="w-full py-3 rounded-xl text-sm font-semibold"
                    style={{ background: "var(--color-cream-200)", color: "var(--color-ink-700)" }}>
                    تصفح الوظائف
                  </button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
