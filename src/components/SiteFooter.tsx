import { Link } from "@tanstack/react-router";
import { useT } from "@/i18n/LanguageContext";

export function SiteFooter() {
  const { t } = useT();
  return (
    <footer className="border-t border-border/60 bg-sand/40">
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-16 grid md:grid-cols-3 gap-12">
        <div>
          <p className="font-serif italic text-2xl text-primary-deep mb-3">
            Irma's Home Care
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
            {t.footer.tagline}
          </p>
        </div>

        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-4">
            {t.footer.explore}
          </p>
          <ul className="space-y-2 text-sm">
            <li><Link to="/services" className="hover:text-primary">{t.footer.services}</Link></li>
            <li><Link to="/about" className="hover:text-primary">{t.footer.about}</Link></li>
            <li><Link to="/testimonials" className="hover:text-primary">{t.footer.reviews}</Link></li>
            <li><Link to="/hiring" className="hover:text-primary">{t.footer.hiring}</Link></li>
            <li><Link to="/contact" className="hover:text-primary">{t.footer.contact}</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-4">
            {t.footer.getInTouch}
          </p>
          <p className="text-sm">irmacano1520@gmail.com</p>
          <p className="text-sm mt-1">(650) 224-4277</p>
          <p className="text-sm mt-4 text-muted-foreground">
            {t.footer.area}
          </p>
        </div>
      </div>
      <div className="border-t border-border/60">
        <div className="max-w-7xl mx-auto px-6 md:px-8 py-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
          <p>© {new Date().getFullYear()} Irma's Home Care</p>
          <p>{t.footer.rights}</p>
        </div>
      </div>
    </footer>
  );
}
