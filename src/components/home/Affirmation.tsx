import React from "react";
import { t } from "@/lib/i18n";
import { AppLang, DEFAULT_APP_LANG } from "@/lib/i18n/config";
import { Reveal } from "@/components/ui/Reveal";

export function Affirmation({ lang = DEFAULT_APP_LANG }: { lang?: AppLang }) {
  return (
    <section className="w-full py-16 sm:py-28 relative overflow-hidden bg-[var(--surface-band)] transition-colors duration-200">
      <div className="section-hairline absolute top-0 inset-x-0 h-px" aria-hidden="true" />
      <div
        className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-55 dark:opacity-45"
        aria-hidden="true"
      >
        <div className="w-[620px] h-[620px] rounded-full border border-[var(--border-subtle)]" />
      </div>

      <Reveal className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10 flex flex-col items-center text-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[var(--home-orange-light)] mb-5 sm:mb-6">
          {t("affirmation.badge", lang)}
        </p>

        <blockquote className="font-display font-bold text-2xl sm:text-4xl lg:text-[2.75rem] leading-[1.22] tracking-tight text-balance">
          <span className="text-slate-800 dark:text-zinc-300 block">
            {t("affirmation.texte", lang)}
          </span>
          <span className="text-ice-white block mt-3">
            {t("affirmation.sousTexte", lang)}
          </span>
        </blockquote>
      </Reveal>
    </section>
  );
}

export default Affirmation;
