"use client";

import React from "react";
import { ArrowRight, BookOpen, Clock, PlayCircle } from "lucide-react";
import { CoverImage } from "@/components/ui/CoverImage";
import { PriceTag } from "@/components/course/PriceTag";
import { formatDuration } from "@/lib/courses/format";
import { extractCourseExcerpt } from "@/lib/courses/description";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface CourseCardPreviewProps {
  title: string;
  shortDescription: string;
  description: string;
  level: string;
  language: string;
  coverUrl: string;
  durationMinutes: number;
  modulesCount: number;
  lessonsCount: number;
  priceUSD: string;
  priceHTG: string;
}

export function CourseCardPreview({
  title,
  shortDescription,
  description,
  level,
  language,
  coverUrl,
  durationMinutes,
  modulesCount,
  lessonsCount,
  priceUSD,
  priceHTG,
}: CourseCardPreviewProps) {
  const { lang, t } = useI18n();

  const parsedUSD = priceUSD !== "" ? parseFloat(priceUSD) : null;
  const parsedHTG = priceHTG !== "" ? parseFloat(priceHTG) : null;
  const safeUSD = parsedUSD !== null && Number.isFinite(parsedUSD) ? parsedUSD : null;
  const safeHTG = parsedHTG !== null && Number.isFinite(parsedHTG) ? parsedHTG : null;

  const durationText = formatDuration(durationMinutes);
  const levelLabel = level ? t(`catalogue.niveaux.${level}`) : "";
  const languageLabel = language ? t(`catalogue.coursEnLangue.${language}`) : "";
  const excerpt = extractCourseExcerpt(shortDescription, description, 145);

  return (
    <div className="space-y-3">
      <p className="font-mono text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-ice-white/60">
        {t("admin.formations.apercuCarte")}
      </p>

      <div className="rounded-2xl bg-deep-navy border border-[var(--border-subtle)] shadow-[var(--card-shadow)] overflow-hidden">
        <div className="border-b border-[var(--border-subtle)]">
          <CoverImage
            src={coverUrl.trim() || null}
            alt={title || t("admin.formations.champTitrePlaceholder")}
            sizes="(max-width: 1024px) 100vw, 360px"
            accent="ion"
            symbolSize={48}
          />
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-2">
            {(levelLabel || languageLabel) && (
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate-600 dark:text-ice-white/60 flex flex-wrap items-center gap-x-2 gap-y-1 font-medium">
                {levelLabel && (
                  <span className="text-brand-light font-semibold">{levelLabel}</span>
                )}
                {levelLabel && languageLabel && <span aria-hidden="true">·</span>}
                {languageLabel && <span>{languageLabel}</span>}
              </p>
            )}

            <h3 className="font-display font-bold text-lg text-ice-white line-clamp-2 leading-snug">
              {title.trim() || t("admin.formations.champTitrePlaceholder")}
            </h3>

            {excerpt ? (
              <p className="font-sans text-sm text-slate-700 dark:text-ice-white/70 line-clamp-2 leading-relaxed">
                {excerpt}
              </p>
            ) : (
              <p className="font-sans text-sm text-slate-600 dark:text-ice-white/45 line-clamp-2 italic">
                {t("admin.formations.champCourteDescriptionPlaceholder")}
              </p>
            )}

            {(modulesCount > 0 || lessonsCount > 0 || durationText) && (
              <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-slate-600 dark:text-ice-white/65 tabular-nums">
                {modulesCount > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-brand-light shrink-0" aria-hidden="true" />
                    <span>
                      {modulesCount}{" "}
                      {modulesCount > 1
                        ? t("catalogue.modules")
                        : t("catalogue.moduleSingulier")}
                    </span>
                  </span>
                )}
                {lessonsCount > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <PlayCircle className="w-3.5 h-3.5 text-brand-light shrink-0" aria-hidden="true" />
                    <span>
                      {lessonsCount}{" "}
                      {lessonsCount > 1
                        ? t("catalogue.lecons")
                        : t("catalogue.leconSingulier")}
                    </span>
                  </span>
                )}
                {durationText && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-brand-light shrink-0" aria-hidden="true" />
                    <span>{durationText}</span>
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
            <PriceTag
              priceUSD={safeUSD}
              priceHTG={safeHTG}
              size="sm"
              lang={lang}
            />
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-b from-[#D93805] to-brand-dark dark:from-[#FF5E24] dark:to-brand text-[var(--brand-fg)] text-xs font-semibold whitespace-nowrap shrink-0">
              <span>{t("catalogue.gadeFormasyon")}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CourseCardPreview;
