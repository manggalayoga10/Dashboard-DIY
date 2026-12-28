import type { Baris, Tabel } from "./tabel.ts";

type Label = { val: number | string; label: string };
export type JawabanData = {
  status?: string;
  "data-availability"?: string;
  var?: (Label & { unit?: string; note?: string })[];
  vervar?: Label[];
  turvar?: Label[];
  tahun?: Label[];
  turtahun?: Label[];
  datacontent?: Record<string, number | string>;
};

const bersih = (s: unknown) => String(s ?? "").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const kosong = (s: string) => (/^(tidak ada|tahun|tahunan)$/i.test(s) ? "" : s);

/** Kunci datacontent BPS = id vervar + var + turvar + tahun + turtahun, digabung tanpa pemisah. */
export function uraikan(js: JawabanData, id: string): Tabel | null {
  if (js["data-availability"] !== "available" || !js.datacontent) return null;
  const v = js.var?.[0];
  const isi = js.datacontent;
  const turvar = js.turvar?.length ? js.turvar : [{ val: 0, label: "" }];
  const turth = js.turtahun?.length ? js.turtahun : [{ val: 0, label: "" }];
  const baris: Baris[] = [];
  for (const vv of js.vervar ?? [])
    for (const tv of turvar)
      for (const th of js.tahun ?? [])
        for (const tt of turth) {
          const mentah = isi[`${vv.val}${id}${tv.val}${th.val}${tt.val}`];
          if (mentah === undefined || mentah === null || mentah === "") continue;
          const nilai = Number(mentah);
          if (!Number.isFinite(nilai)) continue;
          baris.push([bersih(vv.label), kosong(bersih(tv.label)), Number(bersih(th.label)), kosong(bersih(tt.label)), nilai]);
        }
  if (!baris.length) return null;
  const satuan = bersih(v?.unit);
  return { id, judul: bersih(v?.label) || `Tabel ${id}`, satuan: /^(tidak ada satuan|-)$/i.test(satuan) ? "" : satuan, baris, catatan: bersih(v?.note) };
}
