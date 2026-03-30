import { useState, useRef, useCallback } from "react";
import { toast } from "sonner";
import {
  Upload, Brain, CheckCircle, AlertCircle, Target,
  FileText, X, TrendingUp, Award, Zap, RefreshCw,
  Download, ChevronRight, Shield, BarChart3, Lightbulb
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

interface AnalysisResult {
  overall_score: number;
  ats_score: number;
  strengths: string[];
  weaknesses: string[];
  missing_skills: string[];
  recommendations: string[];
  keywords: string[];
  summary: string;
}

function ScoreRing({ score, label, color }: { score: number; label: string; color: string }) {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-24 h-24">
        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={radius} fill="none" stroke="var(--color-cream-200)" strokeWidth="8" />
          <circle cx="50" cy="50" r={radius} fill="none" stroke={color} strokeWidth="8"
            strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 1s ease" }} />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xl font-bold" style={{ color: "var(--color-ink-800)" }}>{score}</span>
        </div>
      </div>
      <span className="text-xs font-medium" style={{ color: "var(--color-ink-500)" }}>{label}</span>
    </div>
  );
}

export default function CVAnalyzer() {
  const { isAuthenticated } = useAuth();
  const [cvText, setCvText] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState<"analyze" | "improve">("analyze");
  const [improvedCV, setImprovedCV] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const analyzeMutation = trpc.cv.analyze.useMutation({ onSuccess: (data) => setResult(data) });
  const improveMutation = trpc.cv.improve.useMutation({ onSuccess: (data) => setImprovedCV(data.improved) });

  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFileUrl, setUploadedFileUrl] = useState("");

  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error("حجم الملف يتجاوز 10MB");
      return;
    }

    const isPdf = file.type === "application/pdf";
    const isWord = file.type === "application/msword" ||
      file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

    if (!isPdf && !isWord) {
      toast.error("يُسمح فقط بملفات PDF و Word");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("cv", file);
      const res = await fetch("/api/cv/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "فشل رفع الملف");
      }
      const data = await res.json();
      if (!data.extractedText || data.extractedText.length < 50) {
        toast.error("لم نتمكن من قراءة نص الملف — تأكد أنه غير محمي بكلمة مرور");
        return;
      }
      setCvText(data.extractedText);
      setUploadedFileUrl(data.fileUrl);
      toast.success(`تم رفع ${file.name} بنجاح (${data.textLength} حرف مستخرج)`);
    } catch (err: any) {
      toast.error(err.message || "حدث خطأ أثناء الرفع");
    } finally {
      setIsUploading(false);
    }
  }, []);

  const handleAnalyze = () => {
    if (cvText.length < 50) return;
    if (!isAuthenticated) { window.location.href = getLoginUrl(); return; }
    analyzeMutation.mutate({ cvText, targetRole: targetRole || undefined });
  };

  const handleImprove = () => {
    if (cvText.length < 50 || !targetRole) return;
    if (!isAuthenticated) { window.location.href = getLoginUrl(); return; }
    improveMutation.mutate({ cvText, targetRole });
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "var(--color-sage-600)";
    if (score >= 60) return "#d97706";
    return "#ef4444";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 85) return "ممتاز";
    if (score >= 70) return "جيد جداً";
    if (score >= 55) return "جيد";
    return "يحتاج تحسين";
  };

  return (
    <div dir="rtl" style={{ background: "var(--color-background)", minHeight: "100vh" }}>
      <Navbar />

      {/* Header */}
      <div style={{ background: "var(--color-cream-50)", borderBottom: "1px solid var(--color-border)" }}>
        <div className="container py-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "var(--color-sage-100)" }}>
              <Brain className="w-5 h-5" style={{ color: "var(--color-sage-600)" }} />
            </div>
            <div>
              <h1 className="text-2xl font-bold" style={{ color: "var(--color-ink-800)" }}>محلل السيرة الذاتية بالذكاء الاصطناعي</h1>
              <p className="text-sm" style={{ color: "var(--color-ink-500)" }}>تحليل شامل + توصيات فورية + تحسين احترافي</p>
            </div>
          </div>
          <div className="flex gap-1 p-1 rounded-xl w-fit" style={{ background: "var(--color-cream-200)" }}>
            {[{ id: "analyze", label: "تحليل السيرة", icon: BarChart3 }, { id: "improve", label: "تحسين السيرة", icon: Zap }].map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id as any)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all"
                style={{
                  background: activeTab === tab.id ? "var(--color-card)" : "transparent",
                  color: activeTab === tab.id ? "var(--color-ink-800)" : "var(--color-ink-500)",
                  boxShadow: activeTab === tab.id ? "var(--shadow-sm)" : "none",
                }}>
                <tab.icon className="w-4 h-4" />{tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input */}
          <div>
            <div className="rounded-2xl p-6 mb-4" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
              <h2 className="font-semibold mb-4" style={{ color: "var(--color-ink-800)" }}>أدخل سيرتك الذاتية</h2>
              <div className="border-2 border-dashed rounded-xl p-6 text-center mb-4 cursor-pointer transition-all"
                style={{ borderColor: isUploading ? "var(--color-sage-400)" : uploadedFileUrl ? "var(--color-sage-300)" : "var(--color-border)", background: uploadedFileUrl ? "var(--color-sage-50)" : "transparent" }}
                onClick={() => !isUploading && fileInputRef.current?.click()}
                onMouseEnter={e => { if (!isUploading) (e.currentTarget as HTMLElement).style.borderColor = "var(--color-sage-400)"; }}
                onMouseLeave={e => { if (!isUploading) (e.currentTarget as HTMLElement).style.borderColor = uploadedFileUrl ? "var(--color-sage-300)" : "var(--color-border)"; }}>
                {isUploading ? (
                  <div className="flex flex-col items-center gap-2">
                    <RefreshCw className="w-8 h-8 animate-spin" style={{ color: "var(--color-sage-600)" }} />
                    <p className="text-sm font-medium" style={{ color: "var(--color-sage-700)" }}>جاري رفع الملف وقراءة النص...</p>
                  </div>
                ) : uploadedFileUrl ? (
                  <div className="flex flex-col items-center gap-2">
                    <CheckCircle className="w-8 h-8" style={{ color: "var(--color-sage-600)" }} />
                    <p className="text-sm font-medium" style={{ color: "var(--color-sage-700)" }}>تم رفع الملف بنجاح</p>
                    <p className="text-xs" style={{ color: "var(--color-ink-400)" }}>انقر لتغيير الملف</p>
                  </div>
                ) : (
                  <>
                    <Upload className="w-8 h-8 mx-auto mb-2" style={{ color: "var(--color-ink-400)" }} />
                    <p className="text-sm font-medium mb-1" style={{ color: "var(--color-ink-700)" }}>ارفع ملف السيرة الذاتية</p>
                    <p className="text-xs" style={{ color: "var(--color-ink-400)" }}>PDF أو Word — حتى 10MB</p>
                  </>
                )}
                <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleFileUpload} />
              </div>
              <textarea value={cvText} onChange={e => setCvText(e.target.value)}
                placeholder="أو الصق نص سيرتك الذاتية هنا..." rows={10}
                className="w-full rounded-xl p-4 text-sm outline-none resize-none"
                style={{ background: "var(--color-cream-50)", border: "1px solid var(--color-border)", color: "var(--color-ink-800)", fontFamily: "inherit" }} />
              <div className="flex items-center justify-between mt-2 mb-4">
                <span className="text-xs" style={{ color: "var(--color-ink-400)" }}>{cvText.length} حرف {cvText.length < 50 && cvText.length > 0 && "(الحد الأدنى 50)"}</span>
                {cvText && <button onClick={() => setCvText("")} className="text-xs" style={{ color: "var(--color-ink-400)" }}>مسح</button>}
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2" style={{ color: "var(--color-ink-700)" }}>
                  الوظيفة المستهدفة {activeTab === "improve" ? "(مطلوب)" : "(اختياري)"}
                </label>
                <input type="text" value={targetRole} onChange={e => setTargetRole(e.target.value)}
                  placeholder="مثال: مطور برمجيات، مدير مشاريع..."
                  className="w-full rounded-xl px-4 py-3 text-sm outline-none"
                  style={{ background: "var(--color-cream-50)", border: "1px solid var(--color-border)", color: "var(--color-ink-800)" }} />
              </div>
              {activeTab === "analyze" ? (
                <button onClick={handleAnalyze} disabled={cvText.length < 50 || analyzeMutation.isPending}
                  className="w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all"
                  style={{ background: cvText.length >= 50 ? "var(--color-sage-600)" : "var(--color-cream-300)", color: cvText.length >= 50 ? "white" : "var(--color-ink-400)", cursor: cvText.length >= 50 ? "pointer" : "not-allowed" }}>
                  {analyzeMutation.isPending ? <><RefreshCw className="w-4 h-4 animate-spin" />جاري التحليل...</> : <><Brain className="w-4 h-4" />تحليل السيرة الذاتية</>}
                </button>
              ) : (
                <button onClick={handleImprove} disabled={cvText.length < 50 || !targetRole || improveMutation.isPending}
                  className="w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all"
                  style={{ background: (cvText.length >= 50 && targetRole) ? "var(--color-sage-600)" : "var(--color-cream-300)", color: (cvText.length >= 50 && targetRole) ? "white" : "var(--color-ink-400)", cursor: (cvText.length >= 50 && targetRole) ? "pointer" : "not-allowed" }}>
                  {improveMutation.isPending ? <><RefreshCw className="w-4 h-4 animate-spin" />جاري التحسين...</> : <><Zap className="w-4 h-4" />تحسين السيرة الذاتية</>}
                </button>
              )}
              {!isAuthenticated && (
                <p className="text-xs text-center mt-3" style={{ color: "var(--color-ink-400)" }}>
                  <Shield className="w-3 h-3 inline ml-1" />يتطلب تسجيل الدخول للحصول على التحليل
                </p>
              )}
            </div>
            <div className="rounded-2xl p-5" style={{ background: "var(--color-sage-50)", border: "1px solid var(--color-sage-200)" }}>
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: "var(--color-sage-800)" }}>
                <Lightbulb className="w-4 h-4" />نصائح للحصول على أفضل نتائج
              </h3>
              <ul className="space-y-2">
                {["أدخل سيرتك الذاتية كاملة بما فيها الخبرات والمهارات", "حدد الوظيفة المستهدفة للحصول على تحليل أدق", "تأكد من أن النص واضح وبدون رموز غريبة", "كلما كانت السيرة أطول كان التحليل أشمل"].map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs" style={{ color: "var(--color-sage-700)" }}>
                    <ChevronRight className="w-3 h-3 mt-0.5 flex-shrink-0" />{tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Results */}
          <div>
            {activeTab === "analyze" && (
              <>
                {!result && !analyzeMutation.isPending && (
                  <div className="rounded-2xl p-12 text-center h-full flex flex-col items-center justify-center" style={{ background: "var(--color-card)", border: "2px dashed var(--color-border)" }}>
                    <BarChart3 className="w-12 h-12 mb-4" style={{ color: "var(--color-ink-300)" }} />
                    <h3 className="font-semibold mb-2" style={{ color: "var(--color-ink-600)" }}>نتائج التحليل ستظهر هنا</h3>
                    <p className="text-sm" style={{ color: "var(--color-ink-400)" }}>أدخل سيرتك الذاتية واضغط تحليل</p>
                  </div>
                )}
                {analyzeMutation.isPending && (
                  <div className="rounded-2xl p-12 text-center" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
                    <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4 mx-auto animate-pulse" style={{ background: "var(--color-sage-100)" }}>
                      <Brain className="w-8 h-8" style={{ color: "var(--color-sage-600)" }} />
                    </div>
                    <h3 className="font-semibold mb-2" style={{ color: "var(--color-ink-700)" }}>الذكاء الاصطناعي يحلل سيرتك...</h3>
                    <p className="text-sm" style={{ color: "var(--color-ink-400)" }}>قد يستغرق 10-20 ثانية</p>
                  </div>
                )}
                {result && (
                  <div className="space-y-4">
                    <div className="rounded-2xl p-6" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
                      <div className="flex items-center justify-around mb-4">
                        <ScoreRing score={result.overall_score} label="النقاط الكلية" color={getScoreColor(result.overall_score)} />
                        <ScoreRing score={result.ats_score} label="توافق ATS" color={getScoreColor(result.ats_score)} />
                        <div className="text-center">
                          <div className="text-xl font-bold mb-1 px-4 py-2 rounded-xl" style={{ background: `${getScoreColor(result.overall_score)}15`, color: getScoreColor(result.overall_score) }}>
                            {getScoreLabel(result.overall_score)}
                          </div>
                          <span className="text-xs" style={{ color: "var(--color-ink-500)" }}>التقييم العام</span>
                        </div>
                      </div>
                      <p className="text-sm leading-relaxed text-center" style={{ color: "var(--color-ink-600)" }}>{result.summary}</p>
                    </div>
                    <div className="rounded-2xl p-5" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
                      <h3 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: "var(--color-ink-800)" }}>
                        <CheckCircle className="w-4 h-4" style={{ color: "var(--color-sage-600)" }} />نقاط القوة
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {result.strengths.map((s, i) => <span key={i} className="text-xs px-3 py-1.5 rounded-full" style={{ background: "var(--color-sage-100)", color: "var(--color-sage-700)", border: "1px solid var(--color-sage-200)" }}>{s}</span>)}
                      </div>
                    </div>
                    <div className="rounded-2xl p-5" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
                      <h3 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: "var(--color-ink-800)" }}>
                        <AlertCircle className="w-4 h-4" style={{ color: "#ef4444" }} />نقاط تحتاج تحسين
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {result.weaknesses.map((w, i) => <span key={i} className="text-xs px-3 py-1.5 rounded-full" style={{ background: "#fef2f2", color: "#dc2626", border: "1px solid #fecaca" }}>{w}</span>)}
                      </div>
                    </div>
                    {result.missing_skills.length > 0 && (
                      <div className="rounded-2xl p-5" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
                        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: "var(--color-ink-800)" }}>
                          <Target className="w-4 h-4" style={{ color: "#d97706" }} />مهارات مقترح إضافتها
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {result.missing_skills.map((s, i) => <span key={i} className="text-xs px-3 py-1.5 rounded-full" style={{ background: "#fffbeb", color: "#b45309", border: "1px solid #fde68a" }}>{s}</span>)}
                        </div>
                      </div>
                    )}
                    <div className="rounded-2xl p-5" style={{ background: "var(--color-sage-50)", border: "1px solid var(--color-sage-200)" }}>
                      <h3 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: "var(--color-sage-800)" }}>
                        <TrendingUp className="w-4 h-4" />توصيات الذكاء الاصطناعي
                      </h3>
                      <ul className="space-y-2">
                        {result.recommendations.map((r, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm" style={{ color: "var(--color-sage-700)" }}>
                            <ChevronRight className="w-4 h-4 mt-0.5 flex-shrink-0" />{r}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-2xl p-5" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
                      <h3 className="text-sm font-semibold mb-3 flex items-center gap-2" style={{ color: "var(--color-ink-800)" }}>
                        <Award className="w-4 h-4" style={{ color: "var(--color-sage-600)" }} />الكلمات المفتاحية
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {result.keywords.map((kw, i) => <span key={i} className="text-xs px-2.5 py-1 rounded-full" style={{ background: "var(--color-cream-200)", color: "var(--color-ink-600)", border: "1px solid var(--color-border)" }}>{kw}</span>)}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
            {activeTab === "improve" && (
              <>
                {!improvedCV && !improveMutation.isPending && (
                  <div className="rounded-2xl p-12 text-center h-full flex flex-col items-center justify-center" style={{ background: "var(--color-card)", border: "2px dashed var(--color-border)" }}>
                    <Zap className="w-12 h-12 mb-4" style={{ color: "var(--color-ink-300)" }} />
                    <h3 className="font-semibold mb-2" style={{ color: "var(--color-ink-600)" }}>السيرة المحسّنة ستظهر هنا</h3>
                    <p className="text-sm" style={{ color: "var(--color-ink-400)" }}>أدخل سيرتك والوظيفة المستهدفة</p>
                  </div>
                )}
                {improveMutation.isPending && (
                  <div className="rounded-2xl p-12 text-center" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
                    <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4 mx-auto animate-pulse" style={{ background: "var(--color-sage-100)" }}>
                      <Zap className="w-8 h-8" style={{ color: "var(--color-sage-600)" }} />
                    </div>
                    <h3 className="font-semibold mb-2" style={{ color: "var(--color-ink-700)" }}>جاري تحسين سيرتك...</h3>
                  </div>
                )}
                {improvedCV && (
                  <div className="rounded-2xl p-6" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold flex items-center gap-2" style={{ color: "var(--color-ink-800)" }}>
                        <CheckCircle className="w-5 h-5" style={{ color: "var(--color-sage-600)" }} />السيرة المحسّنة
                      </h3>
                      <button onClick={() => { const blob = new Blob([improvedCV], { type: "text/plain" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "improved-cv.txt"; a.click(); }}
                        className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg"
                        style={{ background: "var(--color-sage-100)", color: "var(--color-sage-700)" }}>
                        <Download className="w-3.5 h-3.5" />تحميل
                      </button>
                    </div>
                    <div className="rounded-xl p-4 text-sm leading-relaxed whitespace-pre-wrap"
                      style={{ background: "var(--color-cream-50)", color: "var(--color-ink-700)", maxHeight: "500px", overflowY: "auto" }}>
                      {improvedCV}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
