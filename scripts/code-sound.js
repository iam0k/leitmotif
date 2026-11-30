(function(){
"use strict";

var JINGLE_HEADER = "# Leitmotif: Jingle Bells";
var SAMPLES = {
cs: [
"// A friendly click counter with a tiny history",
"using System;",
"using System.Collections.Generic;",
"using System.Linq;",
"",
"public class ClickCounter",
"{",
"    private readonly Dictionary<string, int> clicksByUser = new();",
"",
"    public int Count { get; private set; }",
"    public bool HasClicks => Count > 0;",
"",
"    public string Click(string user)",
"    {",
"        Count++;",
"",
"        if (!clicksByUser.ContainsKey(user))",
"        {",
"            clicksByUser[user] = 0;",
"        }",
"",
"        clicksByUser[user]++;",
"        if (Count % 10 == 0)",
"        {",
"            return $\"{user}, that is click number {Count}!\";",
"        }",
"        return $\"Click recorded for {user}\";",
"    }",
"",
"    public int ClicksFor(string user)",
"    {",
"        return clicksByUser.TryGetValue(user, out var clicks) ? clicks : 0;",
"    }",
"",
"    public string MostActiveUser()",
"    {",
"        if (clicksByUser.Count == 0)",
"        {",
"            return \"No clicks yet\";",
"        }",
"",
"        return clicksByUser",
"            .OrderByDescending(pair => pair.Value)",
"            .First().Key;",
"    }",
"",
"    public IEnumerable<string> Summary()",
"    {",
"        foreach (var pair in clicksByUser.OrderByDescending(item => item.Value))",
"        {",
"            yield return $\"{pair.Key}: {pair.Value}\";",
"        }",
"    }",
"",
"    public bool IsMilestone()",
"    {",
"        return Count > 0 && Count % 10 == 0;",
"    }",
"",
"    public void Reset()",
"    {",
"        Count = 0;",
"        clicksByUser.Clear();",
"    }",
"}"].join("\n"),
twinkle: [
"# Twinkle, Twinkle, Little Star. Run this to print an ABC score.",
"c5_treble, d5_note, e5_high, f5_voice, g5_octave, a5_midi = 72, 74, 76, 77, 79, 81",
"",
"melody = (",
"    c5_treble, c5_treble, g5_octave, g5_octave, a5_midi, a5_midi, g5_octave,",
"",
"    f5_voice, f5_voice, e5_high, e5_high, d5_note, d5_note, c5_treble,",
"",
"    g5_octave, g5_octave, f5_voice, f5_voice, e5_high, e5_high, d5_note,",
"",
"    g5_octave, g5_octave, f5_voice, f5_voice, e5_high, e5_high, d5_note,",
"",
"    c5_treble, c5_treble, g5_octave, g5_octave, a5_midi, a5_midi, g5_octave,",
"",
"    f5_voice, f5_voice, e5_high, e5_high, d5_note, d5_note, c5_treble,",
")",
"",
"names = dict(zip((72, 74, 76, 77, 79, 81), \"cdefga\"))",
"print(\"X:1\\nT:Twinkle, Twinkle, Little Star\\nM:4/4\\nL:1/4\\nK:C\")",
"for start in range(0, len(melody), 7):",
"    phrase = [names[pitch] for pitch in melody[start:start + 7]]",
"    phrase[-1] += \"2\"",
"    print(\" \".join(phrase[:4]), \"|\", \" \".join(phrase[4:]), \"|\")"
].join("\n"),
jingle: [
JINGLE_HEADER,
"# Jingle Bells by James Lord Pierpont, arranged for Leitmotif.",
"# Each row holds the bass MIDI note, melody MIDI note, and duration.",
"# Durations are in sixteenth notes. Melody note 0 is a rest.",
"score = (",
"    # The chorus",
"    (48, 64, 4),",
"    (48, 64, 4),",
"    (48, 64, 8),",
"",
"    (48, 64, 4),",
"    (48, 64, 4),",
"    (48, 64, 8),",
"",
"    (48, 64, 4),",
"    (48, 67, 4),",
"    (48, 60, 6),",
"    (48, 62, 2),",
"",
"    (48, 64, 16),",
"",
"    (53, 65, 4),",
"    (53, 65, 4),",
"    (53, 65, 6),",
"    (53, 65, 2),",
"",
"    (53, 65, 4),",
"    (48, 64, 4),",
"    (48, 64, 4),",
"    (48, 64, 4),",
"",
"    (48, 64, 4),",
"    (55, 62, 4),",
"    (55, 62, 4),",
"    (55, 64, 4),",
"",
"    (55, 62, 8),",
"    (55, 67, 8),",
"",
"    # The answering phrase",
"    (48, 64, 4),",
"    (48, 64, 4),",
"    (48, 64, 8),",
"",
"    (48, 64, 4),",
"    (48, 64, 4),",
"    (48, 64, 8),",
"",
"    (48, 64, 4),",
"    (48, 67, 4),",
"    (48, 60, 6),",
"    (48, 62, 2),",
"",
"    (48, 64, 16),",
"",
"    (53, 65, 4),",
"    (53, 65, 4),",
"    (53, 65, 6),",
"    (53, 65, 2),",
"",
"    (53, 65, 4),",
"    (48, 64, 4),",
"    (48, 64, 4),",
"    (48, 64, 4),",
"",
"    (55, 67, 4),",
"    (55, 67, 4),",
"    (55, 65, 4),",
"    (55, 62, 4),",
"",
"    (48, 60, 16),",
"",
"    # A quiet ending",
"    (48, 64, 4),",
"    (48, 67, 4),",
"    (48, 60, 6),",
"    (48, 62, 2),",
"",
"    (48, 64, 8),",
"    (48, 0, 8),",
"",
"    (53, 65, 4),",
"    (53, 64, 4),",
"    (55, 62, 4),",
"    (55, 59, 4),",
"",
"    (48, 60, 16),",
")",
"",
"print(\"tick,bass_midi,melody_midi,duration\")",
"tick = 0",
"for bass, melody, duration in score:",
"    print(f\"{tick},{bass},{melody},{duration}\")",
"    tick += duration"
].join("\n"),
js: [
"// Check a few services without giving up too quickly",
"const wait = ms => new Promise(resolve => setTimeout(resolve, ms));",
"",
"async function retry(task, attempts = 4) {",
"  for (let i = 0; i < attempts; i++) {",
"    try {",
"      return await task();",
"    } catch (err) {",
"      console.warn(\"Attempt\", i + 1, \"failed\");",
"      if (i === attempts - 1) throw err;",
"      await wait(400 * (i + 1));",
"    }",
"  }",
"}",
"",
"async function checkService(service) {",
"  try {",
"    const response = await retry(() => fetch(service.url));",
"    if (!response.ok) throw new Error(\"Request failed\");",
"    const data = await response.json();",
"    return {",
"      name: service.name,",
"      healthy: data.status === \"ok\"",
"    };",
"  } catch (error) {",
"    return { name: service.name, healthy: false };",
"  }",
"}",
"",
"function summarize(results) {",
"  const healthy = results.filter(item => item.healthy);",
"  console.log(`${healthy.length}/${results.length} services are healthy`);",
"  return healthy.map(item => item.name);",
"}",
"",
"const services = [",
"  { name: \"Search\", url: \"/api/search/status\" },",
"  { name: \"Storage\", url: \"/api/storage/status\" },",
"  { name: \"Billing\", url: \"/api/billing/status\" }",
"];",
"",
"Promise.all(services.map(checkService)).then(summarize);"].join("\n")
};

var CONTROL = new Set("if else elif for foreach while do switch case default return break continue try catch except finally throw raise yield await goto when match loop with".split(" "));
var KEYWORDS = new Set(("public private protected internal static readonly const var let function def class struct interface enum record new this base super void int uint string bool boolean double float long short char byte decimal object dynamic async import from using namespace package extends implements override virtual abstract sealed final true false null undefined None True False nil in is as of typeof instanceof delete lambda pass and or not fn mut impl pub self Self export type out ref params get set partial event delegate operator unsafe fixed lock checked unchecked sizeof nameof global local nonlocal assert del print echo func go chan defer select val fun companion data").split(" "));
// Words that are keywords in some languages but common names in others. They
// play as keywords only when another word, a string, "{", or ";" follows.
var CONTEXTUAL_KEYWORDS = new Set("as data delete dynamic echo event fixed from get global go local lock of out params partial print record ref select set type val".split(" "));
var MAX_CODE_LENGTH = 64_000;
var MAX_EVENTS = 4000;
var BAR = 8; // steps (eighth notes) per bar

/* ---------- timing, export, and visualization constants ---------- */
// Schedule audio this far ahead of the clock. Hidden tabs run timers about once a
// second, so they need a longer buffer to play without gaps.
var SCHEDULE_AHEAD_SECONDS = 0.15, HIDDEN_SCHEDULE_AHEAD_SECONDS = 2;
var FINALE_MIN_SECONDS = 2.5, FINALE_MAX_SECONDS = 9;
var FINALE_QUIET_SECONDS = 0.5, FINALE_QUIET_LEVEL = 0.24;
// The kick ducks the pad and bass drone, which recover over this many seconds.
var DUCK_SECONDS = 0.34;
// Suspend the idle audio graph once the reverb tail has died away.
var AUDIO_IDLE_SUSPEND_MS = 5000;
// Operators play no sound of their own after this many land on one beat.
var MAX_STACKED_OPERATORS = 4;
// Recolor very long snippets after a short pause in typing instead of every frame.
var LARGE_SNIPPET_LENGTH = 20_000, LARGE_SNIPPET_REFRESH_MS = 150;
var WAV_SAMPLE_RATE = 44100, WAV_MAX_SCORE_SECONDS = 5 * 60;
var SPECTROGRAM_SECONDS = 8, SPECTROGRAM_ROWS = 192, SPECTROGRAM_COLUMNS_PER_SECOND = 60;
var SPECTROGRAM_COLUMNS = SPECTROGRAM_SECONDS * SPECTROGRAM_COLUMNS_PER_SECOND;
var SPECTROGRAM_MIN_HZ = 25, SPECTROGRAM_MAX_HZ = 12000;
var SPECTROGRAM_MIN_DB = -96, SPECTROGRAM_MAX_DB = -24;
var SPECTROGRAM_TICKS = [50, 100, 250, 500, 1000, 2500, 5000, 10000];
var SPECTROGRAM_COLORS = [
  [0, [10, 6, 17]],
  [0.07, [10, 6, 17]],
  [0.21, [27, 12, 48]],
  [0.38, [66, 22, 92]],
  [0.53, [126, 35, 112]],
  [0.68, [196, 56, 77]],
  [0.82, [246, 107, 43]],
  [0.92, [255, 168, 61]],
  [1, [255, 244, 170]]
];
var PPS = 110;
var MOTIF_CUE_SECONDS = 1.5, ROLL_FADE_SECONDS = 4.5;
var TOKEN_CLASSES = ["ctrl", "kw", "name", "call", "type", "str", "num", "com", "punct", "op"];

var RULES = [
  ["comment", /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|#[^\n]*/y],
  // C# verbatim strings (@"…", $@"…") have no backslash escapes, double "" for a
  // quote, and can span lines.
  ["string", /\$*"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|(?:@\$?|\$@)"(?:[^"]|"")*"?|\$?"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?|`(?:[^`\\]|\\[\s\S])*`?/y],
  ["newline", /\n/y],
  ["space", /[ \t\r]+/y],
  ["number", /0[xX][\da-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?[a-zA-Z]*/y],
  // Unicode letters, but not symbols such as smart quotes, dashes, \u00D7 or \u00F7.
  ["word", /[\p{L}\p{Nl}_][\p{L}\p{Nl}\p{Mn}\p{Mc}\p{Nd}\p{Pc}]*/uy],
  ["punct", /[{}()\[\];]/y],
  ["op", /[=+\-*\/%<>!&|^~?:.]+/y],
  ["other", /[\s\S]/uy]
];

function tokenize(src){
  var out = [], i = 0;
  while (i < src.length){
    for (var r = 0; r < RULES.length; r++){
      var re = RULES[r][1];
      re.lastIndex = i;
      var m = re.exec(src);
      if (m && m[0].length){
        out.push({type: RULES[r][0], text: m[0], cls: null});
        i += m[0].length;
        break;
      }
    }
  }
  return out;
}

function widthOf(s){ return s.replace(/\t/g, "    ").length; }

function indentUnit(src){
  var min = Infinity;
  src.split("\n").forEach(function(line){
    var m = line.match(/^[ \t]+(?=\S)/);
    if (m){ var w = widthOf(m[0]); if (w > 0 && w < min) min = w; }
  });
  return min === Infinity ? 4 : Math.max(2, Math.min(8, min));
}

function hash(s){
  var h = 2166136261;
  for (var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function panOf(h){ return (((h >>> 9) % 1000) / 1000 - 0.5) * 1.3; }

function nextSolid(toks, i){
  for (var j = i + 1; j < toks.length; j++){ var t = toks[j].type; if (t !== "space") return toks[j]; }
  return null;
}
function prevSolid(toks, i){
  for (var j = i - 1; j >= 0; j--){ if (toks[j].type !== "space") return toks[j]; }
  return null;
}
function isKeyword(toks, i){
  var word = toks[i].text;
  if (!KEYWORDS.has(word)) return false;
  if (!CONTEXTUAL_KEYWORDS.has(word)) return true;
  var next = nextSolid(toks, i);
  return !!next && (next.type === "word" || next.type === "string" || next.text === "{" || next.text === ";");
}

function build(raw){
  if (raw.length > MAX_CODE_LENGTH) return null;
  var src = raw.replace(/\r\n?/g, "\n");
  var toks = tokenize(src), unit = indentUnit(src);
  var ev = [], bars = [], brace = 0, indent = 0, lineStart = true, blank = true;
  var names = new Set(), maxDepth = 0, steps = 0, notes = 0, truncated = false;
  var operatorStep = -1, stackedOperators = 0;
  function push(e){
    if (ev.length >= MAX_EVENTS){ truncated = true; return; }
    e.pos = steps;
    ev.push(e); steps += e.delta;
    if (e.kind !== "rest") notes++;
    if (e.kind === "lead" || e.kind === "call"){
      var b = Math.floor(e.pos / BAR);
      (bars[b] = bars[b] || []).push(e);
    }
  }
  toks.forEach(function(tk, i){
    var t = tk.type, x = tk.text;
    if (t === "newline"){ push({kind:"rest", delta: blank ? 1 : 0.5, tok:null}); lineStart = true; blank = true; indent = 0; return; }
    if (t === "space"){ if (lineStart) indent = Math.round(widthOf(x) / unit); return; }
    lineStart = false; blank = false;
    var depth = Math.min(6, Math.max(brace, indent));
    if (depth > maxDepth) maxDepth = depth;
    var h = hash(x);
    if (t === "comment"){ tk.cls = "com"; push({kind:"bell", h:h, delta:2, tok:i, depth:depth}); }
    else if (t === "string"){ tk.cls = "str"; push({kind:"arp", h:h, len:x.length, delta:1, tok:i, depth:depth}); }
    else if (t === "number"){ tk.cls = "num"; push({kind:"marimba", h:h, delta:0.5, tok:i, depth:depth}); }
    else if (t === "word"){
      if (CONTROL.has(x)){ tk.cls = "ctrl"; push({kind:"kick", delta:1, tok:i, depth:depth}); }
      else if (isKeyword(toks, i)){ tk.cls = "kw"; push({kind:"bass", h:h, delta:1, tok:i, depth:depth}); }
      else {
        names.add(x);
        var nx = nextSolid(toks, i), px = prevSolid(toks, i);
        // A capitalized name before "(" is a call, such as C# ContainsKey(), unless it follows "new".
        var isCall = nx && nx.text === "(" && !(px && px.text === "new");
        if (isCall){ tk.cls = "call"; push({kind:"call", h:h, delta:1, tok:i, depth:depth}); }
        else if (/^[A-Z][a-z0-9]/.test(x)){ tk.cls = "type"; push({kind:"type", h:h, delta:1, tok:i, depth:depth}); }
        else { tk.cls = "name"; push({kind:"lead", h:h, delta:1, tok:i, depth:depth}); }
      }
    }
    else if (t === "punct"){
      tk.cls = "punct";
      if (x === "{") brace++;
      if (x === "}") brace = Math.max(0, brace - 1);
      push({kind:"hat", accent: x === "{" || x === "}", delta:0.5, tok:i, depth:depth});
    }
    else if (t === "op"){
      tk.cls = "op";
      // Operators take no time, so a long run of them would all sound at one instant.
      if (steps !== operatorStep){ operatorStep = steps; stackedOperators = 0; }
      if (++stackedOperators > MAX_STACKED_OPERATORS) return;
      var perc = x.indexOf("=") >= 0 ? "rim" : (/^[+\-*\/%]+$/.test(x) ? "shaker" : (x === "." || x === "?." ? "tick" : "rim2"));
      push({kind:"perc", perc:perc, delta:0, tok:i, depth:depth});
    }
  });
  var score = {toks:toks, ev:ev, bars:bars, names:names.size, maxDepth:maxDepth, steps:steps, notes:notes, truncated:truncated};
  if (toks[0]?.text === JINGLE_HEADER){
    return buildWrittenScore(src, score) || score;
  }
  return score;
}

function buildWrittenScore(src, score){
  // Read the literal score table without evaluating the surrounding Python.
  var opening = /^score[ \t]*=[ \t]*\(\n/m.exec(src);
  if (!opening) return null;
  var offset = opening.index + opening[0].length;
  var closing = /^\)[ \t]*(?:\n|$)/gm;
  closing.lastIndex = offset;
  var end = closing.exec(src);
  if (!end) return null;
  var body = src.slice(offset, end.index);
  var events = [], token = 0, tokenOffset = 0, steps = 0, lastBass = null, truncated = false, missingComma = false;
  function numberTokenAt(at){
    while (tokenOffset < at && token < score.toks.length) tokenOffset += score.toks[token++].text.length;
    return tokenOffset === at && score.toks[token]?.type === "number" ? token : -1;
  }
  for (var line of body.split("\n")){
    var start = offset;
    offset += line.length + 1;
    if (/^\s*(?:#.*)?$/.test(line)) continue;
    // Python allows the comma after the last row only.
    var row = /^\s*\((\d{1,2}),\s*(\d{1,3}),\s*(\d{1,3})\)(,?)\s*(?:#.*)?$/.exec(line);
    if (!row || missingComma) return null;
    missingComma = !row[4];
    var bass = Number(row[1]), midi = Number(row[2]), ticks = Number(row[3]);
    if (bass < 24 || bass > 59 || midi > 127 || ticks < 1) return null;
    if (events.length === MAX_EVENTS){ truncated = true; break; }
    var bassTok = numberTokenAt(start + line.indexOf("(") + 1);
    var pitchTok = numberTokenAt(start + line.indexOf(row[2], line.indexOf(",") + 1));
    if (bassTok < 0 || pitchTok < 0) return null;

    var event = {kind:"score-note", pos:steps, delta:ticks / 2, tok:midi ? pitchTok : bassTok,
      bassTok:bassTok, midi:midi, bass:bass, startsBass:bass !== lastBass};
    lastBass = bass;
    events.push(event);
    steps += event.delta;
  }
  if (!events.length) return null;
  events.forEach(function(event){
    score.toks[event.bassTok].cls = "kw";
    if (event.midi) score.toks[event.tok].cls = "name";
  });
  return Object.assign(score, {
    arrangement:"jingle", ev:events, steps:steps, notes:events.length,
    truncated:truncated
  });
}

/* ---------- music styles ---------- */
var STYLES = {
  ambient: {
    name:"ambient", bpm:96, swing:0, scale:[0,2,4,7,9], root:57,
    wave:"triangle", lead:0.095, bassWave:"sine", bassPeak:0.16,
    subPeak:0.14, padWave:"triangle", pad:0.042, padCut:1200, wet:0.68, dly:0.22
  },
  piano: {
    name:"piano", bpm:88, swing:0.08, scale:[0,2,4,5,7,9,11], root:60,
    wet:0.24, dly:0
  }
};

var F_MINOR = {root:53, scale:[0,2,3,5,7,8,10]};
var JINGLE_BPM = 132;

var ORCHESTRA_SECTIONS = [
  ["Melody", ["name", "call", "str", "num"]],
  ["Rhythm", ["ctrl", "punct", "op"]],
  ["Texture", ["type", "kw", "com", "pad"]]
];
var JINGLE_ORCHESTRA_SECTIONS = [
  ["Melody", ["name"]],
  ["Rhythm", ["op"]],
  ["Texture", ["kw", "pad"]]
];
var ORCHESTRA_VOICES = {
  ambient: {
    name:["Synth lead", "Each variable name gets a note and a spot in the stereo field."],
    call:["Electric piano", "Function calls play soft electric piano notes."],
    str:["Arpeggios", "Longer strings unfold into longer runs."],
    num:["Marimba", "Numbers play little wooden notes."],
    ctrl:["Kick drum", "If, for, and return play the kick and briefly soften the harmony."],
    punct:["Hi-hat", "Brackets and semicolons tap out the beat."],
    op:["Little percussion", "Operators tap, shake, or click."],
    type:["Handpan", "Types and classes play soft, resonant chords."],
    kw:["Bass", "Keywords like class, public, and int play notes from the current chord."],
    com:["Bell", "Comments ring out like a small bell."],
    pad:["Harmony", "A soft pad plays chords that follow the melody."]
  },
  jingle: {
    name:["Grand piano", "The MIDI pitches in the score play the tune."],
    op:["Sleigh bells", "Soft jingles fall between the beats."],
    kw:["Bass notes", "Low notes keep the tune moving."],
    pad:["Soft chords", "Warm chords accompany the melody."]
  },
  piano: {
    name:["Right-hand melody", "Each variable name has its own little motif."],
    call:["Piano answers", "Function calls play two-note replies."],
    str:["Arpeggios", "Strings unfold into gently rolled notes."],
    num:["Staccato notes", "Numbers play short, bright taps."],
    ctrl:["Left-hand accents", "Control flow brings out a lower piano note."],
    punct:["Light taps", "Brackets and semicolons mark the time softly."],
    op:["Grace notes", "Operators add quiet notes around the melody."],
    type:["Chord shapes", "Types and classes play compact, rolled chords."],
    kw:["Bass notes", "Keywords add notes from the lower register."],
    com:["Soft intervals", "Comments leave space for a ringing pair of notes."],
    pad:["Left-hand harmony", "Bass notes and chords follow the melody."]
  }
};
function mtof(m){ return 440 * Math.pow(2, (m - 69) / 12); }
function inRange(m, lo, hi){ while (m > hi) m -= 12; while (m < lo) m += 12; return m; }

function swingStep(step, style){
  var eighth = step % 2;
  return step + style.swing * (1 - Math.abs(1 - eighth));
}

// The 1.26 MB sample bank loads only when Piano is first needed. A classic
// script, unlike fetch(), also works when index.html is opened from disk.
var PIANO_SAMPLES_URL = new URL("piano-samples.js", document.currentScript.src).href;
var pianoScriptPromise = null, pianoBankPromise = null;
function loadPianoScript(){
  if (window.LEITMOTIF_PIANO) return Promise.resolve(window.LEITMOTIF_PIANO);
  if (!pianoScriptPromise){
    pianoScriptPromise = new Promise(function(resolve, reject){
      var script = document.createElement("script");
      script.src = PIANO_SAMPLES_URL;
      script.onload = function(){
        var source = window.LEITMOTIF_PIANO;
        if (source && source.length) resolve(source);
        else reject(new Error("Piano sample bank unavailable"));
      };
      script.onerror = function(){
        script.remove();
        reject(new Error("Could not load " + PIANO_SAMPLES_URL));
      };
      document.head.appendChild(script);
    }).catch(function(error){
      pianoScriptPromise = null;
      throw error;
    });
  }
  return pianoScriptPromise;
}

// Decode once at the WAV sample rate, so an exported file doesn't depend on
// whether live playback or export loaded the samples first.
function loadPiano(){
  if (!pianoBankPromise){
    pianoBankPromise = loadPianoScript().then(function(source){
      var decoder = new OfflineAudioContext(1, 1, WAV_SAMPLE_RATE);
      return Promise.all(source.map(async function(entry){
        var binary = atob(entry[1]);
        var bytes = Uint8Array.from(binary, function(char){ return char.charCodeAt(0); });
        return {midi:entry[0], buffer:await decoder.decodeAudioData(bytes.buffer)};
      }));
    }).catch(function(error){
      pianoBankPromise = null;
      throw error;
    });
  }
  return pianoBankPromise;
}

/* ---------- audio engine ---------- */
function createAudioEngine(a, monitor){
  var score = null, bus = null, analyser = null, style = STYLES.ambient;
  var spectrogramAnalyser = null;
  var chordCache = [], pianoBank = null;

  /* ---------- harmony ---------- */
  function scaleLen(){ return style.scale.length; }
  function deg2midi(deg){
    var n = scaleLen(), octave = Math.floor(deg / n), index = ((deg % n) + n) % n;
    return style.root + 12 * octave + style.scale[index];
  }
  function melDeg(e){ return (e.h % (scaleLen() * 2)) + e.depth; }
  // A bar without melody that has repeated one chord moves through this many chords.
  var STUCK_CHORD_CYCLE = 4;
  function chordOrder(n){ return n === 7 ? [0,5,3,2,4,6,1] : [0,3,1,4,2]; }
  function goodChord(r){ var n = scaleLen(); return n !== 7 || deg2midi(r + 4) - deg2midi(r) === 7; }
  function pickChord(b, prev, stuck){
    var n = scaleLen(), order = chordOrder(n).filter(goodChord), mel = score.bars[b] || [];
    if (!mel.length){
      if (prev === null) return 0;
      if (!stuck) return prev;
      // Cycle through the strongest chords only, at the front of the preference order.
      return order[(order.indexOf(prev) + 1) % Math.min(STUCK_CHORD_CYCLE, order.length)];
    }
    var degs = mel.map(function(e){ return ((melDeg(e) % n) + n) % n; });
    var best = 0, bestS = -1e9;
    order.forEach(function(r, idx){
      var tones = chordTones(r).map(function(degree){ return degree % n; }), s = 0;
      degs.forEach(function(d, j){ if (tones.indexOf(d) >= 0) s += (j === 0 ? 1.5 : 1); });
      if (r === prev) s += stuck ? -1.2 : 0.3;
      s -= idx * 0.05;
      if (s > bestS){ bestS = s; best = r; }
    });
    return best;
  }
  function chordFor(b){
    var L = chordCache;
    for (var i = L.length; i <= b; i++){
      var prev = i ? L[i - 1] : null, stuck = i >= 2 && L[i - 1] === L[i - 2];
      L[i] = pickChord(i, prev, stuck);
    }
    return L[b];
  }
  function chordTones(r){ return [r, r + 2, r + 4]; }

  function makeShaperCurve(k){
    var nS = 2048, c = new Float32Array(nS), norm = Math.tanh(k);
    for (var i = 0; i < nS; i++){ var x = i / (nS - 1) * 2 - 1; c[i] = Math.tanh(k * x) / norm; }
    return c;
  }

  function createGraph(){
    var comp = a.createDynamicsCompressor();
    comp.threshold.value = -18; comp.knee.value = 14; comp.ratio.value = 2.4; comp.attack.value = 0.018; comp.release.value = 0.32;
    var shaper = a.createWaveShaper(); shaper.curve = makeShaperCurve(0.85); shaper.oversample = "2x";
    var rumbleCut = a.createBiquadFilter(); rumbleCut.type = "highpass"; rumbleCut.frequency.value = 24; rumbleCut.Q.value = 0.7;
    var warmth = a.createBiquadFilter(); warmth.type = "lowshelf"; warmth.frequency.value = 105; warmth.gain.value = 2;
    var master = a.createGain(); master.gain.value = 0.7;
    master.connect(rumbleCut); rumbleCut.connect(warmth); warmth.connect(shaper); shaper.connect(comp);
    if (monitor){
      analyser = a.createAnalyser(); analyser.fftSize = 128; analyser.smoothingTimeConstant = 0.82; analyser.minDecibels = -90; analyser.maxDecibels = -16;
      spectrogramAnalyser = a.createAnalyser();
      spectrogramAnalyser.fftSize = 8192;
      spectrogramAnalyser.smoothingTimeConstant = 0.08;
      spectrogramAnalyser.minDecibels = SPECTROGRAM_MIN_DB;
      spectrogramAnalyser.maxDecibels = SPECTROGRAM_MAX_DB;
      comp.connect(analyser);
      analyser.connect(spectrogramAnalyser);
      spectrogramAnalyser.connect(a.destination);
    } else comp.connect(a.destination);

    // reverb: pre-delay, darkening stereo tail, low cut on the return
    var revIn = a.createGain();
    var pre = a.createDelay(0.1); pre.delayTime.value = 0.035;
    var conv = a.createConvolver();
    var len = Math.floor(a.sampleRate * 4.8), ir = a.createBuffer(2, len, a.sampleRate);
    for (var c = 0; c < 2; c++){
      var d = ir.getChannelData(c), y = 0;
      for (var i = 0; i < len; i++){
        var p = i / len, k = 0.85 - 0.75 * p;
        y += k * ((Math.random() * 2 - 1) - y);
        d[i] = y * Math.pow(1 - p, 2.15);
      }
    }
    conv.buffer = ir;
    var revHp = a.createBiquadFilter(); revHp.type = "highpass"; revHp.frequency.value = 150;
    var revLp = a.createBiquadFilter(); revLp.type = "lowpass"; revLp.frequency.value = 6500;
    revIn.connect(pre); pre.connect(conv); conv.connect(revHp); revHp.connect(revLp); revLp.connect(master);

    // ping-pong delay
    var dlyIn = a.createGain();
    var dL = a.createDelay(2), dR = a.createDelay(2);
    var fbL = a.createGain(), fbR = a.createGain(), dlf = a.createBiquadFilter();
    fbL.gain.value = 0.34; fbR.gain.value = 0.34;
    dlf.type = "lowpass"; dlf.frequency.value = 2200;
    var outL = a.createGain(), outR = a.createGain(); outL.gain.value = 0.65; outR.gain.value = 0.65;
    dlyIn.connect(dlf); dlf.connect(dL);
    dL.connect(fbL); fbL.connect(dR); dR.connect(fbR); fbR.connect(dL);
    var pL = a.createStereoPanner(), pR = a.createStereoPanner(); pL.pan.value = -0.85; pR.pan.value = 0.85;
    dL.connect(outL); outL.connect(pL); pL.connect(master);
    dR.connect(outR); outR.connect(pR); pR.connect(master);

    var noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate);
    var nd = noiseBuf.getChannelData(0);
    for (var j = 0; j < nd.length; j++) nd[j] = Math.random() * 2 - 1;
    return {master:master, revIn:revIn, dlyIn:dlyIn, dL:dL, dR:dR, noiseBuf:noiseBuf};
  }

  var graph = createGraph();

  // The first call sets the echo time outright; later tempo changes glide to it.
  var delaySet = false;
  function setDelayTime(sd){
    var tsec = Math.min(1.9, sd * 1.5), now = a.currentTime;
    [[graph.dL, tsec], [graph.dR, Math.min(1.95, tsec * 1.025)]].forEach(function(line){
      if (delaySet) line[0].delayTime.setTargetAtTime(line[1], now, 0.05);
      else line[0].delayTime.setValueAtTime(line[1], now);
    });
    delaySet = true;
  }

  function makeBus(){
    var md = style;
    var b = {dry:a.createGain(), wet:a.createGain(), dly:a.createGain(), pad:a.createGain(), padWet:a.createGain(), low:a.createGain()};
    b.dry.gain.value = 0.94; b.wet.gain.value = md.wet; b.dly.gain.value = md.dly;
    b.pad.gain.value = 1; b.padWet.gain.value = 0.72; b.low.gain.value = 0.9;
    b.dry.connect(graph.master); b.wet.connect(graph.revIn); b.dly.connect(graph.dlyIn);
    b.pad.connect(b.dry); b.pad.connect(b.padWet); b.padWet.connect(b.wet);
    b.low.connect(graph.master);
    b.duckAt = -Infinity;
    return b;
  }

  // a voice output: gain (for the envelope) -> optional panner -> dry / reverb / delay sends
  function out(wet, dly, pan, toPad){
    var g = a.createGain(); g.gain.value = 0;
    var node = g;
    if (pan){ var p = a.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); node = p; }
    node.connect(toPad ? bus.pad : bus.dry);
    if (wet && !toPad){
      if (wet === true) node.connect(bus.wet);
      else { var w = a.createGain(); w.gain.value = wet; node.connect(w); w.connect(bus.wet); }
    }
    if (dly){
      if (dly === true) node.connect(bus.dly);
      else { var dg = a.createGain(); dg.gain.value = dly; node.connect(dg); dg.connect(bus.dly); }
    }
    return g;
  }
  function env(g, t, peak, attack, end){
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, end);
  }
  function osc(type, freq, t, end, dest, detune){
    var o = a.createOscillator(); o.type = type; o.frequency.value = freq;
    if (detune) o.detune.value = detune;
    o.connect(dest); o.start(t); o.stop(end + 0.05);
    return o;
  }
  function noise(t, end, dest){
    var s = a.createBufferSource(); s.buffer = graph.noiseBuf;
    s.connect(dest); s.start(t, Math.random() * 0.5); s.stop(end + 0.03);
    return s;
  }
  // When a kick lands while the previous duck is still recovering, end that
  // recovery where it stands at the new kick. Otherwise its ramp would finish
  // within milliseconds and cut the new duck short.
  function duck(t, amount){
    if (!bus) return;
    var since = t - bus.duckAt;
    [[bus.pad.gain, 1 - amount, 1], [bus.low.gain, 0.58, 0.9]].forEach(function(level){
      var param = level[0], low = level[1], high = level[2];
      if (since < DUCK_SECONDS - 0.001){
        param.linearRampToValueAtTime(low + (high - low) * since / DUCK_SECONDS, t);
        param.cancelScheduledValues(t + 0.0005);
      }
      param.setValueAtTime(low, t);
      param.linearRampToValueAtTime(high, t + DUCK_SECONDS);
    });
    bus.duckAt = t;
  }

  /* ---------- instruments ---------- */
  function vLead(m, t, dur, depth, pan){
    var md = style, g = out(true, true, pan), f = a.createBiquadFilter(), end = t + dur;
    f.type = "lowpass"; f.Q.value = 2.5;
    f.frequency.setValueAtTime(1900 + depth * 700, t);
    f.frequency.exponentialRampToValueAtTime(700 + depth * 260, t + Math.min(0.45, dur));
    f.connect(g);
    env(g, t, md.lead, 0.012, end);
    var lfo = a.createOscillator(), lg = a.createGain();
    lfo.frequency.value = 5.3; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(9, t + Math.min(dur, 0.4));
    lfo.connect(lg); lfo.start(t); lfo.stop(end + 0.05);
    [-8, 8].forEach(function(det){ var o = osc(md.wave, mtof(m), t, end, f, det); lg.connect(o.detune); });
  }
  function vSleighBell(t, accented){
    var mix = out(0.38, false, accented ? -0.27 : 0.27);
    mix.gain.value = accented ? 1 : 0.66;
    [[1160, 0.036, 0.19], [1752, 0.022, 0.12], [2596, 0.012, 0.08]].forEach(function(partial){
      var g = a.createGain(), end = t + partial[2];
      g.connect(mix); env(g, t, partial[1], 0.003, end);
      osc("sine", partial[0], t, end, g);
    });
  }
  function vEPiano(m, t, dur, pan, ring = Math.max(1.1, dur * 2.2)){
    var f0 = mtof(m), end = t + ring, g = out(0.7, true, pan);
    env(g, t, 0.2, 0.004, end);
    var car = osc("sine", f0, t, end, g);
    var mg = a.createGain();
    mg.gain.setValueAtTime(f0 * 2.4, t); mg.gain.exponentialRampToValueAtTime(f0 * 0.12, t + Math.min(0.6, ring));
    var mod = osc("sine", f0, t, end, mg); mg.connect(car.frequency);
    var tg = a.createGain(); tg.gain.setValueAtTime(0.05, t); tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    osc("sine", f0 * 7.1, t, t + 0.1, tg); tg.connect(g);
    void mod;
  }
  function vHandpanTone(m, t, dur, pan, level){
    var f0 = mtof(m), ring = Math.max(0.48, dur * 1.55), mix = out(0.38, false, pan);
    mix.gain.setValueAtTime(1, t);
    function partial(ratio, peak, length, detune){
      var g = a.createGain(), stop = t + ring * length;
      g.connect(mix); env(g, t, peak * level, 0.004, stop);
      osc("sine", f0 * ratio, t, stop, g, detune || 0);
    }
    partial(1, 0.075, 1, 0);
    partial(1, 0.022, 0.82, 3.5);
    partial(2.01, 0.018, 0.72, 0);
    partial(3.02, 0.009, 0.48, 0);
    partial(4.16, 0.004, 0.3, 0);
    var strike = a.createGain(); strike.connect(mix);
    env(strike, t, 0.018 * level, 0.001, t + 0.045);
    osc("sine", f0 * 0.5, t, t + 0.05, strike);
  }
  function vHandpanChord(ms, t, dur, pan){
    ms.forEach(function(m, i){
      var spread = i === 0 ? pan : pan + (i === 1 ? -0.16 : 0.16);
      vHandpanTone(m, t, dur, Math.max(-0.7, Math.min(0.7, spread)), i === 0 ? 1 : 0.62);
    });
  }
  function vBass(m, t, dur){
    var md = style, f = a.createBiquadFilter(), g = out(false, false, 0), end = t + dur;
    f.type = "lowpass"; f.frequency.value = 420; f.Q.value = 0.6; f.connect(g);
    env(g, t, md.bassPeak, 0.01, end);
    osc(md.bassWave, mtof(m), t, end, f);
    var sub = a.createGain(); sub.gain.value = 0.32; sub.connect(f);
    osc("sine", mtof(m - 12), t, end, sub);
  }
  function vDeepBass(m, t, dur){
    var md = style, end = t + dur + 0.55, g = a.createGain(), body = a.createGain(), f = a.createBiquadFilter();
    g.connect(bus.low);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(md.subPeak, t + Math.min(0.32, dur * 0.25));
    g.gain.setValueAtTime(md.subPeak, t + dur);
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    f.type = "lowpass"; f.frequency.value = 190; f.Q.value = 0.65; f.connect(g);
    body.gain.value = 0.24; body.connect(f);
    osc("sine", mtof(m), t, end, g);
    osc("triangle", mtof(m + 12), t, end, body, -4);
    osc("triangle", mtof(m + 12), t, end, body, 4);
  }
  function vPad(ms, t, dur){
    var md = style, end = t + dur + 1.2, g = out(false, false, 0, true), f = a.createBiquadFilter();
    f.type = "lowpass"; f.Q.value = 0.7;
    f.frequency.setValueAtTime(md.padCut * 0.42, t); f.frequency.linearRampToValueAtTime(md.padCut, t + dur * 0.62); f.frequency.linearRampToValueAtTime(md.padCut * 0.62, end);
    f.connect(g);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(md.pad, t + Math.min(1.1, dur * 0.35));
    g.gain.setValueAtTime(md.pad, t + dur); g.gain.linearRampToValueAtTime(0, end);
    ms.forEach(function(m, i){
      var basePan = i % 2 ? 0.62 : -0.62;
      [-8, 8].forEach(function(det, j){
        var level = a.createGain(); level.gain.value = 0.5;
        var p = a.createStereoPanner(); p.pan.value = Math.max(-0.9, Math.min(0.9, basePan + (j ? 0.12 : -0.12)));
        level.connect(p); p.connect(f);
        osc(md.padWave, mtof(m), t, end, level, det);
      });
      if (i < 3){
        var air = a.createGain(); air.gain.value = 0.08; air.connect(f);
        osc("sine", mtof(m + 12), t, end, air, i % 2 ? 3 : -3);
      }
    });
  }
  function vMarimba(m, t, pan){
    var f0 = mtof(m), g = out(0.5, false, pan);
    env(g, t, 0.2, 0.002, t + 0.7);
    osc("sine", f0, t, t + 0.7, g);
    var h = a.createGain(); h.gain.setValueAtTime(0.35, t); h.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    osc("sine", f0 * 4, t, t + 0.1, h); h.connect(g);
  }
  function vPluck(m, t, pan){
    var f = a.createBiquadFilter(), g = out(0.6, true, pan);
    f.type = "lowpass"; f.frequency.setValueAtTime(4200, t); f.frequency.exponentialRampToValueAtTime(900, t + 0.25); f.connect(g);
    env(g, t, 0.1, 0.003, t + 0.35);
    osc("triangle", mtof(m), t, t + 0.35, f); osc("square", mtof(m), t, t + 0.35, f, 5);
  }
  function vBell(m, t, pan){
    var g = out(1.2, true, pan), f0 = mtof(m);
    env(g, t, 0.1, 0.005, t + 2.2);
    osc("sine", f0, t, t + 2.2, g);
    var g2 = a.createGain(); g2.gain.value = 0.28; osc("sine", f0 * 2.76, t, t + 1.4, g2); g2.connect(g);
    var g3 = a.createGain(); g3.gain.value = 0.12; osc("sine", f0 * 5.4, t, t + 0.6, g3); g3.connect(g);
  }
  function vKick(t){
    var g = out(false, false, 0), end = t + 0.38;
    env(g, t, 0.95, 0.003, end);
    var o = a.createOscillator(); o.type = "sine";
    o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(44, t + 0.12);
    o.connect(g); o.start(t); o.stop(end + 0.05);
    var cg = out(false, false, 0); env(cg, t, 0.12, 0.001, t + 0.012);
    noise(t, t + 0.015, cg);
    duck(t, 0.65);
  }
  function vHat(t, accent){
    var d = accent ? 0.09 : 0.05;
    var f = a.createBiquadFilter(), g = out(false, false, 0.25);
    f.type = "highpass"; f.frequency.value = 7000; f.connect(g);
    env(g, t, accent ? 0.11 : 0.055, 0.002, t + d);
    noise(t, t + d, f);
  }
  function vPerc(kind, t){
    if (kind === "rim" || kind === "rim2"){
      var lvl = kind === "rim" ? 0.13 : 0.07;
      var f = a.createBiquadFilter(), g = out(0.4, false, -0.2);
      f.type = "bandpass"; f.frequency.value = 1700; f.Q.value = 4; f.connect(g);
      env(g, t, lvl, 0.001, t + 0.05);
      noise(t, t + 0.06, f);
      var tg = out(0.3, false, -0.2); env(tg, t, lvl * 0.8, 0.001, t + 0.04);
      osc("sine", 820, t, t + 0.05, tg);
    } else if (kind === "shaker"){
      var fs = a.createBiquadFilter(), gs = out(0.3, false, 0.35);
      fs.type = "highpass"; fs.frequency.value = 5500; fs.connect(gs);
      gs.gain.setValueAtTime(0, t); gs.gain.linearRampToValueAtTime(0.05, t + 0.015); gs.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      noise(t, t + 0.1, fs);
    } else {
      var gt = out(0.2, false, 0.3); env(gt, t, 0.035, 0.001, t + 0.025);
      osc("sine", 2600, t, t + 0.03, gt);
    }
  }
  function vPiano(midi, t, hold, level, pan){
    var sample = pianoBank.reduce(function(nearest, candidate){
      return Math.abs(candidate.midi - midi) < Math.abs(nearest.midi - midi) ? candidate : nearest;
    });
    var source = a.createBufferSource(), g = out(0.5, false, pan || 0);
    source.buffer = sample.buffer;
    source.playbackRate.value = Math.pow(2, (midi - sample.midi) / 12);
    source.connect(g);
    var release = Math.min(0.58, 0.18 + hold * 0.42);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level, t + 0.004);
    g.gain.setValueAtTime(level, t + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + hold + release);
    source.start(t);
    source.stop(t + hold + release);
  }

  function pianoNotes(voice, pitches, t, hold, level, spacing = 0){
    var volume = level / Math.sqrt(pitches.length);
    return pitches.map(function(midi, index){
      var offset = index * spacing;
      vPiano(midi, t + offset, hold, volume, Math.max(-0.38, Math.min(0.38, (midi - 60) * 0.012)));
      return {voice:voice, midi:midi, dur:hold, offset:offset};
    });
  }

  function playPianoHarmony(step, tones, t, sd){
    if (step !== 0 && step !== 8) return [];
    var bass = inRange(deg2midi(step === 0 ? tones[0] : tones[2]), 36, 47);
    var chord = tones.map(function(degree){ return inRange(deg2midi(degree), 48, 59); });
    return pianoNotes("pad", [bass].concat(chord), t, sd * 2.1, step === 0 ? 0.25 : 0.17, 0.042);
  }

  function playPianoEvent(e, t, sd, tones){
    var top = e.h === undefined ? 0 : inRange(deg2midi(melDeg(e)), 60, 83);
    switch (e.kind){
      case "lead": return pianoNotes("name", [top], t, sd * 1.25, 0.43);
      case "call": {
        // Answer a fifth up when the fifth is in the scale, otherwise a fourth.
        var fifth = ((top + 7 - style.root) % 12 + 12) % 12;
        return pianoNotes("call", [top, top + (style.scale.includes(fifth) ? 7 : 5)], t, sd, 0.34, 0.028);
      }
      case "type": {
        var lower = inRange(deg2midi(tones[0]), top - 12, top - 1);
        var third = inRange(deg2midi(tones[1]), top - 12, top - 1);
        var chord = pianoNotes("type", [lower, third, top], t, sd * 1.35, 0.4, 0.024);
        return [chord[2], chord[0], chord[1]];
      }
      case "bass": return pianoNotes("kw", [inRange(deg2midi(tones[e.h % 3]), 43, 55)], t, sd * 0.9, 0.22);
      case "kick": return pianoNotes("ctrl", [inRange(deg2midi(tones[0]), 37, 48)], t, sd * 0.8, 0.36);
      case "hat": return pianoNotes("punct", [inRange(deg2midi(tones[e.accent ? 1 : 2]), 65, 77)], t, sd * 0.27, e.accent ? 0.16 : 0.09);
      case "perc": return pianoNotes("op", [inRange(deg2midi(tones[e.perc === "rim" ? 0 : 2]), 71, 83)], t, sd * 0.22, 0.095);
      case "arp": {
        var count = Math.max(3, Math.min(8, Math.round(e.len / 4)));
        var pitches = Array.from({length:count}, function(_, i){
          return inRange(deg2midi(tones[i % 3] + Math.floor(i / 3) * scaleLen()), 60, 88);
        });
        return pianoNotes("str", pitches, t, sd * 0.8, 0.24 * Math.sqrt(count), sd * 0.48);
      }
      case "marimba": return pianoNotes("num", [inRange(top, 69, 85)], t, sd * 0.4, 0.25);
      case "bell": {
        var index = e.h % 3;
        return pianoNotes("com", [inRange(deg2midi(tones[index]), 60, 72), inRange(deg2midi(tones[(index + 1) % 3]), 72, 83)], t, sd * 1.85, 0.19, 0.14);
      }
    }
    return [];
  }

  // The sixteenth-note clock drives the current style's accompaniment.
  function playHarmony(i, t, sd){
    if (score.arrangement === "jingle"){
      if (i % 4 !== 2) return [];
      vSleighBell(t, i % 8 === 2);
      return [{voice:"op", lane:"top2"}];
    }
    var s = i % 16, b = Math.floor(i / 16), notes = [];
    if (s !== 0 && (style.name !== "piano" || s !== 8)) return notes;
    var r = chordFor(b), tones = chordTones(r);
    if (style.name === "piano") return playPianoHarmony(s, tones, t, sd);
    var rootM = inRange(deg2midi(r), 33, 44);

    var barDur = BAR * sd;
    var voicing = tones.map(deg2midi).map(function(m){ return inRange(m, 55, 72); });
    voicing.push(inRange(deg2midi(r), 45, 56));
    vPad(voicing, t, barDur);
    voicing.forEach(function(m){ notes.push({voice:"pad", midi:m, dur:barDur}); });
    vDeepBass(rootM, t, barDur);
    notes.push({voice:"kw", midi:rootM, dur:barDur});
    return notes;
  }

  function playJingleEvent(e, t, sd){
    var notes = [], piano = style.name === "piano";
    if (e.midi){
      var hold = e.delta * sd * 0.82;
      if (piano) notes = pianoNotes("name", [e.midi], t, hold, 0.38);
      else {
        vEPiano(e.midi, t, hold, 0, hold + 0.32);
        notes.push({voice:"name", midi:e.midi, dur:hold});
      }
    }
    if (e.pos % (BAR / 2) === 0 || e.startsBass){
      var bass = (e.pos % BAR === 0 || e.startsBass) ? e.bass : e.bass - 5;
      var chord = [0, 4, 7].map(function(interval){ return inRange(e.bass + interval, 48, 59); });
      chord.sort(function(a, b){ return a - b; });
      var duration = Math.max(2.1, Math.min(BAR, e.delta * 0.86)) * sd;
      if (piano){
        notes.push(...pianoNotes("kw", [inRange(bass, 36, 47)], t, duration, 0.21));
        notes.push(...pianoNotes("pad", chord, t, duration, 0.18, 0.03));
      } else {
        vDeepBass(bass - 12, t, duration);
        vPad(chord, t, duration);
        notes.push({voice:"kw", midi:bass - 12, dur:duration});
        chord.forEach(function(midi){ notes.push({voice:"pad", midi:midi, dur:duration}); });
      }
    }
    return notes;
  }

  function playEvent(e, t, sd){
    if (e.kind === "score-note"){
      return playJingleEvent(e, t, sd);
    }
    var n = scaleLen();
    var r = chordFor(Math.floor(e.pos / BAR)), tones = chordTones(r);
    if (style.name === "piano") return playPianoEvent(e, t, sd, tones);
    switch (e.kind){
      case "lead": {
        var m = deg2midi(melDeg(e));
        vLead(m, t, sd * 1.8, e.depth, panOf(e.h));
        return [{voice:"name", midi:m, dur:sd * 1.8}];
      }
      case "call": {
        var mc = deg2midi(melDeg(e));
        vEPiano(mc, t, sd * 1.8, -panOf(e.h));
        return [{voice:"call", midi:mc, dur:sd * 1.8}];
      }
      case "type": {
        var top = deg2midi(melDeg(e));
        var ms = [top, inRange(deg2midi(tones[0]), top - 12, top - 1), inRange(deg2midi(tones[2]), top - 12, top - 1)];
        var typeDur = sd * 0.95;
        vHandpanChord(ms, t, typeDur, panOf(e.h) * 0.25);
        return ms.map(function(x){ return {voice:"type", midi:x, dur:typeDur}; });
      }
      case "bass": {
        var mb = inRange(deg2midi(tones[e.h % 3]), 33, 46);
        vBass(mb + 12, t, sd * 1.8);
        return [{voice:"kw", midi:mb + 12, dur:sd * 1.8}];
      }
      case "kick":
        vKick(t);
        return [{voice:"ctrl", lane:"bottom"}];
      case "hat":
        vHat(t, e.accent);
        return [{voice:"punct", lane:"top", accent:e.accent}];
      case "perc":
        vPerc(e.perc, t);
        return [{voice:"op", lane:"top2"}];
      case "arp": {
        var count = Math.max(3, Math.min(8, Math.round(e.len / 4)));
        return Array.from({length:count}, function(_, k){
          var midi = inRange(deg2midi(tones[k % 3] + Math.floor(k / 3) * n + n), 60, 88);
          var offset = k * sd / 2;
          vPluck(midi, t + offset, k % 2 ? 0.45 : -0.45);
          return {voice:"str", midi:midi, dur:sd * 0.45, offset:offset};
        });
      }
      case "marimba": {
        var mm2 = deg2midi(n * 2 + (e.h % n));
        vMarimba(mm2, t, panOf(e.h));
        return [{voice:"num", midi:mm2, dur:0.15}];
      }
      case "bell": {
        var ml = inRange(deg2midi(tones[e.h % 3]), 72, 86);
        vBell(ml, t, panOf(e.h) * 0.6);
        return [{voice:"com", midi:ml, dur:1.2}];
      }
    }
    return [];
  }

  function begin(newScore, sd, newStyle, samples){
    score = newScore;
    style = newStyle;
    if (newStyle.name === "ambient" && score.toks[0]?.text === "# Leitmotif: F minor"){
      style = Object.assign({}, newStyle, F_MINOR);
    }
    pianoBank = samples;
    chordCache = [];
    bus = makeBus();
    setDelayTime(sd);
  }

  function fadeOut(){
    var now = a.currentTime, old = bus;
    [old.dry, old.wet, old.dly, old.pad, old.low].forEach(function(g){
      g.gain.cancelScheduledValues(now);
      g.gain.setValueAtTime(g.gain.value, now);
      g.gain.setTargetAtTime(0, now, 0.04);
    });
    setTimeout(function(){
      [old.dry, old.wet, old.dly, old.pad, old.padWet, old.low].forEach(function(g){ g.disconnect(); });
    }, 3000);
  }

  return {analyser:analyser, spectrogramAnalyser:spectrogramAnalyser, begin:begin, playEvent:playEvent,
    playHarmony:playHarmony, setDelayTime:setDelayTime, fadeOut:fadeOut};
}

/* ---------- page elements and shared state ---------- */
// Declare everything the functions below read before any of them can run.
var a = null, liveEngine = null, spectrumData = null;
var tempo = document.getElementById("tempo"), tempoOut = document.getElementById("tempoOut");
var defaultTempo = null;
var styleControl = document.getElementById("musicStyle"), playbackStyle = STYLES.ambient;
var styleLabel = document.getElementById("styleLabel"), styleMenu = document.getElementById("styleMenu");
var styleOptions = Array.from(styleMenu.querySelectorAll("[data-style-option]")), styleName = "ambient";
var orchestra = document.getElementById("orchestra"), orchestraKey = null;
var playing = false, current = null, evPos = 0, nextTime = 0, timer = null, scoreEndAt = null, visQueue = [], roll = [], tokenTargets = [], lit = null, loopOn = false, clockTime = 0, clockIdx = 0;
var quietSince = null, lastMotifNotes = new Map(), motifCue = null;
var playBtn = document.getElementById("play"), codeEl = document.getElementById("code");
var editorStatus = document.getElementById("editorStatus"), lastEditorText = "";
var editCodeHint = codeEl.dataset.hint;
var useHighlights = !!(window.CSS && CSS.highlights && window.Highlight);
var rollEmpty = document.getElementById("rollEmpty"), rollCue = document.getElementById("rollCue");
var themeToggle = document.getElementById("themeToggle"), root = document.documentElement;
var clearCodeBtn = document.getElementById("clearCode"), snow = document.getElementById("snow");
var christmasBackdrop = document.getElementById("christmasBackdrop");
var saveWavBtn = document.getElementById("saveWav"), transportStatus = document.getElementById("transportStatus");
var transportStatusTimer = null, pianoLoading = false, idleSuspendTimer = null;
var canvas = document.getElementById("roll"), g2d = canvas.getContext("2d"), cssW = 0, cssH = 0, colors = {};
var visualizationButtons = document.querySelectorAll("[data-visualization]"), visualization = "spectrogram";
var visualizationLabel = document.getElementById("visualizationLabel");
var visualizationLabels = {spectrogram:"Live spectrogram", "piano-roll":"Piano Roll", notes:"Live musical staff"};
var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
var spectrumCanvas = document.getElementById("spectrum"), spectrum2d = spectrumCanvas.getContext("2d"), spectrumW = 0, spectrumH = 0;
var spectrumBars = new Float32Array(24);
var spectrogram = null;
var spectrogramPalette = createSpectrogramPalette();
var highlightFrame = null, largeRefreshTimer = null, composing = false, draggingInEditor = false;
var undoClearBtn = document.getElementById("undoClear"), restoreCodeBtn = document.getElementById("restoreCode");
var exampleCode = null, savedCode = null, clearedCode = null;
var focusHint = document.getElementById("focusHint");
var focusHintTimer = null;

/* ---------- transport ---------- */
function stepDur(){ return 60 / Number(tempo.value) / 2; }
function selectedStyle(){ return STYLES[styleName]; }
function setScoreTempo(style, score){
  var bpm = score.arrangement === "jingle" ? JINGLE_BPM : style.bpm;
  if (bpm === defaultTempo) return;
  defaultTempo = bpm;
  tempo.value = bpm;
  tempoOut.textContent = tempo.value;
}
function renderOrchestra(style, score){
  var arrangement = score.arrangement, jingle = arrangement === "jingle";
  var key = jingle ? "jingle-" + style.name : style.name;
  if (key === orchestraKey) return;
  var parts = ORCHESTRA_VOICES[arrangement || style.name];
  var sections = jingle ? JINGLE_ORCHESTRA_SECTIONS : ORCHESTRA_SECTIONS;
  var fragment = document.createDocumentFragment();
  sections.forEach(function(section){
    var card = document.createElement("div"), heading = document.createElement("h3"), list = document.createElement("ul");
    card.className = "orchestra-section";
    heading.textContent = section[0];
    section[1].forEach(function(voice){
      var row = document.createElement("li"), mark = document.createElement("span");
      var copy = document.createElement("span"), label = document.createElement("span"), detail = document.createElement("span");
      row.className = "orchestra-voice";
      row.dataset.voice = voice;
      mark.className = "voice-mark";
      mark.setAttribute("aria-hidden", "true");
      label.className = "voice-name";
      label.textContent = jingle && voice === "name" && style.name === "ambient" ? "Electric piano" : parts[voice][0];
      detail.className = "voice-detail";
      detail.textContent = parts[voice][1];
      copy.append(label, detail);
      row.append(mark, copy);
      list.append(row);
    });
    card.append(heading, list);
    fragment.append(card);
  });
  orchestra.replaceChildren(fragment);
  orchestraKey = key;
}
function applyStyle(score, requestedStyle = styleName){
  var previousStyle = styleName;
  styleName = requestedStyle;
  styleOptions.forEach(function(option){
    var chosen = option.dataset.styleOption === styleName;
    option.setAttribute("aria-checked", String(chosen));
    if (chosen) styleLabel.textContent = option.querySelector(".style-option-label").textContent;
  });
  styleControl.setAttribute("aria-label", "Music style: " + styleLabel.textContent);
  styleControl.disabled = playing || pianoLoading;
  var style = selectedStyle();
  // Start downloading the samples as soon as Piano is chosen. Play reports failures.
  if (style.name === "piano") loadPianoScript().catch(function(){});
  setScoreTempo(style, score);
  renderOrchestra(style, score);
  if (styleName !== previousStyle) applyVisualization(styleName === "piano" ? "piano-roll" : "spectrogram");
  return style;
}

function chooseStyle(name){
  if (name !== styleName && Object.hasOwn(STYLES, name)){
    refreshEditor(undefined, name);
  }
}

function openStyleMenu(index){
  styleMenu.hidden = false;
  styleControl.setAttribute("aria-expanded", "true");
  styleOptions[index].focus();
}

function closeStyleMenu(restoreFocus){
  if (styleMenu.hidden) return;
  styleMenu.hidden = true;
  styleControl.setAttribute("aria-expanded", "false");
  if (restoreFocus) styleControl.focus();
}

styleControl.addEventListener("click", function(){
  if (styleMenu.hidden){
    openStyleMenu(styleOptions.findIndex(function(option){ return option.dataset.styleOption === styleName; }));
  } else closeStyleMenu(true);
});
styleControl.addEventListener("keydown", function(event){
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  event.preventDefault();
  openStyleMenu(event.key === "ArrowDown" ? 0 : styleOptions.length - 1);
});
styleMenu.addEventListener("keydown", function(event){
  var index = styleOptions.indexOf(document.activeElement), count = styleOptions.length;
  switch (event.key){
    case "ArrowDown": index = (index + 1) % count; break;
    case "ArrowUp": index = (index + count - 1) % count; break;
    case "Home": index = 0; break;
    case "End": index = count - 1; break;
    case "Escape": event.preventDefault(); closeStyleMenu(true); return;
    case "Tab":
      if (!event.altKey && !event.ctrlKey && !event.metaKey) closeStyleMenu(true);
      return;
    default: return;
  }
  event.preventDefault();
  styleOptions[index].focus();
});
styleOptions.forEach(function(option){
  option.addEventListener("click", function(){
    chooseStyle(option.dataset.styleOption);
    closeStyleMenu(true);
  });
});
function dismissStyleMenu(event){
  if (!styleControl.parentElement.contains(event.target)) closeStyleMenu(false);
}
document.addEventListener("pointerdown", dismissStyleMenu);
document.addEventListener("focusin", dismissStyleMenu);


function resolvedTheme(){
  return root.getAttribute("data-theme") || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
}

// Show a decorative glyph beside a button label without announcing the glyph.
function setButtonLabel(button, icon, label, iconClass){
  var mark = document.createElement("span");
  mark.setAttribute("aria-hidden", "true");
  if (iconClass) mark.className = iconClass;
  mark.textContent = icon;
  button.replaceChildren(mark, label);
}

// The label names the action, so the button does not also report a pressed state.
function updateThemeToggle(){
  var dark = resolvedTheme() === "dark";
  setButtonLabel(themeToggle, dark ? "☀" : "◐", dark ? " Light" : " Dark");
  themeToggle.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  setControlHint(themeToggle, dark ? "Use the light color scheme." : "Use the dark color scheme.");
}

themeToggle.addEventListener("click", function(){
  var next = resolvedTheme() === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  try { localStorage.setItem("leitmotif-theme", next); } catch (e) { void e; }
  updateThemeToggle();
  readColors(); draw(); drawSpectrum();
});

function schedule(){
  if (!playing) return;
  var ahead = a.currentTime + (document.hidden ? HIDDEN_SCHEDULE_AHEAD_SECONDS : SCHEDULE_AHEAD_SECONDS), sd = stepDur();
  while (evPos < current.ev.length && nextTime < ahead){
    var e = current.ev[evPos];
    var notes = e.kind === "rest" ? [] : liveEngine.playEvent(e, nextTime, sd);
    var motif = (e.kind === "lead" || e.kind === "call" || e.kind === "type") ? current.toks[e.tok].text : null;
    visQueue.push({t:nextTime, tok:e.tok, notes:notes, motif:motif});
    nextTime += (swingStep(e.pos + e.delta, playbackStyle) - swingStep(e.pos, playbackStyle)) * sd;
    evPos++;
  }
  var lastTok = evPos >= current.ev.length ? nextTime : Infinity;
  while (clockTime < ahead && clockTime < lastTok && clockIdx / 2 < current.steps){
    var hits = liveEngine.playHarmony(clockIdx, clockTime, sd);
    if (hits.length) visQueue.push({t:clockTime, tok:null, notes:hits});
    var clockStep = clockIdx / 2;
    clockIdx++;
    clockTime += (swingStep(clockStep + 0.5, playbackStyle) - swingStep(clockStep, playbackStyle)) * sd;
  }
  visQueue.sort(function(x, y){ return x.t - y.t; });
  if (evPos >= current.ev.length && scoreEndAt === null) scoreEndAt = nextTime;
  if (document.hidden) skipHiddenFrames(a.currentTime);
}

// Hidden tabs don't run animation frames, so frame() can neither drain the
// visual queue nor end playback. Skip the cues that have already sounded,
// and stop once the finale has had its full time to ring.
function skipHiddenFrames(now){
  var last = null;
  while (visQueue.length && visQueue[0].t <= now){
    var q = visQueue.shift();
    if (q.tok !== null) last = q.tok;
    if (q.motif) lastMotifNotes.set(q.motif, q.notes[0]);
  }
  if (last !== null) light(last);
  motifCue = null;
  if (scoreEndAt !== null && now - scoreEndAt >= FINALE_MAX_SECONDS) stop();
}

// Browsers can store typed line breaks as <br> or block elements, which
// textContent ignores. Read the editor the way it renders instead.
var BLOCK_ELEMENT = /^(?:DIV|P|LI)$/;
function readEditor(root, keepTrailingBreak){
  var text = "", segments = [];
  function visit(node){
    if (node.nodeType === Node.TEXT_NODE){
      segments.push({node:node, start:text.length});
      text += node.nodeValue;
    } else if (node.nodeName === "BR"){
      // A final <br> only keeps the empty last line open for the caret.
      if (keepTrailingBreak || node !== root.lastChild) text += "\n";
    } else if (node.nodeType === Node.ELEMENT_NODE || node.nodeType === Node.DOCUMENT_FRAGMENT_NODE){
      if (BLOCK_ELEMENT.test(node.nodeName) && text && !text.endsWith("\n")) text += "\n";
      for (var child = node.firstChild; child; child = child.nextSibling) visit(child);
    }
  }
  for (var child = root.firstChild; child; child = child.nextSibling) visit(child);
  return {text:text.replace(/\u00a0/g, " "), segments:segments};
}

function getCode(){ return readEditor(codeEl).text; }

function rangeTextLength(range){ return readEditor(range.cloneContents(), true).text.length; }

function showCodeLengthLimit(){
  editorStatus.textContent = "Use a snippet of " + MAX_CODE_LENGTH.toLocaleString("en-US") + " characters or fewer.";
}

function beautify(raw){
  var lines = raw.replace(/\r\n?/g, "\n").split("\n").map(function(line){
    var expanded = line.replace(/\t/g, "    "), end = expanded.length;
    while (end > 0 && expanded[end - 1] === " ") end--;
    return expanded.slice(0, end);
  });
  var indents = lines.filter(function(line){ return line.trim(); }).map(function(line){
    return (line.match(/^ */) || [""])[0].length;
  });
  var common = indents.length ? Math.min.apply(Math, indents) : 0;
  if (common) lines = lines.map(function(line){ return line.slice(Math.min(common, (line.match(/^ */) || [""])[0].length)); });
  return lines.join("\n");
}

function caretOffset(){
  var sel = window.getSelection();
  if (!sel || !sel.rangeCount || !codeEl.contains(sel.anchorNode)) return null;
  var range = sel.getRangeAt(0).cloneRange();
  range.selectNodeContents(codeEl);
  range.setEnd(sel.anchorNode, sel.anchorOffset);
  return rangeTextLength(range);
}

function restoreCaret(offset){
  if (offset === null) return;
  var walker = document.createTreeWalker(codeEl, NodeFilter.SHOW_TEXT), node, left = offset;
  while ((node = walker.nextNode())){
    if (left <= node.nodeValue.length){
      var range = document.createRange(), sel = window.getSelection();
      range.setStart(node, left); range.collapse(true);
      sel.removeAllRanges(); sel.addRange(range);
      return;
    }
    left -= node.nodeValue.length;
  }
  var end = document.createRange(), endSel = window.getSelection();
  end.selectNodeContents(codeEl); end.collapse(false);
  endSel.removeAllRanges(); endSel.addRange(end);
}

// Fallback for browsers without the CSS Custom Highlight API. Rebuilding the
// DOM resets the browser's native undo history.
function renderCode(toks, caret){
  var scrollTop = codeEl.scrollTop;
  codeEl.textContent = "";
  tokenTargets = [];
  var frag = document.createDocumentFragment();
  toks.forEach(function(tk, i){
    if (tk.cls){
      var s = document.createElement("span");
      s.className = "t-" + tk.cls; s.textContent = tk.text;
      tokenTargets[i] = s; frag.appendChild(s);
    } else {
      frag.appendChild(document.createTextNode(tk.text));
    }
  });
  codeEl.appendChild(frag);
  codeEl.scrollTop = scrollTop;
  restoreCaret(caret);
}

// Find the DOM position of a text offset. For a range end, prefer the text
// node that contains the previous character.
function editorPoint(segments, offset, isEnd){
  var lo = 0, hi = segments.length - 1, found = -1;
  while (lo <= hi){
    var mid = (lo + hi) >> 1, start = segments[mid].start;
    if (isEnd ? start < offset : start <= offset){ found = mid; lo = mid + 1; } else hi = mid - 1;
  }
  if (found < 0) return null;
  var segment = segments[found];
  return {node:segment.node, offset:Math.min(offset - segment.start, segment.node.nodeValue.length)};
}

// Color tokens with highlight ranges so the editor DOM, caret, and undo
// history stay untouched while the visitor types.
function paintHighlights(toks, segments){
  var groups = {}, offset = 0;
  tokenTargets = [];
  toks.forEach(function(tk, i){
    var start = offset;
    offset += tk.text.length;
    if (!tk.cls) return;
    var from = editorPoint(segments, start, false), to = editorPoint(segments, offset, true);
    if (!from || !to) return;
    var range = document.createRange();
    range.setStart(from.node, from.offset);
    range.setEnd(to.node, to.offset);
    tokenTargets[i] = range;
    (groups[tk.cls] = groups[tk.cls] || []).push(range);
  });
  TOKEN_CLASSES.forEach(function(cls){
    var highlight = new Highlight();
    (groups[cls] || []).forEach(function(range){ highlight.add(range); });
    CSS.highlights.set("t-" + cls, highlight);
  });
}

function setEditorText(text){
  var scrollTop = codeEl.scrollTop;
  // Keep replacement text in an inline element so WebKit can paint
  // highlights after a multiline paste.
  const source = document.createElement("span");
  source.textContent = text;
  codeEl.replaceChildren(source);
  codeEl.scrollTop = scrollTop;
}

function paintEditor(toks, rewrite, caret){
  if (!useHighlights){
    renderCode(toks, caret);
    return;
  }
  clearLit();
  if (rewrite) setEditorText(toks.map(function(tk){ return tk.text; }).join(""));
  paintHighlights(toks, readEditor(codeEl).segments);
}

function refreshEditor(raw, requestedStyle){
  var fromEditor = raw === undefined;
  var text = fromEditor ? getCode() : raw;
  var data = build(text), caret = null;
  if (data){
    if (fromEditor){
      if (!useHighlights) caret = caretOffset();
      if (text) clearedCode = null;
    }
    lastEditorText = text;
    editorStatus.textContent = "";
  } else {
    showCodeLengthLimit();
    data = build(lastEditorText);
    fromEditor = false;
  }
  applyStyle(data, requestedStyle);
  paintEditor(data.toks, !fromEditor, caret);
  codeEl.toggleAttribute("data-empty", !lastEditorText);
  undoClearBtn.hidden = !clearedCode;
  restoreCodeBtn.hidden = !savedCode;
  return data;
}

function cancelEditorRefresh(){
  if (highlightFrame){ cancelAnimationFrame(highlightFrame); highlightFrame = null; }
  if (largeRefreshTimer){ clearTimeout(largeRefreshTimer); largeRefreshTimer = null; }
}

function clearLit(){
  if (!lit) return;
  if (useHighlights) CSS.highlights.delete(lit);
  else lit.classList.remove("on");
  lit = null;
}

function light(i){
  clearLit();
  var target = tokenTargets[i], token = current && current.toks[i];
  if (!target || !token) return;
  var top;
  if (useHighlights){
    lit = "on-" + token.cls;
    var highlight = new Highlight(target);
    highlight.priority = 1;
    CSS.highlights.set(lit, highlight);
    top = target.getBoundingClientRect().top - codeEl.getBoundingClientRect().top - codeEl.clientTop + codeEl.scrollTop;
  } else {
    lit = target;
    lit.classList.add("on");
    top = lit.offsetTop;
  }
  var h = codeEl.clientHeight;
  if (top < codeEl.scrollTop + 20 || top > codeEl.scrollTop + h - 40) codeEl.scrollTop = Math.max(0, top - h / 3);
}

function setChristmasBackdrop(active){
  if (active && !snow.firstChild){
    var flakes = document.createDocumentFragment();
    for (var i = 0; i < 64; i++){
      var flake = document.createElement("span"), seed = hash("snowflake " + i), crystal = i % 6 === 0;
      var seconds = 9 + ((seed >>> 16) % 100) / 10;
      var size = ((seed >>> 9) % 6) * (crystal ? 1.7 : 1.05) + (crystal ? 12 : 4);
      if (crystal) flake.className = "snow-crystal";
      flake.style.setProperty("--snow-x", (seed % 1000) / 10 + "%");
      flake.style.setProperty("--snow-rest-y", ((seed >>> 13) % 1000) / 10 + "%");
      flake.style.setProperty("--snow-size", size + "px");
      flake.style.setProperty("--snow-opacity", 0.52 + ((seed >>> 26) % 6) * 0.085);
      flake.style.setProperty("--snow-duration", seconds + "s");
      flake.style.setProperty("--snow-delay", -(seconds * ((seed >>> 6) % 1000) / 1000) + "s");
      flake.style.setProperty("--snow-drift", ((seed >>> 20) % 93) - 46 + "px");
      flakes.appendChild(flake);
    }
    snow.appendChild(flakes);
  }
  christmasBackdrop.hidden = !active;
}

function setPlayingUI(p){
  setButtonLabel(playBtn, p ? "■" : "▶", p ? "Stop" : "Play", "button-icon");
  setControlHint(playBtn, p ? "Stop playback." : "Play the code in the editor.");
  codeEl.contentEditable = p ? "false" : "plaintext-only";
  codeEl.setAttribute("aria-readonly", p ? "true" : "false");
  setControlHint(codeEl, p ? "Follow the highlighted code during playback." : editCodeHint);
  clearCodeBtn.disabled = p;
  if (p) closeStyleMenu(false);
  styleControl.disabled = p;
  setChristmasBackdrop(p && current?.arrangement === "jingle");
  if (!p) clearLit();
}

// One status line under the transport buttons reports playback and export messages.
function setTransportStatus(message, duration = 0){
  clearTimeout(transportStatusTimer);
  transportStatusTimer = null;
  transportStatus.textContent = message;
  if (duration){
    transportStatusTimer = setTimeout(function(){
      transportStatus.textContent = "";
      transportStatusTimer = null;
    }, duration);
  }
}

async function play(){
  var raw = getCode(), data = build(raw), samples = null;
  if (!data){ showCodeLengthLimit(); return; }
  if (!data.notes){
    setTransportStatus("Add a little code before playing.", 5000);
    codeEl.focus();
    return;
  }
  var choice = applyStyle(data);
  if (!liveEngine){
    a = new AudioContext();
    liveEngine = createAudioEngine(a, true);
    spectrumData = new Uint8Array(liveEngine.analyser.frequencyBinCount);
    spectrogram = createSpectrogram(liveEngine.spectrogramAnalyser, a.sampleRate);
  }
  clearTimeout(idleSuspendTimer);
  var resumed = a.state === "running" ? Promise.resolve() : a.resume();
  if (choice.name === "piano"){
    // Keep the button enabled so it keeps keyboard focus; clicks wait for the samples.
    pianoLoading = true;
    playBtn.setAttribute("aria-disabled", "true");
    playBtn.textContent = "Loading piano…";
    setControlHint(playBtn, "Getting the piano sounds ready.");
    setTransportStatus("Loading the piano sounds…");
    closeStyleMenu(false);
    styleControl.disabled = true;
    try {
      var ready = await Promise.all([loadPiano(), resumed]);
      samples = ready[0];
    } catch (error){
      console.error("Could not load piano audio", error);
      setTransportStatus("The piano couldn’t get ready. Try again in a moment.");
      return;
    } finally {
      pianoLoading = false;
      playBtn.removeAttribute("aria-disabled");
      setPlayingUI(false);
    }
    setTransportStatus("");
    if (raw !== getCode() || choice !== selectedStyle()) return;
  } else {
    resumed.catch(function(error){ console.error("Could not resume audio", error); });
  }
  current = data;
  playbackStyle = choice;
  liveEngine.begin(data, stepDur(), playbackStyle, samples);
  cancelEditorRefresh();
  paintEditor(data.toks, false, null);
  evPos = 0; nextTime = a.currentTime + 0.12; scoreEndAt = null; visQueue = []; clockTime = nextTime; clockIdx = 0;
  roll = [];
  spectrogram.reset();
  quietSince = null;
  lastMotifNotes.clear();
  motifCue = null;
  playing = true; rollEmpty.hidden = true;
  setTransportStatus(data.truncated
    ? "This snippet is long, so Leitmotif plays only its first " + MAX_EVENTS.toLocaleString("en-US") + " notes and rests."
    : "");
  setPlayingUI(true);
  schedule(); timer = setInterval(schedule, 25);
  startLoop();
}

function stop(){
  if (!playing) return;
  playing = false; clearInterval(timer); timer = null;
  liveEngine.fadeOut();
  visQueue = [];
  lastMotifNotes.clear();
  motifCue = null;
  rollCue.hidden = true;
  setPlayingUI(false);
  idleSuspendTimer = setTimeout(suspendIdleAudio, AUDIO_IDLE_SUSPEND_MS);
}

// An idle running context keeps the reverb, echo, and analysers busy, which
// costs battery. play() resumes it.
function suspendIdleAudio(){
  if (!playing && !pianoLoading && a.state === "running") a.suspend().catch(function(){});
}

playBtn.addEventListener("click", function(){
  if (pianoLoading) return;
  playing ? stop() : play();
});
// Fill the longer buffer as soon as the tab is hidden.
document.addEventListener("visibilitychange", function(){ if (document.hidden) schedule(); });

/* ---------- WAV export ---------- */

async function renderScore(score, sd, duration, style){
  var audio = new OfflineAudioContext(2, Math.ceil((duration + FINALE_MAX_SECONDS) * WAV_SAMPLE_RATE), WAV_SAMPLE_RATE);
  var engine = createAudioEngine(audio, false);
  var samples = style.name === "piano" ? await loadPiano() : null;
  engine.begin(score, sd, style, samples);
  score.ev.forEach(function(event){
    if (event.kind !== "rest") engine.playEvent(event, swingStep(event.pos, style) * sd, sd);
  });
  for (var tick = 0; tick / 2 < score.steps; tick++){
    engine.playHarmony(tick, swingStep(tick / 2, style) * sd, sd);
  }
  return audio.startRendering();
}

function encodeWav(audio, scoreSeconds){
  var left = audio.getChannelData(0), right = audio.getChannelData(1);
  var scoreFrames = Math.ceil(scoreSeconds * audio.sampleRate);
  var frames = audio.length;
  var silence = 0.0003;
  while (frames > scoreFrames && Math.abs(left[frames - 1]) < silence && Math.abs(right[frames - 1]) < silence) frames--;
  frames = Math.min(audio.length, frames + Math.round(audio.sampleRate * 0.15));

  var bytes = new ArrayBuffer(44 + frames * 4);
  var view = new DataView(bytes);
  function tag(offset, name){
    for (var i = 0; i < name.length; i++) view.setUint8(offset + i, name.charCodeAt(i));
  }
  tag(0, "RIFF");
  view.setUint32(4, bytes.byteLength - 8, true);
  tag(8, "WAVE");
  tag(12, "fmt ");
  view.setUint32(16, 16, true); // PCM format chunk size.
  view.setUint16(20, 1, true);  // Linear PCM.
  view.setUint16(22, 2, true);  // Stereo.
  view.setUint32(24, audio.sampleRate, true);
  view.setUint32(28, audio.sampleRate * 4, true);
  view.setUint16(32, 4, true);  // Bytes per stereo frame.
  view.setUint16(34, 16, true);
  tag(36, "data");
  view.setUint32(40, frames * 4, true);

  function pcm(sample){
    var clamped = Math.max(-1, Math.min(1, sample));
    return Math.round(clamped * (clamped < 0 ? 32768 : 32767));
  }
  var fadeFrames = Math.round(audio.sampleRate * 0.03);
  for (var frame = 0, offset = 44; frame < frames; frame++, offset += 4){
    var fade = Math.min(1, (frames - 1 - frame) / fadeFrames);
    view.setInt16(offset, pcm(left[frame] * fade), true);
    view.setInt16(offset + 2, pcm(right[frame] * fade), true);
  }
  return new Blob([bytes], {type:"audio/wav"});
}

function downloadWav(wav){
  var url = URL.createObjectURL(wav);
  var link = document.createElement("a");
  link.href = url;
  link.download = "leitmotif.wav";
  document.body.appendChild(link);
  try { link.click(); }
  finally {
    link.remove();
    setTimeout(function(){ URL.revokeObjectURL(url); }, 30000);
  }
}

saveWavBtn.addEventListener("click", async function(){
  var score = build(getCode());
  if (!score){ showCodeLengthLimit(); return; }
  var style = applyStyle(score);
  var sd = stepDur();
  var duration = swingStep(score.steps, style) * sd;
  if (!score.notes){
    setTransportStatus("Add a little code before saving a melody.");
    codeEl.focus();
    return;
  }
  if (score.truncated || duration > WAV_MAX_SCORE_SECONDS){
    setTransportStatus("This snippet is too long to save as a WAV. Try a shorter snippet under five minutes.");
    return;
  }

  saveWavBtn.disabled = true;
  setTransportStatus("Preparing your WAV…");
  try {
    var rendered = await renderScore(score, sd, duration, style);
    downloadWav(encodeWav(rendered, duration));
    setTransportStatus("WAV download started.", 4000);
  } catch (error){
    console.error("WAV export failed", error);
    setTransportStatus("Couldn’t save the WAV. Please try again.");
  } finally {
    saveWavBtn.disabled = false;
  }
});

/* ---------- music visualizations ---------- */

function readColors(){
  var cs = getComputedStyle(document.documentElement);
  ["line","ctrl","kw","name","call","type","str","num","com","punct","op","pad"].forEach(function(k){
    colors[k] = cs.getPropertyValue(k === "line" ? "--line" : "--c-" + k).trim();
  });
  colors.ink = cs.getPropertyValue("--ink").trim();
  // Canvas keeps its previous fill when a color is empty.
  colors.muted = cs.getPropertyValue("--muted").trim() ||
    (resolvedTheme() === "dark" ? "#A1A1A6" : "#6E6E73");
}
function sizeCanvas(){
  var dpr = window.devicePixelRatio || 1;
  cssW = canvas.clientWidth; cssH = canvas.clientHeight;
  canvas.width = Math.round(cssW * dpr); canvas.height = Math.round(cssH * dpr);
  g2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  draw();
}
function sizeSpectrum(){
  var dpr = window.devicePixelRatio || 1;
  spectrumW = spectrumCanvas.clientWidth; spectrumH = spectrumCanvas.clientHeight;
  spectrumCanvas.width = Math.round(spectrumW * dpr); spectrumCanvas.height = Math.round(spectrumH * dpr);
  spectrum2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawSpectrum();
}
function yFor(m){ var lo = 33, hi = 93, c = Math.max(lo, Math.min(hi, m)); return cssH - 44 - (c - lo) / (hi - lo) * (cssH - 76); }
function noteX(note, now){ return cssW - 10 - (now - note.t) * PPS; }
function noteWidth(note){ return Math.max(4, note.dur * PPS); }
function rollTime(now){ return scoreEndAt === null ? now : Math.min(now, scoreEndAt); }

function createSpectrogramPalette(){
  var palette = new Uint8Array(256 * 3), stop = 0;
  for (var level = 0; level < 256; level++){
    var strength = level / 255;
    while (strength > SPECTROGRAM_COLORS[stop + 1][0]) stop++;
    var lower = SPECTROGRAM_COLORS[stop], upper = SPECTROGRAM_COLORS[stop + 1];
    var mix = (strength - lower[0]) / (upper[0] - lower[0]);
    for (var channel = 0; channel < 3; channel++){
      palette[level * 3 + channel] = Math.round(lower[1][channel] + (upper[1][channel] - lower[1][channel]) * mix);
    }
  }
  return palette;
}

function createSpectrogram(analyser, sampleRate){
  var history = document.createElement("canvas");
  history.width = SPECTROGRAM_COLUMNS;
  history.height = SPECTROGRAM_ROWS;
  var context = history.getContext("2d"), pixels = context.createImageData(1, SPECTROGRAM_ROWS);
  var data = new Uint8Array(analyser.frequencyBinCount);
  var maxFrequency = Math.min(SPECTROGRAM_MAX_HZ, sampleRate / 2);
  var ratio = SPECTROGRAM_MIN_HZ / maxFrequency, binsPerHertz = analyser.fftSize / sampleRate;
  var bands = Array.from({length:SPECTROGRAM_ROWS}, function(_, row){
    var lower = maxFrequency * Math.pow(ratio, (row + 1) / SPECTROGRAM_ROWS) * binsPerHertz;
    var upper = maxFrequency * Math.pow(ratio, row / SPECTROGRAM_ROWS) * binsPerHertz;
    var center = Math.sqrt(lower * upper), bin = Math.floor(center);
    return {first:Math.ceil(lower), end:Math.min(data.length, Math.ceil(upper)),
      bin:bin, nextBin:Math.min(bin + 1, data.length - 1), blend:center - bin};
  });
  var start = null, lastColumn = -1;

  function reset(){
    start = null;
    lastColumn = -1;
  }

  function capture(now){
    if (start === null) start = now;
    var column = Math.floor((now - start) * SPECTROGRAM_COLUMNS_PER_SECOND);
    if (column <= lastColumn) return;
    var missing = column - lastColumn - 1;
    if (missing > 2){
      missing = Math.min(missing, SPECTROGRAM_COLUMNS - 1);
      var gap = (column - missing) % SPECTROGRAM_COLUMNS;
      var first = Math.min(missing, SPECTROGRAM_COLUMNS - gap);
      context.clearRect(gap, 0, first, SPECTROGRAM_ROWS);
      if (missing > first) context.clearRect(0, 0, missing - first, SPECTROGRAM_ROWS);
    } else {
      // Hold the last measurement through small gaps between animation frames.
      for (var slot = lastColumn + 1; slot < column; slot++){
        context.putImageData(pixels, slot % SPECTROGRAM_COLUMNS, 0);
      }
    }
    analyser.getByteFrequencyData(data);
    bands.forEach(function(band, row){
      var peak = 0;
      for (var i = band.first; i < band.end; i++) peak = Math.max(peak, data[i]);
      if (band.first >= band.end){
        peak = data[band.bin] + (data[band.nextBin] - data[band.bin]) * band.blend;
      }
      var color = Math.round(peak) * 3, pixel = row * 4;
      pixels.data[pixel] = spectrogramPalette[color];
      pixels.data[pixel + 1] = spectrogramPalette[color + 1];
      pixels.data[pixel + 2] = spectrogramPalette[color + 2];
      pixels.data[pixel + 3] = 255;
    });
    context.putImageData(pixels, column % SPECTROGRAM_COLUMNS, 0);
    lastColumn = column;
  }

  function draw(ctx, left, top, width, height){
    if (lastColumn < 0) return;
    var count = Math.min(lastColumn + 1, SPECTROGRAM_COLUMNS);
    var oldest = (lastColumn + 1 - count) % SPECTROGRAM_COLUMNS;
    var first = Math.min(count, SPECTROGRAM_COLUMNS - oldest);
    var columnWidth = width / SPECTROGRAM_COLUMNS;
    var x = left + (SPECTROGRAM_COLUMNS - count) * columnWidth;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(history, oldest, 0, first, SPECTROGRAM_ROWS, x, top, first * columnWidth, height);
    if (count > first){
      ctx.drawImage(history, 0, 0, count - first, SPECTROGRAM_ROWS,
        x + first * columnWidth, top, (count - first) * columnWidth, height);
    }
    ctx.restore();
  }

  return {capture:capture, reset:reset, draw:draw, maxFrequency:maxFrequency};
}

function drawSpectrogram(){
  var left = 51, top = 8, width = cssW - left - 54, height = cssH - top - 21;
  if (width <= 0 || height <= 0) return;
  g2d.save();
  g2d.beginPath();
  g2d.roundRect(left, top, width, height, 4);
  g2d.clip();
  g2d.fillStyle = "rgb(" + SPECTROGRAM_COLORS[0][1].join(",") + ")";
  g2d.fillRect(left, top, width, height);
  if (spectrogram) spectrogram.draw(g2d, left, top, width, height);
  g2d.restore();

  var maxFrequency = spectrogram ? spectrogram.maxFrequency : SPECTROGRAM_MAX_HZ;
  var logRange = Math.log(maxFrequency / SPECTROGRAM_MIN_HZ);
  g2d.save();
  g2d.font = "11px system-ui, sans-serif";
  g2d.fillStyle = colors.muted;
  g2d.strokeStyle = "rgba(228, 201, 245, 0.13)";
  g2d.lineWidth = 1;
  g2d.textAlign = "right";
  g2d.textBaseline = "middle";
  g2d.beginPath();
  SPECTROGRAM_TICKS.forEach(function(hz){
    if (hz > maxFrequency) return;
    var y = top + height * (1 - Math.log(hz / SPECTROGRAM_MIN_HZ) / logRange);
    var label = hz >= 1000 ? (hz / 1000) + " kHz" : hz + " Hz";
    g2d.fillText(label, left - 8, y);
    g2d.moveTo(left, y); g2d.lineTo(left + width, y);
  });
  var seconds = SPECTROGRAM_SECONDS;
  for (var ago = seconds; ago >= 0; ago -= 2){
    var x = left + width * (1 - ago / seconds);
    g2d.textAlign = ago === seconds ? "left" : ago === 0 ? "right" : "center";
    g2d.fillText(ago === 0 ? "Now" : "−" + ago + " s", x, top + height + 12);
    g2d.moveTo(x, top); g2d.lineTo(x, top + height);
  }
  g2d.stroke();
  drawSpectrogramScale(left + width + 9, top, height);
  g2d.restore();
}

function drawSpectrogramScale(x, top, height){
  var gradient = g2d.createLinearGradient(x, top + height, x, top);
  SPECTROGRAM_COLORS.forEach(function(stop){
    gradient.addColorStop(stop[0], "rgb(" + stop[1].join(",") + ")");
  });
  g2d.save();
  g2d.fillStyle = gradient;
  g2d.fillRect(x, top, 7, height);
  g2d.restore();
  g2d.textAlign = "left";
  [SPECTROGRAM_MAX_DB, -48, -72, SPECTROGRAM_MIN_DB].forEach(function(db){
    var y = top + height * (SPECTROGRAM_MAX_DB - db) / (SPECTROGRAM_MAX_DB - SPECTROGRAM_MIN_DB);
    g2d.fillText("−" + Math.abs(db), x + 12, y);
  });
  g2d.fillText("dB", x, top + height + 12);
}

function drawMotifCue(now, playhead, opacity){
  if (!motifCue) return;
  var progress = (now - motifCue.startedAt) / MOTIF_CUE_SECONDS;
  if (progress >= 1) return;

  var previous = motifCue.previous, currentNote = motifCue.current;
  var previousX = noteX(previous, playhead), currentX = noteX(currentNote, playhead);
  var previousY = yFor(previous.midi), currentY = yFor(currentNote.midi);
  var previousVisible = previousX + noteWidth(previous) > 0;
  g2d.save();
  g2d.strokeStyle = colors[currentNote.voice];
  g2d.globalAlpha = opacity * (1 - progress * progress);
  g2d.lineWidth = 2;
  if (previousVisible){
    var fromX = Math.max(4, previousX + noteWidth(previous) / 2);
    var toX = Math.min(cssW - 4, currentX + noteWidth(currentNote) / 2);
    g2d.beginPath();
    g2d.moveTo(fromX, previousY - 8);
    g2d.quadraticCurveTo((fromX + toX) / 2, Math.min(previousY, currentY) - 30, toX, currentY - 8);
    g2d.stroke();
    g2d.strokeRect(previousX - 2, previousY - 5, noteWidth(previous) + 4, 10);
  }
  g2d.strokeRect(currentX - 2, currentY - 5, noteWidth(currentNote) + 4, 10);
  g2d.restore();
}

function updateRollCue(now){
  var finale = playing && scoreEndAt !== null && now >= scoreEndAt;
  var repeat = visualization !== "spectrogram" && playing && motifCue && now - motifCue.startedAt < MOTIF_CUE_SECONDS;
  rollCue.hidden = !finale && !repeat;
  if (rollCue.hidden) return;
  var state = finale ? "finale" : "motif";
  var message = finale ? "Letting the last notes ring…" : "↺ " + motifCue.name;
  if (rollCue.dataset.state !== state) rollCue.dataset.state = state;
  if (rollCue.textContent !== message) rollCue.textContent = message;
}

var NOTE_LETTERS = ["C","C♯","D","D♯","E","F","F♯","G","G♯","A","A♯","B"];
var STAFF_DEGREES = [0,0,1,1,2,3,3,4,4,5,5,6];
function staffDegree(midi){ return Math.floor(midi / 12) * 7 + STAFF_DEGREES[midi % 12]; }
function noteLabel(midi){ return NOTE_LETTERS[midi % 12] + (Math.floor(midi / 12) - 1); }

function drawStaff(now, playhead, opacity){
  var gap = 7.5, treble = cssH * 0.40, bass = cssH * 0.76;
  var left = 13, right = cssW - 14, clefMargin = 41;
  g2d.strokeStyle = colors.line;
  g2d.lineWidth = 1;
  [treble, bass].forEach(function(base){
    g2d.beginPath();
    for (var i = 0; i < 5; i++){
      var y = Math.round(base - i * gap) + 0.5;
      g2d.moveTo(left, y);
      g2d.lineTo(right, y);
    }
    g2d.stroke();
  });
  g2d.fillStyle = colors.muted;
  g2d.font = '28px "Apple Symbols","Segoe UI Symbol",serif';
  g2d.textAlign = "left";
  g2d.fillText("𝄞", 17, treble - 2);
  g2d.fillText("𝄢", 18, bass - 5);

  var notes = roll.filter(function(note){
    return Number.isInteger(note.midi) && note.t <= playhead && note.t >= playhead - 4;
  }).sort(function(x, y){ return x.t - y.t; });
  var groups = [];
  notes.forEach(function(note){
    var group = groups[groups.length - 1];
    if (!group || note.t - group.time > 0.095){
      group = {time:note.t, notes:new Map()};
      groups.push(group);
    }
    var previous = group.notes.get(note.midi);
    if (!previous || previous.voice === "pad") group.notes.set(note.midi, note);
  });

  var slots = Math.max(2, Math.min(8, Math.floor((right - clefMargin) / 42)));
  var slotWidth = (right - clefMargin) / slots;
  var visible = groups.slice(-slots), activeLabels = new Set();
  visible.forEach(function(group, index){
    var x = clefMargin + (slots - visible.length + index + 0.5) * slotWidth;
    group.notes.forEach(function(note){
      var upper = note.midi >= 60, base = upper ? treble : bass;
      var degree = staffDegree(note.midi) - staffDegree(upper ? 64 : 43);
      var y = base - degree * gap / 2;
      var age = now - note.t;
      var active = age >= 0 && age < Math.max(0.18, note.dur);
      var swell = active && !reducedMotion.matches ? Math.max(0, 1 - age / 0.24) : 0;
      g2d.fillStyle = colors[note.voice] || colors.ink;
      g2d.strokeStyle = g2d.fillStyle;
      g2d.globalAlpha = opacity * (active ? 1 : index === visible.length - 1 ? 0.67 : 0.34);
      g2d.beginPath();
      for (var below = -2; below >= degree; below -= 2){
        g2d.moveTo(x - 9, base - below * gap / 2);
        g2d.lineTo(x + 9, base - below * gap / 2);
      }
      for (var above = 10; above <= degree; above += 2){
        g2d.moveTo(x - 9, base - above * gap / 2);
        g2d.lineTo(x + 9, base - above * gap / 2);
      }
      var stem = degree < 4 ? 1 : -1;
      g2d.moveTo(x + stem * 5, y);
      g2d.lineTo(x + stem * 5, y - stem * 19);
      g2d.stroke();
      if (NOTE_LETTERS[note.midi % 12].length > 1){
        g2d.font = "13px system-ui";
        g2d.fillText("♯", x - 15, y + 4);
      }
      g2d.beginPath();
      g2d.ellipse(x, y, 5.2 + swell, 3.5 + swell * 0.6, -0.2, 0, Math.PI * 2);
      g2d.fill();
      if (active){
        activeLabels.add(noteLabel(note.midi));
        g2d.globalAlpha = opacity * (0.22 + swell * 0.26);
        g2d.lineWidth = 1.5;
        g2d.beginPath();
        g2d.ellipse(x, y, 9 + (1 - swell) * 2, 6 + (1 - swell), -0.2, 0, Math.PI * 2);
        g2d.stroke();
        g2d.lineWidth = 1;
      }
    });
  });
  if (activeLabels.size){
    g2d.globalAlpha = opacity;
    g2d.fillStyle = colors.muted;
    g2d.textAlign = "center";
    g2d.font = "500 11px system-ui";
    g2d.fillText(Array.from(activeLabels).slice(0, 7).join("  ·  "), cssW / 2, cssH - 8);
  }
  g2d.globalAlpha = 1;
  g2d.textAlign = "left";
}

function draw(){
  var w = cssW, h = cssH;
  g2d.clearRect(0, 0, w, h);
  if (visualization === "spectrogram"){
    drawSpectrogram();
    return;
  }
  var now = a ? a.currentTime : 0;
  var playhead = rollTime(now);
  var noteOpacity = Math.max(0, 1 - (now - playhead) / ROLL_FADE_SECONDS);
  if (visualization === "notes"){
    drawStaff(now, playhead, noteOpacity);
    return;
  }
  g2d.strokeStyle = colors.line; g2d.lineWidth = 1;
  for (var i = 1; i <= 5; i++){ var y = Math.round(h * i / 6) + 0.5; g2d.beginPath(); g2d.moveTo(0, y); g2d.lineTo(w, y); g2d.stroke(); }
  if (!a) return;
  roll.forEach(function(n){
    var x = noteX(n, playhead);
    g2d.fillStyle = colors[n.voice];
    g2d.globalAlpha = noteOpacity;
    if (n.lane === "top"){ g2d.fillRect(x, 8, 2, n.accent ? 14 : 8); }
    else if (n.lane === "top2"){ g2d.fillRect(x, 26, 2, 6); }
    else if (n.lane === "bottom"){ g2d.beginPath(); g2d.arc(x, h - 12, 6, 0, Math.PI * 2); g2d.fill(); }
    else {
      var bw = noteWidth(n), y2 = yFor(n.midi);
      if (n.voice === "pad"){ g2d.globalAlpha *= 0.6; g2d.fillRect(x, y2 - 6, bw, 12); }
      else {
        if (n.voice === "type") g2d.globalAlpha *= 0.8;
        g2d.fillRect(x, y2 - 3, bw, 6);
      }
    }
  });
  g2d.globalAlpha = 1;
  drawMotifCue(now, playhead, noteOpacity);
}

function drawSpectrum(){
  var count = spectrumBars.length, gap = 2, barW = Math.max(2, (spectrumW - gap * (count - 1)) / count), maxLevel = 0;
  spectrum2d.clearRect(0, 0, spectrumW, spectrumH);
  // A suspended context would keep returning its last spectrum.
  if (liveEngine && a.state === "running") liveEngine.analyser.getByteFrequencyData(spectrumData);
  else if (spectrumData) spectrumData.fill(0);
  var gradient = spectrum2d.createLinearGradient(0, 0, spectrumW, 0);
  gradient.addColorStop(0, colors.muted || "#888");
  gradient.addColorStop(0.5, colors.ink || "#444");
  gradient.addColorStop(1, colors.muted || "#888");
  spectrum2d.fillStyle = gradient;
  spectrum2d.globalAlpha = 0.62;
  for (var i = 0; i < count; i++){
    var target = 0;
    if (spectrumData){
      var from = Math.floor(Math.pow(i / count, 1.8) * spectrumData.length);
      var to = Math.max(from + 1, Math.floor(Math.pow((i + 1) / count, 1.8) * spectrumData.length));
      var total = 0;
      for (var j = from; j < to && j < spectrumData.length; j++) total += spectrumData[j];
      target = total / Math.max(1, to - from) / 255;
    }
    var previous = spectrumBars[i];
    spectrumBars[i] = target > previous ? previous * 0.35 + target * 0.65 : previous * 0.88;
    maxLevel = Math.max(maxLevel, spectrumBars[i]);
    var height = Math.max(2, spectrumBars[i] * (spectrumH - 4));
    var x = i * (barW + gap), y = (spectrumH - height) / 2, radius = Math.min(barW / 2, height / 2);
    spectrum2d.beginPath();
    spectrum2d.roundRect(x, y, barW, height, radius);
    spectrum2d.fill();
  }
  spectrum2d.globalAlpha = 1;
  return maxLevel;
}

function frame(){
  var now = a.currentTime;
  if (playing) spectrogram.capture(now);
  while (visQueue.length && visQueue[0].t <= now){
    var q = visQueue.shift();
    if (q.tok !== null) light(q.tok);
    q.notes.forEach(function(n){ n.t = q.t + (n.offset || 0); roll.push(n); });
    if (q.motif){
      var previous = lastMotifNotes.get(q.motif);
      var currentNote = q.notes[0];
      if (previous) motifCue = {name:q.motif, previous:previous, current:currentNote, startedAt:now};
      lastMotifNotes.set(q.motif, currentNote);
    }
  }
  var playhead = rollTime(now);
  var horizon = playhead - (cssW / PPS) - 4;
  roll = now - playhead >= ROLL_FADE_SECONDS ? [] : roll.filter(function(n){ return n.t + (n.dur || 0) > horizon; });
  draw();
  updateRollCue(now);
  var spectrumLevel = drawSpectrum();
  if (playing && scoreEndAt !== null && now >= scoreEndAt){
    // Hold the last token until the master mix has been quiet for a short stretch.
    if (spectrumLevel >= FINALE_QUIET_LEVEL) quietSince = null;
    else if (quietSince === null) quietSince = now;
    var tail = now - scoreEndAt;
    var settled = quietSince !== null && now - quietSince >= FINALE_QUIET_SECONDS;
    if (tail >= FINALE_MAX_SECONDS || (tail >= FINALE_MIN_SECONDS && settled)) stop();
  }
  if (playing || roll.length || spectrumLevel > 0.018) requestAnimationFrame(frame); else loopOn = false;
}
function startLoop(){ if (!loopOn){ loopOn = true; requestAnimationFrame(frame); } }

/* ---------- editor, controls, samples ---------- */

function loadExample(key, requestedStyle){
  if (playing) stop();
  var text = getCode();
  if (text.length > MAX_CODE_LENGTH) text = lastEditorText;
  var draft = text ? {text:text, style:styleName} : clearedCode;
  if (draft && draft.text.trim() && draft.text !== exampleCode) savedCode = draft;
  clearedCode = null;
  exampleCode = beautify(SAMPLES[key]);
  refreshEditor(exampleCode, requestedStyle);
}

function restoreEditor(snapshot){
  if (playing) stop();
  clearedCode = null;
  refreshEditor(snapshot.text, snapshot.style);
  codeEl.focus();
}

function isEditorRange(range){
  return range && codeEl.contains(range.startContainer) && codeEl.contains(range.endContainer);
}

function selectedEditorRange(selection){
  var range = selection && selection.rangeCount ? selection.getRangeAt(0) : null;
  return isEditorRange(range) ? range : null;
}

function insertPlainCode(raw, range){
  if (!raw) return;
  if (raw.length > MAX_CODE_LENGTH){ showCodeLengthLimit(); return; }
  var text = beautify(raw), selection = window.getSelection();
  if (!selection) return;
  if (!isEditorRange(range)){
    range = document.createRange();
    range.selectNodeContents(codeEl);
    range.collapse(false);
  }
  if (getCode().length - rangeTextLength(range) + text.length > MAX_CODE_LENGTH){
    showCodeLengthLimit();
    return;
  }
  codeEl.focus();
  selection.removeAllRanges(); selection.addRange(range);
  // insertText keeps the change in the browser's undo history.
  if (!document.execCommand("insertText", false, text)){
    range.deleteContents();
    var node = document.createTextNode(text);
    range.insertNode(node); range.setStartAfter(node); range.collapse(true);
    selection.removeAllRanges(); selection.addRange(range);
  }
  refreshEditor();
}

function dropRange(event){
  var position = document.caretPositionFromPoint?.(event.clientX, event.clientY);
  if (position && codeEl.contains(position.offsetNode)){
    var range = document.createRange();
    range.setStart(position.offsetNode, position.offset);
    range.collapse(true);
    return range;
  }
  return document.caretRangeFromPoint?.(event.clientX, event.clientY);
}

codeEl.addEventListener("compositionstart", function(){ composing = true; });
codeEl.addEventListener("compositionend", function(){ composing = false; refreshEditor(); });
codeEl.addEventListener("beforeinput", function(event){
  var type = event.inputType || "";
  if (playing || type === "insertFromPaste" || type === "insertFromPasteAsQuotation" || (type === "insertFromDrop" && !draggingInEditor)){
    event.preventDefault();
    return;
  }
  if (composing || event.isComposing || !type.startsWith("insert")) return;
  var length = getCode().length + (event.data?.length ?? 1);
  if (length <= MAX_CODE_LENGTH) return;
  var range = selectedEditorRange(window.getSelection());
  if (length - (range ? rangeTextLength(range) : 0) > MAX_CODE_LENGTH){
    event.preventDefault();
    showCodeLengthLimit();
  }
});
codeEl.addEventListener("input", function(){
  if (composing || playing) return;
  cancelEditorRefresh();
  if (lastEditorText.length > LARGE_SNIPPET_LENGTH){
    largeRefreshTimer = setTimeout(function(){ largeRefreshTimer = null; refreshEditor(); }, LARGE_SNIPPET_REFRESH_MS);
  } else {
    highlightFrame = requestAnimationFrame(function(){ highlightFrame = null; refreshEditor(); });
  }
});
codeEl.addEventListener("paste", function(event){
  event.preventDefault();
  if (playing || !event.clipboardData) return;
  insertPlainCode(event.clipboardData.getData("text/plain"), selectedEditorRange(window.getSelection()));
});
// Text dragged within the editor moves natively, which keeps it undoable and plain.
codeEl.addEventListener("dragstart", function(){ draggingInEditor = true; });
codeEl.addEventListener("dragend", function(){ draggingInEditor = false; });
codeEl.addEventListener("dragover", function(event){
  event.preventDefault();
  if (event.dataTransfer){
    var supported = !playing && Array.from(event.dataTransfer.types).includes("text/plain");
    event.dataTransfer.dropEffect = !supported ? "none" : draggingInEditor ? "move" : "copy";
  }
});
codeEl.addEventListener("drop", function(event){
  if (draggingInEditor && !playing) return;
  event.preventDefault();
  if (playing || !event.dataTransfer) return;
  var text = event.dataTransfer.getData("text/plain");
  if (text) insertPlainCode(text, dropRange(event));
});
clearCodeBtn.addEventListener("click", function(){
  if (playing) return;
  var text = getCode();
  if (text.length > MAX_CODE_LENGTH) text = lastEditorText;
  if (!text) return;
  clearedCode = {text:text, style:styleName};
  refreshEditor("");
  editorStatus.textContent = "Code cleared. Choose Undo to bring it back.";
  codeEl.focus();
});
undoClearBtn.addEventListener("click", function(){
  if (!clearedCode) return;
  restoreEditor(clearedCode);
  editorStatus.textContent = "Your code is back.";
});
restoreCodeBtn.addEventListener("click", function(){
  if (!savedCode) return;
  var draft = savedCode;
  savedCode = null;
  exampleCode = null;
  restoreEditor(draft);
});
tempo.addEventListener("input", function(){
  tempoOut.textContent = tempo.value;
  if (liveEngine) liveEngine.setDelayTime(stepDur());
});

function hideFocusHint(){
  clearTimeout(focusHintTimer);
  focusHintTimer = null;
  focusHint.hidden = true;
}
function positionFocusHint(){
  if (focusHint.hidden) return;
  var anchor = document.activeElement.getBoundingClientRect();
  var viewport = document.documentElement;
  var hint = focusHint.getBoundingClientRect(), gap = 8;
  focusHint.style.visibility = anchor.bottom <= 0 || anchor.top >= viewport.clientHeight ? "hidden" : "visible";
  var left = Math.min(viewport.clientWidth - hint.width - gap, Math.max(gap, anchor.left + (anchor.width - hint.width) / 2));
  var below = anchor.bottom + gap;
  var top = below + hint.height <= viewport.clientHeight - gap ? below : Math.max(gap, anchor.top - hint.height - gap);
  focusHint.style.left = left + "px";
  focusHint.style.top = top + "px";
}
function setControlHint(control, message){
  if (control === codeEl) control.dataset.hint = message;
  else control.title = message;
  if (control === document.activeElement && !focusHint.hidden){
    focusHint.textContent = message;
    positionFocusHint();
  }
}
document.addEventListener("focusin", function(event){
  var control = event.target;
  var message = control === codeEl ? control.dataset.hint : control.title;
  if (!message || !control.matches(":focus-visible")) return;
  focusHint.textContent = message;
  focusHint.hidden = false;
  positionFocusHint();
  if (control === codeEl) focusHintTimer = setTimeout(hideFocusHint, 2500);
});
document.addEventListener("focusout", hideFocusHint);

document.addEventListener("keydown", function(event){
  if (event.key === "Escape") hideFocusHint();
});
window.addEventListener("scroll", positionFocusHint, {capture:true, passive:true});
window.addEventListener("resize", positionFocusHint);

function applyVisualization(mode){
  visualization = mode;
  visualizationButtons.forEach(function(button){
    var active = button.dataset.visualization === mode;
    button.setAttribute("aria-pressed", String(active));
    if (active) visualizationLabel.textContent = button.getAttribute("aria-label");
  });
  canvas.setAttribute("aria-label", visualizationLabels[mode]);
  canvas.dataset.view = mode;
  updateRollCue(a ? a.currentTime : 0);
  draw();
}
visualizationButtons.forEach(function(button){
  button.addEventListener("click", function(){ applyVisualization(button.dataset.visualization); });
});
document.querySelectorAll("[data-sample]").forEach(function(b){
  b.addEventListener("click", function(){
    var key = b.getAttribute("data-sample");
    var sampleStyle = b.getAttribute("data-style");
    loadExample(key, sampleStyle || undefined);
  });
});

var mq = window.matchMedia("(prefers-color-scheme: dark)");
updateThemeToggle();
readColors();
mq.addEventListener("change", function(){ updateThemeToggle(); readColors(); draw(); drawSpectrum(); });
var visualObserver = new ResizeObserver(function(){ sizeCanvas(); sizeSpectrum(); });
visualObserver.observe(canvas); visualObserver.observe(spectrumCanvas);
sizeCanvas(); sizeSpectrum();
applyVisualization(visualization);

loadExample("cs");
})();
