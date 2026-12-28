/** Urutan ini sudah diuji untuk mata buta warna (warna yang bersebelahan). Jangan diacak. */
export const SERI = ["#1d55b0", "#cf3350", "#c98500", "#8a56c2", "#12936f"] as const;
/** Biru untuk upah dan hal yang bisa diatur, merah untuk kebutuhan dan kemiskinan. */
export const UPAH = SERI[0], BUTUH = SERI[1];
/** Pecahan rupiah dengan warna uang kertasnya. */
export const PECAHAN: [nilai: number, warna: string][] = [
  [100_000, "#cf3350"], [50_000, "#1d55b0"], [20_000, "#12936f"], [10_000, "#8a56c2"], [5_000, "#a86a12"], [2_000, "#6b7488"], [1_000, "#7f8a3a"],
];
