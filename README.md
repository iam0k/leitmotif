# Leitmotif — Hear Your Code

[![Checks](https://github.com/iam0k/leitmotif/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/iam0k/leitmotif/actions/workflows/checks.yml)

Leitmotif is an open-source code sonification tool for your browser and VS Code. Press **Play** to hear your code as music. Repeated names bring back notes, control flow adds rhythm, and deeper nesting pushes the melody higher. The same snippet in the same style always plays the same notes and rhythm.

**[Try Leitmotif in your browser](https://iam0k.github.io/leitmotif/)** · [Install in VS Code](#leitmotif-for-vs-code) · [Read the documentation](https://iam0k.github.io/leitmotif/docs/site/)

[![Watch the Leitmotif demo with sound. A live spectrogram appears above the highlighted JavaScript snippet.](docs/i/leitmotif-overview-still.png)](https://iam0k.github.io/leitmotif/docs/i/leitmotif-overview.mp4)

[Watch the 39-second demo with sound](https://iam0k.github.io/leitmotif/docs/i/leitmotif-overview.mp4) · [MP4 file in this repository](docs/i/leitmotif-overview.mp4)

## Quick start

1. Clone or download the repository, then open [`index.html`](index.html) in Chrome or Edge 111+, Firefox 136+, or Safari 16.2+. No installation or build step is required.
2. Choose a built-in example, or paste your own code.
3. Select **Ambient** for layered synths or **Piano** for a sampled grand piano, then press **Play**.
4. Select **Share code** to send someone a link that opens your snippet in the same style.

Next, try the [variable rename experiment](docs/case-study.md#what-can-you-try-in-under-a-minute): change one name and hear its note move while the rhythm stays the same.

## Leitmotif for VS Code

Open a file you know well and listen for familiar names coming back as notes. Leitmotif plays a selection or the whole file in Ambient or Piano and highlights the sounding tokens. Playback happens locally in desktop VS Code 1.96 or later.

1. [Download the Leitmotif 1.0.0 VSIX](https://github.com/iam0k/leitmotif/releases/download/v1.0.0/leitmotif-1.0.0.vsix).
2. In VS Code, open the Command Palette, run **Extensions: Install from VSIX...**, and select the downloaded file.
3. Open one of your source files and click **Play** in the status bar. If prompted, click **Enable Sound** in the **Leitmotif** view beside Terminal.

You can also [build the VSIX locally](docs/development.md#how-do-i-build-and-test-the-vs-code-extension).

[![Watch the VS Code demo. Leitmotif highlights a sounding JavaScript token above the Ambient player panel.](docs/i/leitmotif-vscode-extension-demo-still.png)](https://iam0k.github.io/leitmotif/docs/i/leitmotif-vscode-extension-demo.mp4)

[Watch the 48-second VS Code demo with sound](https://iam0k.github.io/leitmotif/docs/i/leitmotif-vscode-extension-demo.mp4) · [MP4 file in this repository](docs/i/leitmotif-vscode-extension-demo.mp4)

## How it works

A regular-expression tokenizer turns source text into a score. Each identifier gets a repeatable note, the melody picks the chords, and a shared Web Audio engine plays the score live. The browser app also exports stereo WAV files and runs on plain HTML, CSS, and JavaScript.

Run `node --test` with Node.js 22 to check the engine. Golden-master tests replay every built-in example through a recording `AudioContext` stub and compare its notes, chords, and audio calls with stored snapshots, so a refactor can't change the sound unnoticed. The [development guide](docs/development.md#how-do-i-run-the-tests) explains the suite.

## Privacy and security

Your code stays in the current browser tab. Leitmotif reads it as text to make music, but never executes or uploads it. The app does not save code between visits. **Share code** puts the code into the link's fragment, the part after `#`, which browsers never send to a server; anyone who has the link can read the code. The footer's **Share** action shares only the page address. The editor accepts plain text from paste and drop and renders source as text. The page loads nothing from other servers, including fonts, so visiting it shares your IP address with no third party. A Content Security Policy enforces this: it allows scripts, styles, fonts, and images from the site itself and blocks every other kind of request. See [Security and privacy](docs/security.md) for the threat model and its limits.

## Accessibility

Use **Tab** and **Shift+Tab** to move through the controls and the editor, and arrow keys to navigate the style menu. Controls have accessible names and visible keyboard focus, and status messages such as Piano loading and WAV export progress are announced to screen readers. Leitmotif follows your system theme until you choose light or dark, and then keeps your choice. The holiday snowfall stays still when reduced motion is enabled. The [accessibility statement](docs/accessibility.md) describes the WCAG 2.2 AA target and known limitations.

## Documentation

Open **Documentation** in the app footer for the styled guides. They are generated from the Markdown files below, which render directly on GitHub.

- [Leitmotif overview](docs/overview.md) gets you from a first snippet to the examples, the visualizer views, privacy, and limits.
- [Leitmotif case study](docs/case-study.md) tells how a playful prototype grew into a careful browser application.
- [Web Audio architecture](docs/architecture.md) traces source text through playback, the visualizer, and WAV export.
- [Code sonification guide](docs/sonification.md) shows how tokens become notes, chords, and rhythms.
- [Local development guide](docs/development.md) covers the source file map, browser checks, and regenerating the Piano samples, fonts, and docs.
- [Accessibility statement](docs/accessibility.md) covers keyboard, screen reader, contrast, and reduced-motion support.
- [Security and privacy](docs/security.md) explains what happens to pasted code and how the Content Security Policy protects it.

## License and credits

The Leitmotif application code is available under the [MIT License](LICENSE). This README and the documentation text and images in `docs/` are available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); the docs site's own code, `docs/site/docs.css` and `docs/site/docs-menu.js`, stays under MIT.

Piano uses samples from Alexander Holm’s *Salamander Grand Piano V3* under CC BY 3.0. See the [third-party notices](THIRD_PARTY_NOTICES.md) for sample and font credits.
