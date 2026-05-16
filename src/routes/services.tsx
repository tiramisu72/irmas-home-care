import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Check, Sparkles, Home, PackageOpen, PackageCheck } from "lucide-react";
import { useT } from "@/i18n/LanguageContext";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services — Irma's Home Care, Bay Area Cleaning" },
      { name: "description", content: "Regular cleaning, deep cleaning, and move-in / move-out cleaning across the San Francisco Bay Area." },
      { property: "og:title", content: "Services — Irma's Home Care" },
      { property: "og:description", content: "Bay Area residential cleaning by Irma Cano." },
    ],
  }),
  component: ServicesPage,
});

const tierIcons = [Home, Sparkles, PackageOpen, PackageCheck];

function ServicesPage() {
  const { t } = useT();
  const s = t.services;
  const [submitted, setSubmitted] = useState(false);
  const [services, setServices] = useState<string[]>([]);

  const toggle = (name: string) =>
    setServices((cur) => (cur.includes(name) ? cur.filter((x) => x !== name) : [...cur, name]));

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <>
      <section className="px-6 md:px-8 pt-16 pb-10 max-w-4xl mx-auto text-center">
        <span className="inline-block text-primary font-semibold tracking-[0.2em] uppercase text-xs mb-5">
          {s.eyebrow}
        </span>
        <h1 className="font-serif text-5xl md:text-6xl mb-5">
          {s.h1a} <br /><span className="italic text-primary-deep">{s.h1b}</span>
        </h1>
        <p className="text-lg text-muted-foreground">{s.lede}</p>
      </section>

      <section className="px-6 md:px-8 pb-20 max-w-6xl mx-auto grid sm:grid-cols-2 gap-6">
        {s.tiers.map((tier, i) => {
          const Icon = tierIcons[i] ?? Home;
          return (
            <article
              key={tier.name}
              className="p-8 rounded-3xl border border-border shadow-sm bg-card flex flex-col"
            >
              <div className="size-11 rounded-full bg-sea-soft flex items-center justify-center mb-5">
                <Icon className="size-5 text-primary" />
              </div>
              <h2 className="font-serif text-2xl mb-2">{tier.name}</h2>
              <p className="text-muted-foreground italic text-sm leading-relaxed">{tier.tagline}</p>
            </article>
          );
        })}
      </section>

      {/* Inquiry form */}
      <section className="bg-sand/60 py-20 px-6 md:px-8">
        <div className="max-w-2xl mx-auto bg-card border border-border rounded-3xl p-8 md:p-10 shadow-lg shadow-primary-deep/5">
          <h2 className="font-serif text-3xl md:text-4xl italic mb-2 text-center">{s.formTitle}</h2>
          <p className="text-sm text-muted-foreground mb-8 text-center">{s.formSub}</p>

          {submitted ? (
            <div className="text-center py-8">
              <p className="font-serif italic text-3xl text-primary-deep mb-3">{s.thanksTitle}</p>
              <p className="text-muted-foreground">{s.thanksBody}</p>
            </div>
          ) : (
            <form className="space-y-5" onSubmit={onSubmit}>
              <Field label={s.fields.name} name="name" type="text" required maxLength={100} />
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label={s.fields.phone} name="phone" type="tel" required maxLength={20} />
                <Field label={s.fields.email} name="email" type="email" required maxLength={255} />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                  {s.fields.services}
                </label>
                <div className="grid sm:grid-cols-2 gap-2">
                  {s.tiers.map((tier) => {
                    const checked = services.includes(tier.name);
                    return (
                      <label
                        key={tier.name}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-colors ${
                          checked
                            ? "border-primary bg-sea-soft"
                            : "border-border hover:bg-sand/60"
                        }`}
                      >
                        <input
                          type="checkbox"
                          name="services"
                          value={tier.name}
                          checked={checked}
                          onChange={() => toggle(tier.name)}
                          className="sr-only"
                        />
                        <span
                          className={`size-4 rounded border flex items-center justify-center shrink-0 ${
                            checked ? "bg-primary border-primary" : "border-border"
                          }`}
                        >
                          {checked && <Check className="size-3 text-primary-foreground" />}
                        </span>
                        <span className="text-sm">{tier.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <Field
                label={s.fields.size}
                name="size"
                type="text"
                required
                maxLength={100}
                placeholder={s.fields.sizePh}
              />

              <div className="grid sm:grid-cols-2 gap-3">
                <CheckboxRow label={s.fields.bathrooms} name="bathrooms" />
                <CheckboxRow label={s.fields.kitchen} name="kitchen" />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                  {s.fields.notes}
                </label>
                <textarea
                  name="notes"
                  rows={3}
                  maxLength={1000}
                  className="w-full bg-transparent border border-border rounded-xl px-4 py-3 text-sm focus:border-primary focus:outline-none transition-colors"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-primary text-primary-foreground py-4 rounded-full font-medium hover:bg-primary-deep transition-colors"
              >
                {s.submit}
              </button>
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
  placeholder,
  maxLength,
}: {
  label: string;
  name: string;
  type: string;
  required?: boolean;
  placeholder?: string;
  maxLength?: number;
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
        maxLength={maxLength}
        className="w-full bg-transparent border border-border rounded-xl px-4 py-3 text-sm focus:border-primary focus:outline-none transition-colors"
      />
    </div>
  );
}

function CheckboxRow({ label, name }: { label: string; name: string }) {
  return (
    <label className="flex items-center gap-3 px-4 py-3 rounded-xl border border-border hover:bg-sand/60 cursor-pointer transition-colors">
      <input type="checkbox" name={name} className="size-4 accent-primary" />
      <span className="text-sm">{label}</span>
    </label>
  );
}
