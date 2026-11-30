import type { MetadataRoute } from "next";
import { isValidCoverUrl } from "@/lib/admin/cover";
import { getPublishedCourses } from "@/lib/courses/queries";
import { LEGAL_DRAFT } from "@/lib/legal/config";
import { getSiteUrl } from "@/lib/site";

function buildBilingualEntries(
  siteUrl: string,
  basePath: string,
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>,
  priority: number,
  options?: {
    lastModified?: Date;
    images?: string[];
  }
): MetadataRoute.Sitemap {
  const frUrl = `${siteUrl}${basePath === "/" ? "/" : basePath}`;
  const htUrl = `${siteUrl}${basePath === "/" ? "/ht" : `/ht${basePath}`}`;
  const languages = {
    fr: frUrl,
    ht: htUrl,
    "x-default": frUrl,
  };
  const lastModified = options?.lastModified ?? new Date();
  const images =
    options?.images && options.images.length > 0 ? options.images : undefined;

  return [
    {
      url: frUrl,
      lastModified,
      changeFrequency,
      priority,
      alternates: { languages },
      ...(images ? { images } : {}),
    },
    {
      url: htUrl,
      lastModified,
      changeFrequency,
      priority,
      alternates: { languages },
      ...(images ? { images } : {}),
    },
  ];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    ...buildBilingualEntries(siteUrl, "/", "weekly", 1.0, {
      lastModified: now,
    }),
    ...buildBilingualEntries(siteUrl, "/formations", "weekly", 0.9, {
      lastModified: now,
    }),
    ...buildBilingualEntries(siteUrl, "/faq", "monthly", 0.7, {
      lastModified: now,
    }),
    ...buildBilingualEntries(siteUrl, "/a-propos", "monthly", 0.7, {
      lastModified: now,
    }),
    ...(LEGAL_DRAFT
      ? []
      : [
          ...buildBilingualEntries(siteUrl, "/conditions", "yearly", 0.3, {
            lastModified: now,
          }),
          ...buildBilingualEntries(siteUrl, "/confidentialite", "yearly", 0.3, {
            lastModified: now,
          }),
        ]),
  ];

  const courses = await getPublishedCourses();
  const courseRoutes: MetadataRoute.Sitemap = courses
    .filter((course) => Boolean(course.slug))
    .flatMap((course) => {
      const parsedDate = course.updatedAt ? new Date(course.updatedAt) : null;
      const lastModified =
        parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : now;
      const images =
        isValidCoverUrl(course.coverUrl) && course.coverUrl?.startsWith("https://")
          ? [course.coverUrl]
          : undefined;

      return buildBilingualEntries(
        siteUrl,
        `/formations/${course.slug}`,
        "weekly",
        0.8,
        { lastModified, images }
      );
    });

  return [...staticRoutes, ...courseRoutes];
}
