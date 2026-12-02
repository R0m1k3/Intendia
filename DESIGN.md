---
name: Intendia
description: Wrought iron and orange for Hermes Agent; iron carries the structure, orange marks only what waits for the owner.
colors:
  paper: "#eef0f2"
  sheet: "#ffffff"
  raised: "#e6e9ec"
  line: "#d7dbe0"
  ink: "#17191c"
  ink-soft: "#4a4f57"
  ink-faint: "#555b63"
  accent: "#17191c"
  accent-strong: "#33373d"
  accent-soft: "#e3e6ea"
  on-accent: "#f1efe8"
  iron: "#ffffff"
  iron-raised: "#e9ecef"
  iron-line: "#d7dbe0"
  on-iron: "#17191c"
  on-iron-soft: "#4a4f57"
  bubble: "#e3e6ea"
  gold: "#f2711c"
  gold-ink: "#b4470a"
  gold-soft: "#fff3ea"
  gold-line: "#f6bf94"
  ok: "#2b5a0c"
  ok-soft: "#e9f5e4"
  dot-ok: "#3b7a16"
  warn: "#8a3a0a"
  warn-soft: "#fdf0e7"
  bad: "#b42318"
  bad-soft: "#feeceb"
  dark-paper: "#1f2327"
  dark-sheet: "#16191c"
  dark-raised: "#2b3035"
  dark-line: "#363c43"
  dark-ink: "#ecebe6"
  dark-ink-soft: "#bfc2c7"
  dark-ink-faint: "#a2a7ae"
  dark-accent: "#ecebe6"
  dark-accent-strong: "#ffffff"
  dark-accent-soft: "#2f343a"
  dark-on-accent: "#17191c"
  dark-iron: "#0a0b0d"
  dark-iron-raised: "#1e2125"
  dark-iron-line: "#2a2e33"
  dark-on-iron: "#f1efe8"
  dark-on-iron-soft: "#b8b5ab"
  dark-bubble: "#30353b"
  dark-gold: "#f2853a"
  dark-gold-ink: "#f7a46b"
  dark-gold-soft: "#36220f"
  dark-gold-line: "#7d4a22"
  dark-ok: "#8fd16a"
  dark-ok-soft: "#1b2a14"
  dark-dot-ok: "#6bbf3a"
  dark-warn: "#f0a46a"
  dark-warn-soft: "#33231a"
  dark-bad: "#f08a80"
  dark-bad-soft: "#3a1f1c"
typography:
  display:
    fontFamily: "Marcellus, Source Sans 3 Variable, serif"
    fontSize: "26px"
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: "0.04em"
  headline:
    fontFamily: "Marcellus, Source Sans 3 Variable, serif"
    fontSize: "20px"
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: "0.04em"
  title:
    fontFamily: "Source Sans 3 Variable, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.375
  title-sm:
    fontFamily: "Source Sans 3 Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.5
  body:
    fontFamily: "Source Sans 3 Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: "Source Sans 3 Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.43
  label:
    fontFamily: "Source Sans 3 Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.43
  meta:
    fontFamily: "Source Sans 3 Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.4
  mono:
    fontFamily: "Source Code Pro Variable, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: "3px"
  md: "4px"
  lg: "4px"
  xl: "6px"
  2xl: "8px"
  full: "9999px"
spacing:
  "1": "4px"
  "1.5": "6px"
  "2": "8px"
  "2.5": "10px"
  "3": "12px"
  "3.5": "14px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.label}"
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
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0 14px"
    height: "34px"
  button-secondary-hover:
    backgroundColor: "{colors.paper}"
  button-ghost:
    textColor: "{colors.ink-soft}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "0 14px"
    height: "34px"
  button-ghost-hover:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
  button-danger:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.bad}"
    rounded: "{rounded.lg}"
    padding: "0 14px"
    height: "34px"
  button-danger-hover:
    backgroundColor: "{colors.bad-soft}"
  pin-toggle-on:
    backgroundColor: "{colors.gold-soft}"
    textColor: "{colors.gold-ink}"
    rounded: "{rounded.lg}"
    height: "34px"
  input:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    padding: "0 12px"
    height: "36px"
  chip:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink-soft}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: "0 10px"
    height: "28px"
  chip-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet}"
  tag:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink-soft}"
    typography: "{typography.meta}"
    rounded: "{rounded.md}"
    padding: "1px 6px"
  card:
    backgroundColor: "{colors.sheet}"
    rounded: "{rounded.md}"
    padding: "16px"
  waiting-card:
    backgroundColor: "{colors.gold-soft}"
    textColor: "{colors.gold-ink}"
    rounded: "{rounded.md}"
    padding: "16px"
  user-bubble:
    backgroundColor: "{colors.bubble}"
    textColor: "{colors.on-iron}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
  list-item:
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "12px 14px"
  list-item-hover:
    backgroundColor: "{colors.raised}"
  list-item-selected:
    backgroundColor: "{colors.sheet}"
  nav-rail:
    backgroundColor: "{colors.iron}"
    textColor: "{colors.on-iron-soft}"
    width: "76px"
  nav-rail-item-active:
    backgroundColor: "{colors.iron-raised}"
    textColor: "{colors.on-iron}"
    rounded: "{rounded.md}"
  agent-avatar:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    size: "28px"
---

# Design System: Intendia

## Overview

**Creative North Star: "Fer et orange"**

Wrought iron after Jean Lamour's gates on place Stanislas, with one orange signal (gold until 2026-12-02, Michael: « je n'aime pas le côté doré, plutôt le orange »; the tokens keep their `gold-*` names). The app is light by default (2026-12-02, Michael: « c'est sombre »): white rail with a hairline, slate list, white sheet, the owner's bubble in pale slate. Near-black iron is kept for the primary buttons, the selected filter and the logo. Orange appears in exactly two places, both of them "look here": what waits for the owner (approvals, questions from an agent) and the sessions he pinned. Everything else is ink on white or on cool slate, in three ink tones, so the orange can be found at a glance on any screen.

The app is a dense work tool used by one person, on the desktop and as much on the phone. Lists are slate panes of two-line rows, the work area is a white sheet, borders are 1 px hairlines, corners are a 4 px wrought-bar edge. Engraved Marcellus capitals name each screen; everything that is read or operated is set in Source Sans 3 at a 16 px body. Motion is limited to one short entrance and the agent's thinking dots.

The world explicitly refuses the category default it replaced: a pastel SaaS sidebar with one orange accent sprinkled on every selected thing.

**Key Characteristics:**
- White rail with a hairline, iron primary actions; slate list pane; white sheet; light theme unless the owner picks « Sombre » or « Système ».
- Orange only for "Vous attend" and pinned sessions, always drawn (SVG lozenge, filled pin), never a glyph.
- Three ink tones, monochrome agent avatars, no other hue except status.
- Marcellus engraved capitals for screen titles only; Source Sans 3 for everything else; Source Code Pro for code.
- 4 px radius, hairline borders, flat surfaces; shadows only on floating layers.
- 44 px touch floor on every control; light and dark themes from the same token names.

## Colors

A cold iron-and-slate neutral range with a single warm colour, orange, reserved for attention.

### Primary
- **Wrought Iron** (`accent`): the primary button, the rail's « new session » square, the selected filter chip, the thinking dots. `accent` is kept as the name of the action colour so every control follows it; in light mode it is iron, in dark mode it flips to ivory (`dark-accent`) so the action stays the highest-contrast thing on the dark sheet.
- **Rail** (`iron`, `iron-raised`, `iron-line`): the rail's ground (white in light mode, iron `dark-iron` in dark mode), its hover and selected item (raised slate), its hairline. The token names stay `iron` so the dark theme keeps its iron rail.
- **Raised Iron** (`accent-strong`): the primary button's hover.
- **On Rail** (`on-iron`, `on-iron-soft`): the rail's selected and resting icons and labels: ink in light mode, ivory (`dark-on-iron`) in dark mode. **Ivory on Iron** (`on-accent`): text on the primary button, a warm off-white.

### Secondary
- **Signal Orange** (`gold`): the orange of the mark: fill of the lozenge and pin when drawn on iron, the 1 px border of the approval and question cards.
- **Orange Ink** (`gold-ink`): orange text and orange marks on white or slate (the only orange that passes AA on a light ground): "Vous attend" labels, the lozenge, the pinned pin.
- **Orange Wash** (`gold-soft`) with **Orange Hairline** (`gold-line`): the ground and border of the orange blocks: the "Vous attend" group of the session list, the pinned state of the header pin toggle, the phone's "Vous attend" line. Also the text selection colour.

### Neutral
- **Slate Paper** (`paper`): the list pane and the app background.
- **Sheet** (`sheet`): the work area, cards, inputs, the selected list row.
- **Raised Slate** (`raised`): hover of rows and ghost controls, tags, inline code, skeleton bars, disabled primary.
- **Hairline** (`line`): every border and divider.
- **Ink / Ink Soft / Ink Faint** (`ink`, `ink-soft`, `ink-faint`): the three text tones: primary text and headings; secondary text, list labels and second lines; meta (times, counts, sizes), placeholders, hints.
- **Bubble** (`bubble`): the owner's chat bubble, ink text (`on-iron`); pale slate in light mode, a lifted slate (`dark-bubble`) in dark mode so it stays distinct from the darker sheet.

### Status
- **Ok / Warn / Bad** (`ok`, `warn`, `bad`, each with a `-soft` ground; `dot-ok` for the small dot): health, failures and destructive actions only. Rail badges are `bad` with sheet text and mean something failed.

### Named Rules
**The Orange Means Look Rule.** Orange is used only for what waits for the owner (approvals, questions, an agent waiting for an answer) and for pinned sessions. A selected nav item, a selected row, a primary button or a filter is never orange. If a screen has nothing waiting and nothing pinned, it has no orange.

**The Three Inks Rule.** Text uses `ink`, `ink-soft` or `ink-faint`, nothing else; status colours speak only for status, and orange text is always `gold-ink` on light grounds (`gold` only on iron).

**The Monochrome Agents Rule.** Agents are not told apart by colour. Their avatar is the initials in ink, in a 1.5 px ink ring, on white; orange stays the only colour signal in a list.

## Typography

**Display Font:** Marcellus (with Source Sans 3, serif)
**Body Font:** Source Sans 3 Variable (with ui-sans-serif, system-ui)
**Label/Mono Font:** Source Code Pro Variable (with ui-monospace, Menlo, Consolas)

**Character:** inscribed Roman capitals over a sober humanist sans: the engraved name on a gate, then plain, legible working text. Tabular figures are on for the whole body so times and costs line up.

### Hierarchy
- **Display** (Marcellus 400, 26px, 1.25, uppercase, 0.04em): the page title of full pages (Home, Login, Setup, settings-like pages).
- **Headline** (Marcellus 400, 20px, 1.25, uppercase, 0.04em): the title of a list pane ("Sessions", "Tâches"...). The wordmark uses the same style at 18–20px.
- **Title** (Source Sans 3 600, 18px, 1.375): the title of a detail pane or a session header.
- **Title small** (600, 16px): panel, section and empty-state titles.
- **Body** (400, 16px, 1.5): chat answers (1.6 line height in markdown) and list row titles (500).
- **Body small / Label** (400 or 500, 14px): controls, buttons, chips, second lines, list group labels (600, `ink-soft`).
- **Meta** (400, 12px, 1.4, `ink-faint`): times, counts, sizes, costs, durations next to a title or a line.
- **Mono** (Source Code Pro 400, 13–14px): ids, paths, commands, tool and model names, keys, file chips.

### Named Rules
**The Engraved Title Rule.** Marcellus appears only in the engraved-title style (uppercase, 0.04em, weight 400) on screen and pane titles and the wordmark. Never on body text, buttons, labels or numbers.

**The Code Is Mono Rule.** Source Code Pro is for what is typed or read as code. Times, counts and costs are the 12px sans meta style, not mono.

**The Three Weights Rule.** Source Sans 3 is used at 400, 500 and 600 only; no bold and no light weights.

## Layout

The shell is a 76 px white rail at the left with a hairline on its right (desktop, from 768 px): the orange-and-iron logo, then nav items as a 19 px icon over a 12 px label, then at the bottom the iron "new session" square, search and « Plus ». The instance is not on the rail: « Plus » opens on an « Instance » group (the instance and its state; with several, the list to change it and « Gérer les instances »). One `main` on `sheet` is the only element that scrolls. Below 768 px the rail becomes a bottom tab bar on `sheet` with a hairline top (plus safe-area inset): the rail's first four entries in the same order (Sessions, Activité, Tâches, Planning), then « Plus », a sheet with « Nouvelle session » and « Rechercher » on top and the rest of the navigation in three named groups (Travail, Administration, Compte), the same groups as the rail's « Plus » menu. The Sessions tab opens on the session list (with a « Nouvelle session » button in its header), never on the empty chat; the page to write a first message is `/?nouvelle=1`. A pending approval adds a lozenge to the Sessions tab and, on the other pages, an orange "Vous attend" line floating above the tab bar that names what is asked (the question, the command), not the session.

Most pages are a list/detail split: a slate list column `clamp(300px, 28vw, 400px)` wide, sticky at full height, hairline on its right, then the white detail pane. On a phone only one of the two shows, with a back arrow in the detail header. In the session list the order is fixed: the orange "Vous attend" block first (each line says what is asked, then « Dossier · agent · Répondre »), then "Épinglées", the channels, then one group per folder (folder icon, name, count; folds; « + » starts a session there) whose rows are the title over « agent · time », and last « Sans dossier » (Telegram, terminal, crons…), folded. A session shows once. Filters are « Toutes / En cours / Non lues »; there is no source menu (an address with `?source=` shows a removable chip). Detail content sits in a column of at most 860 px with 24 px vertical and 16–24 px horizontal padding, blocks 20 px apart. Settings sections are a one-third / two-thirds grid from 768 px, separated by hairlines.

Spacing follows the 4 px grid; the observed rhythm is 4/6/8/10/12/14/16/20/24 px: 8 px between controls, 12–14 px row padding, 16 px card padding. `md` (768 px) is the one breakpoint that changes the structure.

### Named Rules
**The Waiting First Rule.** In any list of sessions, what waits for the owner comes first, then what he pinned, then the rest. Pinning is a visible button in the session header, never only a menu item.

**The 44 px Finger Rule.** On a coarse pointer every button, link block, tab, select and input is at least 44 px high (buttons and link blocks also 44 px wide), set in the base layer so a utility height cannot shrink it. A control drawn smaller on purpose uses `tap-area` (positioned parent) so its hit area grows to 44 px around its centre, and the caller keeps 44 px free around it (`touch:my-[11px]`). The `touch:` variant carries touch-only adjustments; `apps/e2e/tests/touch.spec.ts` checks it.

## Elevation & Depth

Flat by default. Depth comes from tone (iron rail, slate list pane, white sheet) and 1 px hairlines. A selected list row is the white sheet lifted out of the slate by a hairline ring, not a shadow. Only floating layers (popovers, menus, toasts, the phone's "Vous attend" line, dialogs) carry a shadow.

### Shadow Vocabulary
- **Floating card** (`--shadow-card`: `0 12px 28px -12px rgb(23 25 28 / 0.28), 0 2px 6px -2px rgb(23 25 28 / 0.1)`; dark: `0 12px 32px -12px rgb(0 0 0 / 0.6), 0 0 0 1px var(--color-line)`): popovers, menus, pickers, toasts, floating notices.
- **Hairline ring** (`0 0 0 1px var(--color-line)`): the selected list row; `inset 0 0 0 1px var(--color-iron-line)` for the selected rail item.

### Named Rules
**The Flat Sheet Rule.** Cards, panels, list panes, inputs and the approval/question cards have no shadow; they are bordered by a hairline (orange for the waiting cards).

## Shapes

One radius: 4 px, the edge of a wrought bar, on buttons, inputs, chips, tags, cards, list rows, the chat bubble, rail items and code blocks. 6–8 px only for sheets and dialogs; 3 px for the smallest marks. Circles are reserved for agent avatars, status dots and rail badges. The two orange marks are drawn geometry: a lozenge (a square on its point, SVG) and a filled pin. Borders are always 1 px; the agent avatar ring is 1.5 px.

## Components

### Buttons
Iron-forged, quiet, square-shouldered.
- **Shape:** 4 px corners, 34 px high, 14 px side padding, 14 px medium text; icons 16 px at a 1.5 stroke.
- **Primary:** iron fill with ivory text and an `accent-strong` hairline; hover lifts to `accent-strong`. Disabled turns grey (`raised` fill, `ink-faint` text, `line` border) so it never reads as the action to take. Dark mode: ivory fill with iron text.
- **Secondary:** sheet with hairline border and ink text; hover to `paper`.
- **Ghost:** no border, `ink-soft`; hover `raised` and `ink`.
- **Danger:** sheet, hairline, `bad` text; hover `bad-soft` ground.
- **Press:** scales to 0.98; transitions 150 ms on colour and transform.

### Pin toggle (signature)
The session header's visible pin button (icon only on the phone, "Épingler" on desktop). Off: hairline border, `ink-soft` pin. On: `gold-soft` ground, `gold-line` border, filled pin in `gold-ink`.

### Chips
- **Style:** 28 px high, 4 px corners, hairline border, sheet ground, `ink-soft` text, optional count in mono at 70% opacity.
- **State:** selected is solid ink with sheet text (never orange); hover unselected to `paper` and `ink`.

### Tags
Small rectangular labels (12px medium, `raised` ground, `ink-soft`, 4 px corners). Never pill-shaped.

### Cards / Containers
- **Corner Style:** 4 px.
- **Background:** sheet.
- **Shadow Strategy:** none (see Elevation).
- **Border:** 1 px hairline; a titled panel separates header and body by a softened hairline.
- **Internal Padding:** 16 px; header 12 × 16 px, min 48 px.

### Waiting cards (signature)
The approval and question cards in the thread: `gold-soft` ground, 1 px `gold` border, 4 px corners, 16 px padding, a heading in 14px semibold `gold-ink` led by the orange lozenge ("Approbation demandée"), then standard buttons (primary first, danger last). The same orange vocabulary forms the "Vous attend" block at the top of the session list (`gold-line` border) and the phone's floating "Vous attend" line.

### Inputs / Fields
- **Style:** 36 px high, sheet ground, hairline border, 4 px corners, 14px text, `ink-faint` placeholder.
- **Focus:** border turns ink; keyboard focus everywhere is a 2 px ink outline offset 2 px.
- **Selects:** native, drawn with the app's chevron on the right; the phone keeps its own picker. Disabled at 60% opacity.

### Navigation
- **Rail:** iron, 76 px; items are icon over label in `on-iron-soft`; hover and the current page are `iron-raised` with `on-iron` text (the current page adds an `iron-line` inset ring). The new-session control is an ivory square with an iron pen. Badges are red circles with an iron ring.
- **Phone:** bottom tab bar on sheet, hairline top, 20 px icons; « Plus » opens a sheet panel above it, grouped (Travail, Administration, Compte) with a 12 px semibold `ink-soft` heading over each group.

### List rows
Two lines: the title (16px medium, truncated) with its meta at the right, then where it stands or its time in 14px `ink-soft`. 12 × 14 px padding, 4 px corners; hover `raised`; selected is a sheet row with a hairline ring. A waiting row carries the orange lozenge and "Attend votre réponse"; a pinned row carries the orange pin before its title. Group labels are 14px semibold `ink-soft`, with the lozenge or pin as their icon.

### Chat
The owner's message is a right-aligned iron bubble (`bubble`, ivory text, 4 px corners, 10 × 16 px). Agent answers are unboxed markdown at 16px/1.6 beside a 28 px monochrome avatar. Code blocks sit on sheet with a hairline; inline code on `raised`. The composer is a bordered sheet block at the bottom of the session, the primary place of action.

### Logo
A 32 px iron square (6 px corners) bearing an orange wrought-iron flourish under an orange lozenge, at 40 px on the rail; the wordmark pairs it with "INTENDIA" in engraved capitals.

## Do's and Don'ts

### Do:
- **Do** keep orange for what waits for the owner and for pinned sessions, drawn as the SVG `Lozenge` (`components/marks.tsx`) or a filled pin.
- **Do** write orange text and marks on light grounds in `gold-ink` (#b4470a light, #f7a46b dark); `gold` only on iron or as a border.
- **Do** use iron (`accent`) for the one primary action of a view, and ink for selected filters.
- **Do** set screen and pane titles in the engraved style (Marcellus, uppercase, 0.04em) and everything else in Source Sans 3.
- **Do** set ids, paths, commands, tool and model names and keys in Source Code Pro; times, counts, costs and durations in the 12px `meta` style.
- **Do** order session lists "Vous attend", then "Épinglées", then the rest, and keep pinning a visible header button.
- **Do** use the `Button`, `Input`, `Field`, `Chips`/`chipClass`, `Tag`, `Panel`, `Section`, `Empty`, `Popover`/`Menu`/`Picker` primitives rather than restyling their look inline.
- **Do** give every control a 44 px target on touch screens: rely on the base-layer minimum, use `tap-area` (with `relative`) on a control drawn small on purpose, and the `touch:` variant for touch-only spacing.
- **Do** ask and confirm through `ask()` / `askText()` from `components/Dialog.tsx`.
- **Do** keep text at AA contrast in both themes (checked by `src/a11y/contrast.test.ts`), add `role="img"` when an `aria-label` sits on a `span`, and label every icon-only control.
- **Do** write UI text in French through `t()` with the French text as the key, addressing the owner as « vous ».
- **Do** pair every status colour with its soft ground and a shape or word, never colour alone.

### Don't:
- **Don't** use orange for selection, navigation, primary buttons, filters or decoration.
- **Don't** colour agents: no coloured avatars or per-agent hues; the avatar is ink on white in an ink ring.
- **Don't** add a hue beyond iron, slate, ink, orange and the status colours; no gradients on surfaces, no coloured headings.
- **Don't** use Marcellus for body text, buttons, labels or numbers, and don't use bold (700+) or light weights.
- **Don't** round controls into pills: chips and tags are 4 px rectangles; circles are for avatars, dots and badges.
- **Don't** put shadows on cards, panels, list panes, rows or inputs.
- **Don't** call `confirm()`, `prompt()` or `alert()`.
- **Don't** draw a control below 44 px on a touch screen without `tap-area` and the free space around it.
- **Don't** add count badges on the rail in any colour but `bad`: rail badges mean something failed.
