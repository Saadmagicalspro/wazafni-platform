import Stripe from "stripe";
import { Router, Request, Response } from "express";
import { ALL_PLANS } from "./stripeProducts";
import { getDb } from "./db";
import { subscriptions } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { ENV } from "./_core/env";

const stripe = new Stripe(ENV.stripeSecretKey || process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2026-03-25.dahlia",
});

export const stripeRouter = Router();

// ─── Create Checkout Session ───────────────────────────────────────────────
stripeRouter.post("/checkout", async (req: Request, res: Response) => {
  try {
    const { planId, billing, userEmail, userName, userId, origin } = req.body as {
      planId: string;
      billing: "monthly" | "yearly";
      userEmail: string;
      userName?: string;
      userId?: string;
      origin: string;
    };

    const plan = ALL_PLANS.find((p) => p.id === planId);
    if (!plan) return res.status(400).json({ error: "خطة غير موجودة" });
    if (plan.priceMonthly === 0) return res.status(400).json({ error: "الخطة المجانية لا تحتاج دفعاً" });

    const amount = billing === "yearly" ? plan.priceYearly : plan.priceMonthly;
    const interval = billing === "yearly" ? "year" : "month";

    // Create a price on-the-fly (or use pre-created price IDs in production)
    const price = await stripe.prices.create({
      currency: "sar",
      unit_amount: amount * 100, // Convert to halalas
      recurring: { interval },
      product_data: {
        name: `وظفني — ${plan.nameAr} (${billing === "yearly" ? "سنوي" : "شهري"})`,
        metadata: { planId },
      },
    });

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      customer_email: userEmail,
      allow_promotion_codes: true,
      line_items: [{ price: price.id, quantity: 1 }],
      success_url: `${origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/pricing`,
      client_reference_id: userId || userEmail,
      metadata: {
        planId,
        billing,
        user_id: userId || "",
        customer_email: userEmail,
        customer_name: userName || "",
      },
    });

    res.json({ url: session.url, sessionId: session.id });
  } catch (err: any) {
    console.error("[Stripe Checkout]", err.message);
    res.status(500).json({ error: err.message || "فشل إنشاء جلسة الدفع" });
  }
});

// ─── Webhook ───────────────────────────────────────────────────────────────
stripeRouter.post(
  "/webhook",
  async (req: Request, res: Response) => {
    const sig = req.headers["stripe-signature"] as string;
    const webhookSecret = ENV.stripeWebhookSecret || process.env.STRIPE_WEBHOOK_SECRET || "";

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err: any) {
      // Allow test events without signature
      if (req.body?.id?.startsWith?.("evt_test_")) {
        return res.json({ verified: true });
      }
      console.error("[Webhook] Signature verification failed:", err.message);
      return res.status(400).json({ error: "Invalid signature" });
    }

    // Handle test events
    if (event.id.startsWith("evt_test_")) {
      console.log("[Webhook] Test event detected, returning verification response");
      return res.json({ verified: true });
    }

    console.log(`[Webhook] Event: ${event.type} — ${event.id}`);

    try {
      switch (event.type) {
        case "checkout.session.completed": {
          const session = event.data.object as Stripe.Checkout.Session;
          const meta = session.metadata || {};
          const userId = meta.user_id || session.client_reference_id || "";
          const planId = meta.planId || "";
          const billing = meta.billing as "monthly" | "yearly" | undefined;

          if (userId && planId) {
            const db = await getDb();
            if (!db) break;
            // Upsert subscription record
            await db
              .insert(subscriptions)
              .values({
                userId: parseInt(userId) || 0,
                plan: planId,
                status: "active",
                stripeSubscriptionId: session.subscription as string || "",
                stripeCustomerId: session.customer as string || "",
                billingCycle: billing || "monthly",
                currentPeriodEnd: new Date(Date.now() + (billing === "yearly" ? 365 : 30) * 24 * 60 * 60 * 1000),
              })
              .onDuplicateKeyUpdate({
                set: {
                  plan: planId,
                  status: "active",
                  stripeSubscriptionId: session.subscription as string || "",
                  stripeCustomerId: session.customer as string || "",
                  billingCycle: billing || "monthly",
                },
              });
            console.log(`[Webhook] Subscription activated for user ${userId}, plan ${planId}`);
          }
          break;
        }

        case "customer.subscription.deleted": {
          const sub = event.data.object as Stripe.Subscription;
          const db2 = await getDb();
          if (!db2) break;
          await db2
            .update(subscriptions)
            .set({ status: "cancelled" })
            .where(eq(subscriptions.stripeSubscriptionId, sub.id));
          console.log(`[Webhook] Subscription cancelled: ${sub.id}`);
          break;
        }

        case "invoice.payment_failed": {
          const invoice = event.data.object as Stripe.Invoice;
          const subId = (invoice as any).subscription as string | undefined;
          if (subId) {
            const db3 = await getDb();
            if (!db3) break;
            await db3
              .update(subscriptions)
              .set({ status: "past_due" })
              .where(eq(subscriptions.stripeSubscriptionId, subId));
          }
          break;
        }

        default:
          console.log(`[Webhook] Unhandled event: ${event.type}`);
      }
    } catch (dbErr: any) {
      console.error("[Webhook] DB error:", dbErr.message);
    }

    res.json({ received: true });
  }
);

// ─── Get Plans ─────────────────────────────────────────────────────────────
stripeRouter.get("/plans", (_req: Request, res: Response) => {
  res.json({ plans: ALL_PLANS });
});

// ─── Verify Session ────────────────────────────────────────────────────────
stripeRouter.get("/session/:sessionId", async (req: Request, res: Response) => {
  try {
    const session = await stripe.checkout.sessions.retrieve(req.params.sessionId);
    res.json({
      status: session.payment_status,
      customerEmail: session.customer_email,
      planId: session.metadata?.planId,
    });
  } catch (err: any) {
    res.status(404).json({ error: "جلسة غير موجودة" });
  }
});
