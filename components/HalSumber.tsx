"use client";
import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import umk from "@/data/upah-minimum.json";
import { daftar, tanggal } from "@/lib/format";
import { useSitus } from "@/lib/konteks";
import { linkTabel } from "@/lib/tabel";
import type { Kabar } from "@/lib/bps";
import { Kepala } from "./Bagian";

export default function HalSumber() {
  const { data, memuat } = useSitus();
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
      </section>
      {kabar.length > 0 && <section className="blok"><h2>Rilis terbaru BPS DIY</h2><ul className="kabar">{kabar.map((k) => <li key={k.judul}><time>{tanggal(k.tanggal)}</time>{k.tautan ? <a href={k.tautan} target="_blank" rel="noreferrer">{k.judul}</a> : <span>{k.judul}</span>}</li>)}</ul></section>}
      <section className="blok">
        <h2>Arti istilah</h2>
        <dl className="istilah">
          <div><dt>Garis kemiskinan</dt><dd>Biaya kebutuhan paling dasar, makanan dan bukan makanan, untuk satu orang selama sebulan.</dd></div>
          <div><dt>Upah minimum (UMK)</dt><dd>Upah terendah yang boleh dibayarkan perusahaan, ditetapkan gubernur untuk tiap kabupaten dan kota.</dd></div>
          <div><dt>Batas aman</dt><dd>1,5 kali garis kemiskinan. Di bawah itu, BPS dan Bank Dunia menyebutnya rentan miskin.</dd></div>
          <div><dt>Kelas menengah</dt><dd>Pengeluaran per orang 3,5 sampai 17 kali garis kemiskinan.</dd></div>
          <div><dt>Pengangguran</dt><dd>Orang yang mencari kerja tapi belum mendapatkannya, dibagi semua orang yang bekerja atau mencari kerja.</dd></div>
        </dl>
        <p className="catatan">Pembagian kelas mengikuti <a href="https://www.bps.go.id/id/news/2025/05/02/702/memahami-perbedaan-angka-kemiskinan-versibank-dunia-dan-bps.html" target="_blank" rel="noreferrer">penjelasan BPS</a>. Batas wilayah pada peta dari GADM. Ini proyek mata kuliah Business Intelligence, bukan layanan resmi BPS atau Pemda DIY.</p>
      </section>
    </>
  );
}
