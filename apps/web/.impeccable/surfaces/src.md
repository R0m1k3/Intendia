---
version: 1
slug: "src"
primary_target: "src"
related_targets: []
---

# Surface brief: Intendia web app (whole app)

Mode: Operate. Scope: every screen of apps/web (rail, session lists, Session, Tâches, Planning, Agents, Configuration, Activité). Visitor: the owner, alone, desktop and phone with equal priority, between other work. Job: ask an agent, follow a run, answer what waits for him, configure. Constraint: replace the visual world (Michael 2026-12-01: "toujours aussi moche et peu lisible"); keep all behaviour, copy, i18n, a11y (44 px coarse pointer). Logo replaced.

## Direction contract

THESIS: Wrought iron and gold, after Jean Lamour's gates on place Stanislas. Ink-black iron carries the structure; gold appears only where the owner must look (what waits for him: approvals, questions; pinned sessions). Refuses the category default of a pastel SaaS sidebar with an orange accent sprinkled on every selected thing.

OWN-WORLD: Iron #17191c rail and primary buttons, user bubble iron with #f1efe8 text; gold #f2711c as fill/mark on iron, #b4470a gold text on white; slate #eef0f2 list pane, white sheet, #d7dbe0 hairlines, #4a4f57 secondary ink. Three ink tones only. Marcellus capitals (0.04em) for screen titles only; Source Sans 3 everywhere else, 16 px body, four sizes. Radius 4 px. Monochrome agent avatars: white, 1.5 px ink ring, ink initial. Gold lozenge (SVG) = "Vous attend"; gold pin = pinned.

STORY: The owner opens Intendia and sees, before anything else, what waits for him in gold, then his pinned sessions, then the rest in plain ink. He pins a session with one visible button in its header and finds it at the top of the list.

FIRST VIEWPORT: Desktop (light by default since 2026-12-02, « c'est sombre »): white rail left with a hairline (iron-and-gold logo, nav icons, active item raised slate), slate session list with "Vous attend" then "Épinglées" groups at top, then one group per folder, white sheet on the right with the Marcellus screen title and the composer at the bottom as primary action. Phone: list as full-width rows, same group order; session screen header shows the pin button (icon only).

FORM: Operate standard controls rebuilt in iron-and-gold vocabulary; form 6 on my ordered list; seed:d5306a2ead28e7a3.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Signature
Gold is scarce: a status that changes (waiting → answered) changes in place, the list does not jump. On phone, lists fold into full-width rows.

## Open decisions
- Instance rail removed 2026-12-02 (option C): the instance is chosen in « Plus ».
- PR #180 (Configuration) fate not decided.
