import { akhir, cagr, kelasDari } from "./hitung.ts";
import { angka, daftar, kali, persen, rp, rpRingkas } from "./format.ts";
import { WILAYAH, type Kode, type Seri, type Wilayah } from "./tabel.ts";

const AMAN = 1.5, UJUNG = 2035;

export type Temuan = { judul: string; isi: string; lalu: string; dasar: string; tabel: Kode[] };
/** `gaji` = penghasilan rumah tangga sebulan di tiap wilayah, sama dengan yang dipakai grafik perbandingan. */
export type Isian = { wilayah: Wilayah; orang: number; gaji: Record<Wilayah, number>; sumber: "umk" | "umk2" | "upah" | "sendiri"; umkNonBps: number[] };

/** Berapa orang yang bisa ditanggung supaya uang per orang tidak kurang dari `batas` kali garis kemiskinan. */
export const tanggungan = (gaji: number, gk: number, batas: number) => Math.floor(gaji / (gk * batas) + 1e-9);

/** Tahun pertama uang yang tidak pernah naik jatuh di bawah `batas` kali garis kemiskinan yang terus naik. */
export function tahunJatuh(rasio: number, batas: number, laju: number, th: number): number | null {
  if (rasio < batas) return th;
  if (laju <= 0) return null;
  return th + Math.floor(Math.log(rasio / batas) / Math.log(1 + laju) + 1e-9) + 1;
}

/** Tiga temuan yang mengikuti isian pengguna. Setiap kalimat berasal dari angka BPS dan rumus di `dasar`. */
export function temuan(seri: Record<Kode, Seri>, { wilayah: w, orang, gaji: semuaGaji, sumber, umkNonBps }: Isian): Temuan[] {
  const sendiri = sumber === "sendiri";
  const catatanUmk = umkNonBps.length ? ` Upah minimum ${daftar(umkNonBps.map(String))} dari keputusan gubernur.` : "";
  const gaji = semuaGaji[w];
  if (!(gaji > 0)) return [];
  const gk = (x: Wilayah) => akhir(seri.gk[x])[1];
  const thGk = akhir(seri.gk[w])[0], umk = akhir(seri.umk[w])[1];
  const rasioDi = (x: Wilayah) => semuaGaji[x] / orang / gk(x);
  const rasio = rasioDi(w), butuhAman = gk(w) * AMAN * orang;

  /* 1. Daya tanggung */
  const aman = tanggungan(gaji, gk(w), AMAN), lolos = tanggungan(gaji, gk(w), 1);
  const sisa = aman - orang;
  const satu: Temuan = {
    judul: aman ? `Di ${w}, ${rp(gaji)} aman untuk ${aman > 30 ? "lebih dari 30" : aman} orang${sisa < 0 ? `, bukan ${orang}` : ""}` : `Di ${w}, ${rp(gaji)} belum aman untuk satu orang pun`,
    isi: aman > 30 ? `Rumahmu berisi ${orang} orang, jadi tiap orang mendapat ${kali(rasio)} garis kemiskinan.`
      : `${lolos > aman ? `${lolos === 1 ? "Untuk satu orang" : `Sampai ${lolos} orang`} masih di atas garis kemiskinan, tetapi rentan. ` : lolos ? "" : "Uang ini juga masih di bawah garis kemiskinan satu orang. "}Rumahmu berisi ${orang} orang, jadi tiap orang mendapat ${kali(rasio)} garis kemiskinan.`,
    lalu: sisa < 0 ? `Supaya aman untuk ${orang} orang, perlu tambahan ${rp(butuhAman - gaji)} sebulan, sekitar ${angka((butuhAman - gaji) / umk, 1)} kali upah minimum ${w}.`
      : sisa === 0 ? "Ini sudah batasnya. Tambah satu tanggungan saja, uang per orang turun di bawah batas aman."
      : `Masih ada ruang untuk ${sisa > 30 ? "lebih dari 30" : sisa} tanggungan lagi sebelum turun di bawah batas aman.`,
    dasar: `Penghasilan ÷ (1,5 × garis kemiskinan ${thGk} sebesar ${rp(gk(w))}), dibulatkan ke bawah.`,
    tabel: ["gk"],
  };

  /* 2. Daya tahan */
  const lajuButuh = cagr(seri.gk[w]!), lajuUpah = cagr(seri.umk[w]!), kalah = lajuUpah < lajuButuh;
  const batas = rasio >= AMAN ? AMAN : 1, jatuh = tahunJatuh(rasio, batas, lajuButuh, thGk);
  const nama = batas === AMAN ? "batas aman" : "garis kemiskinan";
  const dua: Temuan = {
    judul: `Penghasilanmu perlu naik ${rpRingkas(gaji * lajuButuh).replace(" ", "\u00a0")} setahun supaya tidak mundur`,
    isi: `Kebutuhan dasar di ${w} naik rata-rata ${persen(lajuButuh)} setahun. ${rasio < 1
      ? `Sekarang pun belum sampai garis kemiskinan. Kalau naiknya hanya secepat upah minimum (${persen(lajuUpah)}), jaraknya makin ${kalah ? "jauh" : "dekat"}.`
      : jatuh === null || jatuh > UJUNG ? `Tanpa kenaikan pun, uang ini diperkirakan masih di atas ${nama} sampai ${UJUNG}.`
      : `Kalau tidak naik sama sekali, uang ini diperkirakan turun di bawah ${nama} pada ${jatuh}.`}`,
    lalu: kalah ? `Jadikan ${persen(lajuButuh)} patokan terendah saat membahas gaji. Upah minimum ${w} hanya naik ${persen(lajuUpah)} setahun.`
      : `Kenaikan secepat upah minimum ${w} (${persen(lajuUpah)} setahun) sudah melewati patokan itu.`,
    dasar: `Rata-rata kenaikan lima tahun terakhir, garis kemiskinan sampai ${thGk} dan upah minimum sampai ${akhir(seri.umk[w])[0]}. Ini perkiraan, bukan ramalan resmi.${catatanUmk}`,
    tabel: ["gk", "umk"],
  };

  /* 3. Pengaruh tempat tinggal */
  const urut = [...WILAYAH].sort((a, b) => rasioDi(b) - rasioDi(a));
  const ke = urut.indexOf(w) + 1, puncak = urut[0], lain = ke === 1 ? urut[urut.length - 1] : puncak;
  const cukup = urut.filter((x) => rasioDi(x) >= AMAN);
  const uang = sendiri ? "Dengan uang yang sama" : "Dengan upah masing-masing wilayah";
  const selisih = (gk(w) - gk(lain)) * AMAN * orang;
  const kelas = kelasDari(rasio).vonis.toLowerCase(), kelasLain = kelasDari(rasioDi(lain)).vonis.toLowerCase();
  const tiga: Temuan = {
    judul: cukup.length === WILAYAH.length ? `${uang}, ${orang} orang aman di semua wilayah` : cukup.length > 2 ? `${uang}, ${orang} orang aman di semua wilayah kecuali ${daftar(urut.filter((x) => !cukup.includes(x)))}`
      : cukup.length ? `${uang}, ${orang} orang hanya aman di ${daftar(cukup)}` : `${uang}, ${orang} orang belum aman di wilayah mana pun`,
    isi: `${w} ${ke === 1 ? "paling ringan dari lima wilayah" : ke === WILAYAH.length ? "paling berat dari lima wilayah" : `di urutan ${ke} dari lima wilayah`}: ${kali(rasio)} garis kemiskinan (${kelas}), sedangkan ${lain} ${kali(rasioDi(lain))} (${kelasLain}).`,
    lalu: selisih > 0 ? `Batas aman ${orang} orang di ${lain} lebih rendah ${rpRingkas(selisih)} sebulan. Bandingkan dengan ongkos perjalanan dan sewa sebelum memilih tempat tinggal.`
      : `Batas aman ${orang} orang di ${w} lebih rendah ${rpRingkas(-selisih)} sebulan daripada di ${lain}. Bandingkan juga peluang kerja dan gajinya.`,
    dasar: `${sendiri ? "Penghasilanmu" : "Upah tiap wilayah"} ÷ ${orang} orang ÷ garis kemiskinan tiap wilayah. Aman berarti minimal 1,5 kali.${sumber === "umk" || sumber === "umk2" ? catatanUmk : ""}`,
    tabel: sendiri ? ["gk"] : ["gk", sumber === "upah" ? "upah" : "umk"],
  };
  return [satu, dua, tiga];
}
