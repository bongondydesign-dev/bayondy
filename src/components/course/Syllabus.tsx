"use client";

import React, { useState } from "react";
import { ChevronDown, PlayCircle } from "lucide-react";
import type { SyllabusModule } from "@/types/firestore";
import { t } from "@/lib/i18n";
import { AppLang, DEFAULT_APP_LANG } from "@/lib/i18n/config";

interface SyllabusProps {
  syllabus: SyllabusModule[];
  lang?: AppLang;
  previewLessonTitles?: string[];
}

export function Syllabus({
  syllabus,
  lang = DEFAULT_APP_LANG,
  previewLessonTitles = [],
}: SyllabusProps) {
  const [openIndices, setOpenIndices] = useState<Set<number>>(() => new Set([0]));

  if (!syllabus || syllabus.length === 0) {
    return null;
  }

  const totalLessons = syllabus.reduce(
    (sum, mod) => sum + (mod.lessons?.length || 0),
    0
  );
  const allOpen = openIndices.size >= syllabus.length;

  const toggleModule = (modIdx: number) => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(modIdx)) next.delete(modIdx);
      else next.add(modIdx);
      return next;
    });
  };

  const toggleAll = () => {
    if (allOpen) {
      setOpenIndices(new Set());
    } else {
      setOpenIndices(new Set(syllabus.map((_, idx) => idx)));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
        <div className="space-y-0.5">
          <h2 className="font-display font-semibold text-xl sm:text-2xl text-ice-white">
            {t("catalogue.programme", lang)}
          </h2>
          <p className="font-mono text-xs text-slate-700 dark:text-zinc-300 tabular-nums">
            {syllabus.length}{" "}
            {syllabus.length > 1
              ? t("catalogue.modules", lang)
              : t("catalogue.moduleSingulier", lang)}
            {" · "}
            {totalLessons}{" "}
            {totalLessons > 1
              ? t("catalogue.lecons", lang)
              : t("catalogue.leconSingulier", lang)}
          </p>
        </div>

        {syllabus.length > 1 && (
          <button
            type="button"
            onClick={toggleAll}
            className="min-h-[44px] px-3.5 py-1.5 rounded-xl bg-white dark:bg-[var(--surface-well)] border border-[var(--border-strong)] dark:border-[var(--border-subtle)] text-xs font-sans font-medium text-slate-800 dark:text-zinc-200 hover:text-brand-light hover:border-brand/40 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light"
          >
            {allOpen
              ? t("catalogue.toutReplier", lang)
              : t("catalogue.toutDeplier", lang)}
          </button>
        )}
      </div>

      <div className="space-y-3">
        {syllabus.map((mod, modIdx) => {
          const lessonCount = mod.lessons?.length || 0;
          const isOpen = openIndices.has(modIdx);
          return (
            <div
              key={`mod-${modIdx}`}
              className={`rounded-2xl surface-glass border overflow-hidden transition-colors duration-200 ${
                isOpen
                  ? "border-[var(--home-orange-vivid)]/45"
                  : "border-[var(--border-subtle)]"
              }`}
            >
              <button
                type="button"
                onClick={() => toggleModule(modIdx)}
                aria-expanded={isOpen}
                className="w-full flex items-center justify-between p-4 sm:p-5 text-left cursor-pointer min-h-[48px] hover:bg-[var(--surface-well)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light transition-colors"
              >
                <div className="flex items-center gap-3 pr-2 min-w-0">
                  <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-[var(--surface-well)] border border-[var(--border-subtle)] flex items-center justify-center font-mono text-xs font-semibold text-brand-light tabular-nums">
                    {String(modIdx + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <span className="font-sans font-semibold text-sm sm:text-base text-ice-white block leading-snug break-words">
                      {mod.title}
                    </span>
                    <span className="font-mono text-[11px] text-slate-700 dark:text-zinc-300 sm:hidden tabular-nums">
                      {lessonCount}{" "}
                      {lessonCount > 1
                        ? t("catalogue.lecons", lang)
                        : t("catalogue.leconSingulier", lang)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="font-mono text-xs text-slate-700 dark:text-zinc-300 hidden sm:inline tabular-nums">
                    {lessonCount}{" "}
                    {lessonCount > 1
                      ? t("catalogue.lecons", lang)
                      : t("catalogue.leconSingulier", lang)}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-700 dark:text-zinc-300 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-brand-light" : ""
                    }`}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </div>
              </button>

              {isOpen && (
                <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-1 border-t border-[var(--border-faint)] bg-[var(--surface-well)]">
                  <ul className="divide-y divide-[var(--border-faint)]">
                    {mod.lessons?.map((lesson, lessonIdx) => {
                      const normalizedTitle = (lesson.title || "").trim().toLowerCase();
                      const isPreview =
                        normalizedTitle.length > 0 &&
                        previewLessonTitles.some(
                          (pt) => pt.trim().toLowerCase() === normalizedTitle
                        );
                      return (
                        <li
                          key={`mod-${modIdx}-l-${lessonIdx}`}
                          className="py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-3 text-sm text-slate-800 dark:text-zinc-200"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <span className="flex-shrink-0 w-6 h-6 rounded-md bg-white dark:bg-[var(--surface-subtle)] border border-[var(--border-subtle)] flex items-center justify-center text-slate-700 dark:text-zinc-300 font-mono text-[11px] font-medium tabular-nums">
                              {String(lessonIdx + 1).padStart(2, "0")}
                            </span>
                            <span className="font-sans leading-snug break-words">
                              {lesson.title}
                            </span>
                          </div>
                          {isPreview && (
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-brand-light shrink-0 whitespace-nowrap pl-9 sm:pl-0">
                              <PlayCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span>{t("lecteur.apercuGratuitBadge", lang)}</span>
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
