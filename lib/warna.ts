/** Urutan ini sudah diuji untuk mata buta warna (warna yang bersebelahan). Jangan diacak. */
export const SERI = ["#474a9c", "#d05f3a", "#00917f", "#b08516", "#a24fa8"] as const;
/** Nila untuk upah dan hal yang bisa diatur, bata untuk kebutuhan dan kemiskinan. */
export const UPAH = SERI[0], BUTUH = SERI[1];
/** Pecahan rupiah dengan warna uang kertasnya. */
export const PECAHAN: [nilai: number, warna: string][] = [
  [100_000, "#d9714f"], [50_000, "#4a6fc0"], [20_000, "#2a9480"], [10_000, "#8a63b5"], [5_000, "#b08032"], [2_000, "#767b90"], [1_000, "#7f8a3a"],
];
