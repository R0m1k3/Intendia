---
name: Intendia
description: A calm chat client for Hermes Agent in light Nord; Frost blue acts, one Aurora orange marks what waits for the owner.
colors:
  paper: "#eceff4"
  sheet: "#ffffff"
  raised: "#e5e9f0"
  line: "#dbe0e8"
  ink: "#242933"
  ink-soft: "#4c566a"
  ink-faint: "#586379"
  accent: "#4c6e9e"
  accent-strong: "#3f5f8c"
  accent-soft: "#dfe7f1"
  accent-ink: "#3f5f8c"
  on-accent: "#ffffff"
  iron: "#eceff4"
  iron-raised: "#ffffff"
  iron-line: "#dbe0e8"
  on-iron: "#2e3440"
  on-iron-soft: "#4c566a"
  bubble: "#e3eaf3"
  gold: "#c0643f"
  gold-ink: "#a4512f"
  gold-soft: "#fbefe9"
  gold-line: "#ecc4b4"
  ok: "#3d6b2a"
  ok-soft: "#edf4e6"
  dot-ok: "#7fa35f"
  warn: "#875c0e"
  warn-soft: "#fbf5e6"
  bad: "#a63a46"
  bad-soft: "#f9ebec"
typography:
  headline:
    fontFamily: "Schibsted Grotesk Variable, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "19px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.015em"
    fontFeature: "\"cv05\", \"cv08\""
  title:
    fontFamily: "Schibsted Grotesk Variable, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: 1.375
    letterSpacing: "-0.01em"
    fontFeature: "\"cv05\", \"cv08\""
  section:
    fontFamily: "Schibsted Grotesk Variable, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.5
    fontFeature: "\"cv05\", \"cv08\""
  body:
    fontFamily: "Schibsted Grotesk Variable, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "\"cv05\", \"cv08\""
  control:
    fontFamily: "Schibsted Grotesk Variable, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.43
  chip:
    fontFamily: "Schibsted Grotesk Variable, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.5
  meta:
    fontFamily: "Schibsted Grotesk Variable, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "12.5px"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "Schibsted Grotesk Variable, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1
  code:
    fontFamily: "Source Code Pro Variable, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: "6px"
  md: "8px"
  lg: "10px"
  card: "12px"
  xl: "14px"
  2xl: "20px"
  full: "9999px"
spacing:
  inset: "8px"
  row-x: "14px"
  row-y: "10px"
  pane: "16px"
  detail: "24px"
  rail: "64px"
  list: "clamp(300px, 28vw, 400px)"
  content-max: "860px"
  touch: "44px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.control}"
    rounded: "{rounded.lg}"
    padding: "0 14px"
    height: "34px"
  button-primary-hover:
    backgroundColor: "{colors.accent-strong}"
  button-primary-disabled:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink-faint}"
  button-secondary:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.lg}"
    padding: "0 14px"
    height: "34px"
  button-secondary-hover:
    backgroundColor: "{colors.paper}"
  button-ghost:
    textColor: "{colors.ink-soft}"
    typography: "{typography.control}"
    rounded: "{rounded.lg}"
    padding: "0 14px"
    height: "34px"
  button-ghost-hover:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
  button-danger:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.bad}"
    typography: "{typography.control}"
    rounded: "{rounded.lg}"
    padding: "0 14px"
    height: "34px"
  button-danger-hover:
    backgroundColor: "{colors.bad-soft}"
  input:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "0 12px"
    height: "36px"
  chip:
    textColor: "{colors.ink-soft}"
    typography: "{typography.chip}"
    rounded: "{rounded.full}"
    padding: "0 12px"
    height: "28px"
  chip-selected:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent-ink}"
  tag:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink-soft}"
    rounded: "{rounded.md}"
    padding: "1px 6px"
  rail-item:
    textColor: "{colors.on-iron-soft}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
  rail-item-active:
    backgroundColor: "{colors.iron-raised}"
    textColor: "{colors.accent-ink}"
  list-row:
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "10px 14px"
  list-row-selected:
    backgroundColor: "{colors.sheet}"
  owner-bubble:
    backgroundColor: "{colors.bubble}"
    textColor: "{colors.on-iron}"
    rounded: "{rounded.2xl}"
    padding: "10px 16px"
  composer:
    backgroundColor: "{colors.sheet}"
    rounded: "{rounded.2xl}"
    padding: "8px 8px 8px 12px"
  send-button:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.lg}"
    size: "34px"
  waiting-card:
    backgroundColor: "{colors.gold-soft}"
    textColor: "{colors.gold-ink}"
    rounded: "{rounded.md}"
    padding: "16px"
  avatar:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent-ink}"
    rounded: "{rounded.full}"
    size: "28px"
---

# Design System: Intendia

## Overview

**Creative North Star: "OpenBot clair, Nord"**

Intendia reads like a calm native chat client, the way OpenBot does, painted in the light half of the Nord palette. The screen is two materials: a cool Snow Storm ground that carries the rail and the session list as one continuous surface, and a white sheet, inset 8 px and softly rounded, that holds the work (the session header, the thread, the composer). Polar Night ink in three tones does all the reading; Frost blue does all the acting (primary buttons, the send button, selection, focus, links). One warm Aurora orange exists, and it is spent only on what waits for the owner and on pinned sessions, so a glance at the list answers « does anything need me? ».

Readability outranks ornament. One humanist workhorse face (Schibsted Grotesk) sets everything from screen titles to rail labels, in sentence case, with code alone in Source Code Pro. Density is comfortable rather than tight: 15 px body, 34 px controls on a mouse and 44 px on a finger, rows that breathe. The world deliberately replaced the engraved, ornamental « Fer et or » look (Marcellus capitals, black iron, 4 px corners) and refuses the generic bordered admin table: lists are rows on a ground, selection is a lifted white pill, not a coloured bar.

A dark theme exists as the Polar Night counterpart of the same roles (grounds #2e3440 / #242933, Frost #88c0d0 for action, Aurora #d08770 for waiting); every token keeps its role across themes, and `:root.dark` and the `prefers-color-scheme` block carry identical values.

**Key Characteristics:**
- Snow Storm ground shared by rail and list, no hairline between them; the work area is a white sheet inset 8 px with a 14 px radius and a faint ring.
- Frost blue is the only action colour; Aurora orange is the only warm colour and means « waits for you » or « pinned ».
- Schibsted Grotesk everywhere, sentence case, weights 400/500/600; mono only for code, paths, commands and ids.
- Soft geometry: 10 px controls, 12 px cards, 14 px sheets and floating panels, 20 px bubbles and composer, full pills for filters.
- Flat at rest; a small lift marks the selected thing, a soft shadow marks what floats.
- Every control reaches 44 px under a finger.

## Colors

A cool, low-chroma Nord palette: grey-blue grounds, blue-black ink, one muted Frost blue for action and one burnt Aurora orange for attention.

### Primary
- **Frost Action Blue** (`accent`): primary buttons, the send button, the new-session button on the rail, focus outlines, the thinking dots, the native `accent-color`. Hover and pressed states darken to **Deep Frost** (`accent-strong`).
- **Frost Ink** (`accent-ink`): blue as text: links in answers, the selected chip's label, the active rail item, avatar initials, inline actions like « Ouvrir la session ».
- **Soft Frost** (`accent-soft`): the selected filter pill, avatar grounds, text selection.

### Secondary
- **Aurora Waiting Orange** (`gold`, with `gold-ink`, `gold-soft`, `gold-line`): the « Vous attend » group and the floating approval card (soft ground, orange border, `gold-ink` title), the drawn lozenge mark, the filled pin of « Épinglées » and the header's « Épinglé » state, « Répondre » in a session row. The `gold-*` token names are kept from the previous world; the hue is Nord Aurora.

### Neutral
- **Snow Storm Ground** (`paper`, also `iron` for the rail): app background behind everything, the session list pane, the rail.
- **White Sheet** (`sheet`, also `iron-raised`): the inset work area, cards, menus, dialogs, the composer, the selected list row, the active rail item.
- **Raised Snow** (`raised`): hover grounds, tags, inline code, skeleton bars, table headers.
- **Hairline** (`line`, also `iron-line`): borders, dividers, the sheet's ring, the composer's ring.
- **Polar Night Ink** (`ink`): titles and body text. **Slate Ink** (`ink-soft`): secondary text, inactive chips and rail labels, icons. **Faint Ink** (`ink-faint`): meta lines, placeholders, hints; still AA on both grounds.
- **Frost Bubble** (`bubble`): the owner's own messages in the thread.

### Status
- **Moss** (`ok`, `ok-soft`, `dot-ok`), **Ochre** (`warn`, `warn-soft`), **Berry** (`bad`, `bad-soft`): each status pairs a strong ink with its soft ground and a shape or word (full, half or empty dot; a label), never colour alone. `bad` alone draws the rail's count badges.

### Named Rules
**The One Warm Colour Rule.** Aurora orange appears only for what waits for the owner (approvals, questions, « Vous attend ») and for pinned sessions. Never for selection, navigation, primary buttons, filters or decoration.

**The Frost Acts Rule.** Anything the owner can do next in the main path is Frost blue: the primary button, the send button, the focused field, a link. Selection is Soft Frost with Frost Ink text, never a filled blue block.

**The Ink-for-Orange-Text Rule.** Orange text and small marks on light grounds use `gold-ink` (AA); `gold` is only a border or a non-text mark. Blue text uses `accent-ink`, never `accent` or white-on-sheet.

## Typography

**Display Font:** none; titles use the body face.
**Body Font:** Schibsted Grotesk Variable (with ui-sans-serif, system-ui, -apple-system, Segoe UI)
**Label/Mono Font:** Source Code Pro Variable (with ui-monospace, SFMono-Regular, Menlo, Consolas)

**Character:** one clear humanist sans doing every job, distinguished by size and weight alone, with the `cv05`/`cv08` alternates so l, I and 1 never mix; the mono face only appears where the text is literally code.

### Hierarchy
- **Headline** (600, 19px, 1.25, -0.015em): list-pane titles (« Sessions ») and screen titles, sentence case, balanced wrapping.
- **Title** (600, 17px, 1.375, -0.01em): the detail header of a session or item.
- **Section** (600, 16px, 1.5): panel and settings-section titles, empty-state titles.
- **Body** (400, 15px, 1.55; answers 1.65): the thread and running text; empty-state text capped near 46ch, detail content at 860px.
- **Control** (500, 14px): buttons, row titles' sub-lines at 14px regular, field labels.
- **Chip** (500, 13px): filter pills.
- **Meta** (400, 12.5px, 1.4, `ink-faint`): times, counts, costs, sizes, places beside a title or under a row.
- **Label** (400, 12px): tags, hints (the rail has no labels: icons only, name in the tooltip).
- **Code** (400, 13.5px Source Code Pro): inline code, blocks, file chips (12.5px), paths, commands, model and tool ids.

### Named Rules
**The One Face Rule.** Schibsted Grotesk for everything that is not code; no display face, no uppercase titles or labels, no letter-spaced small caps, no weights outside 400/500/600.

**The Tabular-Only-Where-Counted Rule.** Tabular figures go on tables and number columns (`tabular-nums`), never globally: in Schibsted Grotesk they widen the hyphen.

## Layout

Desktop (from 768px) is three columns: a 64px rail of icons alone (44px targets, centred in height), a session list of clamp(300px, 28vw, 400px), and the work sheet taking the rest. Rail and list sit on the same Snow Storm ground with no divider; the sheet is inset 8px from the top, right and bottom edges (height `calc(100dvh - 16px)`), and only `main` scrolls; list columns are sticky at that height. Detail content is capped at 860px with 24px horizontal padding and 20px gaps; list panes use 16px padding, rows 10px by 14px with 2px between rows.

Phone (below 768px): no rail; the list fills the width as full-width rows on Snow Storm, a session opens on white with a back arrow, and a fixed bottom bar (white, top hairline, safe-area padding) carries the main destinations, with the rest in « Plus » as a sheet of 3-column tiles. A floating approval bar sits above the bottom bar.

Settings use a two-part section: title and explanation in the left third, content in the right two thirds, a hairline above every section but the first.

### Named Rules
**The Shared Ground Rule.** Rail and list are one surface; the only edge on screen that separates navigation from work is the white sheet itself.

**The 44 px Rule.** On `pointer: coarse` every button, link-block, field and select is at least 44px high (buttons and block links 44px wide too), set in the base layer. A control drawn small on purpose uses `tap-area` (positioned `relative` or `absolute`) and keeps 44px free around it (`touch:my-[11px]` on a 22px chip); touch-only spacing goes through the `touch:` variant.

## Elevation & Depth

Hybrid and quiet. Surfaces are flat at rest; depth comes from the tonal step between Snow Storm and white. Two small lifts mark the selected thing (the active rail item and the selected list row: a 1px hairline ring plus a 1-2px shadow), and soft diffuse shadows mark only what floats above the page.

### Shadow Vocabulary
- **Sheet ring** (`box-shadow: 0 1px 3px rgb(46 52 64 / 0.06), 0 0 0 1px var(--color-line)`): the inset work sheet on desktop.
- **Selection lift** (`box-shadow: 0 1px 2px rgb(46 52 64 / 0.08), 0 0 0 1px var(--color-line)`): selected list row and active rail item.
- **Floating** (`--shadow-card: 0 12px 32px -12px rgb(46 52 64 / 0.22), 0 2px 6px -2px rgb(46 52 64 / 0.08)`): popovers, menus, dialogs, the command palette, toasts, the floating approval card, the side chat, turn navigation.
- **Composer** (`--shadow-composer: 0 6px 20px -8px rgb(46 52 64 / 0.18), 0 0 0 1px var(--color-line)`): the composer card; on focus a 3px Frost ring at 18% is added.

### Named Rules
**The Lift Means Something Rule.** A shadow says « selected » or « floating ». Cards, panels, list panes, inputs and rows at rest stay flat with a hairline at most.

## Shapes

Softly rounded, never sharp, never bubbly in chrome. Buttons, inputs, list rows, rail items and menu items take 10px; bordered cards and panels 12px; the work sheet, menus, dialogs, toasts and the composer-adjacent floating panels 14px; the composer and chat bubbles 20px, the owner bubble with its top-right corner cut to 8px as a tail. Approval and waiting cards and tags use 8px. Filter chips and file chips are full pills; avatars, dots and rail badges are circles. The logo is a 7.5/32 squircle. Borders are 1px hairlines throughout; the lozenge (a small rotated square drawn in SVG) is the one recurring silhouette, reserved for waiting.

## Components

### Buttons
Calm and compact; one primary per view.
- **Shape:** gently rounded (10px), 34px high, 14px horizontal padding (a caller's `px-*` replaces it), 14px medium label, icons at 16px with 1.5 stroke.
- **Primary:** Frost blue ground and border, white label; hover Deep Frost. Disabled turns grey (raised ground, faint ink, hairline), never a washed-out blue.
- **Secondary:** white with a hairline, ink label; hover takes the Snow Storm ground.
- **Ghost:** no ground, slate label; hover raised snow and ink.
- **Danger:** white with a hairline and Berry label; hover Berry soft ground.
- **Press:** scales to 0.98 over 150ms.

### Chips
- **Style:** pills 28px high, 12px padding, 13px medium, no border; inactive slate text, hover raised snow.
- **State:** selected = Soft Frost ground with Frost Ink text. Rendered as a `radiogroup` (or `tablist`), with an optional count at 75% opacity.

### Tags
Small sentence-case labels on raised snow, 8px radius, 12px medium slate text, 1px by 6px padding; sans-serif, mono only when the content is code.

### Cards / Containers
- **Corner Style:** 12px (`card`), 14px for floating panels.
- **Background:** white sheet.
- **Shadow Strategy:** none at rest (see Elevation); floating panels use the Floating shadow.
- **Border:** 1px hairline.
- **Internal Padding:** 16px; panel headers at least 48px high with a 70% hairline under them.

### Inputs / Fields
- **Style:** white, 1px hairline, 10px radius, 36px high, 12px padding, 14px text, faint placeholder; hover darkens the hairline.
- **Focus:** border turns Frost blue with a 3px Frost ring at 15%. Global `:focus-visible` is a 2px Frost outline at 2px offset.
- **Selects:** native, with the app's own chevron (slate, 13px) drawn on the right; disabled at 60% opacity.
- **Field:** 14px medium label above, 12px faint hint below.

### Navigation
- **Rail (desktop):** 84px on Snow Storm; logo at 40px on top; items stacked icon (19px, 1.5 stroke) over a 12px label, 10px radius; inactive slate, hover raised snow; active = white pill with Frost Ink text, medium weight and the selection lift. Below: the new-session button (40px Frost squircle, 14px radius, pen icon), « Rechercher », « Plus » (menu with sentence-case section labels and `kbd` hints in mono).
- **Badges:** only Berry (`bad`) count badges on the rail, with a 2px ring of the rail ground; waiting is shown by the orange lozenge, never by a count.
- **Bottom bar (phone):** fixed, white with a top hairline, safe-area padding; « Plus » opens a sheet of icon tiles.

### List rows
Two-line grid rows: title in medium ink with meta on the right, sub-line in 14px slate with an optional tag on the right; 10px radius, hover raised snow, selected = white with the selection lift. Group labels (« Vous attend » with the lozenge, « Épinglées » with a filled orange pin, folders with a count) are 14px semibold slate in sentence case. The « Vous attend » group sits in a soft orange box with an orange hairline.

### Chat
- **Owner bubble:** right-aligned Frost Bubble, 20px radius with an 8px top-right corner, 10px by 16px padding, « Vous » and the time above it.
- **Agent turn:** a 28px avatar (Soft Frost circle, Frost Ink initial) beside the name and time, then the answer in 15px/1.65 markdown on the sheet; steps fold into a raised-snow strip; technical details (model, time, cost, tokens, cache) sit under the answer in meta, folded rather than removed.
- **File chip:** a white pill with a hairline, mono 12.5px, file icon, opens the preview.
- **Thinking:** three 6px Frost dots rising in turn and a breathing slate label; both stop under reduced motion.

### Composer (signature)
A white card, 20px radius, 8px padding (12px left), with the Composer shadow; the field placeholder names the agent (« Message à Hermes… »), attachment and template tools as 36px slate icon buttons, and a 34px Frost send button with an up arrow. Focus adds a soft Frost ring around the whole card.

### Approval card (signature)
What waits is the one warm block on screen: Aurora soft ground, 1px Aurora border, 8px radius, 16px padding, a `gold-ink` semibold title led by the drawn lozenge, the command in a white mono box, then the choices as buttons and the secondary actions as Frost Ink links. On desktop it floats bottom-right with the Floating shadow; on phone it becomes a bar above the bottom bar.

### Logo
A Frost-blue squircle (`accent`, radius 7.5 on 32) holding a white speech bubble with the owner's « i » cut in Frost. Same drawing in `LogoMark` and `public/favicon.svg`; it carries no status dot.

### Motion
One entrance: content fades in and rises 4px over 240ms on `cubic-bezier(0.2, 0.7, 0.2, 1)`. Skeletons pulse slowly (1.4s). Colour transitions run 150ms. Every animation stops under `prefers-reduced-motion`.

## Do's and Don'ts

### Do:
- **Do** keep orange for what waits for the owner and for pinned sessions, drawn as the SVG `Lozenge` (`components/marks.tsx`) or a filled pin.
- **Do** write orange text and marks on light grounds in `gold-ink`; `gold` only as a border or a non-text mark.
- **Do** write blue text in `accent-ink`; keep `accent` for grounds, borders, outlines and dots.
- **Do** use Frost blue for the one primary action of a view and Soft Frost for selection.
- **Do** keep the rail and the list on the same Snow Storm ground and the work on the inset white sheet.
- **Do** set every title in Schibsted Grotesk semibold, sentence case; code, paths, commands, ids and model names in Source Code Pro; times, counts, costs and durations in the 12.5px `meta` style.
- **Do** order session lists « Vous attend », then « Épinglées », then folders.
- **Do** use the `Button`, `Input`, `Field`, `Chips`/`chipClass`, `Tag`, `Panel`, `Section`, `Empty`, `listItemClass`, `Popover`/`Menu`/`Picker` primitives rather than restyling their look inline.
- **Do** give every control a 44 px target on touch screens: rely on the base-layer minimum, use `tap-area` (with `relative`) on a control drawn small on purpose, and the `touch:` variant for touch-only spacing.
- **Do** ask and confirm through `ask()` / `askText()` from `components/Dialog.tsx`.
- **Do** keep text at AA contrast in both themes (checked by `src/a11y/contrast.test.ts`), add `role="img"` when an `aria-label` sits on a `span`, and label every icon-only control.
- **Do** pair every status colour with its soft ground and a shape or word, never colour alone.
- **Do** keep `:root.dark` and the `prefers-color-scheme: dark` block identical.

### Don't:
- **Don't** use orange for selection, navigation, primary buttons, filters or decoration.
- **Don't** add a hue beyond Snow Storm, Polar Night, Frost, the one Aurora orange and the status colours; no gradients on surfaces, no gradient text, no coloured headings.
- **Don't** bring back a display face, uppercase or letter-spaced labels, or weights outside 400/500/600.
- **Don't** draw a hairline between the rail and the list, or box list rows in a bordered table.
- **Don't** put shadows on cards, panels, list panes, inputs or rows at rest; shadows are for selection lifts and floating layers.
- **Don't** call `confirm()`, `prompt()` or `alert()`.
- **Don't** draw a control below 44 px on a touch screen without `tap-area` and the free space around it.
- **Don't** add count badges on the rail in any colour but `bad`: rail badges mean something failed.
