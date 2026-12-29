# Brand reference

## Color

| Token | Hex | Use |
|---|---|---|
| `--tinta` | `#1b2040` | Text |
| `--redup` | `#45465f` | Secondary text; stays readable on the darkest part of the sky |
| `--nila` | `#474a9c` | Wages, sliders, focus ring; as `--kaca-nila` on buttons and selected choices |
| `--nila-tua` | `#383b85` | Links |
| `--bata` | `#d05f3a` | Needs, poverty |
| `--emas` | `#b98f48` | Frame lines and control edges; never text or data |
| `--senja` | gradient | The answer card only |

- Text on the answer card is always ink. White text goes only on indigo glass.
- The identity is light only. Do not add a dark mode unless asked.

### Money

100 ribu terracotta `#d9714f`, 50 ribu blue `#4a6fc0`, 20 ribu green `#2a9480`, 10 ribu purple `#8a63b5`, 5 ribu ochre `#b08032`, 2 ribu grey `#767b90`. Draw plain glass slabs, never an imitation of a banknote. Height is always proportional to value. Missing money is an empty clear slab.

### Welfare classes

| Class | Times the poverty line | Verdict | Hex |
|---|---|---|---|
| Miskin | below 1 | Belum cukup | `#9a9bd4` |
| Rentan | 1 to 1.5 | Pas-pasan | `#7d7fc6` |
| Menuju menengah | 1.5 to 3.5 | Cukup | `#5f61b0` |
| Menengah | 3.5 to 17 | Lega | `#454890` |
| Atas | above 17 | Sangat lega | `#2a2d63` |

One indigo ramp, light to dark. Always write the class or verdict beside it.

## Glass

Build every piece from the same four parts, all in `assets/tokens.css`:

| Part | Token | Note |
|---|---|---|
| Body | `--kaca`, `--kaca-terang`, `--kaca-nila` | Clear, bright, indigo |
| Edge | `--tepi`, `--tepi-emas` | White light on panes, thin gold on anything that can be pressed or filled in |
| Shadow | `--bayang`, `--bayang-nila` | Falls to the lower right |
| Sky | `Latar` (`.dinding`) | One fixed layer with the silhouettes, never repeated |
| Frame | `--bingkai` on `main::before` | One per page, on the page pane only |
| Pattern | `--kawung` | Top left of the sky and lower right of the answer card, always faded out |

- The more a piece must be read, the whiter it is: page pane, then input panel, then chart panel.
- Use `backdrop-filter` only on what floats over moving content: top bar and presentation bar. Other panes need none, which keeps scrolling smooth on phones.
- With reduced transparency turned on, panes become solid white.

## Type

Two families. **Fraunces** (`@fontsource-variable/fraunces/full.css`, with `"SOFT" 100, "WONK" 0`) for the verdict, page headings, section headings and answer sentences. **Onest** (`@fontsource-variable/onest`) for everything else, including all figures in text, tables and charts.

| Role | Size | Weight | Tracking |
|---|---|---|---|
| Verdict (`.besar`) | `clamp(3rem, 1.7rem + 4.8vw, 5.8rem)`, line height 1 | 560 | -.035em |
| Page heading | `clamp(1.8rem, 1.25rem + 2vw, 2.85rem)` | 560 | -.022em |
| Answer sentence (`.jawaban`) | `clamp(1.3rem, 1.05rem + .95vw, 1.8rem)` | 560 | -.016em |
| Section heading | 1.46rem | 560 | -.014em |
| Body | 1rem, line height 1.6 | 400 | 0 |

Left-align text. Keep paragraphs under about 75 characters a line. Use `font-variant-numeric: tabular-nums` in tables and on axes only.

## Shape and space

- Radius follows size: page pane 34px, panels 28px, controls fully round, slabs 6px.
- Sections sit 60px apart inside the pane.
- Navigation is a floating glass bar; below 1350px it becomes a "Menu" button. Never a sideways-scrolling menu.
- Logo: a gunungan holding the Tugu, kawung petals and three slabs of money. Use the file as is on light backgrounds; do not redraw, recolor or crop it.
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
| Next steps per class | `rencana()` in `lib/langkah.ts`, shown as `.rencana` rows |
| Empty or loading area | `.kosong` |

## Charts

- Put the finding above the chart as a sentence with its figures. Do not title it "Grafik kemiskinan 2018–2026".
- Charts sit on the whitest panel (`.grafik`), with crisp marks: no glow, blur or glass effect on lines and points.
- Series colors in order: `#474a9c`, `#d05f3a`, `#00917f`, `#b08516`, `#a24fa8`. The order is checked for color blindness between neighbors, so do not shuffle it. With wages against needs, wages are indigo and needs terracotta.
- Text stays ink or grey; a colored mark beside it carries the series.
- Name lines at their right end when there is room, and keep the legend.
- To highlight one item, color it and leave the others `#b5a9b4` at 60%.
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
- Link only to official services, and say when the address was last checked. The class shown is an estimate; agencies decide who receives aid.
- Say that official registration is free, so people can spot fraud.
- Name the source and show whether data is live from BPS or a stored copy.
- This is not an official BPS product. Do not use the BPS logo or imply endorsement.
