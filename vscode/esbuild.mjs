import * as esbuild from "esbuild";
import { copyFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
await Promise.all([
  esbuild.build({ absWorkingDir: root, bundle: true, entryPoints: ["src/extension.js"], outfile: "dist/extension.cjs", platform: "node", format: "cjs", target: "node20", external: ["vscode"] }),
  esbuild.build({ absWorkingDir: root, bundle: true, entryPoints: ["webview/main.js"], outfile: "dist/webview.js", platform: "browser", format: "iife", target: "chrome128" }),
]);
await Promise.all([
  ["../scripts/piano-samples.js", "dist/piano-samples.js"],
  ["../assets/icons/icon-192.png", "dist/icon.png"],
  ["../LICENSE", "dist/LEITMOTIF-LICENSE.txt"],
  ["webview/styles.css", "dist/styles.css"],
].map(([from, to]) => copyFile(new URL(from, import.meta.url), new URL(to, import.meta.url))));
