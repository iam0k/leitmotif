export type StyleName = "ambient" | "piano";
export type Voice = "name" | "call" | "type" | "kw" | "ctrl" | "str" | "num" | "com" | "punct" | "op";
export type PlayMessage = { type: "play"; id: number; text: string; style: StyleName; label: string };
export type HostMessage = PlayMessage | { type: "stop"; id: number };
export type WebviewMessage =
  | { type: "ready" }
  | { type: "needsGesture" | "loading" | "stopped" | "ended"; id: number }
  | { type: "started"; id: number; seconds: number }
  | { type: "tick"; id: number; tok: number }
  | { type: "error"; id: number; message: string };
