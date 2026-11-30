# Leitmotif — Browser Code Sonification

## Language conventions

- The user and AI may communicate in either English or Russian in chat.
- The product UI must be English-only.
- Code comments, sample content, documentation, README files, commit messages, and AI-facing instructions must be written in English.
- Do not introduce localized UI strings unless the user explicitly changes this rule.

## Project overview

This pet project is a web page where users can paste any source-code snippet and hear it as music. The core promise is: **paste your code and hear what it sounds like**.

The project should feel engaging, produce a strong portfolio piece, and support public development stories for LinkedIn and similar platforms. Visual clarity, determinism, and memorable demos matter. The same code must always produce the same music.

The site uses plain HTML, CSS, and JavaScript with no build step for the app and no external JavaScript libraries. It loads no external runtime resources, and GitHub Pages hosts it as a project site.

```text
index.html                 App entry point: markup, static Ambient legend, head metadata, JSON-LD
scripts/
  theme-init.js            Applies the stored theme before any stylesheet loads (app and docs)
  code-sound.js            The app: tokenizer, score, harmony, audio engine, editor, visualizers
  piano-samples.js         Generated Piano sample bank (about 1.26 MB), loaded on first Piano use
  share-page.js            Footer Share button for the app and docs (Web Share, clipboard fallback)
styles/
  fonts.css                Generated @font-face rules for the self-hosted fonts
  code-sound.css           App layout, themes, voice colors, and syntax highlighting
  site-footer.css          Footer shared by the app and the docs pages
assets/
  fonts/                   Generated Onest and JetBrains Mono WOFF2 files and OFL licenses
  icons/                   favicon.svg (the source), PNG icons, and the Apple touch icon
  social-card.png          1200×630 Open Graph and X image, rendered from tools/social-card.html
  jingle-bells-christmas.svg  Holiday backdrop artwork
docs/
  *.md                     Documentation sources: overview, case study, architecture,
                           sonification, development
  i/                       Screenshots, clips, and diagrams used by the docs and README
  site/                    Styled docs: *.html are generated from the Markdown;
                           docs.css and docs-menu.js (narrow-screen menu) are hand-written
tools/
  bundle-piano-samples.mjs Writes scripts/piano-samples.js from pinned, hash-checked MP3s
  fetch-fonts.mjs          Writes assets/fonts/ and styles/fonts.css from hash-checked downloads
  build-docs.mjs           Generates docs/site/*.html from the Markdown docs
  social-card.html         Template for assets/social-card.png
README.md                  GitHub landing page
THIRD_PARTY_NOTICES.md     Sample and font credits; also the source of the docs Credits page
LICENSE                    MIT license for the application code
sitemap.xml                The seven public pages; update it when pages are added or renamed
```

- The page runs `scripts/theme-init.js` before loading the stylesheets so the stored theme applies without a flash. The application (`scripts/code-sound.js`) and `share-page.js` defer until the page is parsed.
- The app adds `scripts/piano-samples.js` as a classic script only when Piano is selected, played, or exported, so Ambient never downloads it. Keep it a script, not a `fetch()`, so Piano works when `index.html` is opened from disk.
- Opened from disk, Chromium blocks the local font files, so pages fall back to system fonts there; check typography over HTTP.
- There is no `robots.txt`: a project site cannot serve one at the host root, where crawlers look. Submit `sitemap.xml` through Search Console instead, and do not add the file back.
- Never edit generated files by hand: `scripts/piano-samples.js`, `assets/fonts/`, `styles/fonts.css`, `docs/site/*.html`, and `assets/social-card.png`. Change the tool or its source and regenerate.

The page has one editable `<pre>` that serves as both the code editor and the playback view. Pasted code is normalized, syntax-highlighted, and animated in place while audio plays.

## Processing pipeline

```
source code -> tokenize() -> build() -> events measured in steps
            -> lookahead scheduler -> playEvent() -> Web Audio instruments
            + parallel sixteenth-note clock -> pad and bass-drone harmony
            -> visualization: active-token highlight + spectrogram, piano roll, or live staff
```

### 1. Tokenizer (`RULES`, `tokenize`)

The simplified regex tokenizer supports C-like languages and Python. Rule order matters:
`comment` (`//`, `/* */`, `#`) -> `string` (quoted strings, template literals, triple-quoted strings, C# interpolated and verbatim strings) -> `newline` -> `space` -> `number` -> `word` (Unicode letters, digits, and underscores; symbols such as smart quotes, dashes, `×`, `÷`, and emoji are `other`) -> `punct` (`{}()[];`) -> `op` (runs of `=+-*/%<>!&|^~?:.`) -> `other` (anything else, such as commas; silent).

### 2. Event construction (`build`)

One **step is an eighth note**. A bar (`BAR`) is 8 steps. Every event stores `delta`, the number of steps before the next event, and `pos`, its position in steps.

| Token | Class | Instrument | Duration (`delta`) |
|---|---|---|---|
| Variable | `name` | `lead`: synth lead with two detuned oscillators, filter, and vibrato | 1 |
| Name before `(`, including capitalized method names such as `ContainsKey(` | `call` | `call`: FM electric piano | 1 |
| Capitalized name (`/^[A-Z][a-z0-9]/`) that is not a call, or that follows `new` | `type` | `handpan chord`: soft resonant three-note handpan-like voice | 1 |
| `class`, `public`, `int`, etc. (`KEYWORDS`) | `kw` | `bass`: bass note from the current chord | 1 |
| `if`, `for`, `return`, etc. (`CONTROL`) | `ctrl` | `kick` | 1 |
| String | `str` | `arp`: 3–8 chord tones based on string length / 4 | 1 |
| Number | `num` | `marimba` | 0.5 |
| Comment | `com` | `bell` | 2 |
| `{}()[];` | `punct` | `hat`, accented for `{` and `}` | 0.5 |
| Operator | `op` | `perc`: rimshot for `=`, shaker for `+-*/%`, click for `.`, quiet rimshot otherwise | **0** |
| Newline | — | Rest | 0.5, or 1 for a blank line |
| Spaces, commas, and other tokens | — | Silent | 0 |

**Depth** is `min(6, max(brace depth, indentation / indentation unit))`. The indentation unit is detected automatically as the smallest non-zero indent between 2 and 8 spaces. Greater depth raises the melody and opens the filter.

### 3. Pitch mapping

- Names use a 32-bit FNV-1a hash (`hash`). The hash makes each name's motif repeatable within a sound style and nesting depth.
- Melody voices (`lead`, `call`, and the top `handpan chord` voice) use degree `h % (2n) + depth`, where `n` is the scale length. `deg2midi()` converts scale degree to MIDI.
- Bass, bell, arpeggio, and lower handpan-chord voices use notes from the current bar's chord.
- Marimba uses degree `2n + h % n`.
- `panOf(h)` distributes names across roughly ±0.65 of the stereo field.

### 4. Harmony (`pickChord`, `chordFor`)

- Each bar collects melody notes from `lead` and `call` events in `current.bars[b]`.
- Candidate chords use scale degrees `r, r+2, r+4`. Preference order is `[0,5,3,2,4,6,1]` for seven-note scales and `[0,3,1,4,2]` for pentatonic scales. Seven-note chords without a perfect fifth are rejected by `goodChord`.
- Scoring adds 1.5 when the chord contains the bar's first melody note, 1 for each later match, and 0.3 for retaining the previous chord. It subtracts 1.2 when the same chord has lasted two bars and 0.05 times the preference index.
- A bar without melody keeps the previous chord unless it has become stuck, in which case it advances through the preference order.
- Results are cached in `chordCache`.

### 5. Sixteenth-note clock (`playHarmony`)

The accompaniment clock runs in parallel with token events. Ambient uses a straight grid. Piano gently delays offbeats.

- Ambient starts each bar with a detuned pad and a low drone that follows the chord root.
- Piano plays a left-hand bass note and rolled chord twice per bar. Its code events play melodies, replies, chord shapes, and short taps on the same sampled instrument.

### 6. Audio graph (`createAudioEngine`, `makeBus`)

```
voices -> optional pan -> bus.dry ---------------------------------------------+
                       -> bus.wet -> 35 ms pre-delay -> 4.8 s convolution -> HPF/LPF |
                       -> bus.dly -> ping-pong dotted eighth -> feedback -> LPF  |
pad -> bus.pad with kick ducking -> dry + wet --------------------------------+
deep bass -> mono bus.low with kick ducking ----------------------------------+
                      master -> rumble cut -> warmth -> saturation -> compressor -> analysers -> output
```

- Reverb uses a generated 4.8-second stereo noise impulse response with a decaying, darkening tail.
- The bass drone has a true low fundamental on a dedicated dry mono bus plus a filtered harmonic body one octave above it. Do not send sub-bass into reverb or stereo widening.
- Read-only `AnalyserNode` taps after the compressor drive the compact graphical spectrum and the spectrogram. The spectrogram uses a longer FFT window to show low frequencies. The taps must preserve the sound and expose no EQ controls.
- The spectrum sits on the opposite edge from Play in a monochrome pill with 24 rounded bars and a subtle horizontal gradient.
- Every playback creates a new bus so Stop can fade all scheduled audio smoothly.
- `duck()` briefly reduces both `bus.pad` and `bus.low` when the kick plays.
- Save WAV uses a separate offline instance of the same engine. It renders the current score in the selected style at the current tempo with the effects tail and exports 44.1 kHz, 16-bit stereo PCM. WAV export is limited to five minutes of score and excludes truncated scores.

### 7. Scheduler, editor, and visualization

- `schedule()` runs every 25 ms and schedules events within a 150 ms lookahead window. While the tab is hidden, browsers run timers about once a second, so the lookahead grows to 2 seconds and `visibilitychange` fills it at once. Tempo is read live, so the slider works during playback.
- The tempo control is intentionally hidden in the current UI, but its markup and live-tempo logic must remain available for possible future use.
- The single contenteditable `<pre>` is the editor and playback surface. `refreshEditor()` colors tokens with the CSS Custom Highlight API (`::highlight(t-*)`) and does not rewrite the editor DOM while the visitor types, so the caret and the browser's native undo and redo history stay intact. Only examples, Clear, Undo, Back to my code, and over-limit edits replace the text. Browsers without the API fall back to rebuilding token spans, which resets native undo. Highlights cannot change font weight or style, so bold and italic token styles appear only in the fallback.
- `readEditor()` reads the editor as rendered text. Typed line breaks can arrive as `<br>` or block elements, which `textContent` ignores; a final `<br>` is the browser's caret placeholder and is not counted. Paste and drop insert through `execCommand("insertText")` so they stay undoable.
- The editor spans the full content width. Below it, “Meet the little code orchestra” groups the selected style's instruments into Melody, Rhythm, and Texture cards that stack on narrow screens. `index.html` contains the default Ambient legend so crawlers and readers without JavaScript see it; `renderOrchestra()` replaces it with the same markup. Update the static copy when `ORCHESTRA_VOICES` or `ORCHESTRA_SECTIONS` change for Ambient.
- A semi-transparent SVG icon button for Clear sits inside the editor's top-right corner. Keep its English `aria-label` and `title` attributes. It is disabled during playback. Pasting remains available through native keyboard and context-menu actions.
- Clear offers one-step Undo. Loading an example saves the visitor's current draft and style in memory for Back to my code. Switching between built-in examples keeps the draft. Editing an example makes that version the current draft.
- Paste formatting normalizes line endings, converts tabs to four spaces, trims trailing whitespace, and removes common leading indentation without rewriting syntax.
- Paste and drop read only `text/plain`. Text dragged within the editor moves natively; text dropped from elsewhere is inserted as a copy. Render source with text nodes and keep insertion ranges inside the editor. The editor limits source to 64,000 UTF-16 code units and restores the last valid text if a native edit exceeds the limit.
- Tab and Shift+Tab use the browser's native focus order, which follows the document order and includes the editor. Do not intercept Tab or add positive `tabindex` values. The music style menu uses arrow keys, and Tab closes it and continues from the style button. Keyboard focus shows a dismissible hint and a translucent outline with at least 3:1 contrast. The editor hint hides after 2.5 seconds.
- During playback, the editor becomes read-only. `visQueue` is processed in `requestAnimationFrame` to highlight the active token (an `on-*` highlight, or the `.on` span class in the fallback) and add notes to the canvas piano roll at 110 px/s.
- The visualizer toolbar offers Spectrogram, Piano Roll, and Notes and displays the active view's name beside the controls. Ambient defaults to Spectrogram and Piano defaults to Piano Roll. Notes shows recent pitches on a live treble and bass staff. The spectrogram keeps eight seconds of logarithmically spaced frequency history during playback and uses a violet-to-yellow intensity scale in decibels. All three views can be switched mid-playback.
- When a named token (variable, call, or type) recurs, the piano roll briefly shows the name and outlines the new note. A curve links it to the previous note when that note is still visible. Type chords use their top voice.
- At the end of the score, the last token stays highlighted while the piano roll holds its position and fades behind a brief message. The spectrum shows the audio tail. The editor unlocks once the mix settles or the finale reaches its time limit. Stop can interrupt the finale.
- Live Jingle Bells playback reveals a fixed, non-interactive backdrop with translucent vector artwork and snowfall. It sits behind the interface and occupies no space in the layout. Reduced motion keeps the snow static.

### 8. Sound styles (`STYLES`)

- Ambient is the default. It uses A major pentatonic at 96 BPM, a triangle-wave lead, spacious effects, and a deep mono bass drone.
- A first line of `# Leitmotif: F minor` changes the Ambient scale to F minor.
- The Jingle Bells example uses `# Leitmotif: Jingle Bells` and a literal Python `score` tuple. Each row supplies a bass MIDI note, a melody MIDI note (0 for a rest), and a duration in sixteenth notes. The engine reads the table without executing Python, and the orchestra legend follows the arrangement while the table is valid. The example defaults to Ambient and also plays the written tune in Piano. Both styles start at 132 BPM and add soft sleigh bells on the offbeats in live playback and WAV export.
- Piano uses C major at 88 BPM and recordings of Alexander Holm's Salamander Grand Piano V3. The browser downloads and decodes the bundled MP3 bank on first use. Live playback and offline WAV export share the same samples and voice mapping.
- One status line under the transport buttons (`setTransportStatus()`) reports Piano loading errors, truncated playback, and WAV export progress.
- The style selector sits beside Play and Save WAV. The tempo follows the selected style or the written arrangement's default. The selection is locked while a melody is playing.

## Conventions

- Follow the language rules at the top of this file.
- Keep the application chrome monochrome: warm white and neutral gray in light mode, black and graphite in dark mode. Color is reserved for syntax highlighting, the legend, active tokens, music visualizations, and the Christmas backdrop.
- Light and dark themes use CSS custom properties on `:root`, `prefers-color-scheme`, and `data-theme`. The UI toggle stores an explicit choice in `localStorage`; without one, the page follows the system preference.
- Voice colors (`--c-*`) are shared by the legend, syntax highlighting, and piano roll. Legend rows pick their color through a `data-voice` attribute and a matching `.orchestra-voice[data-voice]` rule, not an inline style, so the static legend passes the CSP. Add a new voice color everywhere it is represented.
- Music and rhythm must be deterministic. Randomness is allowed only for percussion noise and the reverb impulse response.
- Keep the current version free of external JavaScript libraries; use the Web Audio API directly.
- Tools in `tools/` that download third-party files must pin a commit where the source allows it and verify a SHA-256 hash for every file, so regenerated assets stay identical unless the pins change on purpose.
- Every HTML page declares a Content Security Policy in a `<meta http-equiv>` tag right after `<meta charset>`, because GitHub Pages cannot send headers. It allows scripts, styles, fonts, and images from the page's own origin and nothing else; `object-src` and `base-uri` are `'none'`. Do not add inline scripts, inline event handlers, `style` attributes, or `data:` URLs. Do not add resources from other origins.
- The browser baseline is Chrome and Edge 111+, Firefox 136+, and Safari 16.2+ (set by CSS `color-mix()`, `Object.hasOwn`, and `contenteditable="plaintext-only"`). Do not add fallbacks for older browsers. Feature checks remain only for APIs outside the baseline: the CSS Custom Highlight API, Web Share, the Clipboard API, and caret lookup from a point.
- Declare constants near the top of the script and page elements and shared state in the block before the functions that read them. The file still mixes `var` with newer syntax; use `const` and `let` in new code and convert the rest during the TypeScript refactor.
- Maintain visible focus states and a responsive layout down to mobile widths.
- Keep text, including syntax colors, at 4.5:1 contrast or more against its background in both themes. Do not lower text contrast with `opacity`.
- A button whose visible label changes (Play/Stop, the theme toggle) must not also use `aria-pressed`. Wrap decorative glyphs such as ▶, ■, ◐, and ☀ in `aria-hidden` spans. The visualizer canvas has `role="img"` and a label that names the current view; the compact spectrum is decorative and hidden from assistive technology.
- The site header (brand and theme toggle) sits before `<main>` so it forms the page banner.
- Every page links the SVG and PNG icons, the Apple touch icon, and light and dark `theme-color` values, and uses `assets/social-card.png` for Open Graph and X. `docs/site/index.html` is the documentation overview and the footer's Documentation target; the case study is `docs/site/case-study.html`.
- The Markdown docs are the source of truth: `docs/overview.md`, `docs/case-study.md`, `docs/architecture.md`, `docs/sonification.md`, `docs/development.md`, and `THIRD_PARTY_NOTICES.md`. `tools/build-docs.mjs` generates `docs/site/*.html` from them, including the `<head>`, navigation, and structured data. Never edit the generated pages; change the Markdown, run `node tools/build-docs.mjs`, and commit both. `node tools/build-docs.mjs --check` fails when a page is out of date. HTML comments in the Markdown set page metadata, section anchors and sidebar labels, table labels, read-next cards, and the case-study experiment; the generator's header comment lists them. A change in behavior updates the Markdown docs in the same change.

## Known limitations and technical debt

- The application logic is grouped in one JavaScript file. There are no modules, tests, or build system.
- The tokenizer is intentionally simplified: `#` is always a comment, which breaks C# `#region` and JavaScript private fields; single quotes conflict with Rust lifetimes; structural context is not parsed. Keywords are global across languages; contextual words such as `data`, `event`, `get`, `set`, `select`, `print`, and `type` count as keywords only when a word, string, `{`, or `;` follows, so `return data;` still plays as a keyword.
- Changing tempo during playback can slightly desynchronize token events and the harmony clock.
- Playback is capped at 4,000 events (`MAX_EVENTS`). Live playback shows a notice when a snippet is truncated.
- Harmony selection is simple and can choose surprising chords.
- There is no video export or shareable URL.

## Verification

Manual verification: open `index.html`, try every example, paste and edit code in the unified editor, start and stop playback, and check light theme, dark theme, and mobile width.

The automated suite should eventually run the engine in Node with a mocked `AudioContext`. It should verify finite audio parameters, ensure `exponentialRampToValueAtTime` never receives zero, and ensure `connect` never receives `undefined`.

## Roadmap

1. **Refactor into a project:** Vite + TypeScript with `tokenizer`, `score`, `harmony`, `instruments`, `engine`, `ui`, and `roll` modules. Preserve behavior and sound.
2. **Add Vitest coverage:** tokenizer, durations, pitch, chord selection, determinism, editor formatting, and mocked audio.
3. **Sharing:** encode code into a compressed URL hash.
4. **Video export:** combine canvas and audio through `MediaRecorder`.
5. **Real parsing:** tree-sitter WASM for C#, JavaScript/TypeScript, Python, and Java.
6. **New mapping rules:** function declarations as themes, `return` as a cadence, method complexity as dissonance, and exceptions as sharp accents.
7. **Comparisons:** sonify the same algorithm across languages or compare open repositories such as `dotnet/winforms` and `dotnet/aspnetcore`.
8. **Sound:** improve percussion, instruments, and user-configurable mapping rules.

## Suggested next refactoring request

> Read AGENTS.md and scripts/code-sound.js. Move the project to Vite + TypeScript using the modules listed in roadmap item 1 without changing behavior or sound. Then add the tests from the Verification section. Show a plan first, then make the changes in small steps.

## Development journal ideas

- What does the same algorithm sound like in C#, Python, and JavaScript?
- How does code-driven harmony selection work?
- Before and after: the first primitive sound versus the current engine.
- What does the most deeply nested method you have ever seen sound like?
