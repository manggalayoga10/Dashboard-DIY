import test from "node:test";
import assert from "node:assert/strict";
import { bagiKuota, balapan, cagr, kelasDari, keadaan, ramal, ujiRamalan, type Keadaan } from "../lib/hitung.ts";
import { uraikan } from "../lib/uraikan.ts";
import { linkTabel, normalWilayah, type Titik, type Wilayah } from "../lib/tabel.ts";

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
