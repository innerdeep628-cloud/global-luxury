import "dotenv/config";
import express from "express";
import cors from "cors";
import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const app = express();
const PORT = process.env.PORT || 10000;
const supabaseReady = Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
const supabase = supabaseReady
  ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false }
    })
  : null;

app.use(cors());
app.get("/api/health", (_req, res) => res.json({
  ok: true,
  service: "Global Luxury Time API",
  supabaseConfigured: supabaseReady,
  paystackConfigured: Boolean(process.env.PAYSTACK_SECRET_KEY)
}));

// Paystack requires the unmodified request body to validate webhook signatures.
app.post("/api/paystack/webhook", express.raw({ type: "application/json" }), async (req, res) => {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  const signature = req.headers["x-paystack-signature"];
  if (!secret || !signature || !Buffer.isBuffer(req.body)) return res.sendStatus(400);
  const expected = crypto.createHmac("sha512", secret).update(req.body).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.sendStatus(401);

  try {
    const event = JSON.parse(req.body.toString("utf8"));
    if (supabase && event?.data) {
      await supabase.from("payment_events").insert({
        event_type: event.event || "unknown",
        reference: event.data.reference || null,
        status: event.data.status || null,
        payload: event
      });
    }
    return res.sendStatus(200);
  } catch (error) {
    console.error("Webhook processing error:", error.message);
    return res.sendStatus(200);
  }
});

app.use(express.json({ limit: "1mb" }));
app.use(express.static("public"));

app.post("/api/task-interest", async (req, res) => {
  const { taskTitle, applicantName, email, message } = req.body || {};
  if (!taskTitle || !applicantName || !email) {
    return res.status(400).json({ error: "Task, name and email are required." });
  }
  if (String(message || "").length > 3000) {
    return res.status(400).json({ error: "Message is too long." });
  }
  if (!supabase) {
    return res.status(503).json({ error: "Applications are not configured yet. Please use WhatsApp or email." });
  }
  const { error } = await supabase.from("task_applications").insert({
    task_title: String(taskTitle).slice(0, 160),
    applicant_name: String(applicantName).slice(0, 120),
    applicant_email: String(email).slice(0, 254),
    message: String(message || "").slice(0, 3000)
  });
  if (error) {
    console.error("Application save error:", error.message);
    return res.status(500).json({ error: "We couldn't save your application. Please try again." });
  }
  res.json({ ok: true, message: "Your application has been received." });
});

app.post("/api/subscribe", async (req, res) => {
  const { name, email, plan } = req.body || {};
  const planCode = plan === "yearly"
    ? process.env.PAYSTACK_YEARLY_PLAN_CODE
    : plan === "monthly" ? process.env.PAYSTACK_MONTHLY_PLAN_CODE : null;
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!name || !email || !planCode || !secret) {
    return res.status(400).json({ error: "Name, email, valid plan and payment configuration are required." });
  }
  try {
    const response = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        plan: planCode,
        callback_url: `${process.env.SITE_URL || ""}/payment-return.html`,
        metadata: { customer_name: String(name).slice(0, 120), selected_plan: plan }
      })
    });
    const result = await response.json();
    if (!response.ok || !result.status) {
      return res.status(502).json({ error: result.message || "Paystack could not start checkout." });
    }
    res.json({ authorization_url: result.data.authorization_url });
  } catch (error) {
    console.error("Paystack initialization error:", error.message);
    res.status(502).json({ error: "Payment service is temporarily unavailable." });
  }
});

app.get("/api/verify-payment/:reference", async (req, res) => {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return res.status(503).json({ error: "Payment verification is not configured." });
  try {
    const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(req.params.reference)}`, {
      headers: { Authorization: `Bearer ${secret}` }
    });
    const result = await response.json();
    if (!response.ok || !result.status) return res.status(400).json({ error: result.message || "Verification failed." });
    const data = result.data;
    if (data.status !== "success") return res.status(400).json({ error: "Payment has not been confirmed." });
    if (supabase) {
      await supabase.from("payment_events").insert({
        event_type: "client_verification",
        reference: data.reference,
        status: data.status,
        payload: data
      });
    }
    res.json({ ok: true, status: data.status, reference: data.reference });
  } catch (error) {
    console.error("Payment verification error:", error.message);
    res.status(502).json({ error: "Could not verify payment right now." });
  }
});

app.get("*", (_req, res) => res.sendFile(process.cwd() + "/public/index.html"));
app.listen(PORT, () => console.log(`Global Luxury Time listening on ${PORT}`));
