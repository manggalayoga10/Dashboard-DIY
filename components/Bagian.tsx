"use client";
import { Minus, Plus } from "lucide-react";
import peta from "@/data/peta.json";
import { WILAYAH, type Wilayah } from "@/lib/tabel";
import { useSitus } from "@/lib/konteks";
import type { ReactNode } from "react";

/** Sosok orang; titik nol ada di telapak kaki, tinggi 38. */
export const SOSOK = "M0,-38a8,8 0 1,1 -.01,0zM-10,0v-10q0,-10 10,-10t10,10v10z";

export function Kepala({ judul, children }: { judul: string; children: ReactNode }) {
  return <header className="kepala"><h1>{judul}</h1><p>{children}</p></header>;
}

const bentuk = peta as unknown as Record<Wilayah, [number, number][][]>;
const titik = Object.values(bentuk).flat(2);
const [xa, xb] = [Math.min(...titik.map((p) => p[0])), Math.max(...titik.map((p) => p[0]))];
const [ya, yb] = [Math.min(...titik.map((p) => p[1])), Math.max(...titik.map((p) => p[1]))];
const L = 320, kx = Math.cos((7.9 * Math.PI) / 180), skala = L / ((xb - xa) * kx), T = (yb - ya) * skala;
const kePiksel = ([x, y]: [number, number]) => [(x - xa) * kx * skala, (yb - y) * skala];
const jalur = Object.fromEntries(WILAYAH.map((w) => [w, bentuk[w].map((r) => "M" + r.map((p) => kePiksel(p).map((v) => v.toFixed(1)).join(",")).join("L") + "Z").join("")]));
const pusat = Object.fromEntries(WILAYAH.map((w) => {
  const r = bentuk[w].reduce((a, b) => (b.length > a.length ? b : a)).map(kePiksel);
  const xs = r.map((p) => p[0]), ys = r.map((p) => p[1]);
  return [w, [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]];
}));
const PENDEK: Record<Wilayah, string> = { "Kota Yogyakarta": "Kota", Sleman: "Sleman", Bantul: "Bantul", "Kulon Progo": "Kulon Progo", Gunungkidul: "Gunungkidul" };

export function PetaPilih() {
  const { wilayah, setWilayah } = useSitus();
  return (
    <svg className="peta" viewBox={`-3 -3 ${L + 6} ${T + 6}`} role="radiogroup" aria-label="Pilih wilayah">
      {WILAYAH.map((w) => (
        <path key={w} d={jalur[w]} role="radio" aria-checked={w === wilayah} aria-label={w} tabIndex={0}
          onClick={() => setWilayah(w)} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setWilayah(w))} />
      ))}
      {WILAYAH.map((w) => w === "Kota Yogyakarta"
        ? <text key={w} x={pusat[w][0] + 16} y={pusat[w][1] + 4} className="kota" aria-hidden onClick={() => setWilayah(w)}>{PENDEK[w]}</text>
        : <text key={w} x={pusat[w][0]} y={pusat[w][1] + 4} className={w === wilayah ? "pilih" : ""} textAnchor="middle">{PENDEK[w]}</text>)}
    </svg>
  );
}

export function PilihWilayah() {
  const { wilayah, setWilayah } = useSitus();
  return (
    <div className="tombol-grup" role="group" aria-label="Pilih wilayah">
      {WILAYAH.map((w) => <button key={w} aria-pressed={w === wilayah} onClick={() => setWilayah(w)}>{w}</button>)}
    </div>
  );
}

export function PilihOrang() {
  const { orang, setOrang } = useSitus();
  return (
    <div className="hitungan">
      <button aria-label="Kurangi satu orang" disabled={orang <= 1} onClick={() => setOrang(orang - 1)}><Minus size={18} /></button>
      <output aria-live="polite"><b>{orang}</b> orang</output>
      <button aria-label="Tambah satu orang" disabled={orang >= 10} onClick={() => setOrang(orang + 1)}><Plus size={18} /></button>
    </div>
  );
}

export function Geser({ label, nilai, tampil, min, max, langkah, onUbah }: { label: string; nilai: number; tampil: string; min: number; max: number; langkah: number; onUbah: (n: number) => void }) {
  return (
    <label className="geser"><span>{label}<b>{tampil}</b></span>
      <input type="range" min={min} max={max} step={langkah} value={nilai} aria-valuetext={tampil}
        style={{ "--isi": `${((nilai - min) / (max - min)) * 100}%` } as React.CSSProperties} onChange={(e) => onUbah(+e.target.value)} />
    </label>
  );
}
