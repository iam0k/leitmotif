import { test } from "node:test";
import assert from "node:assert/strict";
import { core, exampleScore, pianoBank, renderScore, seedRandom } from "./helpers/core.mjs";
import { createRecordingContext } from "./helpers/audio-stub.mjs";

const { build, createAudioEngine, createScheduler, SAMPLES, STYLES, swingStep } = core;

test("live scheduling matches the fixed-tempo offline notes and timing", () => {
  const examples = Object.keys(SAMPLES).map((key) => exampleScore(key));
  examples.push(exampleScore("cs", "# Leitmotif: F minor\n"));
  for (const score of examples) {
    for (const [name, style] of Object.entries(STYLES)) {
      const offline = renderScore(score, name);
      seedRandom();
      const context = createRecordingContext();
      const engine = createAudioEngine(context, false);
      const start = 0.12;
      engine.begin(score, offline.sd, style, name === "piano" ? pianoBank() : null);
      const scheduler = createScheduler(engine, score, style, start);
      const cues = scheduler.fill(Infinity, offline.sd);

      function compare(actual, expected) {
        assert.equal(actual.length, expected.length);
        actual.forEach(({ t, ...cue }, i) => {
          const { t: time, ...reference } = expected[i];
          assert.ok(Math.abs(t - time) < 1e-9, `cue ${i}: ${t} differs from ${time}`);
          assert.deepEqual(cue, reference);
        });
      }

      compare(cues.filter(({ tok }) => tok !== null), offline.events.map(({ event, notes }) => ({
        t: start + swingStep(event.pos, style) * offline.sd,
        tok: event.tok,
        notes,
        motif: ["lead", "call", "type"].includes(event.kind) ? score.toks[event.tok].text : null,
      })));
      compare(cues.filter(({ tok, notes }) => tok === null && notes.length), offline.harmony.map(({ tick, notes }) => ({
        t: start + swingStep(tick / 2, style) * offline.sd,
        tok: null,
        notes,
        motif: null,
      })));
      assert.equal(cues.filter(({ notes }) => !notes.length).length, score.ev.filter(({ kind }) => kind === "rest").length);
      assert.ok(cues.every(({ t }, i) => i === 0 || cues[i - 1].t <= t));
      assert.ok(scheduler.done());
      assert.deepEqual(context.problems, []);
    }
  }
});

test("lookahead windows keep their boundaries when the tempo changes", () => {
  const calls = [];
  const engine = {
    playEvent(event, time, step) {
      calls.push([event.kind, time, step]);
      return [{ voice: event.kind }];
    },
    playHarmony(tick, time, step) {
      calls.push([tick, time, step]);
      return [{ voice: "pad" }];
    },
  };
  const scheduler = createScheduler(engine, build("a = b\nc"), STYLES.ambient, 10);
  assert.equal(scheduler.scoreEnd(), null);
  assert.equal(scheduler.done(), false);

  assert.deepEqual(scheduler.fill(10.5, 0.5).map(({ t, motif }) => [t, motif]), [
    [10, "a"], [10, null], [10.25, null],
  ]);
  assert.equal(scheduler.scoreEnd(), null);
  const cues = scheduler.fill(11, 0.25);
  assert.deepEqual(cues.map(({ t, notes }) => [t, notes[0]?.voice]), [
    [10.5, "perc"], [10.5, "lead"], [10.5, "pad"], [10.625, "pad"],
    [10.75, undefined], [10.75, "pad"], [10.875, "lead"], [10.875, "pad"],
  ]);
  assert.deepEqual(cues[4], { t: 10.75, tok: null, notes: [], motif: null });
  assert.equal(scheduler.scoreEnd(), 11.125);
  assert.equal(scheduler.done(), false);
  assert.deepEqual(scheduler.fill(12, 0.25), [{ t: 11, tok: null, notes: [{ voice: "pad" }], motif: null }]);
  assert.ok(scheduler.done());
  assert.deepEqual(scheduler.fill(Infinity, 0.25), []);
  assert.deepEqual(calls, [
    ["lead", 10, 0.5], [0, 10, 0.5], [1, 10.25, 0.5],
    ["perc", 10.5, 0.25], ["lead", 10.5, 0.25], ["lead", 10.875, 0.25],
    [2, 10.5, 0.25], [3, 10.625, 0.25], [4, 10.75, 0.25], [5, 10.875, 0.25], [6, 11, 0.25],
  ]);
});
