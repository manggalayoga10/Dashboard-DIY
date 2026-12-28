"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { akhir, kelasDari } from "./hitung";
import { WILAYAH, type Dataset, type Wilayah } from "./tabel";

export const HALAMAN = ["cukup", "waktu", "warga", "pola", "tebak", "gubernur", "jelajah", "sumber"] as const;
export type Halaman = (typeof HALAMAN)[number];
export type SumberGaji = "umk" | "umk2" | "upah" | "sendiri";
export type DataSitus = Dataset & { sebab?: string | null };

type Isi = {
  data: DataSitus; memuat: boolean;
  hal: Halaman; keHal: (h: Halaman) => void;
  wilayah: Wilayah; setWilayah: (w: Wilayah) => void;
  orang: number; setOrang: (n: number) => void;
  sumberGaji: SumberGaji; setSumberGaji: (s: SumberGaji) => void;
  gajiSendiri: number; setGajiSendiri: (n: number) => void;
};
const Ctx = createContext<Isi | null>(null);

export function Penyedia({ awal, children }: { awal: DataSitus; children: ReactNode }) {
  const [data, setData] = useState(awal);
  const [memuat, setMemuat] = useState(true);
  const [hal, setHal] = useState<Halaman>("cukup");
  const [wilayah, setWilayah] = useState<Wilayah>("Kota Yogyakarta");
  const [orang, setOrang] = useState(4);
  const [sumberGaji, setSumberGaji] = useState<SumberGaji>("umk");
  const [gajiSendiri, setGaji] = useState(3_000_000);
  const [siap, setSiap] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const h = q.get("h") as Halaman; if (HALAMAN.includes(h)) setHal(h);
    const w = q.get("wilayah") as Wilayah; if (WILAYAH.includes(w)) setWilayah(w);
    const o = Number(q.get("orang")); if (o >= 1 && o <= 10) setOrang(Math.round(o));
    const g = Number(q.get("gaji")); if (g >= 100_000 && g <= 100_000_000) { setGaji(g); setSumberGaji("sendiri"); }
    const s = q.get("sumber"); if (s === "umk2" || s === "upah") setSumberGaji(s);
    setSiap(true);
    fetch("/api/data").then((r) => (r.ok ? r.json() : Promise.reject())).then(setData).catch(() => {}).finally(() => setMemuat(false));
  }, []);

  // Tautan selalu mencerminkan pilihan, jadi hasilnya bisa dibagikan.
  useEffect(() => {
    if (!siap) return;
    const q = new URLSearchParams({ h: hal, wilayah, orang: String(orang) });
    if (sumberGaji === "sendiri") q.set("gaji", String(gajiSendiri)); else if (sumberGaji !== "umk") q.set("sumber", sumberGaji);
    history.replaceState(null, "", `?${q}`);
  }, [siap, hal, wilayah, orang, sumberGaji, gajiSendiri]);

  const keHal = useCallback((h: Halaman) => { setHal(h); document.getElementById("lembar")?.scrollTo({ top: 0 }); }, []);
  const setGajiSendiri = useCallback((n: number) => { setGaji(n); setSumberGaji("sendiri"); }, []);
  const isi = useMemo(() => ({ data, memuat, hal, keHal, wilayah, setWilayah, orang, setOrang, sumberGaji, setSumberGaji, gajiSendiri, setGajiSendiri }),
    [data, memuat, hal, keHal, wilayah, orang, sumberGaji, gajiSendiri, setGajiSendiri]);
  return <Ctx.Provider value={isi}>{children}</Ctx.Provider>;
}

export function useSitus() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSitus dipakai di luar Penyedia");
  return c;
}

/** Penghasilan rumah tangga sebulan di suatu wilayah, menurut pilihan pengguna. */
export function gajiDi(s: Pick<Isi, "data" | "sumberGaji" | "gajiSendiri">, w: Wilayah) {
  const umk = akhir(s.data.seri.umk[w])[1];
  return s.sumberGaji === "umk" ? umk : s.sumberGaji === "umk2" ? umk * 2 : s.sumberGaji === "upah" ? akhir(s.data.seri.upah[w])[1] : s.gajiSendiri;
}

export function posisi(s: Pick<Isi, "data" | "sumberGaji" | "gajiSendiri" | "orang">, w: Wilayah) {
  const gaji = gajiDi(s, w);
  const [thGk, gk] = akhir(s.data.seri.gk[w]);
  const per = gaji / s.orang;
  const rasio = per / gk;
  return { gaji, gk, thGk, per, rasio, kelas: kelasDari(rasio) };
}
