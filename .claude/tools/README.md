# test tools (Playwright is preinstalled: require('playwright'))
Start the site first:  `cd /home/claude/marium-birthday- && (setsid nohup python3 -m http.server 8766 >/dev/null 2>&1 &)`
- `node .claude/tools/shots.js 393 852 4 5 12`   -> screenshots to $OUT (default /tmp/shots) as p<n>_<w>.png (omit pages = all). Read them with the Read tool.
- `node .claude/tools/flow.js`                   -> visits every page in FLOW, prints cur/on-page/errors
- `node .claude/tools/audio-peak.js chime key star:14:90`   -> plays SFX names (name:N:ms = N overlapping calls SFX.name(i) every ms), prints peak (must stay < 0.95)
Output noise from the proxy ("agent-proxy"/fonts) can be ignored: pipe through `grep -v "agent-proxy\|Allowed\|For details\|googleapis"`.

## Added 2026-11-13 (all need the local server: `cd <repo> && (setsid nohup python3 -m http.server 8766 >/dev/null 2>&1 &)`)
- `monkey.js W H [pages] [late]`  random taps on EMPTY screen of every page. Expect `ok` (no page change, no sound, video not restarted). `late` = p5 after 12s, p11 after end. (p4 changes page by its own 5.3s timer, p17/p7/p14/p6/p12 react because their objects fill the screen: fine.)
- `scrollnext.js W H [pages]`  every gated page (page-as-scroller): ready -> chevron mark -> native wheel scroll -> 'Up next' card (ring/live/full) -> tap its button -> goes to nextOf (p12 'Play again' -> page 1). Shots: /tmp/shots/sx_W_n_{h,m,e}.png (hint / mid / end).
- `touchscroll.js W H [pages]`  REAL touch swipes (CDP Input.dispatchTouchEvent; synthesizeScrollGesture does NOT work in this harness) from 5 start points on every gated page: the page must follow the finger from anywhere (OK = scrollTop > 100 for all 5).
- `stage1.js`  functional checks: p19 box taps vs empty taps, p5 Continue only, p11 pause button / no tap-replay, go(same page) no-op.
- `video.js`  p11 end state + Up-next card button (local python server cannot seek video, so it fires `ended` by hand).
- `glassshots.js W H`  screenshots of p5/p11/p17/p19 to judge the liquid-glass look (/tmp/shots/g2_W_n.png); stitch with PIL and READ them.
- `dbltap.js W H`  double-tap zoom guard with REAL CDP touches: fast 2nd tap cancelled on any element, single/slow/far taps, swipes, long press, 2-finger, pointerdowns still delivered (p6), html.dtw window, touch-action audit of every page. Expect `ALL OK`. (iOS itself is NOT testable here.)
- `touchmisc.js W H`  REAL touches on the scrollers that are not .sc pages: p2 document scroll (3 start points), p7 carousel sideways (also with the page forced to touch-action:none), p10 letter. Expect `ALL OK`.
- `bow.js W H [outdir]`  (Job 12) p1 Cupid's Bow, Step 1-2: layout, empty taps silent, aim sweep (raw + assist windows), miss / decoy / main hit, reduced motion, 4x CPU frame times. Expect `ALL OK`. Needs the `?dbg` hook (`window.__bow`).
- `bow3.js W H [outdir]`  (Job 12) p1 Step 3: finale (hit-stop, rays, rings, halves, orb, iris from the heart, sound order), decoy love notes, streak help (3 misses ring, 5 misses #bhelp auto-shot), coach ghost, haptics stub, reduced motion, resize guard. Expect `ALL OK`. Shots bow3_W_<name>.png.
- `bowshots.js W H [outdir] [tag]`  six idle / draw / flight / hit states of p1 at device scale 2 (READ them).
- `album.js W H [outdir] [viewer,album,wall]`  (Job 13) love album: `viewer` = shared full-screen viewer (FLIP open/close pixel match, swipes, rubber band, love, keys, reduced motion); `album` (p7) = closed cover + open, per-shape frames (tall/port/sq/land/wide, no crop), real-touch swipes (1 page per swipe, scroll-snap-stop, peek), prev/next (quick double tap), keys, heart + persistence, FLIP from the album photo (Ken Burns zoom), Play story (pause on touch), gate (#g7 at the end / 45 s), read-it-again, resize, replay re-init (no duplicate handlers), missing picture, `frame:` override, reduced motion, 4x CPU frame times; `wall` = p14 (Step 3). Expect `ALL OK`. Shots: <outdir>/al_<W>_*.png.
- `dummyart.js`  (Job 13) regenerates the 11 dummy pictures `assets/album/01..11.jpg` (SVG scenes rendered with Playwright, seeded, <=150KB each, mixed shapes: 2 tall, 3 portrait, 2 square, 2 landscape, 2 wide). Only needed if the dummy set is edited; the owner replaces them with his own files (same names) or edits `album` in config.js.
- touchmisc.js / dbltap.js / states.js were updated for the album: p7 starts CLOSED (cover) - tests open it with `#aop` first; pages are `#car .ap`.

## Added 2026-12-17 (Pink Élégance memory book = standalone `memories.html`)
- `pink.js W H [outdir] [rm]`  memories.html: opening screen (no autoplay, inert main, circle transition), overflow, 15 photos WebP + lazy, every reveal fires, lightbox (open/prev/next/keys/swipe via CDP touch/up-down close/Esc/focus return), music loads only after the tap, console errors, screenshots 01..07 in outdir. `rm` = reduced motion. Expect `ALL OK`.
- `pinkart.py`  regenerates the 15 neutral placeholder pictures `assets/pink/01..15.webp` (numpy + PIL). Only needed if the placeholders are edited; the owner replaces them with his own files (same names, any shape) or edits `pink.photos` in config.js.
- monkey.js now skips real links (`a[href]`, the p12 memory-book link) when picking 'empty screen' taps.

## Added 2026-12-19 (Job 16: picture tab polish)
- `photofix.py OUTDIR SET`  realistic TEST photos (gradient + horizon + face circle in the upper third + magenta border + diagonals + printed size so any crop is visible). SET = `land` 1600x1200 | `port` 1200x1600 | `selfie` 900x1600 | `mixed`. Writes OUTDIR/album/01..11.jpg + OUTDIR/pink/01..15.webp.
- `photoaudit.js SET [W H]`  copies the repo to /tmp/aud/site_SET, overlays the test photos, serves it on :8767 and prints memory-book frame sizes vs photo sizes (`[idx, photo, frame, frame ar]`), then shots of memories.html (full page), album p7 pages, wall p14 and the viewer in /tmp/aud/shots/SET_W_*.png (READ them). Expect `errors []` and frame ar ~ photo ar x1.06 (clamped .56..1.9).

## Added 2026-12-19 (Job 17: design excellence pass)
- `audit_ui.js [W H] [pages...]`  per FLOW page: tap targets (<44px), WCAG text contrast (screenshot with all text transparent -> real background behind each text box; large text 3:1, else 4.5:1), tiny text (<11px). Skips emoji-only text and gradient-clip headings (listed as 'check by eye'). Env `URL` (default index.html?noflow on :8766), `OUT` = dir for audit_W.json. NOTE p0 'Unwrap it' sits under the scratch foil (measure after scratching), p10 letters mid ink-in = artifacts. Prints TOTAL line at the end; a run at 428 takes ~3 min (do not share the CPU with other test runs).
- `treasure.js W H` : closing gift pages p21 p22 p25 p23 p26 p24 (journey order, inventory, reveal, collection, birthday, bar colours). Screens in /tmp/treasure.
- `giftart.js` : placeholder gift pictures -> assets/treasure/. `strokes.py` : paint strokes + florals -> assets/art/.
- `journey.js W H` : real start -> memory book end button -> tree page directly, journey order, Up-next titles.
- `theme.js W H`: look check of every journey page (pearl ground, rosewood serif titles + DM Sans buttons, no emoji, matching bar strips). `fonts.js`: serves the real fonts to screenshots from a local @fontsource install (FONTS_DIR).
- `a11y.js [W H]`: calm-motion switch, keyboard access on every game, all stars on screen.
- `envelope.js W H` : p8 invitation (both the button and the envelope open it) -> p10 letter -> video.
