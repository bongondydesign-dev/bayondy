"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Calculator,
  CheckCircle2,
  FileText,
  PlayCircle,
  Trash2,
} from "lucide-react";
import { adminFetch } from "@/lib/admin/apiClient";
import {
  computeTotalLessonsDuration,
  groupLessonsByModule,
  slugifyCourseText,
} from "@/lib/admin/courseHelpers";
import { CoverImageField } from "@/components/admin/CoverImageField";
import { CourseCardPreview } from "@/components/admin/CourseCardPreview";
import {
  CourseCurriculumBuilder,
  type CurriculumLesson,
} from "@/components/admin/CourseCurriculumBuilder";
import { CourseDescriptionEditor } from "@/components/admin/CourseDescriptionEditor";
import { DeleteCourseDialog } from "@/components/admin/DeleteCourseDialog";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface AdminCourse {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  level: string;
  language: string;
  status: "draft" | "published";
  durationMinutes: number;
  coverUrl: string | null;
  priceUSD: number | null;
  priceHTG: number | null;
  lessonsCount: number;
}

function FieldGroup({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="font-mono text-xs font-medium uppercase tracking-wider text-slate-700 dark:text-ice-white/65 block">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-slate-600 dark:text-ice-white/50">{hint}</p>}
    </div>
  );
}

function inputClass() {
  return "w-full px-4 py-3 rounded-xl bg-white dark:bg-[var(--surface-well)] shadow-2xs dark:shadow-none border border-[var(--border-strong)] text-ice-white placeholder:text-slate-600 dark:placeholder:text-ice-white/40 text-base sm:text-sm font-sans focus:outline-none focus:ring-2 focus:ring-brand-light focus:border-transparent transition-colors min-h-[48px]";
}

function SectionPanel({
  step,
  title,
  action,
  children,
}: {
  step: string;
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="p-5 sm:p-6 rounded-2xl bg-deep-navy border border-[var(--border-subtle)] shadow-[var(--card-shadow)] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-faint)] pb-3.5">
        <div className="flex items-center gap-3">
          <span className="w-7 h-7 rounded-lg bg-[var(--surface-well)] border border-[var(--border-subtle)] font-mono text-xs font-semibold text-brand-light tabular-nums flex items-center justify-center shrink-0">
            {step}
          </span>
          <h2 className="font-display font-semibold text-ice-white text-base">
            {title}
          </h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function AdminFormationDetailContent() {
  const { t, localize } = useI18n();
  const params = useParams<{ id: string }>();
  const id = params.id;
  const isNew = id === "new";
  const router = useRouter();

  const [course, setCourse] = useState<AdminCourse | null>(null);
  const [lessons, setLessons] = useState<CurriculumLesson[]>([]);
  const [loading, setLoading] = useState(!isNew);
  const [justCreated, setJustCreated] = useState(false);
  const [activeTab, setActiveTab] = useState<"curriculum" | "details">(
    isNew ? "details" : "curriculum"
  );

  const [form, setForm] = useState({
    slug: "",
    title: "",
    shortDescription: "",
    description: "",
    level: "debutant",
    language: "ht",
    status: "draft" as "draft" | "published",
    durationMinutes: 0,
    coverUrl: "",
    priceUSD: "",
    priceHTG: "",
  });
  const [slugTouched, setSlugTouched] = useState(false);

  const [saving, setSaving] = useState(false);
  const [courseErrors, setCourseErrors] = useState<string[]>([]);
  const [courseSuccess, setCourseSuccess] = useState(false);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingCourse, setDeletingCourse] = useState(false);
  const [deleteCourseError, setDeleteCourseError] = useState<string | null>(null);

  const moduleGroups = useMemo(() => groupLessonsByModule(lessons), [lessons]);
  const totalLessonsDuration = useMemo(
    () => computeTotalLessonsDuration(lessons),
    [lessons]
  );

  const loadCourse = useCallback(async () => {
    if (isNew) return;
    try {
      const res = await adminFetch(`/api/admin/courses/${id}`);
      if (!res.ok) return;
      const data = (await res.json()) as {
        course: AdminCourse;
        lessons: CurriculumLesson[];
      };
      setCourse(data.course);
      setLessons(data.lessons.filter((l) => !l.archived));
      setForm({
        slug: data.course.slug,
        title: data.course.title,
        shortDescription: data.course.shortDescription,
        description: data.course.description,
        level: data.course.level,
        language: data.course.language,
        status: data.course.status,
        durationMinutes: data.course.durationMinutes,
        coverUrl: data.course.coverUrl ?? "",
        priceUSD: data.course.priceUSD !== null ? String(data.course.priceUSD) : "",
        priceHTG: data.course.priceHTG !== null ? String(data.course.priceHTG) : "",
      });
    } catch {
      // Ignorer erreur de refresh silencieux
    }
  }, [id, isNew]);

  useEffect(() => {
    if (isNew) return;
    let cancelled = false;
    async function init() {
      try {
        const res = await adminFetch(`/api/admin/courses/${id}`);
        if (!res.ok) {
          if (!cancelled) setLoading(false);
          return;
        }
        const data = (await res.json()) as {
          course: AdminCourse;
          lessons: CurriculumLesson[];
        };
        if (!cancelled) {
          const activeLessons = data.lessons.filter((l) => !l.archived);
          setCourse(data.course);
          setLessons(activeLessons);
          setForm({
            slug: data.course.slug,
            title: data.course.title,
            shortDescription: data.course.shortDescription,
            description: data.course.description,
            level: data.course.level,
            language: data.course.language,
            status: data.course.status,
            durationMinutes: data.course.durationMinutes,
            coverUrl: data.course.coverUrl ?? "",
            priceUSD: data.course.priceUSD !== null ? String(data.course.priceUSD) : "",
            priceHTG: data.course.priceHTG !== null ? String(data.course.priceHTG) : "",
          });
          if (
            typeof window !== "undefined" &&
            new URLSearchParams(window.location.search).get("created") === "1"
          ) {
            setJustCreated(true);
            setActiveTab("curriculum");
          }
        }
      } catch {
        // Ignorer
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    init();
    return () => {
      cancelled = true;
    };
  }, [id, isNew]);

  const handleTitleChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      title: value,
      slug: isNew && !slugTouched ? slugifyCourseText(value, 80) : prev.slug,
    }));
  };

  const saveCourse = async () => {
    setSaving(true);
    setCourseErrors([]);
    setCourseSuccess(false);

    const normalizedSlug = slugifyCourseText(form.slug.trim() || form.title.trim(), 80);

    const payload: Record<string, unknown> = {
      title: form.title,
      shortDescription: form.shortDescription,
      description: form.description,
      level: form.level,
      language: form.language,
      status: form.status,
      durationMinutes: parseInt(String(form.durationMinutes), 10) || 0,
      coverUrl: form.coverUrl.trim() || null,
      priceUSD: form.priceUSD !== "" ? parseFloat(form.priceUSD) : null,
      priceHTG: form.priceHTG !== "" ? parseFloat(form.priceHTG) : null,
    };
    if (isNew && normalizedSlug) payload.slug = normalizedSlug;

    try {
      let res: Response;
      if (isNew) {
        res = await adminFetch("/api/admin/courses", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const data = (await res.json()) as { id: string };
          setJustCreated(true);
          router.replace(`/admin/formations/${data.id}?created=1`);
          return;
        }
      } else {
        res = await adminFetch(`/api/admin/courses/${id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          setCourseSuccess(true);
          await loadCourse();
          return;
        }
      }
      const data = (await res.json().catch(() => null)) as {
        errors?: string[];
        error?: string;
      } | null;
      setCourseErrors(
        data && Array.isArray(data.errors)
          ? data.errors
          : [data?.error ?? t("admin.erreurServeur")]
      );
    } catch {
      setCourseErrors([t("admin.erreurServeur")]);
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async () => {
    if (!course) return;
    setSaving(true);
    setCourseErrors([]);
    const newStatus = course.status === "published" ? "draft" : "published";
    try {
      const res = await adminFetch(`/api/admin/courses/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) {
        const data = await res.json();
        setCourseErrors([data.error ?? t("admin.erreurServeur")]);
      } else {
        await loadCourse();
      }
    } catch {
      setCourseErrors([t("admin.erreurServeur")]);
    } finally {
      setSaving(false);
    }
  };

  const confirmDeleteCourse = async () => {
    if (isNew || !course) return;
    setDeletingCourse(true);
    setDeleteCourseError(null);
    try {
      const res = await adminFetch(`/api/admin/courses/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setDeleteCourseError(data?.error ?? t("admin.formations.erreurSuppression"));
        return;
      }
      router.replace("/admin/formations");
    } catch {
      setDeleteCourseError(t("admin.formations.erreurSuppression"));
    } finally {
      setDeletingCourse(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-[var(--surface-subtle)] rounded-xl w-64" />
        <div className="h-48 bg-deep-navy rounded-2xl border border-[var(--border-subtle)]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Fil d'Ariane + En-tête */}
      <div className="space-y-3">
        <Link
          href="/admin/formations"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-mono text-slate-600 dark:text-ice-white/65 hover:text-brand-light transition-colors"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t("admin.formations.retourListe")}</span>
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-ice-white truncate">
              {isNew ? t("admin.formations.nouvelle") : course?.title ?? ""}
            </h1>
            {course && (
              <div className="flex items-center gap-2 mt-1 flex-wrap font-mono text-xs">
                <span
                  className={
                    course.status === "published"
                      ? "text-emerald-700 dark:text-emerald-300 font-semibold"
                      : "text-slate-600 dark:text-ice-white/60 font-medium"
                  }
                >
                  {course.status === "published"
                    ? t("admin.statut.publie")
                    : t("admin.statut.brouillon")}
                </span>
                <span aria-hidden="true" className="text-slate-600 dark:text-ice-white/30">
                  ·
                </span>
                <span className="text-slate-600 dark:text-ice-white/55">/{course.slug}</span>
              </div>
            )}
          </div>

          {!isNew && course && (
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {lessons.length > 0 && (
                <Link
                  href={localize(`/mes-formations/${course.slug}`)}
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full bg-white dark:bg-[var(--surface-elevated)] shadow-2xs dark:shadow-none border border-[var(--border-strong)] text-slate-800 dark:text-ice-white/90 hover:text-brand-light hover:border-brand/50 font-sans font-medium text-sm transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light"
                >
                  <PlayCircle className="w-4 h-4 text-brand-light shrink-0" aria-hidden="true" />
                  <span>{t("catalogue.boutonAcceder")}</span>
                </Link>
              )}
              <button
                type="button"
                onClick={toggleStatus}
                disabled={saving}
                className={`shrink-0 min-h-[44px] px-5 py-2 rounded-full font-sans font-semibold text-sm transition-all duration-200 disabled:opacity-50 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light ${
                  course.status === "published"
                    ? "bg-white dark:bg-[var(--surface-elevated)] shadow-2xs dark:shadow-none border border-[var(--border-strong)] text-slate-800 dark:text-ice-white/85 hover:border-brand/40"
                    : "bg-brand text-[var(--brand-fg)] hover:bg-brand-dark dark:hover:bg-brand-light"
                }`}
              >
                {saving
                  ? t("admin.enregistrement")
                  : course.status === "published"
                  ? t("admin.formations.depublier")
                  : t("admin.formations.publier")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setDeleteCourseError(null);
                  setDeleteDialogOpen(true);
                }}
                disabled={saving || deletingCourse}
                className="shrink-0 inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/25 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20 font-sans font-medium text-sm transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
              >
                <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t("admin.formations.supprimer")}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {isNew ? (
        <div className="p-4 rounded-2xl bg-[var(--surface-well)] border border-[var(--border-subtle)] text-slate-700 dark:text-ice-white/80 text-sm">
          {t("admin.formations.creationNote")}
        </div>
      ) : (
        justCreated && (
          <div className="p-4 rounded-2xl bg-[var(--surface-active)] dark:bg-brand/10 border border-[var(--home-orange-vivid)]/40 dark:border-brand/30 text-ice-white text-sm flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-brand-light shrink-0" aria-hidden="true" />
            <span>{t("admin.formations.creeeBanniere")}</span>
          </div>
        )
      )}

      {/* Onglets de travail pour une formation existante */}
      {!isNew && (
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl sm:rounded-full bg-white dark:bg-[var(--surface-elevated)] border border-[var(--border-strong)] shadow-2xs dark:shadow-none"
          role="tablist"
          aria-label={course?.title || t("admin.formations.titre")}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "curriculum"}
            onClick={() => setActiveTab("curriculum")}
            className={`min-h-[42px] px-4 py-2 rounded-full font-sans text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light ${
              activeTab === "curriculum"
                ? "bg-[#12141B] text-white dark:bg-brand dark:text-[var(--brand-fg)] font-semibold"
                : "text-slate-700 dark:text-ice-white/70 hover:text-ice-white"
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t("admin.formations.ongletProgramme")}</span>
            <span className="font-mono text-[11px] opacity-80 tabular-nums">
              ({moduleGroups.length}/{lessons.length})
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "details"}
            onClick={() => setActiveTab("details")}
            className={`min-h-[42px] px-4 py-2 rounded-full font-sans text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light ${
              activeTab === "details"
                ? "bg-[#12141B] text-white dark:bg-brand dark:text-[var(--brand-fg)] font-semibold"
                : "text-slate-700 dark:text-ice-white/70 hover:text-ice-white"
            }`}
          >
            <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t("admin.formations.ongletFiche")}</span>
          </button>
        </div>
      )}

      {/* Vue Programme & Leçons groupée par module */}
      {!isNew && activeTab === "curriculum" && (
        <CourseCurriculumBuilder
          courseId={id}
          lessons={lessons}
          autoOpenFirstForm={justCreated}
          onRefresh={loadCourse}
          onLessonSaved={() => setJustCreated(false)}
        />
      )}

      {/* Vue Fiche & Description structurée en 4 sections + aperçu catalogue */}
      {(isNew || activeTab === "details") && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            {courseErrors.length > 0 && (
              <div className="p-4 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-300 text-xs space-y-1">
                {courseErrors.map((e, i) => (
                  <div key={i}>{e}</div>
                ))}
              </div>
            )}
            {courseSuccess && (
              <div className="p-4 rounded-xl bg-[var(--surface-active)] dark:bg-brand/15 border border-[var(--home-orange-vivid)]/40 dark:border-brand/30 text-brand-light text-xs font-medium">
                {t("admin.formations.succesEnregistrement")}
              </div>
            )}

            <SectionPanel step="01" title={t("admin.formations.sectionIdentite")}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className={isNew ? "" : "sm:col-span-2"}>
                  <FieldGroup label={t("admin.formations.champTitre")}>
                    <input
                      className={inputClass()}
                      value={form.title}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      placeholder={t("admin.formations.champTitrePlaceholder")}
                    />
                  </FieldGroup>
                </div>

                {isNew && (
                  <FieldGroup
                    label={t("admin.formations.champSlug")}
                    hint={t("admin.formations.champSlugHint")}
                  >
                    <input
                      className={inputClass()}
                      value={form.slug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        setForm((p) => ({
                          ...p,
                          slug: slugifyCourseText(e.target.value, 80),
                        }));
                      }}
                      placeholder={t("admin.formations.champSlugPlaceholder")}
                    />
                  </FieldGroup>
                )}

                <FieldGroup label={t("admin.formations.champNiveau")}>
                  <select
                    className={inputClass()}
                    value={form.level}
                    onChange={(e) => setForm((p) => ({ ...p, level: e.target.value }))}
                  >
                    <option value="debutant">{t("catalogue.niveaux.debutant")}</option>
                    <option value="intermediaire">
                      {t("catalogue.niveaux.intermediaire")}
                    </option>
                    <option value="avance">{t("catalogue.niveaux.avance")}</option>
                  </select>
                </FieldGroup>

                <FieldGroup label={t("admin.formations.champLangue")}>
                  <select
                    className={inputClass()}
                    value={form.language}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, language: e.target.value }))
                    }
                  >
                    <option value="ht">{t("catalogue.langues.ht")}</option>
                    <option value="fr">{t("catalogue.langues.fr")}</option>
                    <option value="en">{t("catalogue.langues.en")}</option>
                  </select>
                </FieldGroup>
              </div>
            </SectionPanel>

            <SectionPanel step="02" title={t("admin.formations.sectionDescription")}>
              <CourseDescriptionEditor
                shortDescription={form.shortDescription}
                description={form.description}
                onShortDescriptionChange={(value) =>
                  setForm((p) => ({ ...p, shortDescription: value }))
                }
                onDescriptionChange={(value) =>
                  setForm((p) => ({ ...p, description: value }))
                }
              />
            </SectionPanel>

            <SectionPanel
              step="03"
              title={t("admin.formations.sectionTarifs")}
              action={
                !isNew && totalLessonsDuration > 0 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        durationMinutes: totalLessonsDuration,
                      }))
                    }
                    className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[var(--surface-well)] border border-[var(--border-subtle)] hover:border-brand/40 text-xs font-sans font-medium text-brand-light inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Calculator className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {t("admin.formations.calculerDuree")} ({totalLessonsDuration} min)
                    </span>
                  </button>
                ) : undefined
              }
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <FieldGroup label={t("admin.formations.champDuree")}>
                  <input
                    type="number"
                    className={inputClass()}
                    value={form.durationMinutes}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        durationMinutes: parseInt(e.target.value, 10) || 0,
                      }))
                    }
                    min={0}
                  />
                </FieldGroup>
                <FieldGroup label={t("admin.formations.champPrixHTG")}>
                  <input
                    type="number"
                    step="1"
                    className={inputClass()}
                    value={form.priceHTG}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, priceHTG: e.target.value }))
                    }
                    placeholder={t("admin.formations.champPrixPlaceholder")}
                    min={0}
                  />
                </FieldGroup>
                <FieldGroup label={t("admin.formations.champPrixUSD")}>
                  <input
                    type="number"
                    step="0.01"
                    className={inputClass()}
                    value={form.priceUSD}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, priceUSD: e.target.value }))
                    }
                    placeholder={t("admin.formations.champPrixPlaceholder")}
                    min={0}
                  />
                </FieldGroup>
              </div>
            </SectionPanel>

            <SectionPanel step="04" title={t("admin.formations.sectionCouverture")}>
              <CoverImageField
                courseId={isNew ? undefined : id}
                value={form.coverUrl}
                courseTitle={form.title}
                onChange={(nextUrl) => setForm((p) => ({ ...p, coverUrl: nextUrl }))}
                onPersisted={async () => {
                  await loadCourse();
                }}
              />
            </SectionPanel>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={saveCourse}
                disabled={saving}
                className="min-h-[48px] px-7 py-3 rounded-full bg-brand text-[var(--brand-fg)] font-sans font-semibold text-sm hover:bg-brand-dark dark:hover:bg-brand-light disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light"
              >
                {saving ? t("admin.enregistrement") : t("admin.enregistrer")}
              </button>
            </div>
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-6">
            <CourseCardPreview
              title={form.title}
              shortDescription={form.shortDescription}
              description={form.description}
              level={form.level}
              language={form.language}
              coverUrl={form.coverUrl}
              durationMinutes={form.durationMinutes}
              modulesCount={moduleGroups.length}
              lessonsCount={lessons.length}
              priceUSD={form.priceUSD}
              priceHTG={form.priceHTG}
            />
          </aside>
        </div>
      )}

      {!isNew && course && (
        <DeleteCourseDialog
          open={deleteDialogOpen}
          courseTitle={course.title}
          deleting={deletingCourse}
          error={deleteCourseError}
          onCancel={() => {
            if (!deletingCourse) {
              setDeleteDialogOpen(false);
              setDeleteCourseError(null);
            }
          }}
          onConfirm={confirmDeleteCourse}
        />
      )}
    </div>
  );
}

export default function AdminFormationDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 animate-pulse">
          <div className="h-8 bg-[var(--surface-subtle)] rounded-xl w-64" />
          <div className="h-48 bg-deep-navy rounded-2xl border border-[var(--border-subtle)]" />
        </div>
      }
    >
      <AdminFormationDetailContent />
    </Suspense>
  );
}
