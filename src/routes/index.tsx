import { createFileRoute, Link } from "@tanstack/react-router";
import { Star, Sparkles, Clock, ShieldCheck, MapPin, Quote } from "lucide-react";
import { useT } from "@/i18n/LanguageContext";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Irma's Home Care — 25+ Years of Spotless Homes in the Bay Area" },
      { name: "description", content: "Independent house cleaner with 25+ years of experience. Regular and deep cleaning across the San Francisco Bay Area — Daly City, San Mateo, Sunnyvale, Cupertino, Los Altos, Los Gatos and more." },
      { property: "og:title", content: "Irma's Home Care — 25+ Years of Spotless Homes" },
      { property: "og:description", content: "Independent, trusted Bay Area house cleaning since 2008." },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { t } = useT();
  const h = t.home;
  const valueIcons = [Sparkles, Clock, ShieldCheck];

  return (
    <>
      <section className="px-6 md:px-8 py-16 md:py-28">
        <div className="max-w-3xl mx-auto text-center">
          <span className="inline-block text-primary font-semibold tracking-[0.2em] uppercase text-xs mb-6">
            {h.eyebrow}
          </span>
          <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl leading-[1.05] mb-7 text-foreground">
            {h.h1a} <span className="italic text-primary-deep">{h.h1b}</span>
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-xl mx-auto mb-9">
            {h.lede}
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link
              to="/book"
              className="bg-primary text-primary-foreground px-7 py-3.5 rounded-full font-medium hover:bg-primary-deep transition-colors shadow-lg shadow-primary/15"
            >
              {h.checkAvail}
            </Link>
            <Link
              to="/services"
              className="border border-border bg-card px-7 py-3.5 rounded-full font-medium hover:bg-sand transition-colors"
            >
              {h.viewPricing}
            </Link>
          </div>

          <div className="flex items-center gap-6 mt-10 text-xs text-muted-foreground justify-center">
            <div className="flex items-center gap-2">
              <Star className="size-4 text-primary fill-primary" />
              {h.rating}
            </div>
          </div>

          <figure className="mt-14 max-w-xl mx-auto bg-card border border-border/60 rounded-2xl p-6 shadow-sm">
            <div className="flex gap-0.5 mb-3 justify-center">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="size-3.5 fill-primary text-primary" />
              ))}
            </div>
            <blockquote className="text-base italic text-foreground/85 leading-relaxed">
              {h.quote}
            </blockquote>
            <figcaption className="text-[10px] mt-4 font-bold uppercase tracking-widest text-muted-foreground">
              {h.quoteAuthor}
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="px-6 md:px-8 py-16 bg-sea-soft/40">
        <div className="max-w-6xl mx-auto grid sm:grid-cols-3 gap-8">
          {h.values.map((v, i) => {
            const Icon = valueIcons[i];
            return (
              <div key={v.title} className="flex gap-4">
                <Icon className="size-6 text-primary shrink-0 mt-1" />
                <div>
                  <h3 className="font-serif text-xl mb-1.5">{v.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{v.body}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="px-6 md:px-8 py-20 md:py-24 max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="font-serif text-4xl md:text-5xl mb-3">
            <span className="italic">{h.pricingTitleA}</span> {h.pricingTitleB}
          </h2>
          <p className="text-muted-foreground">{h.pricingSub}</p>
        </div>
        <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          <article className="bg-card p-10 rounded-3xl border border-border shadow-sm hover:shadow-md transition-shadow">
            <h3 className="font-serif text-2xl mb-2">{h.regular}</h3>
            <p className="text-muted-foreground italic text-sm mb-8">{h.regularSub}</p>
            <Link to="/services" className="text-sm font-medium text-primary hover:underline">
              {h.seeIncluded}
            </Link>
          </article>
          <article className="bg-sea-soft p-10 rounded-3xl border border-border shadow-sm hover:shadow-md transition-shadow">
            <h3 className="font-serif text-2xl mb-2">{h.deep}</h3>
            <p className="text-muted-foreground italic text-sm mb-8">{h.deepSub}</p>
            <Link to="/services" className="text-sm font-medium text-primary hover:underline">
              {h.seeIncluded}
            </Link>
          </article>
        </div>
      </section>

      <section className="px-6 md:px-8 pb-4">
        <div className="max-w-5xl mx-auto bg-sea-soft border border-border rounded-3xl px-8 md:px-14 py-12 md:py-14 grid md:grid-cols-[1.4fr_auto] gap-8 items-center">
          <div>
            <span className="inline-block text-primary font-semibold tracking-[0.2em] uppercase text-xs mb-3">
              {h.existingEyebrow}
            </span>
            <h2 className="font-serif text-3xl md:text-4xl mb-3 leading-tight">
              <span className="italic text-primary-deep">{h.existingTitle}</span>
            </h2>
            <p className="text-muted-foreground mb-2 max-w-xl">{h.existingBody}</p>
            <p className="text-xs text-muted-foreground italic">{h.existingNote}</p>
          </div>
          <a
            href="/book?client=returning"
            className="inline-flex items-center justify-center bg-primary text-primary-foreground px-7 py-3.5 rounded-full font-medium hover:bg-primary-deep transition-colors shadow-lg shadow-primary/15 whitespace-nowrap"
          >
            {h.existingBtn}
          </a>
        </div>
      </section>

      <section className="px-6 md:px-8 py-16 md:py-20">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div>
            <span className="inline-flex items-center gap-2 text-primary font-semibold tracking-[0.2em] uppercase text-xs mb-4">
              <MapPin className="size-3.5" /> {h.areaEyebrow}
            </span>
            <h2 className="font-serif text-3xl md:text-4xl mb-4 leading-tight">
              {h.areaTitle}
            </h2>
            <p className="text-muted-foreground leading-relaxed">{h.areaBody}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {h.areaCities.map((city) => (
              <span
                key={city}
                className="inline-flex items-center gap-1.5 bg-sand/60 border border-border px-4 py-2 rounded-full text-sm text-foreground/80"
              >
                <MapPin className="size-3 text-primary" />
                {city}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 md:px-8 py-16">
        <div className="max-w-3xl mx-auto bg-card border border-border rounded-3xl px-8 md:px-12 py-12 md:py-14 relative shadow-sm">
          <Quote className="size-10 text-primary/20 absolute top-6 left-6" />
          <span className="block text-center text-primary font-semibold tracking-[0.2em] uppercase text-xs mb-5">
            {h.noteEyebrow}
          </span>
          <p className="font-serif italic text-xl md:text-2xl leading-relaxed text-foreground/85 text-center">
            {h.noteBody}
          </p>
          <p className="text-center mt-6 text-sm font-medium tracking-wide text-primary-deep">
            {h.noteSign}
          </p>
        </div>
      </section>

      <section className="px-6 md:px-8 pb-20 pt-4">
        <div className="max-w-5xl mx-auto bg-primary-deep text-primary-foreground rounded-3xl px-8 md:px-14 py-14 md:py-16 text-center">
          <h2 className="font-serif text-3xl md:text-4xl italic mb-4">{h.ctaTitle}</h2>
          <p className="opacity-80 max-w-xl mx-auto mb-8">{h.ctaBody}</p>
          <Link
            to="/book"
            className="inline-block bg-background text-foreground px-8 py-3.5 rounded-full font-medium hover:bg-sand transition-colors"
          >
            {h.ctaBtn}
          </Link>
        </div>
      </section>
    </>
  );
}
