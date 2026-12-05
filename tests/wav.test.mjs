import { test } from "node:test";
import assert from "node:assert/strict";
import { core, exampleScore, pianoBank, renderScore as recordReference, seedRandom } from "./helpers/core.mjs";
import { createRecordingContext } from "./helpers/audio-stub.mjs";

const { decodePianoBank, encodeWav, renderScore, SAMPLES, STYLES, WAV_SAMPLE_RATE } = core;

test("the offline renderer schedules the reference graph before rendering", async () => {
  const examples = Object.keys(SAMPLES).map((key) => exampleScore(key));
  examples.push(exampleScore("cs", "# Leitmotif: F minor\n"));
  for (const score of examples) {
    for (const [name, style] of Object.entries(STYLES)) {
      const reference = recordReference(score, name);
      seedRandom();
      const audio = createRecordingContext({ sampleRate: WAV_SAMPLE_RATE });
      const output = { rendered: true };
      let renderCalls = 0;
      audio.startRendering = async () => {
        renderCalls++;
        assert.equal(audio.fingerprint(), reference.context.fingerprint());
        return output;
      };

      const samples = name === "piano" ? Promise.resolve(pianoBank()) : null;
      assert.equal(await renderScore(audio, score, reference.sd, style, samples), output);
      assert.equal(renderCalls, 1);
      assert.deepEqual(audio.problems, []);
    }
  }
});

test("the Piano decoder passes binary bytes to the context and keeps MIDI order", async () => {
  const decoders = [];
  const context = {
    decodeAudioData(bytes) {
      return new Promise((resolve) => decoders.push({ bytes: [...new Uint8Array(bytes)], resolve }));
    },
  };
  const bank = decodePianoBank([[48, "AP8="], [60, "AQI="]], context);
  assert.deepEqual(decoders.map(({ bytes }) => bytes), [[0, 255], [1, 2]]);
  const low = { id: "low" }, high = { id: "high" };
  decoders[1].resolve(high);
  decoders[0].resolve(low);
  assert.deepEqual(await bank, [{ midi: 48, buffer: low }, { midi: 60, buffer: high }]);
});

function stereoBuffer(left, right, sampleRate = WAV_SAMPLE_RATE) {
  const channels = [Float32Array.from(left), Float32Array.from(right)];
  return { length: left.length, sampleRate, getChannelData: (channel) => channels[channel] };
}

test("the WAV encoder writes a RIFF header and interleaved, clipped stereo PCM", () => {
  const input = stereoBuffer([2, 0.5, 0.5, 0], [-2, -0.5, -0.5, 0]);
  const wav = encodeWav(input, 0.01);
  assert.ok(wav instanceof Uint8Array);
  const view = new DataView(wav.buffer, wav.byteOffset, wav.byteLength);
  const ascii = (start, end) => String.fromCharCode(...wav.subarray(start, end));
  assert.equal(ascii(0, 4), "RIFF");
  assert.equal(ascii(8, 16), "WAVEfmt ");
  assert.equal(ascii(36, 40), "data");
  assert.equal(view.getUint32(4, true), wav.byteLength - 8);
  assert.equal(view.getUint32(16, true), 16);
  assert.equal(view.getUint16(20, true), 1);
  assert.equal(view.getUint16(22, true), 2);
  assert.equal(view.getUint32(24, true), 44100);
  assert.equal(view.getUint32(28, true), 176400);
  assert.equal(view.getUint16(32, true), 4);
  assert.equal(view.getUint16(34, true), 16);
  assert.equal(view.getUint32(40, true), 16);
  // Use a lower fixture sample rate to make the final three-frame fade easy to inspect.
  const faded = encodeWav(stereoBuffer([2, 0.5, 0.5, 1], [-2, -0.5, -0.5, -1], 100), 0.04);
  const pcm = new DataView(faded.buffer, 44);
  assert.deepEqual(Array.from({ length: 8 }, (_, i) => pcm.getInt16(i * 2, true)),
    [32767, -32768, 10922, -10923, 5461, -5461, 0, 0]);
});

test("the WAV encoder trims only the quiet tail and keeps a short pad", () => {
  const left = new Float32Array(50), right = new Float32Array(50);
  right[6] = 0.5;
  assert.equal(encodeWav(stereoBuffer(left, right, 100), 0.02).length, 44 + (7 + 15) * 4);
  assert.equal(encodeWav(stereoBuffer(left, right, 100), 0.2).length, 44 + (20 + 15) * 4);
});
