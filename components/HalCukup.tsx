"use client";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Check, Share2 } from "lucide-react";
import { akhir, balapan, KELAS } from "@/lib/hitung";
import { angka, daftar, kali, persen, rp, rpRingkas } from "@/lib/format";
import { gajiDi, posisi, useSitus, type SumberGaji } from "@/lib/konteks";
import { WILAYAH } from "@/lib/tabel";
import { Kepala, PetaPilih, PilihOrang } from "./Bagian";

/* Skala geser logaritmik: 500 ribu sampai 50 juta */
const MIN = Math.log(500_000), MAX = Math.log(50_000_000);
const keGeser = (g: number) => ((Math.log(Math.min(Math.max(g, 500_000), 50_000_000)) - MIN) / (MAX - MIN)) * 1000;
const dariGeser = (v: number) => { const g = Math.exp(MIN + (v / 1000) * (MAX - MIN)); const b = g < 5e6 ? 50_000 : 250_000; return Math.round(g / b) * b; };

function Tangga({ rasio, gk }: { rasio: number; gk: number }) {
  const W = 640, H = 250, lw = W / 5, dasar = 206, naik = 30;
  const i = Math.max(0, KELAS.findIndex((k) => rasio < k.sampai));
  const a = Math.max(KELAS[i].dari, 0.35), b = Math.min(KELAS[i].sampai, 60);
  const dalam = Math.min(0.88, Math.max(0.12, Math.log(Math.max(rasio, 0.35) / a) / Math.log(b / a)));
  const x = (i + dalam) * lw, y = dasar - (i + 1) * naik;
  return (
    <svg className="tangga" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Posisi: anak tangga ${KELAS[i].nama}, ${kali(rasio)} garis kemiskinan`}>
      {KELAS.map((k, n) => {
        const t = (n + 1) * naik;
        return (
          <g key={k.nama} className={n === i ? "anak kini" : "anak"}>
            <path d={`M${n * lw + 1},${dasar}V${dasar - t + 4}q0,-4 4,-4H${(n + 1) * lw - 5}q4,0 4,4V${dasar}Z`} fill={n === i ? k.warna : "var(--anak)"} />
            <text x={n * lw + lw / 2} y={dasar + 18} textAnchor="middle" className="nama">{k.nama}</text>
            <text x={n * lw + lw / 2} y={dasar + 35} textAnchor="middle" className="harga">
              {n === 0 ? `di bawah ${rpRingkas(gk)}` : `mulai ${rpRingkas(gk * k.dari)}`}</text>
          </g>
        );
      })}
      <motion.g initial={false} animate={{ x, y }} transition={{ type: "spring", stiffness: 120, damping: 16 }}>
        <circle cy={-35} r={8} className="orang" /><path d="M-10,0v-13q0,-10 10,-10t10,10v13z" className="orang" />
      </motion.g>
    </svg>
  );
}

const PILIHAN: { s: SumberGaji; label: (t: number) => string }[] = [
  { s: "umk", label: (t) => `Satu upah minimum ${t}` },
  { s: "umk2", label: (t) => `Dua upah minimum ${t}` },
  { s: "upah", label: (t) => `Rata-rata gaji buruh ${t}` },
];

export default function HalCukup() {
  const s = useSitus();
  const { data, wilayah, setWilayah, orang, sumberGaji, setSumberGaji, setGajiSendiri } = s;
  const [disalin, setDisalin] = useState(false);
  const p = posisi(s, wilayah);
  const aman = p.gk * 1.5 * orang;
  const kurang = aman - p.gaji;
  const semua = WILAYAH.map((w) => ({ w, ...posisi(s, w) }));
  const maks = Math.max(2, ...semua.map((x) => x.rasio)) * 1.04;
  const temuan = useMemo(() => {
    const { gk, umk, p0 } = data.seri;
    const th = akhir(umk["Kota Yogyakarta"])[0];
    const jatuh = WILAYAH.filter((w) => akhir(umk[w])[1] / 4 < akhir(gk[w])[1]);
    const rentan = WILAYAH.filter((w) => { const r = akhir(umk[w])[1] / 4 / akhir(gk[w])[1]; return r >= 1 && r < 1.5; });
    const lomba = WILAYAH.map((w) => ({ w, ...balapan(umk[w]!, gk[w]!) }));
    const kalah = lomba.filter((l) => l.b > l.a);
    const d = p0.DIY!, [t1, n1] = d[d.length - 1], n0 = d[d.length - 2][1];
    return [
      { judul: jatuh.length ? `Satu upah minimum untuk empat orang: di ${daftar(jatuh)} belum cukup` : "Satu upah minimum untuk empat orang sudah di atas garis kemiskinan di semua wilayah",
        isi: `Upah minimum ${th} dibagi empat orang ${jatuh.length ? `masih di bawah garis kemiskinan di ${daftar(jatuh)}` : "melewati garis kemiskinan"}.${rentan.length ? ` Di ${daftar(rentan)} lolos, tapi masih rentan.` : ""}`,
        lalu: "Saat menilai tawaran kerja, bagi gajinya dengan jumlah orang di rumah, jangan hanya melihat besarnya." },
      { judul: kalah.length ? `Di ${daftar(kalah.map((k) => k.w))}, kebutuhan dasar naik lebih cepat dari upah` : "Upah minimum naik lebih cepat dari kebutuhan dasar di semua wilayah",
        isi: (() => { const k = kalah[0] ?? lomba[0]; return `Sejak ${k.dari} sampai ${k.ke}, garis kemiskinan ${k.w} naik ${persen(k.b)}, sedangkan upah minimumnya naik ${persen(k.a)}.`; })(),
        lalu: "Kenaikan upah perlu dibandingkan dengan kenaikan garis kemiskinan setempat, bukan rata-rata provinsi." },
      { judul: `Kemiskinan DIY ${n1 < n0 ? "turun" : n1 > n0 ? "naik" : "tetap"} menjadi ${angka(n1, 2)}% pada ${t1}`,
        isi: `Setahun sebelumnya ${angka(n0, 2)}%. Terendah di ${[...WILAYAH].sort((a, b) => akhir(p0[a])[1] - akhir(p0[b])[1])[0]}, tertinggi di ${[...WILAYAH].sort((a, b) => akhir(p0[b])[1] - akhir(p0[a])[1])[0]}.`,
        lalu: "Angka provinsi menutupi perbedaan antarwilayah, jadi bantuan sebaiknya ditentukan per wilayah." },
    ];
  }, [data]);

  const bagikan = async () => { try { await navigator.clipboard.writeText(location.href); setDisalin(true); setTimeout(() => setDisalin(false), 1800); } catch { /* papan klip ditolak browser */ } };

  return (
    <>
      <Kepala judul="Cukupkah penghasilanmu untuk hidup di Jogja?">Isi penghasilan, jumlah orang di rumah, dan tempat tinggal. Hasilnya dihitung dari angka BPS terbaru.</Kepala>
      <div className="dua-kolom hitung">
        <section className="panel isian" aria-label="Isian">
          <div className="isi-gaji">
            <label htmlFor="gaji">Penghasilan rumah tangga per bulan</label>
            <div className="input-rp"><span>Rp</span>
              <input id="gaji" inputMode="numeric" value={angka(p.gaji)} onChange={(e) => { const n = +e.target.value.replace(/\D/g, ""); setGajiSendiri(Math.min(n, 100_000_000)); }} /></div>
            <input type="range" aria-label="Geser penghasilan" aria-valuetext={rp(p.gaji)} min={0} max={1000} value={keGeser(p.gaji)}
              style={{ "--isi": `${keGeser(p.gaji) / 10}%` } as React.CSSProperties} onChange={(e) => setGajiSendiri(dariGeser(+e.target.value))} />
            <div className="pilihan">{PILIHAN.map((x) => <button key={x.s} aria-pressed={sumberGaji === x.s} onClick={() => setSumberGaji(x.s)}>{x.label(akhir(data.seri[x.s === "upah" ? "upah" : "umk"][wilayah])[0])}</button>)}</div>
          </div>
          <div className="baris-isian"><span>Dipakai untuk</span><PilihOrang /></div>
          <div><span className="label">Tinggal di <b>{wilayah}</b></span><PetaPilih /></div>
        </section>

        <section className="vonis" aria-live="polite">
          <div className="vonis-atas">
            <motion.p key={p.kelas.vonis} className="besar" initial={{ opacity: 0, y: 14, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.35 }}>{p.kelas.vonis}.</motion.p>
            <button className="tombol halus" onClick={bagikan}>{disalin ? <Check size={16} /> : <Share2 size={16} />}{disalin ? "Tautan disalin" : "Bagikan"}</button>
          </div>
          <p className="penjelas">Tiap orang di rumahmu mendapat <b>{rp(p.per)}</b> sebulan. Garis kemiskinan {wilayah} adalah <b>{rp(p.gk)}</b> per orang ({p.thGk}). {p.kelas.arti}</p>
          <Tangga rasio={p.rasio} gk={p.gk} />
          <p className="langkah">{kurang > 0
            ? <>Supaya aman dari risiko jatuh miskin, rumah tangga {orang} orang perlu <b>{rp(aman)}</b> sebulan. Masih kurang <b>{rp(kurang)}</b>.</>
            : <>Batas aman untuk {orang} orang adalah <b>{rp(aman)}</b> sebulan. Kamu punya ruang <b>{rp(-kurang)}</b> di atasnya.</>}</p>
        </section>
      </div>

      <section className="blok">
        <h2>Bagaimana kalau tinggal di wilayah lain?</h2>
        <p className="redup">{sumberGaji === "sendiri" ? `Penghasilan sama (${rp(gajiDi(s, wilayah))})` : "Memakai upah masing-masing wilayah"}, untuk {orang} orang. Panjang batang menunjukkan berapa kali garis kemiskinan setempat.</p>
        <div className="banding">
          <div className="banding-acuan" aria-hidden>
            <span style={{ left: `${(1 / maks) * 100}%` }}>1× garis kemiskinan</span><span style={{ left: `${(1.5 / maks) * 100}%` }}>1,5× batas aman</span>
          </div>
          {[...semua].sort((a, b) => b.rasio - a.rasio).map((x) => (
            <motion.button layout="position" key={x.w} className="banding-baris" aria-pressed={x.w === wilayah} onClick={() => setWilayah(x.w)}
              title={`${x.w}: ${rp(x.per)} per orang, garis kemiskinan ${rp(x.gk)}`}>
              <span className="nama">{x.w}</span>
              <span className="rel">
                <i className="acuan" style={{ left: `${(1 / maks) * 100}%` }} /><i className="acuan" style={{ left: `${(1.5 / maks) * 100}%` }} />
                <motion.span className="batang" initial={false} animate={{ width: `${(x.rasio / maks) * 100}%` }} style={{ background: x.kelas.warna }} />
              </span>
              <span className="hasil"><b>{kali(x.rasio)}</b> {x.kelas.vonis}</span>
            </motion.button>
          ))}
        </div>
      </section>

      <section className="blok">
        <h2>Tiga hal yang perlu diketahui</h2>
        <div className="temuan">{temuan.map((t) => <article key={t.judul}><h3>{t.judul}</h3><p>{t.isi}</p><p className="lalu"><b>Lalu apa?</b> {t.lalu}</p></article>)}</div>
        <p className="catatan">Garis kemiskinan adalah biaya kebutuhan paling dasar per orang per bulan menurut BPS, bukan standar hidup nyaman. BPS mengukur pengeluaran, sedangkan di sini dipakai penghasilan, jadi anggap hasilnya sebagai perkiraan.</p>
      </section>
    </>
  );
}
