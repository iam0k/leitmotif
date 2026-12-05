import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { setImmediate } from "node:timers/promises";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const source = readFileSync(new URL("../webview/main.js", import.meta.url), "utf8");
const playerScript = source.replace(/^import "\.\.\/\.\.\/scripts\/core\.js";$/m, "");

function makePlayer(initialState = "running", noteOffset = 0) {
  const messages = [], begins = [], scripts = [], nodes = new Map(), timers = new Map();
  const lookaheads = [];
  const timeouts = new Map();
  let sequence = 0;
  let resolveResume;
  let faded = 0;
  let receive;
  let decode;
  const clock = {
    state: initialState, currentTime: 0, baseLatency: 0, outputLatency: 0,
    getOutputTimestamp: () => ({}),
    resume: () => new Promise((resolve) => { resolveResume = resolve; }),
    suspend: async () => { clock.state = "suspended"; },
  };
  for (const id of ["enable", "transport", "track", "style", "status", "elapsed"]) {
    nodes.set(id, { hidden: true, textContent: id === "transport" ? "Play" : "", addEventListener(_event, listener) { this.click = listener; } });
  }
  const window = {
    addEventListener(_type, handler) { receive = handler; },
    setTimeout(callback, ms) { const id = ++sequence; timeouts.set(id, { ms, callback }); return id; },
    clearTimeout(id) { timeouts.delete(id); },
    setInterval(callback) { const id = ++sequence; timers.set(id, callback); return id; },
    clearInterval(id) { timers.delete(id); },
  };
  runInNewContext(playerScript, {
    window,
    document: {
      currentScript: { nonce: "test-nonce", dataset: { piano: "local-samples.js" } },
      getElementById: (id) => nodes.get(id),
      createElement: () => ({ remove() {} }),
      head: { append: (script) => scripts.push(script) },
      addEventListener() {},
    },
    acquireVsCodeApi: () => ({ postMessage: (message) => messages.push({ ...message }) }),
    AudioContext: function AudioContext() { return clock; },
    OfflineAudioContext: function OfflineAudioContext() {},
    LeitmotifCore: {
      STYLES: { ambient: { bpm: 96 }, piano: { bpm: 88 } },
      build: (text) => ({ text, notes: 1, steps: 4 }),
      swingStep: (step) => step,
      createAudioEngine: () => ({ begin: (score) => begins.push(score.text), fadeOut: () => { faded++; } }),
      createScheduler(_engine, _score, _style, start) {
        const cueTime = start + noteOffset;
        let delivered = false;
        return {
          done: () => delivered,
          scoreEnd: () => start + 1,
          fill(until) {
            lookaheads.push(until - clock.currentTime);
            if (until < cueTime || delivered) return [];
            delivered = true;
            return [{ t: cueTime, tok: 0 }];
          },
        };
      },
      decodePianoBank: () => new Promise((resolve) => { decode = resolve; }),
    },
  });
  return {
    messages, scripts, begins, nodes, lookaheads,
    get faded() { return faded; },
    send: (data) => receive({ data }),
    play: (id, style = "ambient", text = "count", label = "Counter.cs") => receive({ data: { type: "play", id, text, style, label } }),
    advance(time) { clock.currentTime = time; for (const tick of timers.values()) tick(); },
    waitForGesture() {
      for (const [id, timeout] of timeouts) {
        if (timeout.ms === 150) { timeouts.delete(id); timeout.callback(); }
      }
    },
    enableSound() { clock.state = "running"; nodes.get("enable").click(); resolveResume(); },
    async loadBank() { window.LEITMOTIF_PIANO = [[60, ""]]; scripts[0].onload(); await setImmediate(); },
    decodeBank: () => decode([]),
  };
}

test("the webview waits for a gesture and reports token cues after sound starts", async () => {
  const player = makePlayer("suspended");
  player.play(1);
  player.waitForGesture();
  assert.deepEqual(player.messages, [{ type: "ready" }, { type: "needsGesture", id: 1 }]);
  assert.deepEqual(player.begins, []);
  player.enableSound();
  await setImmediate();
  assert.deepEqual(player.begins, ["count"]);
  assert.equal(player.scripts.length, 0);
  player.advance(0.5);
  assert.deepEqual(player.messages.at(-1), { type: "tick", id: 1, tok: 0 });
  player.advance(8);
  assert.deepEqual(player.messages.at(-1), { type: "ended", id: 1 });
  assert.equal(player.faded, 1);
  assert.equal(player.nodes.get("track").hidden, true);
  assert.equal(player.nodes.get("elapsed").hidden, true);
});

test("collapsing the view expands the lookahead and keeps sending token cues", () => {
  const player = makePlayer("running", 0.2);
  player.play(1);
  assert.equal(player.lookaheads.at(-1), 0.15);
  player.send({ type: "visibility", visible: false });
  assert.equal(player.lookaheads.at(-1), 2);
  player.advance(0.5);
  assert.deepEqual(player.messages.at(-1), { type: "tick", id: 1, tok: 0 });
  assert.equal(player.faded, 0);
});

test("the idle panel follows the editor and a new Play replaces the active file", () => {
  const player = makePlayer();
  const track = player.nodes.get("track"), style = player.nodes.get("style"), elapsed = player.nodes.get("elapsed");
  const firstIdle = { type: "idle", file: { label: "First.cs", style: "piano" } };
  const secondIdle = { type: "idle", file: { label: "Second.js", style: "ambient" } };
  player.send(firstIdle);
  assert.equal(track.textContent, "First.cs");
  assert.equal(style.textContent, "Piano");
  assert.deepEqual(player.begins, []);

  player.play(1, "ambient", "first", "First.cs");
  player.send(secondIdle);
  assert.equal(track.textContent, "First.cs");
  player.play(2, "ambient", "second", "Second.js");
  player.send({ type: "stop", id: 1 });
  player.advance(0.5);
  assert.equal(track.textContent, "Second.js");
  assert.deepEqual(player.begins, ["first", "second"]);
  assert.equal(player.faded, 1);
  assert.deepEqual(player.messages.filter(({ type }) => type === "tick"), [{ type: "tick", id: 2, tok: 0 }]);

  player.send({ type: "stop", id: 2 });
  assert.equal(track.hidden, true);
  assert.equal(track.textContent, "");
  assert.equal(style.hidden, true);
  assert.equal(elapsed.hidden, true);
  assert.equal(elapsed.textContent, "");
  player.send(secondIdle);
  assert.equal(track.textContent, "Second.js");
  assert.equal(elapsed.hidden, true);
  assert.equal(player.nodes.get("transport").textContent, "Play");
  player.send({ type: "idle", file: null });
  assert.equal(track.hidden, true);
});

test("Stop and Play replacement invalidate requests waiting for Piano decoding", async () => {
  const player = makePlayer();
  player.play(1, "piano", "first");
  assert.equal(player.scripts[0].nonce, "test-nonce");
  assert.equal(player.scripts[0].src, "local-samples.js");
  await player.loadBank();
  player.send({ type: "stop", id: 1 });
  player.play(2, "piano", "second");
  player.play(3, "ambient", "third");
  player.decodeBank();
  await setImmediate();
  assert.deepEqual(player.begins, ["third"]);
  assert.deepEqual(player.messages.filter(({ type }) => type === "started").map(({ id }) => id), [3]);
  player.nodes.get("transport").click();
  assert.deepEqual(player.messages.at(-1), { type: "stopped", id: 3 });
  assert.equal(player.faded, 1);
});

test("the panel transport offers Play, switches to Stop, and hides without a file", () => {
  const player = makePlayer();
  const button = player.nodes.get("transport");
  const ready = { type: "idle", file: { label: "Counter.cs", style: "ambient" } };

  assert.equal(button.hidden, true);
  player.send(ready);
  assert.equal(button.hidden, false);
  assert.equal(button.textContent, "Play");
  button.click();
  assert.deepEqual(player.messages.at(-1), { type: "play" });

  player.play(1);
  assert.equal(button.hidden, false);
  assert.equal(button.textContent, "Stop");
  button.click();
  assert.deepEqual(player.messages.at(-1), { type: "stopped", id: 1 });
  player.send(ready);
  assert.equal(button.textContent, "Play");
  assert.equal(button.hidden, false);

  player.send({ type: "idle", file: null });
  assert.equal(button.hidden, true);
  button.click();
  assert.deepEqual(player.messages.at(-1), { type: "stopped", id: 1 });
});
