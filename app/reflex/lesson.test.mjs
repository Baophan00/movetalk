import assert from "node:assert/strict";
import { cards, groups } from "./lesson.js";
assert.deepEqual(
  groups.map((g) => g.length),
  [25, 30, 20, 15, 10],
);
assert.equal(new Set(cards.map((c) => c.id)).size, 100);
for (const c of cards) {
  assert.ok(c.vi || c.title);
  assert.ok(c.en || c.lines);
  if (c.m === 0) {
    assert.equal(c.translations.length, 2);
    assert.ok(c.ipa);
  }
  if (c.m === 1) assert.match(c.en, /^(Are|Do) you .*\?$/);
  if (c.m === 2) assert.equal(new Set(c.chain).size, 3);
  if (c.m === 3) assert.match(c.q, /\?$/);
  if (c.m === 4) assert.equal(c.lines.length, 9);
  assert.ok(!JSON.stringify(c).includes("undefined"));
}
console.log("All five Foundation 1 groups passed");
