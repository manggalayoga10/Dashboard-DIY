import Aplikasi from "@/components/Aplikasi";
import { tabelCadangan } from "@/lib/bps";
import { susun } from "@/lib/dataset";

// Halaman langsung tampil dengan salinan data, lalu browser meminta data terbaru ke /api/data.
export default function Halaman() {
  return <Aplikasi awal={susun(tabelCadangan, {}, null)} />;
}
