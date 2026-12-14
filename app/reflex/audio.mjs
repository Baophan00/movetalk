import { cards } from "./lesson.js";
import { createHash } from "node:crypto";
const lines = cards
  .flatMap((c) => [
    c.en,
    c.q,
    c.chunk?.[0],
    c.contrast?.[0],
    ...(c.more || []),
    ...(c.chain || []),
    ...(c.lines || []).filter((_, i) => i % 3 !== 1),
  ])
  .filter(Boolean);
console.log(
  JSON.stringify(
    Object.fromEntries(
      lines.map((t) => [
        t,
        createHash("sha256").update(t).digest("hex").slice(0, 14),
      ]),
    ),
    null,
    2,
  ),
);
