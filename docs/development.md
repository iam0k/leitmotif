<!-- docs-page
kicker: Development
title: Run and Test Leitmotif Locally | Leitmotif
description: Set up Leitmotif locally, run the automated tests, check the editor and Web Audio features, and regenerate the sampled Piano bank.
og-description: Set up Leitmotif locally, test its editor and Web Audio features, and regenerate the sampled piano bank.
twitter-description: Set up Leitmotif locally, test its editor and Web Audio features, and regenerate the sampled piano bank.
proficiency: Expert
published: 2026-11-30
modified: 2026-12-06
-->

# Leitmotif development guide: Run and test the app locally

Leitmotif is an open-source code sonification app built as a static web page. Open [`index.html`](../index.html) from a cloned or downloaded copy of the repository in a [supported browser](overview.md#how-do-i-play-my-first-snippet). You don't need to install packages or run a build step to play code or export WAV files.

<!-- section: local-http | Serve the app over HTTP -->
## How do I serve Leitmotif over HTTP?

For most work, open the file directly. To test **Share** and snippet links, serve the project over HTTP; opened from disk, **Share code** builds links to the published site instead. If you have Python 3, run this command from the repository root:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/`. The local server keeps the page and its relative paths intact. Opened from disk, Chromium browsers block the local font files and show system fonts instead, so check typography over HTTP.

<!-- section: file-map | Where to make changes -->
## Where should I make changes?

<!-- table: Leitmotif source file map -->
| Change | File |
| --- | --- |
| Controls, page text, or editor markup | [index.html](../index.html) |
| Layout, themes, or shared voice colors | [styles/code-sound.css](../styles/code-sound.css) |
| Token rules, score data, token positions, dedent, audio scheduling, voices, Piano decoding, or offline rendering and WAV encoding | [scripts/core.js](../scripts/core.js) |
| Editor, transport timers, visualizers, sample-script loading, downloads, or the legend | [scripts/code-sound.js](../scripts/code-sound.js) |
| Automated tests and golden snapshots | [tests/](../tests/) |
| VS Code commands, player, packaging, and extension tests | [vscode/](../vscode/) |
| Theme choice before the first render | [scripts/theme-init.js](../scripts/theme-init.js) |
| Piano sample selection | [tools/bundle-piano-samples.mjs](../tools/bundle-piano-samples.mjs) |
| Self-hosted fonts | [tools/fetch-fonts.mjs](../tools/fetch-fonts.mjs), [styles/fonts.css](../styles/fonts.css) |
| Holiday backdrop | [assets/jingle-bells-christmas.svg](../assets/jingle-bells-christmas.svg) |
| Icons and social image | [assets/icons/](../assets/icons/), [tools/social-card.html](../tools/social-card.html) |
| Documentation | Markdown in [docs/](.) and [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md); [tools/build-docs.mjs](../tools/build-docs.mjs) generates `docs/site/` and `sitemap.xml` |

<!-- section: tests | Automated tests -->
## How do I run the tests?

Run the suite from the repository root with Node.js 22. There are no packages to install.

```sh
node --test
```

The tests load [`scripts/core.js`](../scripts/core.js) in Node. A stand-in `AudioContext` records every node, connection, and parameter change instead of making sound. That makes the following checks possible without a browser:

- **Golden master.** Each built-in example, in Ambient and Piano, must reproduce the snapshot stored in `tests/golden/`: the notes of every event, the chords of every bar, and a fingerprint of the full Web Audio output. A refactor should leave these files untouched.
- **Audio invariants.** Every run fails if a parameter is not a finite number, an exponential ramp targets zero, or a node connects to nothing.
- **Playback and export.** The tests check live cue timing and order, lookahead windows and tempo changes, offline audio calls, Piano decoding, and RIFF headers and PCM samples.
- **Source positions.** The tests check multiline token ranges and UTF-16 columns, line-ending normalization, and how dedenting maps back to source columns.
- **Unit tests.** Token rules, beat lengths, nesting depth, limits, the Jingle Bells table, note hashing, panning, scales, swing, chord choice, paste formatting, and snippet links: round trips, malformed and oversized links, and browsers without `CompressionStream`, plus the hidden-character check.

When you change the music on purpose, regenerate the snapshots and review the diff before you commit it:

```sh
UPDATE_GOLDEN=1 node --test
```

Keep `scripts/core.js` free of `document` and `window` so it still loads in Node. GitHub Actions runs the tests and the docs check on every pull request.

<!-- section: vscode | Build and test the VS Code extension -->
## How do I build and test the VS Code extension?

Build the installer from the repository root with Node.js 22.

```sh
cd vscode
npm ci
npm run package -- --out leitmotif.vsix
```

Install `vscode/leitmotif.vsix` in desktop VS Code with [**Extensions: Install from VSIX...**](https://code.visualstudio.com/docs/configure/extensions/extension-marketplace#_install-from-a-vsix). The [extension quick start](overview.md#how-do-i-use-leitmotif-in-vs-code) walks through the first playback.

Run `npm run typecheck`, `npm test`, and `npm run test:integration` from `vscode/`. On headless Linux, run the integration suite with `xvfb-run -a npm run test:integration`. The **VS Code Checks** workflow runs these checks and uploads `leitmotif.vsix` as a workflow artifact.

<!-- section: verification | Browser checklist -->
## How do I verify a change in the browser?

The automated tests cover the engine and its scheduling and export helpers. Use this manual checklist for browser audio, the editor, and layout.

1. Open `index.html` directly. Play and stop the C# and JavaScript examples in Ambient and Piano. Confirm that Piano loads on first use and that **Play** keeps keyboard focus while it loads.
2. Try **Python · Twinkle** and **Jingle Bells**. Check that Jingle Bells plays the written tune in both Ambient and Piano.
3. Paste a snippet, edit it, then press **Play**. Check that the active token follows the score and the editor unlocks after **Stop**.
4. Play the pasted snippet and select **C#** during playback. Check that playback stops and the example has syntax colors. Press **Play** again and check that the active highlight follows the example's tokens.
5. Try **Undo** after **Clear**. Switch between two examples and use **Back to my code** to restore your draft.
6. Switch among **Spectrogram**, **Piano Roll**, and **Notes** during playback. Use **Save WAV** on a short snippet and play the file.
7. Over HTTP, choose **Piano**, edit the code, and select **Share code**. Open the copied link in a new tab and check that the code and style match and the **Code from a link** note appears. Remove the last few characters of the link and check that the page reports an incomplete link. Paste a line containing U+202E and check that the **Hidden characters** warning names it.
8. Check both themes and a narrow mobile viewport. Use **Tab** and **Shift+Tab** through the controls and arrow keys in the style menu.
9. Enable reduced motion, then play Jingle Bells. Check that the snow stays still.
10. If you changed the docs, run `node tools/build-docs.mjs --check`.

### What should playback look like on mobile?

At 390 pixels wide, the playback controls and example buttons wrap to fit above the editor. The active token remains visible in the code, and the Piano Roll shows the cue for a recurring note.

<img src="i/leitmotif-mobile-piano-roll-and-code-editor.png" width="390" title="Light-mode playback at a mobile width." alt="Leitmotif at 390 pixels wide. The light-theme Piano Roll shows a recurring total note above wrapped controls and a highlighted JavaScript token.">

<details>
<summary>Watch the three visualizer views during playback (7-second loop)</summary>

![Leitmotif switches from Spectrogram to Piano Roll to the Notes staff while the JavaScript example continues to play.](i/leitmotif-switch-spectrogram-piano-roll-notes.gif)

The Spectrogram shows frequency over time, the Piano Roll shows note pitch and duration, and Notes shows the score on a live musical staff.

</details>

If you hear no sound, check the output volume and press **Play** again. On iPhone, turn off Silent mode. If only Piano fails, check the browser console and verify that `scripts/piano-samples.js` sits beside `scripts/code-sound.js`. If nothing plays at all, check that `scripts/core.js` loads before `scripts/code-sound.js`.

<!-- section: sample-bank | Regenerate the Piano bank -->
## How do I regenerate the Piano sample bank?

Use Node.js 18 or later, which has built-in `fetch`. The generator needs internet access. Run the command from the repository root.

```sh
node tools/bundle-piano-samples.mjs
```

The tool downloads selected MP3 files from a pinned Tonejs/audio commit, checks each file's SHA-256 hash, and writes [`scripts/piano-samples.js`](../scripts/piano-samples.js). To change a sample or the source commit, update the commit and hash table in the tool on purpose. Keep the sample bank in the repository; the browser loads the script directly. After changing a sample, review the output and test both Piano playback and Piano WAV export. See the [third-party notices](../THIRD_PARTY_NOTICES.md) for sample credits.

<!-- section: fonts | Update the fonts -->
## How do I update the fonts?

The site hosts Onest and JetBrains Mono itself. To download the current versions from Google Fonts, run this from the repository root:

```sh
node tools/fetch-fonts.mjs
```

The tool writes WOFF2 files and license texts to `assets/fonts/` and regenerates [`styles/fonts.css`](../styles/fonts.css). It writes nothing unless every file matches the SHA-256 hash pinned in the tool. A mismatch means Google published a new font version: review it, then copy the new hashes from the error into the tool. Check the pages over HTTP afterward. If a file name changes, update the `preload` links in `index.html` and [`tools/build-docs.mjs`](../tools/build-docs.mjs).

<!-- section: docs | Update the documentation -->
## How do I update the documentation?

The Markdown files are the source of truth: [`docs/*.md`](.) and [`THIRD_PARTY_NOTICES.md`](../THIRD_PARTY_NOTICES.md). Never edit `docs/site/*.html` directly. After changing the Markdown, regenerate the styled pages from the repository root:

```sh
node tools/build-docs.mjs
```

Run `node tools/build-docs.mjs --check` to confirm the committed pages and `sitemap.xml` match the Markdown; it changes nothing and fails if a file is out of date. The build also fails on a broken link, a link to a missing heading, or an unclosed code fence. A comment block at the top of each Markdown file sets the page's kicker, title, descriptions, and dates; update `modified` when you change a page's content. Comments before headings, tables, and lists set section anchors, table labels, the case-study experiment, and the read-next links. GitHub hides these comments. For an animated GIF, add a still frame named `<name>-still.png` beside it; visitors who prefer reduced motion see the still frame instead.

Start a download link's label with **Download** to give it a button style in the HTML docs. On GitHub it renders as a regular Markdown link.
