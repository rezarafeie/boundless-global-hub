import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { keepMissedRefs, reopenDeadline, shouldMarkMissed } from "./challenge-policy.ts";

const H = 3600_000;
const base = { deadlineMs: 100 * H, submittedMs: null, nowMs: 101 * H };

Deno.test("unsubmitted mission is missed after its deadline", () => {
  assertEquals(shouldMarkMissed({ ...base, status: "available" }), true);
  assertEquals(shouldMarkMissed({ ...base, status: "started" }), true);
  assertEquals(shouldMarkMissed({ ...base, status: "available", nowMs: 99 * H }), false);
});
Deno.test("work waiting for AI or coach review is never missed", () => {
  for (const status of ["submitted", "pending_ai", "pending_review"]) {
    assertEquals(shouldMarkMissed({ ...base, status, submittedMs: 90 * H }), false);
  }
});
Deno.test("on-time submission sent back for revision is not missed", () => {
  assertEquals(shouldMarkMissed({ ...base, status: "needs_revision", submittedMs: 90 * H }), false);
});
Deno.test("a paused participant gets no new missed days", () => {
  assertEquals(shouldMarkMissed({ ...base, status: "available", locked: true }), false);
  assertEquals(shouldMarkMissed({ ...base, status: "available", preJoin: true, locked: true }), false);
});
Deno.test("lock only keeps days that are still missed", () => {
  assertEquals(keepMissedRefs(["day:7", "day:10", "day:11"], [10, 11]), ["day:10", "day:11"]);
  assertEquals(keepMissedRefs(["day:7"], []), []);
});
Deno.test("reopened missions get one more day each and never an earlier deadline", () => {
  assertEquals(reopenDeadline(0, 0, null), 24 * H);
  assertEquals(reopenDeadline(2, 0, null), 72 * H);
  assertEquals(reopenDeadline(0, 0, 30 * H), 30 * H);
});
