"use client";
import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import umk from "@/data/upah-minimum.json";
import { DIPERIKSA, SUMBER_P1, TAHUN_P1 } from "@/lib/langkah";
import { SUMBER_JKP, SUMBER_PANGAN } from "@/lib/siaga";
import { daftar, tanggal } from "@/lib/format";
import { useSitus, type Halaman } from "@/lib/konteks";
import { linkTabel } from "@/lib/tabel";
import type { Kabar } from "@/lib/bps";
import { Kepala } from "./Bagian";

const METODE: [string, string, string, Halaman, string][] = [
  ["1", "Ambil, ubah, muat (ETL)", "Menarik tabel BPS lewat API dan menyatukannya", "jelajah", "Jelajah BPS"],
  ["2", "Pembersihan data (SFCA)", "Empat langkah di atas", "sumber", "Sumber Data"],
  ["3", "Korelasi dan uji signifikansi", "Mencari hal yang bergerak bersama", "pola", "Pola Tersembunyi"],
  ["4", "Regresi linear dan titik berpengaruh", "Garis pada grafik titik, dan mencoba tanpa satu wilayah", "pola", "Pola Tersembunyi"],
  ["5", "Klaster hierarkis (Ward)", "Mengelompokkan wilayah yang mirip", "pola", "Pola Tersembunyi"],
  ["6", "Deret waktu", "Perkiraan sampai 2035 dan adu tiga cara menebak", "waktu", "Mesin Waktu"],
  ["7", "Menceritakan data", "Warna redup untuk latar, warna kuat untuk hal penting", "warga", "100 Warga"],
  ["8", "Dashboard interaktif", "Penonton mengisi sendiri dan hasilnya langsung berubah", "cukup", "Cukupkah?"],
];

export default function HalSumber() {
  const { data, memuat, keHal } = useSitus();
  const [kabar, setKabar] = useState<Kabar[]>([]);
  useEffect(() => { fetch("/api/kabar").then((r) => r.json()).then((j) => setKabar(j.kabar ?? [])).catch(() => {}); }, []);
  const n = data.status.filter((s) => s.asal === "langsung").length;
  return (
    <>
      <Kepala judul="Dari mana angka-angka ini?">Semua angka utama berasal dari tabel resmi BPS Provinsi D.I. Yogyakarta. Halaman ini menunjukkan mana yang sedang diambil langsung.</Kepala>
      <section className="blok rapat">
        <h2>{memuat ? "Menghubungi BPS…" : n ? `${n} dari ${data.status.length} tabel diambil langsung dari BPS` : "Memakai salinan data BPS"}</h2>
        <p className="redup">{n && data.waktu ? `Terakhir diperiksa ${new Date(data.waktu).toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Jakarta" })} WIB.` : `Salinan dibuat Desember 2026.${!memuat && data.sebab ? ` Sambungan langsung belum aktif: ${data.sebab}.` : ""}`}</p>
        <div className="tabel-gulir"><table>
          <thead><tr><th>Data</th><th>Tabel BPS</th><th className="kanan">Tahun terbaru</th><th>Asal saat ini</th></tr></thead>
          <tbody>{data.status.map((s) => <tr key={s.id}><td><b>{s.nama}</b></td><td><a href={linkTabel(s.id)} target="_blank" rel="noreferrer">Tabel {s.id}<ExternalLink size={13} /></a></td><td className="kanan">{s.terbaru}</td><td><span className={`asal ${s.asal}`}>{s.asal === "langsung" ? "Langsung dari API" : "Salinan tersimpan"}</span></td></tr>)}</tbody>
        </table></div>
        {data.umkNonBps.length > 0 && <p className="catatan">Upah minimum {daftar(data.umkNonBps.map(String))} belum ada di tabel BPS, jadi dipakai angka {data.umkNonBps.map((t, i) => { const s = (umk.sumber as Record<string, { nama: string; url: string }>)[t]; return <span key={t}>{i > 0 && " dan "}<a href={s.url} target="_blank" rel="noreferrer">{s.nama}</a></span>; })}. Begitu BPS merilisnya, angka BPS otomatis dipakai.</p>}
        <p className="catatan">Di halaman <button className="tautan rapat-t" onClick={() => keHal("langkah")}>Langkahmu</button>, kekurangan rata-rata warga miskin memakai <a href={SUMBER_P1.url} target="_blank" rel="noreferrer">{SUMBER_P1.nama}</a> tahun {TAHUN_P1}, yang disalin manual. Alamat layanannya dicocokkan dengan situs resmi pada {DIPERIKSA}. Halaman <button className="tautan rapat-t" onClick={() => keHal("siaga")}>Siaga</button> memakai aturan JKP dari <a href={SUMBER_JKP.url} target="_blank" rel="noreferrer">{SUMBER_JKP.nama}</a> dan porsi makanan dalam garis kemiskinan dari <a href={SUMBER_PANGAN.url} target="_blank" rel="noreferrer">{SUMBER_PANGAN.nama}</a>.</p>
      </section>
      <section className="blok">
        <h2>Bagaimana data dibersihkan?</h2>
        <p className="redup">Setiap kali data datang dari BPS, empat langkah ini dijalankan ulang otomatis.</p>
        <ol className="langkah-data">
          <li><h3>Diringkas</h3><p>{data.mutu.angka} angka dari {data.status.length} tabel, tahun {data.mutu.dari} sampai {data.mutu.sampai}.</p></li>
          <li><h3>Diperbaiki</h3><p>{data.mutu.bolong.length ? `Ada ${data.mutu.bolong.length} tahun yang kosong. Dibiarkan kosong, tidak diisi angka karangan.` : "Dicari tahun yang kosong di tengah data. Tidak ditemukan."}</p></li>
          <li><h3>Diubah</h3><p>Teks menjadi angka dan tahun. PDRB hanya diambil yang memakai harga berlaku.</p></li>
          <li><h3>Disamakan</h3><p>{data.mutu.nama.length ? `Nama wilayah dibuat seragam: ${data.mutu.nama.join(", ")}.` : "Nama wilayah sudah seragam."}</p></li>
        </ol>
      </section>
      <section className="blok">
        <h2>Metode yang dipakai</h2>
        <p className="redup">Mengikuti buku pegangan kuliah <i>Introduction to R for Business Intelligence</i> (Jay Gendron, 2016). Hitungannya dicocokkan dengan program R.</p>
        <div className="tabel-gulir"><table>
          <thead><tr><th>Bab</th><th>Metode</th><th>Dipakai untuk</th><th>Halaman</th></tr></thead>
          <tbody>{METODE.map(([b, m, u, h, n]) => <tr key={b}><td>{b}</td><td><b>{m}</b></td><td>{u}</td><td><button className="tautan rapat-t" onClick={() => keHal(h)}>{n}</button></td></tr>)}</tbody>
        </table></div>
      </section>
      {kabar.length > 0 && <section className="blok"><h2>Rilis terbaru BPS DIY</h2><ul className="kabar">{kabar.map((k) => <li key={k.judul}><time>{tanggal(k.tanggal)}</time>{k.tautan ? <a href={k.tautan} target="_blank" rel="noreferrer">{k.judul}</a> : <span>{k.judul}</span>}</li>)}</ul></section>}
      <section className="blok">
        <h2>Arti istilah</h2>
        <dl className="istilah">
          <div><dt>Garis kemiskinan</dt><dd>Biaya kebutuhan paling dasar, makanan dan bukan makanan, untuk satu orang selama sebulan.</dd></div>
          <div><dt>Upah minimum (UMK)</dt><dd>Upah terendah yang boleh dibayarkan perusahaan, ditetapkan gubernur untuk tiap kabupaten dan kota.</dd></div>
          <div><dt>Batas aman</dt><dd>1,5 kali garis kemiskinan. Di bawah itu, BPS dan Bank Dunia menyebutnya rentan miskin.</dd></div>
          <div><dt>Kedalaman kemiskinan (P1)</dt><dd>Seberapa jauh rata-rata pengeluaran warga miskin dari garis kemiskinan. Makin kecil, makin dekat mereka untuk keluar dari kemiskinan.</dd></div>
          <div><dt>Desil</dt><dd>Urutan kesejahteraan keluarga yang dibagi sepuluh. Desil 1 adalah 10% keluarga terbawah. Dipakai pemerintah untuk menentukan penerima bantuan.</dd></div>
          <div><dt>JKP</dt><dd>Jaminan Kehilangan Pekerjaan dari BPJS Ketenagakerjaan: uang tunai, info lowongan, dan pelatihan untuk pekerja yang kena PHK.</dd></div>
          <div><dt>Kelas menengah</dt><dd>Pengeluaran per orang 3,5 sampai 17 kali garis kemiskinan.</dd></div>
          <div><dt>Pengangguran</dt><dd>Orang yang mencari kerja tapi belum mendapatkannya, dibagi semua orang yang bekerja atau mencari kerja.</dd></div>
          <div><dt>Kualitas hidup (IPM)</dt><dd>Nilai 0 sampai 100 dari umur, pendidikan, dan pengeluaran warga. Makin tinggi makin baik.</dd></div>
          <div><dt>Ketimpangan (gini)</dt><dd>Nilai 0 sampai 1. Nol berarti pengeluaran semua orang sama, makin besar berarti makin timpang.</dd></div>
          <div><dt>Nilai ekonomi per orang</dt><dd>PDRB per kapita: nilai barang dan jasa yang dihasilkan wilayah itu dalam setahun, dibagi jumlah penduduk. Bukan gaji warga.</dd></div>
        </dl>
        <p className="catatan">Pembagian kelas mengikuti <a href="https://www.bps.go.id/id/news/2025/05/02/702/memahami-perbedaan-angka-kemiskinan-versibank-dunia-dan-bps.html" target="_blank" rel="noreferrer">penjelasan BPS</a>. Batas wilayah pada peta dari GADM. Ini proyek mata kuliah Business Intelligence, bukan layanan resmi BPS atau Pemda DIY.</p>
      </section>
    </>
  );
}
