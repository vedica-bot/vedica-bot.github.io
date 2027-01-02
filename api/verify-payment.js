// Vercel Serverless Function: POST /api/verify-payment
// Verifies the Razorpay Standard Checkout HMAC-SHA256 payment signature.

import { PLANS } from "../lib/plans.js";
import crypto from "node:crypto";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
  const keyId = (process.env.RAZORPAY_KEY_ID || "").trim();
  if (!keyId || !keySecret) {
    return res.status(503).json({ error: "Razorpay secret is not configured." });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: "Invalid JSON body" });
    }
  }

  const orderId = String(body?.razorpay_order_id || "").trim();
  const paymentId = String(body?.razorpay_payment_id || "").trim();
  const signature = String(body?.razorpay_signature || "").trim();
  const serverId = String(body?.server_id || "").trim();

  const planKey = String(body?.plan || "");
  if (!Object.hasOwn(PLANS, planKey) || !/^[0-9]{15,22}$/.test(serverId) ||
      !/^order_[a-zA-Z0-9]+$/.test(orderId) || !/^pay_[a-zA-Z0-9]+$/.test(paymentId) ||
      !/^[a-f0-9]{64}$/i.test(signature)) {
    return res.status(400).json({ error: "Invalid payment details." });
  }

  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "hex");
  const actualBuf = Buffer.from(signature, "hex");

  const valid =
    expectedBuf.length === actualBuf.length &&
    crypto.timingSafeEqual(expectedBuf, actualBuf);

  if (!valid) {
    return res.status(400).json({ verified: false, error: "Invalid payment signature." });
  }

  // Only confirm a captured, unrefunded payment for this server and plan.
  const headers = { Authorization: "Basic " + Buffer.from(keyId + ":" + keySecret).toString("base64") };
  const lookup = async path => {
    const response = await fetch("https://api.razorpay.com/v1/" + path, {
      headers, signal: AbortSignal.timeout(8000), redirect: "error", cache: "no-store",
    });
    if (!response.ok) throw new Error("Provider lookup failed");
    return response.json();
  };
  try {
    const [order, payment] = await Promise.all([
      lookup("orders/" + orderId), lookup("payments/" + paymentId),
    ]);
    const plan = PLANS[planKey];
    if (order.id !== orderId || payment.id !== paymentId || payment.order_id !== orderId ||
        order.notes?.discord_server_id !== serverId || order.notes?.plan !== planKey ||
        order.notes?.product !== plan.label || order.status !== "paid" ||
        payment.status !== "captured" || payment.captured !== true || payment.amount_refunded !== 0 ||
        [order, payment].some(row => row.amount !== plan.amount || row.currency !== plan.currency)) {
      return res.status(409).json({ verified: false, error: "Payment not confirmed. Keep your payment ID and contact support before retrying." });
    }
  } catch {
    return res.status(502).json({ verified: false, error: "Could not confirm payment. Keep your payment ID and contact support before retrying." });
  }
  return res.status(200).json({
    verified: true,
    order_id: orderId,
    payment_id: paymentId,
    server_id: serverId,
  });
}
