import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowLeft, BookOpen, Check, Clock, Globe, Layers, PlayCircle, RefreshCw, ShieldCheck, Smartphone, Video } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CourseDescription } from "@/components/course/CourseDescription";
import { Syllabus } from "@/components/course/Syllabus";
import { CoursePreviewPlayer } from "@/components/course/CoursePreviewPlayer";
import { PriceTag } from "@/components/course/PriceTag";
import { EnrollButton } from "@/components/course/EnrollButton";
import { getPublishedCourseBySlug } from "@/lib/courses/queries";
import { formatDuration } from "@/lib/courses/format";
import { isValidCoverUrl } from "@/lib/admin/cover";
import { t } from "@/lib/i18n";
import { buildLocalizedMetadata, resolvePageLang } from "@/lib/i18n/metadata";
import { localizePath } from "@/lib/i18n/routing";
import { getSiteUrl, SITE_NAME } from "@/lib/site";

export const instant = false;

interface PageProps {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { lang: rawLang, slug } = await params;
  const lang = resolvePageLang(rawLang);
  const course = await getPublishedCourseBySlug(slug);

  if (!course) {
    return {
      title: t("erreur404.titre", lang),
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const description =
    course.shortDescription ||
    course.description ||
    t("catalogue.sousTitre", lang);

  return buildLocalizedMetadata({
    lang,
    path: `/formations/${course.slug}`,
    title: course.title,
    description,
    omitImages: true,
  });
}

export default async function CourseDetailPage({ params }: PageProps) {
  const { lang: rawLang, slug } = await params;
  const lang = resolvePageLang(rawLang);
  const course = await getPublishedCourseBySlug(slug);

  if (!course) {
    notFound();
  }

  const durationText = formatDuration(course.durationMinutes);
  const levelKey = `catalogue.niveaux.${course.level}`;
  const languageKey = `catalogue.langues.${course.language}`;
  const courseLanguageKey = `catalogue.coursEnLangue.${course.language}`;
  const siteUrl = getSiteUrl();
  const localizedCoursePath = localizePath(`/formations/${course.slug}`, lang);
  const homeUrl = `${siteUrl}${localizePath("/", lang)}`;
  const catalogUrl = `${siteUrl}${localizePath("/formations", lang)}`;
  const courseUrl = `${siteUrl}${localizedCoursePath}`;

  const offers: Array<Record<string, unknown>> = [];
  if (typeof course.priceHTG === "number" && course.priceHTG > 0) {
    offers.push({
      "@type": "Offer",
      price: course.priceHTG,
      priceCurrency: "HTG",
      availability: "https://schema.org/InStock",
      url: courseUrl,
    });
  }
  if (typeof course.priceUSD === "number" && course.priceUSD > 0) {
    offers.push({
      "@type": "Offer",
      price: course.priceUSD,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: courseUrl,
    });
  }

  const courseJsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description:
      course.shortDescription ||
      course.description ||
      t("catalogue.metaDescription", lang),
    inLanguage: course.language || "ht",
    url: courseUrl,
    provider: {
      "@type": "EducationalOrganization",
      name: SITE_NAME,
      url: siteUrl,
    },
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "online",
      inLanguage: course.language || "ht",
    },
    ...(offers.length === 1 ? { offers: offers[0] } : {}),
    ...(offers.length > 1 ? { offers } : {}),
    ...(isValidCoverUrl(course.coverUrl) && course.coverUrl
      ? { image: course.coverUrl }
      : {}),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: SITE_NAME,
        item: homeUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: t("nav.formations", lang),
        item: catalogUrl,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: course.title,
        item: courseUrl,
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-ice-white selection:bg-brand/30 selection:text-brand-light overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(courseJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-6 pb-24 sm:py-12 lg:pb-16">
        {/* Fil d'Ariane / Retour au catalogue */}
        <div className="mb-4 sm:mb-6">
          <Link
            href={localizePath("/formations", lang)}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono text-slate-700 dark:text-zinc-300 hover:text-brand-light transition-colors min-h-[44px] py-1 px-2 -ml-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            <span>{t("catalogue.retourCatalogue", lang)}</span>
          </Link>
        </div>

        {/* Layout CSS Grid : sur mobile Prix+MonCash juste après le visuel ; sur desktop sidebar sticky à droite */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-start">
          {/* Bloc 1 (haut gauche) : Métadonnées + Titre + Couverture */}
          <div className="lg:col-span-8 lg:col-start-1 space-y-5 sm:space-y-7">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-xs uppercase tracking-wider text-slate-700 dark:text-zinc-300 tabular-nums">
              <span className="text-brand-light font-semibold">
                {t(levelKey, lang)}
              </span>
              <span className="text-slate-500 dark:text-zinc-400" aria-hidden="true">
                ·
              </span>
              <span className="text-ice-white font-semibold normal-case tracking-normal">
                {t(courseLanguageKey, lang)}
              </span>
              {durationText && (
                <>
                  <span
                    className="text-slate-500 dark:text-zinc-400"
                    aria-hidden="true"
                  >
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1.5 normal-case tracking-normal">
                    <Clock
                      className="w-3.5 h-3.5 text-brand-light"
                      aria-hidden="true"
                    />
                    <span>{durationText}</span>
                  </span>
                </>
              )}
              {Array.isArray(course.syllabus) && course.syllabus.length > 0 && (
                <>
                  <span
                    className="text-slate-500 dark:text-zinc-400"
                    aria-hidden="true"
                  >
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1.5 normal-case tracking-normal">
                    <BookOpen
                      className="w-3.5 h-3.5 text-brand-light"
                      aria-hidden="true"
                    />
                    <span>
                      {course.syllabus.length}{" "}
                      {course.syllabus.length > 1
                        ? t("catalogue.modules", lang)
                        : t("catalogue.moduleSingulier", lang)}
                    </span>
                  </span>
                </>
              )}
              {course.lessonsCount > 0 && (
                <>
                  <span
                    className="text-slate-500 dark:text-zinc-400"
                    aria-hidden="true"
                  >
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1.5 normal-case tracking-normal">
                    <PlayCircle
                      className="w-3.5 h-3.5 text-brand-light"
                      aria-hidden="true"
                    />
                    <span>
                      {course.lessonsCount}{" "}
                      {course.lessonsCount > 1
                        ? t("catalogue.lecons", lang)
                        : t("catalogue.leconSingulier", lang)}
                    </span>
                  </span>
                </>
              )}
            </div>

            {/* Titre unique H1 */}
            <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-ice-white leading-[1.12] text-balance">
              {course.title}
            </h1>

            {/* Description courte introductive */}
            {course.shortDescription && (
              <p className="font-sans text-base sm:text-xl text-slate-700 dark:text-zinc-200 leading-relaxed">
                {course.shortDescription}
              </p>
            )}

            {/* Visuel de couverture */}
            <CoursePreviewPlayer
              courseTitle={course.title}
              coverUrl={course.coverUrl}
            />
          </div>

          {/* Bloc 2 (sur mobile juste sous la couverture, sur desktop sidebar sticky droite) */}
          <aside className="lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:row-span-3 lg:sticky lg:top-24">
            <div className="relative rounded-2xl surface-glass border border-[var(--border-subtle)] p-4 sm:p-7 overflow-hidden">
              <div
                className="pointer-events-none absolute -top-20 -right-16 w-60 h-60 rounded-full opacity-35 dark:opacity-45"
                style={{
                  background:
                    "radial-gradient(circle, var(--brand-glow-soft) 0%, transparent 70%)",
                }}
                aria-hidden="true"
              />

              <div className="relative z-10 space-y-5 sm:space-y-6">
                {/* En-tête Prix & Accès */}
                <div className="space-y-2.5 pb-4 sm:pb-5 border-b border-[var(--border-subtle)]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-slate-700 dark:text-zinc-300 uppercase tracking-[0.14em]">
                      {t("catalogue.prixLabel", lang)}
                    </span>
                    <span className="font-sans text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      {t("fonctionnalites.acces.titre", lang)}
                    </span>
                  </div>

                  <PriceTag
                    priceUSD={course.priceUSD}
                    priceHTG={course.priceHTG}
                    size="lg"
                    lang={lang}
                  />
                </div>

                {/* Action principale MonCash / Inscription */}
                <div>
                  <EnrollButton
                    courseId={course.id}
                    courseSlug={course.slug}
                    courseTitle={course.title}
                    priceUSD={course.priceUSD}
                    priceHTG={course.priceHTG}
                  />
                </div>

                {/* Récapitulatif des atouts de la formation */}
                <ul className="pt-4 border-t border-[var(--border-subtle)] space-y-2.5">
                  <li className="flex items-center gap-3 text-sm text-slate-800 dark:text-zinc-200">
                    <span className="w-5 h-5 rounded-full bg-brand/12 border border-brand/25 text-brand-light flex items-center justify-center shrink-0">
                      <Check
                        className="w-3 h-3"
                        strokeWidth={2.6}
                        aria-hidden="true"
                      />
                    </span>
                    <span>
                      {t("catalogue.langueDuCours", lang)} : {t(languageKey, lang)}
                    </span>
                  </li>
                  <li className="flex items-center gap-3 text-sm text-slate-800 dark:text-zinc-200">
                    <span className="w-5 h-5 rounded-full bg-brand/12 border border-brand/25 text-brand-light flex items-center justify-center shrink-0">
                      <Check
                        className="w-3 h-3"
                        strokeWidth={2.6}
                        aria-hidden="true"
                      />
                    </span>
                    <span>{t("catalogue.atoutMobile", lang)}</span>
                  </li>
                  <li className="flex items-center gap-3 text-sm text-slate-800 dark:text-zinc-200">
                    <span className="w-5 h-5 rounded-full bg-brand/12 border border-brand/25 text-brand-light flex items-center justify-center shrink-0">
                      <Check
                        className="w-3 h-3"
                        strokeWidth={2.6}
                        aria-hidden="true"
                      />
                    </span>
                    <span>{t("catalogue.atoutRythme", lang)}</span>
                  </li>
                </ul>

                <div className="pt-3.5 border-t border-[var(--border-faint)] flex items-center gap-2 text-xs text-slate-700 dark:text-zinc-300">
                  <ShieldCheck
                    className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{t("paiement.garantieSecurite", lang)}</span>
                </div>
              </div>
            </div>
          </aside>

          {/* Bloc 3 (bas gauche) : Ruban specs + Ce que vous obtenez + Description + Syllabus */}
          <div className="lg:col-span-8 lg:col-start-1 space-y-8">
            {/* Ruban architectural 4 métriques (lignes hairline, zéro boîtes imbriquées) */}
            <section
              aria-label={t("catalogue.specsBadge", lang)}
              className="rounded-2xl surface-glass border border-[var(--border-subtle)] overflow-hidden"
            >
              <div className="px-4 sm:px-5 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-light">
                  {t("catalogue.specsBadge", lang)}
                </p>
                {Array.isArray(course.syllabus) && course.syllabus.length > 0 && (
                  <a
                    href="#programme"
                    className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:text-brand-light whitespace-nowrap shrink-0 transition-colors"
                  >
                    <span>{t("catalogue.decouvrirProgramme", lang)}</span>
                    <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-[var(--border-subtle)]">
                <div className="bg-[var(--surface-glass)] p-3.5 sm:p-4 space-y-1">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-700 dark:text-zinc-300">
                    <Layers className="w-3.5 h-3.5 text-brand-light shrink-0" aria-hidden="true" />
                    <span>{t("catalogue.niveau", lang)}</span>
                  </span>
                  <p className="font-display font-semibold text-sm text-ice-white">
                    {t(levelKey, lang)}
                  </p>
                </div>

                <div className="bg-[var(--surface-glass)] p-3.5 sm:p-4 space-y-1">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-700 dark:text-zinc-300">
                    <Globe className="w-3.5 h-3.5 text-brand-light shrink-0" aria-hidden="true" />
                    <span>{t("catalogue.langue", lang)}</span>
                  </span>
                  <p className="font-display font-semibold text-sm text-ice-white">
                    {t(languageKey, lang)}
                  </p>
                </div>

                <div className="bg-[var(--surface-glass)] p-3.5 sm:p-4 space-y-1">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-700 dark:text-zinc-300">
                    <Clock className="w-3.5 h-3.5 text-brand-light shrink-0" aria-hidden="true" />
                    <span>{t("catalogue.dureeLabel", lang)}</span>
                  </span>
                  <p className="font-display font-semibold text-sm text-ice-white tabular-nums">
                    {durationText || "—"}
                  </p>
                </div>

                <div className="bg-[var(--surface-glass)] p-3.5 sm:p-4 space-y-1">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-700 dark:text-zinc-300">
                    <BookOpen className="w-3.5 h-3.5 text-brand-light shrink-0" aria-hidden="true" />
                    <span>{t("catalogue.structureLabel", lang)}</span>
                  </span>
                  <p className="font-display font-semibold text-sm text-ice-white tabular-nums">
                    {course.lessonsCount > 0
                      ? `${course.lessonsCount} ${
                          course.lessonsCount > 1
                            ? t("catalogue.lecons", lang)
                            : t("catalogue.leconSingulier", lang)
                        }`
                      : Array.isArray(course.syllabus) && course.syllabus.length > 0
                        ? `${course.syllabus.length} ${
                            course.syllabus.length > 1
                              ? t("catalogue.modules", lang)
                              : t("catalogue.moduleSingulier", lang)
                          }`
                        : "—"}
                  </p>
                </div>
              </div>
            </section>

            {/* Inclus avec cette formation — nouveau bloc d'engagement professionnel */}
            <section
              aria-label={t("catalogue.ceQueVousObtenez", lang)}
              className="rounded-2xl surface-glass border border-[var(--border-subtle)] p-4 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                <h2 className="font-display font-semibold text-base sm:text-lg text-ice-white">
                  {t("catalogue.ceQueVousObtenez", lang)}
                </h2>
                <span className="font-mono text-[11px] text-brand-light font-semibold">
                  {t("catalogue.parcoursFormat", lang)}
                </span>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[
                  { Icon: Video, label: t("catalogue.inclus1", lang) },
                  { Icon: Smartphone, label: t("catalogue.inclus2", lang) },
                  { Icon: RefreshCw, label: t("catalogue.inclus3", lang) },
                  { Icon: ShieldCheck, label: t("catalogue.inclus4", lang) },
                ].map(({ Icon, label }) => (
                  <li
                    key={label}
                    className="flex items-center gap-3 text-sm font-medium text-slate-800 dark:text-zinc-200"
                  >
                    <span className="w-8 h-8 rounded-lg bg-[var(--surface-well)] border border-[var(--border-subtle)] text-brand-light flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 leading-snug">{label}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Description détaillée */}
            {course.description && (
              <div className="space-y-4 pt-4 border-t border-[var(--border-subtle)]">
                <h2 className="font-display font-semibold text-xl sm:text-2xl text-ice-white">
                  {t("catalogue.aPropos", lang)}
                </h2>
                <CourseDescription description={course.description} />
              </div>
            )}

            {/* Programme / Syllabus */}
            <div
              id="programme"
              className="pt-4 border-t border-[var(--border-subtle)] scroll-mt-24"
            >
              <Syllabus syllabus={course.syllabus} lang={lang} />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
