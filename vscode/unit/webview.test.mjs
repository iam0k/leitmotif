import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { setImmediate } from "node:timers/promises";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const source = readFileSync(new URL("../webview/main.js", import.meta.url), "utf8");
const playerScript = source.replace(/^import "\.\.\/\.\.\/scripts\/core\.js";$/m, "");

function makePlayer(initialState = "running") {
  const messages = [], begins = [], scripts = [], nodes = new Map(), timers = new Map();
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
  for (const id of ["enable", "stop", "track", "style", "status", "elapsed"]) {
    nodes.set(id, { addEventListener(_event, listener) { this.click = listener; } });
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
        let delivered = false;
        return {
          done: () => delivered,
          scoreEnd: () => start + 1,
          fill(until) {
            if (until < start || delivered) return [];
            delivered = true;
            return [{ t: start, tok: 0 }];
          },
        };
      },
      decodePianoBank: () => new Promise((resolve) => { decode = resolve; }),
    },
  });
  return {
    messages, scripts, begins, nodes,
    get faded() { return faded; },
    send: (data) => receive({ data }),
    play: (id, style = "ambient", text = "count") => receive({ data: { type: "play", id, text, style, label: "Counter.cs" } }),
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
  player.nodes.get("stop").click();
  assert.deepEqual(player.messages.at(-1), { type: "stopped", id: 3 });
  assert.equal(player.faded, 1);
});
