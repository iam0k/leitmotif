// Pitch, stereo position, scales, swing, and chord choice.
import { test } from "node:test";
import assert from "node:assert/strict";
import { core, exampleScore, renderScore } from "./helpers/core.mjs";

const pitchClass = (midi) => ((midi % 12) + 12) % 12;
const scalePitchClasses = ({ root, scale }) => new Set(scale.map((step) => pitchClass(root + step)));

function leadNotes(source, style = "ambient") {
  return renderScore(core.build(source), style).events
    .filter(({ event }) => event.kind === "lead")
    .map(({ event, notes }) => [event.depth, notes[0].midi]);
}

// The three chord tones of every bar, from the accompaniment at each bar start.
function chords(source, style = "ambient") {
  return renderScore(core.build(source), style).harmony
    .filter(({ tick }) => tick % 16 === 0)
    .map(({ notes }) => (style === "piano" ? notes.slice(1, 4) : notes.slice(0, 3)).map((n) => n.midi));
}

test("hash is 32-bit FNV-1a", () => {
  // Published FNV-1a test vectors.
  assert.equal(core.hash(""), 0x811c9dc5);
  assert.equal(core.hash("a"), 0xe40c292c);
  assert.equal(core.hash("foobar"), 0xbf9cf968);
});

test("names spread across the stereo field, never past ±0.65", () => {
  const pans = Array.from({ length: 2000 }, (_, i) => core.panOf(core.hash(`name${i}`)));
  assert.ok(pans.every((pan) => Math.abs(pan) <= 0.65));
  assert.ok(Math.min(...pans) < -0.6 && Math.max(...pans) > 0.6);
});

test("pitch helpers", () => {
  assert.equal(core.mtof(69), 440);
  assert.equal(core.mtof(57), 220);
  assert.equal(core.inRange(30, 36, 47), 42);
  assert.equal(core.inRange(60, 36, 47), 36);
  assert.equal(core.inRange(40, 36, 47), 40);
});

test("a name plays the same note wherever it appears at the same depth", () => {
  const notes = leadNotes("count x y count\nz w count");
  const counts = notes.filter((_, i) => [0, 3, 6].includes(i));
  assert.equal(new Set(counts.map(([, midi]) => midi)).size, 1);
});

test("the same name at another depth plays another note", () => {
  const [outside, inside] = leadNotes("count { count }");
  assert.equal(outside[0], 0);
  assert.equal(inside[0], 1);
  assert.notEqual(outside[1], inside[1]);
});

test("Ambient plays A major pentatonic and Piano plays C major", () => {
  for (const [style, expected] of [["ambient", [9, 11, 1, 4, 6]], ["piano", [0, 2, 4, 5, 7, 9, 11]]]) {
    assert.deepEqual([...scalePitchClasses(core.STYLES[style])].sort(), expected.sort(), style);
    for (const key of ["cs", "js", "twinkle"]) {
      const { events, harmony } = renderScore(exampleScore(key), style);
      const pitches = [...events, ...harmony].flatMap(({ notes }) => notes).map((n) => n.midi).filter(Number.isFinite);
      const outside = pitches.filter((midi) => !scalePitchClasses(core.STYLES[style]).has(pitchClass(midi)));
      assert.deepEqual(outside, [], `${key} in ${style}`);
    }
  }
});

test("the F minor header switches Ambient to F minor", () => {
  const fMinor = scalePitchClasses(core.F_MINOR);
  const { events, harmony } = renderScore(exampleScore("cs", "# Leitmotif: F minor\n"), "ambient");
  const pitches = [...events, ...harmony].flatMap(({ notes }) => notes).map((n) => n.midi).filter(Number.isFinite);
  assert.ok(pitches.length > 20);
  assert.deepEqual(pitches.filter((midi) => !fMinor.has(pitchClass(midi))), []);
  // Piano ignores the header and stays in C major.
  const piano = renderScore(exampleScore("cs", "# Leitmotif: F minor\n"), "piano");
  const cMajor = scalePitchClasses(core.STYLES.piano);
  assert.ok(piano.events.flatMap(({ notes }) => notes).every((n) => !Number.isFinite(n.midi) || cMajor.has(pitchClass(n.midi))));
});

test("Piano swings offbeats a little later, Ambient stays straight", () => {
  const { ambient, piano } = core.STYLES;
  assert.deepEqual([0, 0.5, 1, 1.5, 2].map((step) => core.swingStep(step, ambient)), [0, 0.5, 1, 1.5, 2]);
  assert.deepEqual([0, 1, 2, 3].map((step) => core.swingStep(step, piano)), [0, 1.08, 2, 3.08]);
  assert.equal(core.swingStep(0.5, piano), 0.54);
});

test("a snippet with no melody starts on the tonic chord", () => {
  // Types play chords but carry no melody, so harmony has nothing to follow.
  const [first] = chords("Alpha Beta Gamma Delta");
  const root = core.STYLES.ambient.root;
  assert.deepEqual(first.map(pitchClass), [0, 2, 4].map((degree) => pitchClass(root + core.STYLES.ambient.scale[degree])));
});

test("a bar's chord contains a note its melody keeps repeating", () => {
  const source = "count ".repeat(8).trim();
  const [melody] = leadNotes(source).map(([, midi]) => midi);
  const [chord] = chords(source);
  assert.ok(chord.map(pitchClass).includes(pitchClass(melody)));
});

test("bars without melody keep the chord, then move on once it is stuck", () => {
  // Bar 0 has a melody. Bars 1-3 hold only types, which carry no melody.
  const types = Array.from({ length: 24 }, (_, i) => `T${i}`).join(" ");
  const [bar0, bar1, bar2, bar3] = chords(`a b c d e f g h ${types}`);
  assert.deepEqual(bar1, bar0, "an empty bar keeps the previous chord");
  assert.notDeepEqual(bar2, bar1, "after two bars on one chord, an empty bar moves on");
  assert.deepEqual(bar3, bar2, "the new chord is not stuck yet, so it stays");
});

test("every Piano chord has a perfect fifth", () => {
  for (const key of ["cs", "js", "twinkle"]) {
    for (const [root, , fifth] of chords(core.beautify(core.SAMPLES[key]), "piano")) {
      assert.equal(pitchClass(fifth - root), 7, `${key}: ${root} and ${fifth}`);
    }
  }
});
