import { test } from "node:test";
import assert from "node:assert/strict";
import { core } from "./helpers/core.mjs";

const { build, dedentForPlayback, SAMPLES, tokenPositions } = core;

test("token ranges are zero-based, use UTF-16 columns, and span line breaks", () => {
  const source = "🙂/* first\nsecond */x\n`a\nb`";
  const score = build(source);
  const ranges = tokenPositions(score.toks);
  assert.deepEqual(ranges, [
    { start: { line: 0, column: 0 }, end: { line: 0, column: 2 } },
    { start: { line: 0, column: 2 }, end: { line: 1, column: 9 } },
    { start: { line: 1, column: 9 }, end: { line: 1, column: 10 } },
    { start: { line: 1, column: 10 }, end: { line: 2, column: 0 } },
    { start: { line: 2, column: 0 }, end: { line: 3, column: 2 } },
  ]);
  for (const ending of ["\r\n", "\r"]) {
    const other = build(source.replaceAll("\n", ending));
    assert.deepEqual(other, score);
    assert.deepEqual(tokenPositions(other.toks), ranges);
  }
  assert.deepEqual(tokenPositions([]), []);
});

test("dedenting each indented example restores its text and reports removed columns", () => {
  for (const source of Object.values(SAMPLES)) {
    const lines = source.split("\n");
    const indented = lines.map((line) => line ? "    " + line : line).join("\n");
    const { text, removed } = dedentForPlayback(indented);
    assert.equal(text, source);
    assert.deepEqual(removed, lines.map((line) => line ? 4 : 0));
  }
});

test("dedenting skips a partial first line and normalizes line endings without losing blank lines", () => {
  const selection = "\tfragment  \r\n\t  b\t \r\t\n\t c \r\n \r\n";
  assert.deepEqual(dedentForPlayback(selection, { firstLinePartial: true }), {
    text: "\tfragment  \n b\t \n\nc \n \n",
    removed: [0, 2, 1, 2, 0, 0],
  });
  assert.deepEqual(dedentForPlayback("\tfoo\n    bar"), { text: "\tfoo\n    bar", removed: [0, 0] });
  assert.deepEqual(dedentForPlayback(" \t\n"), { text: " \t\n", removed: [0, 0] });
  assert.deepEqual(dedentForPlayback(""), { text: "", removed: [0] });
});

test("each endpoint of a dedented multiline token maps to its source column", () => {
  const selection = "  `🙂\r\n  done`;";
  const { text, removed } = dedentForPlayback(selection);
  const score = build(text);
  const [range] = tokenPositions(score.toks);
  assert.equal(score.toks[0].text, "`🙂\ndone`");
  const inSelection = ({ line, column }) => ({ line, column: column + removed[line] });
  assert.deepEqual(inSelection(range.start), { line: 0, column: 2 });
  assert.deepEqual(inSelection(range.end), { line: 1, column: 7 });
});
