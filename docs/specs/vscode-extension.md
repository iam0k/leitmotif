# Leitmotif for VS Code

This reference describes the desktop extension in [`vscode/`](../../vscode/). The [user guide](../overview.md#how-do-i-use-leitmotif-in-vs-code) covers installing the VSIX and playing code in the editor. The [development guide](../development.md#how-do-i-build-and-test-the-vs-code-extension) covers local builds and tests.

## Playback and controls

Leitmotif plays the current selection or the whole active file in Ambient or Piano. It highlights the sounding tokens and can scroll to them. The extension plays live and keeps source processing local to the user's editor. It operates offline, never executes the source, and collects no telemetry. The website provides WAV export.

| Command ID | Command Palette title | Behavior |
|---|---|---|
| `leitmotif.play` | Leitmotif: Play | Plays a selection or the whole active file |
| `leitmotif.stop` | Leitmotif: Stop | Fades out playback and clears the highlight |
| `leitmotif.selectStyle` | Leitmotif: Choose Music Style | Selects Ambient or Piano for the next playback |
| `leitmotif.openExample` | Leitmotif: Open Example | Opens C# Counter, JavaScript Retry, Python · Twinkle, or Jingle Bells in an untitled editor |
| `leitmotif.showPanel` | Leitmotif: Show Player | Opens the Leitmotif view in the bottom panel |

Play and Stop are also available in the status bar, the editor title, and the editor context menu. The status bar shows Play when a source is available and Stop while a playback request is active. Users can assign shortcuts in **Keyboard Shortcuts**.

One file plays at a time per VS Code window. Switching editors keeps the soundtrack playing. Starting a new playback replaces the current one. Editing the source or closing its last tab stops playback, including when the same file was open in multiple editor groups. The idle player follows the active file, and its Play button hides when no source is available.

The bottom panel contains the playing file name, style, elapsed time, and transport controls. The first Play opens the view to initialize audio. If Chromium requires a click to start the audio context, the view opens and offers **Enable Sound** for the waiting score. Once initialized, the view can stay collapsed while playback is controlled from the status bar. Highlight updates can lag while the view is hidden.

| Setting | Default | Behavior |
|---|---|---|
| `leitmotif.style` | `ambient` | Plays in `ambient` or `piano` on the next request |
| `leitmotif.highlight.enabled` | `true` | Highlights the sounding token |
| `leitmotif.highlight.follow` | `true` | Scrolls the sounding token into view |

The style stays fixed for each playback. The shared engine handles arrangements such as Jingle Bells at 132 BPM and the `# Leitmotif: F minor` header. Play offers **Play the first part** for input over 64,000 UTF-16 code units. A score over 4,000 events plays its first 4,000 and shows the event limit in the status bar.

## Extension host and audio player

- [`extension.js`](../../vscode/src/extension.js) registers commands and manages the active editor, status bar, and playback lifecycle. [`decorations.js`](../../vscode/src/decorations.js) uses the contributed `leitmotif.voice.*` theme colors to highlight the original editor ranges.
- [`playback.js`](../../vscode/src/playback.js) prepares the selected source. `dedentForPlayback()` normalizes line endings and removes shared spaces or tabs, leaving a partial first line intact when it starts after its indentation. It records the removed UTF-16 columns for each line. The host maps the exclusive positions from `tokenPositions()` back to the original document using those columns and the selection origin. The website formats pasted text differently, so a selection can have a different score in the two hosts.
- [`panel.js`](../../vscode/src/panel.js) registers `leitmotif.playerView` as a retained `WebviewView`. It limits resources to the local `dist/` directory and uses a nonce-based content security policy for scripts. A visibility message tells the player when the view is collapsed. Disposing the view clears the active request.
- [`webview/main.js`](../../vscode/webview/main.js) builds the score from the same prepared text, creates the live Web Audio engine, and decodes the bundled Piano samples on first use. A 25 ms timer fills a 150 ms scheduling window, extended to two seconds while hidden. Token cues follow the audio output clock and carry the token index. The host uses that index to find its source range.

The [message protocol](../../vscode/src/protocol.d.ts) defines the host and webview messages. Playback requests wait for `ready` and carry an ID so late replies from a replaced or stopped request can be ignored. Both builds bundle [`scripts/core.js`](../../scripts/core.js) and use the same scoring and live scheduling functions as the browser app.

## Packaging and verification

[`esbuild.mjs`](../../vscode/esbuild.mjs) bundles the extension host and webview separately and copies the Piano bank, icon, stylesheet, and license into `dist/`. `npm run package -- --out leitmotif.vsix` builds these files and packages them according to [`.vscodeignore`](../../vscode/.vscodeignore). The [VS Code Checks workflow](../../.github/workflows/vscode-checks.yml) checks types, runs unit and desktop integration tests, then uploads `leitmotif.vsix`.

The root Node suite covers the shared engine and its golden snapshots. Extension unit tests cover source ranges, example scores, request state, gestures, and scheduling in the webview. The desktop integration suite covers the real webview's startup and interaction with the host. It also uses controlled player messages to verify highlights, selection, editing, and tab closure. To check audible playback, install the VSIX in a clean desktop profile, play the C# counter, and listen while watching the highlights with the player view visible and collapsed.
