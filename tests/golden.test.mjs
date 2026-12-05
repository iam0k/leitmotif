// Golden-master tests: every built-in example, in every style, must keep
// producing the same notes, chords, and Web Audio calls. Refactors must pass
// unchanged. When a change to the music is intended, regenerate with
//   UPDATE_GOLDEN=1 node --test
// and review the diff in tests/golden/ like any other code change.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { core, exampleScore, renderScore } from "./helpers/core.mjs";
import { createRecordingContext } from "./helpers/audio-stub.mjs";

const GOLDEN_DIR = new URL("./golden/", import.meta.url);
const UPDATE = process.env.UPDATE_GOLDEN === "1";

const CASES = [
  ...Object.keys(core.SAMPLES).flatMap((key) => ["ambient", "piano"].map((style) => ({ key, style }))),
  // The header changes the Ambient scale, so it gets a snapshot of its own.
  { key: "cs", style: "ambient", prefix: "# Leitmotif: F minor\n", name: "cs-f-minor-ambient" },
];

function short(text) {
  const flat = text.replace(/\n/g, "\\n");
  return flat.length > 40 ? flat.slice(0, 39) + "…" : flat;
}

function describeNotes(notes) {
  return notes.map((note) => `${note.voice}:${note.midi ?? note.lane}`).join(" ");
}

function snapshot({ key, style, prefix = "" }) {
  const score = exampleScore(key, prefix);
  const result = renderScore(score, style);
  assert.deepEqual(result.context.problems, [], "the engine made a call a real AudioContext would reject");
  return {
    example: key,
    style,
    bpm: Math.round(60 / result.sd / 2),
    summary: {
      steps: score.steps,
      notes: score.notes,
      names: score.names,
      maxDepth: score.maxDepth,
      truncated: score.truncated,
      arrangement: score.arrangement ?? null,
    },
    // Hash of every node, connection, and parameter change. If only this
    // differs, the notes are the same but the sound itself changed.
    audioFingerprint: result.context.fingerprint(),
    events: result.events.map(({ event, notes }) =>
      `${event.pos} ${event.kind} ${JSON.stringify(short(score.toks[event.tok].text))} -> ${describeNotes(notes)}`),
    harmony: result.harmony.map(({ tick, notes }) => `${tick} -> ${describeNotes(notes)}`),
  };
}

for (const testCase of CASES) {
  const name = testCase.name ?? `${testCase.key}-${testCase.style}`;
  test(`golden: ${name}`, () => {
    const file = new URL(`${name}.json`, GOLDEN_DIR);
    const actual = snapshot(testCase);
    if (UPDATE) {
      fs.mkdirSync(GOLDEN_DIR, { recursive: true });
      fs.writeFileSync(file, JSON.stringify(actual, null, 2) + "\n");
      return;
    }
    assert.ok(fs.existsSync(file), `missing ${name}.json; run UPDATE_GOLDEN=1 node --test to create it`);
    const expected = JSON.parse(fs.readFileSync(file, "utf8"));
    const { audioFingerprint, ...music } = actual;
    const { audioFingerprint: expectedFingerprint, ...expectedMusic } = expected;
    assert.deepEqual(music, expectedMusic, "the notes, chords, or timing changed");
    assert.equal(audioFingerprint, expectedFingerprint, "the notes match, but the Web Audio calls changed");
  });
}

test("the fingerprint notices a small change to the sound", () => {
  const before = renderScore(exampleScore("cs"), "ambient").context.fingerprint();
  const original = core.STYLES.ambient.lead;
  core.STYLES.ambient.lead = original * 1.01;
  try {
    const after = renderScore(exampleScore("cs"), "ambient").context.fingerprint();
    assert.notEqual(after, before);
  } finally {
    core.STYLES.ambient.lead = original;
  }
});

test("the fingerprint distinguishes connection targets with the same parameter value", () => {
  function fingerprint(target) {
    const context = createRecordingContext();
    const source = context.createOscillator();
    const targets = [context.createGain(), context.createGain()];
    source.connect(targets[target].gain);
    return context.fingerprint();
  }

  assert.notEqual(fingerprint(0), fingerprint(1));
});

test("rendering one score does not change the next one", () => {
  // The engine caches chords per bar. A stale cache would leak one snippet's
  // harmony into the next, which no single snapshot would catch.
  const first = renderScore(exampleScore("cs"), "ambient");
  renderScore(exampleScore("js"), "ambient");
  renderScore(exampleScore("twinkle"), "piano");
  const again = renderScore(exampleScore("cs"), "ambient");
  assert.equal(again.context.fingerprint(), first.context.fingerprint());
  assert.deepEqual(again.harmony, first.harmony);
});

test("one engine keeps scores apart across begin() calls", () => {
  // The live player reuses one engine for every Play, unlike WAV export.
  const run = (engine, key) => {
    const score = exampleScore(key);
    const style = core.STYLES.ambient;
    const sd = 60 / style.bpm / 2;
    engine.begin(score, sd, style, null);
    const chords = [];
    for (let tick = 0; tick / 2 < score.steps; tick += 16) chords.push(describeNotes(engine.playHarmony(tick, tick * sd / 2, sd)));
    return chords;
  };
  const expected = run(core.createAudioEngine(createRecordingContext(), false), "cs");
  const reused = core.createAudioEngine(createRecordingContext(), false);
  run(reused, "js");
  assert.deepEqual(run(reused, "cs"), expected);
});
