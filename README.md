# Leitmotif — Hear Your Code

Leitmotif turns source code into music in your browser. Paste a snippet and press **Play**. Repeated names bring back notes, control flow adds rhythm, and deeper nesting pushes the melody higher. The same snippet in the same style always plays the same notes and rhythm.

**Live demo coming soon.**

![Leitmotif in dark mode, with an Ambient spectrogram above the highlighted JavaScript example.](docs/i/leitmotif-javascript-live-spectrogram.png)

## Quick start

1. Clone or download the repository, then open [`index.html`](index.html) in Chrome or Edge 111+, Firefox 136+, or Safari 16.2+. No installation or build step is required.
2. Choose a built-in example, or paste your own code.
3. Select **Ambient** for layered synths or **Piano** for a sampled grand piano, then press **Play**.

Next, try the [variable rename experiment](docs/case-study.md#what-can-you-try-in-under-a-minute): change one name and hear its note move while the rhythm stays the same.

## How it works

A regular-expression tokenizer turns source text into a score. Each identifier gets a repeatable note, the melody picks the chords, and a Web Audio engine plays the score live or renders it to a stereo WAV file. The app is plain HTML, CSS, and JavaScript with no libraries.

Your code stays in the browser tab. Leitmotif reads it as text and never executes, uploads, or saves it, and the page loads nothing from other servers.

## Documentation

Open **Documentation** in the app footer for the styled guides. They are generated from the Markdown files below, which render directly on GitHub.

- [Leitmotif overview](docs/overview.md) gets you from a first snippet to the examples, the visualizer views, privacy, and limits.
- [Leitmotif case study](docs/case-study.md) explains the design choices behind code sonification.
- [Web Audio architecture](docs/architecture.md) traces source text through playback, the visualizer, and WAV export.
- [Code sonification guide](docs/sonification.md) shows how tokens become notes, chords, and rhythms.
- [Local development guide](docs/development.md) covers the source file map, browser checks, and regenerating the Piano samples, fonts, and docs.

## License and credits

The Leitmotif application code is available under the [MIT License](LICENSE).

Piano uses samples from Alexander Holm’s *Salamander Grand Piano V3* under CC BY 3.0. See the [third-party notices](THIRD_PARTY_NOTICES.md) for sample and font credits.
