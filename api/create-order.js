// Vercel Serverless Function: POST /api/create-order
// Creates a Razorpay Order for Vedica Plus without exposing RAZORPAY_KEY_SECRET.

const PLANS = {
  monthly: { amount: 9900, currency: "INR", label: "Vedica Plus (Monthly)" },
  yearly: { amount: 99900, currency: "INR", label: "Vedica Plus (Yearly)" },
};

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

  const keyId = (process.env.RAZORPAY_KEY_ID || "").trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
  if (!keyId || !keySecret) {
    return res.status(503).json({
      error: "Razorpay API keys are not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Vercel Environment Variables.",
    });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: "Invalid JSON body" });
    }
  }

  const serverId = String(body?.server_id || "").trim();
  const planKey = String(body?.plan || "monthly").trim().toLowerCase();
  const plan = PLANS[planKey];

  if (!/^\d{15,22}$/.test(serverId)) {
    return res.status(400).json({ error: "Please enter a valid numeric Discord Server ID (15–22 digits)." });
  }
  if (!plan) {
    return res.status(400).json({ error: "Invalid plan selected." });
  }

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  const receipt = `vedica_${planKey}_${Date.now()}`.slice(0, 40);

  try {
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: plan.amount,
        currency: plan.currency,
        receipt,
        notes: {
          discord_server_id: serverId,
          plan: planKey,
          product: plan.label,
        },
      }),
    });

    const data = await rzpRes.json();
    if (!rzpRes.ok || !data?.id) {
      return res.status(502).json({
        error: data?.error?.description || "Could not create Razorpay order.",
      });
    }

    return res.status(200).json({
      order_id: data.id,
      amount: data.amount,
      currency: data.currency,
      key_id: keyId,
      plan: planKey,
      label: plan.label,
    });
  } catch {
    return res.status(502).json({ error: "Network error contacting Razorpay." });
  }
}
