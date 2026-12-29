import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { hubungan, klaster, potong, skala, ujiCara, type Simpul } from "../lib/statistik.ts";
import { bagiKuota, balapan, cagr, KELAS, kelasDari, keadaan, ramal, ujiRamalan, type Keadaan } from "../lib/hitung.ts";
import { tahunJatuh, tanggungan, temuan } from "../lib/temuan.ts";
import { jamKerja, keKelasBerikut, kurangRata, rencana } from "../lib/langkah.ts";
import { lama, perbandingan, simulasi, tabunganPerlu, urusan, type Musibah, type RumahTangga } from "../lib/siaga.ts";
import { geserLog } from "../lib/format.ts";
import { uraikan } from "../lib/uraikan.ts";
import { WILAYAH, linkTabel, normalWilayah, type Titik, type Wilayah } from "../lib/tabel.ts";

test("kelas mengikuti kelipatan garis kemiskinan BPS", () => {
  assert.equal(kelasDari(0.99).nama, "Miskin");
  assert.equal(kelasDari(1).nama, "Rentan");
  assert.equal(kelasDari(1.5).nama, "Menuju menengah");
  assert.equal(kelasDari(3.5).nama, "Menengah");
  assert.equal(kelasDari(40).nama, "Atas");
});
test("ramalan mempertahankan laju dan rentangnya melebar", () => {
  const s: Titik[] = [[2020, 100], [2021, 112], [2022, 121]];
  assert.ok(Math.abs(cagr(s) - 0.1) < 1e-9);
  const r = ramal(s, 0.1, 2024);
  assert.ok(Math.abs(r[2].n - 146.41) < 1e-6);
  assert.ok(r[2].atas - r[2].bawah > r[1].atas - r[1].bawah);
});
test("uji ramalan tidak mengintip masa depan", () => {
  const s: Titik[] = [[2018, 100], [2019, 110], [2020, 121], [2021, 133.1], [2022, 999]];
  const u = ujiRamalan(s, 1)!;
  assert.equal(u.dari, 2021);
  assert.ok(Math.abs(u.tebak - 146.41) < 1e-6);
});
test("balapan hanya memakai tahun yang dimiliki keduanya", () => {
  const h = balapan([[2018, 10], [2026, 15], [2027, 30]], [[2018, 10], [2026, 20]]);
  assert.deepEqual([h.dari, h.ke, h.a, h.b], [2018, 2026, 0.5, 1]);
});
test("kuota selalu habis terbagi, dan total miskin DIY sama apa pun caranya", () => {
  const k = { A: { miskin: 120, penduduk: 1000 }, B: { miskin: 60, penduduk: 400 }, C: { miskin: 30, penduduk: 500 } } as unknown as Record<Wilayah, Keadaan>;
  for (const cara of ["rata", "jumlah", "terparah"] as const)
    assert.equal(Object.values(bagiKuota(cara, 20, k)).reduce((a, b) => a + b, 0), 20);
  const t = bagiKuota("terparah", 10, k) as unknown as Record<string, number>;
  assert.equal(t.B, 10);
});
test("penduduk diturunkan dari jumlah dan persen", () => {
  assert.equal(Math.round(keadaan({ DIY: [[2026, 97]] }, { DIY: [[2026, 9.7]] }, "DIY").penduduk), 1000);
});
test("jawaban BPS diuraikan sesuai contoh dokumentasi", () => {
  const t = uraikan({
    "data-availability": "available", var: [{ val: 145, label: "Contoh", unit: "Persen" }],
    turvar: [{ val: 289, label: "Listrik PLN" }], vervar: [{ val: 9999, label: "INDONESIA" }],
    tahun: [{ val: 100, label: "2000" }], turtahun: [{ val: 0, label: "Tahun" }], datacontent: { "99991452891000": 83.68 },
  }, "145");
  assert.deepEqual(t?.baris, [["INDONESIA", "Listrik PLN", 2000, "", 83.68]]);
  assert.equal(uraikan({ "data-availability": "not-available" }, "1"), null);
});
test("nama wilayah BPS yang berbeda-beda dikenali", () => {
  assert.equal(normalWilayah("Kulonprogo"), "Kulon Progo");
  assert.equal(normalWilayah("D.I. Yogyakarta"), "DIY");
  assert.equal(normalWilayah("Kabupaten Gunung Kidul"), "Gunungkidul");
  assert.equal(normalWilayah("Kota Yogyakarta"), "Kota Yogyakarta");
  assert.equal(linkTabel("142"), "https://yogyakarta.bps.go.id/id/statistics-table/2/MTQyIzI=/");
});

/* Angka pembanding di bawah adalah keluaran R dari analisis/analisis.R */
const csv: Record<string, Record<string, Titik[]>> = {};
for (const b of readFileSync(new URL("../analisis/data.csv", import.meta.url), "utf8").trim().split("\n").slice(1)) {
  const [u, w, t, n] = b.split(",");
  ((csv[u] ??= {})[w] ??= []).push([+t, +n]);
}
for (const u of Object.values(csv)) for (const s of Object.values(u)) s.sort((a, b) => a[0] - b[0]);
const dekat = (a: number, b: number, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} seharusnya ${b}`);

test("korelasi, signifikansi, dan regresi sama dengan cor.test dan lm di R", () => {
  const pada = (u: string, w: string) => csv[u][w].find((p) => p[0] === 2026)![1];
  const h = hubungan(WILAYAH.map((w) => pada("p0", w)), WILAYAH.map((w) => pada("tpt", w)))!;
  dekat(h.r, -0.9547226); dekat(h.p, 0.01148643); dekat(h.potong, 6.458273); dekat(h.miring, -0.3129891); dekat(h.r2, 0.9114952);
  const t = WILAYAH.filter((w) => w !== "Kota Yogyakarta");
  const q = hubungan(t.map((w) => pada("p0", w)), t.map((w) => pada("tpt", w)))!;
  dekat(q.r, -0.9247038); dekat(q.p, 0.07529618);
  assert.equal(hubungan([1, 1, 1], [1, 2, 3]), null);
});
test("klaster sama dengan hclust ward.D2 dan cutree di R", () => {
  const kolom = ["p0", "tpt", "ipm", "upah", "gini"].map((u) => skala(WILAYAH.map((w) => csv[u][w].at(-1)![1])));
  const akar = klaster(WILAYAH.map((_, i) => kolom.map((c) => c[i])));
  const tinggi: number[] = [];
  const telusur = (s: Simpul) => { if (s.kiri) { tinggi.push(s.tinggi); telusur(s.kiri); telusur(s.kanan!); } };
  telusur(akar);
  tinggi.sort((a, b) => a - b).forEach((t, i) => dekat(t, [0.7486723, 1.014515, 2.275977, 5.764562][i], 1e-5));
  const isi = potong(akar, 3).kelompok.map((k) => k.anggota.map((i) => WILAYAH[i]).sort().join("+")).sort();
  assert.deepEqual(isi, ["Bantul", "Gunungkidul+Kulon Progo", "Kota Yogyakarta+Sleman"]);
});
test("adu tiga cara menebak sama dengan hasil lm dan arima di R", () => {
  const acuan = { gk: [0.02004443, 0.02768667, 0.01192788], umk: [0.009242871, 0.04780322, 0.03079168] } as const;
  for (const u of ["gk", "umk"] as const) (["laju", "lurus", "selisih"] as const).forEach((c, i) => dekat(ujiCara(c, WILAYAH.map((w) => csv[u][w])).rata, acuan[u][i]));
});

test("temuan mengikuti wilayah, penghasilan, dan jumlah orang", () => {
  const garis: Record<Wilayah, number> = { "Kota Yogyakarta": 800_000, Sleman: 570_000, Bantul: 560_000, "Kulon Progo": 480_000, Gunungkidul: 400_000 };
  const buat = (laju: number, awal: (w: Wilayah) => number) => Object.fromEntries(WILAYAH.map((w) => [w, [0, 1, 2, 3, 4, 5].map((i) => [2021 + i, awal(w) * (1 + laju) ** (i - 5)])]));
  const seri = { gk: buat(0.08, (w) => garis[w]), umk: buat(0.07, () => 3_000_000) } as unknown as Parameters<typeof temuan>[0];
  const t = (wilayah: Wilayah, orang: number, n: number) => temuan(seri, { wilayah, orang, sumber: "sendiri", umkNonBps: [], gaji: Object.fromEntries(WILAYAH.map((w) => [w, n])) as Record<Wilayah, number> });
  const a = t("Kota Yogyakarta", 4, 3_000_000);
  assert.match(a[0].judul, /Rp3\.000\.000 aman untuk 2 orang, bukan 4/);
  assert.match(a[0].lalu, /Rp1\.800\.000/); // 1,5 x 800.000 x 4 - 3.000.000
  assert.match(a[1].judul, /Rp240\sribu/); // 8% dari 3 juta
  assert.match(a[1].isi, /makin jauh/);
  assert.match(a[2].judul, /hanya aman di Gunungkidul/);
  for (const [i, lain] of [t("Gunungkidul", 4, 3_000_000), t("Kota Yogyakarta", 2, 3_000_000), t("Kota Yogyakarta", 4, 9_000_000)].entries())
    for (const k of [0, 1, 2]) assert.notDeepEqual(lain[k], a[k], `kasus ${i} temuan ${k}`);
  assert.deepEqual(t("Sleman", 4, 0), []);
});
test("tanggungan dan tahun jatuh tepat di batasnya", () => {
  assert.equal(tanggungan(2_400_000, 800_000, 1.5), 2);
  assert.equal(tanggungan(2_399_999, 800_000, 1.5), 1);
  assert.equal(tahunJatuh(1.4, 1.5, 0.08, 2026), 2026);
  assert.equal(tahunJatuh(1.5, 1.5, 0.08, 2026), 2027);
  assert.equal(tahunJatuh(1.5 * 1.08 ** 2 + 0.001, 1.5, 0.08, 2026), 2029);
  assert.equal(tahunJatuh(9, 1.5, 0, 2026), null);
});
test("setiap kelas punya langkah lanjutan di semua wilayah, dengan tautan resmi", () => {
  const RESMI = /^https:\/\/([\w-]+\.)*(go\.id|indorelawan\.org|dompetdhuafa\.org)\//;
  for (const k of KELAS) for (const w of WILAYAH) {
    const r = rencana(k.nama, w, 4_000_000);
    assert.ok(r.langkah.length >= 5, k.nama);
    assert.equal(new Set(r.langkah.map((l) => l.id)).size, r.langkah.length);
    for (const l of r.langkah) { assert.equal(!!l.url, !!l.layanan); for (const u of [l.url, l.juga?.url]) if (u) assert.match(u, RESMI); }
  }
  assert.notEqual(rencana("Miskin", "Bantul", 1).langkah[0].id, rencana("Atas", "Bantul", 1).langkah[0].id);
});
test("jarak ke kelas berikutnya tepat sampai batasnya", () => {
  const a = keKelasBerikut(3_000_000, 1_000_000, 4)!;
  assert.deepEqual(a, { kelas: "Rentan", kurang: 1_000_000 });
  assert.deepEqual(keKelasBerikut(4_000_000, 1_000_000, 4), { kelas: "Menuju menengah", kurang: 2_000_000 });
  assert.equal(keKelasBerikut(16_000_000, 1_000_000, 4), null);
  assert.equal(jamKerja(1_730_000, 1_730_000), 173);
});
test("kekurangan rata-rata warga miskin masuk akal di setiap wilayah", () => {
  const t = JSON.parse(readFileSync(new URL("../data/cadangan.json", import.meta.url), "utf8")).tabel;
  const ambil = (id: string) => { const h: Partial<Record<Wilayah, Titik[]>> = {}; for (const [b, , th, , n] of t[id].baris) { const w = normalWilayah(b); if (w && w !== "DIY") (h[w] ??= []).push([th, n]); } return h; };
  const s = { p0: ambil("142"), gk: ambil("168") } as Parameters<typeof kurangRata>[0];
  for (const w of WILAYAH) { const n = kurangRata(s, w), gk = s.gk[w]!.find((p) => p[0] === 2025)![1]; assert.ok(n > 20_000 && n < gk * 0.3, `${w} ${n}`); }
});
test("tombol panah pada geser logaritmik tidak pernah macet", () => {
  const g = geserLog(500_000, 50_000_000, (n) => (n < 5e6 ? 50_000 : 250_000));
  let n = 50_000_000, langkah = 0;
  while (n > 500_000 && langkah < 2000) { const b = g.dari(Math.max(0, g.ke(n) - 1), n); assert.ok(b < n, String(n)); n = b; langkah++; }
  assert.equal(n, 500_000);
  while (n < 50_000_000) { const b = g.dari(Math.min(1000, g.ke(n) + 1), n); assert.ok(b > n, String(n)); n = b; }
});
const DASAR: RumahTangga = { gaji: 3_000_000, gk: 800_000, orang: 4, tabungan: 3_000_000, belanja: 3_000_000, kena: ["phk"], bagian: 1, minggu: 4, turun: 0.4, naik: 0.2, biaya: 1_000_000, obat: 5_000_000, jkp: false, bpjs: true };
test("lama bertahan saat musibah dihitung tepat", () => {
  assert.equal(simulasi(DASAR).tahan, 1);
  // JKP 60% x 3 juta = 1,8 juta, kurangnya 1,2 juta sebulan
  assert.equal(simulasi({ ...DASAR, jkp: true }).tahan, 2.5);
  assert.equal(lama(2.5), "2 bulan 15 hari"); assert.equal(lama(1), "1 bulan"); assert.equal(lama(Infinity), "lebih dari setahun");
  // upah di atas Rp5 juta tetap dihitung Rp5 juta
  assert.equal(simulasi({ ...DASAR, gaji: 9e6, belanja: 9e6, jkp: true }).bulan[0].jkp, 3_000_000);
  // JKP berhenti setelah bulan keenam
  const j = simulasi({ ...DASAR, belanja: 1_800_000, tabungan: 900_000, jkp: true });
  assert.equal(j.bulan[5].jkp, 1_800_000); assert.equal(j.bulan[6].jkp, 0); assert.equal(j.tahan, 6.5);
  // biaya yang melebihi tabungan langsung membuat kurang
  const b = simulasi({ ...DASAR, kena: ["biaya"], biaya: 4_000_000 });
  assert.deepEqual([b.tahan, b.kurangAwal], [0, 1_000_000]);
  assert.equal(simulasi({ ...DASAR, kena: [] }).tahan, Infinity);
  // pangan naik 20% menaikkan belanja 14,604%
  assert.ok(Math.abs(simulasi({ ...DASAR, kena: ["harga"] }).bulan[0].butuh - 3_438_120) < 1);
  // sakit 26 minggu = 6 bulan tanpa penghasilan
  const m = simulasi({ ...DASAR, kena: ["sakit"], minggu: 26 });
  assert.equal(m.bulan[5].gaji, 0); assert.equal(m.bulan[6].gaji, 3_000_000);
});
test("tiap tiang bulanan pas sebesar kebutuhannya, dan tabungan tidak pernah minus", () => {
  const semua: Musibah[] = ["phk", "sakit", "sepi", "harga", "biaya"];
  for (let i = 0; i < 32; i++) for (const jkp of [true, false]) for (const bagian of [0.3, 1]) {
    const k = { ...DASAR, kena: semua.filter((_, n) => i & (1 << n)), jkp, bagian, bpjs: i % 2 > 0, tabungan: 7_000_000 };
    for (const b of simulasi(k).bulan) { assert.ok(Math.abs(b.gaji + b.jkp + b.tabungan + b.kurang - b.butuh) < 1); assert.ok(b.sisa >= 0); }
    // tabungan yang disarankan memang membuat bertahan selama targetnya, dan tidak berlebihan
    for (const n of [1, 3, 6]) { const perlu = tabunganPerlu(k, n); assert.ok(simulasi({ ...k, tabungan: perlu + 1 }).tahan >= n - 1e-6); if (perlu > 1000) assert.ok(simulasi({ ...k, tabungan: perlu - 1000 }).tahan < n); }
    assert.equal(perbandingan(k).filter((x) => x.kini).length, 1);
  }
});
test("setiap musibah punya urusan dengan tautan resmi dan tanpa kembar", () => {
  const RESMI = /^https:\/\/([\w-]+\.)*(go\.id|jasaraharja\.co\.id)\//;
  for (const w of WILAYAH) for (const kena of [["phk"], ["sakit"], ["sepi"], ["harga"], ["biaya"], ["phk", "sakit", "sepi", "harga", "biaya"]] as Musibah[][]) {
    const u = urusan(kena, w, true);
    assert.ok(u.length >= 2); assert.equal(new Set(u.map((x) => x.id)).size, u.length);
    assert.ok(u.every((x, i) => !i || x.kapan >= u[i - 1].kapan));
    for (const l of u) { assert.equal(!!l.url, !!l.layanan); for (const t of [l.url, l.juga?.url]) if (t) assert.match(t, RESMI); }
  }
});
