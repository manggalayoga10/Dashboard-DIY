/* Metode dari J. Gendron, Introduction to R for Business Intelligence (2016).
   Hasilnya dicocokkan dengan R di analisis/analisis.R dan scripts/uji.test.ts. */

const rata = (x: number[]) => x.reduce((a, b) => a + b, 0) / x.length;

/** Seperti scale() di R: dipusatkan, lalu dibagi simpangan baku (n - 1). */
export function skala(x: number[]): number[] {
  const m = rata(x), sd = Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / (x.length - 1));
  return x.map((v) => (sd ? (v - m) / sd : 0));
}

/** Peluang dua sisi sebaran t. Dengan t = √v·tan θ, kepadatannya sebanding cos^(v-1) θ. */
export function pDuaSisi(t: number, v: number): number {
  const luas = (b: number) => {
    const n = 2000, h = b / n;
    let s = 0;
    for (let i = 0; i <= n; i++) s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * Math.cos(i * h) ** (v - 1);
    return (s * h) / 3;
  };
  return Math.max(0, 1 - luas(Math.atan(Math.abs(t) / Math.sqrt(v))) / luas(Math.PI / 2));
}

/** Bab 3 (cor.test) dan Bab 4 (lm): korelasi, uji signifikansi, dan garis regresi sederhana. */
export function hubungan(x: number[], y: number[]) {
  const n = x.length, mx = rata(x), my = rata(y);
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; }
  if (n < 3 || !sxx || !syy) return null;
  const r = sxy / Math.sqrt(sxx * syy), miring = sxy / sxx;
  const t = r * Math.sqrt((n - 2) / Math.max(1e-15, 1 - r * r));
  return { n, r, r2: r * r, t, p: pDuaSisi(t, n - 2), miring, potong: my - miring * mx };
}

export type Simpul = { anggota: number[]; tinggi: number; kiri?: Simpul; kanan?: Simpul };

/** Bab 5: hclust(dist(data), method = "ward.D2"). `data` harus sudah diskalakan. */
export function klaster(data: number[][]): Simpul {
  let aktif: { s: Simpul; id: number }[] = data.map((_, i) => ({ s: { anggota: [i], tinggi: 0 }, id: i }));
  const d = new Map<string, number>();
  const k = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);
  for (let i = 0; i < data.length; i++) for (let j = i + 1; j < data.length; j++) d.set(k(i, j), data[i].reduce((a, v, q) => a + (v - data[j][q]) ** 2, 0));
  let berikut = data.length;
  while (aktif.length > 1) {
    let [a, b, min] = [aktif[0], aktif[1], Infinity];
    for (let i = 0; i < aktif.length; i++) for (let j = i + 1; j < aktif.length; j++) { const q = d.get(k(aktif[i].id, aktif[j].id))!; if (q < min) [a, b, min] = [aktif[i], aktif[j], q]; }
    const id = berikut++, na = a.s.anggota.length, nb = b.s.anggota.length;
    aktif = aktif.filter((x) => x !== a && x !== b);
    for (const c of aktif) {
      const nc = c.s.anggota.length;
      d.set(k(id, c.id), ((na + nc) * d.get(k(a.id, c.id))! + (nb + nc) * d.get(k(b.id, c.id))! - nc * min) / (na + nb + nc));
    }
    aktif.push({ id, s: { anggota: [...a.s.anggota, ...b.s.anggota], tinggi: Math.sqrt(min), kiri: a.s, kanan: b.s } });
  }
  return aktif[0].s;
}

/** Seperti cutree(k): potong pohon menjadi k kelompok, plus tinggi garis potongnya. */
export function potong(akar: Simpul, k: number): { kelompok: Simpul[]; garis: number } {
  const kelompok = [akar];
  while (kelompok.length < k) {
    const i = kelompok.reduce((a, s, j) => (s.tinggi > kelompok[a].tinggi ? j : a), 0);
    const s = kelompok[i];
    if (!s.kiri) break;
    kelompok.splice(i, 1, s.kiri, s.kanan!);
  }
  const atas: number[] = [];
  const telusur = (s: Simpul) => { if (kelompok.includes(s)) return; atas.push(s.tinggi); telusur(s.kiri!); telusur(s.kanan!); };
  telusur(akar);
  const bawah = Math.max(0, ...kelompok.map((s) => s.tinggi));
  return { kelompok, garis: atas.length ? (Math.min(...atas) + bawah) / 2 : akar.tinggi * 1.05 };
}

/* ---------- Bab 6: beberapa model deret waktu, dipilih dari hasil ujinya ---------- */
type Titik = [number, number];
export const CARA_RAMAL = {
  laju: { nama: "Meneruskan laju 5 tahun terakhir", buku: "dipakai di grafik" },
  lurus: { nama: "Garis lurus (regresi)", buku: "Bab 4, lm()" },
  selisih: { nama: "Rata-rata selisih tahunan", buku: "Bab 6, ARIMA(0,1,0)" },
} as const;
export type CaraRamal = keyof typeof CARA_RAMAL;

export function tebak(cara: CaraRamal, s: Titik[], th: number): number {
  const [t0, v0] = s[0], [t1, v1] = s[s.length - 1];
  if (cara === "selisih") return v1 + ((v1 - v0) / (t1 - t0)) * (th - t1);
  if (cara === "lurus") { const h = hubungan(s.map((p) => p[0]), s.map((p) => p[1])); return h ? h.potong + h.miring * th : v1; }
  const awal = s.find((p) => p[0] >= t1 - 5) ?? s[0];
  return v1 * (v1 / awal[1]) ** ((th - t1) / (t1 - awal[0]));
}

/** Rata-rata meleset (persen) saat menebak `mundur` tahun terakhir memakai data sebelumnya saja. */
export function ujiCara(cara: CaraRamal, semua: Titik[][], mundur = 3) {
  const m: number[] = [];
  for (const s of semua) {
    const t1 = s[s.length - 1][0], lama = s.filter((p) => p[0] <= t1 - mundur);
    if (lama.length < 3) continue;
    for (const [t, n] of s) if (t > t1 - mundur) m.push(Math.abs(tebak(cara, lama, t) / n - 1));
  }
  return { rata: rata(m), terburuk: Math.max(...m), n: m.length };
}
