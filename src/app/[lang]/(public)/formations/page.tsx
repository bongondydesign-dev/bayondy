import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDown,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  Clock,
  Languages,
  PlayCircle,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CourseFilters } from "@/components/course/CourseFilters";
import { PortalSymbol } from "@/components/ui/PortalSymbol";
import { Button } from "@/components/ui/Button";
import { getPublishedCourses } from "@/lib/courses/queries";
import { computeCatalogStats } from "@/lib/courses/catalog";
import { t } from "@/lib/i18n";
import type { AppLang } from "@/lib/i18n/config";
import { buildLocalizedMetadata, resolvePageLang } from "@/lib/i18n/metadata";
import { localizePath } from "@/lib/i18n/routing";
import { getSiteUrl, SITE_NAME } from "@/lib/site";

interface PageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { lang: rawLang } = await params;
  const lang = resolvePageLang(rawLang);

  return buildLocalizedMetadata({
    lang,
    path: "/formations",
    title: t("catalogue.titre", lang),
    description: t("catalogue.metaDescription", lang),
  });
}

function CatalogSkeleton() {
  return (
    <div className="space-y-8 animate-pulse" aria-busy="true">
      <div className="h-16 rounded-2xl surface-glass border border-[var(--border-subtle)]" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-80 rounded-2xl surface-glass border border-[var(--border-subtle)]"
          />
        ))}
      </div>
    </div>
  );
}

async function CatalogContent({ lang }: { lang: AppLang }) {
  const courses = await getPublishedCourses();
  const { totalCourses, totalModules, totalLessons } = computeCatalogStats(courses);
  const faqHref = localizePath("/faq", lang);
  const siteUrl = getSiteUrl();
  const catalogUrl = `${siteUrl}${localizePath("/formations", lang)}`;
  const homeUrl = `${siteUrl}${localizePath("/", lang)}`;

  const catalogJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: t("catalogue.titre", lang),
    description: t("catalogue.metaDescription", lang),
    url: catalogUrl,
    inLanguage: lang === "kr" ? "ht" : "fr",
    isPartOf: {
      "@type": "WebSite",
      name: SITE_NAME,
      url: siteUrl,
    },
    ...(courses.length > 0
      ? {
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: courses.length,
            itemListElement: courses.map((course, index) => ({
              "@type": "ListItem",
              position: index + 1,
              url: `${siteUrl}${localizePath(`/formations/${course.slug}`, lang)}`,
              name: course.title,
            })),
          },
        }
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
        name: t("catalogue.titre", lang),
        item: catalogUrl,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(catalogJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {/* 1. En-tête du catalogue avec lueur pleine largeur BAYONDY */}
      <section className="relative w-full pt-8 pb-6 sm:pt-16 sm:pb-12 overflow-hidden bg-transparent transition-colors duration-200">
        <div
          className="absolute inset-x-0 top-0 h-[440px] pointer-events-none opacity-45 dark:opacity-100"
          style={{
            background:
              "radial-gradient(ellipse 65% 55% at 50% 0%, var(--brand-glow) 0%, var(--brand-glow-soft) 48%, transparent 78%)",
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 space-y-4 sm:space-y-6">
          <p className="animate-hero-1 font-mono text-xs uppercase tracking-[0.18em] text-brand-light font-semibold">
            {t("catalogue.badge", lang)}
          </p>

          <h1 className="animate-hero-2 font-display font-bold text-[2rem] sm:text-5xl lg:text-6xl tracking-[-0.025em] text-ice-white leading-[1.06] max-w-3xl text-balance">
            <span className="block">{t("catalogue.titreLigne1", lang)}</span>
            <span className="block">
              {t("catalogue.titreLigne2Prefix", lang)}
              <span className="font-serif italic font-normal bg-gradient-to-r from-[#C93004] via-[#B52800] to-[#8F1E00] dark:from-[#FF8C61] dark:to-[#FF5B22] bg-clip-text text-transparent pr-1.5">
                {t("catalogue.titreLigne2Accent", lang)}
              </span>
            </span>
          </h1>

          <p className="animate-hero-2 font-sans text-base sm:text-lg text-slate-800 dark:text-zinc-200 leading-relaxed max-w-2xl text-balance">
            {t("catalogue.sousTitre", lang)}
          </p>

          <div className="animate-hero-3 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-4 sm:gap-6 pt-1">
            {totalCourses > 0 ? (
              <Button
                href="#disponibles"
                variant="principal"
                className="pl-6 pr-2.5 py-2 w-full sm:w-auto justify-between sm:justify-center"
              >
                <span>{t("catalogue.boutonExplorer", lang)}</span>
                <span
                  className="w-7 h-7 rounded-full bg-[var(--brand-fg)] text-brand inline-flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <ArrowDown className="w-3.5 h-3.5" strokeWidth={2.4} />
                </span>
              </Button>
            ) : (
              <Button href={faqHref} variant="secondaire" className="w-full sm:w-auto">
                {t("catalogue.aideBouton", lang)}
              </Button>
            )}

            {(totalCourses > 0 || totalModules > 0 || totalLessons > 0) && (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-700 dark:text-zinc-200 font-sans font-medium tabular-nums">
                {totalCourses > 0 && (
                  <div className="inline-flex items-baseline gap-2">
                    <span className="font-mono font-semibold text-brand-light">
                      {totalCourses}
                    </span>
                    <span>
                      {totalCourses > 1
                        ? t("catalogue.statFormations", lang)
                        : t("catalogue.statFormationsSingulier", lang)}
                    </span>
                  </div>
                )}

                {totalCourses > 0 && totalModules > 0 && (
                  <span
                    className="text-slate-600 dark:text-zinc-400"
                    aria-hidden="true"
                  >
                    ·
                  </span>
                )}

                {totalModules > 0 && (
                  <div className="inline-flex items-baseline gap-2">
                    <span className="font-mono font-semibold text-brand-light">
                      {totalModules}
                    </span>
                    <span>
                      {totalModules > 1
                        ? t("catalogue.statModules", lang)
                        : t("catalogue.statModulesSingulier", lang)}
                    </span>
                  </div>
                )}

                {(totalCourses > 0 || totalModules > 0) && totalLessons > 0 && (
                  <span
                    className="text-slate-600 dark:text-zinc-400"
                    aria-hidden="true"
                  >
                    ·
                  </span>
                )}

                {totalLessons > 0 && (
                  <div className="inline-flex items-baseline gap-2">
                    <span className="font-mono font-semibold text-brand-light">
                      {totalLessons}
                    </span>
                    <span>
                      {totalLessons > 1
                        ? t("catalogue.statLecons", lang)
                        : t("catalogue.statLeconsSingulier", lang)}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Corps du catalogue + barre de capacités compacte + bandeau d'aide */}
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 pb-24 sm:pb-24 space-y-8 sm:space-y-10">
        {/* Barre éditoriale compacte 3 atouts (dividers hairline, empreinte mobile optimisée) */}
        <section
          aria-label={t("catalogue.apercuTitre", lang)}
          className="rounded-2xl surface-glass border border-[var(--border-subtle)] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--border-subtle)] overflow-hidden"
        >
          {[
            {
              num: "01",
              title: t("catalogue.promesse1Titre", lang),
              desc: t("catalogue.promesse1Desc", lang),
              Icon: Languages,
            },
            {
              num: "02",
              title: t("catalogue.promesse2Titre", lang),
              desc: t("catalogue.promesse2Desc", lang),
              Icon: Smartphone,
            },
            {
              num: "03",
              title: t("catalogue.promesse3Titre", lang),
              desc: t("catalogue.promesse3Desc", lang),
              Icon: ShieldCheck,
            },
          ].map(({ num, title, desc, Icon }) => (
            <div key={num} className="p-4 sm:p-5 flex items-start gap-3.5 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-[var(--surface-well)] border border-[var(--border-subtle)] text-brand-light flex items-center justify-center shrink-0 mt-0.5">
                <Icon className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] font-bold text-brand-light tabular-nums">
                    {num}
                  </span>
                  <h2 className="font-display font-semibold text-sm sm:text-base text-ice-white leading-snug">
                    {title}
                  </h2>
                </div>
                <p className="font-sans text-xs sm:text-[13px] text-slate-700 dark:text-zinc-300 leading-relaxed">
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </section>

        {courses.length === 0 ? (
          <section className="rounded-2xl surface-glass border border-[var(--border-subtle)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 p-6 sm:p-10 space-y-5 text-left">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[var(--surface-well)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0">
                  <PortalSymbol accent="brand" size={28} className="opacity-95" />
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-brand-light">
                  <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t("catalogue.roadmapBadge", lang)}</span>
                </span>
              </div>
              <div className="space-y-2.5">
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-ice-white tracking-tight text-balance">
                  {t("catalogue.vide", lang)}
                </h2>
                <p className="font-sans text-sm sm:text-base text-slate-700 dark:text-zinc-200 max-w-xl leading-relaxed">
                  {t("catalogue.videDescription", lang)}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
                <Button href={localizePath("/inscription", lang)} variant="principal" className="w-full sm:w-auto">
                  {t("final.cta", lang)}
                </Button>
                <Button href={faqHref} variant="carbon" className="w-full sm:w-auto">
                  {t("catalogue.aideBouton", lang)}
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[var(--surface-well)]/75 dark:bg-white/[0.02] border-t lg:border-t-0 lg:border-l border-[var(--border-subtle)] p-6 sm:p-8 flex flex-col justify-center space-y-4">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-brand-light pb-3 border-b border-[var(--border-subtle)]">
                {t("catalogue.apercuTitre", lang)}
              </p>
              <ul className="divide-y divide-[var(--border-faint)] text-sm text-slate-800 dark:text-zinc-200">
                <li className="py-2.5 first:pt-0 flex items-start gap-3">
                  <PlayCircle
                    className="w-4 h-4 text-brand-light shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{t("catalogue.apercuPoint1", lang)}</span>
                </li>
                <li className="py-2.5 flex items-start gap-3">
                  <BarChart3
                    className="w-4 h-4 text-brand-light shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{t("catalogue.apercuPoint2", lang)}</span>
                </li>
                <li className="py-2.5 last:pb-0 flex items-start gap-3">
                  <CheckCircle2
                    className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{t("catalogue.apercuPoint3", lang)}</span>
                </li>
              </ul>
            </div>
          </section>
        ) : (
          <CourseFilters courses={courses} />
        )}

        {/* 3. Bandeau d'aide en bas de page */}
        <section className="rounded-2xl surface-glass border border-[var(--border-subtle)] hover:border-brand/40 transition-colors p-5 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div className="space-y-1.5">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-ice-white tracking-tight">
              {t("catalogue.aideTitre", lang)}
            </h2>
            <p className="font-sans text-sm sm:text-base text-slate-700 dark:text-zinc-200">
              {t("aide.sousTitre", lang)}
            </p>
          </div>

          <Link
            href={faqHref}
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-full bg-[#12141B] text-white dark:bg-[var(--surface-well)] dark:border dark:border-[var(--border-strong)] hover:bg-[#1B1E28] dark:hover:border-brand/55 dark:text-ice-white hover:text-brand-light text-sm font-semibold shadow-sm transition-colors whitespace-nowrap shrink-0 w-full sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light"
          >
            <span>{t("catalogue.aideBouton", lang)}</span>
            <ChevronRight
              className="w-4 h-4 shrink-0"
              strokeWidth={2}
              aria-hidden="true"
            />
          </Link>
        </section>
      </div>
    </>
  );
}

export default async function FormationsPage({ params }: PageProps) {
  const { lang: rawLang } = await params;
  const lang = resolvePageLang(rawLang);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-ice-white selection:bg-brand/30 selection:text-brand-light overflow-x-clip">
      <Navbar />

      <main className="flex-1 flex flex-col">
        <Suspense
          fallback={
            <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-12">
              <CatalogSkeleton />
            </div>
          }
        >
          <CatalogContent lang={lang} />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
