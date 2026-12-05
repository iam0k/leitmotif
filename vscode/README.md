# Leitmotif for VS Code

Hear your code as music. Play a selection or the whole active file in Ambient or Piano and follow each sounding token in the editor.

## Install from a VSIX

Use desktop VS Code 1.96 or later. Sign into GitHub and open a successful **VS Code Checks** run in [GitHub Actions](https://github.com/iam0k/leitmotif/actions). Download `leitmotif.vsix` under **Artifacts**, then run **Extensions: Install from VSIX...** in the Command Palette and select the file.

## Play your first snippet

1. Run **Leitmotif: Open Example** from the Command Palette and choose **C# Counter**.
2. Click **Play Ambient** in the status bar. If VS Code asks for an audio gesture, choose **Enable Sound** in the **Leitmotif** view alongside Terminal.
3. Listen for `count` returning. Try Piano through **Leitmotif: Choose Music Style**.

For your own code, select a snippet and choose **Leitmotif: Play** from the editor context menu. With an empty selection, Play uses the file. **Leitmotif: Stop** fades the sound and clears the highlight. You can assign shortcuts to the commands in **Keyboard Shortcuts**.

The status bar shows **Play** when a file is ready and **Stop** during playback. You can collapse the bottom panel and keep using the status bar. Run **Leitmotif: Show Player** to see the sounding file, style, and elapsed time. Switching tabs keeps the music playing. Playing another file replaces it, and closing the last tab of the sounding file stops playback.

The active token can follow playback by scrolling into view. Change **Leitmotif: Highlight Enabled** and **Leitmotif: Highlight Follow** in Settings. The audio view stays in memory after it first opens. Highlight timing can lag when the view is hidden.

## Privacy

Leitmotif processes source text in your editor and player. It never executes your code or sends it to a service. The extension works offline and collects no telemetry.

## Development

With Node.js 22, run `npm ci`, `npm run typecheck`, `npm test`, and `npm run test:integration` from this directory. Run `npm run package -- --out leitmotif.vsix` to build the installer locally.

On headless Linux, run the integration suite with `xvfb-run -a npm run test:integration`. The suite launches a desktop VS Code instance in a virtual display.

## Credits

Piano uses [Salamander Grand Piano V3](https://sfzinstruments.github.io/pianos/salamander/) recorded by Alexander Holm, licensed [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Leitmotif bundles selected recordings from the [Tone.js MP3 archive](https://github.com/Tonejs/audio/tree/master/salamander), preserves the MP3 data, and transposes the samples during playback.
