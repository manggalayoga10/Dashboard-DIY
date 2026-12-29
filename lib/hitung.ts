import type { Seri, Titik, Wilayah, WilayahDIY } from "./tabel.ts";

export const akhir = (s: Titik[] | undefined): Titik => s?.[s.length - 1] ?? [0, NaN];
export const nilaiPada = (s: Titik[] | undefined, th: number) => s?.find((p) => p[0] === th)?.[1];

/* ---------- Tangga kesejahteraan: kelipatan garis kemiskinan (dipakai BPS & Bank Dunia) ---------- */
export type Kelas = { nama: string; dari: number; sampai: number; vonis: string; warna: string; arti: string };
export const KELAS: Kelas[] = [
  { nama: "Miskin", dari: 0, sampai: 1, vonis: "Belum cukup", warna: "#a398ef", arti: "Uangnya belum menutup kebutuhan paling dasar." },
  { nama: "Rentan", dari: 1, sampai: 1.5, vonis: "Pas-pasan", warna: "#8577e8", arti: "Cukup hari ini, tapi satu musibah saja bisa membuat jatuh miskin." },
  { nama: "Menuju menengah", dari: 1.5, sampai: 3.5, vonis: "Cukup", warna: "#6a59e0", arti: "Kebutuhan dasar aman dan mulai bisa menabung." },
  { nama: "Menengah", dari: 3.5, sampai: 17, vonis: "Lega", warna: "#4f3dcb", arti: "Punya ruang untuk menabung, sekolah, dan rekreasi." },
  { nama: "Atas", dari: 17, sampai: Infinity, vonis: "Sangat lega", warna: "#372a96", arti: "Jauh di atas kebutuhan dasar." },
];
export const kelasDari = (r: number) => KELAS.find((k) => r < k.sampai) ?? KELAS[KELAS.length - 1];

/* ---------- Pertumbuhan & proyeksi ---------- */
export function cagr(s: Titik[], tahun = 5): number {
  if (s.length < 2) return 0;
  const [t1, v1] = s[s.length - 1];
  const awal = s.find((p) => p[0] >= t1 - tahun) ?? s[0];
  return Math.pow(v1 / awal[1], 1 / (t1 - awal[0])) - 1;
}

/** Seberapa besar kenaikan tahunan biasanya meleset dari rata-ratanya. */
export function goyang(s: Titik[]): number {
  const g = s.slice(1).map((p, i) => Math.log(p[1] / s[i][1]) / (p[0] - s[i][0]));
  if (g.length < 2) return 0;
  const m = g.reduce((a, b) => a + b, 0) / g.length;
  return Math.sqrt(g.reduce((a, b) => a + (b - m) ** 2, 0) / (g.length - 1));
}

export type TitikRamal = { th: number; n: number; bawah: number; atas: number };
export function ramal(s: Titik[], laju: number, sampai: number): TitikRamal[] {
  const [t0, v0] = akhir(s);
  const sd = goyang(s);
  const out: TitikRamal[] = [{ th: t0, n: v0, bawah: v0, atas: v0 }];
  for (let t = t0 + 1; t <= sampai; t++) {
    const h = t - t0;
    const n = v0 * Math.pow(1 + laju, h);
    const lebar = 1.28 * sd * Math.sqrt(h); // kira-kira 8 dari 10 kemungkinan
    out.push({ th: t, n, bawah: n * Math.exp(-lebar), atas: n * Math.exp(lebar) });
  }
  return out;
}

/** Pura-pura kembali ke masa lalu: ramal `mundur` tahun ke depan dengan cara yang sama, lalu bandingkan. */
export function ujiRamalan(s: Titik[], mundur = 3) {
  const [t1, nyata] = akhir(s);
  const lama = s.filter((p) => p[0] <= t1 - mundur);
  if (lama.length < 3) return null;
  const [t0, v0] = akhir(lama);
  const tebak = v0 * Math.pow(1 + cagr(lama), t1 - t0);
  return { dari: t0, ke: t1, tebak, nyata, meleset: tebak / nyata - 1 };
}

/** Kenaikan total antara dua tahun yang dimiliki kedua seri. */
export function balapan(a: Titik[], b: Titik[]) {
  const sama = a.map((p) => p[0]).filter((t) => nilaiPada(b, t) !== undefined);
  const [t0, t1] = [sama[0], sama[sama.length - 1]];
  const naik = (s: Titik[]) => nilaiPada(s, t1)! / nilaiPada(s, t0)! - 1;
  return { dari: t0, ke: t1, a: naik(a), b: naik(b) };
}

/* ---------- Kursi Gubernur: membagi kuota pengentasan ---------- */
export type Kuota = Record<Wilayah, number>;
export type Keadaan = { miskin: number; penduduk: number };

/** BPS memberi jumlah (ribu) dan persen, jadi jumlah penduduk versi Susenas = jumlah / persen. */
export function keadaan(jml: Seri, p0: Seri, w: WilayahDIY): Keadaan {
  const [th, miskin] = akhir(jml[w]);
  return { miskin, penduduk: miskin / ((nilaiPada(p0[w], th) ?? akhir(p0[w])[1]) / 100) };
}

export function bagiKuota(cara: "rata" | "jumlah" | "terparah", total: number, k: Record<Wilayah, Keadaan>): Kuota {
  const w = Object.keys(k) as Wilayah[];
  const hasil = Object.fromEntries(w.map((x) => [x, 0])) as Kuota;
  if (cara === "terparah") {
    // satu per satu ke wilayah yang persentase miskinnya sedang paling tinggi
    for (let i = 0; i < total; i++) {
      const s = w.reduce((a, b) => ((k[b].miskin - hasil[b]) / k[b].penduduk > (k[a].miskin - hasil[a]) / k[a].penduduk ? b : a));
      hasil[s]++;
    }
    return hasil;
  }
  const bobot = w.map((x) => (cara === "rata" ? 1 : k[x].miskin));
  const jum = bobot.reduce((a, b) => a + b, 0);
  const persis = bobot.map((b) => (b / jum) * total);
  w.forEach((x, i) => (hasil[x] = Math.floor(persis[i])));
  let sisa = total - w.reduce((a, x) => a + hasil[x], 0);
  for (const i of persis.map((p, i) => [p % 1, i] as const).sort((a, b) => b[0] - a[0]).map((x) => x[1])) {
    if (sisa-- <= 0) break;
    hasil[w[i]]++;
  }
  return hasil;
}
