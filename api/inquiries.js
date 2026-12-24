import { createHmac } from "node:crypto";

const siteOrigin = "https://pheronix-hdd-website.vercel.app";
const statuses = { invalid: 400, conflict: 409, rate_limit: 429, busy: 503 };

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, code: "method" });
  }

  const trustedOrigins = [siteOrigin, process.env.INQUIRY_SITE_ORIGIN];
  if (process.env.VERCEL_URL) trustedOrigins.push("https://" + process.env.VERCEL_URL);
  if (!req.headers.origin || !trustedOrigins.includes(req.headers.origin) ||
      (req.headers["sec-fetch-site"] && req.headers["sec-fetch-site"] !== "same-origin")) {
    return res.status(403).json({ ok: false, code: "origin" });
  }

  const type = req.headers["content-type"]?.split(";")[0]?.trim();
  const payload = req.body;
  if (type !== "application/json" || !payload || typeof payload !== "object" ||
      Array.isArray(payload) || Buffer.byteLength(JSON.stringify(payload)) > 22000 ||
      payload.website !== "" || payload.consent !== "on") {
    return res.status(400).json({ ok: false, code: "invalid" });
  }

  const url = process.env.INQUIRY_APPS_SCRIPT_URL?.trim();
  const secret = process.env.INQUIRY_SHARED_SECRET?.trim();
  if (!url || !/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url) ||
      !secret || secret.length < 32) {
    return res.status(503).json({ ok: false, code: "unavailable" });
  }

  try {
    const forwarded = req.headers["x-vercel-forwarded-for"];
    const address = typeof forwarded === "string" ? forwarded.split(",")[0].trim() : req.socket?.remoteAddress;
    const rateKey = createHmac("sha256", secret).update(address || "unknown").digest("hex");
    const upstream = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, secret, rateKey }),
      signal: AbortSignal.timeout(17000),
    });
    if (!upstream.ok) throw new Error("Sheets unavailable");
    const result = await upstream.json();
    if (result.ok !== true) {
      const status = statuses[result.code] || 503;
      return res.status(status).json({ ok: false, code: status === 503 ? "unavailable" : result.code });
    }
    if (!/^PHX-\d{8}-[A-F0-9]{16}$/.test(result.id) || !Number.isFinite(Date.parse(result.submittedAt))) {
      throw new Error("Invalid receipt");
    }
    return res.status(200).json({
      ok: true, id: result.id, submittedAt: result.submittedAt, duplicate: result.duplicate === true,
    });
  } catch {
    return res.status(503).json({ ok: false, code: "unavailable" });
  }
}
