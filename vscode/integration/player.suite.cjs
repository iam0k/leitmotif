const assert = require("node:assert/strict");
const { setTimeout } = require("node:timers/promises");
const vscode = require("vscode");

async function eventually(predicate) {
  for (let i = 0; i < 100; i++) {
    if (predicate()) return;
    await setTimeout(50);
  }
  assert.fail("Timed out waiting for the player");
}

suite("Leitmotif in VS Code", () => {
  let api;

  suiteSetup(async () => {
    const extension = vscode.extensions.getExtension("iam0k.leitmotif");
    assert.ok(extension);
    api = await extension.activate();
  });

  teardown(async () => {
    await vscode.commands.executeCommand("leitmotif.stop");
    api.usePanel();
    await vscode.commands.executeCommand("workbench.action.revertAndCloseActiveEditor");
  });

  test("registers every MVP command and loads the actual webview script", async () => {
    const commands = await vscode.commands.getCommands(true);
    for (const suffix of ["play", "stop", "selectStyle", "openExample", "showPanel"]) {
      assert.ok(commands.includes(`leitmotif.${suffix}`));
    }
    await vscode.commands.executeCommand("leitmotif.showPanel");
    await eventually(() => api.messages.some(({ type }) => type === "ready"));
  });

  test("the actual player starts or requests an audio gesture for both styles", async () => {
    const configuration = vscode.workspace.getConfiguration("leitmotif");
    const original = configuration.inspect("style").globalValue;
    try {
      for (const style of ["ambient", "piano"]) {
        await configuration.update("style", style, vscode.ConfigurationTarget.Global);
        const document = await vscode.workspace.openTextDocument({ language: "csharp", content: "count" });
        await vscode.window.showTextDocument(document);
        const start = api.messages.length;
        const messages = () => api.messages.slice(start);
        await vscode.commands.executeCommand("leitmotif.play");
        await eventually(() => messages().some(({ type }) => ["started", "needsGesture", "error"].includes(type)));
        assert.equal(messages().find(({ type }) => type === "error")?.message, undefined);
        if (messages().some(({ type }) => type === "started")) {
          await eventually(() => messages().some(({ type }) => type === "tick"));
          console.log(`      ${style}: real audio scheduler produced a token cue`);
        } else {
          console.log(`      ${style}: real webview requested an audio gesture`);
        }
        await vscode.commands.executeCommand("leitmotif.stop");
      }
    } finally {
      await configuration.update("style", original, vscode.ConfigurationTarget.Global);
    }
  });

  test("routes selection playback and clears decorations on Stop, edits, and panel close", async () => {
    let receive, close;
    const sent = [];
    api.usePanel((_extensionUri, onMessage, onClose) => {
      receive = onMessage;
      close = onClose;
      return { reveal() {}, dispose: close, send: (message) => sent.push(message) };
    });
    const document = await vscode.workspace.openTextDocument({ language: "csharp", content: "class Counter {\n    value();\n}" });
    const editor = await vscode.window.showTextDocument(document);
    editor.selection = new vscode.Selection(1, 4, 1, 12);
    await vscode.commands.executeCommand("leitmotif.play");
    assert.deepEqual(sent, []);
    receive({ type: "ready" });
    const [request] = sent;
    assert.equal(request.type, "play");
    assert.equal(request.text, "value();");
    receive({ type: "tick", id: request.id, tok: 0 });
    assert.ok(api.range.isEqual(new vscode.Range(1, 4, 1, 9)));
    await vscode.commands.executeCommand("leitmotif.stop");
    assert.deepEqual(sent.at(-1), { type: "stop", id: request.id });
    assert.equal(api.range, undefined);
    receive({ type: "tick", id: request.id, tok: 0 });
    assert.equal(api.range, undefined);

    await vscode.commands.executeCommand("leitmotif.play");
    const next = sent.at(-1);
    receive({ type: "tick", id: next.id, tok: 0 });
    assert.ok(api.range);
    assert.equal(await editor.edit((edit) => edit.insert(new vscode.Position(1, 4), "other")), true);
    await eventually(() => sent.at(-1)?.type === "stop");
    assert.equal(api.range, undefined);

    editor.selection = new vscode.Selection(1, 4, 1, 9);
    await vscode.commands.executeCommand("leitmotif.play");
    receive({ type: "tick", id: sent.at(-1).id, tok: 0 });
    assert.ok(api.range);
    close();
    assert.equal(api.range, undefined);
  });
});
