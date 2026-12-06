# Leitmotif for VS Code

Hear a file you know well become music. Pick a few lines or play the whole file in Ambient or Piano, and listen for familiar names returning as notes.

## Install from a VSIX

Use desktop VS Code 1.96 or later. [Download the Leitmotif 1.0.0 VSIX](https://github.com/iam0k/leitmotif/releases/download/v1.0.0/leitmotif-1.0.0.vsix), then run **Extensions: Install from VSIX...** in the Command Palette and select the downloaded file.

## Play your own code

1. Open one of your source files. Select a few lines to play just that part, or leave the selection empty to play the file.
2. Click **Play Ambient** in the status bar. If prompted, click **Enable Sound** in the **Leitmotif** view beside Terminal.
3. Watch the highlight follow the music. Try the same lines in Piano with **Leitmotif: Choose Music Style**.

[![Watch the VS Code demo. Leitmotif highlights a sounding JavaScript token above the Ambient player panel.](https://iam0k.github.io/leitmotif/docs/i/leitmotif-vscode-extension-demo-still.png)](https://iam0k.github.io/leitmotif/docs/i/leitmotif-vscode-extension-demo.mp4)

[Watch the 48-second Ambient demo with sound](https://iam0k.github.io/leitmotif/docs/i/leitmotif-vscode-extension-demo.mp4)

You can also use **Play** and **Stop** in the editor context menu or assign shortcuts in **Keyboard Shortcuts**.

The status bar shows **Play** when a file is ready and **Stop** during playback. You can collapse the bottom panel and keep using the status bar. Run **Leitmotif: Show Player** to see the sounding file, style, and elapsed time. Switching tabs keeps the music playing. Playing another file replaces it, and closing the last tab of the sounding file stops playback.

The active token can follow playback by scrolling into view. Change **Leitmotif: Highlight Enabled** and **Leitmotif: Highlight Follow** in Settings. The audio view stays in memory after it first opens. Highlight timing can lag when the view is hidden.

## Privacy

Leitmotif processes source text in your editor and player. It never executes your code or sends it to a service. The extension works offline and collects no telemetry.

## Development

With Node.js 22, run `npm ci`, `npm run typecheck`, `npm test`, and `npm run test:integration` from this directory. Run `npm run package -- --out leitmotif.vsix` to build the installer locally.

On headless Linux, run the integration suite with `xvfb-run -a npm run test:integration`. The suite launches a desktop VS Code instance in a virtual display.

## Credits

Piano uses [Salamander Grand Piano V3](https://sfzinstruments.github.io/pianos/salamander/) recorded by Alexander Holm, licensed [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Leitmotif bundles selected recordings from the [Tone.js MP3 archive](https://github.com/Tonejs/audio/tree/master/salamander), preserves the MP3 data, and transposes the samples during playback.
