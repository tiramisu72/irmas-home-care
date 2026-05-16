import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { CalendarIcon, CheckCircle2 } from "lucide-react";
import { useT } from "@/i18n/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

async function checkAvailability(date: string): Promise<string[]> {
  const res = await fetch("/.netlify/functions/check-availability", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ date }),
  });
  if (!res.ok) return [];
  const data = await res.json() as { taken: string[] };
  return data.taken ?? [];
}

export const Route = createFileRoute("/book")({
  head: () => ({
    meta: [
      { title: "Book a Cleaning — Irma's Home Care, Bay Area" },
      { name: "description", content: "Request a cleaning with Irma. Pick a date and time, share your address, and we'll confirm shortly." },
      { property: "og:title", content: "Book a Cleaning — Irma's Home Care" },
      { property: "og:description", content: "Request a cleaning with Irma. Pick a date and time, share your address, and we'll confirm shortly." },
    ],
  }),
  component: BookPage,
});

const SERVICES = [
  "Standard cleaning",
  "Deep cleaning",
  "Move-in / Move-out",
  "Office cleaning",
  "Recurring (weekly / bi-weekly / monthly)",
  "Other",
];

const HOME_SIZES = [
  "Studio / 1 bedroom",
  "2 bedrooms",
  "3 bedrooms",
  "4+ bedrooms",
];

const TIME_WINDOWS = [
  "Morning (8am – 11am)",
  "Midday (11am – 2pm)",
  "Afternoon (2pm – 5pm)",
];

function BookPage() {
  const { t } = useT();
  const b = t.booking;

  const [date, setDate] = useState<Date | undefined>(undefined);
  const [taken, setTaken] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    service: SERVICES[0],
    home_size: HOME_SIZES[0],
    preferred_time: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dateStr = date ? format(date, "yyyy-MM-dd") : "";

  useEffect(() => {
    if (!dateStr) {
      setTaken([]);
      return;
    }
    let cancelled = false;
    setLoadingSlots(true);
    checkAvailability(dateStr)
      .then((slots) => {
        if (!cancelled) setTaken(slots);
      })
      .catch(() => {
        if (!cancelled) setTaken([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });
    setForm((f) => ({ ...f, preferred_time: "" }));
    return () => {
      cancelled = true;
    };
  }, [dateStr]);

  const update = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!dateStr) {
      setError("Please select a date.");
      return;
    }
    if (!form.preferred_time) {
      setError("Please select an available time slot.");
      return;
    }
    setSubmitting(true);

    // Re-check availability right before insert to avoid race conditions
    try {
      const freshTaken = await checkAvailability(dateStr);
      if (freshTaken.includes(form.preferred_time)) {
        setTaken(freshTaken);
        setForm((f) => ({ ...f, preferred_time: "" }));
        setSubmitting(false);
        setError("That time was just booked. Please pick another available slot.");
        return;
      }
    } catch {
      // continue — DB will still enforce uniqueness if configured
    }

    const { error } = await supabase.from("bookings").insert({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      service: form.service,
      home_size: form.home_size,
      preferred_date: dateStr,
      preferred_time: form.preferred_time,
      notes: form.notes.trim() || null,
    });
    if (error) {
      setSubmitting(false);
      setError("Something went wrong. Please try again or call us.");
      return;
    }
    try {
      await fetch("/.netlify/functions/send-booking-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          service: form.service,
          home_size: form.home_size,
          preferred_date: dateStr,
          preferred_time: form.preferred_time,
          notes: form.notes.trim(),
        }),
      });
    } catch (e) {
      console.error("Notification email failed", e);
    }
    setSubmitting(false);
    setSubmitted(true);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const allTaken = TIME_WINDOWS.every((w) => taken.includes(w));

  return (
    <>
      <section className="px-6 md:px-8 pt-16 pb-10 max-w-4xl mx-auto text-center">
        <span className="inline-block text-primary font-semibold tracking-[0.2em] uppercase text-xs mb-5">
          {b.eyebrow}
        </span>
        <h1 className="font-serif text-5xl md:text-6xl mb-5 leading-[1.05]">
          {b.h1a} <br /><span className="italic text-primary-deep">{b.h1b}</span>
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{b.lede}</p>
      </section>

      <section className="px-6 md:px-8 pb-24 max-w-2xl mx-auto">
        {submitted ? (
          <div className="bg-card border border-border rounded-3xl p-10 md:p-14 shadow-sm text-center">
            <CheckCircle2 className="w-14 h-14 text-primary mx-auto mb-5" />
            <h2 className="font-serif text-3xl mb-3">Request received</h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              Thanks {form.name.split(" ")[0]}. Irma will reach out within 24 hours to confirm your appointment.
            </p>
          </div>
        ) : (
          <form
            onSubmit={onSubmit}
            className="bg-card border border-border rounded-3xl p-6 md:p-10 shadow-sm space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <Field label="Full name" required>
                <input required value={form.name} onChange={update("name")} className={inputCls} placeholder="Jane Doe" />
              </Field>
              <Field label="Email" required>
                <input type="email" required value={form.email} onChange={update("email")} className={inputCls} placeholder="jane@email.com" />
              </Field>
              <Field label="Phone number" required>
                <input type="tel" required value={form.phone} onChange={update("phone")} className={inputCls} placeholder="(555) 123-4567" />
              </Field>
              <Field label="Home size" required>
                <select required value={form.home_size} onChange={update("home_size")} className={inputCls}>
                  {HOME_SIZES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="Service address" required className="md:col-span-2">
                <input required value={form.address} onChange={update("address")} className={inputCls} placeholder="123 Main St, Apt 4" />
              </Field>
              <Field label="City & ZIP" required className="md:col-span-2">
                <input required value={form.city} onChange={update("city")} className={inputCls} placeholder="San Francisco, 94110" />
              </Field>
              <Field label="Service type" required className="md:col-span-2">
                <select required value={form.service} onChange={update("service")} className={inputCls}>
                  {SERVICES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>

              <Field label="Preferred date" required className="md:col-span-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal rounded-xl border-border bg-background px-4 py-6 text-base h-auto",
                        !date && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {date ? format(date, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      disabled={(d) => d < today}
                      initialFocus
                      className={cn("p-3 pointer-events-auto")}
                    />
                  </PopoverContent>
                </Popover>
              </Field>

              <Field label="Preferred time" required className="md:col-span-2">
                {!dateStr ? (
                  <p className="text-sm text-muted-foreground py-3">Pick a date to see available time slots.</p>
                ) : loadingSlots ? (
                  <p className="text-sm text-muted-foreground py-3">Loading availability…</p>
                ) : allTaken ? (
                  <p className="text-sm text-destructive py-3">All time slots are booked on this date. Please choose another day.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {TIME_WINDOWS.map((slot) => {
                      const isTaken = taken.includes(slot);
                      const isSelected = form.preferred_time === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isTaken}
                          onClick={() => setForm((f) => ({ ...f, preferred_time: slot }))}
                          className={cn(
                            "rounded-xl border px-3 py-3 text-sm text-center transition-colors",
                            isTaken && "bg-muted text-muted-foreground border-border line-through cursor-not-allowed opacity-60",
                            !isTaken && !isSelected && "bg-background border-border hover:border-primary",
                            isSelected && "bg-primary text-primary-foreground border-primary"
                          )}
                          aria-pressed={isSelected}
                          aria-label={`${slot}${isTaken ? " — unavailable" : " — available"}`}
                        >
                          <span className="block font-medium">{slot}</span>
                          <span className="block text-xs mt-1 opacity-80">
                            {isTaken ? "Unavailable" : isSelected ? "Selected" : "Available"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
                {dateStr && !loadingSlots && !allTaken && (
                  <p className="text-xs text-muted-foreground mt-2">
                    Note: Irma keeps a 45-minute buffer between jobs for travel and setup.
                  </p>
                )}
              </Field>

              <Field label="Notes (optional)" className="md:col-span-2">
                <textarea value={form.notes} onChange={update("notes")} rows={4} className={inputCls} placeholder="Pets, parking, areas to focus on, etc." />
              </Field>
            </div>

            {error && (
              <p className="text-sm text-destructive text-center">{error}</p>
            )}

            <div className="text-center pt-2">
              <button
                type="submit"
                disabled={submitting || !dateStr || !form.preferred_time}
                className="inline-flex items-center justify-center rounded-full bg-primary px-10 py-4 text-base font-semibold text-primary-foreground hover:bg-primary-deep transition-colors disabled:opacity-60"
              >
                {submitting ? "Sending…" : "Request booking"}
              </button>
              <p className="mt-4 text-xs text-muted-foreground">
                Irma will confirm your appointment within 24 hours.
              </p>
            </div>
          </form>
        )}
      </section>
    </>
  );
}

const inputCls =
  "w-full rounded-xl border border-border bg-background px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-primary";

function Field({
  label,
  required,
  className,
  children,
}: {
  label: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block text-left ${className ?? ""}`}>
      <span className="block text-sm font-medium mb-1.5">
        {label}{required && <span className="text-primary"> *</span>}
      </span>
      {children}
    </label>
  );
}
