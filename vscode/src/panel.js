// @ts-check
import * as vscode from "vscode";
import { randomBytes } from "node:crypto";

/** @typedef {import('./protocol.js').HostMessage} HostMessage */
/** @typedef {import('./protocol.js').WebviewMessage} WebviewMessage */

/** @param {vscode.Uri} extensionUri @param {(message: WebviewMessage) => void} receive @param {() => void} onClose @param {() => void} onViewChange */
export function createPlayerPanel(extensionUri, receive, onClose, onViewChange) {
  const dist = vscode.Uri.joinPath(extensionUri, "dist");
  const panel = vscode.window.createWebviewPanel("leitmotif.player", "Leitmotif",
    { viewColumn: vscode.ViewColumn.Beside, preserveFocus: true },
    { enableScripts: true, retainContextWhenHidden: true, localResourceRoots: [dist] });
  const messages = panel.webview.onDidReceiveMessage(receive);
  const viewState = panel.onDidChangeViewState(onViewChange);
  panel.onDidDispose(() => { messages.dispose(); viewState.dispose(); onClose(); });

  const nonce = randomBytes(24).toString("base64");
  /** @param {string} file */
  const resource = (file) => panel.webview.asWebviewUri(vscode.Uri.joinPath(dist, file)).toString();
  panel.webview.html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-${nonce}'; style-src ${panel.webview.cspSource}; base-uri 'none'; object-src 'none';">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Leitmotif Player</title>
  <link rel="stylesheet" href="${resource("styles.css")}">
</head>
<body>
  <main>
    <h1>Leitmotif</h1>
    <p id="track" hidden></p>
    <p id="style" hidden></p>
    <p id="status" role="status">Choose Leitmotif: Play in the editor to hear your code.</p>
    <p id="elapsed" hidden></p>
    <div class="actions">
      <button id="enable" type="button" hidden>Enable Sound</button>
      <button id="transport" type="button" hidden>Play</button>
    </div>
  </main>
  <script nonce="${nonce}" src="${resource("webview.js")}" data-piano="${resource("piano-samples.js")}"></script>
</body>
</html>`;

  return {
    get visible() { return panel.visible; },
    reveal() { panel.reveal(panel.viewColumn, true); },
    dispose() { panel.dispose(); },
    /** @param {HostMessage} message */
    send(message) { void panel.webview.postMessage(message); },
  };
}
