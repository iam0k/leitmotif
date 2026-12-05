import assert from "node:assert/strict";
import { test } from "node:test";
import { createPlaybackChannel, firstPart, preparePlayback } from "../src/playback.js";

test("maps a partial CRLF selection to its original UTF-16 editor ranges", () => {
  const result = preparePlayback("  return `🙂\r\n\t done`;\r\n\t more()", { line: 4, column: 6 }, true);
  assert.equal(result.text, "  return `🙂\ndone`;\nmore()");
  assert.deepEqual(result.tokens.filter(({ voice }) => voice === "str"), [{
    start: { line: 4, column: 15 }, end: { line: 5, column: 7 }, voice: "str",
  }]);
  assert.deepEqual(result.tokens.find(({ voice }) => voice === "call").start, { line: 6, column: 2 });
});

test("the source limit favors line boundaries and preserves surrogate pairs", () => {
  const limit = globalThis.LeitmotifCore.MAX_CODE_LENGTH;
  assert.equal(firstPart("first\r\n" + "x".repeat(limit)), "first");
  assert.equal(firstPart("x".repeat(limit - 1) + "🙂"), "x".repeat(limit - 1));
  assert.equal(preparePlayback("x".repeat(limit + 1), { line: 0, column: 0 }, false), null);
  assert.equal(preparePlayback("  \n,,", { line: 0, column: 0 }, false), null);
});

test("built-in examples preserve score events through editor preparation", () => {
  const { build, beautify, SAMPLES } = globalThis.LeitmotifCore;
  for (const sample of Object.values(SAMPLES)) {
    const source = beautify(sample);
    const prepared = preparePlayback(source, { line: 0, column: 0 }, false);
    assert.deepEqual(build(prepared.text), build(source));
  }
});

test("queues the latest play until ready and stops only the current request", () => {
  const sent = [];
  const channel = createPlaybackChannel((message) => sent.push(message));
  const play = { type: "play", text: "count", style: "ambient", label: "Counter.cs" };
  channel.play({ ...play, id: 1 });
  channel.play({ ...play, id: 2 });
  assert.deepEqual(sent, []);
  channel.ready();
  channel.ready();
  channel.finish(1);
  channel.stop();
  channel.stop();
  assert.deepEqual(sent, [{ ...play, id: 2 }, { type: "stop", id: 2 }]);

  const unopened = createPlaybackChannel((message) => assert.fail(`Sent ${message.type} after Stop`));
  unopened.play({ ...play, id: 3 });
  unopened.stop();
  unopened.ready();
});

test("sends idle file details only when the webview is ready and playback is idle", () => {
  const sent = [];
  const channel = createPlaybackChannel((message) => sent.push(message));
  const file = { label: "Counter.cs", style: "ambient" };
  const play = { ...file, type: "play", text: "count", id: 1 };
  channel.showIdle(file);
  channel.play(play);
  channel.ready();
  channel.showIdle(file);
  channel.finish(9);
  channel.showIdle(file);
  assert.deepEqual(sent, [play]);

  channel.stop();
  channel.showIdle(file);
  assert.deepEqual(sent, [play, { type: "stop", id: 1 }, { type: "idle", file }]);
});

test("a recreated view waits for ready before it receives the next playback", () => {
  const sent = [];
  const channel = createPlaybackChannel((message) => sent.push(message));
  const play = { type: "play", id: 1, text: "count", style: "ambient", label: "Counter.cs" };
  channel.ready();
  channel.play(play);
  channel.reset();
  assert.equal(channel.isReady, false);
  channel.play({ ...play, id: 2 });
  assert.equal(sent.length, 1);
  channel.ready();
  assert.deepEqual(sent, [play, { ...play, id: 2 }]);
});
