// beautify(): the formatting applied to pasted code and loaded examples.
import { test } from "node:test";
import assert from "node:assert/strict";
import { core } from "./helpers/core.mjs";

const { beautify } = core;

test("line endings become \\n", () => {
  assert.equal(beautify("a\r\nb\rc\nd"), "a\nb\nc\nd");
});

test("tabs become four spaces", () => {
  assert.equal(beautify("x\n\ty\n\t\tz"), "x\n    y\n        z");
  assert.equal(beautify("a\tb"), "a    b");
});

test("trailing whitespace is trimmed", () => {
  assert.equal(beautify("a   \nb\t\n  \nc"), "a\nb\n\nc");
});

test("common leading indentation is removed", () => {
  assert.equal(beautify("    if (a) {\n        b();\n    }"), "if (a) {\n    b();\n}");
  // Blank lines do not count toward the common indent.
  assert.equal(beautify("    a\n\n    b"), "a\n\nb");
  // Mixed tabs and spaces line up after tab expansion.
  assert.equal(beautify("\ta\n    b"), "a\nb");
});

test("syntax is never rewritten", () => {
  const source = "const s = \"  spaced   \";  // keep\nf( a ,b )";
  assert.equal(beautify(source), "const s = \"  spaced   \";  // keep\nf( a ,b )");
});

test("formatting twice changes nothing more", () => {
  for (const sample of Object.values(core.SAMPLES)) {
    assert.equal(beautify(beautify(sample)), beautify(sample));
  }
  assert.equal(beautify(""), "");
});
