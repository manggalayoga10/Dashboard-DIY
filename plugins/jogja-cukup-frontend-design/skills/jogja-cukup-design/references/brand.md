# Brand reference

## Color

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `--hutan` | `#0c3b2e` | Frame, primary button, selected state | White on it: 12.5 |
| `--hutan-muda` | `#15533f` | Primary button hover | |
| `--daun` | `#0f7a5a` | Links, sliders, first chart series | On white: 5.3 |
| `--kunyit` | `#f2b431` | Focus ring, progress on forest | On white: 1.9; on forest: 6.8 |
| `--lembar` | `#ffffff` | Content sheet | |
| `--panel` | `#eff5f1` | Input and control areas, empty states | |
| `--garis` | `#dfe8e2` | Dividers | |
| `--tinta` | `#11231b` | Text | On white: 16.4 |
| `--redup` | `#52645a` | Secondary text | On white: 6.3; on panel: 5.7 |

- Turmeric is scarce. Never use it for text or thin marks on white. For a fill that needs text, put `--tinta` on it.
- Frame gradient: `radial-gradient(120% 80% at 0% 0%, #1b6a50 0%, #0c3b2e 38%, #072219 100%)`.
- On forest, secondary text is `#b9d3c7` and menu text is `#d5e6dd`.
- A tentative explanation or a "your turn" area uses `#fdf3dc`, with `#7a5200` for colored text on it.
- The identity is light only. Do not add a dark mode unless asked.

### Welfare classes

| Class | Times the poverty line | Verdict | Hex |
|---|---|---|---|
| Miskin | below 1 | Belum cukup | `#b23a2e` |
| Rentan | 1 to 1.5 | Pas-pasan | `#d9822b` |
| Menuju menengah | 1.5 to 3.5 | Cukup | `#a3a83a` |
| Menengah | 3.5 to 17 | Lega | `#3f8f63` |
| Atas | above 17 | Sangat lega | `#0f5a41` |

Use these only for this meaning, always with the class name beside them. Rentan and Menuju menengah fall below 3:1 on white, so never use either as text color.

## Type

- **Bricolage Grotesque** (`--judul`): headings, the verdict, answer sentences.
- **Instrument Sans** (`--badan`): everything else, including numbers in inputs and tables.
- npm: `@fontsource-variable/bricolage-grotesque`, `@fontsource-variable/instrument-sans`.

| Role | Size | Weight | Tracking |
|---|---|---|---|
| Verdict (`.besar`) | `clamp(3rem, 1.7rem + 4.6vw, 5.6rem)`, line height .95 | 700 | -.045em |
| Page heading | `clamp(1.75rem, 1.2rem + 1.9vw, 2.6rem)` | 700 | -.025em |
| Answer sentence (`.jawaban`) | `clamp(1.3rem, 1.05rem + .9vw, 1.72rem)` | 650 | -.017em |
| Section heading | 1.3rem | 650 | -.012em |
| Body | 1rem, line height 1.55 | 400 | 0 |
| Secondary | .875 to .93rem | 400 to 550 | 0 |

Left-align text. Keep paragraphs under about 70 characters a line. Use `font-variant-numeric: tabular-nums` wherever numbers line up.

## Shape and space

- The radius follows size: sheet 22px, panel 18px, button 11px, option 9px, legend swatch 4px.
- Shadows only on things that float above the page, such as the slider thumb and presentation bar.
- Sections sit 44px apart. A 3px forest rule on top marks a finding.
- Logo: a white diamond with a forest diamond inside, on a forest rounded square. Do not recolor or rotate it.
- Icons: Lucide outline at 16 to 18px, next to text. An icon-only button needs an accessible label.

## Components in this repository

| Need | Use |
|---|---|
| Page heading and intro | `Kepala` |
| Choose a district | `PetaPilih` (map) or `PilihWilayah` (buttons) |
| Household size | `PilihOrang` |
| Slider with live value | `Geser` |
| Line chart with forecast, tooltip, table view | `Garis` |
| Primary and quiet buttons | `.tombol`, `.tombol.halus` |
| Few choices, one selected | `.tombol-grup` or `.pilihan` |
| Input area | `.panel` |
| Key findings | `.temuan` |
| Empty or loading area | `.kosong` |

## Charts

- Put the finding above the chart as a sentence with its figures. Do not title it "Grafik kemiskinan 2018–2026".
- Series colors in order: `#0f7a5a`, `#d97706`, `#2f6fdb`, `#c43d6b`, `#8a63d2`. With wages against needs, wages are green and needs orange.
- To highlight one item, color it and leave the others `#d9e4dd`.
- Lines are 2px with a dot on the last real value. Gridlines are horizontal and faint (`#e4ebe6`).
- Forecasts are dotted, sit inside a shaded range, and are called "perkiraan". Never draw a forecast like measured data.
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
