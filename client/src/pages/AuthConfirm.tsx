/**
 * Auth Confirm Page — معالجة رابط تأكيد البريد الإلكتروني من Supabase
 * يستقبل: ?token_hash=...&type=email&next=/candidate
 * يحوّل الـ token إلى session ويوجّه المستخدم للوحة التحكم
 */

import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";

export default function AuthConfirm() {
  const [, navigate] = useLocation();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tokenHash = params.get("token_hash");
    const type = params.get("type");
    const accessToken = params.get("access_token");
    const refreshToken = params.get("refresh_token");

    // Supabase can pass tokens directly in the URL fragment (#) or as query params
    const hash = window.location.hash;
    const hashParams = new URLSearchParams(hash.replace("#", ""));
    const hashAccessToken = hashParams.get("access_token");
    const hashRefreshToken = hashParams.get("refresh_token");

    const finalAccessToken = accessToken || hashAccessToken;
    const finalRefreshToken = refreshToken || hashRefreshToken;

    if (finalAccessToken) {
      // Supabase confirmed — save session
      try {
        // Decode user info from JWT
        const payload = JSON.parse(atob(finalAccessToken.split(".")[1]));
        const user = {
          id: payload.sub,
          email: payload.email || "",
          role: payload.user_metadata?.role || "candidate",
          fullName: payload.user_metadata?.full_name || "",
        };

        localStorage.setItem("wazafni_access_token", finalAccessToken);
        if (finalRefreshToken) localStorage.setItem("wazafni_refresh_token", finalRefreshToken);
        localStorage.setItem("wazafni_user", JSON.stringify(user));
        // Set expiry 1 hour from now
        localStorage.setItem("wazafni_expires_at", String(Date.now() + 3600 * 1000));

        setStatus("success");
        setMessage(`مرحباً ${user.fullName || user.email}! تم تأكيد حسابك بنجاح.`);

        // Redirect after 2 seconds
        setTimeout(() => {
          navigate(user.role === "company" ? "/company" : "/candidate");
        }, 2000);
      } catch {
        setStatus("error");
        setMessage("تعذّر معالجة رابط التأكيد. حاول تسجيل الدخول مباشرة.");
        setTimeout(() => navigate("/auth"), 3000);
      }
    } else if (tokenHash && type === "email") {
      // Supabase OTP flow — verify via API
      const SUPABASE_URL = "https://gqulqneqynhxxybupkbi.supabase.co";
      const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

      fetch(`${SUPABASE_URL}/auth/v1/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({ token_hash: tokenHash, type }),
      })
        .then(r => r.json())
        .then(data => {
          if (data.access_token) {
            const payload = JSON.parse(atob(data.access_token.split(".")[1]));
            const user = {
              id: payload.sub,
              email: payload.email || "",
              role: payload.user_metadata?.role || "candidate",
              fullName: payload.user_metadata?.full_name || "",
            };
            localStorage.setItem("wazafni_access_token", data.access_token);
            localStorage.setItem("wazafni_refresh_token", data.refresh_token || "");
            localStorage.setItem("wazafni_user", JSON.stringify(user));
            localStorage.setItem("wazafni_expires_at", String(Date.now() + 3600 * 1000));

            setStatus("success");
            setMessage(`مرحباً ${user.fullName || user.email}! تم تأكيد حسابك بنجاح.`);
            setTimeout(() => navigate(user.role === "company" ? "/company" : "/candidate"), 2000);
          } else {
            setStatus("error");
            setMessage(data.error_description || "رابط التأكيد غير صالح أو منتهي الصلاحية.");
            setTimeout(() => navigate("/auth"), 3000);
          }
        })
        .catch(() => {
          setStatus("error");
          setMessage("تعذّر الاتصال بالخادم. حاول مرة أخرى.");
          setTimeout(() => navigate("/auth"), 3000);
        });
    } else {
      setStatus("error");
      setMessage("رابط التأكيد غير صالح. يُرجى التسجيل مجدداً.");
      setTimeout(() => navigate("/auth"), 3000);
    }
  }, [navigate]);

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      dir="rtl"
      style={{ background: "oklch(0.98 0.005 100)", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}
    >
      <div
        className="w-full max-w-md rounded-2xl p-10 text-center shadow-sm"
        style={{ background: "white", border: "1px solid oklch(0.92 0.02 145)" }}
      >
        {/* Logo */}
        <div className="flex justify-center mb-6">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-bold"
            style={{ background: "oklch(0.30 0.08 145)", color: "white" }}
          >
            و
          </div>
        </div>

        {status === "loading" && (
          <>
            <Loader2 className="w-10 h-10 mx-auto mb-4 animate-spin" style={{ color: "oklch(0.40 0.12 145)" }} />
            <h2 className="text-xl font-bold mb-2" style={{ color: "oklch(0.20 0.04 145)" }}>
              جاري التحقق من حسابك...
            </h2>
            <p className="text-sm" style={{ color: "oklch(0.50 0.03 145)" }}>
              لحظة من فضلك
            </p>
          </>
        )}

        {status === "success" && (
          <>
            <CheckCircle className="w-12 h-12 mx-auto mb-4" style={{ color: "oklch(0.55 0.18 145)" }} />
            <h2 className="text-xl font-bold mb-2" style={{ color: "oklch(0.20 0.04 145)" }}>
              تم التأكيد بنجاح!
            </h2>
            <p className="text-sm mb-4" style={{ color: "oklch(0.50 0.03 145)" }}>
              {message}
            </p>
            <p className="text-xs" style={{ color: "oklch(0.60 0.03 145)" }}>
              يتم توجيهك الآن...
            </p>
          </>
        )}

        {status === "error" && (
          <>
            <XCircle className="w-12 h-12 mx-auto mb-4" style={{ color: "oklch(0.60 0.18 25)" }} />
            <h2 className="text-xl font-bold mb-2" style={{ color: "oklch(0.20 0.04 145)" }}>
              تعذّر التأكيد
            </h2>
            <p className="text-sm mb-4" style={{ color: "oklch(0.50 0.03 145)" }}>
              {message}
            </p>
            <p className="text-xs" style={{ color: "oklch(0.60 0.03 145)" }}>
              يتم توجيهك لصفحة تسجيل الدخول...
            </p>
          </>
        )}
      </div>
    </div>
  );
}
