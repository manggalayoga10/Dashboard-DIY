"use client";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { Hourglass, Waypoints, Landmark, Pencil, Presentation, Search, FileCheck2, Users, Wallet, type LucideIcon } from "lucide-react";
import { Penyedia, useSitus, type DataSitus, type Halaman } from "@/lib/konteks";
import HalCukup from "./HalCukup";
import HalWaktu from "./HalWaktu";
import HalWarga from "./HalWarga";
import HalPola from "./HalPola";
import HalTebak from "./HalTebak";
import HalGubernur from "./HalGubernur";
import HalJelajah from "./HalJelajah";
import HalSumber from "./HalSumber";
import Presentasi from "./Presentasi";

const MENU: { h: Halaman; nama: string; ikon: LucideIcon; isi: () => React.ReactNode }[] = [
  { h: "cukup", nama: "Cukupkah?", ikon: Wallet, isi: HalCukup },
  { h: "waktu", nama: "Mesin Waktu", ikon: Hourglass, isi: HalWaktu },
  { h: "warga", nama: "100 Warga", ikon: Users, isi: HalWarga },
  { h: "pola", nama: "Pola Tersembunyi", ikon: Waypoints, isi: HalPola },
  { h: "tebak", nama: "Tebak Data", ikon: Pencil, isi: HalTebak },
  { h: "gubernur", nama: "Kursi Gubernur", ikon: Landmark, isi: HalGubernur },
  { h: "jelajah", nama: "Jelajah BPS", ikon: Search, isi: HalJelajah },
  { h: "sumber", nama: "Sumber Data", ikon: FileCheck2, isi: HalSumber },
];

function StatusData() {
  const { data, memuat, keHal } = useSitus();
  const n = data.status.filter((s) => s.asal === "langsung").length, total = data.status.length;
  const K = 2 * Math.PI * 14;
  return (
    <button className="status" onClick={() => keHal("sumber")}>
      <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden><circle cx="18" cy="18" r="14" className="cincin-latar" /><circle cx="18" cy="18" r="14" className="cincin-isi" strokeDasharray={`${(n / total) * K} ${K}`} transform="rotate(-90 18 18)" /></svg>
      <span><b>{memuat ? "Menghubungi BPS…" : n ? `${n} dari ${total} tabel langsung` : "Data BPS tersimpan"}</b><small>{n ? "dari API BPS" : "salinan Desember 2026"}</small></span>
    </button>
  );
}

function Rangka() {
  const { hal, keHal } = useSitus();
  const [tampil, setTampil] = useState(false);
  const tutup = useCallback(() => setTampil(false), []);
  // Di layar kecil menu berupa baris yang bisa digeser, jadi tab aktif dibawa ke tengah.
  useEffect(() => { document.querySelector(".sisi [aria-current]")?.scrollIntoView({ inline: "center", block: "nearest" }); }, [hal]);
  const Isi = MENU.find((m) => m.h === hal)!.isi;
  return (
    <div className="rangka">
      <nav className="sisi" aria-label="Menu utama">
        <div className="merek">
          <svg width="38" height="38" viewBox="0 0 38 38" aria-hidden><rect width="38" height="38" rx="10" fill="#fff" fillOpacity=".12" /><path d="M19 5 33 19 19 33 5 19Z" fill="#fff" /><path d="M19 12.5 25.5 19 19 25.5 12.5 19Z" fill="#0c3b2e" /></svg>
          <div><b>Jogja Cukup?</b><span>Cek hidup layak di DIY</span></div>
        </div>
        <ul>{MENU.map((m) => (
          <li key={m.h}><button aria-current={m.h === hal ? "page" : undefined} onClick={() => keHal(m.h)}>
            {m.h === hal && <motion.span layoutId="tab" className="tab" transition={{ type: "spring", stiffness: 380, damping: 34 }} />}
            <m.ikon size={18} aria-hidden /><span>{m.nama}</span></button></li>))}</ul>
        <div className="sisi-bawah"><StatusData />
          <button className="mulai" onClick={() => setTampil(true)}><Presentation size={18} aria-hidden />Mode presentasi</button></div>
      </nav>
      <main id="lembar" className={tampil ? "sedang-tampil" : ""}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={hal} className="halaman" initial={{ opacity: 0, y: 10, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none", transform: "none" } }} exit={{ opacity: 0, filter: "blur(6px)" }} transition={{ duration: 0.22 }}><Isi /></motion.div>
        </AnimatePresence>
      </main>
      <AnimatePresence>{tampil && <Presentasi tutup={tutup} />}</AnimatePresence>
    </div>
  );
}

export default function Aplikasi({ awal }: { awal: DataSitus }) {
  return <MotionConfig reducedMotion="user"><Penyedia awal={awal}><Rangka /></Penyedia></MotionConfig>;
}
