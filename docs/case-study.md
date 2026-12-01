<!-- docs-page
kicker: Case study
title: Leitmotif Case Study: Turning Source Code Into Music
description: How Leitmotif turns source code into repeatable music with a browser-native Web Audio engine, live visualizations, and WAV export.
og-description: How Leitmotif turns source code into repeatable music with Web Audio, live visualizations, and offline WAV export.
twitter-description: How Leitmotif turns source code into repeatable music with Web Audio, live visualizations, and WAV export.
proficiency: Beginner
published: 2026-11-30
modified: 2026-12-01
-->

# Leitmotif case study: Turn source code into music

Leitmotif is an open-source code sonification tool that runs in the browser. This case study explains the design choices behind it: how music derived from code can stay coherent, repeat exactly, and still respond to a single edit.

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
total += 3;
total += 5;
```
<!-- /experiment -->

<!-- section: engine | One Web Audio engine -->
## How does the project keep playback and export consistent?

The browser uses one Web Audio engine for live playback and WAV export, keeping instrument and effect changes consistent across both modes. A lookahead scheduler handles live events, while an offline audio context renders the full score for export.

![A tokenizer builds a score from source code. The live scheduler drives sound and visual cues. An offline render writes the same score as a WAV file.](i/leitmotif-source-code-to-web-audio-pipeline.svg "Live playback and export share the same score and instrument code.")

Leitmotif bundles 15 Piano samples in an approximately 1.26 MB script. This makes Piano available when you open `index.html` directly. The app adds the script the first time you choose, play, or export in Piano, so Ambient never downloads it. The browser decodes the samples once, before the first Piano note.

<!-- section: results | Results -->
## What does Leitmotif deliver?

Leitmotif meets the goals set in the design challenge. Its music repeats exactly, responds to a single edit, and runs in any supported browser without sending code anywhere.

<!-- table: Leitmotif results; stack -->
| Goal | Result |
| --- | --- |
| Repeatable music | The same snippet in the same style plays the same notes and rhythm every time. |
| An edit you can hear | Renaming `total` to `count` moves the repeated note from G5 to B4. Both notes still start at steps 0 and 2.5. |
| Private by design | The page makes no requests to other servers. Code is never executed, uploaded, or saved. |
| Light first load | About 150 KB of HTML, CSS, and JavaScript before compression, with no libraries. The 1.26 MB Piano sample bank loads only when you choose Piano. |
| No setup | No installation or build step. `index.html` also opens straight from a downloaded copy. |
| Audio export | **Save WAV** writes 44.1 kHz, 16-bit stereo audio for scores up to five minutes long. |
| Accessible playback | All controls work from the keyboard. Screen readers announce status messages, and the snow animation stays still for visitors who prefer reduced motion. |

These results describe the product itself. Leitmotif collects no usage data, so they don't measure its audience.

<!-- section: next | What comes next -->
## What comes next?

The project roadmap begins with a Vite and TypeScript refactor followed by automated score tests. Those changes would make it easier to verify that future work preserves the sound.

<!-- read-next -->
- [Web Audio architecture](architecture.md): Follow the score through live playback and export.
- [Code sonification](sonification.md): See the exact rules for pitches, chords, and rests.
