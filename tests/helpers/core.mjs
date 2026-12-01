// Loads scripts/core.js into this Node process and exposes window.LeitmotifCore.
// core.js is a classic browser script, so it runs as-is with vm, not as a module.
import fs from "node:fs";
import vm from "node:vm";
import { createRecordingContext } from "./audio-stub.mjs";

const ROOT = new URL("../../", import.meta.url);

export function readRepoFile(path) {
  return fs.readFileSync(new URL(path, ROOT), "utf8");
}

// Run in this realm, not a separate vm context, so arrays and objects from
// core.js compare with assert.deepStrictEqual like any other value.
vm.runInThisContext(readRepoFile("scripts/core.js"), { filename: "scripts/core.js" });
export const core = globalThis.LeitmotifCore;

// The engine uses Math.random for percussion noise offsets and the reverb
// impulse response. A fixed seed makes every recorded run repeatable.
export function seedRandom(seed = 1) {
  let state = seed >>> 0;
  Math.random = function mulberry32() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The MIDI notes of the bundled Piano samples, read without decoding the MP3s.
// The engine only needs each entry's MIDI note and a buffer to play.
export function pianoBank() {
  const source = readRepoFile("scripts/piano-samples.js");
  return [...source.matchAll(/^\s*\[(\d+),/gm)].map((match) => ({
    midi: Number(match[1]),
    buffer: { stubBuffer: `piano-${match[1]}` },
  }));
}

// Mirrors the app: examples load through beautify(), and the tempo follows the
// style unless the snippet is the written Jingle Bells arrangement.
export function exampleScore(key, prefix = "") {
  return core.build(prefix + core.beautify(core.SAMPLES[key]));
}

export function stepSeconds(score, style) {
  const bpm = score.arrangement === "jingle" ? core.JINGLE_BPM : style.bpm;
  return 60 / bpm / 2;
}

// Plays a whole score the way renderScore() does for WAV export and returns
// the notes each call produced, plus the stub's call log.
export function renderScore(score, styleName, { seed = 1 } = {}) {
  seedRandom(seed);
  const style = core.STYLES[styleName];
  const sd = stepSeconds(score, style);
  const context = createRecordingContext();
  const engine = core.createAudioEngine(context, false);
  engine.begin(score, sd, style, styleName === "piano" ? pianoBank() : null);
  const events = [];
  for (const event of score.ev) {
    if (event.kind === "rest") continue;
    const time = core.swingStep(event.pos, style) * sd;
    events.push({ event, notes: engine.playEvent(event, time, sd) });
  }
  const harmony = [];
  for (let tick = 0; tick / 2 < score.steps; tick++) {
    const notes = engine.playHarmony(tick, core.swingStep(tick / 2, style) * sd, sd);
    if (notes.length) harmony.push({ tick, notes });
  }
  return { events, harmony, sd, context };
}
