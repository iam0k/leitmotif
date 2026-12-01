// Snippet links: the "#code=" fragment that carries code and style in a URL.
import { test } from "node:test";
import assert from "node:assert/strict";
import { deflateRawSync } from "node:zlib";
import { core } from "./helpers/core.mjs";

const {
  SAMPLES, STYLES, MAX_CODE_LENGTH, MAX_SNIPPET_TOKEN_LENGTH, SnippetLinkError, beautify,
  encodeSnippetLink, decodeSnippetLink, readSnippetHash, snippetHash
} = core;

const plainToken = (value) => "0." + Buffer.from(JSON.stringify(value)).toString("base64url");
const packedToken = (text) => "1." + deflateRawSync(Buffer.from(text)).toString("base64url");

async function rejects(token, reason) {
  await assert.rejects(decodeSnippetLink(token), (error) => {
    assert.ok(error instanceof SnippetLinkError, `${error}`);
    assert.equal(error.reason, reason);
    return true;
  });
}

// Run fn as if the browser had no CompressionStream.
async function withoutCompression(fn) {
  const saved = [globalThis.CompressionStream, globalThis.DecompressionStream];
  delete globalThis.CompressionStream;
  delete globalThis.DecompressionStream;
  try { await fn(); } finally {
    [globalThis.CompressionStream, globalThis.DecompressionStream] = saved;
  }
}

test("every example round-trips in every style as a compressed, URL-safe token", async () => {
  for (const key of Object.keys(SAMPLES)) {
    const code = beautify(SAMPLES[key]);
    for (const style of Object.keys(STYLES)) {
      const token = await encodeSnippetLink(code, style);
      assert.match(token, /^1\.[A-Za-z0-9_-]+$/, `${key} ${style}`);
      assert.ok(token.length < code.length, `${key} compresses`);
      assert.deepEqual(await decodeSnippetLink(token), { code, style });
    }
  }
});

test("code comes back exactly, with no reformatting", async () => {
  const code = "  \tдобрый день 👋\r\n\u0000x = \"\\\" ''';   \n\n";
  assert.deepEqual(await decodeSnippetLink(await encodeSnippetLink(code, "piano")), { code, style: "piano" });
  assert.deepEqual(await decodeSnippetLink(await encodeSnippetLink("", "ambient")), { code: "", style: "ambient" });
});

test("an unknown or missing style decodes as null", async () => {
  assert.equal((await decodeSnippetLink(await encodeSnippetLink("x", "techno"))).style, null);
  assert.equal((await decodeSnippetLink(await encodeSnippetLink("x", "__proto__"))).style, null);
  assert.equal((await decodeSnippetLink(plainToken({ c: "x" }))).style, null);
  assert.equal((await decodeSnippetLink(plainToken({ c: "x", s: 7 }))).style, null);
});

test("plain tokens from browsers without CompressionStream decode everywhere", async () => {
  let token;
  await withoutCompression(async () => {
    token = await encodeSnippetLink("total += 3;", "piano");
    assert.match(token, /^0\.[A-Za-z0-9_-]+$/);
    assert.deepEqual(await decodeSnippetLink(token), { code: "total += 3;", style: "piano" });
  });
  assert.deepEqual(await decodeSnippetLink(token), { code: "total += 3;", style: "piano" });
});

test("a compressed token without CompressionStream is unsupported", async () => {
  const token = await encodeSnippetLink("x", "ambient");
  await withoutCompression(() => rejects(token, "unsupported"));
});

test("malformed tokens are rejected as invalid", async () => {
  const good = await encodeSnippetLink(beautify(SAMPLES.js), "ambient");
  for (const token of ["", "1.", "2.abc", "1:abc", "1.a+b/", "1.!!!", "1.A", good.slice(0, good.length - 20)]) {
    await rejects(token, "invalid");
  }
  await rejects(null, "invalid");
  await rejects("0." + Buffer.from("not json").toString("base64url"), "invalid");
  await rejects("0." + Buffer.from([0xff, 0xfe]).toString("base64url"), "invalid");
  await rejects(plainToken(null), "invalid");
  await rejects(plainToken(["x"]), "invalid");
  await rejects(plainToken({ s: "piano" }), "invalid");
  await rejects(plainToken({ c: 42 }), "invalid");
  await rejects(packedToken("{\"c\":"), "invalid");
});

test("code over the editor limit is rejected both ways", async () => {
  const long = "x".repeat(MAX_CODE_LENGTH + 1);
  await assert.rejects(encodeSnippetLink(long, "ambient"), { reason: "too-long" });
  await rejects(plainToken({ c: long }), "too-long");
  await rejects(packedToken(JSON.stringify({ c: long })), "too-long");
  await rejects("1." + "A".repeat(MAX_SNIPPET_TOKEN_LENGTH), "too-long");
  // The longest allowed code still fits.
  const max = "x".repeat(MAX_CODE_LENGTH);
  assert.equal((await decodeSnippetLink(await encodeSnippetLink(max, "ambient"))).code, max);
});

test("a small token cannot expand into a huge payload", async () => {
  const bomb = packedToken(" ".repeat(20_000_000));
  assert.ok(bomb.length < 40_000, `the test token stays small (${bomb.length})`);
  await rejects(bomb, "too-long");
});

test("the fragment carries the token under code=", async () => {
  const token = await encodeSnippetLink("a = 1;", "ambient");
  assert.equal(snippetHash(token), "#code=" + token);
  assert.equal(readSnippetHash(snippetHash(token)), token);
  assert.equal(readSnippetHash("#view=notes&code=" + token), token);
  assert.equal(readSnippetHash("#code=" + token.replace(".", "%2E")), token);
  for (const fragment of ["", "#", "#code", "#other=1", "code=abc", undefined]) {
    assert.ok(!readSnippetHash(fragment), JSON.stringify(fragment));
  }
});

test("hidden direction marks are found by line", () => {
  const { hiddenDirectionLines } = core;
  assert.deepEqual(hiddenDirectionLines(""), []);
  assert.deepEqual(hiddenDirectionLines(beautify(SAMPLES.js)), []);
  // Ordinary right-to-left text and marks used inside it are not flagged.
  assert.deepEqual(hiddenDirectionLines("const s = \"שלום\";\nconst t = \"‏x\";"), []);
  assert.deepEqual(hiddenDirectionLines("a\n/* ‮ } ⁦ */\nb\nc⁩"), [2, 4]);
  for (const mark of ["‪", "‫", "‬", "‭", "‮", "⁦", "⁧", "⁨", "⁩"]) {
    assert.deepEqual(hiddenDirectionLines("x" + mark), [1], `U+${mark.codePointAt(0).toString(16)}`);
  }
});
