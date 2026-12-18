# Design system — v0.3.0

Direction: a premium international technology festival, inspired by the neon "command centre" reference but expressed through
**refined typography, original technical illustration and considered composition** rather than heavy type.

> **Interpretation note.** "Porcelain Light", "Toxic Graphite" and "Infrared Flame" were requested as three previously agreed
> themes, but no definition of them exists in this project's history. They were interpreted from their names (editorial light /
> futuristic experimental / energetic sophisticated). If you had specific colours in mind, only the token blocks in
> `src/app/globals.css` (and the three `theme-dot` swatches) need changing.

## Typography
| Role | Font | Use |
|---|---|---|
| Headings (`.h1 .h2 .h3`, `.display`) | Plus Jakarta Sans Variable, 500/600, sentence case, tracking −0.02em | h1 ≈ 2–3.25rem, h2 ≈ 1.6–2.4rem, hero title ≤ 4.8rem (weight 500, accent word 600) |
| Body / UI | Inter Variable 400/500 | 1rem / 1.7; buttons 500, sentence case |
| Technical labels | IBM Plex Mono 400/500 | small eyebrows, table heads, tags, countdown digits, readouts — never body text |

Rules: no weights above 600, no all-caps except tiny mono labels, no condensed display faces, no oversized inline font sizes
(use the classes in globals.css instead).

## Themes (`data-theme` on `<html>`, key `prodothon-theme`, default `graphite`)
| | Porcelain Light | Toxic Graphite | Infrared Flame |
|---|---|---|---|
| Character | Elegant, editorial | Futuristic, experimental | Energetic, sophisticated |
| Surface | warm paper `#F7F5F0`, white cards | near-black `#0B0D0F` | warm black `#0F0807` |
| Accent | deep teal `#0E7C86`, indigo, clay | toxic lime `#C6FF3D`, cyan, violet | ember `#FF5A36`, amber, rose |
| Buttons | ink fill, teal on hover, no glow | lime fill, glow ring | ember→orange gradient |
| Panels | soft shadow, short accent rule, 6px radius | corner brackets, 2px radius, glow on hover | ember corner marks, warm halo |
| Pattern | dot grid | line grid + radar sweep | diagonal hatch + heat glow |
| Art | thin, no glow | glow filter | warm glow filter |

Switching adds a 0.4 s colour cross-fade (skipped for reduced motion). Legacy `light`/`dark` saved values are migrated.
Admin/coordinator screens keep the same palette but are flat (no brackets, glow or art) for readability.

## Art layer (`src/design-system/art.tsx`)
Server-safe SVG using CSS variables, deterministic per seed. `OrbitalDiagram` (hero), `PageArt` (orbit, iso, nodes, ruler,
radial, layers, contour, dots, arcs, waves — one per page), `EventArt` (4 generative families, used when an event/workshop has
no real banner), `AvatarArt` (people without photos), `Crosshair`. Separators: `ShapeDivider` variants circuit / ruler / arc
(`Reveal.tsx`) draw in on scroll. CSS: `.marks`, `.ruler-x`, `.sec-index`, background patterns via `--bg-pattern`.
Uploaded images always win over generated art. None of this art is a logo; official marks remain placeholders.

## Motion & accessibility
Hero sequence plays once per session; page transitions, nav indicator, modal, timeline use Framer Motion; everything respects
`prefers-reduced-motion`. Focus rings use `--focus`; the theme switcher is a labelled radiogroup. No formal WCAG audit has been
run — contrast was checked by eye per theme only.
