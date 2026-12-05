// Leitmotif core: source text, scores, music styles, and live and offline Web Audio.
// It reads no page elements, so the tests in tests/ load it in Node with a stub AudioContext.
// code-sound.js reads what it needs from window.LeitmotifCore.
(function(){
"use strict";

var JINGLE_HEADER = "# Leitmotif: Jingle Bells";
var SAMPLES = {
cs: [
"// Every name gets its own note. Listen for count coming back.",
"public class Counter",
"{",
"    private int count = 0;",
"",
"    public int Next()",
"    {",
"        count = count + 1;",
"        if (count % 4 == 0)",
"        {",
"            Console.WriteLine(\"Four in a row!\");",
"        }",
"        return count;",
"    }",
"",
"    public void Reset()",
"    {",
"        count = 0;",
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
// Operators play no sound of their own after this many land on one beat.
var MAX_STACKED_OPERATORS = 4;
// The kick ducks the pad and bass drone, which recover over this many seconds.
var DUCK_SECONDS = 0.34;
const WAV_SAMPLE_RATE = 44100;
// The decibel range of the spectrogram analyser.
var SPECTROGRAM_MIN_DB = -96, SPECTROGRAM_MAX_DB = -24;
// Snippet links keep the code in the URL fragment as "#code=<token>". The token
// starts with "1." for deflate-compressed JSON or "0." for plain JSON, which
// browsers without CompressionStream write instead.
const SNIPPET_LINK_PARAM = "code";
// JSON escapes a control character as six bytes, so no valid snippet is larger.
const MAX_SNIPPET_JSON_BYTES = MAX_CODE_LENGTH * 6 + 256;
const MAX_SNIPPET_TOKEN_LENGTH = Math.ceil(MAX_SNIPPET_JSON_BYTES * 4 / 3) + 2;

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

// Positions are zero-based UTF-16 coordinates in the LF-normalized score text.
function tokenPositions(toks){
  let line = 0, column = 0;
  return toks.map(({text}) => {
    const start = {line, column};
    let lastBreak = -1;
    for (let index = text.indexOf("\n"); index !== -1; index = text.indexOf("\n", index + 1)){
      line++;
      lastBreak = index;
    }
    column = lastBreak === -1 ? column + text.length : text.length - lastBreak - 1;
    return {start, end:{line, column}};
  });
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

function mtof(m){ return 440 * Math.pow(2, (m - 69) / 12); }
function inRange(m, lo, hi){ while (m > hi) m -= 12; while (m < lo) m += 12; return m; }

function swingStep(step, style){
  var eighth = step % 2;
  return step + style.swing * (1 - Math.abs(1 - eighth));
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

/* ---------- live scheduling ---------- */
// The caller begins the engine and supplies the lookahead and current tempo.
function createScheduler(engine, score, style, startTime){
  let eventIndex = 0, nextTime = startTime;
  let clockIndex = 0, clockTime = startTime;

  function scoreEnd(){ return eventIndex === score.ev.length ? nextTime : null; }
  function harmonyPending(){ return clockIndex / 2 < score.steps && clockTime < (scoreEnd() ?? Infinity); }
  function done(){ return scoreEnd() !== null && !harmonyPending(); }

  function fill(until, stepSeconds){
    const cues = [];
    while (eventIndex < score.ev.length && nextTime < until){
      const event = score.ev[eventIndex];
      const notes = event.kind === "rest" ? [] : engine.playEvent(event, nextTime, stepSeconds);
      const named = event.kind === "lead" || event.kind === "call" || event.kind === "type";
      const motif = named ? score.toks[event.tok].text : null;
      cues.push({t:nextTime, tok:event.tok, notes, motif});
      nextTime += (swingStep(event.pos + event.delta, style) - swingStep(event.pos, style)) * stepSeconds;
      eventIndex++;
    }
    while (clockTime < until && harmonyPending()){
      const notes = engine.playHarmony(clockIndex, clockTime, stepSeconds);
      if (notes.length) cues.push({t:clockTime, tok:null, notes, motif:null});
      const clockStep = clockIndex / 2;
      clockIndex++;
      clockTime += (swingStep(clockStep + 0.5, style) - swingStep(clockStep, style)) * stepSeconds;
    }
    return cues.sort((left, right) => left.t - right.t);
  }

  return {fill, done, scoreEnd};
}

/* ---------- offline rendering and Piano decoding ---------- */
function decodePianoBank(source, decoderContext){
  return Promise.all(source.map(async ([midi, data]) => {
    const bytes = Uint8Array.from(atob(data), (char) => char.charCodeAt(0));
    return {midi, buffer:await decoderContext.decodeAudioData(bytes.buffer)};
  }));
}

// The host chooses the offline buffer length and supplies the Piano bank or its promise.
async function renderScore(audio, score, stepSeconds, style, pianoSamples = null){
  const engine = createAudioEngine(audio, false);
  const samples = style.name === "piano" ? await pianoSamples : null;
  engine.begin(score, stepSeconds, style, samples);
  for (const event of score.ev){
    if (event.kind !== "rest") engine.playEvent(event, swingStep(event.pos, style) * stepSeconds, stepSeconds);
  }
  for (let tick = 0; tick / 2 < score.steps; tick++){
    engine.playHarmony(tick, swingStep(tick / 2, style) * stepSeconds, stepSeconds);
  }
  return audio.startRendering();
}

function encodeWav(audio, scoreSeconds){
  const left = audio.getChannelData(0), right = audio.getChannelData(1);
  const scoreFrames = Math.ceil(scoreSeconds * audio.sampleRate);
  let frames = audio.length;
  const silence = 0.0003;
  while (frames > scoreFrames && Math.abs(left[frames - 1]) < silence && Math.abs(right[frames - 1]) < silence) frames--;
  frames = Math.min(audio.length, frames + Math.round(audio.sampleRate * 0.15));

  const bytes = new Uint8Array(44 + frames * 4);
  const view = new DataView(bytes.buffer);
  function tag(offset, name){
    for (let i = 0; i < name.length; i++) view.setUint8(offset + i, name.charCodeAt(i));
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
    const clamped = Math.max(-1, Math.min(1, sample));
    return Math.round(clamped * (clamped < 0 ? 32768 : 32767));
  }
  const fadeFrames = Math.round(audio.sampleRate * 0.03);
  for (let frame = 0, offset = 44; frame < frames; frame++, offset += 4){
    const fade = Math.min(1, (frames - 1 - frame) / fadeFrames);
    view.setInt16(offset, pcm(left[frame] * fade), true);
    view.setInt16(offset + 2, pcm(right[frame] * fade), true);
  }
  return bytes;
}

/* ---------- paste formatting ---------- */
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

// Match build's line endings and report the source columns removed on each line.
function dedentForPlayback(text, {firstLinePartial = false} = {}){
  const normalized = text.replace(/\r\n?/g, "\n");
  const lines = normalized.split("\n");
  const first = firstLinePartial ? 1 : 0;
  const removed = new Array(lines.length).fill(0);
  let common = null;

  function sharedLength(prefix, line){
    let length = 0;
    while (length < prefix.length && prefix[length] === line[length]) length++;
    return length;
  }

  for (let i = first; i < lines.length; i++){
    const line = lines[i];
    const indent = line.match(/^[ \t]*/)[0];
    if (indent.length === line.length) continue;
    common = common === null ? indent : common.slice(0, sharedLength(common, indent));
    if (!common) break;
  }
  if (!common) return {text:normalized, removed};

  for (let i = first; i < lines.length; i++){
    removed[i] = sharedLength(common, lines[i]);
    lines[i] = lines[i].slice(removed[i]);
  }
  return {text:lines.join("\n"), removed};
}

/* ---------- snippet links ---------- */
// The fragment never reaches the server. Decoding only parses JSON and checks
// its fields; the code is never run.
class SnippetLinkError extends Error {
  constructor(reason){
    super("Cannot open the snippet link: " + reason);
    this.name = "SnippetLinkError";
    this.reason = reason; // "invalid", "too-long", or "unsupported"
  }
}

function canCompress(){ return typeof CompressionStream === "function" && typeof DecompressionStream === "function"; }

function toBase64Url(bytes){
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text){
  if (!/^[A-Za-z0-9_-]*$/.test(text) || text.length % 4 === 1) throw new SnippetLinkError("invalid");
  const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

// Read a stream, but give up once it grows past the limit, so a tiny link
// cannot expand into a huge amount of memory.
async function readLimited(stream, limit){
  const reader = stream.getReader(), chunks = [];
  let size = 0;
  for (;;){
    const {done, value} = await reader.read();
    if (done) break;
    size += value.length;
    if (size > limit){
      reader.cancel().catch(function(){});
      throw new SnippetLinkError("too-long");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks){ bytes.set(chunk, offset); offset += chunk.length; }
  return bytes;
}

async function encodeSnippetLink(code, styleName){
  if (typeof code !== "string" || code.length > MAX_CODE_LENGTH) throw new SnippetLinkError("too-long");
  const json = new TextEncoder().encode(JSON.stringify({s:styleName, c:code}));
  if (!canCompress()) return "0." + toBase64Url(json);
  const packed = await readLimited(new Blob([json]).stream().pipeThrough(new CompressionStream("deflate-raw")), Infinity);
  return "1." + toBase64Url(packed);
}

async function decodeSnippetLink(token){
  if (typeof token !== "string") throw new SnippetLinkError("invalid");
  if (token.length > MAX_SNIPPET_TOKEN_LENGTH) throw new SnippetLinkError("too-long");
  const format = token.slice(0, 2);
  if (format !== "0." && format !== "1.") throw new SnippetLinkError("invalid");
  let json = fromBase64Url(token.slice(2));
  if (format === "1."){
    if (!canCompress()) throw new SnippetLinkError("unsupported");
    try {
      json = await readLimited(new Blob([json]).stream().pipeThrough(new DecompressionStream("deflate-raw")), MAX_SNIPPET_JSON_BYTES);
    } catch (error){
      throw error instanceof SnippetLinkError ? error : new SnippetLinkError("invalid");
    }
  }
  if (json.length > MAX_SNIPPET_JSON_BYTES) throw new SnippetLinkError("too-long");
  let data;
  try {
    data = JSON.parse(new TextDecoder("utf-8", {fatal:true}).decode(json));
  } catch {
    throw new SnippetLinkError("invalid");
  }
  if (!data || typeof data !== "object" || typeof data.c !== "string") throw new SnippetLinkError("invalid");
  if (data.c.length > MAX_CODE_LENGTH) throw new SnippetLinkError("too-long");
  return {code:data.c, style:typeof data.s === "string" && Object.hasOwn(STYLES, data.s) ? data.s : null};
}

// Return the token from a "#code=..." fragment, or null when there is none.
function readSnippetHash(fragment){
  if (typeof fragment !== "string" || !fragment.startsWith("#")) return null;
  return new URLSearchParams(fragment.slice(1)).get(SNIPPET_LINK_PARAM);
}

function snippetHash(token){ return "#" + SNIPPET_LINK_PARAM + "=" + token; }

/* ---------- hidden direction marks ---------- */
// Invisible Unicode controls that reorder how text displays, so code can look
// different from what it does ("Trojan Source", CVE-2021-42574).
const DIRECTION_CONTROLS = /[‪-‮⁦-⁩]/;

// Return the 1-based line numbers that contain direction controls.
function hiddenDirectionLines(text){
  if (!DIRECTION_CONTROLS.test(text)) return [];
  const lines = [];
  text.split("\n").forEach(function(line, i){ if (DIRECTION_CONTROLS.test(line)) lines.push(i + 1); });
  return lines;
}

globalThis.LeitmotifCore = Object.freeze({
  JINGLE_HEADER, SAMPLES, CONTROL, KEYWORDS, CONTEXTUAL_KEYWORDS, MAX_CODE_LENGTH, MAX_EVENTS,
  BAR, MAX_STACKED_OPERATORS, DUCK_SECONDS, SPECTROGRAM_MIN_DB, SPECTROGRAM_MAX_DB, tokenize,
  tokenPositions, indentUnit, hash, panOf, build, STYLES, F_MINOR, JINGLE_BPM, mtof, inRange, swingStep,
  createAudioEngine, createScheduler, WAV_SAMPLE_RATE, decodePianoBank, renderScore, encodeWav,
  beautify, dedentForPlayback, MAX_SNIPPET_TOKEN_LENGTH, SnippetLinkError, encodeSnippetLink,
  decodeSnippetLink, readSnippetHash, snippetHash, hiddenDirectionLines
});
})();
