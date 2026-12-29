/** Urutan ini sudah diuji untuk mata buta warna (warna yang bersebelahan). Jangan diacak. */
export const SERI = ["#5a49dd", "#d9456b", "#c27c06", "#0e9488", "#b14fc4"] as const;
/** Ungu untuk upah dan hal yang bisa diatur, merah muda untuk kebutuhan dan kemiskinan. */
export const UPAH = SERI[0], BUTUH = SERI[1];
/** Pecahan rupiah dengan warna uang kertasnya. */
export const PECAHAN: [nilai: number, warna: string][] = [
  [100_000, "#d9456b"], [50_000, "#3f7be0"], [20_000, "#1a9e86"], [10_000, "#8b5bd6"], [5_000, "#b9770a"], [2_000, "#737a92"], [1_000, "#7f8a3a"],
];
