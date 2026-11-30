export function slugifyCourseText(input: string, maxLength = 80): string {
  const cleaned = input
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");

  return cleaned.slice(0, maxLength).replace(/-+$/g, "");
}

export function computeNextLessonOrder(
  lessons: ReadonlyArray<{ order: number }>
): number {
  if (lessons.length === 0) return 1;
  let maxOrder = 0;
  for (const lesson of lessons) {
    if (Number.isFinite(lesson.order) && lesson.order > maxOrder) {
      maxOrder = lesson.order;
    }
  }
  return Math.max(lessons.length + 1, maxOrder + 1);
}

export function computeOrderUpdatesForMove(
  lessons: ReadonlyArray<{ id: string; order: number }>,
  lessonId: string,
  direction: "up" | "down"
): Array<{ id: string; order: number }> {
  const idx = lessons.findIndex((l) => l.id === lessonId);
  if (idx < 0) return [];
  const target = direction === "up" ? idx - 1 : idx + 1;
  if (target < 0 || target >= lessons.length) return [];

  const a = lessons[idx];
  const b = lessons[target];

  if (a.order !== b.order) {
    return [
      { id: a.id, order: b.order },
      { id: b.id, order: a.order },
    ];
  }

  // Normalize sequential 1-based orders when duplicate orders (e.g. 0 & 0) exist
  const reordered = [...lessons];
  reordered[idx] = b;
  reordered[target] = a;
  return reordered.map((item, position) => ({
    id: item.id,
    order: position + 1,
  }));
}

export interface AdminLessonLike {
  id: string;
  moduleId: string;
  moduleTitle: string;
  order: number;
  durationMinutes?: number;
}

export interface AdminModuleGroup<T extends AdminLessonLike = AdminLessonLike> {
  key: string;
  moduleId: string;
  moduleTitle: string;
  totalDurationMinutes: number;
  lessons: T[];
}

export function getLessonModuleKey(lesson: Pick<AdminLessonLike, "moduleId" | "moduleTitle">): string {
  const id = (lesson.moduleId || "").trim();
  if (id) return id;
  const title = (lesson.moduleTitle || "").trim();
  return title ? slugifyCourseText(title, 80) || title.toLowerCase() : "modil-01";
}

export function groupLessonsByModule<T extends AdminLessonLike>(
  lessons: readonly T[]
): AdminModuleGroup<T>[] {
  const sorted = [...lessons].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const groups: AdminModuleGroup<T>[] = [];
  const map = new Map<string, AdminModuleGroup<T>>();

  for (const lesson of sorted) {
    const key = getLessonModuleKey(lesson);
    let group = map.get(key);
    if (!group) {
      group = {
        key,
        moduleId: (lesson.moduleId || "").trim() || key,
        moduleTitle: (lesson.moduleTitle || "").trim() || key,
        totalDurationMinutes: 0,
        lessons: [],
      };
      map.set(key, group);
      groups.push(group);
    }
    group.lessons.push(lesson);
    group.totalDurationMinutes +=
      typeof lesson.durationMinutes === "number" && lesson.durationMinutes > 0
        ? lesson.durationMinutes
        : 0;
  }

  return groups;
}

function buildChangedOrderUpdates<T extends AdminLessonLike>(
  original: readonly T[],
  reordered: readonly T[]
): Array<{ id: string; order: number }> {
  const originalOrderById = new Map(original.map((item) => [item.id, item.order]));
  const updates: Array<{ id: string; order: number }> = [];

  reordered.forEach((item, index) => {
    const nextOrder = index + 1;
    if (originalOrderById.get(item.id) !== nextOrder) {
      updates.push({ id: item.id, order: nextOrder });
    }
  });

  return updates;
}

export function computeOrderUpdatesForLessonInModule<T extends AdminLessonLike>(
  lessons: readonly T[],
  lessonId: string,
  direction: "up" | "down"
): Array<{ id: string; order: number }> {
  const groups = groupLessonsByModule(lessons);
  const originalSorted = groups.flatMap((g) => g.lessons);

  let changed = false;
  const nextGroups = groups.map((group) => {
    const idx = group.lessons.findIndex((l) => l.id === lessonId);
    if (idx < 0) return group;
    const target = direction === "up" ? idx - 1 : idx + 1;
    if (target < 0 || target >= group.lessons.length) return group;

    const nextLessons = [...group.lessons];
    const tmp = nextLessons[idx];
    nextLessons[idx] = nextLessons[target];
    nextLessons[target] = tmp;
    changed = true;
    return { ...group, lessons: nextLessons };
  });

  if (!changed) return [];
  const reordered = nextGroups.flatMap((g) => g.lessons);
  return buildChangedOrderUpdates(originalSorted, reordered);
}

export function computeOrderUpdatesForModuleMove<T extends AdminLessonLike>(
  lessons: readonly T[],
  moduleKey: string,
  direction: "up" | "down"
): Array<{ id: string; order: number }> {
  const groups = groupLessonsByModule(lessons);
  const idx = groups.findIndex((g) => g.key === moduleKey);
  if (idx < 0) return [];
  const target = direction === "up" ? idx - 1 : idx + 1;
  if (target < 0 || target >= groups.length) return [];

  const originalSorted = groups.flatMap((g) => g.lessons);
  const nextGroups = [...groups];
  const tmp = nextGroups[idx];
  nextGroups[idx] = nextGroups[target];
  nextGroups[target] = tmp;

  const reordered = nextGroups.flatMap((g) => g.lessons);
  return buildChangedOrderUpdates(originalSorted, reordered);
}

export function computeTotalLessonsDuration(
  lessons: ReadonlyArray<{ durationMinutes?: number }>
): number {
  return lessons.reduce((sum, l) => {
    const d = typeof l.durationMinutes === "number" && l.durationMinutes > 0 ? l.durationMinutes : 0;
    return sum + d;
  }, 0);
}

