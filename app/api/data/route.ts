import { NextResponse } from "next/server";
import { adaKunci, berbatas, tabelCadangan, tabelLangsung } from "@/lib/bps";
import { susun } from "@/lib/dataset";
import { TABEL_INTI, type Kode, type Tabel } from "@/lib/tabel";

export const dynamic = "force-dynamic";
export const maxDuration = 45;

export async function GET() {
  const langsung: Partial<Record<Kode, Tabel>> = {};
  let sebab: string | null = adaKunci() ? null : "BPS_API_KEY belum dipasang";
  if (!sebab)
    // bergiliran, supaya BPS tidak dibanjiri permintaan sekaligus
    await berbatas(Object.keys(TABEL_INTI) as Kode[], 4, async (k) => {
      try { langsung[k] = await tabelLangsung(TABEL_INTI[k].id); }
      catch (e) { sebab = (e as Error).message; }
    });
  const isi = susun(tabelCadangan, langsung, new Date().toISOString());
  return NextResponse.json({ ...isi, sebab }, {
    headers: { "Cache-Control": isi.asal === "langsung" ? "public, s-maxage=3600, stale-while-revalidate=86400" : "no-store" },
  });
}
