import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jogja Cukup? Dashboard hidup layak D.I. Yogyakarta",
  description: "Cukupkah penghasilanmu untuk hidup di Jogja, sekarang dan nanti? Dihitung dari data resmi BPS DIY.",
};
export const viewport: Viewport = { themeColor: "#ffffff" };

export default function Tata({ children }: { children: React.ReactNode }) {
  return <html lang="id"><body>{children}</body></html>;
}
