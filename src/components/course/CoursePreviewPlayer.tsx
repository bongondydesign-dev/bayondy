"use client";

import React from "react";
import { ArrowDown } from "lucide-react";
import type { PublicPreviewLesson } from "@/types/firestore";
import { CoverImage } from "@/components/ui/CoverImage";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface CoursePreviewPlayerProps {
  courseTitle: string;
  coverUrl: string | null;
  previewLessons?: PublicPreviewLesson[];
}

export function CoursePreviewPlayer({
  courseTitle,
  coverUrl,
}: CoursePreviewPlayerProps) {
  const { t } = useI18n();

  return (
    <div className="space-y-3">
      <CoverImage
        src={coverUrl}
        alt={`${t("catalogue.couvertureAlt")} ${courseTitle}`}
        priority
        sizes="(max-width: 1024px) 100vw, 800px"
        className="rounded-2xl border border-[var(--border-subtle)] shadow-[var(--card-shadow)]"
        accent="ion"
        symbolSize={72}
        showBrandCaption
      />

      <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl surface-glass border border-[var(--border-subtle)]">
        <span className="font-sans text-xs sm:text-sm font-medium text-slate-800 dark:text-ice-white/80 truncate min-w-0">
          {courseTitle}
        </span>
        <a
          href="#programme"
          className="min-h-[44px] px-3.5 py-2 rounded-lg bg-white dark:bg-[var(--surface-well)] hover:bg-[var(--surface-well)] dark:hover:bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-xs font-sans font-semibold text-brand-light inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
        >
          <span>{t("catalogue.programme")}</span>
          <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
