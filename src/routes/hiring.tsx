import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import suppliesImg from "@/assets/bathroom-clean.jpg";
import { useT } from "@/i18n/LanguageContext";

export const Route = createFileRoute("/hiring")({
  head: () => ({
    meta: [
      { title: "Now Hiring House Cleaners — Irma's Home Care, Bay Area" },
      { name: "description", content: "Join Irma's Home Care. We're hiring meticulous, trustworthy house cleaners across the Bay Area. Competitive pay and flexible hours." },
      { property: "og:title", content: "Now Hiring — Irma's Home Care" },
      { property: "og:description", content: "Become part of a small, trusted Bay Area cleaning team." },
      { property: "og:image", content: suppliesImg },
    ],
  }),
  component: HiringPage,
});

function HiringPage() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { t } = useT();
  const h = t.hiring;

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const fd = new FormData(e.currentTarget);
    const payload = Object.fromEntries(fd.entries());
    try {
      const res = await fetch("/.netlify/functions/send-hiring-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "send failed");
      }
      setSubmitted(true);
      e.currentTarget.reset();
    } catch {
      setError("We couldn't send your application. Please check your email and try again, or call us.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="bg-primary-deep text-primary-foreground px-6 md:px-8 py-20">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div>
            <span className="inline-block opacity-70 font-semibold tracking-[0.2em] uppercase text-xs mb-5">
              {h.eyebrow}
            </span>
            <h1 className="font-serif text-5xl md:text-6xl leading-[1.05] mb-6">
              {h.h1a} <span className="italic">{h.h1b}</span>
            </h1>
            <p className="opacity-85 leading-relaxed max-w-md">{h.lede}</p>
          </div>
          <img
            src={suppliesImg}
            alt={h.imgAlt}
            width={1024}
            height={800}
            loading="lazy"
            className="w-full aspect-[5/4] object-cover rounded-3xl shadow-xl"
          />
        </div>
      </section>

      <section className="px-6 md:px-8 py-20 max-w-6xl mx-auto grid md:grid-cols-2 gap-16">
        <div>
          <h2 className="font-serif text-3xl mb-6 italic">{h.offerTitle}</h2>
          <ul className="space-y-4 text-foreground/85">
            {h.offers.map((i) => (
              <li key={i.t} className="flex gap-4">
                <span className="size-1.5 rounded-full bg-primary mt-2.5 shrink-0" />
                <div>
                  <p className="font-medium">{i.t}</p>
                  <p className="text-sm text-muted-foreground">{i.d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-card border border-border rounded-3xl p-8 md:p-10 shadow-sm">
          <h2 className="font-serif text-2xl mb-2">{h.formTitle}</h2>
          <p className="text-sm text-muted-foreground mb-6">{h.formSub}</p>

          {submitted ? (
            <div className="bg-sea-soft rounded-2xl p-6 text-sm">
              <p className="font-medium mb-1">{h.thanksTitle}</p>
              <p className="text-muted-foreground">{h.thanksBody}</p>
            </div>
          ) : (
            <form className="space-y-5" onSubmit={onSubmit}>
              <Field label={h.fields.name} name="name" type="text" required />
              <div className="grid grid-cols-2 gap-4">
                <Field label={h.fields.email} name="email" type="email" required />
                <Field label={h.fields.phone} name="phone" type="tel" required />
              </div>
              <Field label={h.fields.years} name="years" type="number" />
              <Field label={h.fields.city} name="city" type="text" />
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                  {h.fields.about}
                </label>
                <textarea
                  name="about"
                  rows={4}
                  className="w-full bg-transparent border border-border rounded-xl px-4 py-3 text-sm focus:border-primary focus:outline-none transition-colors"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-primary text-primary-foreground py-3.5 rounded-full font-medium hover:bg-primary-deep transition-colors disabled:opacity-60"
              >
                {submitting ? "Sending…" : h.submit}
              </button>
              {error && <p className="text-sm text-destructive">{error}</p>}
            </form>
          )}
        </div>
      </section>
    </>
  );
}

function Field({
  label,
  name,
  type,
  required,
}: {
  label: string;
  name: string;
  type: string;
  required?: boolean;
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
        className="w-full bg-transparent border border-border rounded-xl px-4 py-3 text-sm focus:border-primary focus:outline-none transition-colors"
      />
    </div>
  );
}
