const assert = require("node:assert/strict");
const { setTimeout } = require("node:timers/promises");
const vscode = require("vscode");

async function eventually(predicate, message = "Timed out waiting for the player") {
  for (let i = 0; i < 100; i++) {
    if (predicate()) return;
    await setTimeout(50);
  }
  assert.fail(message);
}

function tabsFor(document) {
  return vscode.window.tabGroups.all.flatMap(({ tabs }) => tabs).filter(({ input }) =>
    input instanceof vscode.TabInputText && input.uri.toString() === document.uri.toString());
}

suite("Leitmotif in VS Code", () => {
  let api, extensionUri;

  suiteSetup(async () => {
    const extension = vscode.extensions.getExtension("iam0k.leitmotif");
    assert.ok(extension);
    extensionUri = extension.extensionUri;
    api = await extension.activate();
  });

  teardown(async () => {
    await vscode.commands.executeCommand("leitmotif.stop");
    await vscode.commands.executeCommand("workbench.action.revertAndCloseActiveEditor");
  });

  suiteTeardown(() => api.usePanel());

  test("registers every MVP command and loads the actual webview script", async () => {
    const commands = await vscode.commands.getCommands(true);
    for (const suffix of ["play", "stop", "selectStyle", "openExample", "showPanel"]) {
      assert.ok(commands.includes(`leitmotif.${suffix}`));
    }
    await vscode.commands.executeCommand("leitmotif.showPanel");
    await eventually(() => api.messages.some(({ type }) => type === "ready"));
    assert.equal(api.playerVisible, true);
    assert.ok(vscode.window.tabGroups.all.every(({ tabs }) => tabs.every(({ label }) => label !== "Leitmotif")));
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

  test("status-bar Play reaches the collapsed bottom view", async () => {
    const document = await vscode.workspace.openTextDocument({ language: "javascript", content: "const count = 1;\n".repeat(20) });
    await vscode.window.showTextDocument(document);
    await vscode.commands.executeCommand("workbench.action.closePanel");
    await eventually(() => !api.playerVisible, "The bottom view did not collapse");
    const start = api.messages.length;
    const messages = () => api.messages.slice(start);
    assert.equal(api.statusCommand, "leitmotif.play");
    await vscode.commands.executeCommand(api.statusCommand);
    await eventually(() => messages().some(({ type }) => ["started", "needsGesture", "error"].includes(type)),
      "The collapsed view did not receive Play");
    assert.equal(messages().find(({ type }) => type === "error")?.message, undefined);
    assert.equal(api.statusCommand, "leitmotif.stop");
    if (messages().some(({ type }) => type === "needsGesture")) {
      await eventually(() => api.playerVisible, "The sound prompt did not reopen the view");
    } else {
      await eventually(() => api.range && messages().some(({ type }) => type === "tick"));
      assert.equal(api.playerVisible, false);
    }
    await vscode.commands.executeCommand(api.statusCommand);
    assert.equal(api.range, undefined);
    assert.equal(api.statusCommand, "leitmotif.play");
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
    assert.deepEqual(sent.find(({ type }) => type === "stop"), { type: "stop", id: request.id });
    assert.equal(api.range, undefined);
    receive({ type: "tick", id: request.id, tok: 0 });
    assert.equal(api.range, undefined);

    await vscode.commands.executeCommand("leitmotif.play");
    const next = sent.at(-1);
    receive({ type: "tick", id: next.id, tok: 0 });
    assert.ok(api.range);
    assert.equal(await editor.edit((edit) => edit.insert(new vscode.Position(1, 4), "other")), true);
    await eventually(() => sent.some(({ type, id }) => type === "stop" && id === next.id));
    assert.equal(api.range, undefined);

    editor.selection = new vscode.Selection(1, 4, 1, 9);
    await vscode.commands.executeCommand("leitmotif.play");
    receive({ type: "tick", id: sent.at(-1).id, tok: 0 });
    assert.ok(api.range);
    close();
    assert.equal(api.range, undefined);
  });

  test("stops only when the last tab of the playing file closes", async () => {
    let receive;
    const sent = [];
    api.usePanel((_extensionUri, onMessage, onClose) => {
      receive = onMessage;
      return { reveal() {}, dispose: onClose, send: (message) => sent.push(message) };
    });
    const source = await vscode.workspace.openTextDocument(vscode.Uri.joinPath(extensionUri, "src", "playback.js"));
    const other = await vscode.workspace.openTextDocument(vscode.Uri.joinPath(extensionUri, "README.md"));
    try {
      await vscode.window.showTextDocument(source, { viewColumn: vscode.ViewColumn.One, preview: false });
      await vscode.commands.executeCommand("leitmotif.play");
      receive({ type: "ready" });
      const [request] = sent;
      assert.equal(request.type, "play");

      await vscode.window.showTextDocument(other, { viewColumn: vscode.ViewColumn.One, preview: false });
      const [otherTab] = tabsFor(other);
      assert.ok(otherTab);
      assert.equal(await vscode.window.tabGroups.close(otherTab), true);
      assert.deepEqual(sent, [request]);

      await vscode.window.showTextDocument(source, { viewColumn: vscode.ViewColumn.Beside, preview: false });
      const [firstTab, secondTab] = tabsFor(source);
      assert.ok(firstTab && secondTab);
      assert.equal(await vscode.window.tabGroups.close(secondTab), true);
      await eventually(() => tabsFor(source).length === 1);
      assert.deepEqual(sent, [request]);

      assert.equal(await vscode.window.tabGroups.close(firstTab), true);
      await eventually(() => sent.some(({ type }) => type === "stop"));
      assert.deepEqual(sent.filter(({ type }) => type !== "idle"), [request, { type: "stop", id: request.id }]);
      assert.ok(sent.some(({ type, file }) => type === "idle" && file?.label !== "playback.js"));
      assert.equal(api.range, undefined);

      await vscode.window.showTextDocument(other, { preview: false });
      await eventually(() => sent.at(-1)?.type === "idle" && sent.at(-1).file?.label === "README.md");
      assert.equal(sent.filter(({ type }) => type === "play").length, 1);
    } finally {
      await vscode.window.tabGroups.close([...tabsFor(source), ...tabsFor(other)]);
    }
  });

  test("panel Play uses the visible selection when the panel takes focus", async () => {
    let receive, view;
    const sent = [];
    api.usePanel((_extensionUri, onMessage, onClose) => {
      receive = onMessage;
      view = vscode.window.createWebviewPanel("leitmotif.test", "Test Player", {
        viewColumn: vscode.ViewColumn.Beside,
        preserveFocus: true,
      });
      view.onDidDispose(onClose);
      return {
        visible: true,
        reveal: () => view.reveal(view.viewColumn, true),
        dispose: () => view.dispose(),
        send: (message) => sent.push(message),
      };
    });

    const source = await vscode.workspace.openTextDocument(vscode.Uri.joinPath(extensionUri, "README.md"));
    try {
      const editor = await vscode.window.showTextDocument(source, { viewColumn: vscode.ViewColumn.One, preview: false });
      const offset = source.getText().indexOf("Leitmotif");
      assert.ok(offset >= 0);
      editor.selection = new vscode.Selection(source.positionAt(offset), source.positionAt(offset + "Leitmotif".length));

      await vscode.commands.executeCommand("leitmotif.showPanel");
      receive({ type: "ready" });
      view.reveal(view.viewColumn, false);
      await eventually(() => view.active, "The player panel did not take focus");
      assert.equal(sent.at(-1).file?.label, "README.md");

      receive({ type: "play" });
      const started = sent.at(-1);
      assert.equal(started.type, "play");
      assert.equal(started.text, "Leitmotif");
      receive({ type: "stopped", id: started.id });
      assert.equal(sent.at(-1).file?.label, "README.md");

      const [tab] = tabsFor(source);
      assert.ok(tab);
      assert.equal(await vscode.window.tabGroups.close(tab, true), true);
      await eventually(() => sent.at(-1)?.type === "idle" && sent.at(-1).file === null, "The player still showed a file after its tab closed");
      receive({ type: "play" });
      assert.equal(sent.filter(({ type }) => type === "play").length, 1);
    } finally {
      await vscode.window.tabGroups.close(tabsFor(source));
    }
  });
});
