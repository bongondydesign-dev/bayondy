"use client";

import React, { useMemo, useState } from "react";
import { motion } from "motion/react";
import { LayoutGrid, List, RotateCcw, Search } from "lucide-react";
import type { CourseLanguage, CourseLevel, PublicCourse } from "@/types/firestore";
import {
  extractCatalogFilterOptions,
  filterCatalogCourses,
  type CatalogSortOption,
} from "@/lib/courses/catalog";
import { CourseCard } from "./CourseCard";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface CourseFiltersProps {
  courses: PublicCourse[];
}

export function CourseFilters({ courses }: CourseFiltersProps) {
  const { t } = useI18n();
  const [selectedLevel, setSelectedLevel] = useState<CourseLevel | "all">("all");
  const [selectedLanguage, setSelectedLanguage] = useState<CourseLanguage | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOption, setSortOption] = useState<CatalogSortOption>("default");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const { levels, languages } = useMemo(
    () => extractCatalogFilterOptions(courses),
    [courses]
  );

  const filteredCourses = useMemo(
    () =>
      filterCatalogCourses(
        courses,
        selectedLevel,
        selectedLanguage,
        searchQuery,
        sortOption
      ),
    [courses, selectedLevel, selectedLanguage, searchQuery, sortOption]
  );

  const hasActiveFilter =
    selectedLevel !== "all" ||
    selectedLanguage !== "all" ||
    searchQuery.trim().length > 0;

  const handleReset = () => {
    setSelectedLevel("all");
    setSelectedLanguage("all");
    setSearchQuery("");
    setSortOption("default");
  };

  return (
    <div className="space-y-8">
      {/* Barre de recherche, tri, vue et filtres */}
      <section
        aria-label={`${t("catalogue.filtreNiveau")} / ${t("catalogue.filtreLangue")}`}
        className="rounded-2xl surface-glass border border-[var(--border-subtle)] p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 min-w-0">
            <Search
              className="w-4 h-4 text-slate-600 dark:text-ice-white/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("catalogue.rechercher")}
              aria-label={t("catalogue.rechercher")}
              className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-white dark:bg-[var(--surface-well)] border border-[var(--border-strong)] dark:border-[var(--border-subtle)] text-ice-white placeholder:text-slate-600 dark:placeholder:text-ice-white/45 font-sans text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-light"
            />
          </div>

          <div className="flex items-center justify-between gap-2.5 shrink-0">
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as CatalogSortOption)}
              aria-label={t("catalogue.triLabel")}
              className="flex-1 sm:flex-none min-w-0 min-h-[44px] px-3.5 py-2 rounded-xl bg-white dark:bg-[var(--surface-well)] border border-[var(--border-strong)] dark:border-[var(--border-subtle)] text-ice-white font-sans text-sm focus:outline-none focus:ring-2 focus:ring-brand-light cursor-pointer"
            >
              <option value="default">{t("catalogue.triDefaut")}</option>
              <option value="price-asc">{t("catalogue.triPrixCroissant")}</option>
              <option value="duration-desc">{t("catalogue.triDureeDesc")}</option>
              <option value="lessons-desc">{t("catalogue.triLeconsDesc")}</option>
            </select>

            <div
              className="inline-flex items-center p-1 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] shrink-0"
              role="group"
              aria-label={`${t("catalogue.vueGrille")} / ${t("catalogue.vueListe")}`}
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-pressed={viewMode === "grid"}
                aria-label={t("catalogue.vueGrille")}
                title={t("catalogue.vueGrille")}
                className={`min-h-[36px] min-w-[36px] px-2.5 py-1.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-sans font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light ${
                  viewMode === "grid"
                    ? "bg-[#0F1219] text-white dark:bg-brand dark:text-[var(--brand-fg)]"
                    : "text-slate-700 dark:text-ice-white/70 hover:text-ice-white"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">{t("catalogue.vueGrille")}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-pressed={viewMode === "list"}
                aria-label={t("catalogue.vueListe")}
                title={t("catalogue.vueListe")}
                className={`min-h-[36px] min-w-[36px] px-2.5 py-1.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-sans font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light ${
                  viewMode === "list"
                    ? "bg-[#0F1219] text-white dark:bg-brand dark:text-[var(--brand-fg)]"
                    : "text-slate-700 dark:text-ice-white/70 hover:text-ice-white"
                }`}
              >
                <List className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">{t("catalogue.vueListe")}</span>
              </button>
            </div>
          </div>
        </div>

        {(levels.length > 0 || languages.length > 0) && (
          <div className="pt-3 border-t border-[var(--border-faint)] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Filtre par niveau */}
            {levels.length > 0 && (
              <div className="min-w-0 flex flex-col sm:flex-row sm:items-center gap-2.5">
                <span className="font-mono text-xs font-medium uppercase tracking-wider text-slate-700 dark:text-ice-white/60 shrink-0">
                  {t("catalogue.filtreNiveau")}
                </span>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                  {(["all", ...levels] as Array<CourseLevel | "all">).map((level) => {
                    const isActive = selectedLevel === level;
                    const label =
                      level === "all"
                        ? t("catalogue.filtreTout")
                        : t(`catalogue.niveaux.${level}`);
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setSelectedLevel(level)}
                        aria-pressed={isActive}
                        className={`relative min-h-[42px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light ${
                          isActive
                            ? "border-transparent text-white dark:text-[var(--brand-fg)] font-semibold"
                            : "bg-[var(--surface-well)] dark:bg-[#141720] border-[var(--border-subtle)] dark:border-white/12 text-slate-700 dark:text-ice-white/75 hover:border-brand/55 hover:text-ice-white dark:hover:bg-[#1A1E29]"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="catalog-level-pill"
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-full bg-[#0F1219] dark:bg-brand shadow-sm"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Filtre par langue */}
            {languages.length > 0 && (
              <div className="min-w-0 flex flex-col sm:flex-row sm:items-center gap-2.5">
                <span className="font-mono text-xs font-medium uppercase tracking-wider text-slate-700 dark:text-ice-white/60 shrink-0">
                  {t("catalogue.filtreLangue")}
                </span>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                  {(["all", ...languages] as Array<CourseLanguage | "all">).map((language) => {
                    const isActive = selectedLanguage === language;
                    const label =
                      language === "all"
                        ? t("catalogue.filtreTout")
                        : t(`catalogue.langues.${language}`);
                    return (
                      <button
                        key={language}
                        type="button"
                        onClick={() => setSelectedLanguage(language)}
                        aria-pressed={isActive}
                        className={`relative min-h-[42px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light ${
                          isActive
                            ? "border-transparent text-white dark:text-[var(--brand-fg)] font-semibold"
                            : "bg-[var(--surface-well)] dark:bg-[#141720] border-[var(--border-subtle)] dark:border-white/12 text-slate-700 dark:text-ice-white/75 hover:border-brand/55 hover:text-ice-white dark:hover:bg-[#1A1E29]"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="catalog-language-pill"
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-full bg-[#0F1219] dark:bg-brand shadow-sm"
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Titre de section « Disponibles maintenant » */}
      <section id="disponibles" className="scroll-mt-24 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-baseline gap-3">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-ice-white tracking-tight">
              {t("catalogue.disponiblesMaintenant")}
            </h2>
            <span
              className="font-mono text-xs sm:text-sm text-brand-light tabular-nums"
              aria-label={`${filteredCourses.length}`}
            >
              {String(filteredCourses.length).padStart(2, "0")}
            </span>
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-2 text-xs font-sans font-medium text-slate-700 dark:text-ice-white/75 hover:text-brand-light transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t("catalogue.reinitialiserFiltres")}</span>
            </button>
          )}
        </div>

        {/* Grille ou Liste des formations filtrées */}
        {filteredCourses.length > 0 ? (
          <motion.div
            layout
            className={
              viewMode === "list"
                ? "flex flex-col gap-5"
                : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
            }
          >
            {filteredCourses.map((course) => (
              <CourseCard key={course.id} course={course} layout={viewMode} />
            ))}
          </motion.div>
        ) : (
          <div className="rounded-2xl surface-glass border border-[var(--border-subtle)] p-8 sm:p-10 text-center space-y-4">
            <p className="font-display font-semibold text-lg sm:text-xl text-ice-white">
              {t("catalogue.aucunResultat")}
            </p>
            <p className="font-sans text-sm sm:text-base text-slate-700 dark:text-ice-white/70 max-w-md mx-auto">
              {t("catalogue.aucunResultatDescription")}
            </p>
            {hasActiveFilter && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-gradient-to-b from-[#D93805] to-brand-dark dark:from-[#FF652E] dark:to-brand text-white text-sm font-semibold transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_6px_18px_-4px_var(--brand-glow)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>{t("catalogue.reinitialiserFiltres")}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default CourseFilters;
