# Leitmotif case study: Turn source code into music

Leitmotif is a browser-based code sonification project. Paste a snippet, choose a sound style, and press **Play**. You hear a score based on the code and see the active tokens in the editor.

![Leitmotif in dark mode. The Ambient spectrogram shows the frequency bands of a JavaScript retry example while the editor highlights the active token.](i/leitmotif-javascript-live-spectrogram.png)

## What makes code sonification hard?

The music needs enough structure to sound coherent and enough detail for a listener to hear the effect of a code edit. Leitmotif gives identifiers repeatable notes and uses those notes to choose chords. Braces and indentation move deeper blocks into a higher register.

| Design choice | Listener benefit | Trade-off |
| --- | --- | --- |
| Use a regex tokenizer | Paste a fragment and get a score right away. | A token rule can misread syntax such as a JavaScript private field. |
| Derive pitch from identifier text | Hear a note return when a name appears again at the same depth. | Different names can land on the same note. |
| Choose chords from each bar’s melody | Hear harmony that follows the snippet. | A small set of chord rules can still pick an unexpected chord. |
| Use one editor for input and playback | Follow the score in the same place you pasted the code. | The editor stays read-only until playback ends or you press **Stop**. |

## What can you try in under a minute?

Open Leitmotif and choose the **JavaScript** retry example. Press **Play** in **Ambient** mode. Switch to **Piano Roll** and look for the short name labels when a motif returns. Stop playback and try the same snippet in **Piano**. The two styles use different scales, instruments, and tempos.

To hear the effect of a single edit, try the variable rename in the [README quick start](../README.md#hear-what-changes-when-you-rename-a-variable).

## How does the project keep playback and export consistent?

The browser uses one Web Audio engine for live playback and WAV export, keeping instrument and effect changes consistent across both modes. A lookahead scheduler handles live events, while an offline audio context renders the full score for export.

Leitmotif bundles 15 Piano samples in an approximately 1.26 MB script. This makes Piano available when you open `index.html` directly. The app adds the script only when you first choose Piano, so Ambient never downloads it, and the browser decodes the samples before the first Piano note.

## What can Leitmotif do today?

Leitmotif plays source snippets in Ambient and Piano. It offers a spectrogram, a piano roll, and a live musical staff. It exports stereo WAV files from the browser. The app keeps pasted source in the current tab and does not execute it.

The project roadmap begins with a Vite and TypeScript refactor followed by automated score tests. Those changes would make it easier to verify that future work preserves the sound.

Read the [Web Audio architecture](architecture.md) for the data flow or the [sonification guide](sonification.md) for the exact note and rhythm rules.
