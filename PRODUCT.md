# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
One person: the owner's wife (written "HER" in repo docs; her real name lives only in `config.js`). She opens the site once, on her birthday, on an iPhone (15 Pro, 393x852, or 12 Pro Max, 428x926), in Safari, usually alone, with sound on. She is NOT a technical user and must never get stuck. [confirmed in earlier owner messages]
Second user: the owner (not a designer). He edits text in `config.js` and drops his own pictures into `assets/`, with Claude building everything else. He writes in romanized Bengali; he does not want to be asked the same question twice. [confirmed]

## Product Purpose
A hand-built, single-use birthday surprise: an ordered journey of short touch-and-sound moments (memory book, wish + voice message, cake and candle, music box, love meter, flower garden, jar of reasons, letter, video, constellation) that ends with a closing gift sequence: a "wait, one more surprise" beat, a 3D treasure box she opens herself, a photo reveal of the real art supplies the owner bought her (acrylic paints, canvas, sketchbook), and a final handwritten-style message with his signature. Success = she feels seen and delighted, finishes every step on her own, and the gift reveal lands. [confirmed: journey order and gift theme from the owner's spec; success wording inferred]

## Positioning
A personal object, not a template: every page is one small interactive moment made for one person. Nothing is sold, tracked or shared. [inferred]

## Operating Context
Static site on GitHub Pages (index.html, style.css, main.js, config.js, gift3d.js, assets/, standalone memories.html), no build step, no frameworks. Real photos / message are added later by the owner (assets/treasure/01..05.jpg, config.js `treasure` block); until then the repo ships generic placeholders. The dev sandbox has no network, so web fonts only render on a real phone. [confirmed]

## Capabilities and Constraints
- Smooth on low-end iPhones: animate only transform / opacity (one-shot clip-path / WAAPI ok), no animated filter / box-shadow / backdrop-filter, at most 25 animated elements per page, rAF loops stop when the page is not current.
- Safari bar colours: every page keeps the pastel top/bottom 26px strips; page backgrounds, `.pst`, `.edge`, THEME are untouched. [confirmed, "bar match is perfect, do not touch"]
- Zoom disabled (double-tap guard), empty-screen taps stay silent, buttons >= 44px.
- Template mode: defaults are generic ("Add name", "Add your message"); never write real names or invented facts about the couple into repo files. [confirmed]
- All editable text lives in `config.js` with Banglish comments.

## Brand Commitments
The existing pastel world is pinned by the owner ("colours perfect, keep them"; "preserve palette, typography, animations, music, layouts"): blush #fbe0f1 / rose #f9cfe8 / lilac #ecd0f4 / pearl #f2dff3 page gradient, deep-rose ink, ruby accent, rose-gold + gold foil + cream paper, Cormorant Garamond italic display, Caveat handwriting, Fredoka UI, Pinyon Script for the signature, liquid-glass controls. The owner loves the standalone memory book (memories.html, "Pink Élégance"); the new pages should feel like its sibling. [confirmed]

## Evidence on Hand
No real gift photos or final message yet: `assets/treasure/01..05.jpg` are generated placeholders and `config.js` `treasure.finalMessage` is a placeholder. Do not fabricate memories, captions about real events, or claims about the couple.

## Product Principles
1. One person, one moment per page: no menus, no chrome, nothing to learn.
2. She can never get stuck: every beat advances by an obvious touch, or by itself.
3. Quiet frame, one memorable thing: boldness is spent on the 3D treasure box, everything around it stays calm.
4. Honest placeholders: generic text now, the owner's words later, nothing invented.
5. Light on every phone: a static fallback exists for anything heavy (3D box falls back to an SVG box).

## Accessibility & Inclusion
Contrast >= 4.5:1 for body text (3:1 for large), 44px tap targets, reduced-motion path (crossfades only, no idle 3D motion), visible keyboard focus on interactive elements.
