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

# Leitmotif security and privacy: Your code stays in the tab

Leitmotif, an open-source code sonification tool, asks people to paste source code that may be private. This page explains what the app protects, the risks it guards against, and the limits of those protections.

<!-- section: threats | What Leitmotif protects -->
## What does Leitmotif protect, and from what?

Leitmotif protects the code you paste and the device you paste it on. It guards against three risks:

<!-- table: Leitmotif threat model; stack -->
| Risk | Example | Protection |
| --- | --- | --- |
| Code leaves the device | A bug or injected script sends the snippet to a server. | The page makes no network requests of its own, and the Content Security Policy blocks connections and outside resources. |
| Pasted text runs as code | A snippet contains HTML or a script that the page renders or executes. | The editor reads only plain text and renders it as text. Leitmotif never executes the snippet. |
| A tampered dependency | A downloaded sample or font file is changed at the source. | The app has no runtime dependencies, and build tools check every downloaded file against a pinned SHA-256 hash. |

<!-- section: code | Pasted code -->
## What happens to the code I paste?

- **It stays in the tab.** Leitmotif keeps your code and drafts in the page's memory. Closing or reloading the tab discards them.
- **It's read as plain text.** Paste and drop accept only the `text/plain` format, and the editor displays source as text nodes, never as HTML.
- **It never runs.** Leitmotif tokenizes the text to build a score. Even the Jingle Bells example, a Python score table, is read as data without running Python.
- **It isn't shared.** **Share** sends only the page address, with any query string or fragment removed.

The only value Leitmotif stores is your theme choice, under the `leitmotif-theme` key in local storage. There are no cookies, analytics, or tracking scripts.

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

The Piano samples ship inside a local script and are decoded in the browser, so they need no media requests. **Save WAV** creates the file in memory and downloads it from a local object URL.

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
- **Your own copies.** A WAV export or text you copy elsewhere is outside Leitmotif's control.
- **Size limits.** The editor accepts up to 64,000 UTF-16 code units, and playback covers at most 4,000 notes and rests. These caps limit how much work one paste can create, but a slow device can still lag on a long snippet.

<!-- section: report | Report a vulnerability -->
## How do I report a security problem?

Report it privately through **Report a vulnerability** on the [repository's Security tab](https://github.com/iam0k/leitmotif/security). Please don't open a public issue for a security problem.

<!-- read-next -->
- [Web Audio architecture](architecture.md): See how the editor and playback handle source text.
- [Accessibility](accessibility.md): Use Leitmotif with a keyboard, a screen reader, or no sound.
