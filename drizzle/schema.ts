import {
  int, mysqlEnum, mysqlTable, text, timestamp,
  varchar, boolean, float, json
} from "drizzle-orm/mysql-core";

// ─── Users ───────────────────────────────────────────────────────────────────
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  userType: mysqlEnum("userType", ["candidate", "company", "admin"]).default("candidate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Candidate Profiles ───────────────────────────────────────────────────────
export const candidateProfiles = mysqlTable("candidate_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  fullName: varchar("fullName", { length: 200 }),
  titleAr: varchar("titleAr", { length: 200 }),
  titleEn: varchar("titleEn", { length: 200 }),
  location: varchar("location", { length: 200 }),
  phone: varchar("phone", { length: 30 }),
  cvUrl: text("cvUrl"),
  cvKey: text("cvKey"),
  aiScore: float("aiScore"),
  skills: json("skills").$type<string[]>(),
  experienceYears: int("experienceYears"),
  education: text("education"),
  summary: text("summary"),
  isActive: boolean("isActive").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CandidateProfile = typeof candidateProfiles.$inferSelect;

// ─── Companies ────────────────────────────────────────────────────────────────
export const companies = mysqlTable("companies", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  nameAr: varchar("nameAr", { length: 200 }).notNull(),
  nameEn: varchar("nameEn", { length: 200 }),
  logo: text("logo"),
  website: text("website"),
  industry: varchar("industry", { length: 100 }),
  size: mysqlEnum("size", ["1-10", "11-50", "51-200", "201-500", "500+"]),
  country: varchar("country", { length: 100 }),
  city: varchar("city", { length: 100 }),
  description: text("description"),
  isVerified: boolean("isVerified").default(false),
  plan: mysqlEnum("plan", ["free", "starter", "growth", "pro"]).default("free"),
  planExpiresAt: timestamp("planExpiresAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Company = typeof companies.$inferSelect;

// ─── Jobs ─────────────────────────────────────────────────────────────────────
export const jobs = mysqlTable("jobs", {
  id: int("id").autoincrement().primaryKey(),
  companyId: int("companyId").notNull(),
  titleAr: varchar("titleAr", { length: 200 }).notNull(),
  titleEn: varchar("titleEn", { length: 200 }),
  slug: varchar("slug", { length: 250 }).unique(),
  descriptionAr: text("descriptionAr"),
  descriptionEn: text("descriptionEn"),
  requirementsAr: text("requirementsAr"),
  requirementsEn: text("requirementsEn"),
  skills: json("skills").$type<string[]>(),
  location: varchar("location", { length: 200 }),
  country: varchar("country", { length: 100 }),
  type: mysqlEnum("type", ["full_time", "part_time", "remote", "contract", "internship"]).default("full_time"),
  salaryMin: int("salaryMin"),
  salaryMax: int("salaryMax"),
  currency: varchar("currency", { length: 10 }).default("SAR"),
  experienceMin: int("experienceMin"),
  experienceMax: int("experienceMax"),
  status: mysqlEnum("status", ["draft", "active", "paused", "closed"]).default("active"),
  isFeatured: boolean("isFeatured").default(false),
  viewsCount: int("viewsCount").default(0),
  applicationsCount: int("applicationsCount").default(0),
  expiresAt: timestamp("expiresAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Job = typeof jobs.$inferSelect;

// ─── Applications ─────────────────────────────────────────────────────────────
export const applications = mysqlTable("applications", {
  id: int("id").autoincrement().primaryKey(),
  jobId: int("jobId").notNull(),
  candidateId: int("candidateId").notNull(),
  companyId: int("companyId").notNull(),
  aiMatchScore: float("aiMatchScore"),
  stage: mysqlEnum("stage", ["new", "screening", "interview", "offer", "hired", "rejected"]).default("new"),
  coverLetter: text("coverLetter"),
  notes: text("notes"),
  appliedAt: timestamp("appliedAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Application = typeof applications.$inferSelect;

// ─── CV Analysis Results ──────────────────────────────────────────────────────
export const cvAnalyses = mysqlTable("cv_analyses", {
  id: int("id").autoincrement().primaryKey(),
  candidateId: int("candidateId").notNull(),
  cvUrl: text("cvUrl"),
  aiScore: float("aiScore"),
  skills: json("skills").$type<string[]>(),
  experienceYears: int("experienceYears"),
  education: text("education"),
  strengths: json("strengths").$type<string[]>(),
  improvements: json("improvements").$type<string[]>(),
  topMatches: json("topMatches").$type<Array<{ jobId: number; title: string; score: number }>>(),
  rawAnalysis: json("rawAnalysis"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CvAnalysis = typeof cvAnalyses.$inferSelect;

// ─── Subscriptions ────────────────────────────────────────────────────────────
export const subscriptions = mysqlTable("subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  plan: varchar("plan", { length: 100 }).notNull(),
  billingCycle: mysqlEnum("billingCycle", ["monthly", "yearly"]).default("monthly"),
  status: mysqlEnum("status", ["active", "cancelled", "expired", "past_due"]).default("active"),
  stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 255 }).default(""),
  stripeCustomerId: varchar("stripeCustomerId", { length: 255 }).default(""),
  currentPeriodEnd: timestamp("currentPeriodEnd"),
  startsAt: timestamp("startsAt").defaultNow().notNull(),
  expiresAt: timestamp("expiresAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Subscription = typeof subscriptions.$inferSelect;
