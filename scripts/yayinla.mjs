// gastrocosmic.com'u tek komutla canlıya alır: npm run yayinla
// 1) Hizmet sitesi (bowl-bloom-main) son commit'i değiştiyse yeniden derler, değişmediyse atlar.
// 2) vercel deploy --prod
// 3) Canlı sitede doğru sürümün çıktığını kontrol eder.
import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const main = resolve(root, "..", "bowl-bloom-main");
const run = (cmd, cwd = root) => execSync(cmd, { cwd, stdio: "inherit" });
const out = (cmd, cwd = root) => execSync(cmd, { cwd }).toString().trim();
const step = (msg) => console.log(`\n=== ${msg} ===`);

// 1) Hizmet sitesi
const head = out("git rev-parse --short HEAD", main);
const dirty = out("git status --porcelain -- src public", main);
if (dirty) {
  console.log("\nUYARI: bowl-bloom-main'de commit'lenmemiş değişiklikler var, bunlar canlıya GİTMEZ:");
  const lines = dirty.split("\n");
  console.log(lines.slice(0, 5).map((l) => "  " + l.trim()).join("\n"));
  if (lines.length > 5) console.log(`  … ve ${lines.length - 5} dosya daha`);
}
const versionFile = join(root, "hizmet-dist", "VERSION.txt");
const built = existsSync(versionFile) ? readFileSync(versionFile, "utf8").trim() : "";
if (built === head) {
  step(`Hizmet sitesi zaten güncel (${head}), derleme atlandı`);
} else {
  step(`Hizmet sitesi derleniyor (${built || "yok"} → ${head})`);
  run("node scripts/build-hizmet.mjs");
}

// 2) Yayın
step("Vercel'e yayınlanıyor");
run("vercel deploy --prod --yes");

// 3) Canlı kontrol
step("Canlı site kontrol ediliyor");
const ts = Date.now();
let ok = true;
for (const [url, check] of [
  [`https://gastrocosmic.com/VERSION.txt?t=${ts}`, (t) => t.trim() === head],
  [`https://gastrocosmic.com/?t=${ts}`, (t) => /<title>/.test(t)],
  [`https://gastrocosmic.com/qrmenu/?t=${ts}`, (t) => /<div id="root">/.test(t)],
  [`https://gastrocosmic.com/bowlbloom/?t=${ts}`, (t) => /<div id="root">/.test(t)],
]) {
  try {
    const res = await fetch(url);
    const text = await res.text();
    const pass = res.ok && check(text);
    ok &&= pass;
    console.log(`${pass ? "✓" : "✗"} ${res.status} ${url.split("?")[0]}`);
  } catch (e) {
    ok = false;
    console.log(`✗ ${url.split("?")[0]} — ${e.message}`);
  }
}
console.log(ok ? `\nYayında: https://gastrocosmic.com (hizmet ${head})` : "\nBazı kontroller başarısız, yukarıya bakın.");
process.exit(ok ? 0 : 1);
