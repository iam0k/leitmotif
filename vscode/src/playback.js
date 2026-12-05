// @ts-check
import "../../scripts/core.js";

const { build, dedentForPlayback, MAX_CODE_LENGTH, tokenPositions } = globalThis.LeitmotifCore;

/** @typedef {{ line: number, column: number }} Position */

/** Cut at a complete line when possible and keep surrogate pairs intact.
 * @param {string} text
 */
export function firstPart(text) {
  if (text.length <= MAX_CODE_LENGTH) return text;
  const prefix = text.slice(0, MAX_CODE_LENGTH);
  const lastBreak = Math.max(prefix.lastIndexOf("\n"), prefix.lastIndexOf("\r"));
  if (lastBreak > 0) return prefix.slice(0, prefix[lastBreak] === "\n" && prefix[lastBreak - 1] === "\r" ? lastBreak - 1 : lastBreak);
  return prefix.replace(/[\uD800-\uDBFF]$/, "");
}

/** @param {string} raw @param {Position} origin @param {boolean} firstLinePartial */
export function preparePlayback(raw, origin, firstLinePartial) {
  if (raw.length > MAX_CODE_LENGTH) return null;
  const { text, removed } = dedentForPlayback(raw, { firstLinePartial });
  const score = build(text);
  if (!score?.notes) return null;

  /** @param {Position} position */
  function sourcePosition({ line, column }) {
    return { line: origin.line + line, column: (line === 0 ? origin.column : 0) + removed[line] + column };
  }

  const tokens = tokenPositions(score.toks).map(({ start, end }, index) => ({
    start: sourcePosition(start), end: sourcePosition(end), voice: score.toks[index].cls,
  }));
  return { text, tokens, truncated: score.truncated };
}

/** @param {(message: import('./protocol.js').HostMessage) => void} send */
export function createPlaybackChannel(send) {
  let ready = false;
  /** @type {import('./protocol.js').PlayMessage | null} */
  let current = null;
  return {
    get isReady() { return ready; },
    reset() { ready = false; current = null; },
    /** @param {import('./protocol.js').PlayMessage} message */
    play(message) {
      current = message;
      if (ready) send(message);
    },
    ready() {
      if (ready) return;
      ready = true;
      if (current) send(current);
    },
    /** @param {import('./protocol.js').PlayerFile | null} file */
    showIdle(file) {
      if (ready && !current) send({ type: "idle", file });
    },
    stop() {
      const message = current;
      current = null;
      if (ready && message) send({ type: "stop", id: message.id });
    },
    /** @param {number} id */
    finish(id) {
      if (current?.id === id) current = null;
    },
  };
}
