# Leitmotif architecture: From source text to Web Audio

Leitmotif converts source text into a timed score in the browser. Live playback sends that score to the Web Audio API and the visualizer. WAV export uses the same instruments and effects in a separate offline audio context.

## How does data move through the app?

![Leitmotif’s source-code-to-audio pipeline. A tokenizer builds the score. Live playback drives sound and visuals, and an offline render writes a stereo WAV.](i/leitmotif-source-code-to-web-audio-pipeline.svg)

The live audio engine supplies spectrogram data. The scheduler sends token and note cues to the editor and note views, all synchronized to the live audio clock. The offline path uses the same engine code to export WAV files.

| Stage | Code | Role |
| --- | --- | --- |
| Startup | `index.html`, `theme-init.js` | Apply the saved theme before CSS. Load the app script; the Piano sample bank loads on first Piano use. |
| Score | `tokenize()`, `build()` | Turn text into tokens and score events. Keep token indexes for the visualizer. |
| Live transport | `play()`, `schedule()`, `stop()` | Start audio, queue events, and stop playback. |
| Audio engine | `createAudioEngine()`, `playEvent()`, `playHarmony()` | Play score events, choose chords, and add accompaniment. |
| Editor and visuals | `renderCode()`, `frame()` | Render source as text, highlight the active token, and draw the current view. |
| Export | `renderScore()`, `encodeWav()` | Render the score and effects tail. Encode 44.1 kHz, 16-bit stereo PCM. |

The [browser app script](../scripts/code-sound.js) hosts the score, audio engine, and user interface code. The [sonification guide](sonification.md) explains the event format and pitch rules.

## How does live playback stay in sync?

The scheduler checks the audio clock every 25 ms and queues audio events up to 150 ms ahead. A separate sixteenth-note clock supplies accompaniment. Piano delays some offbeats to add gentle swing.

Each animation frame checks the same audio clock, draws notes whose start times have arrived, and highlights the active token. The spectrogram shows eight seconds of frequency history from a Web Audio analyser.

## How does the Web Audio graph route sound?

The engine sends voices to the dry mix. Some voices also feed reverb and delay. Ambient uses stereo convolution reverb and a ping-pong delay. A dry mono bus carries the lowest bass. Each kick hit briefly lowers the pad and sub-bass levels.

The master applies a low cut, low-shelf boost, saturation, and compression. Two analyser nodes read the signal after compression. They feed the compact spectrum and spectrogram. Each play session creates its own mix bus so **Stop** can fade out its voices.

## What stays in the browser?

The app reads pasted and dropped source as plain text. It keeps source content as text nodes and colors tokens with the CSS Custom Highlight API, so typing keeps the browser's undo history. Browsers without that API get colored spans instead. The editor locks during playback so token indexes remain valid. The app keeps drafts in tab memory and stores only the theme choice in local storage.

The **Share** control sends the page URL without query parameters or a fragment. The site hosts its Onest and JetBrains Mono fonts itself, so the page makes no requests to other servers. The browser loads Piano samples from a local sample script the first time Piano is needed. Each page sets a Content Security Policy in a `<meta>` tag, since GitHub Pages cannot send headers. It allows scripts, styles, fonts, and images only from the site itself.

## How does WAV export work?

An `OfflineAudioContext` renders the score and sixteenth-note accompaniment. The output includes the effects tail. The export accepts scores up to five minutes and rejects scores that reach the event cap before the end.

See the [development guide](development.md) for local setup and a browser test checklist.
