"use client";
import { useEffect, useMemo, useState } from "react";
import { Download, ExternalLink, Search } from "lucide-react";
import { angka } from "@/lib/format";
import { linkTabel, type Tabel } from "@/lib/tabel";
import type { HasilCari } from "@/lib/bps";
import { SERI } from "@/lib/warna";
import { Kepala } from "./Bagian";
import Garis from "./Garis";

const IDE = ["penduduk", "kemiskinan", "upah", "pengangguran", "PDRB", "pengeluaran", "wisatawan", "padi"];
const WARNA = SERI;
const URUT_BULAN = ["januari", "februari", "maret", "april", "mei", "juni", "juli", "agustus", "september", "oktober", "november", "desember"];
type Asal = "langsung" | "cadangan";

/** Posisi periode di dalam satu tahun, 0 sampai <1. */
function urutPeriode(p: string) {
  if (!p) return 0;
  const l = p.toLowerCase();
  const b = URUT_BULAN.findIndex((x) => l.startsWith(x));
  if (b >= 0) return b / 12;
  const n = Number(l.match(/\d+/)?.[0] ?? ({ iv: 4, iii: 3, ii: 2, i: 1 } as Record<string, number>)[l.match(/\b(iv|iii|ii|i)\b/)?.[0] ?? ""] ?? 0);
  return n ? (n - 1) / (l.includes("triwulan") ? 4 : l.includes("semester") ? 2 : 12) : 0.99;
}

function Hasil({ tabel, asal }: { tabel: Tabel; asal: Asal }) {
  const rincian = useMemo(() => [...new Set(tabel.baris.map((b) => b[1]))], [tabel]);
  const [r, setR] = useState(rincian[0]);
  const { nama, seri, waktu } = useMemo(() => {
    const seri = new Map<string, [number, number][]>(), waktu = new Map<number, string>();
    const isi = tabel.baris.filter((b) => b[1] === r);
    // tahun berjalan kadang punya baris "Tahunan" sekaligus periode; ambil periode bila ada
    const berPeriode = isi.some((b) => b[3]);
    for (const [n, , th, p, v] of isi) {
      if (berPeriode && !p) continue;
      const x = +(th + urutPeriode(p)).toFixed(4);
      waktu.set(x, p ? `${p.replace(/\s*\(.*\)/, "")} ${th}` : String(th));
      if (!seri.has(n)) seri.set(n, []);
      seri.get(n)!.push([x, v]);
    }
    for (const s of seri.values()) s.sort((a, b) => a[0] - b[0]);
    return { nama: [...seri.keys()], seri, waktu };
  }, [tabel, r]);
  const [pilih, setPilih] = useState<(string | null)[]>(() => [nama[0], nama[1] ?? null, nama[2] ?? null, null, null]);
  const terpilih = pilih.map((n, i) => ({ n, i })).filter((x): x is { n: string; i: number } => x.n !== null && seri.has(x.n));
  const ganti = (n: string) => setPilih((l) => { const i = l.indexOf(n); const b = [...l]; if (i >= 0) b[i] = null; else { const k = b.findIndex((x) => x === null || !seri.has(x)); if (k < 0) return l; b[k] = n; } return b; });
  const desimal = tabel.baris.some((b) => !Number.isInteger(b[4])) ? 2 : 0;
  const f = (n: number) => angka(n, desimal);
  const xAkhir = Math.max(...waktu.keys());
  const kini = nama.map((n) => ({ n, v: seri.get(n)!.find((p) => p[0] === xAkhir)?.[1] })).filter((x): x is { n: string; v: number } => x.v !== undefined && !/yogyakarta$|^jumlah|^total/i.test(x.n) || (x.v !== undefined && x.n === "Kota Yogyakarta"));
  const atas = kini.length > 1 ? kini.reduce((a, b) => (b.v > a.v ? b : a)) : null, bawah = kini.length > 1 ? kini.reduce((a, b) => (b.v < a.v ? b : a)) : null;
  const unduh = () => {
    const q = (s: unknown) => `"${String(s).replace(/"/g, '""')}"`;
    const csv = [["baris", "rincian", "tahun", "periode", "nilai"], ...tabel.baris].map((x) => x.map(q).join(",")).join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" })); a.download = `bps-diy-${tabel.id}.csv`; a.click(); URL.revokeObjectURL(a.href);
  };
  return (
    <section className="blok rapat">
      <h2>{tabel.judul}</h2>
      <p className="redup">{tabel.satuan && `Satuan: ${tabel.satuan.toLowerCase()}. `}{asal === "langsung" ? "Diambil langsung dari API BPS." : "Dari salinan data BPS yang tersimpan."}</p>
      {atas && bawah && atas.v !== bawah.v && <p className="jawaban sedang">Pada {waktu.get(xAkhir)}, tertinggi {atas.n} ({f(atas.v)}) dan terendah {bawah.n} ({f(bawah.v)}).</p>}
      {rincian.length > 1 && <label className="pilih-rincian">Rincian <select value={r} onChange={(e) => setR(e.target.value)}>{rincian.map((x) => <option key={x} value={x}>{x || "Umum"}</option>)}</select></label>}
      <div className="pilihan banyak" role="group" aria-label="Pilih sampai lima baris untuk digambar">{nama.map((n) => <button key={n} aria-pressed={pilih.includes(n)} disabled={!pilih.includes(n) && terpilih.length >= 5} onClick={() => ganti(n)}>{n}</button>)}</div>
      {terpilih.length ? <Garis dariNol={false} seri={terpilih.map(({ n, i }) => ({ nama: n, warna: WARNA[i], titik: seri.get(n)! }))} format={f} formatSumbu={(n) => new Intl.NumberFormat("id-ID", { notation: "compact", maximumFractionDigits: 2 }).format(n)} labelX={(x) => waktu.get(x) ?? String(x)} ringkasan={tabel.judul} />
        : <p className="redup">Pilih paling sedikit satu baris di atas.</p>}
      <div className="aksi"><button className="tombol halus" onClick={unduh}><Download size={16} />Unduh CSV</button><a className="tombol halus" href={linkTabel(tabel.id)} target="_blank" rel="noreferrer"><ExternalLink size={16} />Buka di situs BPS</a></div>
    </section>
  );
}

export default function HalJelajah() {
  const [kata, setKata] = useState("");
  const [cari, setCari] = useState("");
  const [hasil, setHasil] = useState<{ asal: Asal; hasil: HasilCari[]; sebab: string | null } | null>(null);
  const [buka, setBuka] = useState<string | null>(null);
  const [isi, setIsi] = useState<{ id: string; asal?: Asal; tabel?: Tabel; sebab?: string } | null>(null);
  useEffect(() => { const t = setTimeout(() => setCari(kata.trim()), 350); return () => clearTimeout(t); }, [kata]);
  useEffect(() => {
    const c = new AbortController();
    setHasil(null);
    fetch(`/api/cari?q=${encodeURIComponent(cari)}`, { signal: c.signal }).then((r) => r.json()).then((j) => { setHasil(j); setBuka((b) => b ?? j.hasil[0]?.id ?? null); })
      .catch((e) => { if (e.name !== "AbortError") setHasil({ asal: "cadangan", hasil: [], sebab: "Pencarian gagal. Periksa sambungan internet lalu coba lagi." }); });
    return () => c.abort();
  }, [cari]);
  useEffect(() => {
    if (!buka) return;
    const c = new AbortController();
    setIsi(null);
    fetch(`/api/tabel?id=${buka}`, { signal: c.signal }).then((r) => r.json()).then((j) => setIsi({ id: buka, ...j }))
      .catch((e) => { if (e.name !== "AbortError") setIsi({ id: buka, sebab: "Tabel gagal dimuat" }); });
    return () => c.abort();
  }, [buka]);
  return (
    <>
      <Kepala judul="Cari data BPS apa saja">Ketik topik yang ingin kamu tahu. Tabelnya diambil dari BPS DIY, lalu digambar dan diringkas otomatis.</Kepala>
      <div className="jelajah">
        <section className="cari">
          <label className="kotak-cari"><Search size={18} aria-hidden /><input type="search" placeholder="Misalnya: penduduk" value={kata} onChange={(e) => setKata(e.target.value)} aria-label="Cari tabel BPS" /></label>
          <div className="pilihan">{IDE.map((x) => <button key={x} aria-pressed={kata === x} onClick={() => setKata(kata === x ? "" : x)}>{x}</button>)}</div>
          <div aria-live="polite">
            {!hasil ? <p className="redup">Mencari…</p> : <>
              <p className="redup">{hasil.hasil.length} tabel {cari.length < 3 ? "yang tersimpan" : hasil.asal === "langsung" ? "ditemukan di BPS" : "tersimpan yang cocok"}.{cari.length >= 3 && hasil.sebab && " Pencarian langsung ke BPS sedang tidak tersedia."}</p>
              <ul className="daftar-tabel">{hasil.hasil.map((h) => <li key={h.id}><button aria-pressed={buka === h.id} onClick={() => setBuka(h.id)}>{h.judul}</button></li>)}</ul></>}
          </div>
        </section>
        <div className="jelajah-hasil">
          {!buka ? <div className="kosong"><p>Pilih satu tabel dari daftar.</p></div>
            : !isi || isi.id !== buka ? <div className="kosong"><p>Mengambil tabel…</p></div>
            : isi.tabel ? <Hasil key={isi.tabel.id} tabel={isi.tabel} asal={isi.asal!} />
            : <div className="kosong"><p>Tabel ini belum bisa dibuka. {isi.sebab}.</p></div>}
        </div>
      </div>
    </>
  );
}
