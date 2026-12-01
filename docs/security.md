<!-- docs-page
kicker: Security
title: Security and Privacy | Leitmotif
description: How Leitmotif keeps pasted source code in the browser tab, never executes it, blocks outside requests with a Content Security Policy, and verifies third-party assets.
og-description: How Leitmotif keeps pasted code in the browser tab, never runs it, and blocks outside requests with a Content Security Policy.
twitter-description: Pasted code stays in the tab and never runs: how Leitmotif handles security and privacy.
proficiency: Expert
published: 2026-12-01
modified: 2026-12-01
-->

# Leitmotif security and privacy: Your code stays in the tab until you share it

Leitmotif, an open-source code sonification tool, asks people to paste source code that may be private. This page explains what the app protects, the risks it guards against, and the limits of those protections.

<!-- section: threats | What Leitmotif protects -->
## What does Leitmotif protect, and from what?

Leitmotif protects the code you paste and the device you paste it on. It guards against five risks:

<!-- table: Leitmotif threat model; stack -->
| Risk | Example | Protection |
| --- | --- | --- |
| Code leaves the device | A bug or injected script sends the snippet to a server. | The page makes no network requests of its own, and the Content Security Policy blocks connections and outside resources. |
| Pasted text runs as code | A snippet contains HTML or a script that the page renders or executes. | The editor reads only plain text and renders it as text. Leitmotif never executes the snippet. |
| A tampered dependency | A downloaded sample or font file is changed at the source. | The app has no runtime dependencies, and build tools check every downloaded file against a pinned SHA-256 hash. |
| A crafted snippet link | A link carries a malformed or oversized payload. | Leitmotif parses a link only as JSON, caps its size before and during decompression, and shows the code as text. |
| Code that misleads the reader | Invisible direction characters make code read differently from what it does, or a comment asks the visitor to run something. | A warning names the lines with direction characters, and a note marks linked code as written by someone else. |

<!-- section: code | Pasted code -->
## What happens to the code I paste?

- **It stays in the tab.** Leitmotif keeps your code and drafts in the page's memory. Closing or reloading the tab discards them.
- **It's read as plain text.** Paste and drop accept only the `text/plain` format, and the editor displays source as text nodes, never as HTML.
- **It never runs.** Leitmotif tokenizes the text to build a score. Even the Jingle Bells example, a Python score table, is read as data without running Python.
- **It's shared only when you ask.** **Share code** puts the code into a link, as described below. The footer's **Share** sends only the page address, with any query string or fragment removed.

> [!NOTE]
> The only value Leitmotif stores is your theme choice, under the `leitmotif-theme` key in local storage. There are no cookies, analytics, or tracking scripts.

<!-- section: links | Snippet links -->
## What's inside a snippet link?

**Share code** builds a link such as `https://iam0k.github.io/leitmotif/#code=1.…`. The part after `code=` holds the code and the style name as JSON, compressed with the browser's `CompressionStream` and written in URL-safe Base64. Browsers without `CompressionStream` write the same JSON uncompressed, after `0.` instead of `1.`.

- **The server never sees the code.** It sits in the fragment, the part after `#`, which browsers keep to themselves and never send in a request. GitHub Pages receives only the page address.
- **Anyone with the link can read the code.** The link isn't encrypted; decoding it takes a few lines of code.
- **Opening a link is safe.** Leitmotif decodes the link in the tab, parses only JSON, accepts only a known style name, and loads the code as text, like a paste. It never runs the code or starts playback. A **Code from a link** note says that someone else wrote the code. A link that is too long, cut off, or malformed shows a message and loads nothing.
- **Hidden characters are flagged.** Unicode direction controls (U+202A–U+202E and U+2066–U+2069) can reorder how code displays, an attack known as Trojan Source. When the editor contains any, from a link or a paste, a warning names the lines. Leitmotif shows the code unchanged, so what you see is what was shared.
- **Size is capped.** Linked code has the editor's 64,000-character limit. Decompression stops as soon as the output grows past what a snippet of that size could need, so a short link can't expand into a large amount of memory.

> [!NOTE]
> Like any address, an opened snippet link is saved in the browser history with its code. Apps that receive the link, such as chat apps and link shorteners, can keep a copy too.

<!-- section: csp | Content Security Policy -->
## How does the Content Security Policy work?

GitHub Pages can't send custom HTTP headers, so every page declares its policy in a `<meta>` tag right after `<meta charset>`:

```text
default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self';
img-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'
```

The policy blocks everything by default and then allows only scripts, styles, fonts, and images from the site itself. As a result:

- Scripts from other origins, inline scripts, and inline event handlers don't run.
- `fetch()`, XHR, and WebSocket connections are blocked, and images load only from the site itself.
- Plugins, form submissions, and `<base>` URL rewrites are disabled.

The Piano samples ship inside a local script and are decoded in the browser, so they need no media requests. Snippet links are compressed and decompressed in memory, so they need no requests either. **Save WAV** creates the file in memory and downloads it from a local object URL.

<!-- section: supply-chain | Third-party files -->
## How are third-party files verified?

Leitmotif uses no JavaScript libraries and loads nothing from other servers at run time. The only third-party files are the Piano samples and the fonts, which the project bundles at build time:

- `tools/bundle-piano-samples.mjs` downloads the samples from one pinned Tonejs/audio commit.
- `tools/fetch-fonts.mjs` downloads the fonts from Google Fonts and the license texts from a pinned google/fonts commit.

Both tools compare every file with a SHA-256 hash stored in the tool and write nothing if one doesn't match. The generated files are committed, so the site serves bytes that were reviewed. The [development guide](development.md#how-do-i-regenerate-the-piano-sample-bank) explains how to update them.

<!-- section: limits | Limits -->
## What are the limits of these protections?

- **Framing.** A `<meta>` policy can't set `frame-ancestors`, so another site can show Leitmotif in a frame. The app has no accounts or sensitive actions, which keeps that risk low.
- **Browser extensions.** Extensions can read any page, including the editor. The policy doesn't restrict them.
- **Your own copies.** A WAV export, text you copy elsewhere, or a snippet link you share is outside Leitmotif's control.
- **Size limits.** The editor accepts up to 64,000 UTF-16 code units, and playback covers at most 4,000 notes and rests. These caps limit how much work one paste can create, but a slow device can still lag on a long snippet.

<!-- read-next -->
- [Web Audio architecture](architecture.md): See how the editor and playback handle source text.
- [Accessibility](accessibility.md): Use Leitmotif with a keyboard, a screen reader, or no sound.
