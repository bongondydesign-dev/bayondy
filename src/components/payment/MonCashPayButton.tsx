"use client";

import React from "react";
import Image from "next/image";
import { Lock, ShieldCheck, Smartphone, Zap } from "lucide-react";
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
      className={`rounded-2xl bg-[var(--surface-well)]/85 dark:bg-white/[0.03] border border-[var(--border-subtle)] p-4 space-y-3.5 ${className}`.trim()}
    >
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
        <span className="inline-flex items-center gap-1.5 min-w-0 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-800 dark:text-ice-white/85">
          <ShieldCheck
            className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0"
            aria-hidden="true"
          />
          <span className="truncate">{t("paiement.methodeLocaleBadge")}</span>
        </span>
        {formattedAmount && (
          <span className="px-2.5 py-0.5 rounded-md bg-white dark:bg-[#141720] border border-[var(--border-subtle)] font-mono text-xs font-bold text-ice-white tabular-nums whitespace-nowrap shrink-0">
            {formattedAmount}
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={onClick}
        disabled={disabled || loading}
        aria-label={
          loading ? t("paiement.redirection") : t("paiement.payerMonCash")
        }
        style={{ backgroundImage: MONCASH_BUTTON_GRADIENT }}
        className="group relative w-full h-[56px] min-h-[56px] rounded-full overflow-hidden border border-white/25 text-white flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.40),inset_0_-1px_0_rgba(0,0,0,0.28),0_14px_30px_-10px_rgba(214,0,42,0.52)] hover:brightness-105 hover:-translate-y-0.5 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.48),inset_0_-1px_0_rgba(0,0,0,0.32),0_18px_36px_-8px_rgba(230,0,45,0.68)] active:scale-[0.985] disabled:opacity-65 disabled:cursor-not-allowed disabled:hover:translate-y-0 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff4d6d] focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian"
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
          <span className="relative z-10 inline-flex items-center justify-center gap-2.5 px-5 font-sans font-semibold text-sm sm:text-base text-white">
            <span
              className="w-4 h-4 border-2 border-white/35 border-t-white rounded-full animate-spin shrink-0"
              aria-hidden="true"
            />
            <span>{t("paiement.redirection")}</span>
          </span>
        ) : (
          <MonCashMark
            size="lg"
            seamless
            className="relative z-10 transition-transform duration-200 group-hover:scale-[1.02]"
          />
        )}
      </button>

      <div className="space-y-2 pt-0.5">
        <p className="font-sans text-xs font-medium text-slate-800 dark:text-ice-white/80 leading-snug">
          {t("paiement.uniquePaiement")}
        </p>
        <p className="font-sans text-xs text-slate-700 dark:text-zinc-300 leading-relaxed">
          {t("paiement.redirectionDetail")}
        </p>
        <ul className="pt-2 border-t border-[var(--border-faint)] space-y-1.5 text-xs text-slate-700 dark:text-zinc-300">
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
      </div>
    </div>
  );
}

export default MonCashPayButton;
