import { NextResponse } from "next/server";
import { cariLangsung, cocok, daftarCadangan } from "@/lib/bps";

export const maxDuration = 30;

export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") ?? "").replace(/[^\p{L}\p{N} -]/gu, "").trim().slice(0, 60);
  const lokal = daftarCadangan().filter((h) => cocok(h.judul, q));
  if (q.length < 3) return NextResponse.json({ asal: "cadangan", hasil: lokal, sebab: null });
  try {
    return NextResponse.json({ asal: "langsung", hasil: await cariLangsung(q), sebab: null });
  } catch (e) {
    return NextResponse.json({ asal: "cadangan", hasil: lokal, sebab: (e as Error).message });
  }
}
