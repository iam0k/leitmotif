<!-- docs-page
kicker: Overview
title: Get Started: Hear Your Code as Music | Leitmotif
description: Get started with Leitmotif, a browser tool that turns source code into music. Try Ambient and Piano, follow the live visualizer, export a stereo WAV, and share a link to your code.
og-description: Get started with Leitmotif, a browser tool that turns source code into music with live visualizations and WAV export.
twitter-description: Get started with Leitmotif and turn source code into music with live visualizations and WAV export.
proficiency: Beginner
published: 2026-11-30
modified: 2026-12-06
-->

# Leitmotif overview: Hear your code with Leitmotif

Leitmotif is a free, open-source web app that turns source code into music. Paste a code snippet and press **Play**. Repeated names bring back notes, control flow adds rhythm, and deeper blocks raise the melody.

<!-- section: quick-start | Quick start -->
## How do I play my first snippet?

1. Open [Leitmotif](../index.html) in Chrome or Edge 111+, Firefox 136+, or Safari 16.2+.
2. Choose the **JavaScript** retry example or paste your own code.
3. Choose **Ambient** for layered synths or **Piano** for a sampled grand piano. Press **Play**.

Watch the **Piano Roll** to see recurring names return as notes. You can also open `index.html` straight from a downloaded copy of the repository.

Try the [variable rename experiment](case-study.md#what-can-you-try-in-under-a-minute) to hear how one edit changes the pitch.

> [!TIP]
> On iPhone, turn off Silent mode if you hear no sound.

<!-- section: demo | Video demo -->
## What does Leitmotif sound like?

[Watch the 39-second demo with sound](i/leitmotif-overview.mp4) to hear the same JavaScript snippet in Ambient and Piano. The demo switches among Piano Roll, Spectrogram, and Notes during playback, then shows how to save a WAV and reopen a shared snippet.

![A violet and orange spectrogram fills the visualizer while Leitmotif highlights the active token in the JavaScript editor.](i/leitmotif-overview-still.png)

<!-- section: vscode | VS Code extension -->
## How do I use Leitmotif in VS Code?

Pick a file you know well. Hear a familiar name come back as a note and watch the highlight follow the music. The extension works offline in desktop VS Code 1.96 or later.

1. [Download the Leitmotif 1.0.0 VSIX](https://github.com/iam0k/leitmotif/releases/download/v1.0.0/leitmotif-1.0.0.vsix). You can also [build the VSIX locally](development.md#how-do-i-build-and-test-the-vs-code-extension).
2. In VS Code, open the Command Palette, run **Extensions: Install from VSIX...**, and select the downloaded file.
3. Open one of your source files and click **Play Ambient** in the status bar. Select a few lines first to hear just that part. If prompted, click **Enable Sound** in the **Leitmotif** view beside Terminal.

[Watch the 48-second VS Code demo with sound](i/leitmotif-vscode-extension-demo.mp4). It shows how to start Ambient from the editor’s right-click menu, enable sound, and replay the file from the status bar with the panel closed.

![Leitmotif highlights the sounding token in the VS Code editor while the bottom panel shows the file name, Ambient style, and elapsed time.](i/leitmotif-vscode-extension-demo-still.png)

Try the same lines in Piano with **Leitmotif: Choose Music Style**. Click **Stop** in the status bar to end playback. Starting a new file replaces the current playback, and closing the last tab of the sounding file stops it.

<!-- section: examples | Examples to try -->
## Which examples can I try?

- **C#** opens first: a short counter whose `count` note keeps coming back. **JavaScript** turns a retry routine into music.
- **Python · Twinkle** opens in Piano. Run the snippet separately in Python 3 to print an ABC score for *Twinkle, Twinkle, Little Star*.
- **Jingle Bells** uses a written score and adds sleigh bells and a snowy backdrop. Run the snippet separately in Python 3 to print the score as CSV.

<!-- section: sound | How code becomes music -->
## How does Leitmotif turn code into music?

Leitmotif reads your code as text and turns each piece into a note, a beat, or a rest. Every name gets its own note, so a name that comes back brings its note back. The melody then picks the chords for each bar. The same snippet in the same style always plays the same notes and rhythm.

**Save WAV** saves what you hear as a 44.1 kHz, 16-bit stereo file.

<!-- read-next -->
- [Code sonification](sonification.md): See how tokens become pitches, chords, and rests.
- [Web Audio architecture](architecture.md): Follow the score through playback and export.

<!-- section: editor | Editor and playback -->
## What can I do during playback?

The visualizer opens on **Piano Roll**. Switch among **Spectrogram**, **Piano Roll**, and **Notes** at any time. The editor highlights active tokens. **Meet the little code orchestra** shows the instruments for the current arrangement.

**Undo** restores cleared code. **Back to my code** restores your draft after you try an example or open a link. Use **Tab** and **Shift+Tab** to move through the controls. Use arrow keys in the style menu. The [accessibility statement](accessibility.md) covers keyboard, screen reader, and reduced-motion support.

Leitmotif follows your system theme until you choose light or dark, and then keeps your choice. The holiday snow stays still when you enable reduced motion.

<!-- section: share | Share your code -->
## How do I share my code?

Select **Share code** in the top corner of the editor. Leitmotif puts the code and the selected style into a link, then opens your device's share menu or copies the link. Whoever opens the link gets your code in the editor with the same style, and hears the same notes and rhythm when they press **Play**. Linked code never starts playing by itself, and a **Code from a link** note above the editor reminds the visitor that someone else wrote it.

> [!IMPORTANT]
> The link contains your code. Anyone who has it can read the code, so remove passwords, API keys, and other secrets before you share.

Longer snippets make longer links. Past about 8,000 characters, some chat apps and sites may cut a link off, so Leitmotif warns you when it copies one. If a link arrives incomplete, Leitmotif says so instead of opening part of the code. **Back to my code** returns to your draft after you open a link.

If any code in the editor, linked or pasted, contains invisible characters that change the direction of text, a **Hidden characters** warning names the lines. Such characters can make code look different from what it does, so check it before you copy it anywhere.

<!-- section: privacy-and-limits | Privacy and limits -->
## What happens to my code, and what are the limits?

Leitmotif reads code as plain text in the current tab. It never executes or uploads your code, and it doesn't save it between visits. **Share code** carries the code inside the link itself, not on a server. The footer's **Share** sends only the page address. See [Security and privacy](security.md) for details.

The tokenizer uses patterns common in C-like languages and Python. The editor accepts up to 64,000 UTF-16 code units. A snippet with more than 4,000 notes and rests plays only the first 4,000 and shows a notice.

> [!IMPORTANT]
> WAV export requires a complete score of five minutes or less.

<!-- section: license-and-credits | License and credits -->
## License and credits

The Leitmotif application code is available under the [MIT License](../LICENSE), and this documentation is available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Piano uses samples from Alexander Holm's *Salamander Grand Piano V3* under CC BY 3.0. See the [third-party notices](../THIRD_PARTY_NOTICES.md) for sample and font credits.
