import { createFileRoute, Link } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { useT } from "@/i18n/LanguageContext";

export const Route = createFileRoute("/testimonials")({
  head: () => ({
    meta: [
      { title: "Reviews — Irma's Home Care, Bay Area House Cleaning" },
      { name: "description", content: "Hear from Bay Area families who have trusted Irma's Home Care for over a decade." },
      { property: "og:title", content: "Reviews — Irma's Home Care" },
      { property: "og:description", content: "Loyal Bay Area clients share their experience." },
    ],
  }),
  component: TestimonialsPage,
});

function TestimonialsPage() {
  const { t } = useT();
  const tt = t.testimonials;
  return (
    <>
      <section className="px-6 md:px-8 pt-16 pb-10 max-w-4xl mx-auto text-center">
        <span className="inline-block text-primary font-semibold tracking-[0.2em] uppercase text-xs mb-5">
          {tt.eyebrow}
        </span>
        <h1 className="font-serif text-5xl md:text-6xl mb-5">
          {tt.h1a} <span className="italic text-primary-deep">{tt.h1b}</span>
        </h1>
        <div className="flex items-center justify-center gap-2 mt-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className="size-5 fill-primary text-primary" />
          ))}
          <span className="ml-2 text-sm font-medium text-muted-foreground">{tt.rating}</span>
        </div>
      </section>

      <section className="px-6 md:px-8 pb-20 max-w-6xl mx-auto grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tt.reviews.map((r) => (
          <figure
            key={r.name + r.location}
            className="bg-card border border-border rounded-3xl p-8 shadow-sm flex flex-col"
          >
            <div className="flex gap-0.5 mb-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="size-3.5 fill-primary text-primary" />
              ))}
            </div>
            <blockquote className="text-foreground/85 italic leading-relaxed flex-grow">
              "{r.quote}"
            </blockquote>
            <figcaption className="mt-6 text-xs uppercase tracking-[0.18em] text-muted-foreground font-medium">
              {r.name}, {r.location}
            </figcaption>
          </figure>
        ))}
      </section>

      <section className="px-6 md:px-8 pb-20">
        <div className="max-w-4xl mx-auto bg-primary-deep text-primary-foreground rounded-3xl px-8 md:px-12 py-12 text-center">
          <h2 className="font-serif text-3xl md:text-4xl italic mb-4">{tt.ctaTitle}</h2>
          <p className="opacity-80 mb-8 max-w-xl mx-auto">{tt.ctaBody}</p>
          <Link
            to="/book"
            className="inline-block bg-background text-foreground px-7 py-3 rounded-full font-medium hover:bg-sand transition-colors"
          >
            {tt.ctaBtn}
          </Link>
        </div>
      </section>
    </>
  );
}
