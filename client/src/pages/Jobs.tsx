import { useState, useEffect } from "react";
import { Link } from "wouter";
import {
  Search, MapPin, Briefcase, Clock, Filter, X,
  ArrowUpRight, BookmarkPlus, CheckCircle, Sparkles,
  SlidersHorizontal, Building2
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { trpc } from "@/lib/trpc";

const JOB_TYPES = ["الكل", "دوام كامل", "دوام جزئي", "عن بُعد", "عقد", "تدريب"];
const LOCATIONS = ["كل المناطق", "الرياض", "جدة", "الدمام", "دبي", "أبوظبي", "الكويت", "البحرين", "عمان", "قطر"];
const SECTORS = ["كل القطاعات", "تقنية المعلومات", "المالية", "الصحة", "التعليم", "التسويق", "الهندسة", "المبيعات"];

function JobCard({ job, index }: { job: any; index: number }) {
  const [saved, setSaved] = useState(false);
  return (
    <div
      className="rounded-2xl p-5 transition-all"
      style={{ background: "var(--color-card)", border: "1px solid var(--color-border)", cursor: "pointer" }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = "var(--color-sage-300)"; (e.currentTarget as HTMLElement).style.boxShadow = "var(--shadow-md)"; }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "var(--color-border)"; (e.currentTarget as HTMLElement).style.boxShadow = "none"; }}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center text-base font-bold flex-shrink-0"
            style={{ background: "var(--color-cream-200)", color: "var(--color-ink-600)" }}>
            {(job.company_name || job.company || "?")[0]}
          </div>
          <div>
            <h3 className="font-semibold text-sm leading-snug mb-0.5" style={{ color: "var(--color-ink-800)" }}>
              {job.title_ar || job.title || "وظيفة"}
            </h3>
            <p className="text-xs" style={{ color: "var(--color-ink-500)" }}>
              {job.company_name || job.company || "شركة"}
            </p>
          </div>
        </div>
        <button onClick={() => setSaved(!saved)}
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-all flex-shrink-0"
          style={{ background: saved ? "var(--color-sage-100)" : "var(--color-cream-100)", color: saved ? "var(--color-sage-600)" : "var(--color-ink-400)" }}>
          {saved ? <CheckCircle className="w-4 h-4" /> : <BookmarkPlus className="w-4 h-4" />}
        </button>
      </div>
      <div className="flex flex-wrap gap-1.5 mb-3">
        {(job.location || job.city) && (
          <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full"
            style={{ background: "var(--color-cream-100)", color: "var(--color-ink-500)", border: "1px solid var(--color-border)" }}>
            <MapPin className="w-3 h-3" />{job.location || job.city}
          </span>
        )}
        {(job.type || job.job_type) && (
          <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full"
            style={{ background: "var(--color-cream-100)", color: "var(--color-ink-500)", border: "1px solid var(--color-border)" }}>
            <Briefcase className="w-3 h-3" />{job.type || job.job_type}
          </span>
        )}
        {job.ai_match_score && (
          <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium"
            style={{ background: "var(--color-sage-100)", color: "var(--color-sage-700)", border: "1px solid var(--color-sage-200)" }}>
            <Sparkles className="w-3 h-3" />{job.ai_match_score}% مطابقة
          </span>
        )}
      </div>
      {(job.description_ar || job.description) && (
        <p className="text-xs leading-relaxed mb-3 line-clamp-2" style={{ color: "var(--color-ink-500)" }}>
          {job.description_ar || job.description}
        </p>
      )}
      <div className="flex items-center justify-between pt-3" style={{ borderTop: "1px solid var(--color-border)" }}>
        <span className="flex items-center gap-1 text-xs" style={{ color: "var(--color-ink-400)" }}>
          <Clock className="w-3 h-3" />
          {job.created_at ? new Date(job.created_at).toLocaleDateString("ar-SA", { month: "short", day: "numeric" }) : "حديثاً"}
        </span>
        <Link href={`/jobs/${job.id}`}>
          <button className="flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-lg"
            style={{ background: "var(--color-sage-600)", color: "white" }}>
            تقدّم <ArrowUpRight className="w-3 h-3" />
          </button>
        </Link>
      </div>
    </div>
  );
}

export default function Jobs() {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("كل المناطق");
  const [jobType, setJobType] = useState("الكل");
  const [sector, setSector] = useState("كل القطاعات");
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(0);
  const [apiJobs, setApiJobs] = useState<any[]>([]);
  const [apiLoading, setApiLoading] = useState(false);

  // Try Supabase via tRPC
  const { data: trpcData, isLoading: trpcLoading } = trpc.jobs.listFromSupabase.useQuery({
    search: search || undefined,
    location: location !== "كل المناطق" ? location : undefined,
    limit: 12,
    offset: page * 12,
  });

  // Fallback: fetch from wazafni.net API directly
  useEffect(() => {
    if (!trpcData) {
      setApiLoading(true);
      fetch("https://api.wazafni.net/api/jobs?limit=50")
        .then(r => r.json())
        .then(d => setApiJobs(Array.isArray(d) ? d : d.jobs || []))
        .catch(() => {})
        .finally(() => setApiLoading(false));
    }
  }, [trpcData]);

  const trpcAny = trpcData as any;
  const jobs: any[] = trpcAny?.jobs || (Array.isArray(trpcData) ? trpcData : null) || apiJobs;
  const total = trpcAny?.total || jobs.length;
  const isLoading = trpcLoading || apiLoading;
  const hasActiveFilters = location !== "كل المناطق" || jobType !== "الكل" || sector !== "كل القطاعات" || search;

  const clearFilters = () => { setLocation("كل المناطق"); setJobType("الكل"); setSector("كل القطاعات"); setSearch(""); setPage(0); };

  return (
    <div dir="rtl" style={{ background: "var(--color-background)", minHeight: "100vh" }}>
      <Navbar />

      {/* Header */}
      <div style={{ background: "var(--color-cream-50)", borderBottom: "1px solid var(--color-border)" }}>
        <div className="container py-10">
          <h1 className="text-2xl font-bold mb-1" style={{ color: "var(--color-ink-800)" }}>تصفح الوظائف</h1>
          <p className="text-sm mb-6" style={{ color: "var(--color-ink-500)" }}>
            {total > 0 ? `${total} وظيفة متاحة` : "ابحث عن وظيفتك المثالية في الخليج"}
          </p>
          <div className="flex gap-3 flex-wrap">
            <div className="flex-1 min-w-60 relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--color-ink-400)" }} />
              <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(0); }}
                placeholder="ابحث عن وظيفة أو شركة..."
                className="w-full pr-10 pl-4 py-3 rounded-xl text-sm outline-none"
                style={{ background: "var(--color-card)", border: "1px solid var(--color-border)", color: "var(--color-ink-800)" }} />
            </div>
            <select value={location} onChange={e => { setLocation(e.target.value); setPage(0); }}
              className="px-4 py-3 rounded-xl text-sm outline-none"
              style={{ background: "var(--color-card)", border: "1px solid var(--color-border)", color: "var(--color-ink-700)" }}>
              {LOCATIONS.map(l => <option key={l}>{l}</option>)}
            </select>
            <button onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all"
              style={{ background: showFilters ? "var(--color-sage-600)" : "var(--color-card)", color: showFilters ? "white" : "var(--color-ink-700)", border: `1px solid ${showFilters ? "var(--color-sage-600)" : "var(--color-border)"}` }}>
              <SlidersHorizontal className="w-4 h-4" />فلاتر
              {hasActiveFilters && <span className="w-2 h-2 rounded-full" style={{ background: showFilters ? "white" : "var(--color-sage-500)" }} />}
            </button>
          </div>
          {showFilters && (
            <div className="mt-4 p-4 rounded-xl flex flex-wrap gap-4 items-end" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)" }}>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--color-ink-600)" }}>نوع الوظيفة</label>
                <div className="flex flex-wrap gap-1.5">
                  {JOB_TYPES.map(t => (
                    <button key={t} onClick={() => setJobType(t)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                      style={{ background: jobType === t ? "var(--color-sage-600)" : "var(--color-cream-100)", color: jobType === t ? "white" : "var(--color-ink-600)", border: `1px solid ${jobType === t ? "var(--color-sage-600)" : "var(--color-border)"}` }}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--color-ink-600)" }}>القطاع</label>
                <select value={sector} onChange={e => setSector(e.target.value)}
                  className="px-3 py-2 rounded-lg text-sm outline-none"
                  style={{ background: "var(--color-cream-50)", border: "1px solid var(--color-border)", color: "var(--color-ink-700)" }}>
                  {SECTORS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              {hasActiveFilters && (
                <button onClick={clearFilters} className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg"
                  style={{ background: "var(--color-cream-200)", color: "var(--color-ink-600)" }}>
                  <X className="w-3 h-3" />مسح الكل
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Grid */}
      <div className="container py-8">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl animate-pulse" style={{ background: "var(--color-card)", border: "1px solid var(--color-border)", height: "180px" }} />
            ))}
          </div>
        ) : jobs.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {jobs.map((job: any, i: number) => <JobCard key={job.id || i} job={job} index={i} />)}
            </div>
            <div className="flex items-center justify-center gap-3 mt-8">
              <button onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0}
                className="px-4 py-2 rounded-xl text-sm font-medium"
                style={{ background: page === 0 ? "var(--color-cream-200)" : "var(--color-card)", color: page === 0 ? "var(--color-ink-400)" : "var(--color-ink-700)", border: "1px solid var(--color-border)" }}>
                السابق
              </button>
              <span className="text-sm" style={{ color: "var(--color-ink-500)" }}>صفحة {page + 1}</span>
              <button onClick={() => setPage(page + 1)} disabled={jobs.length < 12}
                className="px-4 py-2 rounded-xl text-sm font-medium"
                style={{ background: jobs.length < 12 ? "var(--color-cream-200)" : "var(--color-sage-600)", color: jobs.length < 12 ? "var(--color-ink-400)" : "white", border: "none" }}>
                التالي
              </button>
            </div>
          </>
        ) : (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: "var(--color-cream-200)" }}>
              <Briefcase className="w-8 h-8" style={{ color: "var(--color-ink-400)" }} />
            </div>
            <h3 className="font-semibold mb-2" style={{ color: "var(--color-ink-700)" }}>لا توجد وظائف مطابقة</h3>
            <p className="text-sm mb-4" style={{ color: "var(--color-ink-400)" }}>جرّب تغيير معايير البحث</p>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="text-sm px-4 py-2 rounded-xl" style={{ background: "var(--color-sage-600)", color: "white" }}>
                مسح الفلاتر
              </button>
            )}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
