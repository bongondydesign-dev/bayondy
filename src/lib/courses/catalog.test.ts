import test from "node:test";
import assert from "node:assert/strict";
import type { PublicCourse } from "@/types/firestore";
import {
  computeCatalogStats,
  extractCatalogFilterOptions,
  filterCatalogCourses,
} from "./catalog";

function makeCourse(overrides: Partial<PublicCourse> = {}): PublicCourse {
  return {
    id: "c1",
    slug: "formation-test",
    title: "Formation Test",
    shortDescription: "Description courte",
    description: "Description",
    priceUSD: null,
    priceHTG: null,
    coverUrl: null,
    level: "debutant",
    language: "ht",
    durationMinutes: 60,
    lessonsCount: 5,
    syllabus: [],
    ...overrides,
  };
}

test("computeCatalogStats sums published courses, modules, and positive lessonsCount", () => {
  assert.deepEqual(computeCatalogStats([]), {
    totalCourses: 0,
    totalModules: 0,
    totalLessons: 0,
  });

  const courses = [
    makeCourse({
      id: "c1",
      lessonsCount: 8,
      syllabus: [{ title: "Mod 1", lessons: [] }, { title: "Mod 2", lessons: [] }],
    }),
    makeCourse({ id: "c2", lessonsCount: 12, syllabus: [{ title: "Mod 1", lessons: [] }] }),
    makeCourse({ id: "c3", lessonsCount: 0 }),
  ];

  assert.deepEqual(computeCatalogStats(courses), {
    totalCourses: 3,
    totalModules: 3,
    totalLessons: 20,
  });
});

test("extractCatalogFilterOptions returns only levels and languages present in published courses", () => {
  const courses = [
    makeCourse({ id: "c1", level: "avance", language: "fr" }),
    makeCourse({ id: "c2", level: "debutant", language: "ht" }),
    makeCourse({ id: "c3", level: "debutant", language: "fr" }),
  ];

  assert.deepEqual(extractCatalogFilterOptions(courses), {
    levels: ["debutant", "avance"],
    languages: ["ht", "fr"],
  });
  assert.deepEqual(extractCatalogFilterOptions([]), {
    levels: [],
    languages: [],
  });
});

test("filterCatalogCourses filters by level, language, query, and sorts results", () => {
  const courses = [
    makeCourse({
      id: "c1",
      title: "React Basics",
      level: "debutant",
      language: "ht",
      priceHTG: 3500,
      durationMinutes: 90,
      lessonsCount: 6,
      syllabus: [{ title: "Introduction", lessons: [{ title: "JSX" }] }],
    }),
    makeCourse({
      id: "c2",
      title: "Next.js Pro",
      level: "intermediaire",
      language: "fr",
      priceHTG: 5000,
      durationMinutes: 180,
      lessonsCount: 12,
    }),
    makeCourse({
      id: "c3",
      title: "CSS Moderne",
      level: "debutant",
      language: "fr",
      priceHTG: 2000,
      durationMinutes: 60,
      lessonsCount: 4,
    }),
  ];

  assert.equal(filterCatalogCourses(courses, "all", "all").length, 3);
  assert.deepEqual(
    filterCatalogCourses(courses, "debutant", "all").map((c) => c.id),
    ["c1", "c3"]
  );
  assert.deepEqual(
    filterCatalogCourses(courses, "all", "fr").map((c) => c.id),
    ["c2", "c3"]
  );
  assert.deepEqual(
    filterCatalogCourses(courses, "intermediaire", "ht"),
    []
  );
  assert.deepEqual(
    filterCatalogCourses(courses, "all", "all", "jsx").map((c) => c.id),
    ["c1"]
  );
  assert.deepEqual(
    filterCatalogCourses(courses, "all", "all", "", "price-asc").map((c) => c.id),
    ["c3", "c1", "c2"]
  );
  assert.deepEqual(
    filterCatalogCourses(courses, "all", "all", "", "lessons-desc").map((c) => c.id),
    ["c2", "c1", "c3"]
  );
});
