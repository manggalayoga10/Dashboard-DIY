const id = (d: number) => new Intl.NumberFormat("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });
export const angka = (n: number, d = 0) => id(d).format(n);
export const rp = (n: number) => `Rp${angka(Math.round(n))}`;
export const rpRingkas = (n: number) =>
  Math.abs(n) >= 1e6 ? `Rp${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(n / 1e6)} juta`
  : `Rp${angka(Math.round(n / 1000))} ribu`;
/** Geser logaritmik 0 sampai 1000. Tombol panah selalu pindah minimal satu langkah pembulatan. */
export function geserLog(min: number, max: number, langkah: (n: number) => number) {
  const a = Math.log(min), b = Math.log(max), batas = (n: number) => Math.min(max, Math.max(min, n));
  const ke = (n: number) => ((Math.log(batas(n)) - a) / (b - a)) * 1000;
  const dari = (v: number, kini: number) => {
    const n = Math.exp(a + (v / 1000) * (b - a)), l = langkah(n), h = batas(Math.round(n / l) * l);
    return h === kini && Math.abs(v - ke(kini)) > 1e-6 ? batas(kini + Math.sign(v - ke(kini)) * l) : h;
  };
  return { ke, dari };
}
export const persen = (n: number, d = 1) => `${angka(n * 100, d)}%`;
export const kali = (n: number) => `${angka(n, n < 10 ? 2 : 1)}×`;
export const daftar = (x: string[]) => (x.length < 2 ? x.join("") : `${x.slice(0, -1).join(", ")} dan ${x[x.length - 1]}`);
export const tanggal = (s: string) => {
  const d = new Date(s);
  return Number.isNaN(+d) ? s : d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });
};
