"use client";

import React from "react";
import Image from "next/image";
import { ArrowRight, Lock, MessageCircle, ShieldCheck, Smartphone, Zap } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import {
  MONCASH_BUTTON_GRADIENT,
  MONCASH_BUTTON_IMAGE_SRC,
  MONCASH_IMAGE_CROP_STYLE,
  MONCASH_MARK_SIZES,
  MONCASH_SEAMLESS_MASK_STYLE,
  type MonCashMarkSize,
  formatMonCashAmountHTG,
} from "@/lib/moncash/buttonDisplay";

const WHATSAPP_HELP_URL = "https://wa.me/50938133150";

interface MonCashMarkProps {
  size?: MonCashMarkSize;
  seamless?: boolean;
  className?: string;
}

export function MonCashMark({
  size = "sm",
  seamless = false,
  className = "",
}: MonCashMarkProps) {
  return (
    <span
      className={`relative inline-block overflow-hidden rounded-full shrink-0 select-none ${MONCASH_MARK_SIZES[size].className} ${className}`.trim()}
      style={seamless ? MONCASH_SEAMLESS_MASK_STYLE : undefined}
    >
      <Image
        src={MONCASH_BUTTON_IMAGE_SRC}
        alt="Pay MonCash"
        width={1280}
        height={720}
        referrerPolicy="no-referrer"
        className="max-w-none pointer-events-none select-none"
        style={MONCASH_IMAGE_CROP_STYLE}
      />
    </span>
  );
}

interface MonCashPayButtonProps {
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
  amountHTG?: number | null;
  className?: string;
}

export function MonCashPayButton({
  onClick,
  disabled = false,
  loading = false,
  amountHTG,
  className = "",
}: MonCashPayButtonProps) {
  const { t } = useI18n();
  const formattedAmount = formatMonCashAmountHTG(amountHTG);

  return (
    <div
      className={`rounded-2xl bg-[var(--surface-well)]/85 dark:bg-white/[0.03] border border-[var(--border-subtle)] p-4 sm:p-5 space-y-4 ${className}`.trim()}
    >
      {/* En-tête sécurité + total clair */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
        <span className="inline-flex items-center gap-1.5 min-w-0 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-800 dark:text-zinc-200">
          <ShieldCheck
            className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0"
            aria-hidden="true"
          />
          <span className="truncate">{t("paiement.methodeLocaleBadge")}</span>
        </span>
        {formattedAmount && (
          <div className="inline-flex items-baseline gap-2 px-3 py-1 rounded-lg bg-white dark:bg-[#141720] border border-[var(--border-subtle)] shrink-0">
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-600 dark:text-zinc-300">
              {t("paiement.montantLabel")}
            </span>
            <span className="font-mono text-xs sm:text-sm font-bold text-ice-white tabular-nums whitespace-nowrap">
              {formattedAmount}
            </span>
          </div>
        )}
      </div>

      {/* Bouton principal MonCash optimisé mobile avec texte explicite + emblème */}
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || loading}
        aria-label={
          loading ? t("paiement.redirection") : t("paiement.payerMonCash")
        }
        style={{ backgroundImage: MONCASH_BUTTON_GRADIENT }}
        className="group relative w-full min-h-[56px] px-4 sm:px-5 py-3 rounded-full overflow-hidden border border-white/25 text-white flex items-center justify-between gap-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.40),inset_0_-1px_0_rgba(0,0,0,0.28),0_14px_30px_-10px_rgba(214,0,42,0.52)] hover:brightness-105 hover:-translate-y-0.5 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.48),inset_0_-1px_0_rgba(0,0,0,0.32),0_18px_36px_-8px_rgba(230,0,45,0.68)] active:scale-[0.985] disabled:opacity-65 disabled:cursor-not-allowed disabled:hover:translate-y-0 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff4d6d] focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
      >
        {/* Reflet subtil au survol */}
        <span
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background:
              "linear-gradient(105deg, transparent 22%, rgba(255,255,255,0.14) 50%, transparent 78%)",
          }}
          aria-hidden="true"
        />

        {loading ? (
          <span className="relative z-10 w-full inline-flex items-center justify-center gap-2.5 font-sans font-semibold text-sm sm:text-base text-white">
            <span
              className="w-4 h-4 border-2 border-white/35 border-t-white rounded-full animate-spin shrink-0"
              aria-hidden="true"
            />
            <span>{t("paiement.redirection")}</span>
          </span>
        ) : (
          <>
            <span className="relative z-10 inline-flex items-center gap-2.5 min-w-0">
              <MonCashMark
                size="sm"
                seamless
                className="transition-transform duration-200 group-hover:scale-[1.04]"
              />
              <span className="font-display font-bold text-sm sm:text-[15px] tracking-tight text-white truncate">
                {t("paiement.payerMaintenant")}
              </span>
            </span>
            <span className="relative z-10 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-white/95 whitespace-nowrap shrink-0">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </>
        )}
      </button>

      {/* Parcours express en 3 étapes */}
      <ol className="grid grid-cols-3 divide-x divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-white/75 dark:bg-[#11141D] py-2.5 text-center">
        <li className="px-1.5 min-w-0">
          <span className="block font-mono text-[10px] font-bold text-brand-light tabular-nums">
            01
          </span>
          <span className="block font-sans text-[11px] font-medium text-slate-800 dark:text-zinc-200 leading-tight mt-0.5">
            {t("paiement.etape1")}
          </span>
        </li>
        <li className="px-1.5 min-w-0">
          <span className="block font-mono text-[10px] font-bold text-brand-light tabular-nums">
            02
          </span>
          <span className="block font-sans text-[11px] font-medium text-slate-800 dark:text-zinc-200 leading-tight mt-0.5">
            {t("paiement.etape2")}
          </span>
        </li>
        <li className="px-1.5 min-w-0">
          <span className="block font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
            03
          </span>
          <span className="block font-sans text-[11px] font-medium text-slate-800 dark:text-zinc-200 leading-tight mt-0.5">
            {t("paiement.etape3")}
          </span>
        </li>
      </ol>

      <div className="space-y-2.5">
        <p className="font-sans text-xs font-semibold text-ice-white leading-snug">
          {t("paiement.uniquePaiement")}
        </p>
        <p className="font-sans text-xs text-slate-700 dark:text-zinc-300 leading-relaxed">
          {t("paiement.redirectionDetail")}
        </p>
        <ul className="pt-2.5 border-t border-[var(--border-faint)] space-y-1.5 text-xs text-slate-700 dark:text-zinc-300">
          <li className="flex items-start gap-2">
            <Zap className="w-3.5 h-3.5 text-brand-light shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t("paiement.garantieAcces")}</span>
          </li>
          <li className="flex items-start gap-2">
            <Smartphone className="w-3.5 h-3.5 text-brand-light shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t("paiement.garantieMobile")}</span>
          </li>
          <li className="flex items-start gap-2">
            <Lock className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t("paiement.garantieSecurite")}</span>
          </li>
        </ul>

        <div className="pt-2.5 border-t border-[var(--border-faint)] flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-sans text-slate-700 dark:text-zinc-300">
            {t("paiement.besoinAide")}
          </span>
          <a
            href={WHATSAPP_HELP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-sans font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light rounded"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t("paiement.aideWhatsApp")}</span>
          </a>
        </div>
      </div>
    </div>
  );
}

export default MonCashPayButton;
