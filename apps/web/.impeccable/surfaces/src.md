---
version: 1
slug: "src"
primary_target: "src"
related_targets: []
---

# Surface brief: Intendia web app (whole app)

Mode: Operate. Scope: every screen of apps/web (rail, session lists, Session, Tâches, Planning, Agents, Configuration, Activité, Login). Visitor: the owner, alone, desktop and phone with equal priority, between other work. Job: ask an agent, follow a run, answer what waits for him, configure. Constraint: replace the visual world again (Michael 2026-12-03: « refait l'interface, les logos, tout, c'est vraiment pas beau, je veux un style OpenBot, nod, mais clair et compréhensible, attention à la police d'écriture » ; « nod » read as Nord); keep all behaviour, copy, i18n, a11y (44 px coarse pointer). Logo replaced.

## Direction contract

THESIS: A calm native-app chat client in the manner of OpenBot, painted in the light Nord palette (Snow Storm grounds, Polar Night ink, Frost blue actions, one Aurora orange signal). Readability first: one humanist workhorse face, sentence-case titles. Refuses the engraved/ornamental look and the generic bordered admin table.

OWN-WORLD: App ground Snow Storm #eceff4 shared by rail and session list (no hairline between them); the work area is a white sheet inset 8 px with a 14 px radius and a faint ring. Ink #2e3440, secondary #4c566a, faint #5f6a80. Frost blue #4c6e9e for primary actions, selection = soft frost #dfe7f1 pill. Aurora orange #c0643f/#d08770 only for what waits for the owner and pinned. Schibsted Grotesk Variable everywhere (15 px body, 13 px meta, titles 600 sentence case, no uppercase, no display face); Source Code Pro for code. Radii 8/12/14, pill chips and segmented filters, 20 px bubbles, owner bubble soft frost. Logo: Frost-blue squircle with a white speech bubble holding the owner's « i ».

STORY: The owner opens Intendia, reads instantly what waits for him (orange), his pinned and recent sessions, opens one, reads the conversation in a comfortable face and answers in the composer at the bottom.

FIRST VIEWPORT: Desktop: 84 px rail (12 px labels: « Rechercher » must fit in Schibsted Grotesk) (logo, icon+label items, active = white pill), 300 px session list on the same Snow Storm ground with a sentence-case « Sessions » title, pill filters, groups; white rounded sheet holding the session header and thread; composer as a rounded white card with a soft shadow at the bottom, blue send button. Phone: Snow Storm list with full-width rows, bottom bar, session on white.

FORM: OpenBot-style desktop chat client, light Nord; seed: none (pinned) — « je veux un style openbot, nod, mais clair et compréhensible ».

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Signature
What waits for the owner is the only warm colour on screen; a status that changes changes in place, the list does not jump. On phone, lists fold into full-width rows.

## Open decisions
- Instance chosen in « Plus » (since 2026-12-02).
- « nod » interpreted as Nord: to confirm with Michael on the captures.
