import type { CourseLanguage, CourseLevel, PublicCourse } from "@/types/firestore";

const LEVEL_ORDER: CourseLevel[] = ["debutant", "intermediaire", "avance"];
const LANGUAGE_ORDER: CourseLanguage[] = ["ht", "fr", "en"];

export interface CatalogStats {
  totalCourses: number;
  totalModules: number;
  totalLessons: number;
}

export interface CatalogFilterOptions {
  levels: CourseLevel[];
  languages: CourseLanguage[];
}

export type CatalogSortOption =
  | "default"
  | "price-asc"
  | "duration-desc"
  | "lessons-desc";

export function computeCatalogStats(courses: readonly PublicCourse[]): CatalogStats {
  const totalCourses = courses.length;
  let totalModules = 0;
  let totalLessons = 0;

  for (const course of courses) {
    if (Array.isArray(course.syllabus)) {
      totalModules += course.syllabus.length;
    }
    const count =
      typeof course.lessonsCount === "number" && course.lessonsCount > 0
        ? course.lessonsCount
        : 0;
    totalLessons += count;
  }

  return { totalCourses, totalModules, totalLessons };
}

export function extractCatalogFilterOptions(
  courses: readonly PublicCourse[]
): CatalogFilterOptions {
  const presentLevels = new Set<CourseLevel>();
  const presentLanguages = new Set<CourseLanguage>();

  for (const course of courses) {
    if (course.level) {
      presentLevels.add(course.level);
    }
    if (course.language) {
      presentLanguages.add(course.language);
    }
  }

  const levels = LEVEL_ORDER.filter((lvl) => presentLevels.has(lvl));
  for (const lvl of presentLevels) {
    if (!levels.includes(lvl)) levels.push(lvl);
  }

  const languages = LANGUAGE_ORDER.filter((lang) => presentLanguages.has(lang));
  for (const lang of presentLanguages) {
    if (!languages.includes(lang)) languages.push(lang);
  }

  return { levels, languages };
}

export function matchesCourseQuery(course: PublicCourse, rawQuery: string): boolean {
  const normalizedQuery = rawQuery.trim().toLowerCase();
  if (!normalizedQuery) return true;

  if ((course.title || "").toLowerCase().includes(normalizedQuery)) return true;
  if ((course.shortDescription || "").toLowerCase().includes(normalizedQuery)) return true;
  if ((course.description || "").toLowerCase().includes(normalizedQuery)) return true;

  if (Array.isArray(course.syllabus)) {
    for (const mod of course.syllabus) {
      if ((mod.title || "").toLowerCase().includes(normalizedQuery)) return true;
      if (Array.isArray(mod.lessons)) {
        for (const lesson of mod.lessons) {
          if ((lesson.title || "").toLowerCase().includes(normalizedQuery)) return true;
        }
      }
    }
  }

  return false;
}

function getComparablePrice(course: PublicCourse): number {
  if (typeof course.priceHTG === "number" && course.priceHTG > 0) {
    return course.priceHTG;
  }
  if (typeof course.priceUSD === "number" && course.priceUSD > 0) {
    return course.priceUSD * 135;
  }
  return Number.POSITIVE_INFINITY;
}

export function sortCatalogCourses(
  courses: readonly PublicCourse[],
  sort: CatalogSortOption = "default"
): PublicCourse[] {
  if (sort === "default") return [...courses];

  const copy = [...courses];
  copy.sort((a, b) => {
    if (sort === "price-asc") {
      return getComparablePrice(a) - getComparablePrice(b);
    }
    if (sort === "duration-desc") {
      return (b.durationMinutes || 0) - (a.durationMinutes || 0);
    }
    if (sort === "lessons-desc") {
      return (b.lessonsCount || 0) - (a.lessonsCount || 0);
    }
    return 0;
  });
  return copy;
}

export function filterCatalogCourses(
  courses: readonly PublicCourse[],
  selectedLevel: CourseLevel | "all",
  selectedLanguage: CourseLanguage | "all",
  query = "",
  sort: CatalogSortOption = "default"
): PublicCourse[] {
  const filtered = courses.filter((course) => {
    if (selectedLevel !== "all" && course.level !== selectedLevel) {
      return false;
    }
    if (selectedLanguage !== "all" && course.language !== selectedLanguage) {
      return false;
    }
    if (query && !matchesCourseQuery(course, query)) {
      return false;
    }
    return true;
  });

  return sortCatalogCourses(filtered, sort);
}
