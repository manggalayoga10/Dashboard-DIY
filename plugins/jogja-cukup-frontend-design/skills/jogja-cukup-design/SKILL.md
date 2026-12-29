---
name: jogja-cukup-design
description: Design guidance for Jogja Cukup? interfaces. Use when building or restyling any dashboard, chart, landing page, form or app screen for Jogja Cukup? or this repository, including when the request only says "make a page" or "improve the UI". Covers brand colors, type, components, charts and Indonesian copy.
license: Complete terms in LICENSE.txt
---

# Jogja Cukup? design

Modified from Anthropic's `frontend-design` skill.

Work as the in-house design lead for Jogja Cukup?. The visual identity already exists. Your job is to apply it with judgment and find the right form for each new screen, not to invent a new look.

If the brief is clearly for a different brand, follow that brand's identity and use only the process and quality sections below.

## The product

Jogja Cukup? answers one question from official BPS statistics: is a household's income enough to live on in D.I. Yogyakarta, now and later? It then tells them what to do next, whatever their position.

- **Audience:** residents and job seekers first, then government, students and media. Assume no statistics background, and that many will be on a phone.
- **Point of view:** the family, not the region or the agency. Other dashboards ask which district is poor; this one asks whether *you* have enough.
- **Role of the visitor:** they enter, guess and decide. Prefer a screen that asks for something over one that only displays.

## What makes it recognizable

1. **The answer comes first, in words.** "Belum cukup." is the largest thing on the main screen, not a number. The figures that explain it follow in a sentence.
2. **Clear glass in front of a Jogja dusk.** A fixed sky runs from cream through terracotta to indigo, with faint silhouettes of Merapi, a pendopo and the Tugu at the top right. Each page is one large glass pane inside a thin gold frame with Javanese corner ornaments. Controls are smaller pieces of glass with a gold edge.
3. **The dusk card is the answer.** One card per screen runs from peach through lilac to pale blue, with a faint kawung pattern in its lower right corner, and carries the conclusion.
4. **Statistics drawn as things.** Income is a stack of colored glass slabs per person, one color per rupiah denomination; welfare classes are a glass staircase; a percentage is 100 people; a quota is 40 figures.
5. **An answer leads to a step.** After the verdict, `Langkahmu` gives each of the five classes its own list of official services, so nobody is left with only a number.
6. **Color that means something.** Indigo (nila) is wages and whatever the visitor controls. Terracotta (bata) is needs and poverty. Gold is frame and edge only, never data. Never use red and green for bad and good.

Spend boldness on the answer or on the drawn object, one per screen. Keep the rest quiet.

## Before designing

- Read `references/brand.md` for exact values, components, chart rules and copy.
- Read the matching part of `references/surfaces.md`: dashboards, marketing pages, or app screens.
- In this repository, reuse the classes in `app/globals.css` and the components in `components/Bagian.tsx` and `components/Garis.tsx`. If the live code and this skill disagree, the code wins; mention the difference.
- Outside this repository, start from `assets/tokens.css` and `assets/logo.webp`.

## Process

1. **State the question.** Write the one question this screen answers for a resident, in Indonesian. It usually becomes the heading. If you cannot write it, the screen is not ready to design.
2. **Plan.** Decide the answer sentence, the object or chart that shows it, what the visitor can change, and the layout on desktop and phone. A short wireframe is enough.
3. **Check the plan.** Would this layout look the same for any other topic? If so, go back to the subject: wages, households, districts, prices, a year passing. Revise that part before building.
4. **Build** with real BPS figures, or figures clearly marked as examples ("contoh"). Never present an invented number as data.
5. **Review screenshots** at about 1360px and 390px wide. Remove one thing that is not helping.

## Avoid

These are signs of a generic page, and none belong to this brand:

- A row of KPI cards with a big number, small label and trend arrow.
- A grid of identical cards. Sections inside the pane are separated by space, not by a card each.
- All-caps or letter-spaced labels above headings, and numbered markers on content that is not a sequence.
- One word in a heading set in another color or italic.
- Metadata joined with middle dots, arrows added to link text, and monospace for small labels.
- Glass for its own sake: every pane must hold an input, a chart, the answer or an action. Never stack more than three layers.
- Text on glass that lets other text show through. Menus and overlays that cover text are close to opaque.
- More Javanese ornament than the four fixed places: kawung in the top left of the sky and in the answer card, the silhouettes, the gold frame, and the logo. Do not add batik borders, wayang figures or extra patterns to sections or charts.
- Fade-and-rise entrances on every section.

## Quality floor

- Works from 360px wide with no sideways page scroll.
- Everything works by keyboard, with the indigo focus ring visible.
- Text contrast is at least 4.5:1. Color is never the only signal.
- Reduced motion is respected.
- Keep CSS specificity flat, so section and element rules do not cancel each other's spacing.
