import { createFileRoute, Link } from "@tanstack/react-router";
import { useT } from "@/i18n/LanguageContext";
import irmaPortrait from "@/assets/irma-portrait.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Irma — Bay Area House Cleaner with 25+ Years Experience" },
      { name: "description", content: "Meet Irma Cano. 25 years of trusted, independent house cleaning across the San Francisco Bay Area." },
      { property: "og:title", content: "About Irma — 25+ Years of Bay Area Home Care" },
      { property: "og:description", content: "Trusted, on-time, and known for going above and beyond." },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { t } = useT();
  const a = t.about;
  return (
    <>
      <section className="px-6 md:px-10 pt-20 pb-24 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-20 items-start">
          {/* Portrait — grounded framing */}
          <figure className="lg:col-span-5 relative">
            <div className="relative z-10 aspect-[4/5] overflow-hidden rounded-sm border-[12px] md:border-[16px] border-card shadow-2xl shadow-primary-deep/15 bg-card">
              <img
                src={irmaPortrait}
                alt="Portrait of Irma Cano, founder of Irma's Home Care"
                className="w-full h-full object-cover"
                loading="eager"
              />
            </div>
            <div
              aria-hidden
              className="hidden md:block absolute -bottom-6 -right-6 lg:-bottom-8 lg:-right-8 w-full h-full border-2 border-primary-deep/15 rounded-sm -z-0"
            />
          </figure>

          {/* Content */}
          <div className="lg:col-span-7 flex flex-col gap-12">
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <span className="h-px w-8 bg-primary-deep/30" />
                <span className="uppercase tracking-[0.25em] text-[10px] font-bold text-primary-deep/70">
                  {a.eyebrow} · Independent &amp; Family Owned
                </span>
              </div>

              <h1 className="font-serif text-5xl lg:text-6xl text-primary-deep leading-[1.15]">
                {a.h1a}
                <br />
                {a.h1b}
              </h1>

              <div className="max-w-xl space-y-5 text-foreground/85 leading-relaxed text-lg">
                {a.paragraphs.slice(0, 2).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>

            {/* Why families stay — trusted grid */}
            <div className="bg-card/60 border border-primary-deep/10 p-8 md:p-10 rounded-sm">
              <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-primary-deep mb-8 pb-4 border-b border-primary-deep/10">
                {a.detailTitle}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                {a.detailBullets.slice(0, 4).map((item, i) => {
                  const [head, ...rest] = item.split(/[—–-]\s|:\s/);
                  const body = rest.join(" — ").trim();
                  return (
                    <div key={i} className="space-y-2">
                      <h4 className="font-bold text-primary-deep text-sm uppercase tracking-wide">
                        {body ? head.trim() : `0${i + 1}`}
                      </h4>
                      <p className="text-sm text-foreground/75 leading-relaxed">
                        {body || item}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-2">
              <Link
                to="/book"
                className="inline-block px-9 py-4 bg-primary-deep text-primary-foreground font-semibold tracking-wider text-sm uppercase rounded-sm hover:shadow-xl transition-all duration-300 active:scale-[0.98]"
              >
                {a.bookFirst}
              </Link>
            </div>
          </div>
        </div>

        {/* Closing note — grounded, no heavy italic flourishes */}
        {a.paragraphs.length > 2 && (
          <div className="mt-24 max-w-3xl mx-auto border-t border-primary-deep/10 pt-12 space-y-5 text-foreground/80 leading-relaxed text-base">
            {a.paragraphs.slice(2).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            <p className="text-sm uppercase tracking-[0.2em] text-primary-deep/70 pt-4">{a.sign}</p>
          </div>
        )}
      </section>
    </>
  );
}
