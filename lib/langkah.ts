import p1 from "../data/kedalaman.json" with { type: "json" };
import { KELAS, nilaiPada } from "./hitung.ts";
import { rpRingkas } from "./format.ts";
import type { Kode, Seri, Wilayah } from "./tabel.ts";

export type Jenis = "bantuan" | "kesehatan" | "sekolah" | "kerja" | "latihan" | "usaha" | "lindung" | "tabung" | "berbagi";
export type Langkah = { id: string; jenis: Jenis; judul: string; isi: string; siapkan?: string; layanan?: string; url?: string; juga?: { nama: string; url: string } };
export type Rencana = { tujuan: string; isi: string; langkah: Langkah[] };

/** Kapan alamat layanan di bawah terakhir dicocokkan dengan situs resminya. */
export const DIPERIKSA = "Desember 2026";

const LOKER: Record<Wilayah, { layanan: string; url: string }> = {
  "Kota Yogyakarta": { layanan: "Info loker Kota Yogyakarta", url: "https://tenagakerja.jogjakota.go.id/" },
  Sleman: { layanan: "Lowongan Disnaker Sleman", url: "https://disnaker.slemankab.go.id/lowongan/" },
  Bantul: { layanan: "Lowongan Disnakertrans Bantul", url: "https://disnakertrans.bantulkab.go.id/announcements" },
  "Kulon Progo": { layanan: "Lowongan Disnaker Kulon Progo", url: "https://disnaker.kulonprogokab.go.id/publikasi/pengumuman" },
  Gunungkidul: { layanan: "Info loker Gunungkidul", url: "https://perindustrian.gunungkidulkab.go.id/" },
};

/** Langkah lanjutan untuk satu kelas, disesuaikan dengan wilayah dan jumlah orang di rumah. */
export function rencana(kelas: string, w: Wilayah, aman: number): Rencana {
  const loker: Langkah = { id: "loker", jenis: "kerja", judul: `Cari lowongan di ${w}`, isi: "Mulai dari lowongan yang diumumkan dinas tenaga kerja setempat, lalu perluas ke Karirhub milik Kementerian Ketenagakerjaan.", siapkan: "KTP, ijazah terakhir, dan akun SIAPkerja", juga: { nama: "Cari juga di Karirhub", url: "https://karirhub.kemnaker.go.id/" }, ...LOKER[w] };
  const sibukin: Langkah = { id: "sibukin", jenis: "latihan", judul: "Ikut pelatihan kerja gratis", isi: "Balai latihan kerja milik Pemda DIY membuka beberapa angkatan setiap tahun. Syaratnya punya KTP DIY, berusia minimal 18 tahun, dan tidak sedang bekerja atau sekolah.", siapkan: "Foto KTP, ijazah terakhir, dan pas foto 3×4", layanan: "Daftar di SIBUKIN", url: "https://sibukinblkpp.jogjaprov.go.id/" };
  const skillhub: Langkah = { id: "skillhub", jenis: "latihan", judul: "Naikkan keahlian supaya gajimu ikut naik", isi: "Skillhub milik Kementerian Ketenagakerjaan membuka pelatihan vokasi gratis secara bergelombang untuk usia 17 tahun ke atas.", siapkan: "Akun SIAPkerja dengan profil lengkap", layanan: "Lihat jadwal di Skillhub", url: "https://skillhub.kemnaker.go.id/" };
  const pekerja: Langkah = { id: "bpjstk", jenis: "lindung", judul: "Lindungi pencari nafkah di rumah", isi: "Pedagang, pengemudi, petani, dan pekerja lepas bisa ikut jaminan kecelakaan kerja dan kematian. Iurannya mulai belasan ribu rupiah sebulan.", siapkan: "KTP dan nomor ponsel", layanan: "BPJS Ketenagakerjaan", url: "https://www.bpjsketenagakerjaan.go.id/" };
  const sibakul: Langkah = { id: "sibakul", jenis: "usaha", judul: "Daftarkan usahamu di SiBakul Jogja", isi: "Pembinaan usaha dari Dinas Koperasi dan UKM DIY. Pendaftarannya gratis, dan produk yang lolos kurasi bisa mengajukan bantuan ongkos kirim.", siapkan: "NIK, nama usaha, alamat, dan nomor WhatsApp", layanan: "Daftar di SiBakul", url: "https://sibakuljogja.jogjaprov.go.id/umkm/apps/mendaftar/" };
  const relawan: Langkah = { id: "relawan", jenis: "berbagi", judul: "Bagikan waktu dan keahlianmu", isi: "Banyak komunitas di Jogja mencari pengajar dan pendamping anak. Pilih kegiatan di dekatmu yang pendaftarannya masih dibuka.", layanan: "Cari kegiatan di Indorelawan", url: "https://www.indorelawan.org/" };
  const asuh: Langkah = { id: "asuh", jenis: "berbagi", judul: "Jadi orang tua asuh", isi: "Biayai kebutuhan sekolah satu anak dari keluarga tidak mampu lewat lembaga yang mendampinginya.", layanan: "Program Dompet Dhuafa", url: "https://digital.dompetdhuafa.org/donasi/orang-tua-asuh" };
  const baznas: Langkah = { id: "baznas", jenis: "berbagi", judul: "Salurkan zakat, infak, atau sedekah", isi: "BAZNAS DIY meneruskannya menjadi beasiswa, modal usaha, dan pendampingan untuk warga DIY. Simpan bukti setornya, karena zakat lewat lembaga resmi bisa mengurangi penghasilan kena pajak.", layanan: "BAZNAS DIY", url: "https://diy.baznas.go.id/" };
  const lowongan: Langkah = { id: "buka-loker", jenis: "kerja", judul: "Buka lowongan untuk warga sekitar", isi: "Satu pekerjaan tetap berarti penghasilan setiap bulan untuk satu keluarga. Perusahaan bisa memasang lowongan gratis setelah melapor ke Kementerian Ketenagakerjaan (WLKP).", siapkan: "Akun SIAPkerja dan laporan WLKP perusahaan", layanan: "Pasang di Karirhub", url: "https://karirhub.kemnaker.go.id/pemberi-kerja" };
  const belanja: Langkah = { id: "belanja", jenis: "usaha", judul: "Belanja dari usaha tetangga", isi: "Pindahkan sebagian belanja, oleh-oleh, atau konsumsi rapat ke usaha kecil DIY. Uangnya berputar di sini.", layanan: "Lihat produk di SiBakul", url: "https://sibakuljogja.jogjaprov.go.id/" };
  const ojk: Langkah = { id: "ojk", jenis: "lindung", judul: "Cek izinnya sebelum meminjam atau berinvestasi", isi: "Tanyakan nama perusahaannya ke OJK lewat telepon 157 atau WhatsApp 081157157157. Hindari yang menjanjikan untung pasti atau meminta kode OTP.", layanan: "Otoritas Jasa Keuangan", url: "https://ojk.go.id/" };

  const semua: Record<string, Rencana> = {
    Miskin: {
      tujuan: "Tutup dulu kebutuhan dasarnya",
      isi: "Ambil bantuan yang memang disediakan untuk keluargamu, lalu cari tambahan penghasilan.",
      langkah: [
        { id: "bansos", jenis: "bantuan", judul: "Cek apakah keluargamu terdata untuk bantuan sosial", isi: "Masukkan NIK di Cek Bansos. Keluarga desil 1 sampai 4 diutamakan untuk PKH dan bantuan sembako. Kalau belum terdata, minta diusulkan lewat kantor kalurahan atau kelurahan, atau menu usul di aplikasi Cek Bansos.", siapkan: "KTP dan kartu keluarga. Bantuan telepon 021-171, 24 jam", layanan: "Cek Bansos Kemensos", url: "https://cekbansos.kemensos.go.id/" },
        { id: "pbi", jenis: "kesehatan", judul: "Pastikan bisa berobat tanpa membayar iuran", isi: "Iuran BPJS Kesehatan keluarga tidak mampu bisa ditanggung pemerintah (PBI). Cek statusnya lewat WhatsApp 08118165165. Kalau tidak aktif, bawa dokumenmu ke dinas sosial setempat.", siapkan: "KTP, kartu keluarga, dan surat keterangan dari puskesmas bila sedang sakit", layanan: "BPJS Kesehatan", url: "https://www.bpjs-kesehatan.go.id/" },
        { id: "pip", jenis: "sekolah", judul: "Jaga anak tetap sekolah", isi: "Program Indonesia Pintar membantu biaya sekolah. Tidak ada pendaftaran sendiri: minta sekolah memeriksa data anakmu di Dapodik dan mengusulkannya.", siapkan: "NISN dan NIK anak", layanan: "Cek penerima PIP", url: "https://pip.kemendikdasmen.go.id/v2/" },
        loker, sibukin,
        { id: "modal", jenis: "usaha", judul: "Punya usaha kecil? Cari modal yang bukan utang", isi: "BAZNAS DIY menyalurkan bantuan modal, alat usaha, dan pendampingan untuk keluarga yang berhak menerima zakat. Tanyakan syarat dan jadwalnya ke kantornya.", layanan: "BAZNAS DIY", url: "https://diy.baznas.go.id/" },
      ],
    },
    Rentan: {
      tujuan: "Bangun bantalan supaya tidak jatuh",
      isi: "Penghasilanmu sudah lewat garis kemiskinan, tetapi belum tahan musibah. Tambah pemasukan dan lindungi yang sudah ada.",
      langkah: [
        loker, sibukin, pekerja,
        { id: "jkn", jenis: "kesehatan", judul: "Jangan sampai BPJS Kesehatan keluarga mati", isi: "Biaya sakit adalah musibah yang paling sering menguras tabungan. Keluarga desil 5 masih bisa diusulkan supaya iurannya ditanggung pemerintah. Cek status lewat WhatsApp 08118165165.", siapkan: "KTP dan kartu keluarga", layanan: "BPJS Kesehatan", url: "https://www.bpjs-kesehatan.go.id/" },
        { id: "kip", jenis: "sekolah", judul: "Siapkan kuliah anak tanpa berutang", isi: "KIP Kuliah menanggung biaya kuliah lulusan SMA sederajat dari keluarga maksimal desil 4. Yang belum terdata bisa mendaftar dengan surat keterangan tidak mampu dan bukti pendapatan di bawah upah minimum provinsi.", siapkan: "NIK, NISN, NPSN, dan email aktif", layanan: "Panduan KIP Kuliah", url: "https://kip-kuliah.kemdiktisaintek.go.id/panduan" },
        ojk,
      ],
    },
    "Menuju menengah": {
      tujuan: "Ubah cukup menjadi mantap",
      isi: "Kebutuhan dasarmu aman. Sekarang waktunya menabung, menambah keahlian, atau membesarkan usaha.",
      langkah: [
        { id: "darurat", jenis: "tabung", judul: `Kumpulkan dana darurat ${rpRingkas(aman * 3)}`, isi: "Itu tiga bulan batas aman untuk rumahmu. Sisihkan di awal bulan dan simpan di rekening terpisah, supaya satu musibah tidak mengembalikanmu ke bawah." },
        skillhub, sibakul,
        { id: "kur", jenis: "usaha", judul: "Butuh modal? Mulai dari KUR", isi: "KUR Super Mikro memberi pinjaman sampai Rp10 juta dengan bunga 3% setahun. Pinjaman sampai Rp100 juta tidak meminta agunan tambahan. Pinjam hanya kalau usahanya sudah menghasilkan.", siapkan: "KTP, kartu keluarga, dan catatan usaha", layanan: "Bank penyalur KUR", url: "https://kur.ekon.go.id/" },
        pekerja, belanja,
      ],
    },
    Menengah: {
      tujuan: "Jaga yang sudah ada, lalu angkat satu orang",
      isi: "Kamu punya ruang bernapas. Sebagian kecilnya bisa berarti besar untuk orang lain.",
      langkah: [ojk, belanja, asuh, relawan, baznas],
    },
    Atas: {
      tujuan: "Buka pintu untuk yang lain",
      isi: "Kamu bisa memberi hal yang paling dicari warga: pekerjaan, sekolah, dan modal.",
      langkah: [lowongan, asuh, baznas, belanja, relawan],
    },
  };
  return semua[kelas] ?? semua.Miskin;
}

/** Tambahan penghasilan rumah tangga sebulan untuk naik satu kelas; null bila tidak perlu dikejar lagi. */
export function keKelasBerikut(gaji: number, gk: number, orang: number) {
  const i = KELAS.findIndex((k) => gaji / orang / gk < k.sampai);
  if (i < 0 || i >= 3) return null;
  return { kelas: KELAS[i + 1].nama, kurang: Math.max(0, KELAS[i].sampai * gk * orang - gaji) };
}

/** Jam kerja sebulan bergaji upah minimum untuk mendapat `uang`. Upah sejam = upah sebulan ÷ 173. */
export const jamKerja = (uang: number, umk: number) => Math.ceil(uang / (umk / 173) - 1e-9);

/** Rata-rata kekurangan satu warga miskin sebulan: (P1 ÷ P0) × garis kemiskinan, semuanya pada tahun yang sama. */
export function kurangRata(seri: Record<Kode, Seri>, w: Wilayah): number {
  const p0 = nilaiPada(seri.p0[w], p1.tahun), gk = nilaiPada(seri.gk[w], p1.tahun);
  return p0 && gk ? (p1.nilai[w] / p0) * gk : NaN;
}
export const TAHUN_P1 = p1.tahun, SUMBER_P1 = p1.sumber;
