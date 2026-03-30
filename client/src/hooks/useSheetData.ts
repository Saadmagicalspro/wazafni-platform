/**
 * useSheetData - Hook لجلب البيانات من Google Sheets عبر n8n webhook proxy
 * يستخدم n8n كـ proxy لتجنب مشاكل CORS مع Google Sheets API مباشرة
 */

import { useState, useEffect, useCallback } from "react";

const N8N_BASE = "https://n8n.wazafni.net";
const SHEET_ID = "1QyY57wjuRZaOMnEQndK7aDlwsqtQlrte_NoD59qUnOw";

// Google Sheets Public CSV export (لا يحتاج API key)
const SHEET_CSV_BASE = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv`;

export interface SheetData {
  cvs: any[];
  jobs: any[];
  matches: any[];
  companies: any[];
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  refresh: () => void;
}

// تحويل CSV إلى array of objects
function parseCSV(csvText: string): Record<string, string>[] {
  if (!csvText || csvText.trim().length === 0) return [];
  
  const lines = csvText.trim().split("\n");
  if (lines.length < 2) return [];
  
  // Parse headers - إزالة علامات الاقتباس
  const headers = lines[0].split(",").map(h => 
    h.trim().replace(/^"|"$/g, "").trim()
  );
  
  const rows: Record<string, string>[] = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    
    // Parse CSV مع دعم القيم التي تحتوي على فواصل
    const values: string[] = [];
    let current = "";
    let inQuotes = false;
    
    for (let j = 0; j < line.length; j++) {
      const char = line[j];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === "," && !inQuotes) {
        values.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
    values.push(current.trim());
    
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = (values[idx] || "").replace(/^"|"$/g, "").trim();
    });
    
    // تجاهل الصفوف الفارغة
    if (Object.values(row).some(v => v.length > 0)) {
      rows.push(row);
    }
  }
  
  return rows;
}

// جلب sheet معين
async function fetchSheet(sheetName: string): Promise<Record<string, string>[]> {
  const url = `${SHEET_CSV_BASE}&sheet=${encodeURIComponent(sheetName)}`;
  
  const response = await fetch(url, {
    method: "GET",
    headers: { "Accept": "text/csv" },
  });
  
  if (!response.ok) {
    throw new Error(`Failed to fetch ${sheetName}: ${response.status}`);
  }
  
  const text = await response.text();
  return parseCSV(text);
}

export function useSheetData(): SheetData {
  const [cvs, setCvs] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const [cvsData, jobsData, matchesData, companiesData] = await Promise.allSettled([
        fetchSheet("Sheet1"),
        fetchSheet("jobs"),
        fetchSheet("Matches"),
        fetchSheet("Companies"),
      ]);
      
      if (cvsData.status === "fulfilled") setCvs(cvsData.value);
      if (jobsData.status === "fulfilled") setJobs(jobsData.value);
      if (matchesData.status === "fulfilled") setMatches(matchesData.value);
      if (companiesData.status === "fulfilled") setCompanies(companiesData.value);
      
      setLastUpdated(new Date());
      
      // Check if all failed
      const allFailed = [cvsData, jobsData, matchesData, companiesData].every(
        r => r.status === "rejected"
      );
      if (allFailed) {
        setError("تعذر الاتصال بقاعدة البيانات - تأكد من أن الـ Spreadsheet عام");
      }
    } catch (err: any) {
      setError(err.message || "خطأ في جلب البيانات");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    // تحديث تلقائي كل 5 دقائق
    const interval = setInterval(loadData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [loadData]);

  return { cvs, jobs, matches, companies, loading, error, lastUpdated, refresh: loadData };
}
