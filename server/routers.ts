import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import {
  getPlatformStats, getActiveJobs, getJobById, incrementJobViews,
  getApplicationsByCandidate, getApplicationsByCompany, createApplication,
  updateApplicationStage, getCandidateByUserId, getCompanyByUserId,
  upsertCandidateProfile, getLatestCvAnalysis
} from "./db";
import {
  getSupabaseJobs, getSupabaseJobById, getSupabaseCompanies,
  getSupabaseStats, getSupabaseCandidates, getMatchesForCandidate,
  supabaseSignUp, supabaseSignIn, supabaseResetPassword, supabaseGetUser
} from "./supabase";
import { invokeLLM } from "./_core/llm";

export const appRouter = router({
  system: systemRouter,

  // ─── Auth ──────────────────────────────────────────────────────────────────
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),

    // Supabase Auth
    signUp: publicProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string().min(8),
        fullName: z.string().min(2),
        role: z.enum(["candidate", "company"]),
        companyName: z.string().optional(),
        origin: z.string().url().optional(),
      }))
      .mutation(async ({ input }) => {
        const session = await supabaseSignUp(
          input.email,
          input.password,
          { full_name: input.fullName, role: input.role, company_name: input.companyName },
          input.origin
        );
        return {
          accessToken: session.access_token,
          refreshToken: session.refresh_token,
          expiresIn: session.expires_in,
          user: {
            id: session.user.id,
            email: session.user.email,
            role: (session.user.user_metadata?.role as string) || input.role,
            fullName: (session.user.user_metadata?.full_name as string) || input.fullName,
          },
        };
      }),

    signIn: publicProcedure
      .input(z.object({
        email: z.string().email(),
        password: z.string().min(1),
      }))
      .mutation(async ({ input }) => {
        const session = await supabaseSignIn(input.email, input.password);
        return {
          accessToken: session.access_token,
          refreshToken: session.refresh_token,
          expiresIn: session.expires_in,
          user: {
            id: session.user.id,
            email: session.user.email,
            role: (session.user.user_metadata?.role as string) || "candidate",
            fullName: (session.user.user_metadata?.full_name as string) || "",
          },
        };
      }),

    resetPassword: publicProcedure
      .input(z.object({ email: z.string().email() }))
      .mutation(async ({ input }) => {
        await supabaseResetPassword(input.email);
        return { success: true };
      }),

    getSupabaseUser: publicProcedure
      .input(z.object({ accessToken: z.string() }))
      .query(async ({ input }) => {
        return supabaseGetUser(input.accessToken);
      }),
  }),

  // ─── Platform Stats (merged: local DB + Supabase) ─────────────────────────
  platform: router({
    stats: publicProcedure.query(async () => {
      const [localStats, supabaseStats] = await Promise.allSettled([
        getPlatformStats(),
        getSupabaseStats(),
      ]);
      const local = localStats.status === "fulfilled" ? localStats.value : null;
      const supa = supabaseStats.status === "fulfilled" ? supabaseStats.value : null;
      return {
        totalJobs: Math.max((local as any)?.totalJobs || (local as any)?.total_jobs || 0, supa?.total_jobs || 0),
        totalCompanies: Math.max((local as any)?.totalCompanies || (local as any)?.total_companies || 0, supa?.total_companies || 0),
        totalCandidates: Math.max((local as any)?.totalCandidates || (local as any)?.total_candidates || 0, supa?.total_candidates || 0),
        totalApplications: Math.max((local as any)?.totalApplications || (local as any)?.total_applications || 0, supa?.total_applications || 0),
      };
    }),
  }),

  // ─── Jobs (local DB) ──────────────────────────────────────────────────────
  jobs: router({
    list: publicProcedure
      .input(z.object({
        search: z.string().optional(),
        location: z.string().optional(),
        type: z.string().optional(),
        limit: z.number().min(1).max(50).default(20),
        offset: z.number().min(0).default(0),
      }).optional())
      .query(async ({ input }) => {
        return getActiveJobs(input);
      }),

    // ─── Supabase Jobs (real data from wazafni.net) ────────────────────────
    listFromSupabase: publicProcedure
      .input(z.object({
        search: z.string().optional(),
        location: z.string().optional(),
        type: z.string().optional(),
        limit: z.number().min(1).max(50).default(20),
        offset: z.number().min(0).default(0),
      }).optional())
      .query(async ({ input }) => {
        return getSupabaseJobs(input);
      }),

    getByIdSupabase: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input }) => {
        return getSupabaseJobById(input.id);
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const job = await getJobById(input.id);
        if (job) await incrementJobViews(input.id);
        return job;
      }),
  }),

  // ─── Companies (from Supabase) ─────────────────────────────────────────────
  companies: router({
    list: publicProcedure
      .input(z.object({
        limit: z.number().min(1).max(50).default(20),
        offset: z.number().min(0).default(0),
      }).optional())
      .query(async ({ input }) => {
        return getSupabaseCompanies(input);
      }),
  }),

  // ─── Applications ──────────────────────────────────────────────────────────
  applications: router({
    myApplications: protectedProcedure.query(async ({ ctx }) => {
      const candidate = await getCandidateByUserId(ctx.user.id);
      if (!candidate) return [];
      return getApplicationsByCandidate(candidate.id);
    }),

    companyApplications: protectedProcedure.query(async ({ ctx }) => {
      const company = await getCompanyByUserId(ctx.user.id);
      if (!company) return [];
      return getApplicationsByCompany(company.id);
    }),

    submitApplication: protectedProcedure
      .input(z.object({
        jobId: z.number(),
        coverLetter: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const candidate = await getCandidateByUserId(ctx.user.id);
        if (!candidate) throw new Error("Candidate profile not found");
        const job = await getJobById(input.jobId);
        if (!job) throw new Error("Job not found");
        await createApplication({
          jobId: input.jobId,
          candidateId: candidate.id,
          companyId: job.companyId,
          coverLetter: input.coverLetter,
        });
        return { success: true };
      }),

    updateStage: protectedProcedure
      .input(z.object({
        applicationId: z.number(),
        stage: z.enum(["new", "screening", "interview", "offer", "hired", "rejected"]),
      }))
      .mutation(async ({ input }) => {
        await updateApplicationStage(input.applicationId, input.stage);
        return { success: true };
      }),
  }),

  // ─── Candidate ─────────────────────────────────────────────────────────────
  candidate: router({
    profile: protectedProcedure.query(async ({ ctx }) => {
      return getCandidateByUserId(ctx.user.id);
    }),

    updateProfile: protectedProcedure
      .input(z.object({
        fullName: z.string().optional(),
        titleAr: z.string().optional(),
        titleEn: z.string().optional(),
        location: z.string().optional(),
        phone: z.string().optional(),
        skills: z.array(z.string()).optional(),
        experienceYears: z.number().optional(),
        education: z.string().optional(),
        summary: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return upsertCandidateProfile(ctx.user.id, input);
      }),

    latestCvAnalysis: protectedProcedure.query(async ({ ctx }) => {
      const candidate = await getCandidateByUserId(ctx.user.id);
      if (!candidate) return null;
      return getLatestCvAnalysis(candidate.id);
    }),

    // AI Matches from Supabase
    aiMatches: protectedProcedure.query(async ({ ctx }) => {
      const candidate = await getCandidateByUserId(ctx.user.id);
      if (!candidate) return [];
      return getMatchesForCandidate(String(candidate.id));
    }),
  }),

  // ─── Company ───────────────────────────────────────────────────────────────
  company: router({
    profile: protectedProcedure.query(async ({ ctx }) => {
      return getCompanyByUserId(ctx.user.id);
    }),

    myJobs: protectedProcedure.query(async ({ ctx }) => {
      const company = await getCompanyByUserId(ctx.user.id);
      if (!company) return [];
      const { getJobsByCompany } = await import("./db");
      return getJobsByCompany(company.id);
    }),

    // Search candidates from Supabase
    searchCandidates: protectedProcedure
      .input(z.object({
        limit: z.number().min(1).max(50).default(20),
        offset: z.number().min(0).default(0),
      }).optional())
      .query(async ({ input }) => {
        return getSupabaseCandidates(input);
      }),
  }),

  // ─── AI CV Analysis ────────────────────────────────────────────────────────
  cv: router({
    analyze: protectedProcedure
      .input(z.object({
        cvText: z.string().min(50).max(10000),
        targetRole: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: "أنت خبير في تحليل السير الذاتية وتطوير المسار المهني. قم بتحليل السيرة الذاتية المقدمة وأعطِ تقريراً شاملاً باللغة العربية.",
            },
            {
              role: "user",
              content: `حلّل هذه السيرة الذاتية${input.targetRole ? ` لوظيفة: ${input.targetRole}` : ""}:\n\n${input.cvText}`,
            },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "cv_analysis",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  overall_score: { type: "number", description: "نقاط من 100" },
                  strengths: { type: "array", items: { type: "string" }, description: "نقاط القوة" },
                  weaknesses: { type: "array", items: { type: "string" }, description: "نقاط الضعف" },
                  missing_skills: { type: "array", items: { type: "string" }, description: "المهارات المفقودة" },
                  recommendations: { type: "array", items: { type: "string" }, description: "التوصيات" },
                  keywords: { type: "array", items: { type: "string" }, description: "الكلمات المفتاحية المهمة" },
                  ats_score: { type: "number", description: "نقاط توافق ATS من 100" },
                  summary: { type: "string", description: "ملخص التحليل" },
                },
                required: ["overall_score", "strengths", "weaknesses", "missing_skills", "recommendations", "keywords", "ats_score", "summary"],
                additionalProperties: false,
              },
            },
          },
        });

        const rawContent = response?.choices?.[0]?.message?.content;
        const content = typeof rawContent === "string" ? rawContent : JSON.stringify(rawContent);
        if (!content) throw new Error("فشل تحليل السيرة الذاتية");
        return JSON.parse(content);
      }),

    // AI CV Improvement suggestions
    improve: protectedProcedure
      .input(z.object({
        cvText: z.string().min(50).max(10000),
        targetRole: z.string(),
      }))
      .mutation(async ({ input }) => {
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: "أنت خبير في كتابة السير الذاتية الاحترافية. قم بتحسين السيرة الذاتية المقدمة لتناسب الوظيفة المطلوبة.",
            },
            {
              role: "user",
              content: `حسّن هذه السيرة الذاتية لوظيفة: ${input.targetRole}\n\nالسيرة الذاتية:\n${input.cvText}`,
            },
          ],
        });
        const improvedContent = response?.choices?.[0]?.message?.content;
        return { improved: typeof improvedContent === "string" ? improvedContent : "" };
      }),
  }),

  // ─── Market Insights ───────────────────────────────────────────────────────
  insights: router({
    salaryGuide: publicProcedure
      .input(z.object({ role: z.string(), country: z.string().optional() }))
      .query(async ({ input }) => {
        // Static salary data based on market research
        const salaryData: Record<string, { min: number; max: number; avg: number; currency: string }> = {
          "مطور برمجيات": { min: 12000, max: 35000, avg: 22000, currency: "ر.س" },
          "مدير مشاريع": { min: 15000, max: 40000, avg: 26000, currency: "ر.س" },
          "محلل بيانات": { min: 10000, max: 28000, avg: 18000, currency: "ر.س" },
          "مصمم UX": { min: 8000, max: 22000, avg: 14000, currency: "ر.س" },
          "مدير تسويق": { min: 12000, max: 30000, avg: 20000, currency: "ر.س" },
        };
        return salaryData[input.role] || { min: 8000, max: 25000, avg: 15000, currency: "ر.س" };
      }),
  }),
});

export type AppRouter = typeof appRouter;
