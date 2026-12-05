// @ts-check
import * as vscode from "vscode";
import { randomBytes } from "node:crypto";

/** @typedef {import('./protocol.js').HostMessage} HostMessage */
/** @typedef {import('./protocol.js').WebviewMessage} WebviewMessage */
const PLAYER_VIEW_ID = "leitmotif.playerView";

/** @param {vscode.Uri} extensionUri @param {(message: WebviewMessage) => void} receive @param {() => void} onClose @param {() => void} onViewChange */
export function createPlayerPanel(extensionUri, receive, onClose, onViewChange) {
  const dist = vscode.Uri.joinPath(extensionUri, "dist");
  /** @type {vscode.WebviewView | undefined} */
  let view;
  /** @type {vscode.Disposable | undefined} */
  let listeners;
  const provider = vscode.window.registerWebviewViewProvider(PLAYER_VIEW_ID, {
    resolveWebviewView(resolved) {
      listeners?.dispose();
      view = resolved;
      const { webview } = resolved;
      webview.options = { enableScripts: true, localResourceRoots: [dist] };
      listeners = vscode.Disposable.from(
        webview.onDidReceiveMessage(receive),
        resolved.onDidChangeVisibility(() => {
          void webview.postMessage({ type: "visibility", visible: resolved.visible });
          onViewChange();
        }),
        resolved.onDidDispose(() => {
          view = undefined;
          listeners?.dispose();
          listeners = undefined;
          onClose();
        }),
      );
      webview.html = playerHtml(webview, dist);
    },
  }, { webviewOptions: { retainContextWhenHidden: true } });

  return {
    get visible() { return view?.visible ?? false; },
    reveal() {
      if (view) view.show(true);
      else void vscode.commands.executeCommand(`${PLAYER_VIEW_ID}.focus`, { preserveFocus: true });
    },
    dispose() { listeners?.dispose(); provider.dispose(); view = undefined; },
    /** @param {HostMessage} message */
    send(message) { void view?.webview.postMessage(message); },
  };
}

/** @param {vscode.Webview} webview @param {vscode.Uri} dist */
function playerHtml(webview, dist) {
  const nonce = randomBytes(24).toString("base64");
  /** @param {string} file */
  const resource = (file) => webview.asWebviewUri(vscode.Uri.joinPath(dist, file)).toString();
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-${nonce}'; style-src ${webview.cspSource}; base-uri 'none'; object-src 'none';">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Leitmotif Player</title>
  <link rel="stylesheet" href="${resource("styles.css")}">
</head>
<body>
  <main>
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
}
