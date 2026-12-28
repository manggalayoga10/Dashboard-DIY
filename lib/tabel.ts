export const WILAYAH = ["Kota Yogyakarta", "Sleman", "Bantul", "Kulon Progo", "Gunungkidul"] as const;
export type Wilayah = (typeof WILAYAH)[number];
export type WilayahDIY = Wilayah | "DIY";

/** Satu baris tabel BPS: [baris, rincian, tahun, periode, nilai] */
export type Baris = [string, string, number, string, number];
export type Tabel = { id: string; judul: string; satuan: string; baris: Baris[]; catatan?: string };

export type Kode = "p0" | "jml" | "gk" | "umk" | "tpt" | "upah" | "ipm" | "gini" | "pdrb";
export type Titik = [number, number];
export type Seri = Partial<Record<WilayahDIY, Titik[]>>;

export const TABEL_INTI: Record<Kode, { id: string; nama: string; rincian?: string }> = {
  p0: { id: "142", nama: "Persentase penduduk miskin" },
  jml: { id: "134", nama: "Jumlah penduduk miskin" },
  gk: { id: "168", nama: "Garis kemiskinan" },
  umk: { id: "272", nama: "Upah minimum" },
  tpt: { id: "291", nama: "Tingkat pengangguran" },
  upah: { id: "695", nama: "Rata-rata gaji buruh" },
  ipm: { id: "524", nama: "Indeks Pembangunan Manusia" },
  gini: { id: "333", nama: "Ketimpangan (rasio gini)" },
  pdrb: { id: "374", nama: "Nilai ekonomi per orang", rincian: "Harga Berlaku" },
};

export type StatusTabel = { kode: Kode; id: string; nama: string; asal: "langsung" | "cadangan"; terbaru: number; judul: string };
export type Dataset = {
  asal: "langsung" | "campuran" | "cadangan";
  waktu: string | null;
  seri: Record<Kode, Seri>;
  status: StatusTabel[];
  /** tahun UMK yang berasal dari keputusan gubernur, bukan dari API BPS */
  umkNonBps: number[];
  /** ringkasan pembersihan data: summarize, fix, convert, adapt */
  mutu: { angka: number; dari: number; sampai: number; bolong: string[]; nama: string[] };
};

export function normalWilayah(nama: string): WilayahDIY | null {
  const n = nama.toLowerCase().replace(/kabupaten|kab\.|provinsi|<[^>]+>/g, "").replace(/[^a-z]/g, "");
  const peta: Record<string, WilayahDIY> = {
    kulonprogo: "Kulon Progo", bantul: "Bantul", gunungkidul: "Gunungkidul", sleman: "Sleman",
    kotayogyakarta: "Kota Yogyakarta", yogyakarta: "Kota Yogyakarta",
    diyogyakarta: "DIY", daerahistimewayogyakarta: "DIY", diy: "DIY", jumlah: "DIY",
  };
  return peta[n] ?? null;
}

export function linkTabel(id: string) {
  const kode = typeof btoa === "function" ? btoa(`${id}#2`) : Buffer.from(`${id}#2`).toString("base64");
  return `https://yogyakarta.bps.go.id/id/statistics-table/2/${kode}/`;
}
