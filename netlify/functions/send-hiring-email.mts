import type { Handler } from "@netlify/functions";

const NOTIFY_TO = process.env.NOTIFY_EMAIL ?? "hannahbarrios15@gmail.com";

const esc = (s: string) =>
  String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!),
  );

const handler: Handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY not set");
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Email not configured" }),
    };
  }

  let body: Record<string, string>;
  try {
    body = JSON.parse(event.body ?? "{}") as Record<string, string>;
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: "Invalid JSON" }) };
  }

  const {
    name = "",
    email = "",
    phone = "",
    years = "",
    city = "",
    about = "",
  } = body;

  if (!name || !email) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: "Missing required fields" }),
    };
  }

  const normalizedEmail = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: "Invalid email address" }),
    };
  }

  const notifyHtml = `
    <h2 style="font-family:Arial,sans-serif">New cleaner application</h2>
    <table cellpadding="6" style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">
      <tr><td><b>Name</b></td><td>${esc(name)}</td></tr>
      <tr><td><b>Email</b></td><td>${esc(normalizedEmail)}</td></tr>
      <tr><td><b>Phone</b></td><td>${esc(phone)}</td></tr>
      <tr><td><b>Years experience</b></td><td>${esc(years)}</td></tr>
      <tr><td><b>City</b></td><td>${esc(city)}</td></tr>
      <tr><td valign="top"><b>About</b></td><td>${esc(about).replace(/\n/g, "<br/>")}</td></tr>
    </table>
  `;

  const applicantHtml = `
    <h2 style="font-family:Arial,sans-serif">We received your application</h2>
    <p style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6">
      Hi ${esc(name.split(" ")[0])}, thanks for applying to Irma's Home Care.
    </p>
    <p style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6">
      We've received your information and will review it soon. If your experience matches what we need,
      we'll reach out using the phone number or email you provided.
    </p>
    <table cellpadding="6" style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">
      <tr><td><b>Email on file</b></td><td>${esc(normalizedEmail)}</td></tr>
      <tr><td><b>Phone on file</b></td><td>${esc(phone)}</td></tr>
    </table>
    <p style="font-family:Arial,sans-serif;font-size:14px;margin-top:16px">Thank you, Irma's Home Care</p>
  `;

  const send = async (to: string[], subject: string, html: string, replyTo?: string) => {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Irma's Home Care <onboarding@resend.dev>",
        to,
        reply_to: replyTo,
        subject,
        html,
      }),
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Resend ${res.status}: ${text}`);
    }
  };

  try {
    await send([NOTIFY_TO], `New cleaner application — ${name}`, notifyHtml, normalizedEmail);
    await send([normalizedEmail], "We received your application", applicantHtml, NOTIFY_TO);
  } catch (err) {
    console.error("Email error:", err);
    return {
      statusCode: 502,
      body: JSON.stringify({ error: "Email send failed" }),
    };
  }

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ok: true }),
  };
};

export { handler };
