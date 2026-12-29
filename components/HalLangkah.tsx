"use client";
import { useEffect, useMemo, useState } from "react";
import { BriefcaseBusiness, CalendarPlus, Check, Clock, ExternalLink, GraduationCap, HandCoins, HandHeart, HeartPulse, PiggyBank, School, ShieldCheck, Store, type LucideIcon } from "lucide-react";
import { akhir, KELAS } from "@/lib/hitung";
import { angka, geserLog, rp, rpRingkas } from "@/lib/format";
import { posisi, useSitus } from "@/lib/konteks";
import { DIPERIKSA, jamKerja, keKelasBerikut, kurangRata, rencana, SUMBER_P1, TAHUN_P1, type Jenis, type Langkah } from "@/lib/langkah";
import { WILAYAH } from "@/lib/tabel";
import { Kepala, SOSOK } from "./Bagian";

export const IKON: Record<Jenis, LucideIcon> = { bantuan: HandCoins, kesehatan: HeartPulse, sekolah: School, kerja: BriefcaseBusiness, latihan: GraduationCap, usaha: Store, lindung: ShieldCheck, tabung: PiggyBank, berbagi: HandHeart };
const SIMPAN = "jogja-cukup-langkah";

/** Daftar langkah yang sudah dikerjakan, hanya disimpan di perangkat ini. */
export function useCentang() {
  const [sudah, setSudah] = useState<string[]>([]);
  useEffect(() => { try { const x = JSON.parse(localStorage.getItem(SIMPAN) ?? "[]"); if (Array.isArray(x)) setSudah(x.filter((y) => typeof y === "string")); } catch { /* penyimpanan ditolak browser */ } }, []);
  const ubah = (id: string) => setSudah((l) => { const b = l.includes(id) ? l.filter((x) => x !== id) : [...l, id]; try { localStorage.setItem(SIMPAN, JSON.stringify(b)); } catch { /* tetap jalan tanpa disimpan */ } return b; });
  return [sudah, ubah] as const;
}

/** Berkas kalender sebulan dari sekarang, supaya hasilnya dicek ulang. */
function unduhPengingat() {
  const t = new Date(); t.setMonth(t.getMonth() + 1);
  const hari = (d: Date) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const besok = new Date(t); besok.setDate(t.getDate() + 1);
  const isi = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Jogja Cukup//ID", "BEGIN:VEVENT", `UID:${Date.now()}@jogja-cukup`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`,
    `DTSTART;VALUE=DATE:${hari(t)}`, `DTEND;VALUE=DATE:${hari(besok)}`, "SUMMARY:Cek lagi langkahku di Jogja Cukup?", `URL:${location.href}`, `DESCRIPTION:Buka ${location.href}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([isi], { type: "text/calendar" })), download: "cek-jogja-cukup.ics" });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function BarisLangkah({ l, beres, utama, ubah, tenggat }: { l: Langkah; beres: boolean; utama: boolean; ubah: () => void; tenggat?: string }) {
  const Ikon = IKON[l.jenis];
  return (
    <li className={beres ? "beres" : undefined}>
      <span className="lambang"><Ikon size={22} aria-hidden /></span>
      <div className="uraian"><h2>{l.judul}</h2>{tenggat && <p className="tenggat"><Clock size={16} aria-hidden />{tenggat}</p>}<p>{l.isi}</p>{l.siapkan && <p className="siapkan"><b>Siapkan:</b> {l.siapkan}.</p>}</div>
      <div className="tindakan">
        {l.url && <a className={utama ? "tombol" : "tombol halus"} href={l.url} target="_blank" rel="noreferrer">{l.layanan}<ExternalLink size={15} aria-hidden /></a>}
        {l.juga && <a className="juga" href={l.juga.url} target="_blank" rel="noreferrer">{l.juga.nama}</a>}
        <button className="centang" aria-pressed={beres} onClick={ubah}><span aria-hidden>{beres && <Check size={15} strokeWidth={3} />}</span>Sudah kulakukan</button>
      </div>
    </li>
  );
}

const langkahUang = (n: number) => (n < 500_000 ? 10_000 : n < 2_000_000 ? 50_000 : 250_000);
const { ke, dari } = geserLog(50_000, 10_000_000, langkahUang);
const bulat = (n: number) => Math.min(10_000_000, Math.max(50_000, Math.round(n / langkahUang(n)) * langkahUang(n)));

/** Untuk yang punya ruang: berapa kekurangan warga miskin yang setara dengan uang yang disisihkan. */
function GotongRoyong({ gaji }: { gaji: number }) {
  const { data, wilayah, setWilayah } = useSitus();
  const [sendiri, setSendiri] = useState<number | null>(null);
  const uang = sendiri ?? bulat(gaji * 0.025);
  const setara = WILAYAH.map((w) => ({ w, kurang: kurangRata(data.seri, w) })).map((x) => ({ ...x, n: Math.floor(uang / x.kurang) })).sort((a, b) => b.kurang - a.kurang);
  const kini = setara.find((x) => x.w === wilayah)!, geser = ke(uang);
  const tampil = Math.min(kini.n, 100), maks = setara[0].kurang;
  return (
    <section className="blok">
      <h2>Kalau sebagian kecil disisihkan</h2>
      <p className="redup">Pakai angka ini untuk menakar, lalu salurkan lewat langkah di atas. Awalnya diisi 2,5% dari penghasilanmu.</p>
      <div className="gotong">
        <div className="label-jawaban">
          <label className="geser"><span>Disisihkan sebulan<b>{rp(uang)}</b></span>
            <input type="range" min={0} max={1000} step="any" value={geser} aria-valuetext={rp(uang)} style={{ "--isi": `${geser / 10}%` } as React.CSSProperties} onChange={(e) => setSendiri(dari(+e.target.value, uang))} /></label>
          <p className="jawaban">{kini.n ? `Setara kekurangan rata-rata ${angka(kini.n)} warga miskin di ${wilayah}.` : `Belum menutup kekurangan rata-rata satu warga miskin di ${wilayah}.`}</p>
          <p>Seorang warga miskin di {wilayah} rata-rata kurang {rp(kini.kurang)} sebulan untuk sampai garis kemiskinan.</p>
          <svg className="barisan" viewBox={`0 0 ${25 * 24} ${Math.max(1, Math.ceil(tampil / 25)) * 44}`} aria-hidden>{Array.from({ length: tampil }, (_, i) => <path key={i} d={SOSOK} transform={`translate(${(i % 25) * 24 + 12},${Math.floor(i / 25) * 44 + 41})`} />)}</svg>
          {kini.n > 100 && <p className="kecil">Gambar menampilkan 100 orang pertama.</p>}
        </div>
        <div>
          <h3>Kekurangan rata-rata tiap wilayah</h3>
          <p className="redup kecil">Per warga miskin sebulan. Pilih wilayah untuk menghitungnya.</p>
          <ul className="setara">{setara.map((x) => <li key={x.w}><button aria-pressed={x.w === wilayah} onClick={() => setWilayah(x.w)}><span>{x.w}</span><span className="rel"><i className="batang" style={{ width: `${(x.kurang / maks) * 100}%` }} /></span><b>{rp(x.kurang)}</b></button></li>)}</ul>
        </div>
      </div>
      <p className="catatan">Dasarnya: indeks kedalaman kemiskinan ÷ persentase penduduk miskin × garis kemiskinan, semuanya angka {TAHUN_P1} (<a href={SUMBER_P1.url} target="_blank" rel="noreferrer">{SUMBER_P1.nama}</a>). Ini ukuran untuk membayangkan, bukan janji bahwa uang saja mengakhiri kemiskinan.</p>
    </section>
  );
}

export default function HalLangkah() {
  const s = useSitus();
  const { data, wilayah, orang, keHal } = s;
  const p = posisi(s, wilayah);
  const milikku = KELAS.indexOf(p.kelas);
  const [lihat, setLihat] = useState<number | null>(null);
  const i = lihat ?? milikku, kelas = KELAS[i], punyaku = i === milikku;
  const r = useMemo(() => rencana(kelas.nama, wilayah, p.gk * 1.5 * orang), [kelas.nama, wilayah, p.gk, orang]);
  const [sudah, ubah] = useCentang();
  const selesai = r.langkah.filter((l) => sudah.includes(l.id)).length;
  const utama = r.langkah.find((l) => l.url && !sudah.includes(l.id))?.id;
  const naik = keKelasBerikut(p.gaji, p.gk, orang), umk = akhir(data.seri.umk[wilayah])[1];

  return (
    <>
      <Kepala judul="Sudah tahu posisimu. Lalu apa?">Langkah nyata untuk setiap keadaan, dari yang butuh bantuan sampai yang bisa membantu.</Kepala>
      <div className="saring">
        <div className="tombol-grup kelas-pilih" role="group" aria-label="Pilih keadaan">{KELAS.map((k, n) => <button key={k.nama} aria-pressed={n === i} onClick={() => setLihat(n === milikku ? null : n)}>{k.nama}{n === milikku && <small>posisimu</small>}</button>)}</div>
      </div>
      <section className="label-jawaban tujuan" aria-live="polite">
        <div>
          <p className="jawaban">{r.tujuan}</p>
          <p>{r.isi}</p>
          {punyaku ? <p className="keadaanmu">Dari {rp(p.gaji)} sebulan untuk {orang} orang di {wilayah}{naik ? <>, kamu perlu tambahan <b>{rp(naik.kurang)}</b> sebulan untuk naik ke kelas {naik.kelas.toLowerCase()}. Itu setara {angka(jamKerja(naik.kurang, umk))} jam kerja bergaji upah minimum.</> : <>, uang per orang di rumahmu {rpRingkas(p.per - p.gk * 1.5)} di atas batas aman.</>} <button className="tautan" onClick={() => keHal("cukup")}>Ubah isian</button></p>
            : <p className="keadaanmu">Kamu sedang melihat langkah untuk kelas lain. <button className="tautan" onClick={() => setLihat(null)}>Kembali ke posisimu</button></p>}
        </div>
        <div className="kemajuan">
          <p><b>{selesai} dari {r.langkah.length}</b> langkah selesai</p>
          <div className="takar" aria-hidden>{r.langkah.map((l) => <i key={l.id} className={sudah.includes(l.id) ? "isi" : ""} />)}</div>
          <button className="tombol halus" onClick={unduhPengingat}><CalendarPlus size={17} aria-hidden />Ingatkan sebulan lagi</button>
        </div>
      </section>

      <ol className="rencana">{r.langkah.map((l) => <BarisLangkah key={l.id} l={l} beres={sudah.includes(l.id)} utama={l.id === utama} ubah={() => ubah(l.id)} />)}</ol>

      {i >= 2 && <GotongRoyong gaji={p.gaji} />}
      <p className="catatan">Posisi di sini adalah perkiraan. Yang menentukan penerima bantuan adalah instansi masing-masing, lewat data mereka sendiri. Pendaftaran bantuan, pelatihan, dan lowongan resmi tidak dipungut biaya, jadi tolak siapa pun yang meminta uang. Centangmu hanya tersimpan di perangkat ini. Alamat layanan dicocokkan {DIPERIKSA}; syarat dan jadwal bisa berubah, jadi ikuti yang tertulis di situsnya.</p>
    </>
  );
}
