import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ChevronRight } from "lucide-react";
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
      <section className="relative w-full pt-12 pb-10 sm:pt-16 sm:pb-12 overflow-hidden bg-transparent transition-colors duration-200">
        <div
          className="absolute inset-x-0 top-0 h-[440px] pointer-events-none opacity-50 dark:opacity-100"
          style={{
            background:
              "radial-gradient(ellipse 65% 55% at 50% 0%, var(--brand-glow) 0%, var(--brand-glow-soft) 48%, transparent 78%)",
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
          <p className="animate-hero-1 font-mono text-xs uppercase tracking-[0.18em] text-brand-light">
            {t("catalogue.badge", lang)}
          </p>

          <h1 className="animate-hero-2 font-display font-bold text-3xl sm:text-5xl lg:text-6xl tracking-[-0.025em] text-ice-white leading-[1.06] max-w-3xl text-balance">
            <span className="block">{t("catalogue.titreLigne1", lang)}</span>
            <span className="block">
              {t("catalogue.titreLigne2Prefix", lang)}
              <span className="font-serif italic font-normal bg-gradient-to-r from-[#EB4A15] to-[#B83207] dark:from-[#FF8C61] dark:to-[#FF5B22] bg-clip-text text-transparent pr-1.5">
                {t("catalogue.titreLigne2Accent", lang)}
              </span>
            </span>
          </h1>

          <p className="animate-hero-2 font-sans text-base sm:text-lg text-slate-600 dark:text-ice-white/70 leading-relaxed max-w-2xl text-balance">
            {t("catalogue.sousTitre", lang)}
          </p>

          <div className="animate-hero-3 flex flex-wrap items-center gap-6 pt-1">
            {totalCourses > 0 ? (
              <Button
                href="#disponibles"
                variant="principal"
                className="pl-6 pr-2.5 py-2"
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
              <Button href={faqHref} variant="secondaire">
                {t("catalogue.aideBouton", lang)}
              </Button>
            )}

            {(totalCourses > 0 || totalModules > 0 || totalLessons > 0) && (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-700 dark:text-ice-white/75 font-sans font-medium tabular-nums">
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
                    className="text-slate-500 dark:text-ice-white/30"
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
                    className="text-slate-500 dark:text-ice-white/30"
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

      {/* 2. Corps du catalogue + bandeau d'aide */}
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 pb-16 sm:pb-24 space-y-14">
        {courses.length === 0 ? (
          <section className="flex flex-col items-center justify-center text-center p-8 sm:p-14 rounded-2xl surface-glass border border-[var(--border-subtle)]">
            <div className="w-16 h-16 rounded-2xl bg-[var(--surface-well)] border border-[var(--border-subtle)] flex items-center justify-center mb-6">
              <PortalSymbol accent="brand" size={38} className="opacity-95" />
            </div>
            <h2 className="font-display font-semibold text-xl sm:text-2xl text-ice-white mb-2">
              {t("catalogue.vide", lang)}
            </h2>
            <p className="font-sans text-sm sm:text-base text-slate-600 dark:text-ice-white/70 max-w-md mx-auto leading-relaxed">
              {t("catalogue.videDescription", lang)}
            </p>
          </section>
        ) : (
          <CourseFilters courses={courses} />
        )}

        {/* 3. Bandeau d'aide en bas de page */}
        <section className="rounded-2xl surface-glass border border-[var(--border-subtle)] hover:border-brand/40 transition-colors p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="space-y-1.5">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-ice-white tracking-tight">
              {t("catalogue.aideTitre", lang)}
            </h2>
            <p className="font-sans text-sm sm:text-base text-slate-600 dark:text-ice-white/70">
              {t("aide.contactBientot", lang)}
            </p>
          </div>

          <Link
            href={faqHref}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-[#12141B] text-white dark:bg-[var(--surface-well)] dark:border dark:border-[var(--border-strong)] hover:bg-[#1B1E28] dark:hover:border-brand/55 dark:text-ice-white hover:text-brand-light text-sm font-semibold shadow-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-light"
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
