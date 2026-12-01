<!-- docs-page
kicker: Overview
title: Get Started: Hear Your Code as Music | Leitmotif
description: Get started with Leitmotif, a browser tool that turns source code into music. Try Ambient and Piano, follow the live visualizer, and export a stereo WAV.
og-description: Get started with Leitmotif, a browser tool that turns source code into music with live visualizations and WAV export.
twitter-description: Get started with Leitmotif and turn source code into music with live visualizations and WAV export.
proficiency: Beginner
published: 2026-11-30
modified: 2026-12-01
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

**Undo** restores cleared code. **Back to my code** restores your draft after you try an example. Use **Tab** and **Shift+Tab** to move through the controls. Use arrow keys in the style menu. The [accessibility statement](accessibility.md) covers keyboard, screen reader, and reduced-motion support.

Leitmotif follows your system theme until you choose light or dark, and then keeps your choice. The holiday snow stays still when you enable reduced motion.

<!-- section: privacy-and-limits | Privacy and limits -->
## What happens to my code, and what are the limits?

Leitmotif reads code as plain text in the current tab. It never executes, uploads, or saves your code between visits. The **Share** control sends the page address when you open the app over HTTP or HTTPS. See [Security and privacy](security.md) for details.

The tokenizer uses patterns common in C-like languages and Python. The editor accepts up to 64,000 UTF-16 code units. A snippet with more than 4,000 notes and rests plays only the first 4,000 and shows a notice.

> [!IMPORTANT]
> WAV export requires a complete score of five minutes or less.

<!-- section: license-and-credits | License and credits -->
## License and credits

The Leitmotif application code is available under the [MIT License](../LICENSE), and this documentation is available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Piano uses samples from Alexander Holm's *Salamander Grand Piano V3* under CC BY 3.0. See the [third-party notices](../THIRD_PARTY_NOTICES.md) for sample and font credits.
