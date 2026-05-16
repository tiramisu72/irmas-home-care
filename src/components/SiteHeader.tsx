import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useT } from "@/i18n/LanguageContext";
import { LanguageToggle } from "./LanguageToggle";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { t } = useT();

  const links = [
    { to: "/services", label: t.nav.services },
    { to: "/about", label: t.nav.about },
    { to: "/testimonials", label: t.nav.reviews },
    { to: "/hiring", label: t.nav.careers },
  ] as const;

  return (
    <header className="sticky top-0 z-50 bg-background/85 backdrop-blur-md border-b border-border/60">
      <nav className="flex items-center justify-between px-6 md:px-8 py-5 max-w-7xl mx-auto">
        <Link
          to="/"
          className="font-serif font-bold italic text-2xl text-primary-deep tracking-tight"
        >
          Irma's Home Care
        </Link>

        <div className="hidden md:flex items-center gap-6 text-xs font-medium uppercase tracking-[0.18em]">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="text-foreground/70 hover:text-primary transition-colors"
              activeProps={{ className: "text-primary" }}
            >
              {l.label}
            </Link>
          ))}
          <LanguageToggle />
          <Link
            to="/book"
            className="bg-primary text-primary-foreground px-5 py-2.5 rounded-full hover:bg-primary-deep transition-colors normal-case tracking-normal text-sm"
          >
            {t.nav.bookNow}
          </Link>
        </div>

        <div className="md:hidden flex items-center gap-3">
          <LanguageToggle />
          <button
            className="p-2 -mr-2 text-foreground"
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="md:hidden border-t border-border/60 bg-background">
          <div className="flex flex-col px-6 py-4 gap-1">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="py-3 text-sm font-medium uppercase tracking-[0.15em] text-foreground/80"
              >
                {l.label}
              </Link>
            ))}
            <Link
              to="/book"
              onClick={() => setOpen(false)}
              className="mt-2 bg-primary text-primary-foreground text-center py-3 rounded-full text-sm font-medium"
            >
              {t.nav.bookNow}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
