// A stand-in for AudioContext that makes no sound. It records every node,
// connection, property, and AudioParam call so tests can fingerprint the
// output, and it collects calls that a real Web Audio graph would reject.
import { createHash } from "node:crypto";

const PARAM_DEFAULTS = {
  Gain: { gain: 1 },
  BiquadFilter: { frequency: 350, Q: 1, gain: 0, detune: 0 },
  Oscillator: { frequency: 440, detune: 0 },
  StereoPanner: { pan: 0 },
  Delay: { delayTime: 0 },
  DynamicsCompressor: { threshold: -24, knee: 30, ratio: 12, attack: 0.003, release: 0.25 },
  BufferSource: { playbackRate: 1, detune: 0 },
  Analyser: {},
  Convolver: {},
  WaveShaper: {},
};

const PARAM_METHODS = [
  "setValueAtTime",
  "linearRampToValueAtTime",
  "exponentialRampToValueAtTime",
  "setTargetAtTime",
  "cancelScheduledValues",
  "cancelAndHoldAtTime",
];

export function createRecordingContext({ sampleRate = 44100 } = {}) {
  const log = [];
  const problems = [];
  let nextId = 0;

  // Round numbers so the fingerprint ignores floating-point noise in the last digits.
  function format(value) {
    if (typeof value === "number") return Number.isFinite(value) ? String(Number(value.toPrecision(9))) : String(value);
    if (value && typeof value === "object" && "__id" in value) return value.__id;
    if (ArrayBuffer.isView(value)) {
      let sum = 0;
      for (const sample of value) sum += sample;
      return `${value.constructor.name}(${value.length}, sum ${format(sum)})`;
    }
    if (value && typeof value === "object" && "stubBuffer" in value) return value.stubBuffer;
    return JSON.stringify(value);
  }

  function checkNumbers(where, values) {
    for (const value of values) {
      if (typeof value === "number" && !Number.isFinite(value)) problems.push(`${where} received ${value}`);
    }
  }

  function createParam(owner, name, initial) {
    const id = `${owner}.${name}`;
    let current = initial;
    const param = {
      // Connections identify the destination independently of its current value.
      __id: id,
      get value() { return current; },
      set value(next) {
        checkNumbers(`${id}.value`, [next]);
        log.push(`${id}=${format(next)}`);
        current = next;
      },
    };
    for (const method of PARAM_METHODS) {
      param[method] = (...args) => {
        checkNumbers(`${id}.${method}`, args);
        if (method === "exponentialRampToValueAtTime" && !(args[0] > 0)) {
          problems.push(`${id}.${method} received ${args[0]}; exponential ramps need a positive value`);
        }
        log.push(`${id}.${method}(${args.map(format).join(", ")})`);
        if (method === "setValueAtTime") current = args[0];
        return param;
      };
    }
    return param;
  }

  function createNode(kind) {
    const id = `${kind}#${++nextId}`;
    log.push(`new ${id}`);
    const node = { __id: id, context };
    for (const [name, initial] of Object.entries(PARAM_DEFAULTS[kind])) node[name] = createParam(id, name, initial);
    node.connect = (destination, ...rest) => {
      if (destination === undefined || destination === null) problems.push(`${id}.connect received ${destination}`);
      log.push(`${id}.connect(${[destination, ...rest].map(format).join(", ")})`);
      return destination;
    };
    node.disconnect = (...args) => { log.push(`${id}.disconnect(${args.map(format).join(", ")})`); };
    node.start = (...args) => { checkNumbers(`${id}.start`, args); log.push(`${id}.start(${args.map(format).join(", ")})`); };
    node.stop = (...args) => { checkNumbers(`${id}.stop`, args); log.push(`${id}.stop(${args.map(format).join(", ")})`); };
    node.setPeriodicWave = (wave) => { log.push(`${id}.setPeriodicWave(${format(wave)})`); };
    node.getByteFrequencyData = () => {};
    node.getFloatFrequencyData = () => {};
    return new Proxy(node, {
      set(target, key, value) {
        if (typeof key === "string") {
          checkNumbers(`${id}.${key}`, [value]);
          log.push(`${id}.${key}=${format(value)}`);
        }
        target[key] = value;
        return true;
      },
    });
  }

  function createBuffer(channels, length, rate) {
    const id = `Buffer#${++nextId}`;
    log.push(`new ${id}(${channels}, ${length}, ${rate})`);
    const data = Array.from({ length: channels }, () => new Float32Array(length));
    // Buffer contents come from Math.random noise, so they stay out of the log.
    return { __id: id, numberOfChannels: channels, length, sampleRate: rate, duration: length / rate, getChannelData: (c) => data[c] };
  }

  const context = {
    sampleRate,
    currentTime: 0,
    state: "running",
    destination: { __id: "destination" },
    createBuffer,
    createPeriodicWave: (real, imag) => ({ __id: `PeriodicWave#${++nextId}`, real, imag }),
  };
  for (const kind of Object.keys(PARAM_DEFAULTS)) context[`create${kind}`] = () => createNode(kind);

  return {
    ...context,
    log,
    problems,
    fingerprint: () => createHash("sha256").update(log.join("\n")).digest("hex"),
  };
}
