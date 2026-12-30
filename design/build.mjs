// Rebuilds the site with the Pure design on top of the last upstream release.
// Usage: node design/build.mjs [upstream git ref]   (needs esbuild: npm i --no-save esbuild)
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, "..");
const { transformSync } = createRequire(process.env.ESBUILD_FROM || import.meta.url)("esbuild");
const REF = process.argv[2] || "4d275f3b28b0ec987b16040dac09ea5de3c91c57";
const up = (f) => execFileSync("git", ["show", `${REF}:${f}`], { cwd: root, maxBuffer: 1 << 28 });
const hash = (b) => createHash("sha256").update(b).digest("base64url").replace(/[-_]/g, "").slice(0, 12);
const put = (dir, ext, body) => { const n = `static/${dir}/${hash(body)}.${ext}`; writeFileSync(join(root, n), body); return n; };
// Every patch must match exactly once: a silent miss would ship a half-applied design.
const patch = (src, list, name) => list.reduce((s, [a, b]) => {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(`${name}: expected 1 match, got ${n}: ${a.slice(0, 90)}`);
  return s.replace(a, () => b);
}, src);

let html = String(up("index.html")), sw = String(up("sw.js"));
const APP = /src="(static\/js\/[^"]+)"><\/script><\/body>/.exec(html)[1];
const BOOT = /<script src="(static\/js\/[^"]+)"><\/script><meta name="viewport"/.exec(html)[1];

const LOOK = 'document.documentElement.dataset.skin';
const app = patch(String(up(APP)), [
  ["let Yt=!1;function Br(){", () => readFileSync(join(here, "screens.js"), "utf8")].map((x, k) => (k ? transformSync(x(), { minifyWhitespace: true, minifySyntax: true, charset: "utf8" }).code + "let Yt=!1;function Br(){" : x)),
  ["return`${pl()}${jt()}\n  <div class=\"top\">", "if(snOn())return snToday({dog:e,date:a,today:t,sel:n,isToday:o,day:r,monday:l,now:m,cats:g,alerts:z,anim:x,eod:ve,title:P,sub:j});return`${pl()}${jt()}\n  <div class=\"top\">"],
  ['return`${jt()}${Pi(i("Santé"),e.name)}', 'if(snOn())return snHealth({dog:e,meds:n,doses:s,dosesDone:o,vax:u,growth:l,weights:p,w:m,clean:h,food:g,pee:w});return`${jt()}${Pi(i("Santé"),e.name)}'],
  // Appearance settings: three looks, palettes for the two coloured ones
  [`rl=()=>{const e=${LOOK}==="classic"?"classic":"aurora"`, `rl=()=>{const e=${LOOK}`],
  ['return(e==="aurora"?`<div class="pal-pick"', 'return(e!=="classic"?`<div class="pal-pick"'],
  ['[["aurora","a","Aurora","Nouveau design lumineux"]', '[["pure","s",snT("Épuré"),snT("Simple et clair")],["aurora","a","Aurora","Nouveau design lumineux"]'],
  [`case"skin":{const n=a.dataset.v==="classic"?"classic":"aurora";`, `case"skin":{const n=["classic","aurora"].includes(a.dataset.v)?a.dataset.v:"pure";`],
  ['localStorage.setItem("dl-skin",n),localStorage.setItem("dl-style-asked","1")', 'localStorage.setItem("dl-look",n),localStorage.setItem("dl-style-asked","1")'],
  ['q(i(n==="aurora"?"Design Aurora activé":"Design classique activé"))', 'q(n==="pure"?snT("Design Épuré activé"):i(n==="aurora"?"Design Aurora activé":"Design classique activé"))'],
  // The old Aurora/Classic chooser no longer interrupts the first launch
  ["function Ku(){", "function Ku(){return!0;"],
  // Growth chart: at most seven age labels, so they stop overlapping after two years
  ["for(let x=r;x<=o;x+=o>14?4:2)j.push(x)", "{const st=[2,4,6,12,24,36].find(q=>o/q<=7)||48;for(let x=st<6?r:st;x<=o;x+=st)j.push(x)}"],
  // Intro film: once per device, not at every visit
  ['t=()=>{a.classList.remove("cine-pre"),bn.on=!1,no(),', 't=()=>{a.classList.remove("cine-pre"),bn.on=!1;try{localStorage.setItem("dl-film","1")}catch{}no(),'],
], "app");

const boot = patch(String(up(BOOT)), [
  ['var k=localStorage.getItem("dl-skin");document.documentElement.dataset.skin=k==="classic"?"classic":"aurora";', 'var k=localStorage.getItem("dl-look");document.documentElement.dataset.skin=k==="classic"||k==="aurora"?k:"pure";'],
  ['document.documentElement.dataset.skin="aurora"', 'document.documentElement.dataset.skin="pure"'],
  ['p&&(document.documentElement.dataset.pal=p)', 'document.documentElement.dataset.pal=p||"ocean"'],
  ["!sa&&!matchMedia", '!sa&&!localStorage.getItem("dl-film")&&!matchMedia'],
], "boot");

const media = {};
for (const f of ["text"]) for (const s of ["latin", "latin-ext", "cyrillic"]) media[`${f}-${s}`] = put("media", "woff2", readFileSync(join(here, `fonts/${f}-${s}.woff2`)));
const DARK = `--bg:#000;--card:#1c1c1e;--fg:#fff;--fg2:#a1a1a8;--fg3:#5c5c61;--sep:#38383a;--fill:#2c2c2e;--fill2:#3a3a3c;--sn-go:var(--sn-go-d);--accent:var(--sn-ink-d);--accent-soft:color-mix(in srgb,var(--sn-ink-d) 18%,transparent);--green:#30d158;--orange:#ff9f0a;--teal:#40c8e0;--purple:#bf5af2;--pink:#ff375f;--red:#ff6961;--blue:#0a84ff;--gray:#98989d;--bar:rgba(22,22,24,.78);--seg-on:#636366;--studio-a:#2c2c2e;--studio-b:#1c1c1e;color-scheme:dark`;
const css = readFileSync(join(here, "theme.css"), "utf8")
  .replace("@@DARK@@", `@media(prefers-color-scheme:dark){:root[data-skin="pure"]:not([data-theme="light"]){${DARK}}}:root[data-skin="pure"][data-theme="dark"]{${DARK}}@media(prefers-color-scheme:dark){:root[data-skin="pure"]:not([data-theme="light"]) :is(.sheet,.tuto-card,.notif){${DARK};--bg:#1c1c1e;--card:#2c2c2e;--fill:#3a3a3c;--fill2:#48484a}}:root[data-skin="pure"][data-theme="dark"] :is(.sheet,.tuto-card,.notif){${DARK};--bg:#1c1c1e;--card:#2c2c2e;--fill:#3a3a3c;--fill2:#48484a}`)
  .replace(/@@([\w-]+)@@/g, (_, k) => media[k].split("/").pop());

const old = existsSync(join(here, "built.json")) ? JSON.parse(readFileSync(join(here, "built.json"), "utf8")) : [];
const out = { app: put("js", "js", app), boot: put("js", "js", boot), css: put("css", "css", transformSync(css, { loader: "css", minify: true, charset: "utf8", target: ["safari16.2", "chrome111", "firefox113"] }).code) };
html = html.replaceAll(APP, out.app).replaceAll(BOOT, out.boot);
html = patch(html, [
  ['</head>', `<link rel="stylesheet" href="${out.css}"></head>`],
  [/<link rel="preload" href="static\/media\/[^"]+\.woff2"[^>]*>/.exec(html)[0], ""],
], "index.html");
sw = sw.replaceAll(APP, out.app).replaceAll(BOOT, out.boot);
sw = patch(sw, [[/CACHE="[^"]+"/.exec(sw)[0], `CACHE="dl-${hash(app + boot + css + html)}"`], ["SHELL=[", `SHELL=[${[out.css, ...Object.values(media)].map((f) => `"${f}"`).join(",")},`]], "sw.js");
writeFileSync(join(root, "index.html"), html);
writeFileSync(join(root, "sw.js"), sw);
writeFileSync(join(root, "manifest.webmanifest"), String(up("manifest.webmanifest")));
const now = [...Object.values(out), ...Object.values(media)];
for (const f of [...old, APP, BOOT]) if (!now.includes(f)) rmSync(join(root, f), { force: true });
writeFileSync(join(here, "built.json"), JSON.stringify(now, null, 2) + "\n");
console.log(out);
