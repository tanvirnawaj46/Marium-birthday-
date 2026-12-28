---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: ["style.css","main.js","gift3d.js","config.js"]
---

# Surface brief: closing gift pages p21-p24

Scope: four new pages inside index.html, appended after the constellation page p18: p21 intro ("Wait... one more surprise"), p22 3D treasure box, p23 painting-materials photo reveal, p24 final message + signature. They EXTEND an established world (the site's pastel rose/lilac look, sibling of memories.html "Pink Elegance"); no new identity, no DESIGN.md change.
Mode: Experience (she is inside the work; chrome recedes).
Audience and job: the owner's wife, alone, iPhone in hand, sound on; build one beat of anticipation, let her open the gift herself, show the real gifts (acrylic paints, canvas, sketchbook), end with the owner's own words.
Proof: real photos arrive later (assets/treasure/01..05.jpg, placeholders now); message text arrives in config.js treasure block. Nothing about the couple is invented.
Constraints: project rules in .claude/CLAUDE.md win over generic craft advice: bar colours / THEME / .edge / .pst untouched (top and bottom 26px pastel), animate only transform/opacity (one-shot clip-path ok), <=25 animated elements per page, timers via later(), rAF stops off-page, zoom stays disabled, empty taps silent, targets >=44px, iPhone 393x852 and 428x926, low-end phones (static SVG fallback for the 3D box).
Open decisions: none. Structure roll skipped on purpose: specified request (the owner's 16-step spec fixes the four pages and their order).

## Direction contract

THESIS: The last four pages are one quiet art-studio atmosphere whose single bold moment is a 3D treasure box she opens with her own touch; it refuses the confetti-and-fireworks ending every birthday site ships and lets the real gifts do the emotional work.

OWN-WORLD: Page gradient blush > rose > lilac > pearl (fixed, bar-safe). Ink deep berry (#7c2160 / #8f2a74), ruby #c0286e for brush strokes and primary buttons, rose-gold (#f3cbb8 > #d99a8a > #b9675f) for frame mouldings, pin and brads, cream #fffaf6 mats and card, acrylic dabs rose #e8588d / coral #ff8a6b / gold #f5b83d / lilac #a98be0 and one aqua #79cdbd. Recognizable without content: authored bristle-smear and splat SVGs, a hanging satin ribbon with bow, a gilded gallery frame on a V-wire and nail, paint-dab pagination dots, a glass hint chip, a cream card with a rose-gold double rule. Type: Cormorant Garamond italic display, Caveat hand, Pinyon Script signature, Fredoka controls.

STORY: She reads "Wait..." and understands one more surprise is coming (taps Show me), meets a closed box and understands she is the one who opens it (drags to turn it, taps to open: the lid lifts off, a heart rises, paint bursts), sees her real gifts hung one by one like a tiny gallery (taps, swipes or waits, then One last thing), and ends on the owner's own words and signature; a final Up-next card offers Start again.

FIRST VIEWPORT: p22 at 393x852: title "Your treasure box" under the 26px strip; a ~330px square canvas centred on a soft pearl glow holding the cream box, blush lid, rose satin ribbon and rose-gold heart, slowly turning; low-contrast acrylic splats in the corners, a palette bottom-left and a brush bottom-right; a glass chip "tap the box to open it" above the bottom strip. Primary action = the box itself (tap, or drag to turn).

FORM: seed: none (pinned), quoted words from the owner: "exact order", "do not redesign ... only change order", "pink + cream, satin ribbon, realistic 3D opening, acrylic-paint details". Structure roll skipped (specified request).

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
