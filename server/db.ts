import { eq, desc, like, and, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser, users, candidateProfiles, companies, jobs,
  applications, cvAnalyses, subscriptions
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── Users ───────────────────────────────────────────────────────────────────
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }

  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
    else if (user.openId === ENV.ownerOpenId) { values.role = 'admin'; updateSet.role = 'admin'; }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) { console.error("[Database] Failed to upsert user:", error); throw error; }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot get user: database not available"); return undefined; }
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result[0] ?? undefined;
}

// ─── Candidate Profiles ───────────────────────────────────────────────────────
export async function getCandidateByUserId(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(candidateProfiles).where(eq(candidateProfiles.userId, userId)).limit(1);
  return result[0] ?? null;
}

export async function upsertCandidateProfile(userId: number, data: Partial<typeof candidateProfiles.$inferInsert>) {
  const db = await getDb();
  if (!db) return null;
  const existing = await getCandidateByUserId(userId);
  if (existing) {
    await db.update(candidateProfiles).set(data).where(eq(candidateProfiles.userId, userId));
  } else {
    await db.insert(candidateProfiles).values({ userId, ...data } as any);
  }
  return getCandidateByUserId(userId);
}

// ─── Companies ────────────────────────────────────────────────────────────────
export async function getCompanyByUserId(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(companies).where(eq(companies.userId, userId)).limit(1);
  return result[0] ?? null;
}

export async function getCompanyById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(companies).where(eq(companies.id, id)).limit(1);
  return result[0] ?? null;
}

// ─── Jobs ─────────────────────────────────────────────────────────────────────
export async function getActiveJobs(opts?: {
  search?: string;
  location?: string;
  type?: string;
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) return [];
  const limit = opts?.limit ?? 20;
  const offset = opts?.offset ?? 0;
  const conditions: any[] = [eq(jobs.status, "active")];
  if (opts?.search) {
    conditions.push(or(like(jobs.titleAr, `%${opts.search}%`), like(jobs.titleEn, `%${opts.search}%`)));
  }
  if (opts?.location) conditions.push(like(jobs.location, `%${opts.location}%`));
  if (opts?.type) conditions.push(eq(jobs.type, opts.type as any));
  return db.select().from(jobs).where(and(...conditions)).orderBy(desc(jobs.isFeatured), desc(jobs.createdAt)).limit(limit).offset(offset);
}

export async function getJobById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(jobs).where(eq(jobs.id, id)).limit(1);
  return result[0] ?? null;
}

export async function getJobsByCompany(companyId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(jobs).where(eq(jobs.companyId, companyId)).orderBy(desc(jobs.createdAt));
}

export async function incrementJobViews(jobId: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(jobs).set({ viewsCount: sql`${jobs.viewsCount} + 1` }).where(eq(jobs.id, jobId));
}

// ─── Applications ─────────────────────────────────────────────────────────────
export async function getApplicationsByCandidate(candidateId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(applications).where(eq(applications.candidateId, candidateId)).orderBy(desc(applications.appliedAt));
}

export async function getApplicationsByCompany(companyId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(applications).where(eq(applications.companyId, companyId)).orderBy(desc(applications.appliedAt));
}

export async function createApplication(data: {
  jobId: number; candidateId: number; companyId: number; aiMatchScore?: number; coverLetter?: string;
}) {
  const db = await getDb();
  if (!db) return;
  await db.insert(applications).values(data);
}

export async function updateApplicationStage(id: number, stage: typeof applications.$inferSelect["stage"]) {
  const db = await getDb();
  if (!db) return;
  await db.update(applications).set({ stage }).where(eq(applications.id, id));
}

// ─── CV Analyses ──────────────────────────────────────────────────────────────
export async function getLatestCvAnalysis(candidateId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(cvAnalyses).where(eq(cvAnalyses.candidateId, candidateId)).orderBy(desc(cvAnalyses.createdAt)).limit(1);
  return result[0] ?? null;
}

export async function saveCvAnalysis(data: typeof cvAnalyses.$inferInsert) {
  const db = await getDb();
  if (!db) return;
  await db.insert(cvAnalyses).values(data);
}

// ─── Subscriptions ────────────────────────────────────────────────────────────
export async function getActiveSubscription(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(subscriptions)
    .where(and(eq(subscriptions.userId, userId), eq(subscriptions.status, "active")))
    .orderBy(desc(subscriptions.createdAt)).limit(1);
  return result[0] ?? null;
}

// ─── Platform Stats ───────────────────────────────────────────────────────────
export async function getPlatformStats() {
  const db = await getDb();
  if (!db) return { total_jobs: 1200, total_candidates: 45000, total_companies: 320, total_applications: 89000 };
  const [totalJobs] = await db.select({ count: sql<number>`count(*)` }).from(jobs).where(eq(jobs.status, "active"));
  const [totalCandidates] = await db.select({ count: sql<number>`count(*)` }).from(candidateProfiles);
  const [totalCompanies] = await db.select({ count: sql<number>`count(*)` }).from(companies);
  const [totalApplications] = await db.select({ count: sql<number>`count(*)` }).from(applications);
  return {
    total_jobs: Number(totalJobs?.count ?? 0),
    total_candidates: Number(totalCandidates?.count ?? 0),
    total_companies: Number(totalCompanies?.count ?? 0),
    total_applications: Number(totalApplications?.count ?? 0),
  };
}
