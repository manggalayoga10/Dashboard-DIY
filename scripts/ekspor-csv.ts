/* Menulis analisis/data.csv dari data cadangan, supaya analisis/analisis.R bisa dijalankan di R. */
import { readFileSync, writeFileSync } from "node:fs";
import { TABEL_INTI, normalWilayah, type Tabel } from "../lib/tabel.ts";
const baca = (f: string) => JSON.parse(readFileSync(new URL(f, import.meta.url), "utf8"));
const tabel: Record<string, Tabel> = baca("../data/cadangan.json").tabel, umk = baca("../data/upah-minimum.json").nilai as Record<string, Record<string, number>>;
const baris = new Map<string, number>();
for (const [k, v] of Object.entries(TABEL_INTI)) for (const [w, r, t, , n] of tabel[v.id].baris) {
  const nama = normalWilayah(w);
  if (nama && (!v.rincian || r === v.rincian)) baris.set(`${k},${nama},${t}`, n);
}
for (const [t, isi] of Object.entries(umk)) for (const [w, n] of Object.entries(isi)) if (!baris.has(`umk,${w},${t}`)) baris.set(`umk,${w},${t}`, n);
writeFileSync(new URL("../analisis/data.csv", import.meta.url), "ukuran,wilayah,tahun,nilai\n" + [...baris].map(([k, n]) => `${k},${n}`).join("\n") + "\n");
console.log(`${baris.size} baris ditulis`);
