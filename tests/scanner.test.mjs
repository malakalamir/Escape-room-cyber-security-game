import { test } from "node:test";
import assert from "node:assert/strict";
import {
  analyze,
  blocked,
  parseLink,
  verdict,
} from "../frontend/scanner/analysis.js";
import { samples } from "../frontend/scanner/examples.js";
import { lessons } from "../frontend/training/lessons.js";
test("disguised link reports the destination after @", () => {
  const result = analyze(samples[0], 0);
  assert.equal(result.urls[0].hostname, "divert.example");
  assert.equal(result.level, 2);
});
test("rejects unsupported schemes and incomplete input", () => {
  for (const x of ["javascript:void(0)", "file:///a", "http://", "abc def"])
    assert.equal(parseLink(x), null);
});
test("private and training addresses stay local", () => {
  for (const host of [
    "localhost",
    "127.0.0.1",
    "[::1]",
    "team.internal",
    "dispatch.city.example",
    "user@site.com",
    "site.com/?q=1",
    "site.com/#1",
  ])
    assert.ok(blocked(parseLink("https://" + host)), host);
  assert.equal(blocked(parseLink("www.google.com")), "");
});
test("a list match overrides a normal-looking address", () => {
  const result = analyze("https://www.google.com/", 0);
  assert.equal(result.list.length, 0);
  assert.equal(
    verdict({ ...result, hit: true }, true).title,
    "Potential threat detected",
  );
  assert.equal(
    verdict({ ...result, hit: false }, true).title,
    "No known threats detected",
  );
  assert.equal(
    verdict({ ...result, failed: "timeout" }, true).title,
    "Verification unavailable",
  );
});
test("a negative lookup preserves local warnings", () =>
  assert.equal(
    verdict({ ...analyze("http://site.com", 0), hit: false }, true).title,
    "Suspicious website",
  ));
test("email and SMS samples trigger warnings", () => {
  for (const mode of [1, 2])
    assert.ok(analyze(samples[mode], mode).list.length);
});
test("simple negative advice does not request credentials", () =>
  assert.equal(analyze("Never share your password.", 1).list.length, 0));
test("QR payloads are checked as text", () => {
  assert.ok(analyze("WIFI:T:WPA", 3).error);
  assert.equal(analyze(samples[3], 3).level, 2);
});
test("each quiz question has a valid answer and feedback", () => {
  assert.equal(lessons.length, 9);
  for (const [, answers, key, reason] of lessons) {
    assert.ok(answers[key]);
    assert.ok(reason);
  }
});
