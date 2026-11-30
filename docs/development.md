<!-- docs-page
kicker: Development
title: Run and Test Leitmotif Locally | Leitmotif
description: Set up Leitmotif locally, test the editor and Web Audio features, and regenerate the sampled Piano bank.
og-description: Set up Leitmotif locally, test its editor and Web Audio features, and regenerate the sampled piano bank.
twitter-description: Set up Leitmotif locally, test its editor and Web Audio features, and regenerate the sampled piano bank.
proficiency: Expert
published: 2026-11-30
modified: 2026-11-30
-->

# Leitmotif development guide: Run and test the app locally

Leitmotif is an open-source, browser-based code sonification tool. Open [`index.html`](../index.html) from a cloned or downloaded copy of the repository in Chrome or Edge 111+, Firefox 136+, or Safari 16.2+. Leitmotif runs as a static page, so no package installation or build step is required to play code or export WAV files.

<!-- section: local-http | Serve the app over HTTP -->
## How do I serve Leitmotif over HTTP?

For most work, open the file directly. To test **Share**, serve the project over HTTP. If you have Python 3, run this command from the repository root:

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
| Token rules, score data, voices, or interaction | [scripts/code-sound.js](../scripts/code-sound.js) |
| Theme choice before the first render | [scripts/theme-init.js](../scripts/theme-init.js) |
| Piano sample selection | [tools/bundle-piano-samples.mjs](../tools/bundle-piano-samples.mjs) |
| Self-hosted fonts | [tools/fetch-fonts.mjs](../tools/fetch-fonts.mjs), [styles/fonts.css](../styles/fonts.css) |
| Holiday backdrop | [assets/jingle-bells-christmas.svg](../assets/jingle-bells-christmas.svg) |
| Icons and social image | [assets/icons/](../assets/icons/), [tools/social-card.html](../tools/social-card.html) |
| Documentation | Markdown in [docs/](.) and [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md); [tools/build-docs.mjs](../tools/build-docs.mjs) generates `docs/site/` and `sitemap.xml` |

<!-- section: verification | Browser checklist -->
## How do I verify a change?

Use this manual checklist. The project has no automated test suite yet.

1. Open `index.html` directly. Play and stop the C# and JavaScript examples in Ambient and Piano. Confirm that Piano loads on first use and that **Play** keeps keyboard focus while it loads.
2. Try **Python · Twinkle** and **Jingle Bells**. Check that Jingle Bells plays the written tune in both Ambient and Piano.
3. Paste a snippet, edit it, then press **Play**. Check that the active token follows the score and the editor unlocks after **Stop**.
4. Play the pasted snippet and select **C#** during playback. Check that playback stops and the example has syntax colors. Press **Play** again and check that the active highlight follows the example's tokens.
5. Try **Undo** after **Clear**. Switch between two examples and use **Back to my code** to restore your draft.
6. Switch among **Spectrogram**, **Piano Roll**, and **Notes** during playback. Use **Save WAV** on a short snippet and play the file.
7. Check both themes and a narrow mobile viewport. Use **Tab** and **Shift+Tab** through the controls and arrow keys in the style menu.
8. Enable reduced motion, then play Jingle Bells. Check that the snow stays still.
9. If you changed the docs, run `node tools/build-docs.mjs --check`.

### What should playback look like on mobile?

At 390 pixels wide, the playback controls and example buttons wrap to fit above the editor. The active token remains visible in the code, and the Piano Roll shows the cue for a recurring note.

<img src="i/leitmotif-mobile-piano-roll-and-code-editor.png" width="390" title="Light-mode playback at a mobile width." alt="Leitmotif at 390 pixels wide. The light-theme Piano Roll shows a recurring total note above wrapped controls and a highlighted JavaScript token.">

<details>
<summary>Watch the three visualizer views during playback (7-second loop)</summary>

![Leitmotif switches from Spectrogram to Piano Roll to the Notes staff while the JavaScript example continues to play.](i/leitmotif-switch-spectrogram-piano-roll-notes.gif)

The Spectrogram shows frequency over time, the Piano Roll shows note pitch and duration, and Notes shows the score on a live musical staff.

</details>

If you hear no sound, check the output volume and press **Play** again. On iPhone, turn off Silent mode. If only Piano fails, check the browser console and verify that `scripts/piano-samples.js` sits beside `scripts/code-sound.js`.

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
