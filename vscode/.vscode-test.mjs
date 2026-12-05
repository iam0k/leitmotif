import { defineConfig } from "@vscode/test-cli";

const executable = process.env.LEITMOTIF_VSCODE_EXECUTABLE;
export default defineConfig({
  files: "integration/*.suite.cjs",
  mocha: { ui: "tdd", timeout: 15000 },
  launchArgs: ["--skip-welcome", "--skip-release-notes", "--disable-extensions"],
  ...(executable ? { useInstallation: { fromPath: executable } } : {}),
});
