// @ts-check
import "../../scripts/core.js";

/** @typedef {import('../src/protocol.js').HostMessage} HostMessage */
/** @typedef {import('../src/protocol.js').PlayMessage} PlayMessage */
/** @typedef {import('../src/protocol.js').WebviewMessage} WebviewMessage */
/** @typedef {ReturnType<typeof LeitmotifCore.createAudioEngine>} Engine */
/** @typedef {ReturnType<typeof LeitmotifCore.createScheduler>} Scheduler */
/** @typedef {Awaited<ReturnType<typeof LeitmotifCore.decodePianoBank>>} PianoBank */
/** @typedef {{ request: PlayMessage, phase: 'waiting' | 'loading' | 'playing', gestureTimer?: number }} Request */

const { build, STYLES, JINGLE_BPM, WAV_SAMPLE_RATE, createAudioEngine, createScheduler, decodePianoBank, swingStep } = globalThis.LeitmotifCore;
const TICK_MS = 25;
const LOOKAHEAD = 0.15;
const HIDDEN_LOOKAHEAD = 2;
const START_DELAY = 0.12;
const TAIL_SECONDS = 6;
const IDLE_MS = 5000;

const vscode = /** @type {() => { postMessage(message: WebviewMessage): void }} */ (
  Reflect.get(globalThis, "acquireVsCodeApi")
)();
const script = /** @type {HTMLScriptElement} */ (document.currentScript);
const pianoUrl = script.dataset.piano;
const nonce = script.nonce;
const track = element("track");
const styleLabel = element("style");
const status = element("status");
const elapsed = element("elapsed");
const enable = element("enable");
const transport = element("transport");

/** @type {AudioContext | null} */
let audio = null;
/** @type {Engine | null} */
let engine = null;
/** @type {Request | null} */
let current = null;
/** @type {(() => void) | null} */
let fill = null;
/** @type {number | undefined} */
let interval;
/** @type {number | undefined} */
let idleTimer;
let viewVisible = true;
/** @type {Promise<PianoBank> | null} */
let pianoBank = null;

/** @param {string} id */
function element(id) {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Player element missing: ${id}`);
  return node;
}

/** @param {import('../src/protocol.js').PlayerFile | null} file */
function showFile(file) {
  track.textContent = file?.label ?? "";
  track.hidden = file === null;
  styleLabel.textContent = file ? (file.style === "piano" ? "Piano" : "Ambient") : "";
  styleLabel.hidden = file === null;
}

/** @param {string} text */
function reset(text) {
  if (current?.phase === "playing") engine?.fadeOut();
  window.clearTimeout(current?.gestureTimer);
  window.clearInterval(interval);
  window.clearTimeout(idleTimer);
  fill = null;
  current = null;
  showFile(null);
  elapsed.textContent = "";
  elapsed.hidden = true;
  enable.hidden = true;
  transport.textContent = "Play";
  status.textContent = text;
  idleTimer = window.setTimeout(() => {
    if (!current && audio?.state === "running") void audio.suspend().catch(() => {});
  }, IDLE_MS);
}

/** @param {Request} session @param {string} message */
function fail(session, message) {
  if (current !== session) return;
  reset(message);
  vscode.postMessage({ type: "error", id: session.request.id, message });
}

function loadPiano() {
  if (!pianoBank) {
    /** @type {Promise<NonNullable<Window['LEITMOTIF_PIANO']>>} */
    const source = new Promise((resolve, reject) => {
      if (window.LEITMOTIF_PIANO?.length) return resolve(window.LEITMOTIF_PIANO);
      if (!pianoUrl) return reject(new Error("Piano sample URL is missing."));
      const bank = document.createElement("script");
      bank.nonce = nonce;
      bank.src = pianoUrl;
      bank.onload = () => {
        bank.remove();
        if (window.LEITMOTIF_PIANO?.length) resolve(window.LEITMOTIF_PIANO);
        else reject(new Error("Piano samples are missing."));
      };
      bank.onerror = () => {
        bank.remove();
        reject(new Error("Could not load Piano samples."));
      };
      document.head.append(bank);
    });
    pianoBank = source.then((data) => decodePianoBank(data, new OfflineAudioContext(1, 1, WAV_SAMPLE_RATE)))
      .catch((error) => { pianoBank = null; throw error; });
  }
  return pianoBank;
}

/** @param {AudioContext} context */
function audibleTime(context) {
  const timestamp = context.getOutputTimestamp();
  if (timestamp.performanceTime && timestamp.contextTime !== undefined) {
    return Math.min(context.currentTime, timestamp.contextTime + (performance.now() - timestamp.performanceTime) / 1000);
  }
  return context.currentTime - context.baseLatency - (context.outputLatency || 0);
}

/** @param {Request} session @param {AudioContext} context @param {Scheduler} scheduler @param {number} start @param {number} step @param {number} seconds */
function runClock(session, context, scheduler, start, step, seconds) {
  /** @type {ReturnType<Scheduler['fill']>} */
  let cues = [];
  let shown = -1;
  const id = session.request.id;
  fill = () => {
    const ahead = context.currentTime + (document.hidden || !viewVisible ? HIDDEN_LOOKAHEAD : LOOKAHEAD);
    if (!scheduler.done()) {
      cues.push(...scheduler.fill(ahead, step).filter(({ tok }) => tok !== null));
      cues.sort((left, right) => left.t - right.t);
    }
    const now = audibleTime(context);
    let consumed = 0;
    while (consumed < cues.length && cues[consumed].t <= now) {
      const { tok } = cues[consumed++];
      if (tok !== null) vscode.postMessage({ type: "tick", id, tok });
    }
    if (consumed) cues = cues.slice(consumed);

    const wholeSeconds = Math.floor(Math.max(0, Math.min(now - start, seconds)));
    if (wholeSeconds !== shown) {
      shown = wholeSeconds;
      elapsed.textContent = `${Math.floor(shown / 60)}:${String(shown % 60).padStart(2, "0")}`;
    }
    const end = scheduler.scoreEnd();
    if (end !== null && now >= end + TAIL_SECONDS) {
      reset("Playback finished.");
      vscode.postMessage({ type: "ended", id });
    }
  };
  interval = window.setInterval(fill, TICK_MS);
  fill();
}

/** @param {Request} session @param {AudioContext} context */
async function start(session, context) {
  if (current !== session || session.phase !== "waiting" || context.state !== "running") return;
  window.clearTimeout(session.gestureTimer);
  enable.hidden = true;
  session.phase = "loading";
  const { id, style: styleName, text } = session.request;
  try {
    const style = STYLES[styleName];
    const score = build(text);
    if (!score?.notes) return fail(session, "Select some code first.");
    let samples = null;
    if (styleName === "piano" && !pianoBank) {
      status.textContent = "Loading the Piano sounds…";
      vscode.postMessage({ type: "loading", id });
    }
    if (styleName === "piano") samples = await loadPiano();
    if (current !== session) return;

    const step = 30 / (score.arrangement === "jingle" ? JINGLE_BPM : style.bpm);
    engine ??= createAudioEngine(context, false);
    engine.begin(score, step, style, samples);
    session.phase = "playing";
    const beginAt = context.currentTime + START_DELAY;
    const scheduler = createScheduler(engine, score, style, beginAt);
    const seconds = swingStep(score.steps, style) * step;
    status.textContent = "Playing.";
    elapsed.hidden = false;
    vscode.postMessage({ type: "started", id, seconds });
    runClock(session, context, scheduler, beginAt, step, seconds);
  } catch {
    fail(session, styleName === "piano" ? "Piano couldn’t get ready. Try playing again." : "Couldn’t start playback. Try again.");
  }
}

/** @param {Request} session */
function resume(session) {
  try {
    const context = audio ??= new AudioContext();
    if (context.state === "running") { void start(session, context); return; }
    window.clearTimeout(session.gestureTimer);
    session.gestureTimer = window.setTimeout(() => {
      if (current !== session || session.phase !== "waiting" || context.state === "running") return;
      enable.hidden = false;
      status.textContent = "Enable sound to start playing.";
      vscode.postMessage({ type: "needsGesture", id: session.request.id });
    }, 150);
    void context.resume().then(() => start(session, context)).catch(() => {
      if (context.state === "closed") fail(session, "The audio device is unavailable. Reopen the player to try again.");
    });
  } catch {
    fail(session, "The audio device is unavailable.");
  }
}

window.addEventListener("message", (event) => {
  const message = /** @type {HostMessage} */ (event.data);
  if (message.type === "visibility") {
    viewVisible = message.visible;
    fill?.();
    return;
  }
  if (message.type === "idle") {
    if (!current) {
      showFile(message.file);
      transport.hidden = message.file === null;
      status.textContent = message.file ? "Ready to play this file." : "Open a code file and choose Leitmotif: Play.";
    }
    return;
  }
  if (message.type === "stop") {
    if (current?.request.id === message.id) reset("Playback stopped.");
    return;
  }
  if (message.type !== "play") return;
  reset("Getting playback ready…");
  showFile(message);
  transport.textContent = "Stop";
  transport.hidden = false;
  current = { request: message, phase: "waiting" };
  resume(current);
});

enable.addEventListener("click", () => {
  if (current?.phase === "waiting") resume(current);
});
transport.addEventListener("click", () => {
  if (!current) {
    if (!track.hidden) vscode.postMessage({ type: "play" });
    return;
  }
  const { id } = current.request;
  reset("Playback stopped.");
  vscode.postMessage({ type: "stopped", id });
});
document.addEventListener("visibilitychange", () => fill?.());
vscode.postMessage({ type: "ready" });
