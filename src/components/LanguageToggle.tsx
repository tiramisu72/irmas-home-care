import { useT } from "@/i18n/LanguageContext";

export function LanguageToggle({ className = "" }: { className?: string }) {
  const { lang, setLang } = useT();
  return (
    <div
      className={`inline-flex items-center rounded-full border border-border bg-background/60 p-0.5 text-[11px] font-semibold uppercase tracking-[0.15em] ${className}`}
      role="group"
      aria-label="Language"
    >
      <button
        type="button"
        onClick={() => setLang("en")}
        aria-pressed={lang === "en"}
        className={`px-2.5 py-1 rounded-full transition-colors ${
          lang === "en" ? "bg-primary text-primary-foreground" : "text-foreground/60 hover:text-foreground"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang("es")}
        aria-pressed={lang === "es"}
        className={`px-2.5 py-1 rounded-full transition-colors ${
          lang === "es" ? "bg-primary text-primary-foreground" : "text-foreground/60 hover:text-foreground"
        }`}
      >
        ES
      </button>
    </div>
  );
}
