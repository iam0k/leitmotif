import type { StyleName, Voice } from "./protocol.js";

type Position = { line: number; column: number };
type Score = {
  toks: { cls: Voice | null }[];
  notes: number;
  steps: number;
  truncated: boolean;
  arrangement?: "jingle";
};
type Style = { name: StyleName; bpm: number };
type PianoSource = readonly (readonly [number, string])[];
type PianoBank = { midi: number; buffer: AudioBuffer }[];
type Engine = {
  begin(score: Score, stepSeconds: number, style: Style, samples: PianoBank | null): void;
  fadeOut(): void;
};
type Cue = { t: number; tok: number | null };
type Scheduler = {
  fill(until: number, stepSeconds: number): Cue[];
  scoreEnd(): number | null;
  done(): boolean;
};

declare global {
  var LeitmotifCore: {
    SAMPLES: Record<"cs" | "js" | "twinkle" | "jingle", string>;
    STYLES: Record<StyleName, Style>;
    JINGLE_BPM: number;
    MAX_CODE_LENGTH: number;
    MAX_EVENTS: number;
    WAV_SAMPLE_RATE: number;
    build(text: string): Score | null;
    beautify(text: string): string;
    tokenPositions(tokens: Score["toks"]): { start: Position; end: Position }[];
    dedentForPlayback(text: string, options: { firstLinePartial: boolean }): { text: string; removed: number[] };
    swingStep(step: number, style: Style): number;
    decodePianoBank(source: PianoSource, context: OfflineAudioContext): Promise<PianoBank>;
    createAudioEngine(context: AudioContext, monitor: boolean): Engine;
    createScheduler(engine: Engine, score: Score, style: Style, startTime: number): Scheduler;
  };
  interface Window { LEITMOTIF_PIANO?: PianoSource }
}
