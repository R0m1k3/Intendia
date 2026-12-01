---
name: Intendia
description: A calm white workroom for Hermes Agent, with one orange accent; mono only for what is read as code.
colors:
  paper: "#f7f7f8"
  sheet: "#ffffff"
  raised: "#f0f0f2"
  line: "#e6e6e9"
  ink: "#0e0e10"
  ink-soft: "#4b4b52"
  ink-faint: "#6a6a72"
  accent: "#ff7a1a"
  accent-strong: "#f26d0d"
  accent-soft: "#ffefe3"
  on-accent: "#0e0e10"
  accent-ink: "#b5480c"
  ok: "#2b5a0c"
  ok-soft: "#e9f5e4"
  dot-ok: "#3b7a16"
  warn: "#6b4100"
  warn-soft: "#fff6e5"
  bad: "#b42318"
  bad-soft: "#feeceb"
  dark-paper: "#0f0f11"
  dark-sheet: "#161618"
  dark-raised: "#222226"
  dark-line: "#2c2c31"
  dark-ink: "#ededef"
  dark-ink-soft: "#b9b9c0"
  dark-ink-faint: "#8e8e96"
  dark-accent-strong: "#ff8f3d"
  dark-accent-soft: "#3a2312"
  dark-accent-ink: "#ff9a4d"
  dark-ok: "#8fd16a"
  dark-ok-soft: "#1b2a14"
  dark-dot-ok: "#6bbf3a"
  dark-warn: "#e8b860"
  dark-warn-soft: "#33281a"
  dark-bad: "#f08a80"
  dark-bad-soft: "#3a1f1c"
typography:
  display:
    fontFamily: "Hanken Grotesk Variable, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "26px"
    fontWeight: 600
    lineHeight: 1.25
  headline:
    fontFamily: "Hanken Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 600
    lineHeight: 1.25
  title:
    fontFamily: "Hanken Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.375
  title-sm:
    fontFamily: "Hanken Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.5
  body:
    fontFamily: "Hanken Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  body-reading:
    fontFamily: "Hanken Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.6
  body-sm:
    fontFamily: "Hanken Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
  control:
    fontFamily: "Hanken Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13.5px"
    fontWeight: 500
    lineHeight: 1.5
  label:
    fontFamily: "Hanken Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.33
  mono:
    fontFamily: "Spline Sans Mono Variable, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.5
  mono-sm:
    fontFamily: "Spline Sans Mono Variable, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: "18px"
rounded:
  xs: "4px"
  sm: "6px"
  md: "8px"
  row: "10px"
  lg: "12px"
  bubble: "16px"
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
  "7": "28px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "34px"
  button-primary-hover:
    backgroundColor: "{colors.accent-strong}"
  button-secondary:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "34px"
  button-secondary-hover:
    backgroundColor: "{colors.paper}"
  button-dark:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "34px"
  button-ghost:
    textColor: "{colors.ink-soft}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "34px"
  button-ghost-hover:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
  button-danger:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.bad}"
    typography: "{typography.control}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "34px"
  button-danger-hover:
    backgroundColor: "{colors.bad-soft}"
  input:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 12px"
    height: "36px"
  chip:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink-soft}"
    rounded: "{rounded.full}"
    padding: "0 10px"
    height: "28px"
  chip-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.full}"
  tag:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink-soft}"
    typography: "{typography.mono-sm}"
    rounded: "{rounded.xs}"
    padding: "1px 6px"
  card:
    backgroundColor: "{colors.sheet}"
    rounded: "{rounded.lg}"
    padding: "16px"
  list-item:
    textColor: "{colors.ink}"
    rounded: "{rounded.row}"
    padding: "12px 14px"
  list-item-selected:
    backgroundColor: "{colors.accent-soft}"
  rail-item:
    textColor: "{colors.ink-soft}"
    rounded: "{rounded.lg}"
    padding: "8px 4px 6px"
  rail-item-active:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
  popover:
    backgroundColor: "{colors.sheet}"
    rounded: "{rounded.lg}"
    padding: "4px"
    width: "224px"
  menu-item:
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "6px 10px"
  dialog:
    backgroundColor: "{colors.sheet}"
    rounded: "{rounded.lg}"
    padding: "20px"
    width: "440px"
  user-bubble:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.bubble}"
    padding: "10px 16px"
---

# Design System: Intendia

## Overview

**Creative North Star: "The Quiet Workroom"**

Intendia is a working room for one person and his agents: a white table (the sheet) inside a light grey room (the paper), near-black ink for everything that is read, and a single orange that marks where to act and what is selected. Nothing decorates. Depth comes from hairlines, not from shadows; hierarchy comes from weight and ink strength, not from colour. Times, ids, paths, costs and counts are set in a mono face with tabular figures, so the machine's facts read as facts and the conversation reads as prose.

The owner decided on 2026-12-01 to keep this identity and refine it toward "simpler and more readable". This document records what the code ships today; it is the base for that refinement, not a new world. The density is that of a desktop tool (14 px body, 34 px controls) that relaxes to 44 px touch targets on a phone, with both treated as first-class.

Dark mode is the same room with the lights down: every neutral and status token has a dark value, the orange stays the same hue and gets a lighter `accent-ink` for text.

**Key Characteristics:**
- White work area on a light grey frame; one orange accent; near-black ink.
- Flat surfaces separated by 1 px hairlines; one soft shadow reserved for floating layers.
- Hanken Grotesk for words and figures (tabular), Spline Sans Mono for what is read or typed as code; three weights (400, 500, 600).
- Compact desktop density, 44 px finger targets on touch screens.
- State is never colour alone: dots are full, half or empty, labels accompany marks.

## Colors

A neutral room in cool greys with one warm orange; status colours appear only on soft grounds of their own hue.

### Primary
- **Signal Orange** (accent): the fill of the main action (Nouvelle session, send, primary buttons), the brand squircle, the thinking dots, the unsaved-changes dot. Always paired with an `accent-strong` 1 px border and near-black text (`on-accent`), never white text.
- **Deep Orange** (accent-strong): hover fill of primary actions and their border.
- **Apricot Wash** (accent-soft): selection ground (selected list row, open channel), the user's chat bubble, the empty-state icon tile.
- **Rust Ink** (accent-ink): the only orange allowed for text and small glyphs (changed-value markers, picker check marks, inline links like « Remettre en texte »). It passes AA on white; the raw accent does not.

### Neutral
- **Paper** (paper): the frame: navigation rail, quiet grounds (read-only notes, table heads, keyboard keys), hover of rows and secondary buttons.
- **Sheet** (sheet): the work area (`main`), cards, popovers, dialogs, inputs.
- **Raised** (raised): inline code, tags, hover of ghost buttons and menu items, skeleton bars.
- **Hairline** (line): every border and divider; often softened to 70 % opacity under headers (`line/70`).
- **Ink** (ink): body text, titles, the active filter chip fill, the dark button, the focus outline.
- **Soft Ink** (ink-soft): secondary text, ghost buttons, rail labels, list sub-lines.
- **Faint Ink** (ink-faint): meta lines, hints, placeholders, timestamps, icons inside menus.

### Status
- **Moss** (ok / ok-soft / dot-ok), **Amber** (warn / warn-soft), **Brick** (bad / bad-soft): text on its soft ground (banners, error text, plugin job states); `dot-ok` only for the full state dot; `bad` also fills the rail's count badges.

### Named Rules
**The One Orange Rule.** Orange means "act here" or "this is selected". It fills the main action and tints the selection; it never decorates, never colours a heading, never becomes a second accent.

**The Accent-Ink Rule.** Orange text is always `accent-ink`. `text-accent` is never used for text or icons on a light ground; it fails contrast.

**The Ink Selection Rule.** Filters and segmented choices select in ink (filled near-black chip with white-sheet text), not in orange; orange selection is for the list row you are in.

## Typography

**Body Font:** Hanken Grotesk Variable (with ui-sans-serif, system-ui, -apple-system, Segoe UI)
**Label/Mono Font:** Spline Sans Mono Variable (with ui-monospace, SFMono-Regular, Menlo, Consolas)

**Character:** a plain, slightly warm grotesk that stays quiet at small sizes, paired with a rounded mono that makes ids and figures legible without looking like a terminal. Figures are tabular everywhere (`font-variant-numeric: tabular-nums` on `body`).

### Hierarchy
- **Display** (600, 26px, 1.25): the sign-in and first-launch titles only.
- **Headline** (600, 22px, 1.25): the home question « Que voulez-vous faire ? » and full-page titles.
- **Title** (600, 18px, 1.375): list-pane and detail-pane titles (17px mono when the title is a path or id).
- **Title small** (600, 15px): panel, settings-section and dialog titles.
- **Body reading** (400, 15px, 1.6): the agent's Markdown answers (`.md`), headings inside at 18/16/15px, 600.
- **Body** (400, 14px, 1.5): the default for the whole interface, menus, inputs.
- **Body small** (400, 13px): sub-lines of list rows, section descriptions, field labels (500), secondary links.
- **Control** (500, 13.5px): button labels.
- **Label** (400, 12px): hints, facts' labels, small status text, picker headings (500).
- **Meta** (`meta` utility: 400, 12px, 1.4, faint ink, sans with tabular figures): times, counts, sizes, durations, costs, the run footer, the secondary line under a title.
- **Mono** (400, 12–13px) and **Mono small** (400, 11px, 18px line): ids, paths, commands, tool and model names, config keys, slugs, version strings in technical lists. Rail labels are 11px (the floor); the rail's red badges are 11px / 500 sans.

### Named Rules
**The Three Weights Rule.** 400 for reading, 500 for controls and labels, 600 for titles. No bold, no light.

**The Mono-for-Code Rule** (2026-12-01, replaces Mono-for-Machine). Mono only for what is read or typed as code: ids, paths, commands, tool and model names, keys. Times, counts, costs and durations are secondary information: the `meta` style, sans with tabular figures. Words for people are never mono.

## Layout

The shell is a 76 px vertical rail on `paper` at the left (desktop, from 768 px), then one scrolling `main` on `sheet`; `main` is the only element that scrolls. Below 768 px the rail becomes a 60 px bottom tab bar (plus safe-area inset) with a « Plus » sheet holding the rest of the navigation.

Most pages are a list/detail split (`SplitView`): a list column `clamp(300px, 28vw, 400px)` wide, sticky at full height with a hairline on its right, and a detail pane. On a phone only one of the two shows, with a back arrow in the detail header. Detail content sits in a column of at most 860 px with 24 px vertical and 16–24 px horizontal padding, blocks 20 px apart. Settings sections are a one-third / two-thirds grid from 768 px, separated by hairlines and 28 px of vertical padding.

Spacing follows Tailwind's 4 px grid; the observed rhythm is 4/6/8/10/12/14/16/20/24 px, with 8 px the default gap between controls, 12–14 px row padding, 16 px panel padding. Breakpoints are Tailwind's defaults; `md` (768 px) is the one that changes the structure.

### Named Rules
**The 44 px Finger Rule.** On a coarse pointer every button, link block, tab, select and input is at least 44 px high (buttons and link blocks also 44 px wide), set in the base layer so a utility height cannot shrink it. A control drawn smaller on purpose uses `tap-area` (positioned parent) so its hit area grows to 44 px around its centre, and the caller keeps 44 px free around it (`touch:my-[11px]`). The `touch:` variant carries touch-only adjustments.

## Elevation & Depth

Flat by default. Surfaces are separated by tone (paper frame, sheet work area, raised insets) and by 1 px hairlines. One shadow exists as a token, `--shadow-card`, and it belongs to layers that float above the page: popovers, menus, pickers, dialogs, the unsaved-changes pill. In dark mode the same token becomes a deeper shadow plus a 1 px line ring so the layer still separates from a dark ground. Modal layers dim the page with ink at 20–25 % opacity.

### Shadow Vocabulary
- **Floating layer** (`box-shadow: var(--shadow-card)`): popovers, menus, dialogs, floating pills.
- **Hairline ring** (`box-shadow: 0 0 0 1px var(--color-line)`): the active rail item, lifting it as a white tab on the grey rail.

### Named Rules
**The Hairline Rule.** Cards, panels, inputs and list panes are bordered, not shadowed. If a surface does not float above the page, it has no shadow.

## Shapes

Gently rounded and consistent by family: 8 px for controls (buttons, inputs, menu items, small panels), 10 px for list rows, 12 px for containers (cards, popovers, dialogs, rail items, the new-session square), 16 px for the user's chat bubble (with a 6 px tail corner at bottom right), full pills for filter chips and inline status pills, 4–6 px for tags, inline code and file chips. Borders are always 1 px hairlines; the state dot is a 10 px circle with a 1.5 px ring. The logo is a squircle, the only superellipse in the system.

## Components

### Buttons
Compact, low and quiet; one strong colour only on the main action.
- **Shape:** gently curved (8px), 34 px high, 14 px side padding, 13.5px / 500 label, 8 px icon gap; press scales to 0.98; disabled at 50 % opacity, except the primary: a disabled primary turns grey (raised ground, hairline, faint ink) so it never reads as the action to take.
- **Primary:** orange fill, deep-orange 1 px border, near-black label; hover deep orange.
- **Secondary (default):** white sheet, hairline border, ink label; hover paper.
- **Dark:** ink fill and border, sheet label; hover 90 % opacity. For a strong action that must not compete with orange (e.g. « Parcourir les fichiers », running a schedule now, saving a folder's agents).
- **Ghost:** no border, soft-ink label; hover raised ground and ink label. Icon buttons in headers are ghost squares of 34 px.
- **Danger:** white sheet, hairline border, brick label; hover brick-tinted border and soft brick ground.
- **Focus:** the global 2 px ink outline, 2 px offset.

### Chips
- **Filter chips:** full pill, 28 px high, 10 px padding, 12.5px label, hairline border on sheet, soft-ink label; hover paper ground and ink. The active chip is filled with ink and its border is ink, label in sheet colour. A count sits after the label in mono 11px at 70 % opacity. Exposed as a `radiogroup` (or `tablist`).
- **Tags:** small mono 11px labels on the raised ground, 4 px radius, soft ink (`cron · H1`, `default`).
- **Inline pills (composer):** full pill, 12px; skill pills on raised with a hairline, the « Sans confirmation » pill on warn-soft with a warn border at 40 %.
- **File chip:** inline mono 12px, 6 px radius, hairline on sheet; hover raised with a faint-ink border.

### Cards / Containers
- **Corner Style:** 12 px (`card` utility).
- **Background:** sheet.
- **Shadow Strategy:** none (Hairline Rule).
- **Border:** 1 px line.
- **Internal Padding:** 16 px (`Panel`); a titled panel has a 48 px header row (15px / 600 title, action at right) over a body separated by a 70 % hairline.

### Inputs / Fields
- **Style:** 36 px high, 8 px radius, hairline border on sheet, 12 px padding, 14px text, faint-ink placeholder. Textareas share the stroke; the dialog textarea is 8 px radius, the inline reply field 16 px.
- **Hover / Focus:** hover darkens the border to faint ink at 60 %; focus turns the border ink, with no ring and no glow.
- **Field:** label above in 13px / 500 with 6 px gap, hint below in 12px faint ink.
- **Error:** `ErrorText` on the brick-soft ground, brick text, 8 px radius, with a folded « Détail technique » in mono.

### Navigation
- **Rail (desktop):** 76 px, paper ground. Top: the 36 px logo, then the instance rail (one square per Hermes instance), a short divider, then items: a 19 px icon (stroke 1.5) above an 11px label, 12 px radius, soft ink; hover raised ground and ink. The active item becomes a white tab (sheet ground, ink, 500 weight, hairline ring). Bottom: the 40 px orange new-session square (12 px radius), « Rechercher », and « Plus » opening a menu. Counts on the rail are red badges only (bad ground, sheet mono 10px), each with `role="img"` and an `aria-label`.
- **Bottom bar (phone):** fixed, sheet ground, hairline top, 60 px items with a 20 px icon over an 11px label; active = ink and 500, others faint ink. « Plus » opens a sheet of 3-column tiles above the bar with the instance switcher, search, side chat and the new-session button.
- **List rows:** two-line grid (title 500 + `meta` on the right; 13px soft-ink sub-line + optional tag), 10 px radius, 12×14 px padding; hover paper, selected apricot wash.

### Popovers, Menus and Pickers
- **Panel:** fixed layer on sheet, 12 px radius, hairline border, 4 px inner padding, floating-layer shadow; menus are 224 px wide; the popover opens on the side that has room.
- **Items:** 8 px radius, 6×10 px padding, 14px text; hover and keyboard focus use the raised ground; destructive items in brick. Pickers add 12px / 500 faint-ink group headings, collapsible groups with chevrons and counts, a rust-ink check before the selected value, and optional 12px hints under a label.
- **Dialogs:** `ask()` / `askText()` / choice / copy dialogs from `components/Dialog.tsx`: 440 px max, 12 px radius, 20 px padding, floating shadow, 15px / 600 title, 14px soft-ink message, actions right-aligned with 8 px gaps; overlay ink at 25 %, panel placed at 18 % from the top, entering with the page `enter` motion.

### Chat Thread and Composer
The signature surface. The user's turns are apricot bubbles (16 px radius, 6 px bottom-right corner, 10×16 px padding) aligned right under « Vous » and its time (`meta`). The agent's turns are unboxed prose (body reading, 15px / 1.6) next to a 28 px round avatar (the agent's colour and initials), with a mono run line under each answer (model, duration, cost, tokens, cache) and steps folded in a raised strip. The composer is a `card` with 8 px padding whose border turns faint ink while focused, an auto-growing field, then a row of ghost tools, model and effort pickers, and a 34 px orange send square. While the agent works: three 6 px orange dots rising in turn beside a label with a slow ink shimmer.

### Empty and Error States
Centred column, 64 px vertical padding: a 44 px icon tile (12 px radius) on apricot wash (on brick-soft for errors), a 16px / 600 title, faint-ink text up to 46 ch, actions below.

### Motion
One entrance: content fades in and rises 4 px over 240 ms on `cubic-bezier(0.2, 0.7, 0.2, 1)`. State changes transition colour over 150 ms. Skeletons pulse to 55 % opacity over 1.4 s. All of it stops under `prefers-reduced-motion`.

## Do's and Don'ts

### Do:
- **Do** set orange text and icons with `accent-ink` (#b5480c light, #ff9a4d dark); it is the only orange that passes AA on text.
- **Do** keep one orange action per view: the primary `Button`, the send square or the new-session square.
- **Do** select filters in ink and list rows in apricot wash (`accent-soft`).
- **Do** use the `Button`, `Input`, `Field`, `Chips`/`chipClass`, `Tag`, `Panel`, `Empty`, `Popover`/`Menu`/`Picker` primitives rather than restyling their look inline.
- **Do** give every control a 44 px target on touch screens: rely on the base-layer minimum, use `tap-area` (with `relative`) on a control drawn small on purpose, and the `touch:` variant for touch-only spacing.
- **Do** ask and confirm through `ask()` / `askText()` from `components/Dialog.tsx`.
- **Do** add `role="img"` when an `aria-label` sits on a `span` (badges, marks), and label every icon-only control.
- **Do** set ids, paths, commands, tool and model names and keys in Spline Sans Mono; times, counts, costs and durations in the `meta` style.
- **Do** draw a native `<select>` with the shared chevron (global rule in `styles.css`): the phone keeps its own picker, the desktop sees the app's look.
- **Do** keep the shadow for floating layers (`--shadow-card`) and border everything else with the 1 px hairline.
- **Do** pair every status colour with its soft ground and a shape or word (full/half/empty dot, label), never colour alone.

### Don't:
- **Don't** use `text-accent` (or the raw accent) for text or icons; never `text-white` on orange, the accent carries near-black `on-accent` (the agents' coloured initials are the one exception).
- **Don't** call `confirm()`, `prompt()` or `alert()`.
- **Don't** add a second accent colour, gradients on surfaces, or colour to headings.
- **Don't** use bold (700+) or a light weight; three weights only.
- **Don't** put shadows on cards, panels, list panes or inputs.
- **Don't** draw a control below 44 px on a touch screen without `tap-area` and the free space around it.
- **Don't** add count badges in orange or grey on the rail: rail badges are red and mean something needs attention.
