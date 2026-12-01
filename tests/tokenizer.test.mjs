// The tokenizer's rule order decides what each piece of source plays.
import { test } from "node:test";
import assert from "node:assert/strict";
import { core } from "./helpers/core.mjs";

// Token types and text, without spaces, for compact expectations.
function tokens(source) {
  return core.tokenize(source).filter((t) => t.type !== "space").map((t) => [t.type, t.text]);
}

// The class build() gives each token: what the snippet plays.
function classes(source) {
  return core.build(source).toks.filter((t) => t.cls).map((t) => [t.cls, t.text]);
}

test("tokenize keeps every character of the source", () => {
  const source = "const s = `a ${b}`; // done\r\n/* x */ #y\n'q' “smart” — 😀";
  assert.equal(core.tokenize(source).map((t) => t.text).join(""), source);
});

test("comments: line, block, unterminated block, and #", () => {
  assert.deepEqual(tokens("// line\nx"), [["comment", "// line"], ["newline", "\n"], ["word", "x"]]);
  assert.deepEqual(tokens("/* a\nb */x"), [["comment", "/* a\nb */"], ["word", "x"]]);
  assert.deepEqual(tokens("/* never closed\nx"), [["comment", "/* never closed\nx"]]);
  assert.deepEqual(tokens("# python"), [["comment", "# python"]]);
});

test("known limitation: # always starts a comment", () => {
  // C# #region and JavaScript private fields read as comments. Fixing this
  // should be a deliberate change that updates this test.
  assert.deepEqual(tokens("#region Setup"), [["comment", "#region Setup"]]);
  assert.deepEqual(tokens("this.#count"), [["word", "this"], ["op", "."], ["comment", "#count"]]);
});

test("strings: quotes, escapes, template literals, and triple quotes", () => {
  assert.deepEqual(tokens(String.raw`"a \"b\" c"`), [["string", String.raw`"a \"b\" c"`]]);
  assert.deepEqual(tokens(String.raw`'it\'s'`), [["string", String.raw`'it\'s'`]]);
  assert.deepEqual(tokens("`line\n${x}`"), [["string", "`line\n${x}`"]]);
  assert.deepEqual(tokens('"""doc\nstring"""'), [["string", '"""doc\nstring"""']]);
  assert.deepEqual(tokens("'''doc'''"), [["string", "'''doc'''"]]);
});

test("an unterminated quoted string ends at the line break", () => {
  assert.deepEqual(tokens('"open\nx'), [["string", '"open'], ["newline", "\n"], ["word", "x"]]);
});

test("C# interpolated and verbatim strings", () => {
  assert.deepEqual(tokens('$"Hi {name}"'), [["string", '$"Hi {name}"']]);
  // Verbatim strings take no backslash escapes, use "" for a quote, and span lines.
  assert.deepEqual(tokens('@"C:\\dir\\"'), [["string", '@"C:\\dir\\"']]);
  assert.deepEqual(tokens('@"say ""hi"""'), [["string", '@"say ""hi"""']]);
  assert.deepEqual(tokens('@"one\ntwo" x'), [["string", '@"one\ntwo"'], ["word", "x"]]);
  assert.deepEqual(tokens('$@"{a}\n"'), [["string", '$@"{a}\n"']]);
  assert.deepEqual(tokens('@$"{a}"'), [["string", '@$"{a}"']]);
});

test("numbers: decimals, exponents, hex, separators, and suffixes", () => {
  for (const number of ["0", "42", "3.14", "1e-9", "6.02E23", "0xFF_FF", "1_000", "10f", "5L", "2.5m"]) {
    assert.deepEqual(tokens(number), [["number", number]], number);
  }
});

test("words: Unicode letters, digits, and underscores", () => {
  assert.deepEqual(tokens("имя_2 naïve _x"), [["word", "имя_2"], ["word", "naïve"], ["word", "_x"]]);
});

test("symbols such as smart quotes, dashes, ×, ÷, and emoji are silent", () => {
  for (const symbol of ["“", "”", "—", "×", "÷", "😀", ","]) {
    assert.deepEqual(tokens(symbol), [["other", symbol]], symbol);
  }
});

test("punctuation and operator runs", () => {
  assert.deepEqual(tokens("{}()[];"), "{}()[];".split("").map((c) => ["punct", c]));
  assert.deepEqual(tokens("a === b?.c"), [["word", "a"], ["op", "==="], ["word", "b"], ["op", "?."], ["word", "c"]]);
  assert.deepEqual(tokens("x => y"), [["word", "x"], ["op", "=>"], ["word", "y"]]);
});

test("names before ( are calls, capitalized names are types, others are variables", () => {
  assert.deepEqual(classes("total(items)"), [["call", "total"], ["punct", "("], ["name", "items"], ["punct", ")"]]);
  assert.deepEqual(classes("ContainsKey (k)"), [["call", "ContainsKey"], ["punct", "("], ["name", "k"], ["punct", ")"]]);
  assert.deepEqual(classes("Counter c"), [["type", "Counter"], ["name", "c"]]);
  // A name after new is a type even before (.
  assert.deepEqual(classes("new Counter()"), [["kw", "new"], ["type", "Counter"], ["punct", "("], ["punct", ")"]]);
  // All caps is not a type: /^[A-Z][a-z0-9]/ needs a lowercase letter or digit second.
  assert.deepEqual(classes("MAX X1"), [["name", "MAX"], ["type", "X1"]]);
});

test("control words play the kick, keywords play the bass", () => {
  assert.deepEqual(classes("if return yield"), [["ctrl", "if"], ["ctrl", "return"], ["ctrl", "yield"]]);
  assert.deepEqual(classes("public static void"), [["kw", "public"], ["kw", "static"], ["kw", "void"]]);
});

test("contextual keywords count only before a word, string, {, or ;", () => {
  assert.deepEqual(classes("return data;"), [["ctrl", "return"], ["kw", "data"], ["punct", ";"]]);
  assert.deepEqual(classes("data = 1"), [["name", "data"], ["op", "="], ["num", "1"]]);
  assert.deepEqual(classes('print "hi"'), [["kw", "print"], ["str", '"hi"']]);
  assert.deepEqual(classes("print(x)"), [["call", "print"], ["punct", "("], ["name", "x"], ["punct", ")"]]);
  assert.deepEqual(classes("get { }"), [["kw", "get"], ["punct", "{"], ["punct", "}"]]);
  assert.deepEqual(classes("event.type"), [["name", "event"], ["op", "."], ["name", "type"]]);
});
