import { describe, it, expect } from "vitest";
import { getSupabaseStats, getSupabaseJobs, getSupabasePlans } from "./supabase";

describe("Supabase Integration", () => {
  it("should fetch platform stats", async () => {
    const stats = await getSupabaseStats();
    expect(stats).toBeDefined();
    expect(typeof stats.total_jobs).toBe("number");
    expect(typeof stats.total_companies).toBe("number");
    expect(stats.total_jobs).toBeGreaterThanOrEqual(0);
  }, 15000);

  it("should fetch jobs list", async () => {
    const jobs = await getSupabaseJobs({ limit: 5 });
    expect(Array.isArray(jobs)).toBe(true);
  }, 15000);

  it("should fetch subscription plans (fallback if empty)", async () => {
    const plans = await getSupabasePlans();
    expect(Array.isArray(plans)).toBe(true);
    expect(plans.length).toBeGreaterThan(0);
    expect(plans[0]).toHaveProperty("price_sar");
  }, 15000);
});
