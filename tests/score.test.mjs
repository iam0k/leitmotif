// build(): how tokens become timed events, depth, limits, and written scores.
import { test } from "node:test";
import assert from "node:assert/strict";
import { core } from "./helpers/core.mjs";

// [kind, delta] for each event, so timing reads at a glance.
function timing(source) {
  return core.build(source).ev.map((e) => [e.kind, e.delta]);
}

function depths(source) {
  const score = core.build(source);
  return score.ev.filter((e) => e.tok !== null).map((e) => [score.toks[e.tok].text, e.depth]);
}

test("each token class advances the beat by its own amount", () => {
  assert.deepEqual(timing("total"), [["lead", 1]]);
  assert.deepEqual(timing("go()"), [["call", 1], ["hat", 0.5], ["hat", 0.5]]);
  assert.deepEqual(timing("Point"), [["type", 1]]);
  assert.deepEqual(timing("public"), [["bass", 1]]);
  assert.deepEqual(timing("return"), [["kick", 1]]);
  assert.deepEqual(timing('"text"'), [["arp", 1]]);
  assert.deepEqual(timing("42"), [["marimba", 0.5]]);
  assert.deepEqual(timing("// note"), [["bell", 2]]);
  assert.deepEqual(timing(";"), [["hat", 0.5]]);
  assert.deepEqual(timing("a+b"), [["lead", 1], ["perc", 0], ["lead", 1]]);
  assert.deepEqual(timing(", × 😀"), []);
});

test("a line break rests half a beat, a blank line a whole beat", () => {
  assert.deepEqual(timing("a\nb"), [["lead", 1], ["rest", 0.5], ["lead", 1]]);
  assert.deepEqual(timing("a\n\nb"), [["lead", 1], ["rest", 0.5], ["rest", 1], ["lead", 1]]);
  assert.deepEqual(timing("a\n   \nb"), [["lead", 1], ["rest", 0.5], ["rest", 1], ["lead", 1]]);
});

test("positions add up the deltas before each event", () => {
  const score = core.build("a = 1;\nb");
  assert.deepEqual(score.ev.map((e) => e.pos), [0, 1, 1, 1.5, 2, 2.5]);
  assert.equal(score.steps, 3.5);
});

test("operator percussion depends on the operator", () => {
  const percussion = (source) => core.build(source).ev.filter((e) => e.kind === "perc").map((e) => e.perc);
  assert.deepEqual(percussion("a = b == c <= d"), ["rim", "rim", "rim"]);
  assert.deepEqual(percussion("a + b - c * d / e % f"), ["shaker", "shaker", "shaker", "shaker", "shaker"]);
  assert.deepEqual(percussion("a.b?.c"), ["tick", "tick"]);
  assert.deepEqual(percussion("a < b && c"), ["rim2", "rim2"]);
});

test("only four operators sound on one step", () => {
  const score = core.build("a = = = = = = b");
  assert.equal(score.ev.filter((e) => e.kind === "perc").length, core.MAX_STACKED_OPERATORS);
  // The count starts again on the next step.
  const next = core.build("a + + + + + b - - - - -");
  assert.equal(next.ev.filter((e) => e.kind === "perc").length, 2 * core.MAX_STACKED_OPERATORS);
});

test("braces set the depth", () => {
  assert.deepEqual(depths("a { b { c } d } e"), [
    ["a", 0], ["{", 0], ["b", 1], ["{", 1], ["c", 2], ["}", 2], ["d", 1], ["}", 1], ["e", 0],
  ]);
  // An unmatched closing brace never takes the depth below zero.
  assert.deepEqual(depths("} x"), [["}", 0], ["x", 0]]);
});

test("indentation sets the depth when it is deeper than the braces", () => {
  assert.deepEqual(depths("if a:\n    b\n        c\nd"), [["if", 0], ["a", 0], [":", 0], ["b", 1], ["c", 2], ["d", 0]]);
  assert.deepEqual(depths("x:\n  y\n    z"), [["x", 0], [":", 0], ["y", 1], ["z", 2]]);
  assert.deepEqual(depths("x:\n\ty"), [["x", 0], [":", 0], ["y", 1]]);
});

test("depth stops at six", () => {
  const score = core.build("{{{{{{{{ x }}}}}}}}");
  assert.equal(score.maxDepth, 6);
  assert.equal(score.ev.find((e) => e.kind === "lead").depth, 6);
});

test("the indentation unit is the smallest indent, between 2 and 8 spaces", () => {
  assert.equal(core.indentUnit("a\n    b\n        c"), 4);
  assert.equal(core.indentUnit("a\n  b\n    c"), 2);
  assert.equal(core.indentUnit("a\n b"), 2);
  assert.equal(core.indentUnit("a\n          b"), 8);
  assert.equal(core.indentUnit("a\n\tb"), 4);
  assert.equal(core.indentUnit("no indent"), 4);
});

test("melody notes are grouped by bar for the harmony", () => {
  const score = core.build("a b c d e f g h i j");
  assert.equal(core.BAR, 8);
  assert.deepEqual(score.bars.map((bar) => bar.length), [8, 2]);
  // Only variables and calls carry the melody.
  assert.equal(core.build("Type public 1 // c").bars.length, 0);
});

test("the score counts names, notes, and steps", () => {
  const score = core.build("count = count + 1;\nreset()");
  assert.equal(score.names, 2);
  assert.equal(score.notes, score.ev.filter((e) => e.kind !== "rest").length);
  assert.equal(score.truncated, false);
});

test("Windows and old Mac line endings play like Unix ones", () => {
  const unix = core.build("a\nb\n\nc");
  assert.deepEqual(core.build("a\r\nb\r\n\r\nc").ev, unix.ev);
  assert.deepEqual(core.build("a\rb\r\rc").ev, unix.ev);
});

test("the same source always builds the same score", () => {
  const source = core.SAMPLES.js;
  assert.deepEqual(core.build(source), core.build(source));
});

test("snippets over the length limit build nothing", () => {
  assert.equal(core.MAX_CODE_LENGTH, 64_000);
  assert.ok(core.build("x".repeat(core.MAX_CODE_LENGTH)));
  assert.equal(core.build("x".repeat(core.MAX_CODE_LENGTH + 1)), null);
});

test("long scores stop at the event limit and say so", () => {
  const score = core.build("a ".repeat(core.MAX_EVENTS + 10));
  assert.equal(score.ev.length, core.MAX_EVENTS);
  assert.equal(score.truncated, true);
});

/* ---------- the written Jingle Bells score ---------- */

const JINGLE = core.SAMPLES.jingle;
const ROWS = (rows) => `${core.JINGLE_HEADER}\nscore = (\n${rows.join("\n")}\n)\n`;

test("the Jingle Bells example plays its written score", () => {
  const score = core.build(JINGLE);
  assert.equal(score.arrangement, "jingle");
  const first = score.ev[0];
  assert.deepEqual([first.kind, first.bass, first.midi, first.delta], ["score-note", 48, 64, 2]);
  assert.equal(score.toks[first.tok].text, "64");
  assert.equal(score.toks[first.bassTok].text, "48");
});

test("a written score row holds bass, melody, and sixteenth-note duration", () => {
  const score = core.build(ROWS(["    (48, 60, 4),", "    (48, 0, 2),  # a rest", "    (43, 62, 8)"]));
  assert.deepEqual(score.ev.map((e) => [e.pos, e.bass, e.midi, e.delta, e.startsBass]), [
    [0, 48, 60, 2, true],
    [2, 48, 0, 1, false],
    [3, 43, 62, 4, true],
  ]);
  assert.equal(score.steps, 7);
  // A rest highlights its bass number instead of the melody number.
  assert.equal(score.toks[score.ev[1].tok].text, "48");
  assert.equal(score.toks[score.ev[1].tok].cls, "kw");
});

test("a written score needs the header as the very first line", () => {
  const body = ROWS(["    (48, 60, 4),"]).split("\n").slice(1).join("\n");
  assert.equal(core.build(body).arrangement, undefined);
  assert.equal(core.build("\n" + ROWS(["    (48, 60, 4),"])).arrangement, undefined);
});

test("an invalid written score plays as ordinary code instead", () => {
  const invalid = {
    "missing comma between rows": ["    (48, 60, 4)", "    (48, 62, 4),"],
    "bass too low": ["    (23, 60, 4),"],
    "bass too high": ["    (60, 60, 4),"],
    "melody above MIDI range": ["    (48, 128, 4),"],
    "zero duration": ["    (48, 60, 0),"],
    "not a row": ["    (48, 60),"],
    "no rows": ["    # nothing here"],
  };
  for (const [reason, rows] of Object.entries(invalid)) {
    const score = core.build(ROWS(rows));
    assert.equal(score.arrangement, undefined, reason);
    assert.ok(score.ev.length > 0, reason);
  }
});

test("as in Python, the last row may skip its trailing comma", () => {
  assert.equal(core.build(ROWS(["    (48, 60, 4),", "    (48, 62, 4)"])).arrangement, "jingle");
  assert.equal(core.build(ROWS(["    (48, 60, 4),", "    (48, 62, 4),"])).arrangement, "jingle");
});

test("Python code around the score table is read, never run", () => {
  const score = core.build(ROWS(["    (48, 60, 4),"]) + "import os\nos.system('echo no')\n");
  assert.equal(score.arrangement, "jingle");
  assert.equal(score.ev.length, 1);
});
