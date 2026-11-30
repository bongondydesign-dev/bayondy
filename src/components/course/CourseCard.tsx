"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, PlayCircle } from "lucide-react";
import type { PublicCourse } from "@/types/firestore";
import { formatDuration } from "@/lib/courses/format";
import { extractCourseExcerpt } from "@/lib/courses/description";
import { PriceTag } from "./PriceTag";
import { CoverImage } from "@/components/ui/CoverImage";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface CourseCardProps {
  course: PublicCourse;
  layout?: "grid" | "list";
}

export function CourseCard({ course, layout = "grid" }: CourseCardProps) {
  const { lang, t, localize } = useI18n();
  const courseHref = localize(`/formations/${course.slug}`);
  const durationText = formatDuration(course.durationMinutes);
  const levelLabel = course.level ? t(`catalogue.niveaux.${course.level}`) : "";
  const courseLanguageLabel = course.language
    ? t(`catalogue.coursEnLangue.${course.language}`)
    : "";

  const modulesCount = Array.isArray(course.syllabus) ? course.syllabus.length : 0;
  const hasLessonsCount =
    typeof course.lessonsCount === "number" && course.lessonsCount > 0;

  const excerpt = extractCourseExcerpt(
    course.shortDescription,
    course.description,
    layout === "list" ? 210 : 145
  );

  const kickerParts = [levelLabel, courseLanguageLabel].filter(Boolean);
  const isList = layout === "list";

  return (
    <article
      className={`group relative flex flex-col ${
        isList ? "md:flex-row md:items-stretch" : "h-full"
      } rounded-2xl surface-glass border border-[var(--border-subtle)] hover:border-brand/50 hover:-translate-y-0.5 transition-all duration-200 overflow-hidden`}
    >
      <Link
        href={courseHref}
        tabIndex={-1}
        aria-hidden="true"
        className={`relative block overflow-hidden shrink-0 ${
          isList
            ? "md:w-72 lg:w-80 border-b md:border-b-0 md:border-r border-[var(--border-subtle)]"
            : "border-b border-[var(--border-subtle)]"
        }`}
      >
        <CoverImage
          src={course.coverUrl}
          alt={course.coverUrl ? `${t("catalogue.couvertureAlt")} ${course.title}` : ""}
          sizes={
            isList
              ? "(max-width: 768px) 100vw, 320px"
              : "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          }
          imageClassName="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          className={isList ? "md:h-full" : ""}
          accent="ion"
          symbolSize={56}
        />
      </Link>

      <div
        className={`flex-1 min-w-0 p-4 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5 ${
          isList ? "lg:flex-row lg:items-center lg:gap-8" : ""
        }`}
      >
        <div className="min-w-0 flex-1 space-y-2.5">
          {kickerParts.length > 0 && (
            <p className="font-mono text-[11px] uppercase tracking-wider text-slate-700 dark:text-zinc-300 flex flex-wrap items-center gap-x-2 gap-y-1 font-medium">
              {kickerParts.map((part, idx) => (
                <React.Fragment key={`${part}-${idx}`}>
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <span className={idx === 0 ? "text-brand-light font-semibold" : undefined}>
                    {part}
                  </span>
                </React.Fragment>
              ))}
            </p>
          )}

          <h3 className="font-display font-bold text-lg sm:text-xl text-ice-white group-hover:text-brand-light transition-colors tracking-tight line-clamp-2 leading-snug">
            <Link
              href={courseHref}
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light rounded-md"
            >
              {course.title}
            </Link>
          </h3>

          {excerpt && (
            <p
              className={`text-sm text-slate-700 dark:text-zinc-300 font-sans leading-relaxed ${
                isList ? "line-clamp-3" : "line-clamp-2"
              }`}
            >
              {excerpt}
            </p>
          )}

          {(modulesCount > 0 || hasLessonsCount || durationText) && (
            <div className="pt-1 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 font-mono text-xs text-slate-700 dark:text-zinc-300 tabular-nums">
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
              {hasLessonsCount && (
                <span className="inline-flex items-center gap-1.5">
                  <PlayCircle className="w-3.5 h-3.5 text-brand-light shrink-0" aria-hidden="true" />
                  <span>
                    {course.lessonsCount}{" "}
                    {course.lessonsCount > 1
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

        <div
          className={`pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3 ${
            isList
              ? "lg:pt-0 lg:border-t-0 lg:border-l lg:pl-7 lg:flex-col lg:items-end lg:justify-center lg:min-w-[210px] shrink-0"
              : ""
          }`}
        >
          <PriceTag
            priceUSD={course.priceUSD}
            priceHTG={course.priceHTG}
            size="sm"
            lang={lang}
          />

          <Link
            href={courseHref}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full bg-gradient-to-b from-[#D93805] to-brand-dark dark:from-[#FF7847] dark:to-brand hover:brightness-105 text-[var(--brand-fg)] text-xs sm:text-sm font-bold transition-all duration-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_6px_18px_-4px_var(--brand-glow)] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light"
            aria-label={`${t("catalogue.gadeFormasyon")} — ${course.title}`}
          >
            <span>{t("catalogue.gadeFormasyon")}</span>
            <ArrowRight
              className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
              strokeWidth={2.2}
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default CourseCard;
