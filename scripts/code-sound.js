(function(){
"use strict";

// The score builder and audio engine live in core.js, which the tests also load.
const {
  SAMPLES, MAX_CODE_LENGTH, MAX_EVENTS, SPECTROGRAM_MIN_DB, SPECTROGRAM_MAX_DB, hash, build,
  STYLES, JINGLE_BPM, swingStep, createAudioEngine, beautify, SnippetLinkError, encodeSnippetLink,
  decodeSnippetLink, readSnippetHash, snippetHash, hiddenDirectionLines
} = LeitmotifCore;

/* ---------- timing, export, and visualization constants ---------- */
// Schedule audio this far ahead of the clock. Hidden tabs run timers about once a
// second, so they need a longer buffer to play without gaps.
var SCHEDULE_AHEAD_SECONDS = 0.15, HIDDEN_SCHEDULE_AHEAD_SECONDS = 2;
var FINALE_MIN_SECONDS = 2.5, FINALE_MAX_SECONDS = 9;
var FINALE_QUIET_SECONDS = 0.5, FINALE_QUIET_LEVEL = 0.24;
// Suspend the idle audio graph once the reverb tail has died away.
var AUDIO_IDLE_SUSPEND_MS = 5000;
// Recolor very long snippets after a short pause in typing instead of every frame.
var LARGE_SNIPPET_LENGTH = 20_000, LARGE_SNIPPET_REFRESH_MS = 150;
var WAV_SAMPLE_RATE = 44100, WAV_MAX_SCORE_SECONDS = 5 * 60;
var SPECTROGRAM_SECONDS = 8, SPECTROGRAM_ROWS = 192, SPECTROGRAM_COLUMNS_PER_SECOND = 60;
var SPECTROGRAM_COLUMNS = SPECTROGRAM_SECONDS * SPECTROGRAM_COLUMNS_PER_SECOND;
var SPECTROGRAM_MIN_HZ = 25, SPECTROGRAM_MAX_HZ = 12000;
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
// Play scrolls the visualizer to the top of the window when less than this much of
// the editor is on screen, so the visitor sees the notes and the active token together.
const PLAY_SCROLL_MIN_CODE_PX = 240, PLAY_SCROLL_MARGIN_PX = 12;
// Below this many visible pixels, the active token follows the editor's own box.
const FOLLOW_MIN_VISIBLE_PX = 80;
// Some chat apps and sites cut off links longer than this, so Share code warns.
const LONG_SNIPPET_LINK_LENGTH = 8000;
const NOTICE_ICONS = {
  link: "M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7",
  warning: "M12 4 2.5 20h19L12 4Zm0 6v4.5m0 2.5v.01",
  error: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 5v5.5m0 2.5v.01",
  close: "M6 6l12 12M18 6 6 18"
};
const SNIPPET_LINK_ERRORS = {
  invalid: "It may be incomplete. Ask whoever shared it for the full link.",
  "too-long": "The code in it is longer than Leitmotif can open.",
  unsupported: "This browser can’t open compressed code links. Try a current version of Chrome, Edge, Firefox, or Safari."
};
var TOKEN_CLASSES = ["ctrl", "kw", "name", "call", "type", "str", "num", "com", "punct", "op"];

/* ---------- orchestra legend ---------- */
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
const rollWrap = document.querySelector(".roll-wrap");
let followRoom = 0;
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
var visualizationButtons = document.querySelectorAll("[data-visualization]"), visualization = "piano-roll";
var visualizationLabel = document.getElementById("visualizationLabel");
var visualizationLabels = {spectrogram:"Live spectrogram", "piano-roll":"Piano Roll", notes:"Live musical staff"};
var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
var spectrumCanvas = document.getElementById("spectrum"), spectrum2d = spectrumCanvas.getContext("2d"), spectrumW = 0, spectrumH = 0;
var spectrumBars = new Float32Array(24);
var spectrogram = null;
var spectrogramPalette = createSpectrogramPalette();
var highlightFrame = null, largeRefreshTimer = null, composing = false, draggingInEditor = false;
var undoClearBtn = document.getElementById("undoClear"), restoreCodeBtn = document.getElementById("restoreCode");
const shareCodeBtn = document.getElementById("shareCode");
const editorNotices = document.getElementById("editorNotices");
// The hidden-character lines the visitor dismissed, so the warning returns only for new ones.
let dismissedHiddenLines = "";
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
    // A link's notice describes the code as it arrived, so any change retires it.
    if (!fromEditor || text !== lastEditorText) hideNotice("link");
    lastEditorText = text;
    editorStatus.textContent = "";
    updateHiddenCharacterNotice(text);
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
  // Keep the token inside the part of the editor that is on screen. When the
  // window cuts the editor off, that part is shorter than the editor's own box.
  const box = codeEl.getBoundingClientRect();
  const visibleTop = Math.max(0, -box.top - codeEl.clientTop), visibleBottom = Math.min(codeEl.clientHeight, window.innerHeight - box.top - codeEl.clientTop);
  let from = 0, h = codeEl.clientHeight;
  if (visibleBottom - visibleTop >= FOLLOW_MIN_VISIBLE_PX){
    from = visibleTop; h = visibleBottom - visibleTop;
    // Extra bottom padding lets the last lines scroll up past the window's edge.
    setFollowRoom(Math.round(codeEl.clientHeight - visibleBottom));
  }
  if (top < codeEl.scrollTop + from + 20 || top > codeEl.scrollTop + from + h - 40) codeEl.scrollTop = Math.max(0, top - from - h / 3);
}

function setFollowRoom(px){
  if (px === followRoom) return;
  followRoom = px;
  if (px) codeEl.style.setProperty("--follow-room", px + "px");
  else codeEl.style.removeProperty("--follow-room");
}

// Bring the visualizer and the editor on screen together when playback starts.
function bringPlaybackIntoView(){
  const rollTop = rollWrap.getBoundingClientRect().top;
  const codeOnScreen = window.innerHeight - codeEl.getBoundingClientRect().top;
  if (rollTop >= 0 && codeOnScreen >= Math.min(codeEl.offsetHeight, PLAY_SCROLL_MIN_CODE_PX)) return;
  window.scrollBy({top: rollTop - PLAY_SCROLL_MARGIN_PX, behavior: reducedMotion.matches ? "auto" : "smooth"});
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
  if (!p){ clearLit(); setFollowRoom(0); }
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
  bringPlaybackIntoView();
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

// Replace the editor with an example or linked code, and keep the visitor's
// draft for Back to my code.
function loadSnippet(code, requestedStyle){
  if (playing) stop();
  var text = getCode();
  if (text.length > MAX_CODE_LENGTH) text = lastEditorText;
  var draft = text ? {text:text, style:styleName} : clearedCode;
  if (draft && draft.text.trim() && draft.text !== exampleCode) savedCode = draft;
  clearedCode = null;
  exampleCode = code;
  refreshEditor(exampleCode, requestedStyle);
}

function loadExample(key, requestedStyle){
  loadSnippet(beautify(SAMPLES[key]), requestedStyle);
}

/* ---------- snippet links ---------- */

// Links from a downloaded copy point to the published site, since a file
// address means nothing on another computer.
function snippetPageUrl(){
  const here = new URL(window.location.href);
  if (here.protocol !== "http:" && here.protocol !== "https:"){
    return new URL(document.querySelector('link[rel="canonical"]').href);
  }
  here.search = "";
  here.hash = "";
  return here;
}

async function shareCode(){
  const text = getCode();
  if (!text.trim()){
    editorStatus.textContent = "Add a little code before sharing it.";
    return;
  }
  if (text.length > MAX_CODE_LENGTH){ showCodeLengthLimit(); return; }
  const url = snippetPageUrl();
  try {
    url.hash = snippetHash(await encodeSnippetLink(text, styleName));
  } catch (error){
    console.error("Could not create the snippet link", error);
    editorStatus.textContent = "Leitmotif couldn’t make a link for this code.";
    return;
  }
  const longNote = url.href.length > LONG_SNIPPET_LINK_LENGTH ? " It’s long, so some apps may cut it off." : "";
  if (navigator.share){
    try {
      await navigator.share({title: "Leitmotif", text: "Hear what this code sounds like.", url: url.href});
      editorStatus.textContent = "Link shared. Anyone who opens it can read this code." + longNote;
      return;
    } catch (error){
      if (error.name === "AbortError") return;
    }
  }
  if (navigator.clipboard){
    try {
      await navigator.clipboard.writeText(url.href);
      editorStatus.textContent = "Link copied. Anyone who opens it can read this code." + longNote;
      return;
    } catch {
      // The browser can deny clipboard access.
    }
  }
  // Last resort: show the link in the address bar so the visitor can copy it.
  history.replaceState(null, "", url.href);
  editorStatus.textContent = "Copy the link from the address bar. Anyone who opens it can read this code." + longNote;
}

// Open the code from a "#code=" link. Returns false when the address has none.
// A link that cannot be read keeps the current code, or the C# example on first load.
async function openSnippetLink(){
  const token = readSnippetHash(window.location.hash);
  if (token === null) return false;
  let snippet;
  try {
    snippet = await decodeSnippetLink(token);
  } catch (error){
    if (!(error instanceof SnippetLinkError)) console.error("Could not open the snippet link", error);
    if (!getCode()) loadExample("cs");
    showNotice("link", {
      tone: "warning", icon: "error", title: "This link couldn’t be opened",
      body: SNIPPET_LINK_ERRORS[error.reason] || SNIPPET_LINK_ERRORS.invalid
    });
    return true;
  }
  loadSnippet(snippet.code, snippet.style || undefined);
  showNotice("link", {
    tone: "info", icon: "link", title: "Code from a link",
    body: "Someone else wrote this code. Leitmotif shows it as text and never runs it. Press Play to hear it."
  });
  return true;
}

/* ---------- editor notices ---------- */

function noticeIcon(name){
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  path.setAttribute("d", NOTICE_ICONS[name]);
  svg.append(path);
  return svg;
}

// Show one notice per key above the editor, replacing an earlier one with the
// same key. The container is a status region, so screen readers announce it.
function showNotice(key, {tone, icon, title, body, onDismiss}){
  const notice = document.createElement("div");
  notice.className = "notice";
  notice.dataset.notice = key;
  notice.dataset.tone = tone;
  const mark = document.createElement("span");
  mark.className = "notice-icon";
  mark.append(noticeIcon(icon));
  const text = document.createElement("div");
  text.className = "notice-text";
  const heading = document.createElement("p");
  heading.className = "notice-title";
  heading.textContent = title;
  const detail = document.createElement("p");
  detail.className = "notice-body";
  detail.textContent = body;
  text.append(heading, detail);
  const close = document.createElement("button");
  close.className = "notice-close";
  close.type = "button";
  close.setAttribute("aria-label", "Dismiss: " + title);
  close.title = "Dismiss this note.";
  close.append(noticeIcon("close"));
  close.addEventListener("click", function(){
    if (onDismiss) onDismiss();
    // Keep keyboard focus in the editor area instead of losing it with the button.
    const focused = document.activeElement === close;
    notice.remove();
    if (focused) codeEl.focus();
  });
  notice.append(mark, text, close);
  const existing = editorNotices.querySelector('[data-notice="' + key + '"]');
  if (existing) existing.replaceWith(notice);
  else if (key === "link") editorNotices.prepend(notice);
  else editorNotices.append(notice);
}

function hideNotice(key){
  editorNotices.querySelector('[data-notice="' + key + '"]')?.remove();
}

// Warn while the code contains direction controls, naming the lines.
function updateHiddenCharacterNotice(text){
  const lines = hiddenDirectionLines(text);
  const signature = lines.join(",");
  if (!lines.length || signature === dismissedHiddenLines){
    if (!lines.length) dismissedHiddenLines = "";
    hideNotice("hidden");
    return;
  }
  if (editorNotices.querySelector('[data-notice="hidden"]')?.dataset.lines === signature) return;
  const shown = lines.slice(0, 4).map(String);
  if (lines.length > 4) shown.push(lines.length - 4 + " more");
  const where = (lines.length === 1 ? "Line " : "Lines ") + new Intl.ListFormat("en", {type: "conjunction"}).format(shown);
  showNotice("hidden", {
    tone: "warning", icon: "warning", title: "Hidden characters in this code",
    body: where + (lines.length === 1 ? " has" : " have") + " invisible characters that change the direction of text, so the code may not do what it appears to do. Check it before you copy it anywhere.",
    onDismiss: function(){ dismissedHiddenLines = signature; }
  });
  editorNotices.querySelector('[data-notice="hidden"]').dataset.lines = signature;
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

shareCodeBtn.addEventListener("click", shareCode);
window.addEventListener("hashchange", function(){ openSnippetLink(); });
// Open linked code if the address has some; otherwise start on the C# example.
openSnippetLink().then(function(handled){
  if (!handled && !getCode()) loadExample("cs");
});
})();
