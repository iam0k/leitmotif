<!-- docs-page
kicker: Accessibility
title: Accessibility Statement | Leitmotif
description: How Leitmotif supports keyboard, screen reader, low-vision, Deaf, and reduced-motion users, which WCAG 2.2 level it targets, and its known limitations.
og-description: How Leitmotif supports keyboard, screen reader, low-vision, Deaf, and reduced-motion users, and where it still falls short.
twitter-description: Keyboard, screen reader, contrast, and reduced-motion support in Leitmotif, plus its known accessibility limitations.
proficiency: Beginner
published: 2026-12-01
modified: 2026-12-01
-->

# Leitmotif accessibility: Hear and see your code

Leitmotif is an open-source code sonification tool, so its main output is sound. This page explains how to use it with a keyboard, a screen reader, browser zoom, or reduced motion, and how to follow the music if you can't hear it.

<!-- section: target | Accessibility target -->
## What standard does Leitmotif aim for?

Leitmotif aims to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at Level AA. It hasn't had a formal audit, so this page describes design decisions and checks rather than certified conformance. The [known limitations](#what-doesnt-work-well-yet) list the gaps.

<!-- section: keyboard | Keyboard -->
## Can I use Leitmotif with only a keyboard?

Yes. Every control is a native button or link, so **Enter** and **Space** work everywhere.

- **Tab** and **Shift+Tab** follow the page order, including the code editor. The editor never captures **Tab**, so focus can always move on. To indent code, type spaces; pasted tabs become four spaces.
- **Skip to the code editor** is the first stop on the page.
- In the **Music style** menu, use the arrow keys, **Home**, and **End** to move, and **Escape** to close it. **Tab** closes the menu and continues from the style button.
- Focused controls show a visible outline and a short hint that explains them. Press **Escape** to dismiss the hint.

<!-- section: screen-readers | Screen readers -->
## What do screen readers announce?

- The editor is a labeled multi-line text box, **Code to sonify**, and reports when it becomes read-only during playback.
- Status lines announce Piano loading, a shortened playback, WAV export progress and errors, **Clear** and **Undo**, **Share** and **Share code** results, and the notes above the editor: **Code from a link**, a link that couldn't be opened, and **Hidden characters**.
- Each note pairs an icon with a title and a sentence, so it never depends on color. Its dismiss button is in the tab order, and dismissing a note moves focus to the editor.
- While the Piano samples load, **Play** stays in the tab order and reports itself as unavailable instead of disappearing.
- **Play** becomes **Stop** during playback. The style menu reports which style is selected, and the visualizer buttons report which view is on.
- The visualizer canvas is labeled with the current view, such as **Live spectrogram**. Decorative symbols and the compact spectrum are hidden from assistive technology.

<!-- section: vision | Contrast, color, and zoom -->
## How does Leitmotif handle contrast, color, and zoom?

Text, including every syntax color, has a contrast ratio of at least 4.5:1 against the editor in both the light and dark themes. The playing token keeps the main text color over a tint of its voice color. The orchestra legend names each instrument in text, so its color marks are never the only cue.

Leitmotif follows your system's light or dark setting until you choose a theme. The layout reflows to phone widths, and the controls wrap above the editor instead of scrolling sideways.

<!-- section: hearing | Without sound -->
## Can I follow the music without hearing it?

Yes. Every sound has a visual counterpart:

- The editor highlights each token as it plays.
- **Piano Roll** draws the pitch and length of each note and labels a name when its note returns.
- **Notes** shows recent pitches on a treble and bass staff.
- **Spectrogram** shows the frequencies of the mix over time.
- **Meet the little code orchestra** lists in text which instrument each kind of token plays.

Loading states, errors, and other messages always appear as text, never as sound alone.

<!-- section: motion | Reduced motion -->
## What changes if I prefer reduced motion?

When your system asks for reduced motion, the holiday snowfall stays still, and new notes on the **Notes** staff appear without a swell. The visualizers move only during playback, and **Stop** ends it at any time. In this documentation, animated clips show a still frame instead.

<!-- section: limitations | Known limitations -->
## What doesn't work well yet?

- The visualizations are images. A screen reader hears the name of the current view, but not the notes or frequencies in it.
- Screen readers aren't told which token is playing. Announcing every note would talk over the music, so the active token is visual only.
- Leitmotif hasn't been tested in a formal audit with assistive technology users.

<!-- read-next -->
- [Security and privacy](security.md): See what happens to the code you paste.
- [Leitmotif overview](overview.md): Play your first snippet.
