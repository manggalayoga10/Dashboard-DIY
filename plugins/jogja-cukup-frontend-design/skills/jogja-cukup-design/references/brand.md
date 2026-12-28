# Brand reference

## Color

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `--kuning` | `#ffd02e` | The answer block | Ink on it: about 10 |
| `--biru` | `#1d55b0` | Wages, selected choices, sliders, links | On white: about 7 |
| `--merah` | `#cf3350` | Needs, poverty | On white: about 5 |
| `--tinta` | `#16224a` | Text, main button | On white: about 15 |
| `--redup` | `#4d5a80` | Secondary text on white and `--alas` | On white: about 7 |
| `--alas` | `#edf1f9` | Input areas, forecast region, empty states | |
| `--garis` / `--bingkai` | `#d6deed` / `#a9b6d1` | Dividers / control borders | |

- Only ink goes on yellow: no blue, red or grey text there. Never use yellow for text or thin marks on white.
- One yellow block per view. If two things look like the answer, the screen has two questions.
- The identity is light only. Do not add a dark mode unless asked.

### Money

Notes use their real colors: 100 ribu red `#cf3350`, 50 ribu blue `#1d55b0`, 20 ribu green `#12936f`, 10 ribu purple `#8a56c2`, 5 ribu brown `#a86a12`, 2 ribu grey `#6b7488`. Draw plain rectangles with a pale oval, never an imitation of a banknote. Height is always proportional to value.

### Welfare classes

| Class | Times the poverty line | Verdict | Hex |
|---|---|---|---|
| Miskin | below 1 | Belum cukup | `#8bb0ea` |
| Rentan | 1 to 1.5 | Pas-pasan | `#6590dc` |
| Menuju menengah | 1.5 to 3.5 | Cukup | `#3f72c8` |
| Menengah | 3.5 to 17 | Lega | `#1d55b0` |
| Atas | above 17 | Sangat lega | `#123a7f` |

One blue ramp, light to dark. Always write the class or verdict beside it.

## Type

One family, **Archivo** (`@fontsource-variable/archivo/wdth.css`). The width axis (`font-stretch`) sets the hierarchy: the more important, the wider.

| Role | Size | Weight | Width |
|---|---|---|---|
| Verdict (`.besar`) | `clamp(2.7rem, 1.4rem + 4.9vw, 5.4rem)`, line height .94 | 830 | 122% |
| Page heading | `clamp(1.7rem, 1.25rem + 1.7vw, 2.5rem)` | 760 | 108% |
| Answer sentence (`.jawaban`) | `clamp(1.3rem, 1.05rem + .95vw, 1.8rem)` | 760 | 110% |
| Section heading | 1.36rem | 720 | 106% |
| Body | 1rem, line height 1.55 | 400 | 100% |

Left-align text. Keep paragraphs under about 75 characters a line. Use `font-variant-numeric: tabular-nums` in tables and on axes, not on large standalone numbers.

## Shape and space

- One small radius, 7px, for blocks and controls, like a printed label; 2 to 4px on chart marks. No pills.
- Shadows only on things that float: the open menu and the presentation bar.
- Sections sit 56px apart on white. Separate with space first, a thin rule second.
- Navigation is a top bar; below 1320px it becomes a "Menu" button. Never a sideways-scrolling menu.
- Logo: note stacks under a dashed line on a yellow square. Do not recolor it.
- Icons: Lucide outline at 16 to 18px, next to text. An icon-only button needs an accessible label.

## Components in this repository

| Need | Use |
|---|---|
| Page heading and intro | `Kepala` |
| Choose a district | `PetaPilih` (map) or `PilihWilayah` (buttons) |
| Household size | `PilihOrang` |
| Slider with live value | `Geser` |
| Income as notes per person | `Lembaran` |
| Person figure | `SOSOK` path |
| Series and note colors | `lib/warna.ts` |
| The answer block | `.label-jawaban` with `.jawaban` |
| Line chart with forecast, tooltip, table view | `Garis` |
| Primary and quiet buttons | `.tombol`, `.tombol.halus` |
| Few choices, one selected | `.tombol-grup` or `.pilihan` |
| Input area | `.kalkulator .isian` or `.pengatur` |
| Key findings | `.temuan` |
| Empty or loading area | `.kosong` |

## Charts

- Put the finding above the chart as a sentence with its figures. Do not title it "Grafik kemiskinan 2018–2026".
- Series colors in order: `#1d55b0`, `#cf3350`, `#c98500`, `#8a56c2`, `#12936f`. The order is checked for color blindness between neighbors, so do not shuffle it. With wages against needs, wages are blue and needs red.
- Text stays ink or grey; a colored mark beside it carries the series.
- Name lines at their right end when there is room, and keep the legend.
- To highlight one item, color it and leave the others `#cbd5e8`.
- Lines are 2.5px with a dot on the last real value. Gridlines are horizontal and faint (`#e1e7f2`).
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
