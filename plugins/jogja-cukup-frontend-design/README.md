# Jogja Cukup? frontend design

A version of Anthropic's `frontend-design` plugin (1.1.1) that designs in the Jogja Cukup? identity instead of inventing a new look each time.

| File | What it holds |
|---|---|
| `skills/jogja-cukup-design/SKILL.md` | Brand summary, design process, rules for all work |
| `skills/jogja-cukup-design/references/brand.md` | Color, type, shape, components, charts, number formats, copy |
| `skills/jogja-cukup-design/references/surfaces.md` | Dashboards, marketing pages, app screens |
| `skills/jogja-cukup-design/assets/tokens.css` | CSS variables ready to import |
| `skills/jogja-cukup-design/assets/logo.svg` | The diamond mark |

Colors, type and components come from `app/globals.css` and `components/` in this repository. When those change, update `tokens.css` and `brand.md` too.

If the original `frontend-design` plugin is also on, turn it off for this work: it tells Claude to invent a new visual identity, which conflicts with this one.

## License

Apache 2.0, see `LICENSE`. The original is by Prithvi Rajasekaran and Alexander Bricken at Anthropic. `SKILL.md` was modified from it; the reference and asset files are new.
