"use client";
import { useEffect, useId, useRef, useState } from "react";

export type SeriGaris = {
  nama: string; warna: string; titik: [number, number][];
  ramalan?: { x: number; n: number; bawah: number; atas: number }[];
};
type Props = {
  seri: SeriGaris[]; format: (n: number) => string; formatSumbu?: (n: number) => string;
  labelX?: (x: number) => string; tinggi?: number; dariNol?: boolean; batas?: { x: number; label: string }; ringkasan: string;
};

export function useLebar<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(720);
  useEffect(() => {
    if (!ref.current) return;
    const o = new ResizeObserver(([e]) => setW(Math.max(280, e.contentRect.width)));
    o.observe(ref.current);
    return () => o.disconnect();
  }, []);
  return [ref, w] as const;
}

export function sumbuRapi(min: number, max: number, n = 4) {
  if (min === max) { min -= 1; max += 1; }
  const kasar = (max - min) / n;
  const p = 10 ** Math.floor(Math.log10(kasar));
  const langkah = [1, 2, 2.5, 5, 10].map((k) => k * p).find((k) => k >= kasar)!;
  const a = Math.floor(min / langkah + 1e-9) * langkah;
  const out: number[] = [];
  for (let v = a; v < max + langkah - 1e-9; v += langkah) out.push(+v.toPrecision(12));
  return out;
}

export default function Garis({ seri, format, formatSumbu = format, labelX = String, tinggi = 320, dariNol = true, batas, ringkasan }: Props) {
  const [ref, w] = useLebar<HTMLDivElement>();
  const [aktif, setAktif] = useState<number | null>(null);
  const [tabel, setTabel] = useState(false);
  const idTabel = useId();
  const semuaX = [...new Set(seri.flatMap((s) => [...s.titik.map((p) => p[0]), ...(s.ramalan ?? []).map((p) => p.x)]))].sort((a, b) => a - b);
  const semuaY = seri.flatMap((s) => [...s.titik.map((p) => p[1]), ...(s.ramalan ?? []).flatMap((p) => [p.bawah, p.atas])]);
  if (!semuaX.length) return <p className="redup">Belum ada angka untuk digambar.</p>;
  const ticks = sumbuRapi(dariNol ? Math.min(0, ...semuaY) : Math.min(...semuaY), Math.max(...semuaY));
  const [y0, y1] = [ticks[0], ticks[ticks.length - 1]];
  // nama di ujung garis hanya bila muat dan tidak bertabrakan; legenda selalu ada
  const ujung = seri.map((s) => { const r = s.ramalan?.at(-1); const t = s.titik.at(-1); return r ? { s, x: r.x, n: r.n } : t ? { s, x: t[0], n: t[1] } : null; }).filter((u) => u !== null);
  const skalaY = (n: number) => ((n - y0) / (y1 - y0)) * (tinggi - 48);
  const muat = seri.length > 1 && w > 640 && ujung.every((u, i) => u.s.nama.length <= 30 && u.x === semuaX.at(-1) && ujung.every((v, k) => k === i || Math.abs(skalaY(u.n) - skalaY(v.n)) > 40));
  const m = { a: 20, k: 60, b: 28, ka: muat ? 172 : 18 };
  const awalRamal = seri.some((s) => s.ramalan) ? Math.min(...seri.filter((s) => s.ramalan).map((s) => s.titik.at(-1)![0])) : null;
  const X = (x: number) => m.k + (semuaX.length === 1 ? 0.5 : (x - semuaX[0]) / (semuaX[semuaX.length - 1] - semuaX[0])) * (w - m.k - m.ka);
  const Y = (y: number) => tinggi - m.b - ((y - y0) / (y1 - y0)) * (tinggi - m.a - m.b);
  const jalur = (p: [number, number][]) => p.map(([x, y], i) => `${i ? "L" : "M"}${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join("");
  const lompat = Math.ceil(semuaX.length / Math.max(2, Math.floor((w - 80) / 58)));
  const baca = (s: SeriGaris, x: number) => {
    const t = s.titik.find((p) => p[0] === x);
    if (t) return { n: t[1], ramalan: false as const };
    const r = s.ramalan?.find((p) => p.x === x);
    return r ? { n: r.n, ramalan: true as const, bawah: r.bawah, atas: r.atas } : null;
  };
  const pilih = (cx: number, kotak: DOMRect) => {
    const px = ((cx - kotak.left) / kotak.width) * w;
    setAktif(semuaX.reduce((a, b) => (Math.abs(X(b) - px) < Math.abs(X(a) - px) ? b : a)));
  };
  return (
    <figure className="grafik">
      <div className="grafik-atas">
        {seri.length > 1 && (
          <ul className="legenda">{seri.map((s) => <li key={s.nama}><i style={{ background: s.warna }} />{s.nama}</li>)}</ul>
        )}
        <button className="tautan kecil" aria-expanded={tabel} aria-controls={idTabel} onClick={() => setTabel(!tabel)}>{tabel ? "Lihat grafik" : "Lihat tabel"}</button>
      </div>
      {tabel ? (
        <div className="tabel-gulir" id={idTabel}>
          <table><thead><tr><th>Waktu</th>{seri.map((s) => <th key={s.nama} className="kanan">{s.nama}</th>)}</tr></thead>
            <tbody>{semuaX.map((x) => <tr key={x}><td>{labelX(x)}</td>{seri.map((s) => { const b = baca(s, x); return <td key={s.nama} className="kanan">{b ? format(b.n) + (b.ramalan ? " (perkiraan)" : "") : "–"}</td>; })}</tr>)}</tbody></table>
        </div>
      ) : (
        <div className="grafik-badan" ref={ref}>
          <svg width={w} height={tinggi} viewBox={`0 0 ${w} ${tinggi}`} role="img" aria-label={ringkasan} tabIndex={0}
            onPointerMove={(e) => pilih(e.clientX, e.currentTarget.getBoundingClientRect())}
            onPointerDown={(e) => pilih(e.clientX, e.currentTarget.getBoundingClientRect())}
            onPointerLeave={() => setAktif(null)} onBlur={() => setAktif(null)}
            onKeyDown={(e) => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
              e.preventDefault(); e.stopPropagation();
              const i = aktif === null ? semuaX.length - 1 : semuaX.indexOf(aktif) + (e.key === "ArrowRight" ? 1 : -1);
              setAktif(semuaX[Math.max(0, Math.min(semuaX.length - 1, i))]);
            }}>
            {awalRamal !== null && <g><rect x={X(awalRamal)} y={m.a - 16} width={w - m.ka - X(awalRamal)} height={tinggi - m.b - m.a + 16} className="wilayah-ramal" /><text x={X(awalRamal) + 10} y={m.a + 17} className="sumbu">Perkiraan</text></g>}
            {ticks.map((t) => <g key={t}><line x1={m.k} x2={w - m.ka} y1={Y(t)} y2={Y(t)} className="kisi" /><text x={m.k - 8} y={Y(t) + 4} textAnchor="end" className="sumbu">{formatSumbu(t)}</text></g>)}
            {semuaX.map((x, i) => (semuaX.length - 1 - i) % lompat === 0 && <text key={x} x={X(x)} y={tinggi - 8} textAnchor={i === semuaX.length - 1 && labelX(x).length > 6 ? "end" : "middle"} className="sumbu">{labelX(x)}</text>)}
            {batas && <g><line x1={X(batas.x)} x2={X(batas.x)} y1={m.a} y2={tinggi - m.b} className="batas" /><text x={X(batas.x) + 6} y={m.a + 8} className="sumbu">{batas.label}</text></g>}
            {seri.map((s) => {
              const r = s.ramalan;
              return (
                <g key={s.nama}>
                  {r && <path d={jalur(r.map((p) => [p.x, p.atas])) + jalur([...r].reverse().map((p) => [p.x, p.bawah])).replace("M", "L") + "Z"} fill={s.warna} opacity={0.13} />}
                  <path d={jalur(s.titik)} fill="none" stroke={s.warna} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
                  {r && <path d={jalur(r.map((p) => [p.x, p.n]))} fill="none" stroke={s.warna} strokeWidth={2.5} strokeDasharray="1 6" strokeLinecap="round" />}
                  {s.titik.length > 0 && <circle cx={X(s.titik.at(-1)![0])} cy={Y(s.titik.at(-1)![1])} r={4.5} fill={s.warna} className="cincin" />}
                </g>
              );
            })}
            {muat && ujung.map((u) => <text key={u.s.nama} x={X(u.x) + 12} y={Y(u.n) - 2} className="ujung"><tspan className="ujung-n">{format(u.n)}</tspan><tspan x={X(u.x) + 12} dy={16}>{u.s.nama.length > 24 ? u.s.nama.split(" ").slice(0, 2).join(" ") : u.s.nama}</tspan></text>)}
            {aktif !== null && <g pointerEvents="none"><line x1={X(aktif)} x2={X(aktif)} y1={m.a} y2={tinggi - m.b} className="silang" />
              {seri.map((s) => { const b = baca(s, aktif); return b && <circle key={s.nama} cx={X(aktif)} cy={Y(b.n)} r={5} fill={s.warna} className="cincin" />; })}</g>}
          </svg>
          {aktif !== null && (
            <div className="balon" style={X(aktif) > w / 2 ? { right: w - X(aktif) + 12 } : { left: X(aktif) + 12 }}>
              <strong>{labelX(aktif)}</strong>
              {seri.map((s) => { const b = baca(s, aktif); return b && (
                <div key={s.nama}><i style={{ background: s.warna }} /><span>{s.nama}</span><b>{format(b.n)}</b>
                  {b.ramalan && b.atas !== b.bawah && <small>perkiraan, bisa {format(b.bawah)} sampai {format(b.atas)}</small>}</div>); })}
            </div>
          )}
        </div>
      )}
    </figure>
  );
}
