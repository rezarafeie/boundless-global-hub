// Local learning progress for the preview (per-browser). The production version
// would read/write the existing lesson progress records instead.
const KEY = "rafiei-v2-progress";

type Store = { done: Record<string, true>; pos: Record<string, number>; last: Record<string, string> };

const read = (): Store => {
  try {
    return { done: {}, pos: {}, last: {}, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    return { done: {}, pos: {}, last: {} };
  }
};
const write = (s: Store) => {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* quota */ }
};

export const progress = {
  isDone: (lessonId: string) => !!read().done[lessonId],
  setDone(lessonId: string, v = true) {
    const s = read();
    if (v) s.done[lessonId] = true; else delete s.done[lessonId];
    write(s);
  },
  getPos: (lessonId: string) => read().pos[lessonId] || 0,
  setPos(lessonId: string, t: number) {
    const s = read();
    s.pos[lessonId] = Math.floor(t);
    write(s);
  },
  getLast: (slug: string) => read().last[slug],
  setLast(slug: string, lessonId: string) {
    const s = read();
    s.last[slug] = lessonId;
    write(s);
  },
  doneCount: (ids: string[]) => {
    const d = read().done;
    return ids.filter((i) => d[i]).length;
  },
};
