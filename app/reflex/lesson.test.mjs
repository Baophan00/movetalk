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
import { readFileSync } from "node:fs";
const clips = JSON.parse(
  readFileSync(new URL("./clips.json", import.meta.url)),
);
const seen = new Set();
for (const card of cards) {
  const spoken = [
    card.en,
    card.q,
    card.chunk?.[0],
    card.contrast?.[0],
    ...(card.more || []),
    ...(card.chain || []),
    ...(card.lines || []).filter((_, i) => i % 3 !== 1),
  ].filter(Boolean);
  for (const text of spoken) {
    assert.ok(clips[text], text);
    seen.add(text);
  }
}
assert.equal(seen.size, Object.keys(clips).length);
assert.equal(
  groups[0].filter((c) => !c.en.includes(" ") && !c.chunk).length,
  0,
);
console.log(seen.size, "spoken prompts covered");
import { plan, target } from "./plan.js";
assert.deepEqual(plan.map(target), [30, 30, 24]);
for (const day of plan)
  for (const [, items] of day.steps) {
    assert.ok(items.every((item) => cards.includes(item)));
    assert.equal(new Set(items).size, items.length);
  }
for (const c of groups[1]) assert.ok(c.en.includes(c.stress));
