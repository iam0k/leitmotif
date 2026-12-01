<!-- docs-page
kicker: Sonification
title: How Code Tokens Become Music | Leitmotif
description: See how Leitmotif maps code tokens to instruments, repeats notes with an identifier hash, and chooses chords from the melody.
og-description: See how Leitmotif maps code tokens to instruments, gives repeated identifiers stable notes, and chooses chords from the melody.
twitter-description: Learn how code tokens become instruments, repeated identifiers become stable notes, and melodies shape chords.
proficiency: Expert
published: 2026-11-30
modified: 2026-12-01
-->

# Code sonification in Leitmotif: How tokens become music

Code sonification turns source text into sound. Leitmotif, an open-source web app for code sonification, reads a snippet as tokens and gives each token type a musical role. Identifiers supply notes, control flow adds accents, and line breaks add rests.

<!-- section: token-map | Token-to-sound map -->
## What sound does each token make?

One score step equals one eighth note, and a bar contains eight steps. Each event stores its start position (`pos`) and the number of steps before the next event (`delta`). The audio envelope sets the length of the sound itself.

<!-- table: Ambient token-to-sound map -->
| Source token | Ambient sound | Advance in steps |
| --- | --- | ---: |
| Variable or other plain name | Synth lead | 1 |
| Name before `(`, such as `retry(` or C# `ContainsKey(` | Electric piano | 1 |
| Other capitalized name, such as `Counter` or `new Error(` | Handpan chord | 1 |
| Keyword such as `class` or `let` | Bass | 1 |
| Control flow such as `if` or `return` | Kick | 1 |
| String literal | Arpeggio | 1 |
| Number | Marimba | 0.5 |
| Comment | Bell | 2 |
| Bracket, brace, parenthesis, or semicolon | Hi-hat | 0.5 |
| Operator such as `+=` or `.` | Short percussion accent, up to four on one step | 0 |
| Line break | Rest | 0.5, or 1 on a blank line |
| Spaces, commas, and other unmatched text | None | 0 |

Some words are keywords in one language and ordinary names in another, such as `data`, `event`, `get`, `set`, `select`, `print`, and `type`. Leitmotif treats them as keywords only when another word, a string, `{`, or `;` follows. So `get;` in a C# property plays bass, while `data.status` and `print(x)` play as a name and a call.

Piano gives these roles to grand piano samples. A name plays a right-hand note. A call plays a short two-note reply. An operator adds an accent with zero advance. The next event starts at the same step. Operators that pile up on one step stop adding sound after the fourth, so a long run of symbols can't overload the mix.

<!-- section: pitch | Repeatable pitches -->
## Why do repeated names return to the same note?

Leitmotif applies a 32-bit FNV-1a hash to each name. It uses the hash to pick a degree within two octaves of the scale, then adds the code depth. The score builder takes the greater of the brace depth and indentation depth, up to six levels.

<!-- table: Default scales and tempos -->
| Style | Default scale | Default tempo |
| --- | --- | ---: |
| Ambient | A major pentatonic | 96 BPM |
| Piano | C major | 88 BPM |

Put `# Leitmotif: F minor` on the first line to switch the Ambient scale to F minor.

At the same depth, a name returns to the same note within a given style. The same snippet and style therefore produce the same notes and rhythm. Random noise in percussion and reverb can change the waveform without changing the score. Different names can share a pitch because a scale has fewer notes than there are possible names.

<!-- section: rename | The variable rename -->
## What happens when you rename a variable?

The [rename experiment](case-study.md#what-can-you-try-in-under-a-minute) plays this fragment in **Piano**:

```js
total += 3;
total += 5;
```

Both `total` tokens play G5 (MIDI 79). Their events start at steps 0 and 2.5. After the first `total`, the `+=` and `3` share step 1. The semicolon advances half a step. The line break adds another half-step rest.

After you rename `total` to `count`, the repeated note moves to B4 (MIDI 71). The token events keep the same positions and step advances. The new melody can also affect the chord choice.

![Piano note timeline for a variable rename in Leitmotif. Total plays G5 and count plays B4, both at score steps 0 and 2.5.](i/leitmotif-variable-rename-pitch-and-rhythm.svg "The rename changes the pitch while the two note starts stay in place.")

<details>
<summary>Watch a recurring variable in Piano Roll (6-second loop)</summary>

![Leitmotif’s Piano Roll outlines and connects notes for the recurring variable total. The editor highlights each active source token during playback.](i/leitmotif-recurring-variable-piano-roll.gif)

The clip uses a three-line snippet. The curve links one `total` note to the next. The editor marks the token that produces each note.

</details>

<!-- section: chords | Chord choice -->
## How does Leitmotif choose chords?

The engine checks which candidate chords contain the notes that the bar’s names and function calls play. It gives the first melody note more weight. It favors the previous chord a little, then penalizes a chord that has lasted two bars. Ambient plays a pad and bass drone at the start of the bar. Piano plays bass notes and rolled chords twice per bar.

<!-- section: source | Source text -->
## Does Leitmotif run the code?

Leitmotif reads source text and never executes the snippet. The regex tokenizer uses patterns common in C-like languages and Python. It treats `#` as a comment marker, even in a JavaScript private field. C# verbatim strings such as `@"C:\temp\"` follow C# rules: a backslash is literal, and `""` stands for a quote.

<!-- section: written-scores | Written scores -->
## How does a written score play?

Jingle Bells uses a literal Python score table. Each row gives a bass MIDI note, a melody MIDI note, and a duration in sixteenth notes. A zero melody value marks a rest. Jingle Bells supports both styles at 132 BPM. Every row except the last needs a trailing comma, as in Python. If the table fails validation, Leitmotif uses the normal token score.

<!-- read-next -->
- [Web Audio architecture](architecture.md): Follow the score through playback and export.
- [Try Leitmotif](../index.html): Hear the effect of a small code edit.
