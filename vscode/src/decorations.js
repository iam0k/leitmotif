// @ts-check
import * as vscode from "vscode";

/** @typedef {import('./protocol.js').Voice} Voice */

/** @param {vscode.ExtensionContext} context */
export function createHighlighter(context) {
  /** @type {ReadonlyArray<Voice>} */
  const voices = ["name", "call", "type", "kw", "ctrl", "str", "num", "com", "punct", "op"];
  const types = new Map(voices.map((voice) => {
    const color = new vscode.ThemeColor(`leitmotif.voice.${voice}`);
    return [voice, vscode.window.createTextEditorDecorationType({
      backgroundColor: color,
      borderColor: color,
      borderStyle: "solid",
      borderWidth: "1px",
      borderRadius: "2px",
      rangeBehavior: vscode.DecorationRangeBehavior.ClosedClosed,
    })];
  }));
  context.subscriptions.push(...types.values());

  /** @type {{ editor: vscode.TextEditor, type: vscode.TextEditorDecorationType, range: vscode.Range } | null} */
  let active = null;
  function clear() {
    active?.editor.setDecorations(active.type, []);
    active = null;
  }

  return {
    clear,
    /** @param {vscode.TextEditor} editor @param {vscode.Range} range @param {Voice} voice @param {boolean} follow */
    show(editor, range, voice, follow) {
      const type = types.get(voice);
      if (!type) { clear(); return; }
      if (active && (active.type !== type || active.editor !== editor)) clear();
      editor.setDecorations(type, [range]);
      active = { editor, type, range };
      if (follow) editor.revealRange(range, vscode.TextEditorRevealType.InCenterIfOutsideViewport);
    },
    get range() { return active?.range; },
  };
}
