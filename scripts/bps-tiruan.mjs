// Server tiruan API BPS untuk menguji jalur "langsung" tanpa API key asli.
// Bentuk jawabannya mengikuti https://webapi.bps.go.id/documentation/openapi.yaml
// Isinya memakai data cadangan, dengan judul diberi tanda [TIRUAN]. Jangan dipakai untuk presentasi.
//   npm run bps-tiruan   lalu   BPS_API_KEY=uji BPS_BASE_URL=http://localhost:4010 npm run dev
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
const { tabel } = JSON.parse(readFileSync(new URL("../data/cadangan.json", import.meta.url)));
const KUNCI = "uji";

createServer((req, res) => {
  const bagian = decodeURIComponent(req.url).split("?")[0].split("/").filter(Boolean);
  const p = {};
  for (let i = 1; i < bagian.length; i += 2) p[bagian[i]] = bagian[i + 1];
  const jawab = (kode, isi) => { res.writeHead(kode, { "content-type": "application/json" }); res.end(JSON.stringify(isi)); };
  if (p.key !== KUNCI) return jawab(401, { status: "Error", code: "KEY_MISSING", message: "Invalid API KEY" });
  const kosong = { status: "Error", "data-availability": "not-available", data: [{ page: 1, pages: 0 }, []] };

  if (p.model === "var") {
    const isi = Object.entries(tabel).filter(([, t]) => t.judul.toLowerCase().includes((p.keyword ?? "").toLowerCase()))
      .map(([id, t]) => ({ var_id: +id, title: `${t.judul}`, unit: t.satuan, sub_name: "Tiruan" }));
    return isi.length ? jawab(200, { status: "OK", "data-availability": "available", data: [{ page: 1, pages: 1 }, isi] }) : jawab(404, kosong);
  }
  if (p.model === "pressrelease")
    return jawab(200, { status: "OK", "data-availability": "available", data: [{ page: 1, pages: 1 }, [
      { brs_id: "1", title: "[TIRUAN] Contoh rilis berita", rl_date: "2026-12-01", pdf: "https://example.bps.go.id/a.pdf" }]] });
  if (p.model === "data") {
    const t = tabel[p.var];
    const [a, b] = p.th.split(":").map((x) => +x + 1900);
    const baris = t?.baris.filter((r) => r[2] >= a && r[2] <= b) ?? [];
    if (!baris.length) return jawab(404, kosong);
    const indeks = (k, awal) => [...new Set(t.baris.map((r) => r[k]))].map((label, i) => ({ val: awal + i, label }));
    const vervar = indeks(0, 3401), turvar = indeks(1, 0), turtahun = indeks(3, 0);
    const tahun = [...new Set(baris.map((r) => r[2]))].map((x) => ({ val: x - 1900, label: String(x) }));
    const cari = (l, x) => l.find((y) => y.label === x).val;
    const datacontent = {};
    for (const r of baris) datacontent[`${cari(vervar, r[0])}${p.var}${cari(turvar, r[1])}${r[2] - 1900}${cari(turtahun, r[3])}`] = r[4];
    return jawab(200, { status: "OK", "data-availability": "available", var: [{ val: +p.var, label: `[TIRUAN] ${t.judul}`, unit: t.satuan, note: "" }],
      turvar: turvar.map((x) => ({ ...x, label: x.label || "Tidak ada" })), vervar, tahun,
      turtahun: turtahun.map((x) => ({ ...x, label: x.label || "Tahun" })), datacontent });
  }
  jawab(404, kosong);
}).listen(4010, () => console.log("API BPS tiruan di http://localhost:4010 (key: uji)"));
