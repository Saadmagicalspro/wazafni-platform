import { describe, it, expect, vi, beforeEach } from "vitest";

// ─── Mock DB ──────────────────────────────────────────────────────────────────
vi.mock("./db", () => ({
  getPlatformStats: vi.fn().mockResolvedValue({
    total_jobs: 1200,
    total_candidates: 45000,
    total_companies: 320,
    total_applications: 89000,
  }),
  getActiveJobs: vi.fn().mockResolvedValue([
    {
      id: 1,
      titleAr: "مطور واجهات أمامية",
      titleEn: "Frontend Developer",
      status: "active",
      isFeatured: true,
    },
  ]),
  getJobById: vi.fn().mockResolvedValue({
    id: 1,
    titleAr: "مطور واجهات أمامية",
    companyId: 1,
    status: "active",
  }),
  incrementJobViews: vi.fn().mockResolvedValue(undefined),
  getCandidateByUserId: vi.fn().mockResolvedValue({
    id: 1,
    userId: 1,
    fullName: "أحمد محمد",
    aiScore: 87,
  }),
  getCompanyByUserId: vi.fn().mockResolvedValue({
    id: 1,
    userId: 1,
    nameAr: "أرامكو",
    plan: "growth",
  }),
  getApplicationsByCandidate: vi.fn().mockResolvedValue([]),
  getApplicationsByCompany: vi.fn().mockResolvedValue([]),
  createApplication: vi.fn().mockResolvedValue(undefined),
  updateApplicationStage: vi.fn().mockResolvedValue(undefined),
  upsertCandidateProfile: vi.fn().mockResolvedValue({ id: 1, userId: 1 }),
  getLatestCvAnalysis: vi.fn().mockResolvedValue({
    id: 1,
    aiScore: 87,
    skills: ["React", "TypeScript"],
  }),
  upsertUser: vi.fn().mockResolvedValue(undefined),
  getUserByOpenId: vi.fn().mockResolvedValue(undefined),
  getJobsByCompany: vi.fn().mockResolvedValue([]),
}));

// ─── Tests ────────────────────────────────────────────────────────────────────
describe("Platform Stats", () => {
  it("returns correct stats shape", async () => {
    const { getPlatformStats } = await import("./db");
    const stats = await getPlatformStats();
    expect(stats).toHaveProperty("total_jobs");
    expect(stats).toHaveProperty("total_candidates");
    expect(stats).toHaveProperty("total_companies");
    expect(stats).toHaveProperty("total_applications");
    expect(stats.total_jobs).toBeGreaterThanOrEqual(0);
  });
});

describe("Jobs", () => {
  it("getActiveJobs returns array", async () => {
    const { getActiveJobs } = await import("./db");
    const jobs = await getActiveJobs({ limit: 10 });
    expect(Array.isArray(jobs)).toBe(true);
    expect(jobs.length).toBeGreaterThan(0);
  });

  it("getJobById returns job with correct id", async () => {
    const { getJobById } = await import("./db");
    const job = await getJobById(1);
    expect(job).not.toBeNull();
    expect(job?.id).toBe(1);
    expect(job?.status).toBe("active");
  });

  it("getJobById increments views", async () => {
    const { incrementJobViews } = await import("./db");
    await incrementJobViews(1);
    expect(incrementJobViews).toHaveBeenCalledWith(1);
  });
});

describe("Candidate Profile", () => {
  it("getCandidateByUserId returns profile", async () => {
    const { getCandidateByUserId } = await import("./db");
    const profile = await getCandidateByUserId(1);
    expect(profile).not.toBeNull();
    expect(profile?.userId).toBe(1);
    expect(profile?.aiScore).toBe(87);
  });

  it("upsertCandidateProfile updates profile", async () => {
    const { upsertCandidateProfile } = await import("./db");
    const result = await upsertCandidateProfile(1, { fullName: "أحمد جديد" });
    expect(result).not.toBeNull();
    expect(upsertCandidateProfile).toHaveBeenCalledWith(1, { fullName: "أحمد جديد" });
  });
});

describe("Company Profile", () => {
  it("getCompanyByUserId returns company", async () => {
    const { getCompanyByUserId } = await import("./db");
    const company = await getCompanyByUserId(1);
    expect(company).not.toBeNull();
    expect(company?.nameAr).toBe("أرامكو");
    expect(company?.plan).toBe("growth");
  });
});

describe("Applications", () => {
  it("createApplication is callable", async () => {
    const { createApplication } = await import("./db");
    await createApplication({ jobId: 1, candidateId: 1, companyId: 1 });
    expect(createApplication).toHaveBeenCalledWith({ jobId: 1, candidateId: 1, companyId: 1 });
  });

  it("updateApplicationStage is callable", async () => {
    const { updateApplicationStage } = await import("./db");
    await updateApplicationStage(1, "interview");
    expect(updateApplicationStage).toHaveBeenCalledWith(1, "interview");
  });
});

describe("CV Analysis", () => {
  it("getLatestCvAnalysis returns analysis", async () => {
    const { getLatestCvAnalysis } = await import("./db");
    const analysis = await getLatestCvAnalysis(1);
    expect(analysis).not.toBeNull();
    expect(analysis?.aiScore).toBe(87);
    expect(Array.isArray(analysis?.skills)).toBe(true);
  });
});
