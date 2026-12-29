"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { akhir, bagiKuota, keadaan, type Keadaan, type Kuota } from "@/lib/hitung";
import { angka } from "@/lib/format";
import { useSitus } from "@/lib/konteks";
import { WILAYAH, type Wilayah } from "@/lib/tabel";
import { Kepala, SOSOK } from "./Bagian";

const TOTAL = 40;
const CARA = [
  { k: "rata", label: "Bagi rata" },
  { k: "jumlah", label: "Ikut jumlah warga miskin" },
  { k: "terparah", label: "Terparah dulu" },
] as const;

export default function HalGubernur() {
  const { data } = useSitus();
  const { jml, p0 } = data.seri;
  const k = Object.fromEntries(WILAYAH.map((w) => [w, keadaan(jml, p0, w)])) as Record<Wilayah, Keadaan>;
  const diy = keadaan(jml, p0, "DIY");
  const [kuota, setKuota] = useState<Kuota>(() => Object.fromEntries(WILAYAH.map((w) => [w, 0])) as Kuota);
  const pakai = WILAYAH.reduce((a, w) => a + kuota[w], 0), sisa = TOTAL - pakai;
  const persenDi = (q: Kuota, w: Wilayah) => ((k[w].miskin - q[w]) / k[w].penduduk) * 100;
  const jarak = (q: Kuota) => { const x = WILAYAH.map((w) => persenDi(q, w)); return Math.max(...x) - Math.min(...x); };
  const nol = Object.fromEntries(WILAYAH.map((w) => [w, 0])) as Kuota;
  const diySesudah = ((diy.miskin - pakai) / diy.penduduk) * 100;
  const bawah10 = (q: Kuota) => WILAYAH.filter((w) => persenDi(q, w) < 10).length;
  const maks = Math.max(...WILAYAH.map((w) => persenDi(nol, w))) * 1.08;
  const th = akhir(p0.DIY)[0];
  const batas = (w: Wilayah) => Math.floor(k[w].miskin);
  const ubah = (w: Wilayah, d: number) => setKuota({ ...kuota, [w]: Math.min(batas(w), Math.max(0, kuota[w] + Math.min(d, sisa))) });
  const hasil = CARA.map((c) => { const q = bagiKuota(c.k, TOTAL, k); return { ...c, q, jarak: jarak(q), n: bawah10(q) }; });

  const terbaik = hasil.reduce((a, b) => (b.jarak < a.jarak ? b : a)), terburuk = hasil.reduce((a, b) => (b.jarak > a.jarak ? b : a));
  return (
    <>
      <Kepala judul="Kalau kamu gubernur, siapa yang dibantu dulu?">Kamu punya kemampuan mengangkat {TOTAL} ribu orang keluar dari kemiskinan. Bagikan ke lima wilayah, lalu lihat akibatnya.</Kepala>
      <div className="gubernur">
        <section className="blok rapat">
          <div className="saring"><div className="tombol-grup" role="group" aria-label="Cara membagi cepat">{CARA.map((c) => <button key={c.k} aria-pressed={WILAYAH.every((w) => hasil.find((h) => h.k === c.k)!.q[w] === kuota[w])} onClick={() => setKuota(bagiKuota(c.k, TOTAL, k))}>{c.label}</button>)}</div>
            <button className="tombol halus" disabled={!pakai} onClick={() => setKuota(nol)}>Kosongkan</button></div>
          <p className="kuota-sisa" aria-live="polite">Sisa kuota <b>{sisa} ribu orang</b><span className="redup"> (satu sosok mewakili seribu orang)</span></p>
          <svg className="kuota-orang" viewBox={`0 0 ${TOTAL * 24} 42`} aria-hidden>{Array.from({ length: TOTAL }, (_, i) => <path key={i} d={SOSOK} transform={`translate(${i * 24 + 12},40)`} className={i < sisa ? "" : "pergi"} />)}</svg>
          <div className="wilayah-kuota">
            {WILAYAH.map((w) => {
              const a = persenDi(nol, w), b = persenDi(kuota, w);
              return (
                <div key={w}>
                  <div className="nama"><b>{w}</b><span>{angka(k[w].miskin)} ribu warga miskin</span></div>
                  <div className="rel" title={`Sebelum ${angka(a, 2)}%, sesudah ${angka(b, 2)}%`}>
                    <i className="hantu" style={{ width: `${(a / maks) * 100}%` }} />
                    <motion.span className="batang" initial={false} animate={{ width: `${(b / maks) * 100}%` }} transition={{ type: "spring", stiffness: 160, damping: 22 }} />
                    <i className="acuan" style={{ left: `${(10 / maks) * 100}%` }} />
                  </div>
                  <div className="persen"><b>{angka(b, 1)}%</b>{b < a && <span>dari {angka(a, 1)}%</span>}</div>
                  <div className="hitungan kecil-h">
                    <button aria-label={`Kurangi kuota ${w}`} disabled={!kuota[w]} onClick={() => ubah(w, -1)}><Minus size={16} /></button>
                    <output>{kuota[w]}</output>
                    <button aria-label={`Tambah kuota ${w}`} disabled={!sisa || kuota[w] >= batas(w)} onClick={() => ubah(w, 1)}><Plus size={16} /></button>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="redup">Panjang batang adalah persentase warga miskin. Sisa batang putih adalah keadaan {th}. Garis putus-putus menandai 10%.</p>
        </section>
        <aside className="label-jawaban akibat" aria-live="polite">
          <h2>Akibat keputusanmu</h2>
          <dl>
            <div><dt>Kemiskinan DIY</dt><dd>{angka(diySesudah, 2)}%<small>{pakai ? `dari ${angka(akhir(p0.DIY)[1], 2)}%` : "belum berubah"}</small></dd></div>
            <div><dt>Jarak wilayah terbaik dan terburuk</dt><dd>{angka(jarak(kuota), 1)} poin<small>{pakai ? `dari ${angka(jarak(nol), 1)} poin` : "belum berubah"}</small></dd></div>
            <div><dt>Wilayah di bawah 10%</dt><dd>{bawah10(kuota)} dari 5<small>{pakai ? `sebelumnya ${bawah10(nol)}` : "belum berubah"}</small></dd></div>
          </dl>
        </aside>
      </div>
      <section className="blok">
        <h2>Angka DIY-nya sama, keadilannya berbeda</h2>
        <p className="redup">Ketiga cara mengangkat {TOTAL} ribu orang, jadi kemiskinan DIY sama-sama menjadi {angka(((diy.miskin - TOTAL) / diy.penduduk) * 100, 2)}%. Yang berubah adalah jurang antarwilayah.</p>
        <p className="jawaban sedang">Cara “{terburuk.label}” {terburuk.jarak > jarak(nol) ? "malah memperlebar" : "paling sedikit mempersempit"} jurang dari {angka(jarak(nol), 1)} menjadi {angka(terburuk.jarak, 1)} poin. Cara “{terbaik.label}” memperkecilnya menjadi {angka(terbaik.jarak, 1)} poin.</p>
        <div className="tabel-gulir"><table>
          <thead><tr><th>Cara membagi</th>{WILAYAH.map((w) => <th key={w} className="kanan">{w}</th>)}<th className="kanan">Jarak antarwilayah</th><th className="kanan">Wilayah di bawah 10%</th></tr></thead>
          <tbody>{hasil.map((h) => <tr key={h.k}><td>{h.label}</td>{WILAYAH.map((w) => <td key={w} className="kanan">{h.q[w]} ribu</td>)}<td className="kanan"><b>{angka(h.jarak, 1)} poin</b></td><td className="kanan">{h.n} dari 5</td></tr>)}</tbody>
        </table></div>
        <p className="catatan">Simulasi ini hanya menghitung akibat pembagian. Biaya mengangkat satu orang dari kemiskinan dianggap sama di semua wilayah, dan warga dianggap tidak jatuh miskin lagi. {TOTAL} ribu orang adalah angka contoh; sebagai pembanding, jumlah warga miskin DIY turun {angka((jml.DIY!.at(-2)![1] - jml.DIY!.at(-1)![1]))} ribu orang dalam setahun terakhir.</p>
      </section>
    </>
  );
}
