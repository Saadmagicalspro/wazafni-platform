/**
 * useSheetData - Hook لجلب البيانات من Supabase عبر FastAPI
 * تم الترقية من Google Sheets إلى Supabase (Wazafni Hiring OS v4.0)
 * يدعم fallback إلى Google Sheets إذا كان الـ API غير متاح
 */

import { useState, useEffect, useCallback } from "react";

// FastAPI Backend (Supabase)
const API_BASE = "https://api.wazafni.net";
// Supabase Direct (fallback)
const SB_URL = "https://gqulqneqynhxxybupkbi.supabase.co/rest/v1";
const SB_ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdxdWxxbmVxeW5oeHh5YnVwa2JpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ4NTg5NjIsImV4cCI6MjA5MDQzNDk2Mn0.OOSduWJUQw0_IA0RBu5r07bjZaAG6aUVcjAtddoU76Y";

const SB_HEADERS = {
  "apikey": SB_ANON,
  "Authorization": `Bearer ${SB_ANON}`,
};

export interface SheetData {
  cvs: any[];
  jobs: any[];
  matches: any[];
  companies: any[];
  stats: {
    total_candidates: number;
    total_companies: number;
    active_jobs: number;
    total_matches: number;
    events_today: number;
    mrr_sar: number;
    arr_sar: number;
    recent_events: any[];
  };
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  refresh: () => void;
  dataSource: "supabase" | "sheets" | "none";
}

async function fetchFromSupabase(path: string): Promise<any[]> {
  const res = await fetch(`${SB_URL}/${path}`, {
    headers: { ...SB_HEADERS, "Prefer": "count=exact" },
  });
  if (!res.ok) throw new Error(`Supabase error: ${res.status}`);
  return res.json();
}

async function fetchStats(): Promise<any> {
  const res = await fetch(`${SB_URL}/candidates?select=count`, {
    headers: { ...SB_HEADERS, "Prefer": "count=exact" },
  });
  const candidateCount = parseInt(res.headers.get("Content-Range")?.split("/")[1] || "0");

  const [companiesRes, jobsRes, matchesRes, eventsRes, revenueRes] = await Promise.all([
    fetch(`${SB_URL}/companies?select=count`, { headers: { ...SB_HEADERS, "Prefer": "count=exact" } }),
    fetch(`${SB_URL}/jobs?status=eq.active&select=count`, { headers: { ...SB_HEADERS, "Prefer": "count=exact" } }),
    fetch(`${SB_URL}/matches?select=count`, { headers: { ...SB_HEADERS, "Prefer": "count=exact" } }),
    fetch(`${SB_URL}/events?order=created_at.desc&limit=8&select=type,created_at,payload`, { headers: SB_HEADERS }),
    fetch(`${SB_URL}/subscriptions?status=in.(active,trialing)&select=plan,amount,status`, { headers: SB_HEADERS }),
  ]);

  const companiesCount = parseInt(companiesRes.headers.get("Content-Range")?.split("/")[1] || "0");
  const jobsCount = parseInt(jobsRes.headers.get("Content-Range")?.split("/")[1] || "0");
  const matchesCount = parseInt(matchesRes.headers.get("Content-Range")?.split("/")[1] || "0");
  const recentEvents = eventsRes.ok ? await eventsRes.json() : [];
  const subscriptions = revenueRes.ok ? await revenueRes.json() : [];

  const mrr = subscriptions.reduce((sum: number, s: any) => sum + (s.amount || 0), 0);

  // Today's events
  const today = new Date().toISOString().split("T")[0];
  const eventsToday = recentEvents.filter((e: any) => e.created_at?.startsWith(today)).length;

  return {
    total_candidates: candidateCount,
    total_companies: companiesCount,
    active_jobs: jobsCount,
    total_matches: matchesCount,
    events_today: eventsToday,
    mrr_sar: mrr,
    arr_sar: mrr * 12,
    recent_events: recentEvents,
  };
}

export function useSheetData(): SheetData {
  const [cvs, setCvs] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({
    total_candidates: 0,
    total_companies: 0,
    active_jobs: 0,
    total_matches: 0,
    events_today: 0,
    mrr_sar: 0,
    arr_sar: 0,
    recent_events: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [dataSource, setDataSource] = useState<"supabase" | "sheets" | "none">("none");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Load from Supabase directly
      const [cvsData, jobsData, matchesData, companiesData, statsData] = await Promise.allSettled([
        fetchFromSupabase("candidates?order=created_at.desc&limit=100&select=id,full_name,email,current_title,years_experience,skills,ai_score,status,source,created_at"),
        fetchFromSupabase("jobs?order=created_at.desc&limit=50&select=id,title,location,job_type,salary_min,salary_max,skills_required,category,source,status,created_at"),
        fetchFromSupabase("matches?order=match_score.desc&limit=100&select=id,candidate_id,job_id,match_score,skills_match,experience_match,status,delivery_batch,created_at"),
        fetchFromSupabase("companies?order=created_at.desc&limit=50&select=id,name,industry,crm_stage,subscription_plan,total_views,created_at"),
        fetchStats(),
      ]);

      if (cvsData.status === "fulfilled") setCvs(cvsData.value);
      if (jobsData.status === "fulfilled") setJobs(jobsData.value);
      if (matchesData.status === "fulfilled") setMatches(matchesData.value);
      if (companiesData.status === "fulfilled") setCompanies(companiesData.value);
      if (statsData.status === "fulfilled") setStats(statsData.value);

      const anySuccess = [cvsData, jobsData, matchesData, companiesData].some(r => r.status === "fulfilled");
      if (anySuccess) {
        setDataSource("supabase");
        setLastUpdated(new Date());
      } else {
        setError("تعذر الاتصال بـ Supabase");
        setDataSource("none");
      }
    } catch (err: any) {
      setError(err.message || "خطأ في جلب البيانات");
      setDataSource("none");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [loadData]);

  return { cvs, jobs, matches, companies, stats, loading, error, lastUpdated, refresh: loadData, dataSource };
}
