# Leitmotif — Hear Your Code

Leitmotif is an open-source, browser-based code sonification tool that turns source code into music. Paste a snippet and press **Play**. Repeated names bring back notes, control flow adds rhythm, and deeper nesting pushes the melody higher. The same snippet in the same style produces the same notes and rhythm.

**Live demo coming soon.**

![Leitmotif in dark mode, with an Ambient spectrogram above the highlighted JavaScript example.](docs/i/leitmotif-javascript-live-spectrogram.png)

## Quick start

1. Clone or download the repository, then open [`index.html`](index.html) in a modern browser.
2. Choose the built-in **JavaScript** retry example, or paste your own code.
3. Select **Ambient** for layered synths or **Piano** for a sampled grand piano, then press **Play**. Switch to **Piano Roll** to watch recurring names return as notes.

No installation or build step is required. Leitmotif supports current Chrome and Edge (111 or later), Firefox (136 or later), and Safari (16.2 or later). On iPhone, turn off Silent mode if you don’t hear playback.

### Hear what changes when you rename a variable

Paste this snippet, select **Piano**, and press **Play**. Then rename every `total` to `count` and play it again. Listen for the repeated note to change pitch while the rhythm stays the same.

```js
let total = 0;
total = total + 3;
total = total + 5;
```

### Examples to try

- **C#** and **JavaScript** turn a click counter and a retry routine into music.
- **Python · Twinkle** opens in Piano. Run the snippet separately in Python 3 to print an ABC score for *Twinkle, Twinkle, Little Star*.
- **Jingle Bells** reads a score table embedded in the example text and adds sleigh bells and a snowy backdrop. Run the snippet separately in Python 3 to print the score as CSV.

## How code becomes music

Leitmotif uses plain HTML, CSS, JavaScript, and the Web Audio API. Its regular-expression tokenizer turns source text into a score that the browser can play or render offline.

- **Repeatable motifs.** A 32-bit FNV-1a hash gives each identifier a repeatable pitch at a given scale and nesting depth. Braces and indentation determine depth. Every line break adds a short rest, and a blank line adds a longer one.
- **Harmony shaped by the melody.** Each bar’s melody helps select a chord. Ambient uses that harmony for a synth pad and bass drone, while Piano uses bass notes and rolled chords played on a sampled grand piano.
- **Audio and visuals in sync.** A lookahead scheduler queues sound on the Web Audio clock. The editor highlights the tokens as they play, and the piano roll marks recurring names so you can see where a motif returns.
- **One playback engine for listening and export.** Live playback and offline WAV rendering share the instruments and effects. **Save WAV** renders the score and its effects tail as 44.1 kHz, 16-bit stereo audio.

## Editor and playback

- Switch between **Spectrogram**, **Piano Roll**, and **Notes** during playback. **Meet the little code orchestra** shows which instruments are used in the current arrangement.
- Paste or type in the same editor that highlights the code during playback. **Undo** restores cleared code, and **Back to my code** restores your draft after you try a built-in example.
- Use **Tab** and **Shift+Tab** to move through controls and the editor, and arrow keys to navigate the style menu. Controls have accessible names and visible keyboard focus.
- Leitmotif follows your system theme until you choose light or dark, and then keeps your choice. The holiday snowfall stays still when reduced motion is enabled.

## Privacy and security

Your code stays in the current browser tab. Leitmotif reads it as text to make music, but never executes or uploads it. The app does not save code between visits. When the page is served over HTTP or HTTPS, the **Share** action shares the page address without the snippet. The editor accepts plain text from paste and drop and renders source as text. The page loads nothing from other servers, including fonts, so visiting it shares your IP address with no third party. A Content Security Policy enforces this: it allows scripts, styles, fonts, and images from the site itself and blocks every other kind of request.

## Current limits

The tokenizer is designed around common C-like and Python syntax and uses heuristics to classify tokens. The editor accepts up to 64,000 UTF-16 code units, and playback is capped at 4,000 notes and rests; a longer score plays its beginning and shows a notice. WAV export requires a complete score of five minutes or less.

## Project structure

```text
index.html    Browser entry point
styles/       Page styles and themes
scripts/      Theme startup, playback engine, editor, and bundled Piano samples
assets/       Artwork and self-hosted fonts
tools/        Development utilities: the Piano sample bundler, font downloader,
              docs generator, and social-card template
docs/         Overview, case study, architecture, sonification, and development guides
docs/site/    Styled HTML guides generated from docs/*.md by tools/build-docs.mjs
```

## Documentation

Open **Documentation** in the app footer for the styled guides. They are generated from the Markdown files below, which render directly on GitHub.

- [Leitmotif overview](docs/overview.md) gets you from a first snippet to the main features.
- [Leitmotif case study](docs/case-study.md) explains the design choices behind code sonification.
- [Web Audio architecture](docs/architecture.md) traces source text through playback, the visualizer, and WAV export.
- [Code sonification guide](docs/sonification.md) shows how tokens become notes, chords, and rhythms.
- [Local development guide](docs/development.md) covers setup, browser checks, and the Piano sample bank.

## License and credits

The Leitmotif application code is available under the [MIT License](LICENSE).

Piano uses samples from Alexander Holm’s *Salamander Grand Piano V3* under CC BY 3.0. See the [third-party notices](THIRD_PARTY_NOTICES.md) for sample and font credits.
