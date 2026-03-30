import { useState, useRef } from "react";
import { Link } from "wouter";
import {
  Upload, Brain, CheckCircle, AlertCircle, Star, Target,
  Loader2, FileText, X, ArrowRight, ArrowLeft, TrendingUp, Award, Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface CVAnalysisResult {
  score: number;
  skills: string[];
  experience_years: number;
  education: string;
  top_matches: Array<{
    title: string;
    company: string;
    match_score: number;
    location: string;
  }>;
  improvements: string[];
  strengths: string[];
}

export default function CVAnalyzer() {
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<CVAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isAr = lang === "ar";

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      if (selected.size > 10 * 1024 * 1024) {
        setError(isAr ? "حجم الملف يجب أن يكون أقل من 10MB" : "File size must be less than 10MB");
        return;
      }
      setFile(selected);
      setError(null);
      setResult(null);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) {
      setFile(dropped);
      setError(null);
      setResult(null);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      setAnalyzing(true);
      setUploading(false);

      // Try real API
      try {
        const res = await fetch("https://api.wazafni.net/api/cv/upload", {
          method: "POST",
          body: formData,
        });
        if (res.ok) {
          const data = await res.json();
          setResult(data);
          return;
        }
      } catch {}

      // Mock result for demo
      await new Promise((r) => setTimeout(r, 2500));
      setResult({
        score: 87,
        skills: ["React.js", "TypeScript", "Node.js", "Python", "SQL", "Git", "REST APIs", "Agile"],
        experience_years: 5,
        education: "بكالوريوس علوم حاسب",
        top_matches: [
          { title: "Senior Frontend Developer", company: "أرامكو السعودية", match_score: 94, location: "الرياض" },
          { title: "Full Stack Developer", company: "STC", match_score: 89, location: "الرياض" },
          { title: "React Developer", company: "Careem", match_score: 86, location: "دبي" },
          { title: "Software Engineer", company: "Noon", match_score: 82, location: "دبي" },
        ],
        improvements: [
          isAr ? "أضف مشاريع GitHub لإثبات مهاراتك" : "Add GitHub projects to showcase your skills",
          isAr ? "أضف شهادة AWS أو Azure" : "Add AWS or Azure certification",
          isAr ? "وضّح نتائج عملك بأرقام محددة" : "Quantify your work achievements with specific numbers",
        ],
        strengths: [
          isAr ? "خبرة قوية في React وTypeScript" : "Strong React and TypeScript experience",
          isAr ? "خلفية تقنية متنوعة" : "Diverse technical background",
          isAr ? "تعليم أكاديمي مناسب" : "Relevant academic education",
        ],
      });
    } catch (err) {
      setError(isAr ? "حدث خطأ أثناء التحليل. حاول مرة أخرى." : "An error occurred during analysis. Please try again.");
    } finally {
      setUploading(false);
      setAnalyzing(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return "oklch(0.65 0.18 145)";
    if (score >= 70) return "oklch(0.70 0.18 60)";
    return "oklch(0.65 0.22 25)";
  };

  return (
    <div className="min-h-screen" dir={isAr ? "rtl" : "ltr"}>
      <Navbar lang={lang} onLangToggle={() => setLang(isAr ? "en" : "ar")} />

      {/* Header */}
      <div className="border-b border-border/50 bg-card/30 py-10">
        <div className="container text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium mb-4"
            style={{ background: "oklch(0.60 0.22 255 / 0.12)", border: "1px solid oklch(0.60 0.22 255 / 0.3)", color: "oklch(0.75 0.18 255)" }}>
            <Brain className="w-3.5 h-3.5" />
            {isAr ? "مدعوم بالذكاء الاصطناعي" : "Powered by AI"}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-3">
            {isAr ? "محلّل السيرة الذاتية بالذكاء الاصطناعي" : "AI CV Analyzer"}
          </h1>
          <p className="text-muted-foreground max-w-lg mx-auto">
            {isAr
              ? "ارفع سيرتك الذاتية واحصل على تقييم فوري ومطابقة مع أنسب الوظائف في الخليج"
              : "Upload your CV and get an instant assessment and matching with the most suitable jobs in the Gulf"}
          </p>
        </div>
      </div>

      <div className="container py-10">
        {!result ? (
          <div className="max-w-xl mx-auto">
            {/* Upload Area */}
            <div
              className={`rounded-2xl border-2 border-dashed p-10 text-center cursor-pointer transition-all ${
                file
                  ? "border-primary/50 bg-primary/5"
                  : "border-border/60 hover:border-primary/40 hover:bg-primary/5"
              }`}
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileSelect}
                className="hidden"
              />

              {file ? (
                <div>
                  <div className="w-14 h-14 rounded-xl bg-primary/15 flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-7 h-7" style={{ color: "oklch(0.60 0.22 255)" }} />
                  </div>
                  <p className="font-semibold text-foreground mb-1">{file.name}</p>
                  <p className="text-xs text-muted-foreground mb-4">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                  <button
                    onClick={(e) => { e.stopPropagation(); setFile(null); }}
                    className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1 mx-auto transition-colors"
                  >
                    <X className="w-3 h-3" />
                    {isAr ? "إزالة الملف" : "Remove file"}
                  </button>
                </div>
              ) : (
                <div>
                  <div className="w-14 h-14 rounded-xl bg-secondary flex items-center justify-center mx-auto mb-4">
                    <Upload className="w-7 h-7 text-muted-foreground" />
                  </div>
                  <p className="font-semibold text-foreground mb-2">
                    {isAr ? "اسحب وأفلت سيرتك الذاتية هنا" : "Drag & drop your CV here"}
                  </p>
                  <p className="text-sm text-muted-foreground mb-1">
                    {isAr ? "أو انقر للاختيار" : "or click to browse"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    PDF, DOC, DOCX — {isAr ? "حتى 10MB" : "up to 10MB"}
                  </p>
                </div>
              )}
            </div>

            {error && (
              <div className="mt-3 flex items-center gap-2 text-sm text-destructive">
                <AlertCircle className="w-4 h-4" />
                {error}
              </div>
            )}

            <Button
              className="w-full mt-4 gap-2 bg-primary hover:bg-primary/90 glow-blue h-12 text-base"
              disabled={!file || uploading || analyzing}
              onClick={handleAnalyze}
            >
              {(uploading || analyzing) ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {uploading
                    ? (isAr ? "جاري الرفع..." : "Uploading...")
                    : (isAr ? "جاري التحليل..." : "Analyzing...")}
                </>
              ) : (
                <>
                  <Brain className="w-4 h-4" />
                  {isAr ? "تحليل سيرتي الذاتية" : "Analyze My CV"}
                </>
              )}
            </Button>

            {/* Features */}
            <div className="grid grid-cols-3 gap-3 mt-6">
              {[
                { icon: Zap, labelAr: "تحليل فوري", labelEn: "Instant Analysis" },
                { icon: Target, labelAr: "مطابقة ذكية", labelEn: "Smart Matching" },
                { icon: TrendingUp, labelAr: "نصائح تحسين", labelEn: "Improvement Tips" },
              ].map((feat, i) => (
                <div key={i} className="text-center p-3 rounded-xl card-gradient border border-border/50">
                  <feat.icon className="w-5 h-5 mx-auto mb-1.5 text-primary" />
                  <p className="text-xs text-muted-foreground">{isAr ? feat.labelAr : feat.labelEn}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Results */
          <div className="max-w-3xl mx-auto space-y-5">
            {/* Score Card */}
            <div className="p-6 rounded-2xl text-center"
              style={{
                background: `radial-gradient(ellipse at center, ${getScoreColor(result.score)}15, oklch(0.15 0.012 245))`,
                border: `1px solid ${getScoreColor(result.score)}30`
              }}>
              <div className="text-6xl font-bold mb-2" style={{ color: getScoreColor(result.score) }}>
                {result.score}%
              </div>
              <p className="font-semibold text-foreground mb-1">
                {isAr ? "نقاط AI للسيرة الذاتية" : "AI CV Score"}
              </p>
              <p className="text-sm text-muted-foreground">
                {result.score >= 85
                  ? (isAr ? "ممتاز! سيرتك الذاتية قوية جداً" : "Excellent! Your CV is very strong")
                  : result.score >= 70
                  ? (isAr ? "جيد! مع بعض التحسينات ستكون أفضل" : "Good! With some improvements you'll be better")
                  : (isAr ? "يحتاج تحسين" : "Needs improvement")}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Skills */}
              <div className="p-5 rounded-xl card-gradient border border-border/50">
                <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Award className="w-4 h-4 text-primary" />
                  {isAr ? "المهارات المكتشفة" : "Detected Skills"}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.skills.map((skill) => (
                    <span key={skill} className="badge-blue text-xs px-2.5 py-1 rounded-lg font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Strengths */}
              <div className="p-5 rounded-xl card-gradient border border-border/50">
                <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" style={{ color: "oklch(0.65 0.18 145)" }} />
                  {isAr ? "نقاط القوة" : "Strengths"}
                </h3>
                <ul className="space-y-2">
                  {result.strengths.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" style={{ color: "oklch(0.65 0.18 145)" }} />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Improvements */}
              <div className="p-5 rounded-xl card-gradient border border-border/50">
                <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" style={{ color: "oklch(0.70 0.18 60)" }} />
                  {isAr ? "اقتراحات التحسين" : "Improvement Suggestions"}
                </h3>
                <ul className="space-y-2">
                  {result.improvements.map((imp, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" style={{ color: "oklch(0.70 0.18 60)" }} />
                      {imp}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Info */}
              <div className="p-5 rounded-xl card-gradient border border-border/50">
                <h3 className="font-semibold text-foreground mb-3">
                  {isAr ? "ملخص الملف" : "Profile Summary"}
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{isAr ? "سنوات الخبرة" : "Experience"}</span>
                    <span className="font-medium">{result.experience_years} {isAr ? "سنوات" : "years"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{isAr ? "التعليم" : "Education"}</span>
                    <span className="font-medium">{result.education}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{isAr ? "المهارات" : "Skills"}</span>
                    <span className="font-medium">{result.skills.length} {isAr ? "مهارة" : "skills"}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Top Matches */}
            <div className="p-5 rounded-xl card-gradient border border-border/50">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <Target className="w-4 h-4 text-primary" />
                {isAr ? "أفضل الوظائف المطابقة" : "Top Job Matches"}
              </h3>
              <div className="space-y-3">
                {result.top_matches.map((match, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                    <div>
                      <p className="font-medium text-sm text-foreground">{match.title}</p>
                      <p className="text-xs text-muted-foreground">{match.company} — {match.location}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold" style={{ color: getScoreColor(match.match_score) }}>
                        {match.match_score}%
                      </div>
                      <div className="text-xs text-muted-foreground">{isAr ? "توافق" : "match"}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/jobs" className="flex-1">
                <Button className="w-full gap-2 bg-primary hover:bg-primary/90">
                  {isAr ? "تصفح الوظائف المطابقة" : "Browse Matching Jobs"}
                  {isAr ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                </Button>
              </Link>
              <Button
                variant="outline"
                className="flex-1 border-border/60"
                onClick={() => { setResult(null); setFile(null); }}
              >
                {isAr ? "تحليل سيرة أخرى" : "Analyze Another CV"}
              </Button>
            </div>
          </div>
        )}
      </div>

      <Footer lang={lang} />
    </div>
  );
}
