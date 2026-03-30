import { useState, useEffect } from "react";
import { Link, useSearch } from "wouter";
import {
  Search, MapPin, Briefcase, Filter, ChevronDown, X,
  Clock, DollarSign, Building2, Star, ArrowLeft, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  salary?: string;
  posted_at?: string;
  ai_score?: number;
  description?: string;
  category?: string;
  country?: string;
}

const JOB_TYPES = [
  { ar: "الكل", en: "All", value: "" },
  { ar: "دوام كامل", en: "Full Time", value: "full-time" },
  { ar: "دوام جزئي", en: "Part Time", value: "part-time" },
  { ar: "عن بُعد", en: "Remote", value: "remote" },
  { ar: "عقد", en: "Contract", value: "contract" },
];

const COUNTRIES = [
  { ar: "الكل", en: "All", value: "" },
  { ar: "السعودية", en: "Saudi Arabia", value: "sa", flag: "🇸🇦" },
  { ar: "الإمارات", en: "UAE", value: "ae", flag: "🇦🇪" },
  { ar: "الكويت", en: "Kuwait", value: "kw", flag: "🇰🇼" },
  { ar: "قطر", en: "Qatar", value: "qa", flag: "🇶🇦" },
  { ar: "البحرين", en: "Bahrain", value: "bh", flag: "🇧🇭" },
  { ar: "عُمان", en: "Oman", value: "om", flag: "🇴🇲" },
];

const CATEGORIES = [
  { ar: "الكل", en: "All", value: "" },
  { ar: "تقنية المعلومات", en: "IT & Tech", value: "tech" },
  { ar: "التسويق", en: "Marketing", value: "marketing" },
  { ar: "المالية", en: "Finance", value: "finance" },
  { ar: "الهندسة", en: "Engineering", value: "engineering" },
  { ar: "الصحة", en: "Healthcare", value: "healthcare" },
  { ar: "التعليم", en: "Education", value: "education" },
];

const MOCK_JOBS: Job[] = [
  { id: "1", title: "مطور واجهات أمامية Senior", company: "أرامكو السعودية", location: "الرياض، السعودية", type: "دوام كامل", salary: "15,000 - 25,000 ر.س", ai_score: 92, category: "tech", country: "sa", posted_at: "منذ يومين" },
  { id: "2", title: "مدير مشاريع PMP", company: "مجموعة الفطيم", location: "دبي، الإمارات", type: "دوام كامل", salary: "18,000 - 30,000 ر.س", ai_score: 87, category: "engineering", country: "ae", posted_at: "منذ 3 أيام" },
  { id: "3", title: "محلل بيانات Data Analyst", company: "بنك الكويت الوطني", location: "الكويت", type: "دوام كامل", salary: "1,200 - 1,800 د.ك", ai_score: 89, category: "finance", country: "kw", posted_at: "منذ يوم" },
  { id: "4", title: "مهندس DevOps", company: "STC", location: "الرياض، السعودية", type: "دوام كامل", salary: "20,000 - 35,000 ر.س", ai_score: 94, category: "tech", country: "sa", posted_at: "منذ 5 أيام" },
  { id: "5", title: "مصمم UX/UI", company: "Careem", location: "دبي، الإمارات", type: "عن بُعد", salary: "12,000 - 20,000 ر.س", ai_score: 85, category: "tech", country: "ae", posted_at: "منذ أسبوع" },
  { id: "6", title: "مدير تسويق رقمي", company: "Noon", location: "دبي، الإمارات", type: "دوام كامل", salary: "15,000 - 22,000 ر.س", ai_score: 88, category: "marketing", country: "ae", posted_at: "منذ يومين" },
  { id: "7", title: "محاسب قانوني CPA", company: "KPMG", location: "الرياض، السعودية", type: "دوام كامل", salary: "12,000 - 18,000 ر.س", ai_score: 82, category: "finance", country: "sa", posted_at: "منذ 4 أيام" },
  { id: "8", title: "مهندس شبكات", company: "Ooredoo", location: "الدوحة، قطر", type: "دوام كامل", salary: "12,000 - 18,000 ر.ق", ai_score: 86, category: "tech", country: "qa", posted_at: "منذ 3 أيام" },
  { id: "9", title: "طبيب عام", company: "مستشفى الملك فيصل", location: "الرياض، السعودية", type: "دوام كامل", salary: "25,000 - 40,000 ر.س", ai_score: 91, category: "healthcare", country: "sa", posted_at: "منذ يوم" },
  { id: "10", title: "مدرّس رياضيات", company: "مدارس الرواد", location: "جدة، السعودية", type: "دوام كامل", salary: "8,000 - 12,000 ر.س", ai_score: 79, category: "education", country: "sa", posted_at: "منذ أسبوع" },
  { id: "11", title: "Backend Developer Node.js", company: "Talabat", location: "الكويت", type: "عن بُعد", salary: "1,500 - 2,500 د.ك", ai_score: 93, category: "tech", country: "kw", posted_at: "منذ يومين" },
  { id: "12", title: "مدير موارد بشرية", company: "SABIC", location: "الرياض، السعودية", type: "دوام كامل", salary: "18,000 - 28,000 ر.س", ai_score: 84, category: "engineering", country: "sa", posted_at: "منذ 6 أيام" },
];

export default function Jobs() {
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [jobs, setJobs] = useState<Job[]>(MOCK_JOBS);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const isAr = lang === "ar";

  // Fetch from API
  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      try {
        const res = await fetch("https://api.wazafni.net/api/jobs?limit=50");
        if (res.ok) {
          const data = await res.json();
          const apiJobs = Array.isArray(data) ? data : data.jobs || [];
          if (apiJobs.length > 0) setJobs(apiJobs);
        }
      } catch {
        // Use mock data
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  // Filter jobs
  const filteredJobs = jobs.filter((job) => {
    const matchesSearch = !searchQuery ||
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = !selectedType || job.type === selectedType;
    const matchesCountry = !selectedCountry || job.country === selectedCountry;
    const matchesCategory = !selectedCategory || job.category === selectedCategory;
    return matchesSearch && matchesType && matchesCountry && matchesCategory;
  });

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedType("");
    setSelectedCountry("");
    setSelectedCategory("");
  };

  const hasFilters = searchQuery || selectedType || selectedCountry || selectedCategory;

  return (
    <div className="min-h-screen" dir={isAr ? "rtl" : "ltr"}>
      <Navbar lang={lang} onLangToggle={() => setLang(isAr ? "en" : "ar")} />

      {/* Header */}
      <div className="border-b border-border/50 bg-card/30 py-8">
        <div className="container">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">
            {isAr ? "تصفح الوظائف" : "Browse Jobs"}
          </h1>
          <p className="text-muted-foreground text-sm">
            {isAr
              ? `${filteredJobs.length.toLocaleString()} وظيفة متاحة في الخليج`
              : `${filteredJobs.length.toLocaleString()} jobs available in the Gulf`}
          </p>
        </div>
      </div>

      <div className="container py-6">
        {/* Search Bar */}
        <div className="glass rounded-xl p-3 mb-4">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex-1 flex items-center gap-2 px-4 py-2.5 rounded-lg bg-secondary/50">
              <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isAr ? "ابحث عن وظيفة أو شركة..." : "Search job or company..."}
                className="bg-transparent text-sm outline-none w-full text-foreground placeholder:text-muted-foreground"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="text-muted-foreground hover:text-foreground">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className={`gap-1.5 border-border/60 ${showFilters ? "bg-primary/10 border-primary/40 text-primary" : ""}`}
            >
              <Filter className="w-4 h-4" />
              {isAr ? "فلترة" : "Filter"}
              {hasFilters && (
                <span className="w-4 h-4 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                  !
                </span>
              )}
            </Button>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="mt-3 pt-3 border-t border-border/50 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Job Type */}
              <div>
                <label className="text-xs text-muted-foreground mb-1.5 block">
                  {isAr ? "نوع الدوام" : "Job Type"}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {JOB_TYPES.map((type) => (
                    <button
                      key={type.value}
                      onClick={() => setSelectedType(type.value)}
                      className={`px-2.5 py-1 rounded-lg text-xs transition-all ${
                        selectedType === type.value
                          ? "bg-primary/15 text-primary border border-primary/40"
                          : "bg-secondary text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {isAr ? type.ar : type.en}
                    </button>
                  ))}
                </div>
              </div>

              {/* Country */}
              <div>
                <label className="text-xs text-muted-foreground mb-1.5 block">
                  {isAr ? "الدولة" : "Country"}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {COUNTRIES.map((c) => (
                    <button
                      key={c.value}
                      onClick={() => setSelectedCountry(c.value)}
                      className={`px-2.5 py-1 rounded-lg text-xs transition-all ${
                        selectedCountry === c.value
                          ? "bg-primary/15 text-primary border border-primary/40"
                          : "bg-secondary text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {c.flag ? `${c.flag} ` : ""}{isAr ? c.ar : c.en}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="text-xs text-muted-foreground mb-1.5 block">
                  {isAr ? "التخصص" : "Category"}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.value}
                      onClick={() => setSelectedCategory(cat.value)}
                      className={`px-2.5 py-1 rounded-lg text-xs transition-all ${
                        selectedCategory === cat.value
                          ? "bg-primary/15 text-primary border border-primary/40"
                          : "bg-secondary text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {isAr ? cat.ar : cat.en}
                    </button>
                  ))}
                </div>
              </div>

              {hasFilters && (
                <div className="sm:col-span-3 flex justify-end">
                  <button
                    onClick={clearFilters}
                    className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1 transition-colors"
                  >
                    <X className="w-3 h-3" />
                    {isAr ? "مسح الفلاتر" : "Clear Filters"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Results */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-4xl mb-4">🔍</div>
            <h3 className="font-semibold text-lg mb-2">
              {isAr ? "لا توجد نتائج" : "No results found"}
            </h3>
            <p className="text-muted-foreground text-sm mb-4">
              {isAr ? "جرّب تعديل معايير البحث" : "Try adjusting your search criteria"}
            </p>
            <Button variant="outline" onClick={clearFilters} size="sm">
              {isAr ? "مسح الفلاتر" : "Clear Filters"}
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredJobs.map((job, i) => (
              <Link key={job.id} href={`/jobs/${job.id}`}>
                <div className="group p-5 rounded-xl card-gradient border border-border/50 hover:border-primary/40 transition-all cursor-pointer">
                  <div className="flex items-start gap-4">
                    {/* Company Logo Placeholder */}
                    <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center text-xl flex-shrink-0">
                      🏢
                    </div>

                    {/* Job Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 mb-1">
                        <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                          {job.title}
                        </h3>
                        {job.ai_score && (
                          <span className="badge-blue text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0">
                            AI {job.ai_score}%
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{job.company}</p>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {job.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Briefcase className="w-3 h-3" />
                          {job.type}
                        </span>
                        {job.salary && (
                          <span className="flex items-center gap-1" style={{ color: "oklch(0.65 0.18 145)" }}>
                            <DollarSign className="w-3 h-3" />
                            {job.salary}
                          </span>
                        )}
                        {job.posted_at && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {job.posted_at}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Apply Button */}
                    <div className="hidden sm:block flex-shrink-0">
                      <Button size="sm" className="bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground border border-primary/30 transition-all">
                        {isAr ? "تقديم" : "Apply"}
                      </Button>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <Footer lang={lang} />
    </div>
  );
}
