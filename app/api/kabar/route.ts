import { NextResponse } from "next/server";
import { kabarLangsung } from "@/lib/bps";

export const dynamic = "force-dynamic";

export async function GET() {
  try { return NextResponse.json({ kabar: await kabarLangsung(), sebab: null }); }
  catch (e) { return NextResponse.json({ kabar: [], sebab: (e as Error).message }); }
}
