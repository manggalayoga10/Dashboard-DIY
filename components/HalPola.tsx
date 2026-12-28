"use client";
import { useMemo, useState } from "react";
import { nilaiPada, akhir } from "@/lib/hitung";
import { angka, daftar, rp, rpRingkas } from "@/lib/format";
import { hubungan, klaster, potong, skala, type Simpul } from "@/lib/statistik";
import { useSitus } from "@/lib/konteks";
import { WILAYAH, type Kode, type Wilayah } from "@/lib/tabel";
import { SERI } from "@/lib/warna";
import { Geser, Kepala } from "./Bagian";
import { sumbuRapi, useLebar } from "./Garis";

type Ukuran = { nama: string; f: (n: number) => string; sumbu: (n: number) => string; langkah: number; beda: (n: number) => string };
const poin = (d: number) => (n: number) => `${angka(n, n % 1 ? d : 0)} poin`;
// dibulatkan ke arah nol supaya 0,995 tidak tertulis sebagai 1,00
const skor = (r: number) => angka(Math.trunc(r * 100) / 100, 2).replace("-", "−");
const UKURAN: Record<Exclude<Kode, "jml">, Ukuran> = {
  p0: { nama: "Kemiskinan", f: (n) => `${angka(n, 2)}%`, sumbu: (n) => `${angka(n)}%`, langkah: 1, beda: poin(1) },
  tpt: { nama: "Pengangguran", f: (n) => `${angka(n, 2)}%`, sumbu: (n) => `${angka(n, n % 1 ? 1 : 0)}%`, langkah: 1, beda: poin(1) },
  ipm: { nama: "Kualitas hidup (IPM)", f: (n) => angka(n, 2), sumbu: (n) => angka(n), langkah: 5, beda: poin(1) },
  gini: { nama: "Ketimpangan (gini)", f: (n) => angka(n, 3), sumbu: (n) => angka(n, 2), langkah: 0.01, beda: poin(3) },
  upah: { nama: "Rata-rata gaji buruh", f: rp, sumbu: (n) => `${angka(n / 1e6, 1)} jt`, langkah: 100_000, beda: rpRingkas },
  umk: { nama: "Upah minimum", f: rp, sumbu: (n) => `${angka(n / 1e6, 1)} jt`, langkah: 100_000, beda: rpRingkas },
  gk: { nama: "Garis kemiskinan", f: rp, sumbu: (n) => `${angka(n / 1000)} rb`, langkah: 100_000, beda: rpRingkas },
  pdrb: { nama: "Nilai ekonomi per orang", f: (n) => `${rpRingkas(n * 1000)} setahun`, sumbu: (n) => `${angka(n / 1000)} jt`, langkah: 10_000, beda: (n) => rpRingkas(n * 1000) },
};
type K = keyof typeof UKURAN;
const KUNCI = Object.keys(UKURAN) as K[];

const TANYA: { x: K; y: K; tanya: string; arah: 1 | -1; dugaan: string }[] = [
  { x: "p0", y: "tpt", tanya: "Wilayah miskin lebih banyak penganggur?", arah: -1, dugaan: "Warga yang sangat butuh uang biasanya tidak bisa lama menganggur. Mereka mengambil pekerjaan apa pun, walau upahnya kecil." },
  { x: "ipm", y: "gini", tanya: "Wilayah maju lebih merata?", arah: 1, dugaan: "Di wilayah maju, pekerja bergaji besar dan bergaji kecil tinggal berdekatan, sehingga jarak di antara mereka lebih lebar." },
  { x: "upah", y: "p0", tanya: "Gaji tinggi, kemiskinan rendah?", arah: -1, dugaan: "Gaji yang lebih baik membantu lebih banyak keluarga melewati garis kemiskinan." },
  { x: "pdrb", y: "p0", tanya: "Ekonomi besar, kemiskinan rendah?", arah: -1, dugaan: "Nilai ekonomi Kota Yogyakarta jauh di atas wilayah lain karena menjadi pusat usaha, padahal pekerjanya banyak yang tinggal di kabupaten sekitar. Karena itu hubungannya tidak terlalu rapi." },
];

const kuat = (r: number) => { const a = Math.abs(r); return a >= 0.8 ? "sangat kuat" : a >= 0.6 ? "kuat" : a >= 0.4 ? "sedang" : "lemah"; };

function Titik({ x, y, titik, abai, setAbai, garis }: { x: K; y: K; titik: { w: Wilayah; x: number; y: number }[]; abai: Wilayah | null; setAbai: (w: Wilayah | null) => void; garis: { miring: number; potong: number } | null }) {
  const [ref, w] = useLebar<HTMLDivElement>();
  const H = 380, m = { a: 16, k: 66, b: 48, ka: 20 };
  const jarak = (v: number[]) => { const a = Math.min(...v), b = Math.max(...v), p = (b - a) * 0.12 || 1; return sumbuRapi(a - p, b + p, 5); };
  const tx = jarak(titik.map((p) => p.x)), ty = jarak(titik.map((p) => p.y));
  const [x0, x1, y0, y1] = [tx[0], tx[tx.length - 1], ty[0], ty[ty.length - 1]];
  const X = (v: number) => m.k + ((v - x0) / (x1 - x0)) * (w - m.k - m.ka), Y = (v: number) => H - m.b - ((v - y0) / (y1 - y0)) * (H - m.a - m.b);
  const xs = titik.filter((p) => p.w !== abai).map((p) => p.x);
  const ujung = garis && [Math.min(...xs), Math.max(...xs)].map((v) => [X(v), Y(garis.potong + garis.miring * v)]);
  // tempat label: coba beberapa sisi, pakai yang pertama tidak menimpa titik atau label lain
  const terpakai = titik.map((p) => [X(p.x) - 9, Y(p.y) - 9, X(p.x) + 9, Y(p.y) + 9]);
  const label = titik.map((p) => {
    const l = p.w.length * 7.6, px = X(p.x), py = Y(p.y);
    const calon = [[14, -8], [-14 - l, -8], [14, 18], [-14 - l, 18], [-l / 2, -18], [-l / 2, 28], [14, -24], [-14 - l, -24], [14, 34], [-14 - l, 34], [-l / 2, -34], [-l / 2, 44], [-l, -18], [-l, 28]].map(([dx, dy]) => ({ x: px + dx, y: py + dy, kotak: [px + dx, py + dy - 12, px + dx + l, py + dy + 4] }));
    const muat = calon.filter((c) => c.kotak[0] >= m.k && c.kotak[2] <= w && c.kotak[3] <= H - m.b + 2);
    const c = muat.find((c) => !terpakai.some((t) => c.kotak[0] < t[2] && c.kotak[2] > t[0] && c.kotak[1] < t[3] && c.kotak[3] > t[1])) ?? muat[0] ?? calon[0];
    terpakai.push(c.kotak);
    return c;
  });
  return (
    <div className="grafik-badan" ref={ref}>
      <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} role="group" aria-label={`Grafik titik ${UKURAN[x].nama} dan ${UKURAN[y].nama}`}>
        {ty.map((t) => <g key={t}><line x1={m.k} x2={w - m.ka} y1={Y(t)} y2={Y(t)} className="kisi" /><text x={m.k - 8} y={Y(t) + 4} textAnchor="end" className="sumbu">{UKURAN[y].sumbu(t)}</text></g>)}
        {tx.map((t, i) => (w > 520 || i % 2 === 0) && <text key={t} x={X(t)} y={H - 26} textAnchor="middle" className="sumbu">{UKURAN[x].sumbu(t)}</text>)}
        <text x={w - m.ka} y={H - 6} textAnchor="end" className="judul-sumbu">{UKURAN[x].nama} →</text>
        <text x={m.k + 6} y={m.a + 4} className="judul-sumbu">↑ {UKURAN[y].nama}</text>
        {ujung && <line x1={ujung[0][0]} y1={ujung[0][1]} x2={ujung[1][0]} y2={ujung[1][1]} className="regresi" />}
        {titik.map((p, i) => {
          const mati = p.w === abai;
          return (
            <g key={p.w} className={mati ? "titik mati" : "titik"} role="button" tabIndex={0} aria-pressed={mati} aria-label={`${p.w}: ${UKURAN[x].nama} ${UKURAN[x].f(p.x)}, ${UKURAN[y].nama} ${UKURAN[y].f(p.y)}. Tekan untuk ${mati ? "memasukkan lagi" : "mengeluarkan"} dari hitungan.`}
              onClick={() => setAbai(mati ? null : p.w)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setAbai(mati ? null : p.w); } }}>
              <title>{`${p.w}\n${UKURAN[x].nama}: ${UKURAN[x].f(p.x)}\n${UKURAN[y].nama}: ${UKURAN[y].f(p.y)}`}</title>
              <circle cx={X(p.x)} cy={Y(p.y)} r={20} fill="transparent" /><circle cx={X(p.x)} cy={Y(p.y)} r={8} className="bulat" />
              <text x={label[i].x} y={label[i].y}>{p.w}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

const WARNA = SERI;

function Pohon({ akar, kelompok, garis }: { akar: Simpul; kelompok: Simpul[]; garis: number }) {
  const [ref, w] = useLebar<HTMLDivElement>();
  const H = 270, atas = 14, bawah = 34, kiri = 132;
  const urut = akar.anggota, tinggi = akar.tinggi * 1.06;
  const X = (h: number) => kiri + (h / tinggi) * (w - kiri - 14), Y = (i: number) => atas + ((i + 0.5) / urut.length) * (H - atas - bawah);
  const garisan: { d: string; warna: string }[] = [];
  const warnaDari = (s: Simpul) => { const i = kelompok.findIndex((g) => s.anggota.every((a) => g.anggota.includes(a))); return i < 0 ? "#8390ad" : WARNA[i]; };
  const gambar = (s: Simpul): number => {
    if (!s.kiri) return Y(urut.indexOf(s.anggota[0]));
    const a = gambar(s.kiri), b = gambar(s.kanan!), c = warnaDari(s);
    garisan.push({ d: `M${X(s.tinggi)},${a}V${b}`, warna: c });
    garisan.push({ d: `M${X(s.kiri.tinggi)},${a}H${X(s.tinggi)}`, warna: s.kiri.kiri || c === "#8390ad" ? warnaDari(s.kiri) : c });
    garisan.push({ d: `M${X(s.kanan!.tinggi)},${b}H${X(s.tinggi)}`, warna: s.kanan!.kiri || c === "#8390ad" ? warnaDari(s.kanan!) : c });
    return (a + b) / 2;
  };
  gambar(akar);
  return (
    <div className="grafik-badan" ref={ref}>
      <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} role="img" aria-label={`Pohon kemiripan dengan ${kelompok.length} kelompok: ${kelompok.map((k) => k.anggota.map((i) => WILAYAH[i]).join(" dan ")).join("; ")}`}>
        <line x1={X(garis)} x2={X(garis)} y1={4} y2={H - bawah + 4} className="batas" />
        {garisan.map((g) => <path key={g.d} d={g.d} stroke={g.warna} strokeWidth={3} strokeLinecap="round" fill="none" />)}
        {urut.map((a, i) => <text key={a} x={kiri - 10} y={Y(i) + 5} textAnchor="end" className="daun">{WILAYAH[a]}</text>)}
        <text x={kiri} y={H - 8} className="sumbu">sangat mirip</text><text x={w - 14} y={H - 8} textAnchor="end" className="sumbu">sangat berbeda</text>
      </svg>
    </div>
  );
}

export default function HalPola() {
  const { data } = useSitus();
  const { seri } = data;
  const [pasang, setPasang] = useState<[K, K]>(["p0", "tpt"]);
  const [abai, setAbai] = useState<Wilayah | null>(null);
  const [x, y] = pasang;
  const ganti = (p: [K, K]) => { setPasang(p); setAbai(null); };

  // tahun terbaru yang dimiliki kedua ukuran di semua wilayah
  const th = useMemo(() => {
    const ada = (k: K, t: number) => WILAYAH.every((w) => nilaiPada(seri[k][w], t) !== undefined);
    return seri[x].Sleman!.map((p) => p[0]).filter((t) => ada(x, t) && ada(y, t)).at(-1);
  }, [seri, x, y]);
  const titik = th === undefined ? [] : WILAYAH.map((w) => ({ w, x: nilaiPada(seri[x][w], th)!, y: nilaiPada(seri[y][w], th)! }));
  const hitung = (t: typeof titik) => hubungan(t.map((p) => p.x), t.map((p) => p.y));
  const semua = hitung(titik), h = hitung(titik.filter((p) => p.w !== abai));
  const soal = TANYA.find((t) => t.x === x && t.y === y);
  const nyata = h && h.p < 0.05;
  const kali = h ? Math.max(1, Math.round(h.p * 100)) : 0;

  const [ikut, setIkut] = useState<K[]>(["p0", "tpt", "ipm", "upah", "gini"]);
  const [k, setK] = useState(3);
  const mirip = useMemo(() => {
    const kolom = ikut.map((i) => skala(WILAYAH.map((w) => akhir(seri[i][w])[1])));
    const akar = klaster(WILAYAH.map((_, i) => kolom.map((c) => c[i])));
    const { kelompok, garis } = potong(akar, k);
    const ciri = kelompok.map((g) => ikut.map((i, q) => ({ i, z: g.anggota.reduce((a, n) => a + kolom[q][n], 0) / g.anggota.length }))
      .filter((c) => Math.abs(c.z) >= 0.5).sort((a, b) => Math.abs(b.z) - Math.abs(a.z)).slice(0, 3));
    return { akar, kelompok, garis, ciri };
  }, [seri, ikut, k]);

  return (
    <>
      <Kepala judul="Apa saja yang bergerak bersama di Jogja?">Setiap titik adalah satu wilayah. Kalau titik-titiknya membentuk garis miring, kedua hal itu berhubungan.</Kepala>
      <div className="pilihan tanya" role="group" aria-label="Pertanyaan siap pakai">{TANYA.map((t) => <button key={t.tanya} aria-pressed={t === soal} onClick={() => ganti([t.x, t.y])}>{t.tanya}</button>)}</div>
      <div className="pola">
        <section>
          <div className="pilih-xy">
            <label>Mendatar <select value={x} onChange={(e) => ganti([e.target.value as K, y])}>{KUNCI.filter((i) => i !== y).map((i) => <option key={i} value={i}>{UKURAN[i].nama}</option>)}</select></label>
            <label>Tegak <select value={y} onChange={(e) => ganti([x, e.target.value as K])}>{KUNCI.filter((i) => i !== x).map((i) => <option key={i} value={i}>{UKURAN[i].nama}</option>)}</select></label>
            <span className="redup">Data {th}</span>
          </div>
          <Titik x={x} y={y} titik={titik} abai={abai} setAbai={setAbai} garis={h} />
          <p className="redup kecil">Klik satu titik untuk mengeluarkannya dari hitungan dan melihat apakah polanya bertahan.</p>
        </section>
        <section aria-live="polite">
          {h && semua && <>
            <div className="label-jawaban"><p className="jawaban">{Math.abs(h.r) < 0.4 ? `${UKURAN[x].nama} dan ${UKURAN[y].nama.toLowerCase()} hampir tidak bergerak bersama.` : `Makin tinggi ${UKURAN[x].nama.toLowerCase().replace("ipm", "IPM")}, makin ${h.r > 0 ? "tinggi" : "rendah"} ${UKURAN[y].nama.toLowerCase().replace("ipm", "IPM")}.`}</p></div>
            <dl className="ukur">
              <div><dt>Kekuatan hubungan</dt><dd><b>{kuat(h.r)}</b> ({skor(h.r)} dari skala −1 sampai 1)</dd></div>
              <div><dt>Mungkinkah hanya kebetulan?</dt><dd><b>{nyata ? "kecil kemungkinannya" : "masih mungkin"}</b>. Kalau sebenarnya tidak ada hubungan, pola sekuat ini muncul {h.p < 0.01 ? "kurang dari 1" : `sekitar ${kali}`} dari 100 kali.</dd></div>
              <div><dt>Arti garisnya</dt><dd>Wilayah dengan {UKURAN[x].nama.toLowerCase().replace("ipm", "IPM")} lebih tinggi {UKURAN[x].beda(UKURAN[x].langkah)} rata-rata punya {UKURAN[y].nama.toLowerCase().replace("ipm", "IPM")} <b>{UKURAN[y].beda(Math.abs(h.miring * UKURAN[x].langkah))}</b> lebih {h.miring > 0 ? "tinggi" : "rendah"}.</dd></div>
              {abai && <div><dt>Tanpa {abai}</dt><dd>Kekuatannya berubah dari {skor(semua.r)} menjadi <b>{skor(h.r)}</b>. {Math.sign(h.r) === Math.sign(semua.r) && Math.abs(h.r) >= 0.6 ? "Polanya bertahan." : `Polanya sangat bergantung pada ${abai}.`} <button className="tautan rapat-t" onClick={() => setAbai(null)}>Masukkan lagi</button></dd></div>}
            </dl>
            {soal && Math.sign(semua.r) === soal.arah && <p className="dugaan"><b>Kenapa bisa begitu?</b> {soal.dugaan} Ini dugaan, bukan sesuatu yang dibuktikan grafik ini.</p>}
          </>}
        </section>
      </div>
      <p className="catatan">Bergerak bersama tidak berarti yang satu menyebabkan yang lain. DIY hanya punya lima wilayah, jadi anggap pola ini sebagai petunjuk awal, bukan kesimpulan akhir.</p>

      <section className="blok">
        <h2>Wilayah mana yang paling mirip?</h2>
        <p className="redup">Komputer membandingkan kelima wilayah, lalu menggabungkan yang paling mirip lebih dulu. Makin ke kiri cabangnya bertemu, makin mirip.</p>
        <div className="pola mirip">
          <div>
            <div className="pilihan" role="group" aria-label="Ukuran yang dibandingkan">{KUNCI.map((i) => <button key={i} aria-pressed={ikut.includes(i)} disabled={ikut.includes(i) && ikut.length <= 2} onClick={() => setIkut(ikut.includes(i) ? ikut.filter((q) => q !== i) : [...ikut, i])}>{UKURAN[i].nama}</button>)}</div>
            <Pohon {...mirip} />
            <Geser label="Bagi menjadi" nilai={k} tampil={`${k} kelompok`} min={2} max={4} langkah={1} onUbah={setK} />
          </div>
          <ul className="kelompok" aria-live="polite">{mirip.kelompok.map((g, i) => (
            <li key={g.anggota.join()}><i style={{ background: WARNA[i] }} /><div><h3>{daftar(g.anggota.map((n) => WILAYAH[n]))}</h3>
              <p>{mirip.ciri[i].length ? `Yang menonjol: ${daftar(mirip.ciri[i].map((c) => `${UKURAN[c.i].nama.toLowerCase().replace("ipm", "IPM")} ${c.z > 0 ? "tinggi" : "rendah"}`))}.` : "Berada di tengah-tengah untuk semua ukuran."}</p></div></li>))}
            <li className="saran"><p><b>Lalu apa?</b> Wilayah dalam satu kelompok menghadapi keadaan serupa, sehingga bisa memakai program yang sama dan saling belajar.</p></li>
          </ul>
        </div>
        <p className="catatan">“Tinggi” dan “rendah” dibandingkan dengan rata-rata lima wilayah. Setiap ukuran diberi bobot sama dan memakai tahun terbaru masing-masing.</p>
      </section>
    </>
  );
}
