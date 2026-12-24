import { test } from "node:test";
import assert from "node:assert/strict";
import { haceCuanto } from "./avisos.ts";

test("hace cuánto pasó", () => {
  const ahora = new Date("2026-12-24T12:00:00Z");
  assert.equal(haceCuanto("2026-12-24T12:00:30Z", ahora), "ahora");
  assert.equal(haceCuanto("2026-12-24T11:55:00Z", ahora), "hace 5 min");
  assert.equal(haceCuanto("2026-12-24T09:00:00Z", ahora), "hace 3 h");
  assert.equal(haceCuanto("2026-12-23T09:00:00Z", ahora), "hace 1 día");
  assert.equal(haceCuanto("2026-12-21T09:00:00Z", ahora), "hace 3 días");
});
