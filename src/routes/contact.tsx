import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Mail, Phone, MapPin } from "lucide-react";
import { useT } from "@/i18n/LanguageContext";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact & Book — Irma's Home Care, Bay Area Cleaning" },
      { name: "description", content: "Request a quote or book your first house cleaning with Irma's Home Care. Serving the entire San Francisco Bay Area." },
      { property: "og:title", content: "Contact Irma's Home Care" },
      { property: "og:description", content: "Request a quote and we'll respond within 24 hours." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { t } = useT();
  const c = t.contact;

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(fd.entries()) as Record<string, string>;
    try {
      const res = await fetch("/.netlify/functions/send-booking-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `${data.first ?? ""} ${data.last ?? ""}`.trim(),
          email: data.email ?? "",
          phone: data.phone ?? "",
          address: data.address ?? "",
          city: "",
          service: data.service ?? "",
          home_size: data.size ?? "",
          preferred_date: "",
          preferred_time: "",
          notes: data.message ?? "",
        }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => null) as { error?: string } | null;
        throw new Error(json?.error ?? "Request failed");
      }
      setSubmitted(true);
    } catch {
      setError("Couldn't send your request. Please email irmacano1520@gmail.com or call (650) 224-4277.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="px-6 md:px-8 py-16 max-w-7xl mx-auto">
      <div className="grid md:grid-cols-2 gap-12 lg:gap-20 items-start">
        <div>
          <span className="inline-block text-primary font-semibold tracking-[0.2em] uppercase text-xs mb-5">
            {c.eyebrow}
          </span>
          <h1 className="font-serif text-5xl md:text-6xl mb-6 leading-[1.05]">
            {c.h1a} <br /><span className="italic text-primary-deep">{c.h1b}</span>
          </h1>
          <p className="text-muted-foreground mb-10 leading-relaxed max-w-md">{c.lede}</p>

          <div className="space-y-6">
            <ContactRow icon={Mail} label={c.email} value="irmacano1520@gmail.com" />
            <ContactRow icon={Phone} label={c.phone} value="(650) 224-4277" />
            <ContactRow icon={MapPin} label={c.area} value={c.areaValue} />
          </div>
        </div>

        <div className="bg-card border border-border rounded-3xl p-8 md:p-10 shadow-lg shadow-primary-deep/5">
          {submitted ? (
            <div className="text-center py-12">
              <p className="font-serif italic text-3xl text-primary-deep mb-3">{c.thanks}</p>
              <p className="text-muted-foreground max-w-sm mx-auto">{c.thanksBody}</p>
            </div>
          ) : (
            <form className="space-y-5" onSubmit={onSubmit}>
              <div className="grid grid-cols-2 gap-4">
                <Field label={c.fields.first} name="first" type="text" required />
                <Field label={c.fields.last} name="last" type="text" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label={c.fields.email} name="email" type="email" required />
                <Field label={c.fields.phone} name="phone" type="tel" required />
              </div>
              <Field label="Home Address" name="address" type="text" required placeholder="Street, City, ZIP" />
              <Field label={c.fields.size} name="size" type="text" placeholder={c.fields.sizePh} />
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                  {c.fields.service}
                </label>
                <select
                  name="service"
                  className="w-full bg-transparent border border-border rounded-xl px-4 py-3 text-sm focus:border-primary focus:outline-none transition-colors"
                >
                  {c.services.map((opt) => <option key={opt}>{opt}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                  {c.fields.message}
                </label>
                <textarea
                  name="message"
                  rows={4}
                  className="w-full bg-transparent border border-border rounded-xl px-4 py-3 text-sm focus:border-primary focus:outline-none transition-colors"
                />
              </div>
              {error && (
                <p className="text-sm text-destructive">{error}</p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-primary text-primary-foreground py-4 rounded-full font-medium hover:bg-primary-deep transition-colors disabled:opacity-60"
              >
                {submitting ? "Sending…" : c.submit}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function ContactRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
}) {
  return (
    <div className="flex gap-4">
      <div className="size-10 rounded-full bg-sea-soft flex items-center justify-center shrink-0">
        <Icon className="size-4 text-primary" />
      </div>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground mb-1">
          {label}
        </p>
        <p className="text-base">{value}</p>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  type,
  required,
  placeholder,
}: {
  label: string;
  name: string;
  type: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div className="space-y-2">
      <label className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </label>
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        className="w-full bg-transparent border border-border rounded-xl px-4 py-3 text-sm focus:border-primary focus:outline-none transition-colors"
      />
    </div>
  );
}
