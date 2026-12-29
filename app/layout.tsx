import type { Metadata, Viewport } from "next";
import "@fontsource-variable/onest";
import "@fontsource-variable/fraunces/full.css";
import Latar from "@/components/Latar";
import Pembuka, { PENJAGA } from "@/components/Pembuka";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jogja Cukup? Dashboard hidup layak D.I. Yogyakarta",
  description: "Cukupkah penghasilanmu untuk hidup di Jogja, sekarang dan nanti? Dihitung dari data resmi BPS DIY.",
};
export const viewport: Viewport = { themeColor: "#f6e9da" };

export default function Tata({ children }: { children: React.ReactNode }) {
  return <html lang="id" suppressHydrationWarning><body><script dangerouslySetInnerHTML={{ __html: PENJAGA }} /><Pembuka /><Latar />{children}</body></html>;
}
