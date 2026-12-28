import { NextResponse } from "next/server";
import { tabelCadangan, tabelLangsung } from "@/lib/bps";

export const maxDuration = 30;

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!/^\d{1,6}$/.test(id)) return NextResponse.json({ sebab: "Nomor tabel tidak dikenal" }, { status: 400 });
  try {
    return NextResponse.json({ asal: "langsung", tabel: await tabelLangsung(id) });
  } catch (e) {
    const tabel = tabelCadangan(id);
    if (tabel) return NextResponse.json({ asal: "cadangan", tabel });
    return NextResponse.json({ sebab: (e as Error).message }, { status: 502 });
  }
}
