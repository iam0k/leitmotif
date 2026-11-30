<!-- docs-page
kicker: Case study
title: Leitmotif Case Study: Turning Source Code Into Music
description: How Leitmotif turns source code into repeatable music with a browser-native Web Audio engine, live visualizations, and WAV export.
og-description: How Leitmotif turns source code into repeatable music with Web Audio, live visualizations, and offline WAV export.
twitter-description: How Leitmotif turns source code into repeatable music with Web Audio, live visualizations, and WAV export.
proficiency: Beginner
published: 2026-11-30
modified: 2026-11-30
-->

# Leitmotif case study: Turn source code into music

Leitmotif is an open-source, browser-based code sonification tool that turns source code into music. Paste a snippet, choose a sound style, and press **Play**. You hear a score based on the code and see the active tokens in the editor.

![Leitmotif in dark mode. The Ambient spectrogram shows the frequency bands of a JavaScript retry example while the editor highlights the active token.](i/leitmotif-javascript-live-spectrogram.png "Live playback of the JavaScript retry example in Ambient.")

<!-- section: challenge | The design challenge -->
## What makes code sonification hard?

The music needs enough structure to sound coherent and enough detail for a listener to hear the effect of a code edit. Leitmotif gives identifiers repeatable notes and uses those notes to choose chords. Braces and indentation move deeper blocks into a higher register.

<!-- table: Code sonification design trade-offs; stack -->
| Design choice | Listener benefit | Trade-off |
| --- | --- | --- |
| Use a regex tokenizer | Paste a fragment and get a score right away. | A token rule can misread syntax such as a JavaScript private field. |
| Derive pitch from identifier text | Hear a note return when a name appears again at the same depth. | Different names can land on the same note. |
| Choose chords from each bar’s melody | Hear harmony that follows the snippet. | A small set of chord rules can still pick an unexpected chord. |
| Use one editor for input and playback | Follow the score in the same place you pasted the code. | The editor stays read-only until playback ends or you press **Stop**. |

<!-- section: demo | Try it in under a minute -->
## What can you try in under a minute?

Open Leitmotif and choose the **JavaScript** retry example. Press **Play** in **Ambient** mode. Switch to **Piano Roll** and look for the short name labels when a motif returns. Stop playback and try the same snippet in **Piano**. The two styles use different scales, instruments, and tempos.

<!-- experiment -->
### Change one name. Hear a new note.

Paste the snippet and select **Piano**. Replace `total` with `count` and play it again. The repeated note changes pitch. The rhythm stays the same.

[Open the code editor](../index.html)

```js
let total = 0;
total = total + 3;
total = total + 5;
```
<!-- /experiment -->

<!-- section: engine | One Web Audio engine -->
## How does the project keep playback and export consistent?

The browser uses one Web Audio engine for live playback and WAV export, keeping instrument and effect changes consistent across both modes. A lookahead scheduler handles live events, while an offline audio context renders the full score for export.

![A tokenizer builds a score from source code. The live scheduler drives sound and visual cues. An offline render writes the same score as a WAV file.](i/leitmotif-source-code-to-web-audio-pipeline.svg "Live playback and export share the same score and instrument code.")

Leitmotif bundles 15 Piano samples in an approximately 1.26 MB script. This makes Piano available when you open `index.html` directly. The app adds the script the first time you choose, play, or export in Piano, so Ambient never downloads it. The browser decodes the samples once, before the first Piano note.

<!-- section: next | Today and next -->
## What can Leitmotif do today?

Leitmotif plays source snippets in Ambient and Piano. It offers a spectrogram, a piano roll, and a live musical staff. It exports stereo WAV files from the browser. The app keeps pasted source in the current tab and does not execute it.

The project roadmap begins with a Vite and TypeScript refactor followed by automated score tests. Those changes would make it easier to verify that future work preserves the sound.

<!-- read-next -->
- [Web Audio architecture](architecture.md): Follow the score through live playback and export.
- [Code sonification](sonification.md): See the exact rules for pitches, chords, and rests.
