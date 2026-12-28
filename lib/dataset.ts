import umkTambahan from "../data/upah-minimum.json";
import { normalWilayah, TABEL_INTI, type Dataset, type Kode, type Seri, type Tabel, type WilayahDIY } from "./tabel";

export function keSeri(t: Tabel): Seri {
  const s: Seri = {};
  for (const [w, , th, , n] of t.baris) {
    const k = normalWilayah(w);
    if (!k) continue;
    (s[k] ??= []).push([th, n]);
  }
  for (const k of Object.keys(s) as WilayahDIY[]) s[k]!.sort((a, b) => a[0] - b[0]);
  return s;
}

/** Angka langsung menang; cadangan hanya mengisi tahun yang tidak dikirim API. */
function gabung(utama: Seri, pengisi: Seri): Seri {
  const hasil: Seri = {};
  for (const k of new Set([...Object.keys(utama), ...Object.keys(pengisi)]) as Set<WilayahDIY>) {
    const m = new Map(pengisi[k] ?? []);
    for (const [t, n] of utama[k] ?? []) m.set(t, n);
    hasil[k] = [...m.entries()].sort((a, b) => a[0] - b[0]);
  }
  return hasil;
}

export function susun(
  cadangan: (id: string) => Tabel | null,
  langsung: Partial<Record<Kode, Tabel>>,
  waktu: string | null,
): Dataset {
  const seri = {} as Record<Kode, Seri>;
  const status: Dataset["status"] = [];
  for (const kode of Object.keys(TABEL_INTI) as Kode[]) {
    const { id, nama } = TABEL_INTI[kode];
    const c = cadangan(id);
    const l = langsung[kode];
    const sl = l ? keSeri(l) : {};
    const sahih = Object.keys(sl).length > 0;
    seri[kode] = gabung(sl, c ? keSeri(c) : {});
    const tahun = Object.values(sahih ? sl : seri[kode]).flatMap((x) => x!.map((p) => p[0]));
    status.push({ kode, id, nama, asal: sahih ? "langsung" : "cadangan", terbaru: Math.max(...tahun), judul: (l ?? c)?.judul ?? nama });
  }
  const tahunBps = new Set((seri.umk["Kota Yogyakarta"] ?? []).map((p) => p[0]));
  const umkNonBps: number[] = [];
  const tambahan: Seri = {};
  for (const [th, nilai] of Object.entries(umkTambahan.nilai)) {
    if (tahunBps.has(+th)) continue;
    umkNonBps.push(+th);
    for (const [w, n] of Object.entries(nilai)) (tambahan[w as WilayahDIY] ??= []).push([+th, n]);
  }
  seri.umk = gabung(seri.umk, tambahan);
  const n = status.filter((s) => s.asal === "langsung").length;
  return { asal: n === status.length ? "langsung" : n ? "campuran" : "cadangan", waktu: n ? waktu : null, seri, status, umkNonBps };
}
