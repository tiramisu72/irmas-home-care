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
    address = "",
    city = "",
    service = "",
    home_size = "",
    preferred_date = "",
    preferred_time = "",
    notes = "",
  } = body;

  if (!name || !email) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: "Missing required fields" }),
    };
  }

  const adminHtml = `
    <h2 style="font-family:Arial,sans-serif">New booking request</h2>
    <table cellpadding="6" style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">
      <tr><td><b>Name</b></td><td>${esc(name)}</td></tr>
      <tr><td><b>Email</b></td><td>${esc(email)}</td></tr>
      <tr><td><b>Phone</b></td><td>${esc(phone)}</td></tr>
      <tr><td><b>Service</b></td><td>${esc(service)}</td></tr>
      <tr><td><b>Home size</b></td><td>${esc(home_size)}</td></tr>
      <tr><td><b>Address</b></td><td>${esc(address)}</td></tr>
      <tr><td><b>City / ZIP</b></td><td>${esc(city)}</td></tr>
      <tr><td><b>Preferred date</b></td><td>${esc(preferred_date)}</td></tr>
      <tr><td><b>Preferred time</b></td><td>${esc(preferred_time)}</td></tr>
      <tr><td valign="top"><b>Notes</b></td><td>${esc(notes).replace(/\n/g, "<br/>")}</td></tr>
    </table>
  `;

  const customerHtml = `
    <h2 style="font-family:Arial,sans-serif">We received your booking request!</h2>
    <p style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6">
      Hi ${esc(name.split(" ")[0])}, thank you for reaching out to Irma's Home Care.
    </p>
    <p style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6">
      We've received your request and Irma will contact you within 24 hours to confirm your appointment.
    </p>
    <table cellpadding="6" style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">
      <tr><td><b>Service</b></td><td>${esc(service)}</td></tr>
      <tr><td><b>Date requested</b></td><td>${esc(preferred_date)}</td></tr>
      <tr><td><b>Time requested</b></td><td>${esc(preferred_time)}</td></tr>
    </table>
    <p style="font-family:Arial,sans-serif;font-size:14px;margin-top:16px">
      Questions? Call or text: <b>(650) 224-4277</b>
    </p>
    <p style="font-family:Arial,sans-serif;font-size:14px">— Irma's Home Care</p>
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
    await send([NOTIFY_TO], `New booking — ${name}`, adminHtml, email);
    await send([email], "We received your booking request", customerHtml, NOTIFY_TO);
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
