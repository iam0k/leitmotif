export type StyleName = "ambient" | "piano";
export type Voice = "name" | "call" | "type" | "kw" | "ctrl" | "str" | "num" | "com" | "punct" | "op";
export type PlayerFile = { label: string; style: StyleName };
export type PlayMessage = PlayerFile & { type: "play"; id: number; text: string };
export type HostMessage = PlayMessage | { type: "stop"; id: number } | { type: "idle"; file: PlayerFile | null }
  | { type: "visibility"; visible: boolean };
export type WebviewMessage =
  | { type: "ready" }
  | { type: "play" }
  | { type: "needsGesture" | "loading" | "stopped" | "ended"; id: number }
  | { type: "started"; id: number; seconds: number }
  | { type: "tick"; id: number; tok: number }
  | { type: "error"; id: number; message: string };
