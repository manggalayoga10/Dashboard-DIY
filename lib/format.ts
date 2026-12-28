const id = (d: number) => new Intl.NumberFormat("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });
export const angka = (n: number, d = 0) => id(d).format(n);
export const rp = (n: number) => `Rp${angka(Math.round(n))}`;
export const rpRingkas = (n: number) =>
  Math.abs(n) >= 1e6 ? `Rp${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(n / 1e6)} juta`
  : `Rp${angka(Math.round(n / 1000))} ribu`;
export const persen = (n: number, d = 1) => `${angka(n * 100, d)}%`;
export const kali = (n: number) => `${angka(n, n < 10 ? 2 : 1)}×`;
export const daftar = (x: string[]) => (x.length < 2 ? x.join("") : `${x.slice(0, -1).join(", ")} dan ${x[x.length - 1]}`);
export const tanggal = (s: string) => {
  const d = new Date(s);
  return Number.isNaN(+d) ? s : d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });
};
