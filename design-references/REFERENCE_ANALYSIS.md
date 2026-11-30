# Reference Website Visual Analysis & Storyboard

**Primary Video Reference:** `Screen_Recording_2026-11-30_132429.mp4` (22 seconds, `00:00` – `00:22`)  
**Note on Input Files:** `design-references/reference-website.mp4` and `design-references/current-starkven-website.mp4` were not present as separate files in the workspace; the attached `Screen_Recording_2026-11-30_132429.mp4` was inspected frame-by-frame (`00:00` to `00:21`), and the current STARKVEN site was inspected via its live rendered screenshots (`reports/phase-1-reference-screenshots/`) and source components.

---

## Storyboard & Section-by-Section Specification

### Section 01 — Top Navigation (`00:00`, `00:19–00:21`)
- **Position:** Top of viewport, single horizontal bar (`h-16` / `64px`–`72px`).
- **Width / Alignment:** Full container width (`max-w-[1440px]`), evenly spaced centered-across navigation links.
- **Background:** `#0A0A0C` seamless with hero canvas.
- **Typography:** `11px`–`12px`, uppercase, medium tracking (`0.12em`), crisp off-white `#E4E4E7` / `#FFFFFF`.
- **Links:** 4 primary items in reference (`ABOUT`, `CUSTOMERS`, `PROJECTS`, `CONTACT`), ultra-clean with generous whitespace.
- **Animations / Scroll:** Clean fade-in on load; sticky/translucent backdrop on scroll.

### Section 02 — Hero Fold (`00:00`, `00:19–00:21`)
- **Position:** Above the fold (`min-h-[85vh]` to `100vh`).
- **Background:** Pitch-black `#0A0A0C` with subtle radial ambient glow behind the centerpiece.
- **Typography:**
  - Giant full-width **single-line** uppercase headline across the upper canvas (`"HI, I'M ALEX"` in reference — ~`clamp(3.5rem, 11vw, 10.5rem)`, `font-weight: 800`, tight leading `0.9`, `#FFFFFF`).
- **Columns & Placement:**
  - **Centerpiece:** Large studio-lit focal visual centered beneath/overlapping the headline baseline.
  - **Left Flank:** Short uppercase-tracked bio/positioning copy (`max-w-[260px]`, `12px–13px`, `leading-relaxed`).
  - **Right Flank:** Single prominent **violet-magenta gradient pill CTA** (`rounded-full`, `px-7 py-3.5`, `bg-gradient-to-r from-[#7C5CFF] to-[#C048FF]`, uppercase `11px` bold label).
  - **Bottom Strip:** 5-column horizontal trust/capability logo bar (`max-w-5xl mx-auto`, monochrome white/muted icons + small labels).
- **Animations:** Staggered hero headline reveal, centerpiece scale/float entrance, subtle scroll-linked parallax on centerpiece.

### Section 03 — Dual-Row Horizontal Showcase Gallery (`00:01–00:02`)
- **Position:** Immediately below hero fold.
- **Width / Height:** Full-bleed `100vw` (`overflow-hidden`), 2 stacked horizontal rows (`gap-4` / `gap-5`).
- **Background:** `#0A0A0C`.
- **Card Shapes & Imagery:** Rounded-2xl (`16px`–`20px`) rich, colorful, high-contrast studio visual tiles (`~320px–420px` wide, `aspect-[16/10]`, `border border-white/10`), zero text clutter inside the tiles.
- **Scroll Behaviour / Motion:** Row 1 translates left and Row 2 translates right (opposite-direction horizontal parallax / smooth continuous drift).

### Section 04 — About Section (`00:03–00:04`)
- **Position:** Full-height centered editorial band (`min-h-[80vh] flex items-center justify-center`).
- **Background:** `#0A0A0C` with 4 floating decorative studio objects anchored near the 4 corners (top-left, top-right, bottom-left, bottom-right) creating depth.
- **Typography & Alignment:**
  - Centered giant uppercase `"ABOUT ME"` (`clamp(3rem, 7.5vw, 6.5rem)`).
  - Centered 4-line positioning paragraph (`max-w-xl mx-auto`, `15px–16px`, `#D4D4D8`).
  - Centered gradient pill CTA (`rounded-full`, violet-magenta gradient).
- **Animations:** Word/line reveal on scroll; subtle independent Y-axis parallax float on the 4 corner objects.

### Section 05 — Services Section (`00:05–00:08`)
- **Position:** First high-contrast light section (`py-24 md:py-32`).
- **Background:** Crisp light `#F4F4F6`, text `#0A0A0C`.
- **Typography:**
  - Giant chunky left-aligned uppercase `"SERVICES"` (`clamp(3.25rem, 8vw, 7rem)`).
- **Layout & Columns:**
  - Vertical stack of numbered rows (`01`, `02`, `03`, `04`) separated by `1px solid #D4D4D8` dividers.
  - Each row: 2-column grid (`140px–220px` left column for huge bold index `01`, right column for bold uppercase service title + 2-line concise description).
- **Interactions:** Clean editorial rows by default; hover highlight + click-to-expand drawer/panel for deliverables & scope disclosures.

### Section 06 — Projects Section (`00:09–00:12`)
- **Position:** Dark contrast section (`py-24 md:py-32`).
- **Background:** `#0A0A0C`.
- **Typography:** Giant centered uppercase `"PROJECTS"`.
- **Card Shapes & Borders:**
  - Full-width stacked containers (`rounded-[28px] border border-white/20 bg-[#0E0E12] p-6 md:p-8`).
  - **Sticky stacking effect:** Cards stack cleanly with subtle top offset as user scrolls through `01`, `02`, `03`.
  - **Container Header:** Large bold `01` + uppercase project title & subtitle on the left; outlined pill CTA (`VIEW PROJECT`, `rounded-full border border-white/30`) on the right.
  - **Container Body:** **2 large equal-width side-by-side visual preview panels** (`grid-cols-1 md:grid-cols-2 gap-4`, `rounded-2xl overflow-hidden aspect-[16/10]`) showcasing rich imagery/UI previews.

### Section 07 — Social Proof / Growth Outcomes Marquee Grid (`00:13–00:14`)
- **Position:** Dark `#0A0A0C` section (`py-24`).
- **Typography:** Centered mixed-case bold heading (`"What Clients Are Saying"` -> adapted for STARKVEN without fake testimonials into `"Built For Measurable Growth"` / `"Packages & Growth Outcomes"`).
- **Card Shapes & Layout:**
  - Horizontal rows of rounded-3xl bordered pill-cards (`rounded-[28px] border border-white/20 bg-[#121216] p-6`), containing concise statement text + bottom row with circular badge/icon + bold uppercase label.
- **Scroll Behaviour:** Smooth horizontal offset / staggered row motion.

### Section 08 — Contact Section (`00:15–00:16`)
- **Position:** Second high-contrast light section (`py-24 md:py-32 pb-36`).
- **Background:** `#F4F4F6`.
- **Columns & Alignment:** 12-column split:
  - Left (`lg:col-span-5`): Stacked oversized `"LET'S GET IN TOUCH"` + violet email link (`#7C5CFF`) + subtle abstract studio accent graphic at the lower-left/upper-right edge.
  - Right (`lg:col-span-7`): Clean **underline-only form inputs** (`border-b border-black/25 bg-transparent py-3`): row 1 has `Full Name` + `Phone` (2 columns), row 2 has `Email`, row 3 has `Message`, followed by a **full-width light-violet/periwinkle gradient pill `SEND` button**.

### Section 09 — Footer (`00:17–00:18`)
- **Position:** Bottom of page, `rounded-t-[36px]` overlapping the bottom edge of the light Contact section.
- **Background:** `#0A0A0C`.
- **Top Grid:** Oversized stacked brand wordmark (`STARKVEN` / `TECHNOLOGIES`) on the left (`col-span-6`), `SOCIAL` links column (`col-span-3`), `CONTACT` details column (`col-span-3`).
- **Bottom Strip:** **Full-width oversized geometric colorful emblem/letterform strip** spanning edge-to-edge across the base of the footer.
