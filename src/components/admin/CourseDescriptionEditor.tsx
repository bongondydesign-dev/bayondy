"use client";

import React, { useId, useRef, useState } from "react";
import {
  Bold,
  Eye,
  Heading2,
  List,
  ListOrdered,
  Pencil,
  Sparkles,
} from "lucide-react";
import { CourseDescription } from "@/components/course/CourseDescription";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface CourseDescriptionEditorProps {
  shortDescription: string;
  description: string;
  onShortDescriptionChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
}

export function CourseDescriptionEditor({
  shortDescription,
  description,
  onShortDescriptionChange,
  onDescriptionChange,
}: CourseDescriptionEditorProps) {
  const { t } = useI18n();
  const shortId = useId();
  const descId = useId();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [mode, setMode] = useState<"write" | "preview">("write");

  const applySnippet = (
    prefix: string,
    suffix = "",
    placeholder = ""
  ) => {
    const el = textareaRef.current;
    if (!el) {
      const addition = `${description.trim() ? "\n" : ""}${prefix}${placeholder}${suffix}`;
      onDescriptionChange(`${description}${addition}`);
      return;
    }

    const start = el.selectionStart ?? description.length;
    const end = el.selectionEnd ?? description.length;
    const selected = description.slice(start, end);
    const inner = selected || placeholder;
    const needsLeadingNewline =
      prefix.startsWith("## ") || prefix.startsWith("- ") || prefix.startsWith("1. ");
    const before = description.slice(0, start);
    const leading =
      needsLeadingNewline && before.length > 0 && !before.endsWith("\n")
        ? "\n"
        : "";
    const insertion = `${leading}${prefix}${inner}${suffix}`;
    const nextValue = `${before}${insertion}${description.slice(end)}`;
    onDescriptionChange(nextValue);

    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = before.length + leading.length + prefix.length;
      const cursorEnd = cursorStart + inner.length;
      el.setSelectionRange(cursorStart, cursorEnd);
    });
  };

  const insertTemplate = () => {
    const template = t("admin.formations.modeleContenu");
    if (!description.trim()) {
      onDescriptionChange(template);
    } else {
      onDescriptionChange(`${description.trimEnd()}\n\n${template}`);
    }
    setMode("write");
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  const shortLen = shortDescription.length;
  const descLen = description.length;

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={shortId}
            className="font-mono text-xs font-medium uppercase tracking-wider text-slate-700 dark:text-ice-white/65"
          >
            {t("admin.formations.champCourteDescription")}
          </label>
          <span
            className={`font-mono text-[11px] tabular-nums ${
              shortLen > 500
                ? "text-red-600 dark:text-red-400 font-semibold"
                : shortLen > 450
                ? "text-amber-800 dark:text-amber-400"
                : "text-slate-600 dark:text-ice-white/45"
            }`}
          >
            {shortLen}/500
          </span>
        </div>
        <input
          id={shortId}
          type="text"
          value={shortDescription}
          onChange={(e) => onShortDescriptionChange(e.target.value)}
          placeholder={t("admin.formations.champCourteDescriptionPlaceholder")}
          maxLength={520}
          className="w-full px-4 py-3 rounded-xl bg-white dark:bg-[var(--surface-well)] shadow-2xs dark:shadow-none border border-[var(--border-strong)] text-ice-white placeholder:text-slate-600 dark:placeholder:text-ice-white/40 text-base sm:text-sm font-sans focus:outline-none focus:ring-2 focus:ring-brand-light focus:border-transparent transition-colors min-h-[48px]"
        />
      </div>

      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <label
            htmlFor={descId}
            className="font-mono text-xs font-medium uppercase tracking-wider text-slate-700 dark:text-ice-white/65"
          >
            {t("admin.formations.champDescription")}
          </label>

          <div
            className="inline-flex items-center p-1 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)]"
            role="group"
            aria-label={t("admin.formations.champDescription")}
          >
            <button
              type="button"
              onClick={() => setMode("write")}
              aria-pressed={mode === "write"}
              className={`min-h-[34px] px-3 py-1 rounded-lg inline-flex items-center gap-1.5 text-xs font-sans font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light ${
                mode === "write"
                  ? "bg-[#12141B] text-white dark:bg-brand dark:text-[var(--brand-fg)]"
                  : "text-slate-600 dark:text-ice-white/70 hover:text-ice-white"
              }`}
            >
              <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t("admin.formations.modeEcrire")}</span>
            </button>
            <button
              type="button"
              onClick={() => setMode("preview")}
              aria-pressed={mode === "preview"}
              className={`min-h-[34px] px-3 py-1 rounded-lg inline-flex items-center gap-1.5 text-xs font-sans font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light ${
                mode === "preview"
                  ? "bg-[#12141B] text-white dark:bg-brand dark:text-[var(--brand-fg)]"
                  : "text-slate-600 dark:text-ice-white/70 hover:text-ice-white"
              }`}
            >
              <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t("admin.formations.modeApercu")}</span>
            </button>
          </div>
        </div>

        {mode === "write" ? (
          <div className="rounded-xl border border-[var(--border-strong)] bg-white dark:bg-[var(--surface-well)] overflow-hidden focus-within:ring-2 focus-within:ring-brand-light">
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-[var(--border-subtle)] bg-[var(--surface-subtle)]">
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => applySnippet("## ", "", t("admin.formations.boutonTitre"))}
                  className="min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-sans font-medium text-slate-700 dark:text-ice-white/80 hover:bg-white dark:hover:bg-[var(--surface-elevated)] hover:text-brand-light inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Heading2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t("admin.formations.boutonTitre")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => applySnippet("- ", "", "")}
                  className="min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-sans font-medium text-slate-700 dark:text-ice-white/80 hover:bg-white dark:hover:bg-[var(--surface-elevated)] hover:text-brand-light inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <List className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t("admin.formations.boutonListe")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => applySnippet("1. ", "", "")}
                  className="min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-sans font-medium text-slate-700 dark:text-ice-white/80 hover:bg-white dark:hover:bg-[var(--surface-elevated)] hover:text-brand-light inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ListOrdered className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t("admin.formations.boutonEtapes")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => applySnippet("**", "**", t("admin.formations.boutonGras"))}
                  className="min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-sans font-medium text-slate-700 dark:text-ice-white/80 hover:bg-white dark:hover:bg-[var(--surface-elevated)] hover:text-brand-light inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Bold className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t("admin.formations.boutonGras")}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={insertTemplate}
                className="min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-sans font-medium text-brand-light hover:bg-brand/10 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t("admin.formations.insererModele")}</span>
              </button>
            </div>

            <textarea
              ref={textareaRef}
              id={descId}
              value={description}
              onChange={(e) => onDescriptionChange(e.target.value)}
              placeholder={t("admin.formations.champDescriptionPlaceholder")}
              rows={8}
              className="w-full px-4 py-3 bg-transparent text-ice-white placeholder:text-slate-600 dark:placeholder:text-ice-white/40 text-base sm:text-sm font-sans leading-relaxed focus:outline-none min-h-[190px] resize-y"
            />
          </div>
        ) : (
          <div className="min-h-[235px] p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-well)]">
            {description.trim() ? (
              <CourseDescription description={description} />
            ) : (
              <p className="text-sm text-slate-600 dark:text-ice-white/50 font-sans italic">
                {t("admin.formations.champDescriptionPlaceholder")}
              </p>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-ice-white/55">
          <span>{t("admin.formations.aideFormatDescription")}</span>
          <span
            className={`font-mono text-[11px] tabular-nums shrink-0 ${
              descLen > 5000
                ? "text-red-600 dark:text-red-400 font-semibold"
                : "text-slate-600 dark:text-ice-white/45"
            }`}
          >
            {descLen}/5000
          </span>
        </div>
      </div>
    </div>
  );
}

export default CourseDescriptionEditor;
