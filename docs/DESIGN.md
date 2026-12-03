# InteractUp Redesign: Design Notes (Phase 1)

## Concept
The site borrows the energy of SweetTape (Awwwards Site of the Day): loud two-colour fields, huge condensed type that wobbles, physical props you can grab and throw, scroll-driven kinetic words, a paper tag as the menu and a physics pile in the footer. We translated each idea into InteractUp's world, the stage:

| SweetTape idea | InteractUp version |
|---|---|
| Tape rolls as props | Die-cut stickers: mics, "Hello" name badges, cue cards, tickets, star badges, an "umm" bubble crossed out |
| "Pull me" paper tag menu | A backstage pass on a lanyard. Click it or pull it down |
| "To create / to fix / to protect" | "To speak up / lead a room / pitch an idea / make friends / keep going" |
| Hero tape roll peeking over an arch | A 3D stage mic under a spotlight that reacts to your voice |
| Footer pile of tape rolls | A matter-js pile of stickers you can throw |
| News board with filter list | Events board with big dates and layout-animated filters |

## Palettes (one per page)
| Page | Field | Ink | Motion style |
|---|---|---|---|
| Home | Marigold `#FFC531` | Maroon `#3D0610` | Wobbly letters that dodge the cursor, 3D voice mic, curtain doors, horizontal word run |
| Students | Mint `#8FE3B0` | Forest `#06331F` | "Shaky" letters that settle, scroll-drawn journey path, scattered letters assembling |
| Colleges | Sky `#8CCBFF` | Navy `#0A2148` | Rubber-stamp words, pinned horizontal timeline, tilt cards |
| Partners | Tomato `#FF6A3D` | Near-black `#240600` | Lines sliding in on rails, cards printing out of slots on scroll |
| Community | Tangerine `#FFA62B` | Chocolate `#2B1200` | Cork noticeboard with swinging notes, polaroid stack that fans out |
| Speak Booth | Stage black `#14060A` | Cream `#FFE9B8` | Live 3D stage, countdown, timer ring, animated scorecard |
| Circles | Teal `#4FD8CF` | Deep teal `#032C2A` | Question cards thrown off a deck, orbiting result |
| Events | Curtain red `#BF1A33` | Cream `#FFF1D9` | Layout-animated filters and cards |
| Streaks | Lime `#CDF54A` | Olive black `#172100` | Ladder rungs lighting up on scroll, 3D-tilt certificate |
| Launch | Cobalt `#2B4BFF` | White `#F4F5FF` | Draggable pitch-slide deck |
| Impact | Newsprint `#ECE7DC` | Ink `#1B1714` | Lines printing left to right, count-up figures |

All text pairs pass WCAG AA (lowest is 5.45:1 on Launch). Accent colours are used for shapes, never small text.

## Type
- Bricolage Grotesque, condensed (`wdth 75`) at weight 800 for display, set in capitals.
- Instrument Sans for body text.
- Gochi Hand for handwritten notes on cue cards and annotations.

## Page transitions
Every client-side navigation lifts a curtain in the destination page's colour, carrying its name. First visit in a session gets a short CSS-only logo intro that never blocks the page.

## Honesty rules we kept
- Figures come only from interactup.in and are labelled as self-reported.
- No testimonials, partner logos or photos we don't have. Illustrated polaroids stand in for event photos, and they're labelled.
- Sample events, announcements and the demo certificate are marked "Sample".
- Speak Booth scores are called a practice guide. Certificates recognise participation, not skill.

## Accessibility
- `prefers-reduced-motion` turns off smooth scroll, 3D (replaced by a static sticker), physics, the intro and transitions.
- Animated headings keep a plain-text copy for screen readers.
- Menus trap focus and close on Escape; every form has labels, inline errors and keeps what you typed after an error.
