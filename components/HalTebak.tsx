"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Eye, RotateCcw } from "lucide-react";
import { angka, rp } from "@/lib/format";
import { useSitus, type DataSitus } from "@/lib/konteks";
import type { Titik } from "@/lib/tabel";
import { SERI } from "@/lib/warna";
import { Kepala } from "./Bagian";
import { useLebar } from "./Garis";

type Soal = { tanya: string; titik: Titik[]; max: number; format: (n: number) => string; sumbu: (n: number) => string; langkah: number };
const LIHAT = 3;
const DATA = SERI[0], TEBAK = SERI[2];

function soalDari(d: DataSitus): Soal[] {
  const pct = (n: number) => `${angka(n, 1)}%`, pct0 = (n: number) => `${angka(n, n % 1 ? 1 : 0)}%`, jt = (n: number) => `${angka(n / 1e6, 1)} jt`, rb = (n: number) => `${angka(n / 1000)} rb`;
  const { p0, umk, tpt, gk } = d.seri;
  return [
    { tanya: "Berapa persen warga DIY yang hidup miskin?", titik: p0.DIY!, max: 20, format: pct, sumbu: pct0, langkah: 0.2 },
    { tanya: "Berapa garis kemiskinan per orang di Kota Yogyakarta?", titik: gk["Kota Yogyakarta"]!, max: 1_200_000, format: rp, sumbu: rb, langkah: 10_000 },
    { tanya: "Berapa persen pengangguran di Kota Yogyakarta?", titik: tpt["Kota Yogyakarta"]!, max: 15, format: pct, sumbu: pct0, langkah: 0.2 },
    { tanya: "Berapa upah minimum di Gunungkidul?", titik: umk.Gunungkidul!, max: 4_000_000, format: rp, sumbu: jt, langkah: 50_000 },
  ];
}

function Papan({ soal, onSelesai }: { soal: Soal; onSelesai: (skor: number) => void }) {
  const [ref, w] = useLebar<HTMLDivElement>();
  const { titik } = soal;
  const [tebak, setTebak] = useState<(number | null)[]>(() => titik.map((p, i) => (i < LIHAT ? p[1] : null)));
  const [buka, setBuka] = useState(false);
  const H = 360, m = { a: 18, k: 62, b: 30, ka: 24 };
  const X = (i: number) => m.k + (i / (titik.length - 1)) * (w - m.k - m.ka);
  const Y = (n: number) => H - m.b - (n / soal.max) * (H - m.a - m.b);
  const penuh = tebak.every((t) => t !== null);
  const terakhir = tebak.findLastIndex((t) => t !== null);
  const isi = (px: number, py: number) => {
    if (buka) return;
    const i = Math.round(((px - m.k) / (w - m.k - m.ka)) * (titik.length - 1));
    if (i < LIHAT || i >= titik.length) return;
    const n = Math.min(soal.max, Math.max(0, ((H - m.b - py) / (H - m.a - m.b)) * soal.max));
    setTebak((l) => {
      const b = [...l]; b[i] = n;
      // titik yang terlewat karena geseran cepat diisi lurus
      const kiri = b.slice(0, i).findLastIndex((t) => t !== null);
      for (let k = kiri + 1; k < i; k++) b[k] = b[kiri]! + ((n - b[kiri]!) * (k - kiri)) / (i - kiri);
      return b;
    });
  };
  const jalur = (l: (number | null)[]) => l.map((n, i) => (n === null ? "" : `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(n).toFixed(1)}`)).join("");
  const nyata = titik.map((p) => p[1]);
  const meleset = penuh ? titik.slice(LIHAT).reduce((a, p, i) => a + Math.abs(tebak[i + LIHAT]! / p[1] - 1), 0) / (titik.length - LIHAT) : 1;
  const skor = Math.max(0, Math.round(100 - meleset * 200));
  const ujung = titik[titik.length - 1];
  const arah = penuh ? (tebak[tebak.length - 1]! > ujung[1] ? "lebih tinggi" : "lebih rendah") : "";
  return (
    <>
      <div className="grafik-badan papan" ref={ref}>
        <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} tabIndex={0} role="application"
          aria-label={`${soal.tanya} Gambar tebakan dengan menggeser, atau pakai panah kiri kanan untuk pindah tahun dan atas bawah untuk mengubah nilai.`}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); const k = e.currentTarget.getBoundingClientRect(); isi(e.clientX - k.left, e.clientY - k.top); }}
          onPointerMove={(e) => { if (!e.buttons) return; const k = e.currentTarget.getBoundingClientRect(); isi(e.clientX - k.left, e.clientY - k.top); }}
          onKeyDown={(e) => {
            if (!e.key.startsWith("Arrow") || buka) return;
            e.preventDefault(); e.stopPropagation();
            const i = terakhir;
            if (e.key === "ArrowRight" && i < titik.length - 1) setTebak((l) => l.map((t, k) => (k === i + 1 ? l[i] : t)));
            else if (e.key === "ArrowLeft" && i >= LIHAT) setTebak((l) => l.map((t, k) => (k === i ? null : t)));
            else if (i >= LIHAT && (e.key === "ArrowUp" || e.key === "ArrowDown")) setTebak((l) => l.map((t, k) => (k === i ? Math.min(soal.max, Math.max(0, t! + (e.key === "ArrowUp" ? soal.langkah : -soal.langkah))) : t)));
          }}>
          {!buka && <rect x={X(LIHAT - 1)} y={m.a} width={X(titik.length - 1) - X(LIHAT - 1) + 10} height={H - m.a - m.b} className="arena" rx={8} />}
          {[0, 0.25, 0.5, 0.75, 1].map((k) => <g key={k}><line x1={m.k} x2={w - m.ka} y1={Y(k * soal.max)} y2={Y(k * soal.max)} className="kisi" /><text x={m.k - 8} y={Y(k * soal.max) + 4} textAnchor="end" className="sumbu">{soal.sumbu(k * soal.max)}</text></g>)}
          {titik.map((p, i) => (w > 480 || (titik.length - 1 - i) % 2 === 0) && <text key={p[0]} x={X(i)} y={H - 8} textAnchor="middle" className="sumbu">{p[0]}</text>)}
          {!buka && terakhir < LIHAT && <text x={(X(LIHAT - 1) + X(titik.length - 1)) / 2} y={H / 2} textAnchor="middle" className="ajakan">Gambar lanjutannya di sini</text>}
          <path d={jalur(tebak)} fill="none" stroke={TEBAK} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={buka ? "2 7" : undefined} />
          <path d={jalur(nyata.map((n, i) => (i < LIHAT ? n : null)))} fill="none" stroke={DATA} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          {buka && <motion.path d={jalur(nyata)} fill="none" stroke={DATA} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: LIHAT / titik.length }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: "easeInOut" }} />}
          <circle cx={X(LIHAT - 1)} cy={Y(nyata[LIHAT - 1])} r={6} fill={DATA} className="cincin" />
          {terakhir >= LIHAT && !buka && <circle cx={X(terakhir)} cy={Y(tebak[terakhir]!)} r={7} fill={TEBAK} className="cincin" />}
          {terakhir >= LIHAT && !buka && <text x={X(terakhir) + (terakhir > titik.length - 3 ? -12 : 12)} y={Y(tebak[terakhir]!) - 12} textAnchor={terakhir > titik.length - 3 ? "end" : "start"} className="nilai-tebak">{soal.format(tebak[terakhir]!)}</text>}
        </svg>
      </div>
      <ul className="legenda"><li><i style={{ background: DATA }} />Data BPS</li><li><i style={{ background: TEBAK }} />Tebakanmu</li></ul>
      <div className="tebak-bawah" aria-live="polite">
        {buka ? (
          <div className="label-jawaban"><p className="jawaban">Skormu {skor} dari 100.</p>
            <p>Angka {ujung[0]} yang sebenarnya {soal.format(ujung[1])}. Tebakanmu {soal.format(tebak[tebak.length - 1]!)}, {arah} dari kenyataan. Rata-rata melesetmu {angka(meleset * 100)}%.</p></div>
        ) : <p className="redup">Data sampai {titik[LIHAT - 1][0]} sudah terlihat. {penuh ? "Tebakan lengkap, silakan buka jawabannya." : `Tarik garis sampai ${ujung[0]}.`}</p>}
        <div className="aksi">
          {!buka && <button className="tombol halus" disabled={terakhir < LIHAT} onClick={() => setTebak(titik.map((p, i) => (i < LIHAT ? p[1] : null)))}><RotateCcw size={16} />Ulangi</button>}
          {!buka && <button className="tombol" disabled={!penuh} onClick={() => { setBuka(true); onSelesai(skor); }}><Eye size={16} />Lihat jawaban</button>}
        </div>
      </div>
    </>
  );
}

export default function HalTebak() {
  const { data } = useSitus();
  // Soal dibekukan saat halaman dibuka supaya tebakan tidak berubah ketika data langsung tiba.
  const [soal] = useState(() => soalDari(data));
  const [no, setNo] = useState(0);
  const [skor, setSkor] = useState<number[]>([]);
  const total = skor.reduce((a, b) => a + b, 0);
  const [ronde, setRonde] = useState(0);
  return (
    <>
      <Kepala judul="Tebak dulu, baru lihat datanya">Gambar perkiraanmu di grafik. Cara ini membuat angka lebih mudah diingat, dan sering kali kenyataannya mengejutkan.</Kepala>
      <section className="blok rapat">
        <div className="soal-atas"><h2>{soal[no].tanya}</h2><span className="redup">Soal {no + 1} dari {soal.length}</span></div>
        <Papan key={`${no}-${ronde}`} soal={soal[no]} onSelesai={(s) => setSkor((l) => { const b = [...l]; b[no] = s; return b; })} />
        {skor[no] !== undefined && (
          <div className="lanjut">
            <span>{skor.length > 1 && <>Skor sementara <b>{Math.round(total / skor.length)}</b></>}</span>
            {no < soal.length - 1
              ? <button className="tombol" onClick={() => setNo(no + 1)}>Soal berikutnya<ArrowRight size={16} /></button>
              : <button className="tombol" onClick={() => { setNo(0); setSkor([]); setRonde(ronde + 1); }}><RotateCcw size={16} />Main lagi</button>}
          </div>
        )}
      </section>
    </>
  );
}
