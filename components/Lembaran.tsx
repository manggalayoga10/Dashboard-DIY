"use client";
import { motion } from "framer-motion";
import { rp, rpRingkas } from "@/lib/format";
import { PECAHAN } from "@/lib/warna";
import { SOSOK } from "./Bagian";
import { useLebar } from "./Garis";

const PEGAS = { type: "spring", stiffness: 170, damping: 24 } as const;

/** Penghasilan sebulan dibagi rata: satu tumpukan uang per orang, tingginya sebanding dengan rupiahnya. */
export default function Lembaran({ per, gk, orang }: { per: number; gk: number; orang: number }) {
  const [ref, w] = useLebar<HTMLDivElement>();
  const H = w < 520 ? 318 : 376, dasar = H - 50, atas = 34, ka = w < 520 ? 112 : 128;
  const aman = gk * 1.5, puncak = Math.max(per, aman) * 1.04;
  const s = (dasar - atas) / puncak;
  // makin besar uangnya, makin besar nilai satu lembar gambar, supaya tetap bisa dihitung
  const lembar = per <= 2_600_000 ? 100_000 : per <= 26_000_000 ? 1_000_000 : 10_000_000;
  const isi: { n: number; warna: string }[] = [];
  let sisa = per;
  while (sisa >= lembar) { isi.push({ n: lembar, warna: PECAHAN[0][1] }); sisa -= lembar; }
  if (lembar > 100_000) { if (sisa * s > 1) isi.push({ n: sisa, warna: PECAHAN[0][1] }); }
  else for (const [n, warna] of PECAHAN.slice(1)) while (sisa >= n) { isi.push({ n, warna }); sisa -= n; }
  const slot = (w - ka) / orang, lebar = Math.min(92, slot * 0.8);
  // lembar yang belum ada sampai garis kemiskinan; di tumpukan sempit cukup satu kotak
  const kosong: number[] = [];
  for (let k = per, n = lebar < 40 ? gk : lembar; k < gk - 1; k += n) kosong.push(Math.min(n, gk - k));
  const tumpuk = (l: number[]) => { let t = 0; return l.map((n) => { const b = t; t += n; return b; }); };
  const alas = tumpuk(isi.map((x) => x.n)), alasKosong = tumpuk(kosong);
  const Batas = ({ n, nama, bawah }: { n: number; nama: string; bawah?: boolean }) => (
    <motion.g initial={false} animate={{ y: dasar - n * s }} transition={PEGAS}>
      <line x1={0} x2={w} className="garis-batas" />
      <text x={w} y={bawah ? 17 : -22} textAnchor="end" className="nama-batas">{nama}</text>
      <text x={w} y={bawah ? 33 : -7} textAnchor="end" className="nilai-batas">{w < 520 ? rpRingkas(n) : rp(n)}</text>
    </motion.g>
  );
  return (
    <figure className="lembaran">
      <div ref={ref} className="grafik-badan">
        <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} role="img"
          aria-label={`Uang dibagi untuk ${orang} orang: ${rp(per)} per orang. Garis kemiskinan ${rp(gk)}, batas aman ${rp(aman)}.`}>
          <defs>
            <linearGradient id="kilau" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff" stopOpacity=".5" /><stop offset=".5" stopColor="#fff" stopOpacity=".04" /><stop offset="1" stopColor="#fff" stopOpacity=".12" /></linearGradient>
          </defs>
          {Array.from({ length: orang }, (_, o) => (
            <g key={o} transform={`translate(${slot * o + (slot - lebar) / 2},0)`}>
              {isi.map((x, i) => {
                const t = x.n * s, tinggi = Math.max(0.8, t - (t > 5 ? 2 : t > 2 ? 0.8 : 0)), y = dasar - alas[i] * s - t;
                return <g key={i}><rect width={lebar} height={tinggi} y={y} rx={Math.min(6, tinggi / 2)} fill={x.warna} fillOpacity={0.95} />
                  {tinggi > 5 && <rect x={0.6} width={lebar - 1.2} height={tinggi - 1.2} y={y + 0.6} rx={Math.min(5.4, tinggi / 2)} fill="url(#kilau)" stroke="#fff" strokeOpacity={0.6} strokeWidth={1.1} />}</g>;
              })}
              {kosong.map((n, i) => { const t = n * s; return t > 3 && <rect key={i} x={0.75} width={lebar - 1.5} height={t - 2.5} y={dasar - (per + alasKosong[i]) * s - t + 0.75} rx={Math.min(6, t / 2 - 1)} className="lembar-kosong" />; })}
              <path d={SOSOK} transform={`translate(${lebar / 2},${H - 4})`} className="sosok" />
            </g>
          ))}
          <Batas n={aman} nama="Batas aman" /><Batas n={gk} nama="Garis kemiskinan" bawah />
        </svg>
      </div>
      <figcaption>Tiap tumpukan adalah jatah satu orang. Satu keping merah muda {rpRingkas(lembar)}.{kosong.length > 0 && " Kotak kosong adalah uang yang masih kurang."}</figcaption>
    </figure>
  );
}
