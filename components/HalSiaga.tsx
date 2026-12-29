"use client";
import { useEffect, useId, useState } from "react";
import { Banknote, Check, CloudRainWind, HeartPulse, ShoppingBasket, UserX, type LucideIcon } from "lucide-react";
import { geserLog, persen, rp, rpRingkas } from "@/lib/format";
import { KELAS, kelasDari } from "@/lib/hitung";
import { posisi, useSitus } from "@/lib/konteks";
import { DIPERIKSA } from "@/lib/langkah";
import { biayaAwal, HORIZON, JKP, KAPAN, lama, perbandingan, PORSI_PANGAN, rasioSesudah, simulasi, SUMBER_JKP, SUMBER_PANGAN, tabunganPerlu, urusan, type Bulan, type RumahTangga, type Musibah } from "@/lib/siaga";
import { SERI } from "@/lib/warna";
import { Geser, Kepala } from "./Bagian";
import { useLebar } from "./Garis";
import { BarisLangkah, useCentang } from "./HalLangkah";

const PILIHAN: { m: Musibah; nama: string; ikon: LucideIcon }[] = [
  { m: "phk", nama: "Kena PHK", ikon: UserX },
  { m: "sakit", nama: "Pencari nafkah sakit", ikon: HeartPulse },
  { m: "sepi", nama: "Dagangan atau panen turun", ikon: CloudRainWind },
  { m: "harga", nama: "Harga pangan naik", ikon: ShoppingBasket },
  { m: "biaya", nama: "Biaya mendadak", ikon: Banknote },
];
const bulatUang = (n: number) => (n < 1e6 ? 50_000 : n < 1e7 ? 100_000 : 500_000);
const gTabungan = geserLog(100_000, 100_000_000, bulatUang), gBelanja = geserLog(300_000, 50_000_000, bulatUang), gBiaya = geserLog(250_000, 50_000_000, bulatUang);

type Isian = Omit<RumahTangga, "gaji" | "gk" | "orang" | "belanja" | "bagian"> & { belanja: number | null; bagian: number | null };
/* Diingat selama tab terbuka saja, tidak masuk ke tautan maupun penyimpanan, karena tabungan itu rahasia. */
let ingat: Isian = { tabungan: 3_000_000, belanja: null, bagian: null, kena: ["phk"], minggu: 4, turun: 0.4, naik: 0.2, biaya: 3_000_000, obat: 5_000_000, jkp: false, bpjs: true };

function GeserUang({ label, nilai, geser, onUbah }: { label: string; nilai: number; geser: ReturnType<typeof geserLog>; onUbah: (n: number) => void }) {
  const v = geser.ke(nilai);
  return (
    <label className="geser"><span>{label}<b>{rp(nilai)}</b></span>
      <input type="range" min={0} max={1000} step="any" value={v} aria-valuetext={rp(nilai)} style={{ "--isi": `${v / 10}%` } as React.CSSProperties} onChange={(e) => onUbah(geser.dari(+e.target.value, nilai))} />
    </label>
  );
}
function Saklar({ nyala, onUbah, children }: { nyala: boolean; onUbah: () => void; children: React.ReactNode }) {
  return <button className="centang rata" aria-pressed={nyala} onClick={onUbah}><span aria-hidden>{nyala && <Check size={15} strokeWidth={3} />}</span>{children}</button>;
}

const LAPIS: { k: "gaji" | "jkp" | "tabungan" | "kurang"; nama: string; warna: string }[] = [
  { k: "gaji", nama: "Penghasilan", warna: SERI[0] }, { k: "jkp", nama: "JKP", warna: SERI[2] }, { k: "tabungan", nama: "Tabungan", warna: SERI[3] }, { k: "kurang", nama: "Tidak tertutup", warna: "#fff" },
];
/** Dua belas bulan ke depan: tiap tiang adalah kebutuhan sebulan, warnanya menunjukkan siapa yang membayarnya. */
function Bulanan({ bulan, tahan }: { bulan: Bulan[]; tahan: number }) {
  const [ref, w] = useLebar<HTMLDivElement>();
  const [aktif, setAktif] = useState<number | null>(null);
  const [tabel, setTabel] = useState(false);
  const id = useId();
  const H = 262, dasar = H - 26, atas = 30, slot = w / HORIZON, lebar = Math.min(54, slot * 0.76);
  const maks = Math.max(...bulan.map((b) => b.butuh)), s = (dasar - atas) / maks;
  const lapis = LAPIS.filter((l) => bulan.some((b) => b[l.k] > 0.5));
  const X = (i: number) => slot * i + (slot - lebar) / 2;
  const kini = aktif === null ? null : bulan[aktif];
  const xHabis = tahan <= HORIZON ? Math.min(w - 1, Math.max(1, tahan * slot)) : null;
  return (
    <figure className="bulanan">
      <div className="grafik-atas">
        <ul className="legenda">{lapis.map((l) => <li key={l.k}><i className={l.k === "kurang" ? "kosong-l" : ""} style={l.k === "kurang" ? undefined : { background: l.warna }} />{l.nama}</li>)}</ul>
        <button className="tautan kecil" aria-expanded={tabel} aria-controls={id} onClick={() => setTabel(!tabel)}>{tabel ? "Lihat grafik" : "Lihat tabel"}</button>
      </div>
      {tabel ? (
        <div className="tabel-gulir" id={id}><table>
          <thead><tr><th>Bulan ke</th><th className="kanan">Kebutuhan</th>{lapis.map((l) => <th key={l.k} className="kanan">{l.nama}</th>)}<th className="kanan">Sisa tabungan</th></tr></thead>
          <tbody>{bulan.map((b) => <tr key={b.bulan}><td>{b.bulan}</td><td className="kanan">{rp(b.butuh)}</td>{lapis.map((l) => <td key={l.k} className="kanan">{rp(b[l.k])}</td>)}<td className="kanan">{rp(b.sisa)}</td></tr>)}</tbody></table></div>
      ) : (
        <div className="grafik-badan" ref={ref}>
          <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} role="img" tabIndex={0}
            aria-label={`Kebutuhan sebulan ${rp(maks)} selama 12 bulan. ${xHabis === null ? "Semuanya tertutup." : `Tabungan habis setelah ${lama(tahan)}.`}`}
            onPointerMove={(e) => { const k = e.currentTarget.getBoundingClientRect(); setAktif(Math.max(0, Math.min(HORIZON - 1, Math.floor(((e.clientX - k.left) / k.width) * HORIZON)))); }}
            onPointerLeave={() => setAktif(null)} onBlur={() => setAktif(null)}
            onKeyDown={(e) => { if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return; e.preventDefault(); e.stopPropagation(); setAktif((a) => Math.max(0, Math.min(HORIZON - 1, a === null ? 0 : a + (e.key === "ArrowRight" ? 1 : -1)))); }}>
            {bulan.map((b, i) => {
              let y = dasar;
              return <g key={b.bulan} opacity={aktif === null || aktif === i ? 1 : 0.6}>
                {lapis.map((l) => {
                  const t = b[l.k] * s; if (t < 1) return null;
                  y -= t;
                  const h = Math.max(1, t - 2), r = Math.min(6, h / 2);
                  return l.k === "kurang" ? <rect key={l.k} x={X(i) + 0.75} y={y + 0.75} width={lebar - 1.5} height={Math.max(1, h - 1.5)} rx={r} className="tak-tertutup" /> : <rect key={l.k} x={X(i)} y={y} width={lebar} height={h} rx={r} fill={l.warna} />;
                })}
                <text x={X(i) + lebar / 2} y={H - 6} textAnchor="middle" className="sumbu">{w < 480 ? b.bulan : i ? b.bulan : "Bulan 1"}</text>
              </g>;
            })}
            {xHabis !== null && tahan > 0 && <g><line x1={xHabis} x2={xHabis} y1={14} y2={dasar} className="garis-batas" /><text x={xHabis > w * 0.6 ? xHabis - 8 : xHabis + 8} y={18} textAnchor={xHabis > w * 0.6 ? "end" : "start"} className="nilai-batas">Tabungan habis</text></g>}
          </svg>
          {kini && <div className="balon" style={aktif! >= HORIZON / 2 ? { right: w - X(aktif!) + 10 } : { left: X(aktif!) + lebar + 10 }}>
            <strong>Bulan ke-{kini.bulan}, butuh {rp(kini.butuh)}</strong>
            {lapis.map((l) => kini[l.k] > 0.5 && <div key={l.k}><i className={l.k === "kurang" ? "kosong-l" : ""} style={l.k === "kurang" ? undefined : { background: l.warna }} /><span>{l.nama}</span><b>{rp(kini[l.k])}</b></div>)}
            <div><i /><span>Sisa tabungan</span><b>{rp(kini.sisa)}</b></div>
          </div>}
        </div>
      )}
      <figcaption>Tiap tiang adalah kebutuhan sebulan. Warnanya menunjukkan dari mana uangnya.</figcaption>
    </figure>
  );
}

export default function HalSiaga() {
  const s = useSitus();
  const { wilayah, orang, sumberGaji, keHal } = s;
  const p = posisi(s, wilayah);
  const [x, setX] = useState(ingat);
  const [target, setTarget] = useState(3);
  const [sudah, centang] = useCentang();
  useEffect(() => { ingat = x; }, [x]);
  const ubah = (u: Partial<Isian>) => setX((l) => ({ ...l, ...u }));
  const ada = (m: Musibah) => x.kena.includes(m);

  const aman = p.gk * 1.5 * orang;
  const bagian = x.bagian ?? (sumberGaji === "umk2" ? 0.5 : 1);
  const k: RumahTangga = { ...x, gaji: p.gaji, gk: p.gk, orang, bagian, belanja: x.belanja ?? Math.max(300_000, Math.min(p.gaji, aman)) };
  const h = simulasi(k), awal = biayaAwal(k), sesudah = rasioSesudah(k), kelasBaru = kelasDari(sesudah.rasio);
  const turunKelas = KELAS.indexOf(kelasBaru) < KELAS.indexOf(p.kelas);
  const aksi = urusan(x.kena, wilayah, kelasBaru.nama === "Miskin");
  const banding = perbandingan(k), utama = aksi.find((l) => l.url && !sudah.includes(l.id))?.id;
  const perlu = tabunganPerlu(k, target), kurang = Math.max(0, perlu - k.tabungan);
  const kosong = !x.kena.length, beda = banding.some((b) => b.tahan !== banding[0].tahan);

  return (
    <>
      <Kepala judul="Kalau musibah datang, berapa lama keluargamu bertahan?">Sedia payung sebelum hujan. Pilih kejadiannya, lihat akibatnya, dan ketahui apa yang harus diurus lebih dulu.</Kepala>
      <div className="saring"><div className="tombol-grup musibah" role="group" aria-label="Pilih kejadian, boleh lebih dari satu">
        {PILIHAN.map(({ m, nama, ikon: I }) => <button key={m} aria-pressed={ada(m)} onClick={() => ubah({ kena: ada(m) ? x.kena.filter((y) => y !== m) : PILIHAN.map((q) => q.m).filter((q) => q === m || ada(q)) })}><I size={18} aria-hidden />{nama}</button>)}
      </div><p className="redup kecil">Boleh pilih lebih dari satu.</p></div>

      <div className="kalkulator siaga">
        <section className="isian" aria-label="Isian">
          <p className="rumahku">Penghasilan <b>{rp(p.gaji)}</b> sebulan untuk <b>{orang} orang</b> di <b>{wilayah}</b>. <button className="tautan rapat-t" onClick={() => keHal("cukup")}>Ubah</button></p>
          <div>
            <GeserUang label="Tabungan" nilai={x.tabungan || 100_000} geser={gTabungan} onUbah={(n) => ubah({ tabungan: n })} />
            <Saklar nyala={x.tabungan === 0} onUbah={() => ubah({ tabungan: x.tabungan ? 0 : 1_000_000 })}>Tidak punya tabungan</Saklar>
            {x.tabungan === 3_000_000 && <p className="redup kecil">Rp3 juta hanya contoh. Ganti dengan angkamu.</p>}
          </div>
          <GeserUang label="Belanja hemat sebulan" nilai={k.belanja} geser={gBelanja} onUbah={(n) => ubah({ belanja: n })} />
          {(ada("phk") || ada("sakit")) && p.gaji > 0 && <Geser label="Bagian penghasilan dari orang itu" nilai={Math.round(bagian * 100)} tampil={persen(bagian, 0)} min={10} max={100} langkah={5} onUbah={(n) => ubah({ bagian: n / 100 })} />}
          {ada("phk") && <Saklar nyala={x.jkp} onUbah={() => ubah({ jkp: !x.jkp })}>Kantor mendaftarkannya ke JKP</Saklar>}
          {ada("sakit") && <Geser label="Lama tidak bisa bekerja" nilai={x.minggu} tampil={`${x.minggu} minggu`} min={1} max={26} langkah={1} onUbah={(n) => ubah({ minggu: n })} />}
          {ada("sakit") && <div><Saklar nyala={x.bpjs} onUbah={() => ubah({ bpjs: !x.bpjs })}>BPJS Kesehatan keluarga aktif</Saklar>{!x.bpjs && <GeserUang label="Biaya berobat (contoh)" nilai={x.obat} geser={gBiaya} onUbah={(n) => ubah({ obat: n })} />}</div>}
          {ada("sepi") && <Geser label="Penghasilan turun" nilai={Math.round(x.turun * 100)} tampil={persen(x.turun, 0)} min={5} max={100} langkah={5} onUbah={(n) => ubah({ turun: n / 100 })} />}
          {ada("harga") && <Geser label="Harga pangan naik" nilai={Math.round(x.naik * 100)} tampil={persen(x.naik, 0)} min={5} max={60} langkah={5} onUbah={(n) => ubah({ naik: n / 100 })} />}
          {ada("biaya") && <GeserUang label="Biaya mendadak" nilai={x.biaya} geser={gBiaya} onUbah={(n) => ubah({ biaya: n })} />}
        </section>

        <section className="label-jawaban vonis" aria-live="polite">
          {kosong ? <><p className="besar sedang">Pilih satu kejadian.</p><p className="penjelas">Tekan salah satu tombol di atas untuk melihat berapa lama keluargamu bertahan.</p></> : <>
            <p>{h.tahan > HORIZON ? "Uang keluargamu cukup untuk" : h.tahan === 0 ? "Uang keluargamu" : "Uang keluargamu habis dalam"}</p>
            <p className="besar sedang">{h.tahan === 0 ? "langsung kurang" : lama(h.tahan)}.</p>
            <p className="penjelas">
              {awal > 0 && <>Biaya {rp(awal)} dibayar di awal{h.kurangAwal > 0 ? <>, dan masih kurang <b>{rp(h.kurangAwal)}</b></> : null}. </>}
              {Math.abs(sesudah.per - p.per) > 1 && <>Uang per orang turun dari {rp(p.per)} menjadi <b>{rp(sesudah.per)}</b> di bulan pertama. </>}
              {turunKelas ? <>Rumahmu turun dari kelas {p.kelas.nama.toLowerCase()} ke <b>{kelasBaru.nama.toLowerCase()}</b>.</> : kelasBaru.nama === "Miskin" ? <>Rumahmu sudah berada di bawah garis kemiskinan sebelum musibah.</> : <>Kelasmu tetap {kelasBaru.nama.toLowerCase()}.</>}
            </p>
            <Bulanan bulan={h.bulan} tahan={h.tahan} />
          </>}
        </section>
      </div>

      {!kosong && <>
        <section className="blok">
          <h2>Yang diurus lebih dulu</h2>
          <p className="redup">Urutannya dari yang paling mendesak. Beberapa hak hangus kalau terlambat.</p>
          {KAPAN.map((n, i) => { const l = aksi.filter((y) => y.kapan === i); return l.length > 0 && <div key={n} className="kapan"><h3>{n}</h3><ol className="rencana">{l.map((y) => <BarisLangkah key={y.id} l={y} tenggat={y.tenggat} beres={sudah.includes(y.id)} utama={y.id === utama} ubah={() => centang(y.id)} />)}</ol></div>; })}
        </section>

        <div className="blok dua-kolom siap">
          <section>
            <h2>Apa yang paling memperpanjang waktumu?</h2>
            <p className="redup">{beda ? "Satu perubahan dicoba per baris, supaya terlihat mana yang paling berarti." : h.tahan > HORIZON ? "Penghasilan dan tabunganmu masih menutup kebutuhan lebih dari setahun. Pertahankan." : `Belum ada satu perubahan yang cukup. Tutup dulu kekurangan ${rp(h.kurangAwal)} di awal lewat hak dan bantuan di atas.`}</p>
            {beda && <ul className="napas">{banding.map((b) => <li key={b.id} className={b.kini ? "kini" : undefined}><span>{b.nama}</span><b>{lama(b.tahan)}</b><span className="rel"><i className="batang" style={{ width: `${(Math.min(HORIZON, b.tahan) / HORIZON) * 100}%`, background: b.kini ? SERI[0] : "#8f90b8" }} /></span></li>)}</ul>}
          </section>
          <section>
            <h2>Siapkan sebelum terjadi</h2>
            <div className="target"><span>Aku ingin tahan</span><div className="tombol-grup" role="group" aria-label="Lama bertahan">{[1, 3, 6].map((n) => <button key={n} aria-pressed={target === n} onClick={() => setTarget(n)}>{n} bulan</button>)}</div></div>
            <p className="jawaban">{kurang < 1 ? `Tabunganmu sudah cukup untuk ${target} bulan.` : `Kumpulkan ${rpRingkas(kurang)} lagi.`}</p>
            <p className="redup">{kurang < 1 ? `Yang diperlukan ${rpRingkas(perlu)}. Pisahkan dari uang belanja supaya tidak terpakai.` : `Tabungan yang diperlukan ${rpRingkas(perlu)}. Kalau dicicil setahun, sisihkan ${rp(Math.ceil(kurang / 365 / 100) * 100)} sehari.`}</p>
          </section>
        </div>
        <p className="catatan">Ini perkiraan, bukan ramalan. Hitungannya menganggap belanja sama setiap bulan dan belum ada pekerjaan baru, pesangon, atau bantuan lain. {ada("phk") && <>JKP dihitung {persen(JKP.bagian, 0)} upah selama {JKP.bulan} bulan dengan upah paling tinggi {rp(JKP.batas)} (<a href={SUMBER_JKP.url} target="_blank" rel="noreferrer">{SUMBER_JKP.nama}</a>), dan dianggap cair sejak bulan pertama. </>}{ada("harga") && <>Makanan dianggap {persen(PORSI_PANGAN, 0)} dari belanja, sama seperti porsinya dalam garis kemiskinan DIY Maret 2026 (<a href={SUMBER_PANGAN.url} target="_blank" rel="noreferrer">{SUMBER_PANGAN.nama}</a>). </>}Angka tabunganmu tidak disimpan dan tidak ikut di tautan. Aturan dan alamat layanan dicocokkan {DIPERIKSA}, jadi pastikan lagi di situsnya.</p>
      </>}
    </>
  );
}
