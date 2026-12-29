"use client";
import { useEffect, useRef, useState } from "react";
import { cermin, PENDOPO } from "./Latar";

/** Pembuka ala wayang kulit: blencong menyala, bayangan gunungan mendekat ke kelir, lalu gunungan menjadi gapura masuk.
    Seluruh geraknya CSS, jadi tetap jalan dan selesai sendiri sebelum JavaScript siap. */

// Separuh garis luar logo (x dari sumbu tengah, y dari puncak), satuan = tinggi logo.
const SISI: [number, number][] = [[0, 0], [.018, .027], [.05, .078], [.101, .156], [.15, .234], [.201, .313], [.24, .371], [.272, .42], [.297, .459], [.322, .498], [.344, .537], [.357, .576], [.363, .606], [.367, .635], [.365, .664], [.357, .693], [.346, .723], [.326, .752], [.301, .781], [.285, .811], [.275, .85], [.273, .918], [.268, .969], [.25, .988], [.227, .998]];
const POROS = .6;
const PENUH: [number, number][] = [...SISI, ...SISI.slice(1).reverse().map(([x, y]): [number, number] => [-x, y])];
const LUBANG = `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${[...PENUH, PENUH[0]].map(([x, y]) => `calc(50% + var(--k) * ${x}) calc(var(--cy) + var(--k) * ${(y - POROS).toFixed(3)})`).join(", ")}, 0 0)`;
const GARIS = `M${PENUH.map(([x, y]) => `${(x * 512 + 188.5).toFixed(1)},${(y * 512).toFixed(1)}`).join("L")}Z`;

/** Dijalankan sebelum halaman digambar, supaya pembuka hanya muncul sekali per kunjungan tanpa kedip. */
export const PENJAGA = `try{if(sessionStorage.getItem("jogja-cukup-pembuka"))document.documentElement.dataset.pembuka="sudah";sessionStorage.setItem("jogja-cukup-pembuka","1")}catch(e){}`;

export const putarPembuka = () => dispatchEvent(new Event("putar-pembuka"));

export default function Pembuka() {
  const wadah = useRef<HTMLDivElement>(null);
  const [putaran, setPutaran] = useState(1);
  const [lekas, setLekas] = useState(false);

  useEffect(() => {
    const ulang = () => { delete document.documentElement.dataset.pembuka; setLekas(false); setPutaran((n) => Math.abs(n) + 1); };
    addEventListener("putar-pembuka", ulang);
    return () => removeEventListener("putar-pembuka", ulang);
  }, []);

  useEffect(() => {
    const el = wadah.current;
    if (!el) return;
    let batal = false;
    const selesai = () => { if (!batal) setPutaran((n) => -Math.abs(n)); };
    if (getComputedStyle(el).display === "none") { selesai(); return; }
    if (lekas) { const t = setTimeout(selesai, 260); return () => { batal = true; clearTimeout(t); }; }
    Promise.all(el.getAnimations().map((a) => a.finished)).then(selesai, () => {});
    const lewati = () => setLekas(true);
    const acara = ["keydown", "wheel", "touchmove"] as const;
    acara.forEach((a) => addEventListener(a, lewati, { passive: true }));
    return () => { batal = true; acara.forEach((a) => removeEventListener(a, lewati)); };
  }, [putaran, lekas]);

  if (putaran < 0) return null;
  return (
    <div key={putaran} ref={wadah} className={lekas ? "pembuka lekas" : "pembuka"} onClick={() => setLekas(true)}>
      <div className="kelir" style={{ clipPath: LUBANG }} aria-hidden>
        <div className="blencong" />
        <svg className="simpingan" viewBox="-600 0 1200 300" preserveAspectRatio="xMidYMax slice">
          <path opacity=".5" d="M-600,262C-420,232 -230,150 -96,42C-70,20 -48,8 -30,10C-14,12 -8,20 6,16C22,12 34,18 52,34C190,150 400,236 600,262V300H-600Z" />
          <path d={cermin(PENDOPO)} transform="translate(-205,170) scale(.68)" /><path d={cermin(PENDOPO)} transform="translate(205,170) scale(.68)" />
        </svg>
        <div className="plisir" />
        <p className="sapa"><span className="aksara" lang="jv-Java">ꦱꦸꦒꦼꦁꦫꦮꦸꦃ</span><span lang="jv">Sugeng rawuh</span></p>
      </div>
      <div className="gunungan" aria-hidden>
        <svg viewBox="0 0 377 512"><path d={GARIS} /></svg>
        <img src="/logo.webp" width={377} height={512} alt="" fetchPriority="high" />
      </div>
      <button className="lewati">Lewati</button>
    </div>
  );
}
