"use client";
import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { nilaiPada } from "@/lib/hitung";
import { angka } from "@/lib/format";
import { useSitus } from "@/lib/konteks";
import { WILAYAH, type WilayahDIY } from "@/lib/tabel";
import { BUTUH, UPAH } from "@/lib/warna";
import { Geser, Kepala, SOSOK } from "./Bagian";
import { useLebar } from "./Garis";

const TOPIK = {
  p0: { label: "Hidup dalam kemiskinan", siapa: "100 warga", kalimat: (n: number, w: string) => `${n} dari 100 warga ${w} hidup miskin`, warna: BUTUH },
  tpt: { label: "Mencari kerja tapi belum dapat", siapa: "100 orang yang bekerja atau mencari kerja", kalimat: (n: number, w: string) => `${n} dari 100 orang di ${w} yang siap bekerja belum dapat kerja`, warna: UPAH },
} as const;

function Orang({ jumlah, warna, besar }: { jumlah: number; warna: string; besar?: boolean }) {
  const [ref, w] = useLebar<HTMLDivElement>();
  const kolom = !besar ? 10 : w < 600 ? 20 : 25;
  return (
    <div ref={ref}><svg viewBox={`0 0 ${kolom * 24} ${(100 / kolom) * 44}`} className={besar ? "kerumunan besar-k" : "kerumunan"} aria-hidden>
      {Array.from({ length: 100 }, (_, i) => {
        // diisi dari baris paling bawah
        const x = (i % kolom) * 24 + 12, y = (100 / kolom - Math.floor(i / kolom)) * 44 - 3;
        return <g key={i} transform={`translate(${x},${y})`} fill={i < jumlah ? warna : "var(--latar-orang)"} style={{ transition: "fill .45s", transitionDelay: `${(i % kolom) * 12}ms` }}><path d={SOSOK} /></g>;
      })}
    </svg></div>
  );
}

export default function HalWarga() {
  const { data } = useSitus();
  const [topik, setTopik] = useState<keyof typeof TOPIK>("p0");
  const seri = data.seri[topik];
  const tahun = seri.DIY!.map((p) => p[0]);
  const [idx, setIdx] = useState(tahun.length - 1);
  const [jalan, setJalan] = useState(false);
  const i = Math.min(idx, tahun.length - 1), th = tahun[i];
  useEffect(() => {
    if (!jalan) return;
    const t = setTimeout(() => { if (i >= tahun.length - 1) setJalan(false); else setIdx(i + 1); }, 1000);
    return () => clearTimeout(t);
  }, [jalan, i, tahun.length]);
  const t = TOPIK[topik];
  const n = (w: WilayahDIY, y = th) => nilaiPada(seri[w], y) ?? NaN;
  const urut = [...WILAYAH].sort((a, b) => n(b) - n(a));
  const beda = n("DIY") - n("DIY", tahun[0]);
  const puncak = seri.DIY!.reduce((a, b) => (b[1] > a[1] ? b : a));

  return (
    <>
      <Kepala judul="Kalau Jogja hanya berisi 100 orang">Persentase sering sulit dibayangkan. Di sini setiap gambar orang mewakili satu dari {t.siapa}.</Kepala>
      <div className="saring">
        <div className="tombol-grup" role="group" aria-label="Pilih topik">{(Object.keys(TOPIK) as (keyof typeof TOPIK)[]).map((k) => <button key={k} aria-pressed={k === topik} onClick={() => setTopik(k)}>{TOPIK[k].label}</button>)}</div>
        <div className="putar">
          <button className="tombol" onClick={() => { if (!jalan && i === tahun.length - 1) setIdx(0); setJalan(!jalan); }}>{jalan ? <Pause size={16} /> : <Play size={16} />}{jalan ? "Jeda" : "Putar"}</button>
          <Geser label="Tahun" nilai={i} tampil={String(th)} min={0} max={tahun.length - 1} langkah={1} onUbah={(v) => { setJalan(false); setIdx(v); }} />
        </div>
      </div>
      <div className="warga">
        <section className="label-jawaban warga-utama">
          <div className="warga-teks"><p className="tahun-besar">{th}</p><div>
            <p className="jawaban">{t.kalimat(Math.round(n("DIY")), "DIY")}.</p>
            <p>Angka persisnya {angka(n("DIY"), 2)}%.{i > 0 && ` ${beda < 0 ? "Turun" : "Naik"} ${angka(Math.abs(beda), 2)} poin sejak ${tahun[0]}.`} Tertinggi pada {puncak[0]}: {angka(puncak[1], 2)}%.</p></div></div>
          <Orang jumlah={Math.round(n("DIY"))} warna={t.warna} besar />
        </section>
        <section className="warga-lima" aria-label="Per wilayah">
          {urut.map((w) => <figure key={w}><Orang jumlah={Math.round(n(w))} warna={t.warna} /><figcaption><b>{w}</b><span>{Math.round(n(w))} dari 100 ({angka(n(w), 2)}%)</span></figcaption></figure>)}
        </section>
      </div>
      <p className="catatan">{topik === "p0"
        ? "Miskin menurut BPS berarti pengeluaran per orang di bawah garis kemiskinan wilayahnya."
        : "Pengangguran dihitung dari orang yang bekerja atau mencari kerja, bukan dari seluruh warga. Bekerja satu jam seminggu sudah dihitung bekerja, jadi angka rendah belum tentu berarti pekerjaannya layak."} Jumlah orang dibulatkan.</p>
    </>
  );
}
