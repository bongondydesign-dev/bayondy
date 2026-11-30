"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FolderPlus,
  Link2,
  Pencil,
  Plus,
  Video,
  X,
} from "lucide-react";
import { adminFetch } from "@/lib/admin/apiClient";
import {
  computeNextLessonOrder,
  computeOrderUpdatesForLessonInModule,
  computeOrderUpdatesForModuleMove,
  computeTotalLessonsDuration,
  groupLessonsByModule,
  slugifyCourseText,
} from "@/lib/admin/courseHelpers";
import { getLessonPlaybackInfo, parseLessonVideoInput } from "@/lib/video/lessonVideo";
import { useI18n } from "@/lib/i18n/I18nProvider";

export interface CurriculumLesson {
  id: string;
  courseId: string;
  moduleId: string;
  moduleTitle: string;
  title: string;
  order: number;
  youtubeVideoId: string;
  videoProvider?: "tiktok" | "youtube";
  videoId?: string;
  videoUrl?: string;
  durationMinutes: number;
  isFreePreview: boolean;
  archived: boolean;
  resources: Array<{ label: string; url: string }>;
}

interface CourseCurriculumBuilderProps {
  courseId: string;
  lessons: CurriculumLesson[];
  autoOpenFirstForm?: boolean;
  onRefresh: () => Promise<void>;
  onLessonSaved?: () => void;
}

function fieldInputClass(error?: boolean) {
  return `w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[var(--surface-well)] shadow-2xs dark:shadow-none border ${
    error ? "border-red-500 dark:border-red-400" : "border-[var(--border-strong)]"
  } text-ice-white placeholder:text-slate-600 dark:placeholder:text-ice-white/40 text-base sm:text-sm font-sans focus:outline-none focus:ring-2 focus:ring-brand-light focus:border-transparent transition-colors min-h-[46px]`;
}

function LessonFormPanel({
  courseId,
  initial,
  presetModule,
  forceNewModule,
  defaultOrder,
  existingModules,
  onSave,
  onCancel,
}: {
  courseId: string;
  initial?: CurriculumLesson;
  presetModule?: { moduleId: string; moduleTitle: string } | null;
  forceNewModule?: boolean;
  defaultOrder: number;
  existingModules: Array<{ moduleId: string; moduleTitle: string }>;
  onSave: (targetModuleKey: string) => Promise<void> | void;
  onCancel: () => void;
}) {
  const { t } = useI18n();
  const initialVideoSource =
    initial?.videoUrl || initial?.videoId || initial?.youtubeVideoId || "";

  const startModId = forceNewModule
    ? ""
    : initial?.moduleId ?? presetModule?.moduleId ?? existingModules[0]?.moduleId ?? "";
  const startModTitle = forceNewModule
    ? ""
    : initial?.moduleTitle ?? presetModule?.moduleTitle ?? existingModules[0]?.moduleTitle ?? "";

  const [form, setForm] = useState({
    moduleId: startModId,
    moduleTitle: startModTitle,
    title: initial?.title ?? "",
    order: initial?.order ?? defaultOrder,
    videoSource: initialVideoSource,
    durationMinutes: initial?.durationMinutes ?? 0,
  });
  const [moduleIdTouched, setModuleIdTouched] = useState(
    Boolean(initial?.moduleId || presetModule?.moduleId)
  );
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const parsedVideo = useMemo(() => {
    if (!form.videoSource.trim()) return null;
    return parseLessonVideoInput(form.videoSource);
  }, [form.videoSource]);

  const handleModuleTitleChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      moduleTitle: value,
      moduleId: moduleIdTouched
        ? prev.moduleId
        : slugifyCourseText(value, 80) || "modil-01",
    }));
  };

  const selectExistingModule = (mod: { moduleId: string; moduleTitle: string }) => {
    setModuleIdTouched(true);
    setForm((prev) => ({
      ...prev,
      moduleId: mod.moduleId,
      moduleTitle: mod.moduleTitle,
    }));
  };

  const save = async () => {
    setSaving(true);
    setErrors([]);

    const resolvedModuleId =
      form.moduleId.trim() || slugifyCourseText(form.moduleTitle, 80) || "modil-01";

    const payload = {
      moduleId: resolvedModuleId,
      moduleTitle: form.moduleTitle,
      title: form.title,
      order: form.order,
      videoSource: form.videoSource,
      durationMinutes: form.durationMinutes,
      isFreePreview: false,
    };

    try {
      let res: Response;
      if (initial) {
        res = await adminFetch(`/api/admin/lessons/${initial.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        res = await adminFetch(`/api/admin/courses/${courseId}/lessons`, {
          method: "POST",
          body: JSON.stringify({ ...payload, courseId }),
        });
      }
      if (!res.ok) {
        const data = await res.json();
        setErrors(
          Array.isArray(data.errors) ? data.errors : [data.error ?? t("admin.erreurServeur")]
        );
        return;
      }
      await onSave(resolvedModuleId);
    } catch {
      setErrors([t("admin.erreurServeur")]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface-well)] border border-[var(--home-orange-vivid)]/40 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display font-semibold text-ice-white text-sm">
          {initial
            ? t("admin.lecon.modifier")
            : forceNewModule
            ? t("admin.lecons.nouveauModule")
            : t("admin.lecon.ajouter")}
        </h3>
      </div>

      {errors.length > 0 && (
        <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-300 text-xs space-y-1">
          {errors.map((e, i) => (
            <div key={i}>{e}</div>
          ))}
        </div>
      )}

      {existingModules.length > 0 && !presetModule && (
        <div className="space-y-1.5">
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-slate-600 dark:text-ice-white/55 block">
            {t("admin.lecon.moduleSelectionne")}
          </span>
          <div className="flex flex-wrap gap-2">
            {existingModules.map((mod) => {
              const selected =
                form.moduleId === mod.moduleId && form.moduleTitle === mod.moduleTitle;
              return (
                <button
                  key={`${mod.moduleId}-${mod.moduleTitle}`}
                  type="button"
                  onClick={() => selectExistingModule(mod)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-lg border text-xs font-sans transition-colors cursor-pointer ${
                    selected
                      ? "bg-brand text-[var(--brand-fg)] border-brand font-semibold"
                      : "bg-white dark:bg-[var(--surface-elevated)] border-[var(--border-strong)] dark:border-[var(--border-subtle)] text-slate-800 dark:text-ice-white/80 hover:border-brand/40"
                  }`}
                >
                  {mod.moduleTitle}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setModuleIdTouched(false);
                setForm((prev) => ({ ...prev, moduleId: "", moduleTitle: "" }));
              }}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg border border-dashed text-xs font-sans font-medium cursor-pointer transition-colors ${
                form.moduleTitle === "" && !moduleIdTouched
                  ? "border-brand bg-brand/10 text-brand-light"
                  : "border-[var(--border-strong)] bg-white/75 dark:bg-transparent text-slate-700 dark:text-ice-white/70 hover:text-ice-white hover:border-brand/40"
              }`}
            >
              + {t("admin.lecon.nouveauModule")}
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="font-mono text-xs font-medium uppercase tracking-wider text-slate-700 dark:text-ice-white/65 block">
            {t("admin.lecon.champModuleTitre")}
          </label>
          <input
            className={fieldInputClass()}
            value={form.moduleTitle}
            onChange={(e) => handleModuleTitleChange(e.target.value)}
            placeholder={t("admin.lecon.champModuleTitrePlaceholder")}
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-mono text-xs font-medium uppercase tracking-wider text-slate-700 dark:text-ice-white/65 block">
            {t("admin.lecon.champTitre")}
          </label>
          <input
            className={fieldInputClass()}
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder={t("admin.lecon.champTitrePlaceholder")}
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-mono text-xs font-medium uppercase tracking-wider text-slate-700 dark:text-ice-white/65 block">
            {t("admin.lecon.champDuree")}
          </label>
          <input
            type="number"
            className={fieldInputClass()}
            value={form.durationMinutes}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                durationMinutes: parseInt(e.target.value, 10) || 0,
              }))
            }
            min={0}
          />
        </div>

        <div className="sm:col-span-2 space-y-1.5">
          <label className="font-mono text-xs font-medium uppercase tracking-wider text-slate-700 dark:text-ice-white/65 block">
            {t("admin.lecon.champVideoSource")}
          </label>
          <div className="relative">
            <Link2
              className="w-4 h-4 text-slate-600 dark:text-ice-white/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              className={`${fieldInputClass(Boolean(parsedVideo && !parsedVideo.ok))} pl-10`}
              value={form.videoSource}
              onChange={(e) => setForm((p) => ({ ...p, videoSource: e.target.value }))}
              placeholder={t("admin.lecon.champVideoSourcePlaceholder")}
            />
          </div>
          <p className="text-xs text-slate-600 dark:text-ice-white/50">
            {t("admin.lecon.champVideoSourceHint")}
          </p>

          {parsedVideo && (
            <div className="pt-0.5">
              {parsedVideo.ok ? (
                <p className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {parsedVideo.provider === "tiktok"
                      ? parsedVideo.needsShortResolve
                        ? t("admin.lecon.sourceLienCourt")
                        : `${t("admin.lecon.sourceDetecteeTikTok")} (${parsedVideo.videoId})`
                      : `${t("admin.lecon.sourceDetecteeYoutube")} (${parsedVideo.videoId})`}
                  </span>
                </p>
              ) : (
                <p className="text-xs text-red-600 dark:text-red-400">
                  {parsedVideo.error}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      <div>
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-600 dark:text-ice-white/55 hover:text-brand-light transition-colors cursor-pointer"
        >
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${showAdvanced ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
          <span>{t("admin.lecon.optionsAvancees")}</span>
        </button>

        {showAdvanced && (
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--border-subtle)]">
            <div className="space-y-1.5">
              <label className="font-mono text-xs font-medium uppercase tracking-wider text-slate-700 dark:text-ice-white/65 block">
                {t("admin.lecon.champModuleId")}
              </label>
              <input
                className={fieldInputClass()}
                value={form.moduleId}
                onChange={(e) => {
                  setModuleIdTouched(true);
                  setForm((p) => ({
                    ...p,
                    moduleId: slugifyCourseText(e.target.value, 80),
                  }));
                }}
                placeholder={t("admin.lecon.champModuleIdPlaceholder")}
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs font-medium uppercase tracking-wider text-slate-700 dark:text-ice-white/65 block">
                {t("admin.lecon.champOrdre")}
              </label>
              <input
                type="number"
                className={fieldInputClass()}
                value={form.order}
                onChange={(e) =>
                  setForm((p) => ({ ...p, order: parseInt(e.target.value, 10) || 1 }))
                }
                min={1}
                max={9999}
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 pt-1">
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="min-h-[44px] px-5 py-2.5 rounded-full bg-brand text-[var(--brand-fg)] font-sans font-semibold text-sm hover:bg-brand-dark dark:hover:bg-brand-light disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light"
        >
          {saving ? t("admin.enregistrement") : t("admin.enregistrer")}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="min-h-[44px] px-5 py-2.5 rounded-full bg-white dark:bg-[var(--surface-elevated)] shadow-2xs dark:shadow-none border border-[var(--border-strong)] text-slate-800 dark:text-ice-white/80 font-sans font-medium text-sm hover:text-slate-950 dark:hover:text-ice-white hover:border-brand/40 disabled:opacity-50 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light"
        >
          {t("admin.annuler")}
        </button>
      </div>
    </div>
  );
}

export function CourseCurriculumBuilder({
  courseId,
  lessons,
  autoOpenFirstForm = false,
  onRefresh,
  onLessonSaved,
}: CourseCurriculumBuilderProps) {
  const { t } = useI18n();

  const moduleGroups = useMemo(() => groupLessonsByModule(lessons), [lessons]);
  const existingModules = useMemo(
    () =>
      moduleGroups.map((g) => ({
        moduleId: g.moduleId,
        moduleTitle: g.moduleTitle,
      })),
    [moduleGroups]
  );
  const nextLessonOrder = useMemo(() => computeNextLessonOrder(lessons), [lessons]);
  const totalMinutes = useMemo(() => computeTotalLessonsDuration(lessons), [lessons]);

  const [collapsedModules, setCollapsedModules] = useState<Set<string>>(() => new Set());
  const [globalFormMode, setGlobalFormMode] = useState<null | "lesson" | "new-module">(
    autoOpenFirstForm && lessons.length === 0 ? "new-module" : null
  );
  const [addingInModuleKey, setAddingInModuleKey] = useState<string | null>(null);
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [renamingModuleKey, setRenamingModuleKey] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [busyModuleKey, setBusyModuleKey] = useState<string | null>(null);
  const [movingLessonId, setMovingLessonId] = useState<string | null>(null);
  const [archivingLessonId, setArchivingLessonId] = useState<string | null>(null);

  const allCollapsed =
    moduleGroups.length > 0 &&
    moduleGroups.every((g) => collapsedModules.has(g.key));

  const toggleModuleCollapse = (key: string) => {
    setCollapsedModules((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleCollapseAll = () => {
    if (allCollapsed) {
      setCollapsedModules(new Set());
    } else {
      setCollapsedModules(new Set(moduleGroups.map((g) => g.key)));
    }
  };

  const applyOrderUpdates = async (updates: Array<{ id: string; order: number }>) => {
    if (updates.length === 0) return;
    await Promise.all(
      updates.map((u) =>
        adminFetch(`/api/admin/lessons/${u.id}`, {
          method: "PATCH",
          body: JSON.stringify({ order: u.order }),
        })
      )
    );
    await onRefresh();
  };

  const moveLessonInModule = async (lessonId: string, direction: "up" | "down") => {
    const updates = computeOrderUpdatesForLessonInModule(lessons, lessonId, direction);
    if (updates.length === 0) return;
    setMovingLessonId(lessonId);
    try {
      await applyOrderUpdates(updates);
    } finally {
      setMovingLessonId(null);
    }
  };

  const moveModule = async (moduleKey: string, direction: "up" | "down") => {
    const updates = computeOrderUpdatesForModuleMove(lessons, moduleKey, direction);
    if (updates.length === 0) return;
    setBusyModuleKey(moduleKey);
    try {
      await applyOrderUpdates(updates);
    } finally {
      setBusyModuleKey(null);
    }
  };

  const submitModuleRename = async (moduleKey: string) => {
    const group = moduleGroups.find((g) => g.key === moduleKey);
    const trimmed = renameValue.trim();
    if (!group || !trimmed) {
      setRenamingModuleKey(null);
      return;
    }
    setBusyModuleKey(moduleKey);
    try {
      await Promise.all(
        group.lessons.map((l) =>
          adminFetch(`/api/admin/lessons/${l.id}`, {
            method: "PATCH",
            body: JSON.stringify({ moduleTitle: trimmed }),
          })
        )
      );
      setRenamingModuleKey(null);
      await onRefresh();
    } finally {
      setBusyModuleKey(null);
    }
  };

  const archiveLesson = async (lessonId: string) => {
    setArchivingLessonId(lessonId);
    try {
      const res = await adminFetch(`/api/admin/lessons/${lessonId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await onRefresh();
      }
    } finally {
      setArchivingLessonId(null);
    }
  };

  const computeInsertOrderAfterModule = (moduleKey: string): number => {
    const group = moduleGroups.find((g) => g.key === moduleKey);
    if (!group || group.lessons.length === 0) return nextLessonOrder;
    const lastInModule = group.lessons[group.lessons.length - 1];
    return (lastInModule.order || nextLessonOrder - 1) + 1;
  };

  const handleSaved = async (targetModuleKey: string) => {
    setGlobalFormMode(null);
    setAddingInModuleKey(null);
    setEditingLessonId(null);
    setCollapsedModules((prev) => {
      if (!prev.has(targetModuleKey)) return prev;
      const next = new Set(prev);
      next.delete(targetModuleKey);
      return next;
    });
    onLessonSaved?.();
    await onRefresh();
  };

  return (
    <div className="p-5 sm:p-6 rounded-2xl bg-deep-navy border border-[var(--border-subtle)] shadow-[var(--card-shadow)] space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="font-display font-semibold text-ice-white text-lg">
              {t("admin.lecons.titre")}
            </h2>
            <span className="font-mono text-xs text-brand-light tabular-nums">
              {moduleGroups.length}{" "}
              {moduleGroups.length > 1
                ? t("catalogue.modules")
                : t("catalogue.moduleSingulier")}
              {" · "}
              {lessons.length}{" "}
              {lessons.length > 1
                ? t("catalogue.lecons")
                : t("catalogue.leconSingulier")}
              {totalMinutes > 0 ? ` · ${totalMinutes} min` : ""}
            </span>
          </div>
          <p className="font-sans text-xs sm:text-sm text-slate-600 dark:text-ice-white/60">
            {t("admin.lecons.resumeModules")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {moduleGroups.length > 1 && (
            <button
              type="button"
              onClick={toggleCollapseAll}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white dark:bg-[var(--surface-well)] border border-[var(--border-strong)] dark:border-[var(--border-subtle)] text-xs font-sans font-medium text-slate-700 dark:text-ice-white/75 hover:text-brand-light hover:border-brand/40 transition-colors cursor-pointer"
            >
              {allCollapsed
                ? t("admin.lecons.toutDeplier")
                : t("admin.lecons.toutReplier")}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setGlobalFormMode("new-module");
              setAddingInModuleKey(null);
              setEditingLessonId(null);
            }}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-full bg-white dark:bg-[var(--surface-well)] border border-[var(--border-strong)] text-ice-white font-sans font-medium text-xs sm:text-sm hover:border-brand/50 hover:text-brand-light transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light"
          >
            <FolderPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t("admin.lecons.nouveauModule")}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setGlobalFormMode("lesson");
              setAddingInModuleKey(null);
              setEditingLessonId(null);
            }}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-full bg-brand text-[var(--brand-fg)] font-sans font-semibold text-xs sm:text-sm hover:bg-brand-dark dark:hover:bg-brand-light transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t("admin.lecons.ajouter")}</span>
          </button>
        </div>
      </div>

      {globalFormMode && (
        <LessonFormPanel
          courseId={courseId}
          forceNewModule={globalFormMode === "new-module"}
          defaultOrder={nextLessonOrder}
          existingModules={existingModules}
          onSave={handleSaved}
          onCancel={() => setGlobalFormMode(null)}
        />
      )}

      {moduleGroups.length === 0 && !globalFormMode ? (
        <div className="py-10 text-center space-y-2">
          <p className="text-slate-600 dark:text-ice-white/60 text-sm">
            {t("admin.lecons.vide")}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {moduleGroups.map((group, modIdx) => {
            const isCollapsed = collapsedModules.has(group.key);
            const isRenaming = renamingModuleKey === group.key;
            const isModuleBusy = busyModuleKey === group.key;

            return (
              <section
                key={group.key}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-well)]/50 overflow-hidden"
              >
                {/* Module header */}
                <div className="p-4 sm:p-5 bg-[var(--surface-well)] flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[var(--border-faint)]">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="w-8 h-8 rounded-lg bg-white dark:bg-[var(--surface-elevated)] border border-[var(--border-subtle)] font-mono text-xs font-semibold text-brand-light tabular-nums flex items-center justify-center shrink-0">
                      {String(modIdx + 1).padStart(2, "0")}
                    </span>

                    {isRenaming ? (
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <input
                          type="text"
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              submitModuleRename(group.key);
                            } else if (e.key === "Escape") {
                              setRenamingModuleKey(null);
                            }
                          }}
                          aria-label={t("admin.lecon.champModuleTitre")}
                          className="flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-white dark:bg-[var(--surface-elevated)] border border-[var(--border-strong)] text-sm font-sans text-ice-white focus:outline-none focus:ring-2 focus:ring-brand-light"
                        />
                        <button
                          type="button"
                          onClick={() => submitModuleRename(group.key)}
                          disabled={isModuleBusy}
                          aria-label={t("admin.enregistrer")}
                          className="w-9 h-9 rounded-lg bg-brand text-[var(--brand-fg)] flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50"
                        >
                          <Check className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setRenamingModuleKey(null)}
                          disabled={isModuleBusy}
                          aria-label={t("admin.annuler")}
                          className="w-9 h-9 rounded-lg bg-white dark:bg-[var(--surface-elevated)] border border-[var(--border-strong)] text-slate-600 dark:text-ice-white/70 flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <X className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display font-semibold text-sm sm:text-base text-ice-white truncate">
                          {group.moduleTitle || t("admin.lecons.moduleSansTitre")}
                        </h3>
                        <p className="font-mono text-[11px] text-slate-600 dark:text-ice-white/55 tabular-nums">
                          {group.lessons.length}{" "}
                          {group.lessons.length > 1
                            ? t("catalogue.lecons")
                            : t("catalogue.leconSingulier")}
                          {group.totalDurationMinutes > 0
                            ? ` · ${group.totalDurationMinutes} min`
                            : ""}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {!isRenaming && (
                      <button
                        type="button"
                        onClick={() => {
                          setRenamingModuleKey(group.key);
                          setRenameValue(group.moduleTitle);
                        }}
                        title={t("admin.lecons.renommerModule")}
                        aria-label={`${t("admin.lecons.renommerModule")} ${group.moduleTitle}`}
                        className="w-9 h-9 rounded-lg bg-white dark:bg-[var(--surface-elevated)] border border-[var(--border-strong)] dark:border-[var(--border-subtle)] text-slate-700 dark:text-ice-white/70 hover:text-brand-light flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => moveModule(group.key, "up")}
                      disabled={modIdx === 0 || isModuleBusy}
                      title={t("admin.lecons.monterModule")}
                      aria-label={t("admin.lecons.monterModule")}
                      className="w-9 h-9 rounded-lg bg-white dark:bg-[var(--surface-elevated)] border border-[var(--border-strong)] dark:border-[var(--border-subtle)] text-slate-700 dark:text-ice-white/70 hover:text-ice-white disabled:opacity-25 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronUp className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => moveModule(group.key, "down")}
                      disabled={modIdx === moduleGroups.length - 1 || isModuleBusy}
                      title={t("admin.lecons.descendreModule")}
                      aria-label={t("admin.lecons.descendreModule")}
                      className="w-9 h-9 rounded-lg bg-white dark:bg-[var(--surface-elevated)] border border-[var(--border-strong)] dark:border-[var(--border-subtle)] text-slate-700 dark:text-ice-white/70 hover:text-ice-white disabled:opacity-25 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronDown className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAddingInModuleKey(group.key);
                        setGlobalFormMode(null);
                        setEditingLessonId(null);
                        setCollapsedModules((prev) => {
                          const next = new Set(prev);
                          next.delete(group.key);
                          return next;
                        });
                      }}
                      className="min-h-[36px] px-3 py-1.5 rounded-lg bg-brand/12 border border-brand/25 text-brand-light hover:bg-brand/20 font-sans font-semibold text-xs inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{t("admin.lecons.ajouterDansModule")}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleModuleCollapse(group.key)}
                      aria-expanded={!isCollapsed}
                      aria-label={group.moduleTitle}
                      className="w-9 h-9 rounded-lg bg-white dark:bg-[var(--surface-elevated)] border border-[var(--border-strong)] dark:border-[var(--border-subtle)] text-slate-700 dark:text-ice-white/70 hover:text-brand-light flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isCollapsed ? "" : "rotate-180"
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>

                {/* Module body */}
                {!isCollapsed && (
                  <div className="p-3 sm:p-4 space-y-2.5">
                    {addingInModuleKey === group.key && (
                      <LessonFormPanel
                        courseId={courseId}
                        presetModule={{
                          moduleId: group.moduleId,
                          moduleTitle: group.moduleTitle,
                        }}
                        defaultOrder={computeInsertOrderAfterModule(group.key)}
                        existingModules={existingModules}
                        onSave={handleSaved}
                        onCancel={() => setAddingInModuleKey(null)}
                      />
                    )}

                    {group.lessons.map((lesson, lessonIdx) => {
                      const playback = getLessonPlaybackInfo(lesson);
                      return (
                        <div key={lesson.id}>
                          {editingLessonId === lesson.id ? (
                            <LessonFormPanel
                              courseId={courseId}
                              initial={lesson}
                              defaultOrder={lesson.order}
                              existingModules={existingModules}
                              onSave={handleSaved}
                              onCancel={() => setEditingLessonId(null)}
                            />
                          ) : (
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-white dark:bg-[var(--surface-elevated)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors">
                              <div className="flex items-center gap-3 flex-1 min-w-0">
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => moveLessonInModule(lesson.id, "up")}
                                    disabled={lessonIdx === 0 || movingLessonId === lesson.id}
                                    aria-label={t("admin.lecons.monter")}
                                    className="w-9 h-9 rounded-lg bg-[var(--surface-well)] border border-[var(--border-subtle)] flex items-center justify-center text-slate-700 dark:text-ice-white/65 hover:text-ice-white disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer transition-colors"
                                  >
                                    <ChevronUp className="w-4 h-4" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => moveLessonInModule(lesson.id, "down")}
                                    disabled={
                                      lessonIdx === group.lessons.length - 1 ||
                                      movingLessonId === lesson.id
                                    }
                                    aria-label={t("admin.lecons.descendre")}
                                    className="w-9 h-9 rounded-lg bg-[var(--surface-well)] border border-[var(--border-subtle)] flex items-center justify-center text-slate-700 dark:text-ice-white/65 hover:text-ice-white disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer transition-colors"
                                  >
                                    <ChevronDown className="w-4 h-4" aria-hidden="true" />
                                  </button>
                                </div>

                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="font-mono text-xs text-brand-light shrink-0 tabular-nums">
                                      {String(lessonIdx + 1).padStart(2, "0")}
                                    </span>
                                    <span className="font-sans font-medium text-ice-white text-sm truncate">
                                      {lesson.title}
                                    </span>
                                  </div>
                                  <div className="font-mono text-xs text-slate-600 dark:text-ice-white/55 mt-0.5 flex items-center gap-2 flex-wrap tabular-nums">
                                    <span>{lesson.durationMinutes} min</span>
                                    {playback.provider && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span className="inline-flex items-center gap-1 text-slate-800 dark:text-ice-white/75">
                                          <Video className="w-3 h-3" aria-hidden="true" />
                                          {playback.provider === "tiktok" ? "TikTok" : "YouTube"}
                                        </span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center justify-end gap-2 shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-[var(--border-faint)]">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingLessonId(lesson.id);
                                    setAddingInModuleKey(null);
                                    setGlobalFormMode(null);
                                  }}
                                  aria-label={`${t("admin.lecon.modifier")} ${lesson.title}`}
                                  className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-[var(--surface-well)] border border-[var(--border-subtle)] text-slate-800 dark:text-ice-white/80 hover:text-ice-white hover:border-brand/40 font-sans font-medium text-xs cursor-pointer transition-colors"
                                >
                                  {t("admin.modifier")}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => archiveLesson(lesson.id)}
                                  disabled={archivingLessonId === lesson.id}
                                  aria-label={`${t("admin.lecon.archiver")} ${lesson.title}`}
                                  className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20 font-sans text-xs disabled:opacity-50 cursor-pointer transition-colors"
                                >
                                  {archivingLessonId === lesson.id ? "…" : t("admin.archiver")}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default CourseCurriculumBuilder;
