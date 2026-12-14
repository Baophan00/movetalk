import { build } from "esbuild";
import { readFileSync as read, writeFileSync as write } from "node:fs";
import { join, dirname } from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
process.chdir(dirname(fileURLToPath(import.meta.url)));
const root = process.argv[2];
const index = join(root, "index.html");
const html = read(index, "utf8");
const base = "/assets/index-DSj0MfGY.js";
if (!html.includes(base))
  throw Error("Expected the unmodified MoveTalk L01 base release");
const old = read(join(root, base), "utf8");
if (
  createHash("sha256").update(old).digest("hex") !==
  "9b7cd68d96eaeb88212e42a9b0a7b8443817e159e7257e6ae19b4b10f1c3a2b6"
)
  throw Error("Base release changed");
const route =
  "i===`reflex`&&(0,V.jsx)(nA,{reviewMode:m,onBack:()=>O(`today`)})";
if (
  old.split(route).length !== 2 ||
  !old.includes("function jz(){") ||
  !old.includes("name:e.name,onOpenLesson")
)
  throw Error("Review shell adapter before building");
const { outputFiles } = await build({
  absWorkingDir: process.cwd(),
  entryPoints: ["Reflex.jsx"],
  outdir: "out",
  write: false,
  minify: true,
  external: ["react"],
  bundle: true,
  globalName: "RX",
  loader: { ".jpg": "dataurl" },
});
const js = outputFiles.find((f) => f.path.endsWith(".js")).text;
const css = outputFiles.find((f) => f.path.endsWith(".css")).text;
const wrapper =
  "function MoveL01Factory(require){" +
  js +
  "\nreturn RX.default}\nlet MoveL01;";
const updated = old
  .replace("function jz(){", () => wrapper + "function jz(){")
  .replace(
    route,
    "i===`reflex`&&(0,V.jsx)(MoveL01??=MoveL01Factory(()=>v),{userId:e.id,Legacy:nA,clipFor:Bh,voice:Ih,reviewMode:m,onBack:()=>O(`today`)},e.id)",
  );
const hash = createHash("sha256")
  .update(updated + css)
  .digest("hex")
  .slice(0, 10);
const path = "/assets/movel01-" + hash;
write(join(root, path + ".js"), updated);
write(join(root, path + ".css"), css);
write(
  index,
  html
    .replace(base, path + ".js")
    .replace(
      "</head>",
      '<link rel="stylesheet" href="' + path + '.css"></head>',
    ),
);
console.log(path);
