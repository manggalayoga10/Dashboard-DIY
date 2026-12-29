import { angka } from "./format.ts";
import { rencana, type Langkah } from "./langkah.ts";
import type { Wilayah } from "./tabel.ts";

export type Musibah = "phk" | "sakit" | "sepi" | "harga" | "biaya";
export type RumahTangga = {
  gaji: number; gk: number; orang: number; tabungan: number; belanja: number;
  kena: Musibah[];
  /** bagian penghasilan rumah tangga dari orang yang kena PHK atau sakit, 0 sampai 1 */
  bagian: number;
  minggu: number; turun: number; naik: number; biaya: number; obat: number;
  /** terdaftar Jaminan Kehilangan Pekerjaan, dan BPJS Kesehatan keluarga aktif */
  jkp: boolean; bpjs: boolean;
};

/** Porsi makanan dalam garis kemiskinan DIY, Maret 2026 (BPS, dikutip Bank Indonesia). */
export const PORSI_PANGAN = 0.7302;
export const SUMBER_PANGAN = { nama: "Laporan Perekonomian DIY Agustus 2026, Bank Indonesia", url: "https://www.bi.go.id/id/publikasi/laporan/lpp/Documents/Laporan%20Perekonomian%20Daerah%20Istimewa%20Yogyakarta_Agustus%202026.pdf" };
/** PP 6/2025: 60% upah, upah dihitung paling tinggi Rp5 juta, paling lama 6 bulan. */
export const JKP = { bagian: 0.6, batas: 5_000_000, bulan: 6 };
export const SUMBER_JKP = { nama: "BPJS Ketenagakerjaan", url: "https://www.bpjsketenagakerjaan.go.id/berita/29347/Korban-PHK-Dapat-60-persen-Gaji-Selama-6-Bulan,-Ini-Kata-Bos-BPJS-Ketenagakerjaan" };
export const HORIZON = 12;
const MINGGU_SEBULAN = 52 / 12;

export type Bulan = { bulan: number; butuh: number; gaji: number; jkp: number; tabungan: number; kurang: number; sisa: number };

/** Uang masuk dan kebutuhan pada bulan ke-t, sebelum memakai tabungan. */
function arus(k: RumahTangga, t: number) {
  const ada = (m: Musibah) => k.kena.includes(m);
  // saat sakit, penghasilan orang itu hilang sebanyak minggu ia tidak bekerja di bulan tersebut
  const sakit = ada("sakit") ? Math.min(1, Math.max(0, k.minggu / MINGGU_SEBULAN - (t - 1))) : 0;
  const hilang = k.bagian * (ada("phk") ? 1 : sakit);
  const gaji = k.gaji * (1 - hilang) * (ada("sepi") ? 1 - k.turun : 1);
  const jkp = ada("phk") && k.jkp && t <= JKP.bulan ? JKP.bagian * Math.min(JKP.batas, k.gaji * k.bagian) : 0;
  const butuh = k.belanja * (ada("harga") ? 1 + PORSI_PANGAN * k.naik : 1);
  return { gaji, jkp, butuh };
}

/** Biaya sekali bayar yang langsung mengurangi tabungan di hari pertama. */
export const biayaAwal = (k: RumahTangga) => (k.kena.includes("biaya") ? k.biaya : 0) + (k.kena.includes("sakit") && !k.bpjs ? k.obat : 0);

export function simulasi(k: RumahTangga): { bulan: Bulan[]; tahan: number; kurangAwal: number } {
  const awal = biayaAwal(k);
  let sisa = Math.max(0, k.tabungan - awal), tahan = Infinity;
  const kurangAwal = Math.max(0, awal - k.tabungan);
  if (kurangAwal > 0) tahan = 0;
  const bulan: Bulan[] = [];
  for (let t = 1; t <= HORIZON; t++) {
    const { gaji, jkp, butuh } = arus(k, t);
    const selisih = butuh - gaji - jkp;
    const ambil = Math.min(sisa, Math.max(0, selisih)), kurang = Math.max(0, selisih - ambil);
    if (kurang > 0.5 && tahan === Infinity) tahan = t - 1 + sisa / selisih;
    sisa += selisih < 0 ? -selisih : -ambil;
    const dariGaji = Math.min(gaji, butuh);
    bulan.push({ bulan: t, butuh, gaji: dariGaji, jkp: Math.min(jkp, butuh - dariGaji), tabungan: ambil, kurang, sisa });
  }
  return { bulan, tahan, kurangAwal };
}

/** Tabungan awal paling kecil supaya tidak ada kekurangan sampai akhir bulan ke-n. */
export function tabunganPerlu(k: RumahTangga, n: number): number {
  let saldo = 0, terendah = 0;
  for (let t = 1; t <= n; t++) { const a = arus(k, t); saldo += a.gaji + a.jkp - a.butuh; terendah = Math.min(terendah, saldo); }
  return biayaAwal(k) - terendah;
}

/** 0,97 bulan menjadi "29 hari", 2,5 bulan menjadi "2 bulan 15 hari". Sebulan dihitung 30 hari. */
export function lama(tahan: number): string {
  if (tahan > HORIZON) return "lebih dari setahun";
  const hari = Math.floor(tahan * 30 + 1e-6), b = Math.floor(hari / 30), h = hari % 30;
  return [b && `${angka(b)} bulan`, h && `${h} hari`].filter(Boolean).join(" ") || "0 hari";
}

/** Rasio penghasilan per orang terhadap garis kemiskinan di bulan pertama setelah musibah. */
export function rasioSesudah(k: RumahTangga) {
  const a = arus(k, 1), gk = k.gk * (k.kena.includes("harga") ? 1 + PORSI_PANGAN * k.naik : 1);
  return { per: (a.gaji + a.jkp) / k.orang, rasio: (a.gaji + a.jkp) / k.orang / gk };
}

export type Ubahan = { id: string; nama: string; tahan: number; kini?: boolean };
/** Satu perubahan dicoba bergantian, supaya terlihat mana yang paling memperpanjang waktu. */
export function perbandingan(k: RumahTangga): Ubahan[] {
  const h = (id: string, nama: string, u: Partial<RumahTangga>): Ubahan => ({ id, nama, tahan: simulasi({ ...k, ...u }).tahan });
  const x: Ubahan[] = [{ ...h("kini", "Keadaan sekarang", {}), kini: true }];
  if (k.kena.includes("phk")) x.push(k.jkp ? h("jkp", "Kalau JKP tidak diurus", { jkp: false }) : h("jkp", "Punya JKP dan mengurusnya", { jkp: true }));
  if (k.kena.includes("sakit")) x.push(k.bpjs ? h("bpjs", "Kalau BPJS Kesehatan mati", { bpjs: false }) : h("bpjs", "BPJS Kesehatan aktif", { bpjs: true }));
  x.push(h("hemat", "Belanja dikurangi 10%", { belanja: k.belanja * 0.9 }));
  x.push({ id: "tabung", nama: "Tabungan ditambah sebulan belanja", tahan: simulasi({ ...k, tabungan: k.tabungan + k.belanja }).tahan });
  // semua yang menambah waktu dikerjakan sekaligus
  const gabung = h("gabung", "Semuanya sekaligus", { jkp: true, bpjs: true, belanja: k.belanja * 0.9, tabungan: k.tabungan + k.belanja });
  if (gabung.tahan > Math.max(...x.map((y) => y.tahan))) x.push(gabung);
  return x.sort((a, b) => b.tahan - a.tahan || Number(!!b.kini) - Number(!!a.kini));
}

export type Urusan = Langkah & { kapan: 0 | 1 | 2; tenggat?: string };
export const KAPAN = ["Hari ini", "Minggu ini", "Setelah itu"] as const;

const BPJSTK = "https://www.bpjsketenagakerjaan.go.id/";
/** Yang perlu diurus untuk musibah yang dipilih, berurutan dari yang paling mendesak. */
export function urusan(kena: Musibah[], w: Wilayah, jatuhMiskin: boolean): Urusan[] {
  const miskin = rencana("Miskin", w, 0).langkah, rentan = rencana("Rentan", w, 0).langkah;
  const dari = (id: string, kapan: 0 | 1 | 2): Urusan => ({ ...[...miskin, ...rentan].find((l) => l.id === id)!, kapan });
  const per: Record<Musibah, Urusan[]> = {
    phk: [
      { id: "surat-phk", kapan: 0, jenis: "lindung", judul: "Minta surat PHK, jangan tanda tangan surat mundur", isi: "Orang yang mengundurkan diri tidak bisa memakai Jaminan Kehilangan Pekerjaan (JKP). Minta juga tanda terima laporan PHK dari dinas tenaga kerja, karena surat itu dipakai untuk semua urusan berikutnya." },
      { id: "jkp", kapan: 1, jenis: "bantuan", judul: "Ajukan JKP: 60% upah selama 6 bulan", isi: "Upah yang dihitung paling tinggi Rp5 juta. Syaratnya kantor mendaftarkanmu dan iurannya minimal 12 bulan dalam 24 bulan terakhir. Kamu juga mendapat info lowongan dan pelatihan.", siapkan: "Bukti PHK, KTP, nomor rekening, dan akun SIAPkerja", tenggat: "Paling lambat 6 bulan sejak PHK", layanan: "Ajukan di SIAPkerja", url: "https://siapkerja.kemnaker.go.id/", juga: { nama: "Cara klaim JKP dan JHT", url: `${BPJSTK}cara-klaim.html` } },
      { id: "jkn-phk", kapan: 1, jenis: "kesehatan", judul: "Laporkan PHK supaya BPJS Kesehatan tetap jalan", isi: "Kamu dan keluarga tetap dijamin paling lama 6 bulan tanpa membayar iuran, asal bukti PHK diserahkan ke BPJS Kesehatan. Setelah itu, kalau belum bekerja dan tidak mampu membayar, minta dinas sosial mengusulkanmu sebagai penerima bantuan iuran.", siapkan: "Bukti PHK dan tanda terima laporan dari dinas tenaga kerja", layanan: "BPJS Kesehatan", url: "https://www.bpjs-kesehatan.go.id/" },
      dari("loker", 2), dari("sibukin", 2),
    ],
    sakit: [
      { id: "jkn-aktif", kapan: 0, jenis: "kesehatan", judul: "Cek BPJS Kesehatan masih aktif", isi: "Tanyakan lewat WhatsApp 08118165165. Kalau gawat darurat, langsung ke IGD rumah sakit terdekat tanpa surat rujukan.", siapkan: "KTP dan kartu keluarga", layanan: "BPJS Kesehatan", url: "https://www.bpjs-kesehatan.go.id/" },
      { id: "jamkesos", kapan: 1, jenis: "bantuan", judul: "Kartu tidak bisa dipakai? Tanya Jamkesos DIY", isi: "Pemda DIY punya jaminan untuk warga miskin ber-KTP DIY yang belum punya atau tidak bisa memakai BPJS Kesehatan. Suratnya diurus berurutan: RT/RW, kalurahan, lalu dinas sosial.", siapkan: "KTP, kartu keluarga, surat rujukan, surat keterangan tidak mampu, dan rekomendasi dinas sosial", layanan: "Jamkesos DIY", url: "https://jamkesos.jogjaprov.go.id/" },
      { id: "jkk", kapan: 1, jenis: "lindung", judul: "Sakitnya karena kerja? Laporkan sebagai kecelakaan kerja", isi: "Peserta BPJS Ketenagakerjaan, termasuk yang mendaftar sendiri, bisa mendapat biaya perawatan dan pengganti upah selama tidak bisa bekerja.", siapkan: "Kartu peserta, KTP, dan kronologi kejadian", layanan: "Cara klaim", url: `${BPJSTK}cara-klaim.html` },
    ],
    sepi: [
      { id: "bank", kapan: 1, jenis: "lindung", judul: "Punya cicilan? Temui bank sebelum menunggak", isi: "Bank bisa mempertimbangkan bunga lebih ringan atau waktu lebih panjang untuk peminjam yang usahanya masih punya harapan. Kalau buntu, tanyakan ke OJK lewat telepon 157.", siapkan: "Catatan penjualan dan daftar cicilan", layanan: "Kontak OJK 157", url: "https://kontak157.ojk.go.id/" },
      { id: "panen", kapan: 0, jenis: "usaha", judul: "Gagal panen? Lapor selagi rusaknya terlihat", isi: "Hubungi penyuluh pertanian supaya kerusakannya diperiksa dan dicatat. Tanyakan bantuan benih dan asuransi padi. Kuota asuransi tidak selalu tersedia di DIY, jadi pastikan dulu.", siapkan: "Foto lahan, luas lahan, dan nama kelompok tani", layanan: "Dinas Pertanian DIY", url: "https://dpkp.jogjaprov.go.id/" },
      { id: "sibakul", kapan: 2, jenis: "usaha", judul: "Cari pembeli baru lewat SiBakul Jogja", isi: "Pembinaan usaha dari Dinas Koperasi dan UKM DIY. Pendaftarannya gratis, dan produk yang lolos kurasi bisa mengajukan bantuan ongkos kirim.", siapkan: "NIK, nama usaha, alamat, dan nomor WhatsApp", layanan: "Daftar di SiBakul", url: "https://sibakuljogja.jogjaprov.go.id/umkm/apps/mendaftar/" },
    ],
    harga: [
      { id: "harga", kapan: 0, jenis: "usaha", judul: "Bandingkan harga sebelum belanja", isi: "Lihat catatan harga pasar, lalu cari beras SPHP dari Bulog. Harganya dibatasi pemerintah dan dijual di pasar tradisional, kios pangan, dan gerakan pangan murah.", ...(w === "Kota Yogyakarta" ? { layanan: "Harga pasar Kota Yogyakarta", url: "https://hargapangan.jogjakota.go.id/display" } : { layanan: "Harga pangan DIY", url: "https://dpkp.jogjaprov.go.id/harga-pangan/list" }) },
    ],
    biaya: [
      { id: "raharja", kapan: 1, jenis: "bantuan", judul: "Kecelakaan lalu lintas? Urus santunan Jasa Raharja", isi: "Perawatan ditanggung sampai Rp20 juta, dan ahli waris korban meninggal mendapat Rp50 juta. Laporkan ke polisi lebih dulu. Kecelakaan tunggal kendaraan pribadi tidak dijamin.", siapkan: "Laporan polisi, KTP, kartu keluarga, dan kuitansi perawatan", tenggat: "Paling lambat 6 bulan sejak kejadian", layanan: "Jasa Raharja", url: "https://www.jasaraharja.co.id/" },
      { id: "jkm", kapan: 1, jenis: "bantuan", judul: "Ada yang meninggal? Cek Jaminan Kematian", isi: "Kalau almarhum peserta aktif BPJS Ketenagakerjaan, ahli warisnya berhak atas Rp42 juta, walaupun meninggal bukan karena kerja.", siapkan: "Kartu peserta, KTP ahli waris, akta kematian, dan kartu keluarga", layanan: "Cara klaim", url: `${BPJSTK}cara-klaim.html` },
      { ...dari("ojk", 0), judul: "Jangan menutupnya dengan pinjaman ilegal", isi: "Sebelum meminjam, tanyakan nama perusahaannya ke OJK lewat telepon 157 atau WhatsApp 081157157157. Tolak yang meminta kode OTP atau akses ke kontak ponselmu." },
    ],
  };
  const semua = [...kena.flatMap((m) => per[m]), ...(jatuhMiskin ? [dari("bansos", 1)] : [])];
  return semua.filter((x, i) => semua.findIndex((y) => y.id === x.id) === i).sort((a, b) => a.kapan - b.kapan);
}
