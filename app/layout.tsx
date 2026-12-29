import type { Metadata, Viewport } from "next";
import "@fontsource-variable/onest";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jogja Cukup? Dashboard hidup layak D.I. Yogyakarta",
  description: "Cukupkah penghasilanmu untuk hidup di Jogja, sekarang dan nanti? Dihitung dari data resmi BPS DIY.",
};
export const viewport: Viewport = { themeColor: "#e3dcda" };

export default function Tata({ children }: { children: React.ReactNode }) {
  return <html lang="id"><body><div className="dinding" aria-hidden />{children}</body></html>;
}
