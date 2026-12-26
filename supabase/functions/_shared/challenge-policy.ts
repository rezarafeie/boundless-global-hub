// Pure rules for when a challenge mission counts as missed and how a paid
// penalty lock follows the missed days. Kept free of I/O so it can be tested.

export const AWAITING_REVIEW = ["submitted", "pending_ai", "pending_review"];

export function shouldMarkMissed(i: {
  status: string;
  deadlineMs: number | null;
  submittedMs: number | null;
  nowMs: number;
  preJoin?: boolean;
  locked?: boolean;
}): boolean {
  // A paused participant cannot open missions, so no new day may be charged.
  if (i.locked) return false;
  // Work handed in and waiting for AI or the coach is never a missed day.
  if (AWAITING_REVIEW.includes(i.status)) return false;
  // Handed in on time but sent back for revision: stays open, not penalised.
  if (i.status === "needs_revision" && (i.submittedMs == null || i.deadlineMs == null || i.submittedMs <= i.deadlineMs)) return false;
  if (i.preJoin) return true;
  return i.deadlineMs != null && i.nowMs > i.deadlineMs;
}

// A lock may only charge days that are still missed.
export function keepMissedRefs(refs: string[], missedDays: number[]): string[] {
  const missed = new Set(missedDays);
  return refs.filter((r) => {
    const m = /^day:(\d+)$/.exec(String(r ?? ""));
    return m ? missed.has(Number(m[1])) : true;
  });
}

// Reopened missions get one extra day each, in order, never an earlier deadline.
export function reopenDeadline(index: number, nowMs: number, currentMs: number | null): number {
  const next = nowMs + (index + 1) * 24 * 3600_000;
  return currentMs != null && currentMs > next ? currentMs : next;
}
