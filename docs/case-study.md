<!-- docs-page
kicker: Case study
title: Building Leitmotif | A Personal Case Study
description: A personal story about building Leitmotif from a playful code sonification prototype into a thoughtful browser application.
og-description: How Leitmotif grew from a playful prototype into a careful browser application for turning source code into music.
twitter-description: How Leitmotif grew from a playful prototype into a thoughtful browser application.
proficiency: Beginner
published: 2026-11-30
modified: 2026-12-06
-->

# Building Leitmotif one careful iteration at a time

Leitmotif began with a question that made me smile. What would my code sound like?

I built Leitmotif with AI coding agents. I had a clear idea of what I wanted to make and plenty to learn about how to make it. Working with AI helped me explore unfamiliar parts of the project and try ideas in small steps.

The fun part was hearing code turn into music. Getting the app ready for other people raised a different set of questions. Can you use the page with a keyboard? Where does pasted code go? How do you know an update still plays the same tune?

I had more experience with some of those questions than with others. Learning enough to make informed decisions about each one became part of building Leitmotif.

![Leitmotif in dark mode. The Ambient spectrogram shows the frequency bands of a JavaScript retry example while the editor highlights the active token.](i/leitmotif-javascript-live-spectrogram.png "Live playback of the JavaScript retry example in Ambient.")

<!-- section: beginning -->
## It started as a small musical experiment

The first version lived in one HTML file. It used plain CSS, JavaScript, and the Web Audio API. There was no build system and no external JavaScript library.

The idea was simple. Paste a source code fragment and turn its tokens into musical events. Names became melody. Keywords became bass. Control flow became percussion. Strings became arpeggios. Braces and indentation moved deeper code into a higher register.

One early example was valid but delightfully useless JavaScript that played part of Beethoven. Carefully chosen words produced the needed notes. It was a good joke, but it was also a useful test. It proved that a deterministic mapping could produce a recognizable musical idea.

That prototype was rough. The sound was primitive. The interface was crowded. The tokenizer understood only a simplified view of code. Still, it answered the first question. Code could become music, and the result could be worth hearing twice.

<!-- section: promise -->
## The same code needed the same music

Random notes would have made a quick demo. They would also have made every edit impossible to compare.

I wanted a repeated name to behave like a leitmotif. The same identifier should return as the same note within a style and nesting depth. A small code change should create a small and explainable musical change.

Leitmotif uses a stable hash of each identifier to choose a scale degree. Nesting depth shifts that note upward. The notes in each bar then help choose its chord. The mapping is not a claim about what code objectively sounds like. It is a consistent musical language for this particular project.

This choice shaped everything that followed. Determinism made the visualizations meaningful. It made shared links useful. Much later, it also made golden master tests possible.

![The Piano Roll labels the recurring variable total and draws a curve between its two notes.](i/leitmotif-recurring-variable-piano-roll-still.png "Each time total comes back, the Piano Roll traces its motif.")

<!-- section: mapping -->
## Finding a balance between code and music

Source code has a lot of detail. Music also needs space. Mapping every character to a sound quickly becomes a small kitchen drawer falling down the stairs.

The tokenizer therefore groups text into a few musical roles.

- Names carry melody, while calls answer them.
- Types form soft chords.
- Numbers use a marimba voice, while comments ring like bells.
- New lines create rests.
- Operators add brief percussion without taking extra time.

The score uses a simple rhythmic grid. This keeps token events and accompaniment together. It also allows Ambient and Piano to interpret the same score in different ways.

There are deliberate limits. A regex tokenizer can accept an incomplete fragment, which is perfect for pasting. It can also misunderstand language details such as JavaScript private fields or Rust lifetimes. I chose immediacy over a full parser for this version and documented the tradeoff.

<!-- section: demo -->
## What can you try in under a minute?

Open Leitmotif and choose any short example. Play it once in **Ambient**, then switch to **Piano**. The score stays recognizable while the arrangement changes.

<!-- experiment -->
### Change one name and hear a new note

Copy this snippet into the editor and select **Piano**. Replace `total` with `count`, then play it again. The repeated note changes while the rhythm stays in place.

[Open the code editor](../index.html)

```js
total += 3;
total += 5;
```
<!-- /experiment -->

This tiny experiment became my favorite way to explain the project. It needs no knowledge of audio programming. You can hear the effect of one code edit immediately.

<!-- section: editor -->
## The editor taught me to respect browser behavior

The prototype rebuilt colored token spans whenever the text changed. That looked fine until the caret jumped and native undo disappeared. Pressing Enter in Chromium could also lose a line break because editable elements do not always store visible text as plain text nodes.

The fix changed the architecture of the editor. Leitmotif now reads text as the browser renders it. It uses the CSS Custom Highlight API when available. The editor DOM stays intact while the visitor types, so selection and native undo keep working.

Paste and drop accept only plain text. Clear has a one-step Undo. Loading an example remembers the current draft. Playback locks the editor for a practical reason. Token positions must remain stable while sound and highlighting are synchronized.

None of these details make a dramatic screenshot. Together they decide whether the page feels trustworthy.

<!-- section: sound -->
## Sound quality grew through many small choices

The first synthesizer proved the concept, but it was tiring after a few seconds. I kept listening and adjusting the voices, scales, harmony, stereo placement, reverb, delay, and bass routing.

The two styles found different characters.

- **Ambient** gained a deep mono drone and a wider harmonic body. Low bass stays out of the reverb. Kicks gently duck the pad and bass.
- **Piano** uses selected recordings from Alexander Holm's Salamander Grand Piano V3. The browser decodes them once for playback and export.

A compressor keeps both styles controlled without flattening every accent.

The sample bank is much larger than the rest of the page. Loading it for every visitor would punish people who only wanted Ambient. Piano therefore loads only when it is selected, played, or exported. The Play button keeps keyboard focus and announces the loading state.

Live playback and export share one audio engine. A lookahead scheduler handles real-time sound. An offline audio context renders the complete score and effects tail to a stereo WAV file.

![A tokenizer builds a score from source code. The live scheduler drives sound and visual cues. An offline render writes the same score as a WAV file.](i/leitmotif-source-code-to-web-audio-pipeline.svg "Live playback and export share the same score and instrument code.")

<!-- section: visuals -->
## The visualizations became part of the explanation

Sound alone made recurring names easy to miss. Three visualizations now explain the result.

- **Piano Roll** labels a name when its motif returns and connects recent repetitions with a curve.
- **Spectrogram** shows how frequency and intensity change over time.
- **Notes** places recent pitches on a live musical staff.

All three views can change during playback.

The active token remains highlighted in the editor. On short screens, the page positions the visualizer and keeps the current line visible. This behavior took more care than simply scrolling the whole page. It also made the mobile experience much calmer.

![An iPhone in dark mode shows Piano Roll and a C# loop beside a landscape tablet in light mode showing Notes and JavaScript.](i/leitmotif-iphone-tablet-mockup.png "Device mockup showing Piano Roll with C# on an iPhone and Notes with JavaScript on a tablet.")

The visualizations are not decoration. They explain why the music changed. That matters in a project built around an unfamiliar idea.

<!-- section: vscode | Leitmotif for VS Code -->
## How does Leitmotif work in VS Code?

The VS Code extension plays a selection or an open file and highlights each sounding token in the editor. Both the website and extension use the shared scoring and audio engine. The extension removes shared indentation from selections before scoring them, which can change how a snippet sounds compared with pasting it into the site. Golden tests cover the shared engine's notes, chords, and Web Audio calls for the built-in examples.

[Watch the 48-second VS Code demo with sound](i/leitmotif-vscode-extension-demo.mp4). It shows how to start Ambient from the editor menu, enable sound, and play the file again from the status bar with the panel closed.

![Leitmotif highlights a sounding JavaScript token while the VS Code player shows Ambient playback and elapsed time.](i/leitmotif-vscode-extension-demo-still.png)

[Download the Leitmotif 1.0.0 VSIX](https://github.com/iam0k/leitmotif/releases/download/v1.0.0/leitmotif-1.0.0.vsix)

Follow the [extension quick start](overview.md#how-do-i-use-leitmotif-in-vs-code) to install it and play your first file.

<!-- section: accessibility -->
## Accessibility was part of the design work

I did not want accessibility to become a final checklist. It influenced controls, focus behavior, color, motion, status messages, and even loading states.

The work covered several parts of the experience.

- Text and syntax colors meet the contrast target in light and dark themes.
- Focus stays visible, and keyboard navigation follows the natural document order.
- Screen readers receive control names and announcements for important status changes.
- The visualizer exposes a text label, while its compact spectrum stays decorative.
- The editor has a skip link and an accessible placeholder.
- Reduced motion keeps the Jingle Bells snow still.

The snowfall exists because even careful engineering can wear a festive hat. The feature remains cheerful without making motion compulsory.

Accessibility work often improved the interface for everyone. Keeping the Play button focusable while Piano loads is one example. Clear status text is another.

<!-- section: security -->
## Privacy and security needed concrete answers

The app asks people to paste source code. That creates a responsibility, even when the project has no server.

The safeguards are simple and visible.

- Pasted code stays text. Leitmotif never executes or uploads it.
- Code is not saved between visits. Only an explicit theme choice goes into local storage.
- Input, playback, and export have limits that keep work bounded.
- A warning identifies hidden direction characters that can make source text misleading.
- A restrictive Content Security Policy allows resources only from the site itself.
- Font and piano tools pin source revisions and verify every file with SHA-256.
- **Share code** stores compressed code and the selected style in the URL fragment.

Browsers do not send that fragment to the server. The link can still reveal the code to its recipient. The interface explains this boundary instead of pretending the link is secret.

This is a small project, but supply chain discipline and honest privacy language still belong here.

<!-- section: rights -->
## Credits and licenses are part of the implementation

Piano recordings and fonts are not free just because a browser can load them. I checked their licenses, preserved attribution, and shipped the license texts beside the assets.

The application code uses the MIT License. The documentation text and images use CC BY 4.0. The Salamander piano recordings use CC BY 3.0. Onest and JetBrains Mono use the SIL Open Font License.

These choices are documented in the repository and on the generated Credits page. Respect for authorship is not paperwork added after the interesting work. It is part of publishing responsibly.

<!-- section: tests -->
## Tests became a safety net for the sound

At first, verification meant opening the page and listening. That remained useful, but it was not enough for a growing audio engine.

I moved the tokenizer, score, harmony, and audio engine into a DOM-free core. Node can load it without pretending to be a browser. A recording AudioContext stub captures every node, connection, and parameter change.

Each built-in example now has a golden snapshot. It stores event notes, bar chords, and a fingerprint of the audio graph. The suite also checks tokenizer rules, timing, limits, snippet links, and dangerous audio parameter values.

The tests do not decide whether music is beautiful. They answer a narrower and very useful question. Did this change alter the music when I did not mean to?

<!-- section: discoverability -->
## A finished project needs more than application code

The public release added work that is easy to overlook. The page received proper titles, descriptions, icons, a social card, structured data, and a sitemap. Semantic headings and useful copy help both search engines and AI answer systems understand the project.

![The Leitmotif social preview card says Hear your code and shows a live spectrogram.](../assets/social-card.png "The preview card gives a quick sense of Leitmotif when someone shares the page.")

The documentation grew into an overview, architecture guide, sonification guide, development guide, accessibility statement, and security page. Markdown remains the source of truth. A small generator builds the styled HTML pages and checks links, headings, dates, and code fences.

Animated documentation has still frames for reduced motion. The default orchestra legend exists in HTML before JavaScript runs. The site stays useful to crawlers, readers, and visitors with scripting problems.

I also learned when not to add a file. A `robots.txt` inside a GitHub project site cannot live at the host root, where crawlers expect it. The correct answer was a sitemap and Search Console, not one more decorative checkbox.

<!-- section: ai -->
## How I worked with AI agents

The editor is a good example of how I worked with agents. Keeping the syntax colors was one requirement. Enter and undo had to work as expected, too. A screenshot could show that the colors looked right. I had to use the editor to see whether the fix held up.

I used a similar process across the project.

1. Describe how the feature should behave and what the change needs to preserve.
2. Give the agent the relevant context and keep the task small enough to review.
3. Read the diff and try the change. For sound, that meant listening as well as running tests.
4. Write down decisions in the project instructions, docs, or tests so they carry into the next change.

When an agent surfaced an issue, I still had to understand what it meant for someone using the app. A fix for a tab running in the background, for example, had to keep the music going and let playback finish even when the browser stopped drawing the visualizer.

<!-- section: lessons -->
## What I learned from the project

Leitmotif is still a small web application. That is exactly why it became a useful exercise in modern product thinking.

A playful idea still benefits from deterministic behavior. A local app still needs a threat model. A colorful interface still needs contrast and keyboard support. A static site still needs performance work, documentation, attribution, tests, and discoverability.

The project also reminded me why I enjoy development. One day the problem is harmony. The next day it is a caret placeholder, a CSP rule, or a bass note leaking into reverb. The craft lives in moving between those levels without losing the original sense of play.

Leitmotif now lets a visitor paste code, hear it, see why it sounds that way, export it, and share it. More important to me, the path from the first experiment to the current version is visible in the product.

<!-- read-next -->
- [Install the VS Code extension](overview.md#how-do-i-use-leitmotif-in-vs-code): Get the VSIX and hear your own code inside your editor.
- [Web Audio architecture](architecture.md): Follow the score through live playback and export.
- [Code sonification](sonification.md): See the exact rules for pitches, chords, and rests.
