<!-- docs-page
kicker: Architecture
title: Web Audio Architecture for Code Sonification | Leitmotif
description: Follow Leitmotif’s code sonification pipeline from tokens and a timed score to live Web Audio, visualizations, and offline WAV export.
og-description: Follow Leitmotif’s pipeline from source-code tokens to a timed score, live Web Audio, visualizations, and offline WAV export.
twitter-description: Follow the pipeline from source-code tokens to a timed score, live Web Audio, visualizations, and WAV export.
proficiency: Expert
published: 2026-11-30
modified: 2026-12-01
-->

# Leitmotif architecture: From source text to Web Audio

Leitmotif, an open-source tool for code sonification, runs entirely in the browser. It converts source text into a timed score. Live playback sends that score to the Web Audio API and the visualizer. WAV export uses the same instruments and effects in a separate offline audio context.

<!-- section: pipeline | The code-to-audio pipeline -->
## How does data move through the app?

![Leitmotif’s source-code-to-audio pipeline. A tokenizer builds the score. Live playback drives sound and visuals, and an offline render writes a stereo WAV.](i/leitmotif-source-code-to-web-audio-pipeline.svg "One score feeds live playback and offline export.")

The live audio engine supplies spectrogram data. The scheduler sends token and note cues to the editor and note views, all synchronized to the live audio clock. The offline path uses the same engine code to export WAV files.

<!-- table: Code-to-audio pipeline stages; stack -->
| Stage | Code | Role |
| --- | --- | --- |
| Startup | `index.html`, `theme-init.js` | Apply the saved theme before CSS. Load the app script; the Piano sample bank loads the first time Piano is chosen, played, or exported. |
| Score | `tokenize()`, `build()` | Turn text into tokens and a score of notes and rests. Keep token indexes for the visualizer. |
| Live transport | `play()`, `schedule()`, `stop()` | Start audio, queue events, and stop playback. |
| Audio engine | `createAudioEngine()`, `playEvent()`, `playHarmony()` | Play the notes, choose chords, and add accompaniment. |
| Editor and visuals | `refreshEditor()`, `light()`, `frame()` | Color tokens with highlight ranges, highlight the active token, and draw the current view. |
| Export | `renderScore()`, `encodeWav()` | Render the score and effects tail. Encode 44.1 kHz, 16-bit stereo PCM. |

The [core script](../scripts/core.js) hosts the tokenizer, score builder, harmony, and audio engine. It touches no page elements, so the [automated tests](development.md#how-do-i-run-the-tests) run it in Node. The [page script](../scripts/code-sound.js) hosts the editor, transport, visualizers, and WAV export. The [sonification guide](sonification.md) explains the event format and pitch rules.

<!-- section: sync | Live playback and visuals -->
## How does live playback stay in sync?

The scheduler checks the audio clock every 25 ms and queues audio events up to 150 ms ahead. Browsers slow timers in hidden tabs, so while the tab is hidden it queues up to 2 seconds ahead. A hidden tab draws nothing, so the scheduler skips the visual cues that have already played and ends playback once the finale reaches its time limit. A separate sixteenth-note clock supplies accompaniment. Piano delays some offbeats to add gentle swing.

Each animation frame checks the same audio clock, draws notes whose start times have arrived, and highlights the active token. When the window is too short to show the visualizer and the code together, **Play** scrolls the visualizer to the top, and the editor keeps the active token in the part of the code that is on screen. The spectrogram shows eight seconds of frequency history from a Web Audio analyser.

<!-- section: audio-graph | The Web Audio graph -->
## How does the Web Audio graph route sound?

The engine sends voices to the dry mix. Some voices also feed a stereo convolution reverb and a ping-pong delay. Ambient uses a wet reverb mix and the delay; Piano uses a lighter reverb mix and no delay. A dry mono bus carries the lowest bass. Each kick hit briefly lowers the pad and sub-bass levels. A kick that arrives while those levels are still recovering starts from the current level, so quick kicks don't make the pad pump.

The master applies a low cut, low-shelf boost, saturation, and compression. Two analyser nodes read the signal after compression. They feed the compact spectrum and spectrogram. Each play session creates its own mix bus so **Stop** can fade out its voices. Five seconds after playback ends, the app suspends the audio context to save power, and **Play** resumes it.

<!-- section: privacy | Data in the browser -->
## What stays in the browser?

The app reads pasted and dropped source as plain text. It keeps source content as text nodes and colors tokens with the CSS Custom Highlight API, so typing keeps the browser's undo history. Browsers without that API get colored spans instead. The editor locks during playback so token indexes remain valid. The app keeps drafts in tab memory and stores only the theme choice in local storage.

**Share code** compresses the code and style name with the browser's `CompressionStream` and writes them into the link's fragment, which never reaches the server. Opening such a link reverses those steps in the tab and loads the code like an example, so **Back to my code** still restores the visitor's draft.

The site hosts its fonts and Piano samples itself, so the page makes no requests to other servers. The [security and privacy page](security.md) covers the threat model, the Content Security Policy, snippet links, the **Share** control, and how third-party files are verified.

<!-- section: wav | WAV export -->
## How does WAV export work?

An `OfflineAudioContext` renders the score and sixteenth-note accompaniment. The output includes the effects tail. The export accepts scores up to five minutes and rejects scores that reach the event cap before the end. The app decodes the Piano samples once at 44.1 kHz, the export rate, so a WAV comes out the same whether or not you played the snippet first.

<!-- read-next -->
- [Code sonification](sonification.md): See how the app assigns pitches and rests.
- [Development guide](development.md): Run the app and verify playback or export.
