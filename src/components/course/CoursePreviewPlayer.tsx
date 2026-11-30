"use client";

import React from "react";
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
  );
}
