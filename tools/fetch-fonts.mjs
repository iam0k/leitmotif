import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";

// Download Onest and JetBrains Mono from Google Fonts so the site can host them
// itself and visitors' browsers never contact Google. Run with: node tools/fetch-fonts.mjs
// Request each family's full weight range: a narrower range makes Google serve
// trimmed files from a different endpoint instead of its standard WOFF2 files.
const families = [
  { name: "Onest", slug: "onest", query: "Onest:wght@100..900", license: "ofl/onest/OFL.txt" },
  { name: "JetBrains Mono", slug: "jetbrains-mono", query: "JetBrains+Mono:wght@100..800", license: "ofl/jetbrainsmono/OFL.txt" },
];
// License texts come from one pinned google/fonts commit.
const licenseCommit = "5026800714d07231937d92eb4cceabf06e05d74e";
// Google Fonts cannot be pinned to a commit, so every file must match its SHA-256
// hash. A mismatch means Google published a new font version: review it, then
// replace the hashes below with the ones the error reports.
const expected = {
  "onest-cyrillic-ext.woff2": "268f03691b3d06e57abcf20f9277e314ea8784298983aab5b40c1b91965027e1",
  "onest-cyrillic.woff2": "68e5e01d6265bd68967746d4f5a9d18d0e6cbb5d15583c7082d6384ab1229b27",
  "onest-math.woff2": "c74952a8c0c8c558c4f879f83773cf529d11350609f7073f5b2c5999dec46041",
  "onest-symbols.woff2": "2ec2d45d2ec0770e2c18cba2dba5126cf2dcff181d23ad192e9fffeb4af4b0b6",
  "onest-vietnamese.woff2": "d852d4d094a3a46d701d16245deb7ca83b16b5bd69e20aa0aba089392ad69474",
  "onest-latin-ext.woff2": "14e7d3079b75860e2ab50efc6c318c398fdb46ede9b56e625f12ae70a3c5d9a4",
  "onest-latin.woff2": "052df74533250c2e0ca0c4bdd32de594e107d99c1648e63820ef9c6142067828",
  "onest-OFL.txt": "071195d8806e226faeee60259c28ca67b458227af5195a73f5cfcab06e3003bc",
  "jetbrains-mono-cyrillic-ext.woff2": "593ccd6fe36e299e151aeae4521be9bfe83ac487d96d7cdb44f50be4a04041c7",
  "jetbrains-mono-cyrillic.woff2": "d274604c40757f98f07df623a8b8fb5194508a6fa4f5413a7a107f09e3b7452a",
  "jetbrains-mono-greek.woff2": "ee863198077f3093ffa81c072581cc4bd608a04e60a8a9c0b846396ce4f14109",
  "jetbrains-mono-vietnamese.woff2": "2288795da89dd97e648954b96e22b4501bd85dfc453264460b252f888b582ca2",
  "jetbrains-mono-latin-ext.woff2": "79bfdab9ba467e26eea4122e6f2567e188dd8a09a8c730d501fc487c4ab99c6e",
  "jetbrains-mono-latin.woff2": "18be452724bfdc236c074ca94a249a7f41a86752c7d04ab258ce9ed5651f6a7e",
  "jetbrains-mono-OFL.txt": "b2fe5e8987594e9ffd1d2ca52a2f5d73eb8335243893c5d6254b5ad69269591d",
};
// Google serves WOFF2 variable fonts split by character set to modern browsers.
const userAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";
const fontsDir = new URL("../assets/fonts/", import.meta.url);
const cssFile = new URL("../styles/fonts.css", import.meta.url);

async function get(url, accept){
  const response = await fetch(url, { headers: { "user-agent": userAgent }, signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  if (accept && !response.headers.get("content-type")?.includes(accept)) throw new Error(`${url}: unexpected content type`);
  return Buffer.from(await response.arrayBuffer());
}

// Download everything first and write nothing until every hash matches.
const files = new Map(), rules = [];
for (const family of families){
  const css = (await get(`https://fonts.googleapis.com/css2?family=${family.query}&display=swap`, "text/css")).toString("utf8");
  const blocks = [...css.matchAll(/\/\*\s*([\w-]+)\s*\*\/\s*@font-face\s*\{([^}]*)\}/g)];
  if (!blocks.length) throw new Error(`${family.name}: no @font-face rules`);
  for (const [, subset, body] of blocks){
    const field = (key) => body.match(new RegExp(`${key}:\\s*([^;]+);`))?.[1].trim();
    const url = body.match(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)\s*format\('woff2'\)/)?.[1];
    const style = field("font-style"), weight = field("font-weight"), range = field("unicode-range");
    if (!url || !style || !weight || !range) throw new Error(`${family.name} ${subset}: incomplete @font-face rule`);
    // Variable fonts cover every weight with one file per character set.
    const file = `${family.slug}-${subset}${style === "normal" ? "" : "-" + style}${/\s/.test(weight) ? "" : "-" + weight}.woff2`;
    if (files.has(file)) throw new Error(`Duplicate font file name: ${file}`);
    const data = await get(url, "font/woff2");
    if (data.subarray(0, 4).toString("latin1") !== "wOF2") throw new Error(`${file}: not a WOFF2 file`);
    files.set(file, data);
    rules.push(`/* ${family.name}, ${subset} */\n@font-face {\n  font-family: "${family.name}";\n  font-style: ${style};\n  font-weight: ${weight};\n  font-display: swap;\n  src: url("../assets/fonts/${file}") format("woff2");\n  unicode-range: ${range};\n}`);
  }
  files.set(`${family.slug}-OFL.txt`, await get(`https://raw.githubusercontent.com/google/fonts/${licenseCommit}/${family.license}`, "text/plain"));
}

const problems = [];
for (const [file, data] of files){
  const actual = createHash("sha256").update(data).digest("hex");
  if (!expected[file]) problems.push(`unexpected file ${file} (SHA-256 ${actual})`);
  else if (expected[file] !== actual) problems.push(`${file}: SHA-256 ${actual} does not match ${expected[file]}`);
}
for (const file of Object.keys(expected)) if (!files.has(file)) problems.push(`missing file ${file}`);
if (problems.length) throw new Error("Font download does not match the pinned hashes:\n  " + problems.join("\n  "));

await mkdir(fontsDir, { recursive: true });
for (const [file, data] of files){
  await writeFile(new URL(file, fontsDir), data);
  console.log(`${file}  ${(data.length / 1024).toFixed(1)} KB`);
}
const header = "/* Onest and JetBrains Mono, self-hosted under the SIL Open Font License 1.1.\n"
  + "   Licenses: assets/fonts/*-OFL.txt. Generated by tools/fetch-fonts.mjs. */\n\n";
await writeFile(cssFile, header + rules.join("\n\n") + "\n");
