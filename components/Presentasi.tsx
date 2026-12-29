"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { akhir, balapan } from "@/lib/hitung";
import { daftar, persen, rp } from "@/lib/format";
import { useSitus, type Halaman, type SumberGaji } from "@/lib/konteks";
import { WILAYAH, type Wilayah } from "@/lib/tabel";

type Langkah = { hal: Halaman; judul: string; teks: string; w?: Wilayah; orang?: number; gaji?: SumberGaji };

export default function Presentasi({ tutup }: { tutup: () => void }) {
  const s = useSitus();
  const [i, setI] = useState(0);
  const { umk, gk, p0 } = s.data.seri;
  const kota: Wilayah = "Kota Yogyakarta";
  const [thU, u] = akhir(umk[kota]), g = akhir(gk[kota])[1], b = balapan(umk[kota]!, gk[kota]!);
  const kalah = WILAYAH.filter((w) => { const x = balapan(umk[w]!, gk[w]!); return x.b > x.a; });
  const langkah: Langkah[] = [
    { hal: "cukup", w: kota, orang: 4, gaji: "umk", judul: "Mulai dari satu keluarga", teks: `Satu upah minimum ${kota} ${thU} dibagi empat orang menjadi ${rp(u / 4)} per orang. Garis kemiskinannya ${rp(g)}, jadi ${u / 4 < g ? "belum cukup" : "sudah lewat"}.` },
    { hal: "cukup", w: kota, orang: 4, gaji: "umk2", judul: "Kalau dua orang bekerja", teks: "Dengan dua upah minimum, tumpukan uang tiap orang di keluarga yang sama jadi dua kali lipat. Coba ganti dengan penghasilan dari penonton." },
    { hal: "langkah", w: kota, orang: 4, gaji: "umk", judul: "Lalu harus bagaimana?", teks: "Setiap keadaan punya langkahnya sendiri. Bandingkan pilihan Miskin dengan Atas: yang satu mencari bantuan dan pekerjaan, yang lain membuka pintunya." },
    { hal: "siaga", w: kota, orang: 4, gaji: "umk", judul: "Kalau musibah datang", teks: "Tanya penonton: berapa bulan tabunganmu cukup kalau besok kena PHK? Isi angkanya, lalu nyalakan JKP dan lihat bedanya." },
    { hal: "waktu", w: kota, orang: 4, judul: "Lihat ke depan", teks: `Sejak ${b.dari}, kebutuhan dasar di kota naik ${persen(b.b)} dan upah naik ${persen(b.a)}. ${kalah.length === 1 ? `Hanya di ${kalah[0]} kebutuhan naik lebih cepat dari upah.` : kalah.length ? `Hal serupa terjadi di ${daftar(kalah)}.` : "Upah masih menang di semua wilayah."}` },
    { hal: "warga", judul: "Bayangkan 100 orang", teks: `Sekarang ${Math.round(akhir(p0.DIY)[1])} dari 100 warga DIY hidup miskin. Tekan Putar untuk melihat perjalanannya, termasuk saat pandemi.` },
    { hal: "pola", judul: "Pola yang mengejutkan", teks: "Tanya penonton: apakah wilayah miskin lebih banyak penganggurnya? Lihat titik-titiknya, lalu ingatkan bahwa berhubungan belum tentu menjadi sebab." },
    { hal: "tebak", judul: "Giliran penonton menebak", teks: "Minta satu orang maju dan menggambar tebakannya, lalu buka jawabannya." },
    { hal: "gubernur", judul: "Dari angka ke keputusan", teks: "Coba tiga cara membagi bantuan. Kemiskinan DIY turun sama besar, tetapi jurang antarwilayah berbeda jauh." },
    { hal: "jelajah", judul: "Bukan data mati", teks: "Minta penonton menyebut satu topik, lalu cari tabelnya langsung di BPS." },
  ];
  const { keHal, setWilayah, setOrang, setSumberGaji } = s;
  const l = langkah[i];
  useEffect(() => {
    keHal(l.hal); if (l.w) setWilayah(l.w); if (l.orang) setOrang(l.orang); if (l.gaji) setSumberGaji(l.gaji);
    // hanya saat langkah berganti, supaya presenter tetap bebas mengubah isian
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "Escape") return tutup();
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") setI((n) => Math.min(langkah.length - 1, n + 1));
      if (e.key === "ArrowLeft" || e.key === "PageUp") setI((n) => Math.max(0, n - 1));
    };
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  }, [langkah.length, tutup]);
  return (
    <motion.aside className="presentasi" aria-label="Mode presentasi" initial={{ y: 120 }} animate={{ y: 0 }} exit={{ y: 160 }} transition={{ type: "spring", stiffness: 220, damping: 26 }}>
      <div aria-live="polite"><h2>{l.judul}</h2><p>{l.teks}</p></div>
      <div className="aksi">
        <span>{i + 1}/{langkah.length}</span>
        <button aria-label="Sebelumnya" disabled={!i} onClick={() => setI(i - 1)}><ArrowLeft size={18} /></button>
        <button aria-label="Berikutnya" disabled={i === langkah.length - 1} onClick={() => setI(i + 1)}><ArrowRight size={18} /></button>
        <button aria-label="Tutup mode presentasi" onClick={tutup}><X size={18} /></button>
      </div>
    </motion.aside>
  );
}
