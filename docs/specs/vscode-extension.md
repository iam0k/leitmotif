# Leitmotif for VS Code: extension specification

**Status:** draft, ready for review
**Replaces:** the earlier "Ode to Code for VS Code" draft, which assumed a different engine (moods, a Beethoven example, a TypeScript monorepo)
**Read with:** [AGENTS.md](../../AGENTS.md) (engine, conventions, tests)

## 1. Goal

Add a VS Code extension that plays source code as music where the developer already works. The developer selects code (or opens a file), runs a command, hears Leitmotif, and watches the sounding token light up **in their own editor**.

The extension must:

- run the same engine as the site (`scripts/core.js`) without copying or forking its logic;
- produce repeatable notes and rhythm for the same selection and style in VS Code. The site and the extension can prepare the same source text differently (§4.4);
- produce a "wow" within a minute of installation;
- never execute code, never send code anywhere, and collect no telemetry;
- leave the site as it is: no build step, the same sound, and golden snapshots unchanged.

### Out of scope

Recording or saving playback in any file format, including WAV and MIDI. The site's WAV download remains a website feature.

Sound while typing, terminal or diagnostics sonification, user-editable mapping rules, localization (the UI is English-only, per AGENTS.md), and multi-user features.

## 2. Decisions that differ from the earlier draft

| Earlier draft | This spec | Why |
|---|---|---|
| Product name "Ode to Code" | **Leitmotif** (open question §15) | One name for the site, repository, docs, and Marketplace listing |
| Moods `ambient`, `chip`, `noir`, `dnb` | Styles `ambient` and `piano` (`STYLES`) | Those are the styles the engine has |
| "Beethoven" example | The built-in `SAMPLES`: C# counter (default), Twinkle, Jingle Bells, JavaScript | They already exist and have golden snapshots |
| Monorepo, npm workspaces, TypeScript, Vitest before any extension work | The site stays as it is; the extension bundles `scripts/core.js` as is | The project stays on plain JavaScript without a site build step. The extension doesn't need a workspace layout, because `core.js` already runs without a DOM |
| Engine fix for CRLF offsets | No engine change; the host maps tokens by **line and column** | `build()` only turns `\r\n` and `\r` into `\n`, so line and column survive normalization (§4.3) |
| Full Russian localization | English only | AGENTS.md: the product UI is English-only |
| Tempo and volume commands and settings | Not in v1 | The site hides its tempo control, and system volume works. Both can come later |
| `maxCharacters` setting | The engine's own limits: `MAX_CODE_LENGTH` (64,000) and `MAX_EVENTS` (4,000) | One limit, shared with the site |
| Semantic roles in the public release | Deferred to Phase 3, with a corrected invariant (§11.1) | Less value than expected, and the earlier invariant was wrong |
| WAV export in Phase 3 | Out of scope | The extension focuses on live playback in the editor |
| `@vscode/test-electron` plus Vitest | `node --test` for pure modules; `@vscode/test-cli` for integration | Matches the site's test runner and needs no new framework for the core |

## 3. User scenarios

1. **Play a selection.** Select a method, choose **Leitmotif: Play** from the editor context menu, hear it, and watch the highlight move token by token.
2. **Play a file.** With nothing selected, the same command plays the whole file, within the engine limits.
3. **First run.** A walkthrough opens the C# counter example, plays it, switches to Piano, and then asks the developer to play their own code.
4. **Switch styles.** Click the status bar item and pick Ambient or Piano.
5. **Play a function** (Phase 2). Click a **▶ Play** CodeLens above a function or method.

## 4. Phase 0: prepare the engine (site repository, no build step)

Phase 0 updates `scripts/core.js`, `scripts/code-sound.js`, and their tests and docs. The page keeps working from disk and on GitHub Pages, and `node --test` passes with **unchanged golden snapshots** after every step.

### 4.1. Move the live scheduler into the core

`schedule()` in `code-sound.js` holds the loop that turns a score into timed `playEvent()` and `playHarmony()` calls. The webview needs the same loop, so move it into the core.

```js
// core.js
createScheduler(engine, score, style, startTime)
// -> { fill(until, stepSeconds) -> Cue[], done(): boolean, scoreEnd(): number | null }
// Cue: { t, tok, notes, motif }   // tok is null for harmony and rest cues
```

- The caller initializes the engine with `begin()`. `fill()` schedules token events, then advances the sixteenth-note harmony clock. The `until` time is exclusive. The page merges the sorted cues into its visual queue. The caller supplies the current step length on every fill to support live tempo changes.
- `scoreEnd()` returns the absolute audio-clock time at the end of the token stream once the last event is scheduled. Until then it returns `null`. `done()` also waits for all eligible harmony ticks to be scheduled. The host handles the effects tail.
- The page keeps everything that touches the page: timers, `document.hidden`, the visual queue, `skipHiddenFrames()`, the finale, and `stop()`.
- **Tests:** compare the live scheduler's token and harmony cues against the offline reference for each example in both styles. Check cue order, times, and note details, plus consecutive lookahead windows and a tempo change.

### 4.2. Offline site rendering and shared Piano decoding

- For the site's WAV download, `renderScore(audio, score, stepSeconds, style, pianoSamples)` takes an `OfflineAudioContext` from the page and accepts a decoded Piano bank or its promise. It schedules events and accompaniment in the original order and returns the rendered audio buffer.
- `encodeWav()` returns a `Uint8Array`. The site wraps the bytes in a `Blob` for download.
- `decodePianoBank(source, decoderContext)` decodes the bundled data for both the site and the extension. Each host loads the sample script and supplies a decoder at `WAV_SAMPLE_RATE` (44,100 Hz).

### 4.3. Token positions

Tokens store `type` and `text` but no offsets. Add:

```js
tokenPositions(toks)  // -> [{ start: { line, column }, end: { line, column } }]
```

Positions are zero-based UTF-16 coordinates in the text normalized by `build()`. The end is exclusive and can be on a later line. Line-ending normalization keeps those coordinates aligned with VS Code. **Tests:** the same snippet with LF, CRLF, or CR yields identical scores and positions. Include emoji and multiline tokens.

### 4.4. Dedent without losing positions

Indentation feeds `depth`, which raises the melody and opens the filter. Remove the selection's shared indentation so that a method selected inside a class starts at its own indentation baseline. Track how many characters were removed from each line so that token highlights still land in the original document.

```js
dedentForPlayback(text, { firstLinePartial })  // -> { text, removed: number[] }
```

- Normalizes line endings to LF and removes the longest shared prefix of spaces and tabs. Blank lines do not constrain the prefix. `removed[line]` records the number of UTF-16 code units removed on each line.
- When the selection starts after the first line's indentation, `firstLinePartial` excludes the first line from the calculation and leaves its contents intact.
- To recover each endpoint in the document, add `removed[line]` to its column. Add the selection's starting column on the first line and its starting line to every line number.
- Dedenting preserves tabs and trailing whitespace outside the removed indentation. The site's `beautify()` expands tabs and trims trailing whitespace on paste. These differences can affect indentation depth, comment pitches, and string arpeggios.
- **Test:** add four leading spaces to each nonblank line of a built-in example and verify that dedenting restores the example and reports the number of characters removed on each line. Cover a partial first line and verify that tabs and trailing whitespace are preserved outside the removed indentation.

### 4.5. Done when

- `node --test` passes, all golden snapshots are untouched, and the new tests in §4.1–4.4 pass.
- The page sounds the same: play every example in both styles and export one WAV.
- `docs/architecture.md`, `docs/development.md`, and AGENTS.md describe the new core functions.

## 5. Architecture

```
┌──────────────── Extension host (Node) ─────────────────────────────────┐
│ commands · status bar · settings · decorations · CodeLens (Phase 2)    │
│ 1. Reads the selection or file, dedents it, and builds the score once  │
│    to validate it and map every token index to a vscode.Range         │
│ 2. Sends { text, style } to the webview                                │
│ 5. On tick { tok }, decorates ranges[tok] and reveals it               │
└──────────────────────────────┬─────────────────────────────────────────┘
                               │ postMessage (typed protocol, §8)
┌──────────────────────────────▼─────────────────────────────────────────┐
│ Webview panel (Chromium)                                               │
│ 3. build(text) → createAudioEngine(AudioContext) → createScheduler     │
│ 4. A 25 ms timer fills the 150 ms window and posts a tick for each     │
│    token cue when it sounds (cue time + outputLatency)                 │
│    Panel UI: Enable Sound button, now playing, elapsed time, Stop     │
└────────────────────────────────────────────────────────────────────────┘
```

- Both sides run `build()` on the same text, so token indices match by construction and only the index crosses the boundary.
- The score is built in the webview because the Web Audio graph lives there and Piano samples are decoded there. The host builds it only for validation and positions; that takes milliseconds.
- Ticks come from the webview's timer, not `requestAnimationFrame`, so they keep flowing while the panel is visible but not focused. When another tab hides the panel, Chromium slows its timers to about one per second. The scheduler then uses the site's 2-second lookahead, so the sound keeps playing, but the highlight falls behind. This is a known limitation (§14).

### 5.1. How the core is shared

- `scripts/core.js` is a classic script that sets `globalThis.LeitmotifCore`. The extension bundles it with a side-effect import (`import "../../scripts/core.js"`) and reads the global, in both bundles.
- `scripts/piano-samples.js` is copied into `dist/` at build time and loaded in the webview by a nonce `<script>`, only when Piano is first needed, the same way the site loads it.
- Nothing is copied by hand. A build check fails if `dist/` was not built from the current `scripts/` sources.

### 5.2. Folder layout

The extension lives in `vscode/` at the repository root. It is the only part of the repository with `package.json` and npm dependencies; the site stays dependency-free.

```
vscode/
├── package.json             # extension manifest
├── esbuild.mjs              # two bundles + copies piano-samples.js
├── src/
│   ├── extension.js         # activate / deactivate, registration
│   ├── commands.js
│   ├── panel.js             # webview panel lifecycle, CSP, message queue
│   ├── protocol.d.ts        # message types shared by host and webview
│   ├── playback.js          # selection → dedent → ranges; request ids
│   ├── decorations.js
│   └── statusBar.js
├── webview/
│   ├── main.js              # audio, scheduler, gesture, ticks
│   └── styles.css
├── media/
│   ├── icon.png             # 128×128, from assets/icons/favicon.svg
│   └── walkthrough/         # Phase 2
├── unit/                    # node --test suites for pure modules
├── integration/             # @vscode/test-cli suites
├── README.md                # Marketplace page
├── CHANGELOG.md
├── LICENSE
└── .vscodeignore
```

- **Language:** JavaScript ES modules with `// @ts-check` and JSDoc, type-checked by `tsc --noEmit` in CI. That matches the site's language and needs no type stripping in tests. The project stays on JavaScript; `typescript` is only a dev dependency of `vscode/` for the type check, and the JSDoc types in `protocol.d.ts` keep host and webview messages in sync.
- **Test folders:** suites in `unit/` (`*.test.mjs`) import neither `vscode` nor npm packages, so the repository-wide `node --test` runs them too, and they load the core through `tests/helpers/core.mjs`. Suites in `integration/` need the `vscode` module, so their file names must not match `node --test`'s default patterns (for example `*.suite.cjs`, and no folder named `test`). Check both with a root `node --test` run.

### 5.3. Build

- esbuild: `dist/extension.cjs` (`platform: node`, `format: cjs`, `external: ['vscode']`) and `dist/webview.js` (`platform: browser`, `format: iife`).
- `.vscodeignore` keeps only `dist/`, `media/`, `package.json`, `README.md`, `CHANGELOG.md`, and `LICENSE`. Expected `.vsix` size: about 1.5 MB, mostly the Piano bank.

## 6. Commands, menus, and keys

| ID | Title | Phase | Behavior |
|---|---|---|---|
| `leitmotif.play` | Leitmotif: Play | 1 | Plays the selection, or the whole file without one |
| `leitmotif.stop` | Leitmotif: Stop | 1 | Fades out, clears the highlight |
| `leitmotif.selectStyle` | Leitmotif: Choose Music Style | 1 | Quick Pick with Ambient and Piano and a one-line description of each |
| `leitmotif.openExample` | Leitmotif: Open Example | 1 | Quick Pick of `SAMPLES`; opens an untitled document with the right language and `beautify()`'d text |
| `leitmotif.showPanel` | Leitmotif: Show Player | 1 | Opens the panel without playing |
| `leitmotif.playRange` | (internal) | 2 | CodeLens target: `uri`, `range` |

- `editor/context`: **Play** always, **Stop** when `leitmotif.playing`.
- `editor/title`: ▶ or ■ depending on the `leitmotif.playing` context key.
- `commandPalette`: hide `leitmotif.playRange`.
- **Keys:** no default keybinding in 0.x. The context menu, status bar, and palette cover every action, and an unused chord avoids conflicts across three operating systems. Users can bind their own; the README says how.

## 7. Settings

| Key | Type | Default | Phase |
|---|---|---|---|
| `leitmotif.style` | `"ambient"` \| `"piano"` | `"ambient"` | 1 |
| `leitmotif.highlight.enabled` | boolean | `true` | 1 |
| `leitmotif.highlight.follow` | boolean | `true` | 1 |
| `leitmotif.codeLens.enabled` | boolean | `true` | 2 |

The style is fixed for the length of a playback, as on the site, and takes effect on the next **Play**. A written arrangement (Jingle Bells) keeps its own tempo of 132 BPM, and an `# Leitmotif: F minor` header keeps working because the engine reads it.

## 8. Message protocol

The types live in `src/protocol.d.ts` and are checked on both sides.

```ts
// Host → webview
type HostMessage =
  | { type: 'play'; id: number; text: string; style: 'ambient' | 'piano'; label: string }
  | { type: 'stop'; id: number }
  | { type: 'idle'; file: { label: string; style: 'ambient' | 'piano' } | null }
  | { type: 'visibility'; visible: boolean }

// Webview → host
type WebviewMessage =
  | { type: 'ready' }
  | { type: 'play' }                                      // Play in the idle player
  | { type: 'needsGesture'; id: number }
  | { type: 'loading'; id: number }                       // Piano samples
  | { type: 'started'; id: number; seconds: number }
  | { type: 'tick'; id: number; tok: number }
  | { type: 'ended'; id: number }                         // after the finale
  | { type: 'stopped'; id: number }                       // Stop in the player
  | { type: 'error'; id: number; message: string }
```

Rules:

- The host queues playback until `ready`. A new `play` replaces any queued or active request. The player fades a running score before scheduling its replacement.
- The host sends `idle` with the active file once the panel is ready and playback is idle. The file can be `null` when no code editor is active.
- Replies about playback carry the request `id`. The host ignores replies for an old `id`.
- `tick` is sent once per token cue when the audio output clock reaches `cue.t`. Target: the highlight lags the sound by no more than about 50 ms.
- The protocol is covered by unit tests: queueing before `ready`, stale ids, and replacing a queued play.

## 9. Modules

### 9.1. Panel

- The status bar controls playback. The extension registers `leitmotif.playerView` as a `WebviewView` in the bottom Panel, alongside Terminal. The view enables scripts, limits local resources to `dist/`, and retains its context when hidden.
- One view per window serves all playback commands. The first **Play** opens the view to initialize audio. Later requests use the retained view, and a request for an audio gesture reveals it. Collapsing the Panel keeps playback active. Disposing the view clears the playback request.
- **CSP:** `default-src 'none'; script-src 'nonce-…'; style-src ${cspSource}; img-src ${cspSource}`. No inline styles or handlers, no external resources, no web fonts: the panel uses `--vscode-font-family` and the theme's CSS variables.
- The idle view also offers **Play** when a code file is available. The button plays its selection or the whole file and becomes **Stop** during playback. When there is no source available and playback is idle, the button is hidden.
- During playback the panel shows the sounding file, style, and elapsed time. **Enable Sound** appears when needed. After playback stops the elapsed time clears, and the idle panel follows the active file.
- Every control works from the keyboard, has an accessible name, and shows visible focus. Decorative glyphs are `aria-hidden`, as on the site.

### 9.2. First gesture

Chromium may refuse to start an `AudioContext` without a click inside the webview.

1. On `play`, if the context isn't `running` after `resume()`, the webview sends `needsGesture` and shows a large **▶ Enable sound** button with the score waiting.
2. The host shows a one-time notification per session: "Click Enable sound in the Leitmotif panel to hear your code."
3. After the click, the waiting score plays; later commands play immediately while the panel lives.

Phase 1 starts with a short spike to see whether VS Code's webview allows audio without the click. The fallback stays either way, because github.dev and other hosts may differ.

### 9.3. Decorations

- One `TextEditorDecorationType` per voice class (`name`, `call`, `type`, `kw`, `ctrl`, `str`, `num`, `com`, `punct`, `op`): a translucent background in the voice color plus a thin border, so text keeps its theme color and contrast.
- Colors are contributed in `contributes.colors` (`leitmotif.voice.name`, …) with light, dark, and high-contrast defaults derived from the site's `--c-*` values, so themes and users can override them.
- One range is lit at a time. With `highlight.follow`, `revealRange(range, InCenterIfOutsideViewport)`.
- Closing the last tab of the playing document stops playback. Switching to a different document clears the highlight and keeps the sound playing.
- The highlight also clears on `ended`, Stop, and panel close.
- An edit to the playing document stops playback with a status bar message. Token ranges refer to a snapshot of the source.

### 9.4. Status bar

- Idle with a code file: `▶ Play Ambient` or `▶ Play Piano`; click plays the selection or file. During an active request the item reads **Stop** and can cancel playback. **Choose Music Style** is available in the Command Palette.
- The tooltip names the style and says how to play.

### 9.5. Limits

- Over 64,000 characters: a warning with **Play the first part**, which cuts at the last line break before the limit.
- Over 4,000 events: the score plays truncated, as on the site, and the status bar says so.
- No notes (only blank lines or commas): "Select some code first."

### 9.6. CodeLens (Phase 2)

- One provider for all languages, using `vscode.executeDocumentSymbolProvider`. **▶ Play** above `Function`, `Method`, `Constructor`, and `Class` symbols, running `leitmotif.playRange`.
- Debounced on edits; off with `leitmotif.codeLens.enabled`. Without a symbol provider, no lenses and no error.

## 10. Walkthrough (Phase 2)

One walkthrough, "Hear your first code", with four steps:

| Step | Title | Button | Completes on |
|---|---|---|---|
| 1 | Open an example | `leitmotif.openExample` (C# counter) | `onCommand:leitmotif.openExample` |
| 2 | Play it | `leitmotif.play` | `onCommand:leitmotif.play` |
| 3 | Try the piano | `leitmotif.selectStyle` | `onCommand:leitmotif.selectStyle` |
| 4 | Play your own code | Text: select a function and choose **Leitmotif: Play** from the context menu | `onCommand:leitmotif.play` |

Each step does one thing and says what the developer will hear ("listen for `count` coming back"). Each has an image in `media/walkthrough/`, with a static frame for reduced motion. The author writes or reviews the text, following the docs style.

## 11. Later (Phase 3, decide one at a time)

### 11.1. Semantic roles

Language servers can refine roles where the regex tokenizer guesses, for example method references without parentheses. The earlier draft's invariant was wrong: only `lead` and `call` feed chord selection (`score.bars`). Rules if this is built:

- Overrides may only swap `lead` ↔ `call`. That changes timbre, not melody, timing, or harmony.
- Turning a name into `type` removes its note from the bar's melody and can change the chords. Turning it into `kw` or `ctrl` changes the instrument family. Neither is allowed without a golden-style test and the author's approval.
- 300 ms timeout and a silent fallback. A setting turns off semantic overrides and uses the shared tokenizer's default roles.

### 11.2. Others

- Web extension for vscode.dev and github.dev (`browser` entry, `@vscode/test-web`).
- Playing a file's changes against `HEAD`. This changes the music rules, so it needs its own design first.

## 12. Privacy, security, and accessibility

- The extension reads text only: no execution, no network, no telemetry. The README says so under **Privacy**.
- `capabilities.untrustedWorkspaces: { supported: true }` and `virtualWorkspaces: true` are fine, because nothing in the workspace is run or trusted.
- Sound never starts on its own, only on an explicit command. This matters for screen reader users and VS Code's accessibility signals.
- Commands work from the palette and keyboard; panel controls follow the site's accessibility rules.

## 13. Testing

| Level | What | Tool |
|---|---|---|
| Core | §4 tests, plus everything that exists | `node --test` (root) |
| Extension, pure | selection → dedent → ranges, CRLF files, partial first lines, request ids, queue before `ready` | `node --test "vscode/unit/**/*.test.mjs"` |
| Integration | commands register; **Play** on the example sends `play`; decorations appear and clear; an edit stops playback; the panel close stops | `@vscode/test-cli` + `@vscode/test-electron`, with the webview replaced by a stub that replies `started`, `tick`, `ended` from the real score |
| Golden | built-in examples opened through `Open Example` build the reference events for those fixtures | `node --test "vscode/unit/**/*.test.mjs"` |

Audio isn't checked in integration tests.

### 13.1. Manual release checklist

- Windows, macOS, Linux; light, dark, and high-contrast themes.
- A CRLF file and a tab-indented file: the highlight lands exactly on each token.
- Select a method inside a class. Verify that playback removes its shared indentation and the highlight still lands on the original tokens.
- Remote SSH or Dev Containers: sound and highlight work (the webview runs on the client).
- Install from Open VSX in VSCodium or Cursor.
- A file over the limit; closing the panel, switching tabs, and editing during playback.
- The first-run Enable sound flow is clear without the docs; the walkthrough completes end to end.

## 14. Known limitations (README)

- The highlight lags while the player panel is hidden behind another tab; the sound continues.
- Roles come from the same simplified tokenizer as the site, with the same limits (`#` is always a comment, and so on).
- A selection can sound different from the same text pasted on the site because the two hosts handle whitespace differently.
- `retainContextWhenHidden` keeps the panel in memory while it is open.

## 15. Open questions for the author

1. **Name:** "Leitmotif" or something else? Check that the Marketplace and Open VSX names are free.
2. **Publisher ID** for the Marketplace and the Open VSX namespace.
3. **Marketplace at all,** or GitHub Releases with a `.vsix` first?
4. **Piano roll in the panel** after the MVP?

## 16. Phases, effort, and done criteria

A session is about 2–3 hours of joint work. Author time is listed separately.

| Phase | Scope | Sessions | Author time |
|---|---|---|---|
| 0. Engine | §4: scheduler, Piano decoding, site WAV pipeline, positions, dedent, docs | 1–2 | Listen to the site, review |
| 1. MVP from `.vsix` | Scaffold and panel; protocol and playback; gesture; decorations; status bar, settings, examples; unit and integration tests | 4–5 | Listening and testing on your machine |
| 2. Public 0.x | CodeLens, walkthrough, icon, README with GIF, CI and publishing | 3–4 | Accounts and tokens, GIF and images, checklist §13.1 on three operating systems |
| 3. Later | §11, one feature per session | 1–2 each | Design approval for anything that changes the music |

- **Phase 0 is done when** the golden snapshots are unchanged and the new core tests pass.
- **Phase 1 is done when** the `.vsix` installs into a clean VS Code, **Open Example** → **Play** plays the C# counter with the highlight in step with the sound, and all automated tests pass.
- **Phase 2 is done when** the extension installs from both stores, the checklist passes, and the walkthrough works end to end.

## 17. CI and publishing

- **Author, once:** create the Marketplace publisher and a personal access token, and the Open VSX namespace and token. Store them as repository secrets `VSCE_PAT` and `OVSX_PAT`. They never appear in code or logs.
- **Pull requests:** the existing `checks.yml` job stays as it is. A new job runs only when `vscode/` or `scripts/` change: `npm ci`, type check, `node --test "vscode/unit/**/*.test.mjs"`, integration tests under `xvfb-run`, and a `.vsix` build uploaded as an artifact.
- **Tag `vscode-v*`:** build, `vsce publish`, `ovsx publish`, and attach the `.vsix` to a GitHub Release. The extension has its own semver and `vscode/CHANGELOG.md`.
- Pin the action versions and the npm lockfile; publish only from the tag job.

## 18. Session prompt

> Read AGENTS.md and docs/specs/vscode-extension.md. Do Phase N. First compare the repository with the spec and show a plan: the files you'll create or change, and the risks. Wait for approval. Golden snapshots must not change; if a step can't keep them unchanged, stop and ask.

After each session: run `node --test` and the extension tests, install the `.vsix` with `code --install-extension`, listen to the C# counter in both styles, and note what happened in the development journal.
