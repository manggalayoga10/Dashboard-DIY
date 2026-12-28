import "server-only";
import cadangan from "../data/cadangan.json";
import { uraikan, type JawabanData } from "./uraikan";
import type { Baris, Tabel } from "./tabel";

const DASAR = process.env.BPS_BASE_URL || "https://webapi.bps.go.id/v1/api";
const DOMAIN = "3400"; // D.I. Yogyakarta
const JAM = 3600;

export const adaKunci = () => Boolean(process.env.BPS_API_KEY);

/** Key BPS hanya hidup di sini: tidak pernah ikut pesan error atau dikirim ke browser. */
async function minta<T>(jalur: string, segar: number): Promise<T | null> {
  const key = process.env.BPS_API_KEY;
  if (!key) throw new Error("BPS_API_KEY belum dipasang");
  let r: Response;
  try {
    r = await fetch(`${DASAR}/${jalur}/key/${encodeURIComponent(key)}/`, {
      next: { revalidate: segar },
      signal: AbortSignal.timeout(12_000),
      headers: { Accept: "application/json" },
    });
  } catch {
    throw new Error("API BPS tidak bisa dihubungi");
  }
  // BPS memakai 404 untuk "periode ini belum ada datanya", itu bukan kegagalan.
  if (r.status === 404) return null;
  if (r.status === 400 && /key/i.test(await r.text())) throw new Error("API key BPS ditolak");
  if (r.status === 401 || r.status === 403) throw new Error("API key BPS ditolak");
  if (!r.ok) throw new Error(`API BPS menjawab ${r.status}`);
  const js = await r.json().catch(() => { throw new Error("Jawaban API BPS tidak terbaca"); });
  if (js?.code === "KEY_MISSING") throw new Error("API key BPS ditolak");
  return js as T;
}

export async function berbatas<A, B>(isi: A[], n: number, kerja: (a: A) => Promise<B>): Promise<B[]> {
  const hasil: B[] = new Array(isi.length);
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, isi.length) }, async () => {
    while (i < isi.length) { const k = i++; hasil[k] = await kerja(isi[k]); }
  }));
  return hasil;
}

/** BPS membatasi 3 tahun per panggilan, dan id tahun = tahun - 1900. */
export async function tabelLangsung(id: string, dari = 2018): Promise<Tabel> {
  const sampai = new Date().getFullYear() + 1;
  const potongan: [number, number][] = [];
  for (let a = dari; a <= sampai; a += 3) potongan.push([a, Math.min(a + 2, sampai)]);
  const jawab = await berbatas(potongan, 4, ([a, b]) =>
    minta<JawabanData>(`list/model/data/lang/ind/domain/${DOMAIN}/var/${id}/th/${a - 1900}:${b - 1900}`, 6 * JAM));
  const bagian = jawab.map((j) => (j ? uraikan(j, id) : null)).filter((t): t is Tabel => t !== null);
  if (!bagian.length) throw new Error("Tabel ini kosong untuk 2018 ke atas");
  const unik = new Map<string, Baris>();
  for (const t of bagian) for (const b of t.baris) unik.set(b.slice(0, 4).join("|"), b);
  return { ...bagian[bagian.length - 1], baris: [...unik.values()].sort((x, y) => x[2] - y[2]) };
}

const CADANGAN = cadangan.tabel as unknown as Record<string, { judul: string; satuan: string; baris: Baris[] }>;
export const DISALIN = cadangan.disalin;

export function tabelCadangan(id: string): Tabel | null {
  const t = CADANGAN[id];
  return t ? { id, ...t } : null;
}

export type HasilCari = { id: string; judul: string; satuan: string; topik: string };

export const daftarCadangan = (): HasilCari[] =>
  Object.entries(CADANGAN).map(([id, t]) => ({ id, judul: t.judul, satuan: t.satuan, topik: "" }));

type DaftarVar = { data?: [{ page: number; pages: number }, { var_id: number; title: string; unit?: string; sub_name?: string }[]] };

const keHasil = (d: DaftarVar | null): HasilCari[] =>
  (d?.data?.[1] ?? []).map((v) => ({ id: String(v.var_id), judul: v.title.replace(/<[^>]+>/g, "").trim(), satuan: v.unit ?? "", topik: v.sub_name ?? "" }));

export const cocok = (judul: string, kata: string) => {
  const j = judul.toLowerCase();
  return kata.toLowerCase().split(/\s+/).filter(Boolean).every((k) => j.includes(k));
};

export async function cariLangsung(kata: string): Promise<HasilCari[]> {
  const q = encodeURIComponent(kata);
  const jalur = (p: number) => `list/model/var/lang/ind/domain/${DOMAIN}/keyword/${q}/page/${p}`;
  const satu = await minta<DaftarVar>(jalur(1), 24 * JAM);
  const hal = Math.min(satu?.data?.[0]?.pages ?? 1, 6);
  const sisa = await berbatas(Array.from({ length: hal - 1 }, (_, i) => i + 2), 4, (p) => minta<DaftarVar>(jalur(p), 24 * JAM));
  const semua = [satu, ...sisa].flatMap(keHasil);
  // Kalau server BPS mengabaikan kata kunci, hasilnya tetap disaring di sini.
  return semua.filter((h) => cocok(h.judul, kata));
}

export type Kabar = { judul: string; tanggal: string; tautan: string | null };

export async function kabarLangsung(): Promise<Kabar[]> {
  type Rilis = { data?: [unknown, { title: string; rl_date: string; pdf?: string }[]] };
  const d = await minta<Rilis>(`list/model/pressrelease/lang/ind/domain/${DOMAIN}/page/1`, JAM);
  return (d?.data?.[1] ?? [])
    .map((r) => ({ judul: r.title.trim(), tanggal: r.rl_date, tautan: r.pdf?.startsWith("https://") ? r.pdf : null }))
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
    .slice(0, 5);
}
