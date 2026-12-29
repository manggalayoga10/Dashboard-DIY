# Brand reference

## Color

| Token | Hex | Use |
|---|---|---|
| `--tinta` | `#1f1b3a` | Text |
| `--redup` | `#4b4766` | Secondary text; stays readable on the darkest part of the wall |
| `--ungu` | `#5a49dd` | Wages, sliders, focus ring; as `--kaca-ungu` on buttons and selected choices |
| `--ungu-tua` | `#4636c4` | Links |
| `--merah` | `#d9456b` | Needs, poverty |
| `--pelangi` | gradient | The answer card only |

- Text on the answer card is always ink. White text goes only on violet glass.
- The identity is light only. Do not add a dark mode unless asked.

### Money

100 ribu rose `#d9456b`, 50 ribu blue `#3f7be0`, 20 ribu green `#1a9e86`, 10 ribu purple `#8b5bd6`, 5 ribu amber `#b9770a`, 2 ribu grey `#737a92`. Draw plain glass slabs, never an imitation of a banknote. Height is always proportional to value. Missing money is an empty clear slab.

### Welfare classes

| Class | Times the poverty line | Verdict | Hex |
|---|---|---|---|
| Miskin | below 1 | Belum cukup | `#a398ef` |
| Rentan | 1 to 1.5 | Pas-pasan | `#8577e8` |
| Menuju menengah | 1.5 to 3.5 | Cukup | `#6a59e0` |
| Menengah | 3.5 to 17 | Lega | `#4f3dcb` |
| Atas | above 17 | Sangat lega | `#372a96` |

One violet ramp, light to dark. Always write the class or verdict beside it.

## Glass

Build every piece from the same four parts, all in `assets/tokens.css`:

| Part | Token | Note |
|---|---|---|
| Body | `--kaca`, `--kaca-terang`, `--kaca-ungu` | Clear, bright, violet |
| Edge | `--tepi` | Light catches the top left |
| Shadow | `--bayang`, `--bayang-ungu` | Falls to the lower right; violet glass casts violet light |
| Wall | `.dinding` | One fixed layer, never repeated |

- The more a piece must be read, the whiter it is: page pane, then input panel, then chart panel.
- Use `backdrop-filter` only on what floats over moving content: top bar and presentation bar. The wall is already blurred, so other panes need none, which keeps scrolling smooth on phones.
- With reduced transparency turned on, panes become solid white.

## Type

One family, **Onest** (`@fontsource-variable/onest`). Large text is semibold with tight tracking, never heavy.

| Role | Size | Weight | Tracking |
|---|---|---|---|
| Verdict (`.besar`) | `clamp(3rem, 1.7rem + 4.8vw, 5.8rem)`, line height .96 | 600 | -.06em |
| Page heading | `clamp(1.75rem, 1.25rem + 1.9vw, 2.7rem)` | 600 | -.035em |
| Answer sentence (`.jawaban`) | `clamp(1.3rem, 1.05rem + .95vw, 1.8rem)` | 620 | -.03em |
| Section heading | 1.36rem | 620 | -.02em |
| Body | 1rem, line height 1.6 | 400 | 0 |

Left-align text. Keep paragraphs under about 75 characters a line. Use `font-variant-numeric: tabular-nums` in tables and on axes only.

## Shape and space

- Radius follows size: page pane 34px, panels 28px, controls fully round, slabs 6px.
- Sections sit 60px apart inside the pane.
- Navigation is a floating glass bar; below 1340px it becomes a "Menu" button. Never a sideways-scrolling menu.
- Logo: three slabs under a dashed line on an iridescent square. Do not recolor it.
- Icons: Lucide outline at 16 to 18px, next to text. An icon-only button needs an accessible label.

## Components in this repository

| Need | Use |
|---|---|
| Page heading and intro | `Kepala` |
| Choose a district | `PetaPilih` (map) or `PilihWilayah` (buttons) |
| Household size | `PilihOrang` |
| Slider with live value | `Geser` |
| Income as slabs per person | `Lembaran` |
| Person figure | `SOSOK` path |
| Series and slab colors | `lib/warna.ts` |
| The answer block | `.label-jawaban` with `.jawaban` |
| Line chart with forecast, tooltip, table view | `Garis` |
| Primary and quiet buttons | `.tombol`, `.tombol.halus` |
| Few choices, one selected | `.tombol-grup` or `.pilihan` |
| Input area | `.kalkulator .isian` or `.pengatur` |
| Key findings | `.temuan` |
| Empty or loading area | `.kosong` |

## Charts

- Put the finding above the chart as a sentence with its figures. Do not title it "Grafik kemiskinan 2018–2026".
- Charts sit on the whitest panel (`.grafik`), with crisp marks: no glow, blur or glass effect on lines and points.
- Series colors in order: `#5a49dd`, `#d9456b`, `#c27c06`, `#0e9488`, `#b14fc4`. The order is checked for color blindness between neighbors, so do not shuffle it. With wages against needs, wages are violet and needs rose.
- Text stays ink or grey; a colored mark beside it carries the series.
- Name lines at their right end when there is room, and keep the legend.
- To highlight one item, color it and leave the others `#b9b3d1` at 60%.
- Lines are 2.5px with a dot on the last real value. Gridlines are horizontal and faint.
- Forecasts are dotted, sit inside a shaded range on a tinted region labeled "Perkiraan". Never draw a forecast like measured data.
- Bars and areas start at zero.
- Every chart has a "Lihat tabel" switch, a text summary for screen readers, and arrow-key reading.
- Name reference lines on the chart: "1× garis kemiskinan", "1,5× batas aman".

## Numbers

Use the helpers in `lib/format.ts`; elsewhere use the `id-ID` locale.

| Kind | Example |
|---|---|
| Rupiah in full | Rp3.015.487 |
| Rupiah, short | Rp1,38 juta; Rp818 ribu |
| Percent | 8,75% |
| Multiple | 1,50× |
| Date | 28 Desember 2026 |

No space after "Rp". Give the year with every statistic, and the unit per person or per household, per month.

## Copy

Interface copy is Indonesian: everyday words, sentence case, and "kamu" for the visitor.

- **Headings ask or invite:** "Cukupkah penghasilanmu untuk hidup di Jogja?", "Tebak dulu, baru lihat datanya".
- **Explain the term or drop it.** Say "Makin kecil angkanya, makin tepat", not "RMSE".
- **Finish a finding with what to do,** as the "Lalu apa?" lines do.
- **Buttons name the action:** "Lihat jawaban", "Bagikan", and then "Tautan disalin".
- **Errors say what happened and what to do:** "Pencarian gagal. Periksa sambungan internet lalu coba lagi."
- **Empty areas give the next step:** "Pilih satu tabel dari daftar."
- **Respect the subject.** Poverty is a situation, not a trait. No jokes, pity or alarm around a result of "Belum cukup".

### Claims to keep accurate

- The poverty line is the cost of the most basic needs, not a comfortable living standard.
- BPS measures spending while the calculator uses income, so a result is an estimate.
- Correlation is not cause. Label an explanation as "dugaan".
- Name the source and show whether data is live from BPS or a stored copy.
- This is not an official BPS product. Do not use the BPS logo or imply endorsement.
