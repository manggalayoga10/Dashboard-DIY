"use client";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { Hourglass, Waypoints, Landmark, Menu, Pencil, Presentation, Search, FileCheck2, Users, Wallet, X, type LucideIcon } from "lucide-react";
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
  return (
    <p className="status"><span className={`asal ${n ? "langsung" : ""}`}>{memuat ? "Menghubungi BPS…" : n ? `${n} dari ${total} tabel sedang diambil langsung dari BPS.` : "Angka memakai salinan data BPS Desember 2026."}</span>{" "}
      <button className="tautan" onClick={() => keHal("sumber")}>Lihat sumber data</button></p>
  );
}

function Rangka() {
  const { hal, keHal } = useSitus();
  const [tampil, setTampil] = useState(false);
  const [menu, setMenu] = useState(false);
  const tutup = useCallback(() => setTampil(false), []);
  useEffect(() => { setMenu(false); }, [hal]);
  useEffect(() => {
    if (!menu) return;
    const f = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(false); document.getElementById("tombol-menu")?.focus(); } };
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  }, [menu]);
  const kini = MENU.find((m) => m.h === hal)!, Isi = kini.isi;
  return (
    <div className="rangka">
      <header className="atas">
        <button className="merek" onClick={() => keHal("cukup")} aria-label="Jogja Cukup?, ke halaman pertama">
          <svg width="34" height="34" viewBox="0 0 38 38" aria-hidden><rect width="38" height="38" rx="7" fill="#ffd02e" /><path d="M6 11.5h26" stroke="#16224a" strokeWidth="2.6" strokeDasharray="5.2 3.2" /><path d="M10 17h18v4H10z" fill="#1d55b0" /><path d="M10 22.5h18v4H10zM10 28h18v4H10z" fill="#cf3350" /></svg>
          <b>Jogja Cukup?</b>
        </button>
        <button id="tombol-menu" className="buka-menu" aria-expanded={menu} aria-controls="menu-utama" onClick={() => setMenu(!menu)}>{menu ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}Menu</button>
        <nav id="menu-utama" className={menu ? "menu terbuka" : "menu"} aria-label="Menu utama">
          <ul>{MENU.map((m) => (
            <li key={m.h}><button aria-current={m.h === hal ? "page" : undefined} onClick={() => { keHal(m.h); setMenu(false); }}>
              <m.ikon size={18} aria-hidden /><span>{m.nama}</span>
              {m.h === hal && <motion.i layoutId="tab" className="tab" transition={{ type: "spring", stiffness: 380, damping: 34 }} />}</button></li>))}</ul>
          <button className="mulai" onClick={() => { setMenu(false); setTampil(true); }}><Presentation size={17} aria-hidden />Mode presentasi</button>
        </nav>
      </header>
      <main id="lembar" className={tampil ? "sedang-tampil" : ""}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={hal} className="halaman" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.14 }}><Isi /></motion.div>
        </AnimatePresence>
        {hal !== "sumber" && <footer className="kaki"><StatusData /></footer>}
      </main>
      <AnimatePresence>{tampil && <Presentasi tutup={tutup} />}</AnimatePresence>
    </div>
  );
}

export default function Aplikasi({ awal }: { awal: DataSitus }) {
  return <MotionConfig reducedMotion="user"><Penyedia awal={awal}><Rangka /></Penyedia></MotionConfig>;
}
