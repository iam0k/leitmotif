// @ts-check
import * as vscode from "vscode";
import { createHighlighter } from "./decorations.js";
import { createPlayerPanel } from "./panel.js";
import { createPlaybackChannel, firstPart, preparePlayback } from "./playback.js";

/** @typedef {import('./protocol.js').WebviewMessage} WebviewMessage */
/** @typedef {NonNullable<ReturnType<typeof preparePlayback>>} Prepared */

const { SAMPLES, MAX_CODE_LENGTH, MAX_EVENTS, beautify } = globalThis.LeitmotifCore;
const EXAMPLES = /** @type {const} */ ([
  { label: "C# Counter", detail: "Listen for count coming back.", key: "cs", language: "csharp" },
  { label: "JavaScript Retry", key: "js", language: "javascript" },
  { label: "Python · Twinkle", key: "twinkle", language: "python" },
  { label: "Jingle Bells", key: "jingle", language: "python" },
]);
const STYLE_OPTIONS = /** @type {const} */ ([
  { label: "Ambient", description: "Layered synths and soft percussion", style: "ambient" },
  { label: "Piano", description: "Sampled grand piano", style: "piano" },
]);

/** @param {vscode.Tab} tab @param {string} sourceUri */
function showsSource(tab, sourceUri) {
  const input = tab.input;
  if (input instanceof vscode.TabInputText) return input.uri.toString() === sourceUri;
  if (input instanceof vscode.TabInputTextDiff) {
    return input.original.toString() === sourceUri || input.modified.toString() === sourceUri;
  }
  return false;
}

/** @param {vscode.ExtensionContext} context */
export function activate(context) {
  const decorations = createHighlighter(context);
  /** @type {WebviewMessage[] | null} */
  const testMessages = context.extensionMode === vscode.ExtensionMode.Test ? [] : null;
  const status = vscode.window.createStatusBarItem("leitmotif.player", vscode.StatusBarAlignment.Left);
  /** @type {WeakMap<vscode.TextDocument, string>} */
  const exampleNames = new WeakMap();
  status.name = "Leitmotif Player";
  /** @type {typeof createPlayerPanel} */
  let panelFactory = createPlayerPanel;
  /** @type {{ panel: ReturnType<typeof createPlayerPanel>, channel: ReturnType<typeof createPlaybackChannel> } | null} */
  let player = null;
  /** @type {{ id: number, editor: vscode.TextEditor, tokens: Prepared['tokens'], truncated: boolean, shortened: boolean } | null} */
  let active = null;
  let lastTextEditor = vscode.window.activeTextEditor;
  let sequence = 0, gestureNoticeShown = false;

  function configuredStyle() {
    return vscode.workspace.getConfiguration("leitmotif").get("style") === "piano" ? "piano" : "ambient";
  }

  /** @param {vscode.TextDocument} document @returns {import('./protocol.js').PlayerFile} */
  function describeFile(document) {
    const label = exampleNames.get(document) ?? (document.uri.path.split("/").pop() || "Untitled");
    return { label, style: configuredStyle() };
  }

  function playerEditor() {
    const editor = vscode.window.activeTextEditor ?? (
      player?.panel.visible && lastTextEditor && vscode.window.visibleTextEditors.includes(lastTextEditor)
        ? lastTextEditor : undefined
    );
    if (!editor || editor.document.isClosed) return undefined;
    const uri = editor.document.uri.toString();
    // Tab closure and active-editor changes can arrive in either order.
    const open = vscode.window.tabGroups.all.some(({ tabs }) => tabs.some((tab) => showsSource(tab, uri)));
    return open ? editor : undefined;
  }

  function updateIdlePlayer() {
    if (!player || active) return;
    const editor = playerEditor();
    player.channel.showIdle(editor ? describeFile(editor.document) : null);
  }

  /** @param {string} [state] */
  function updateStatus(state) {
    const style = configuredStyle() === "piano" ? "Piano" : "Ambient";
    status.text = active ? `$(primitive-square) Stop${state ? ` · ${state}` : " Leitmotif"}` : `$(play) Play ${style}`;
    status.command = active ? "leitmotif.stop" : "leitmotif.play";
    status.tooltip = active ? "Stop Leitmotif playback" : `Play the selected code or file in ${style}`;
    if (active || playerEditor()) status.show();
    else status.hide();
    void vscode.commands.executeCommand("setContext", "leitmotif.playing", active !== null);
  }

  function finish() {
    active = null;
    decorations.clear();
    updateStatus();
    updateIdlePlayer();
  }

  function stop() {
    sequence++;
    player?.channel.stop();
    finish();
  }

  /** @param {WebviewMessage} message */
  function receive(message) {
    testMessages?.push(message);
    if (message.type === "ready") {
      player?.channel.ready();
      updateIdlePlayer();
      return;
    }
    if (message.type === "play") {
      if (!active) {
        const editor = playerEditor();
        if (editor) void playInEditor(editor);
        else updateIdlePlayer();
      }
      return;
    }
    if (!active || active.id !== message.id) return;
    switch (message.type) {
      case "needsGesture":
        updateStatus("Waiting for sound");
        if (!player?.panel.visible) player?.panel.reveal();
        if (!gestureNoticeShown) {
          gestureNoticeShown = true;
          void vscode.window.showInformationMessage("Click Enable Sound in the Leitmotif panel to hear your code.");
        }
        break;
      case "loading": updateStatus("Loading Piano…"); break;
      case "started": {
        if (active.truncated) updateStatus(`first ${MAX_EVENTS.toLocaleString("en-US")} events`);
        else updateStatus(active.shortened ? "first part" : undefined);
        break;
      }
      case "tick": {
        const { editor, tokens } = active;
        if (!vscode.window.visibleTextEditors.includes(editor)) break;
        if (vscode.window.activeTextEditor && vscode.window.activeTextEditor !== editor) break;
        const config = vscode.workspace.getConfiguration("leitmotif", editor.document.uri);
        if (!config.get("highlight.enabled", true)) { decorations.clear(); break; }
        const token = tokens[message.tok];
        if (!token?.voice) break;
        const { start, end, voice } = token;
        decorations.show(editor, new vscode.Range(start.line, start.column, end.line, end.column), voice, config.get("highlight.follow", true));
        break;
      }
      case "error":
        void vscode.window.showWarningMessage(message.message);
        // Fall through to the normal cleanup.
      case "stopped":
      case "ended":
        player?.channel.finish(message.id);
        finish();
        break;
    }
  }

  function getPlayer() {
    if (!player) {
      const panel = panelFactory(context.extensionUri, receive, () => {
        player?.channel.reset();
        stop();
      }, updateIdleControls);
      const channel = createPlaybackChannel((message) => panel.send(message));
      player = { panel, channel };
    }
    return player;
  }

  async function play() {
    const editor = vscode.window.activeTextEditor ?? playerEditor();
    if (!editor) { void vscode.window.showInformationMessage("Open a code file to play it."); return; }
    await playInEditor(editor);
  }

  /** @param {vscode.TextEditor} editor */
  async function playInEditor(editor) {
    const request = ++sequence;
    const { document, selection } = editor;
    const version = document.version;
    const start = selection.isEmpty ? new vscode.Position(0, 0) : selection.start;
    const indentation = document.lineAt(start).firstNonWhitespaceCharacterIndex;
    let raw = document.getText(selection.isEmpty ? undefined : selection);
    let shortened = false;
    if (raw.length > MAX_CODE_LENGTH) {
      const choice = await vscode.window.showWarningMessage("This code is longer than Leitmotif can play.", "Play the first part");
      if (request !== sequence || choice !== "Play the first part" || document.isClosed || document.version !== version) return;
      raw = firstPart(raw);
      shortened = true;
    }
    const prepared = preparePlayback(raw, { line: start.line, column: start.character }, start.character >= indentation && start.character > 0);
    if (!prepared) { void vscode.window.showInformationMessage("Select some code first."); return; }

    const target = getPlayer();
    decorations.clear();
    active = { id: request, editor, tokens: prepared.tokens, truncated: prepared.truncated, shortened };
    updateStatus(shortened ? "first part" : "Starting…");
    target.channel.play({ type: "play", id: request, text: prepared.text, ...describeFile(document) });
    if (!target.channel.isReady) target.panel.reveal();
  }

  async function selectStyle() {
    const picked = await vscode.window.showQuickPick(STYLE_OPTIONS, { title: "Choose Music Style" });
    if (picked) await vscode.workspace.getConfiguration("leitmotif").update("style", picked.style, vscode.ConfigurationTarget.Global);
  }

  async function openExample() {
    const picked = await vscode.window.showQuickPick(EXAMPLES, { title: "Open a Leitmotif Example" });
    if (!picked) return;
    const document = await vscode.workspace.openTextDocument({ language: picked.language, content: beautify(SAMPLES[picked.key]) });
    exampleNames.set(document, picked.label);
    await vscode.window.showTextDocument(document);
  }

  function updateIdleControls() {
    if (active) return;
    updateStatus();
    updateIdlePlayer();
  }

  context.subscriptions.push(
    status,
    { dispose() { player?.channel.stop(); player?.panel.dispose(); } },
    vscode.commands.registerCommand("leitmotif.play", play),
    vscode.commands.registerCommand("leitmotif.stop", stop),
    vscode.commands.registerCommand("leitmotif.selectStyle", selectStyle),
    vscode.commands.registerCommand("leitmotif.openExample", openExample),
    vscode.commands.registerCommand("leitmotif.showPanel", () => getPlayer().panel.reveal()),
    vscode.window.onDidChangeActiveTextEditor((editor) => {
      if (editor) {
        lastTextEditor = editor;
        if (editor !== active?.editor) decorations.clear();
      }
      updateIdleControls();
    }),
    vscode.window.onDidChangeVisibleTextEditors((editors) => {
      if (active && !editors.includes(active.editor)) decorations.clear();
      updateIdleControls();
    }),
    vscode.window.tabGroups.onDidChangeTabs(({ closed, opened }) => {
      if (!active) {
        if (closed.length || opened.length) updateIdleControls();
        return;
      }
      if (closed.length === 0) return;
      const sourceUri = active.editor.document.uri.toString();
      if (!closed.some((tab) => showsSource(tab, sourceUri))) return;
      const stillOpen = vscode.window.tabGroups.all.some(({ tabs }) => tabs.some((tab) => showsSource(tab, sourceUri)));
      if (!stillOpen) stop();
    }),
    vscode.workspace.onDidChangeTextDocument((event) => {
      if (event.contentChanges.length && event.document === active?.editor.document) {
        stop();
        vscode.window.setStatusBarMessage("Leitmotif stopped because the code changed.", 4000);
      }
    }),
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration("leitmotif.style") && !active) {
        updateStatus();
        updateIdlePlayer();
      }
      if (event.affectsConfiguration("leitmotif.highlight.enabled")) decorations.clear();
    }),
  );
  getPlayer();
  updateStatus();

  if (testMessages) {
    return {
      /** @param {typeof createPlayerPanel} [factory] */
      usePanel(factory = createPlayerPanel) {
        const previous = player;
        player = null;
        previous?.panel.dispose();
        panelFactory = factory;
      },
      get playerVisible() { return player?.panel.visible ?? false; },
      get statusCommand() { return status.command; },
      get range() { return decorations.range; },
      get messages() { return [...testMessages]; },
    };
  }
}
