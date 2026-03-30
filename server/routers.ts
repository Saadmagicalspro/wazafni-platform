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
  }),

  // ─── Platform Stats ────────────────────────────────────────────────────────
  platform: router({
    stats: publicProcedure.query(async () => {
      return getPlatformStats();
    }),
  }),

  // ─── Jobs ──────────────────────────────────────────────────────────────────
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

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const job = await getJobById(input.id);
        if (job) await incrementJobViews(input.id);
        return job;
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
  }),
});

export type AppRouter = typeof appRouter;
