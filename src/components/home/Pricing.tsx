import React from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  ShieldCheck,
} from "lucide-react";
import { t } from "@/lib/i18n";
import { AppLang, DEFAULT_APP_LANG } from "@/lib/i18n/config";
import { localizePath } from "@/lib/i18n/routing";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { MonCashMark } from "@/components/payment/MonCashPayButton";

export function Pricing({ lang = DEFAULT_APP_LANG }: { lang?: AppLang }) {
  const highlights = [
    t("fonctionnalites.acces.titre", lang),
    t("fonctionnalites.revoir.titre", lang),
    t("fonctionnalites.mobile.titre", lang),
  ];

  return (
    <section className="w-full py-16 sm:py-28 bg-[var(--surface-band)] relative transition-colors duration-200">
      <div className="section-hairline absolute top-0 inset-x-0 h-px" aria-hidden="true" />
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--home-orange-light)] mb-4">
              {t("tarifs.badge", lang)}
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-5xl text-ice-white tracking-tight text-balance">
              {t("tarifs.titreSection", lang)}
            </h2>
          </div>

          <div className="rounded-2xl surface-glass border border-[var(--border-subtle)] hover:border-[var(--home-orange)]/45 transition-all duration-300 p-5 sm:p-10 lg:p-12 relative overflow-hidden">
            {/* Halo ambiant discret */}
            <div
              className="absolute -top-20 -right-20 w-80 h-80 rounded-full pointer-events-none opacity-35 dark:opacity-45"
              style={{
                background:
                  "radial-gradient(circle, var(--home-orange-glow-soft) 0%, transparent 68%)",
              }}
              aria-hidden="true"
            />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
              {/* Colonne gauche */}
              <div className="lg:col-span-7 text-left space-y-6">
                <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--home-orange-light)]">
                  <CreditCard className="w-3.5 h-3.5 text-[var(--home-orange-light)] dark:text-[var(--home-orange-vivid)]" aria-hidden="true" />
                  <span>{t("bento.badgeCreole", lang)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t("tarifs.badge", lang)}</span>
                </div>

                <div>
                  <h3 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl text-ice-white tracking-tight text-balance leading-[1.15]">
                    {t("tarifs.titre", lang)}
                  </h3>

                  <p className="mt-4 text-sm sm:text-base text-slate-700 dark:text-zinc-200 leading-relaxed font-sans max-w-xl">
                    {t("tarifs.description", lang)}
                  </p>
                </div>

                {/* Points clés inclus */}
                <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                  {highlights.map((label) => (
                    <li
                      key={label}
                      className="flex items-center gap-2 text-xs sm:text-sm font-medium text-ice-white"
                    >
                      <span className="w-5 h-5 rounded-full bg-[var(--surface-active)] dark:bg-[var(--home-orange)]/15 border border-[var(--home-orange-light)]/40 dark:border-[var(--home-orange-vivid)]/40 text-[var(--home-orange-light)] dark:text-[var(--home-orange-vivid)] inline-flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" strokeWidth={2.6} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 leading-snug">{label}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-2 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                  <Button
                    href={localizePath("/inscription", lang)}
                    variant="principal"
                    accent="orange"
                    className="pl-6 pr-2.5 py-2 w-full sm:w-auto justify-between sm:justify-center"
                  >
                    <span>{t("final.cta", lang)}</span>
                    <span
                      className="w-7 h-7 rounded-full bg-[var(--home-orange-fg)] text-[var(--home-orange)] inline-flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform duration-200"
                      aria-hidden="true"
                    >
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.4} />
                    </span>
                  </Button>

                  <Button
                    href={localizePath("/formations", lang)}
                    variant="carbon"
                    className="px-6 py-2.5 w-full sm:w-auto"
                  >
                    <span>{t("hero.cta", lang)}</span>
                  </Button>
                </div>
              </div>

              {/* Colonne droite : Panneau structuré des moyens de paiement */}
              <div className="lg:col-span-5 rounded-2xl bg-[var(--surface-well)] border border-[var(--border-subtle)] p-4 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                  <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-700 dark:text-zinc-200">
                    {t("tarifs.moyensTitre", lang)}
                  </p>
                  <ShieldCheck
                    className="w-4 h-4 text-[var(--home-orange-light)] dark:text-[var(--home-orange-vivid)] shrink-0"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </div>

                <div className="space-y-3">
                  {/* MonCash — Opérationnel */}
                  <div className="p-3.5 rounded-xl bg-white dark:bg-[#141720] border border-[var(--home-orange-light)]/45 dark:border-[var(--home-orange-vivid)]/55 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.08)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <MonCashMark
                        size="sm"
                        className="shadow-[0_4px_12px_-4px_rgba(214,0,42,0.45)]"
                      />

                      <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-mono text-[11px] font-semibold shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{t("tarifs.statutDisponible", lang)}</span>
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 text-xs pt-2 border-t border-[var(--border-subtle)]">
                      <span className="font-display font-semibold text-sm text-ice-white">
                        MonCash
                      </span>
                      <span className="font-sans text-slate-700 dark:text-zinc-200 text-right">
                        {t("fonctionnalites.acces.titre", lang)}
                      </span>
                    </div>
                  </div>

                  {/* NatCash — À venir */}
                  <div className="p-3.5 rounded-xl bg-white dark:bg-[#11141C] border border-[var(--border-strong)] dark:border-[var(--border-subtle)] shadow-[0_2px_8px_-2px_rgba(15,23,42,0.08)] dark:shadow-none flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-lg bg-[var(--surface-well)] dark:bg-[#161A24] border border-[var(--border-subtle)] text-slate-700 dark:text-zinc-300 flex items-center justify-center shrink-0">
                        <Clock className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-display font-semibold text-sm text-ice-white">
                          NatCash
                        </p>
                        <p className="font-sans text-xs text-slate-700 dark:text-zinc-300 truncate">
                          {t("bento.badgePaiement", lang)}
                        </p>
                      </div>
                    </div>

                    <span className="font-mono text-[11px] font-medium text-slate-700 dark:text-zinc-300 shrink-0">
                      {t("tarifs.statutAvenir", lang)}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[var(--border-subtle)] space-y-1.5">
                  <p className="font-sans text-xs font-medium text-slate-800 dark:text-zinc-100">
                    {t("paiement.uniquePaiement", lang)}
                  </p>
                  <p className="font-sans text-xs text-slate-700 dark:text-zinc-300 leading-relaxed">
                    {t("paiement.garantieSecurite", lang)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default Pricing;
