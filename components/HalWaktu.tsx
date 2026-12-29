"use client";
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { akhir, balapan, cagr, nilaiPada, ramal, ujiRamalan } from "@/lib/hitung";
import { CARA_RAMAL, ujiCara, type CaraRamal } from "@/lib/statistik";
import { persen, rp, rpRingkas } from "@/lib/format";
import { useSitus } from "@/lib/konteks";
import { WILAYAH, type Titik } from "@/lib/tabel";
import { BUTUH, UPAH } from "@/lib/warna";
import { Geser, Kepala, PilihOrang, PilihWilayah } from "./Bagian";
import Garis from "./Garis";

const UJUNG = 2035;

export default function HalWaktu() {
  const { data, wilayah, orang } = useSitus();
  const umk = data.seri.umk[wilayah]!, gk = data.seri.gk[wilayah]!;
  const [atur, setAtur] = useState<{ w: string; upah: number; butuh: number } | null>(null);
  const baku = { upah: cagr(umk), butuh: cagr(gk) };
  const laju = atur?.w === wilayah ? atur : baku;
  const ubah = (x: Partial<typeof baku>) => setAtur({ w: wilayah, upah: laju.upah, butuh: laju.butuh, ...x });

  const kebutuhan = gk.map(([t, n]) => [t, n * orang] as Titik);
  const ru = ramal(umk, laju.upah, UJUNG), rb = ramal(kebutuhan, laju.butuh, UJUNG);
  const semua: { th: number; u: number; b: number }[] = [];
  for (let t = gk[0][0]; t <= UJUNG; t++) {
    const u = nilaiPada(umk, t) ?? ru.find((r) => r.th === t)?.n, b = nilaiPada(kebutuhan, t) ?? rb.find((r) => r.th === t)?.n;
    if (u && b) semua.push({ th: t, u, b });
  }
  const kini = semua.find((x) => x.th === akhir(umk)[0])!, nanti = semua[semua.length - 1];
  const depan = semua.filter((x) => x.th >= kini.th);
  const balik = depan.find((x) => x.u >= x.b !== kini.u >= kini.b);
  const cukup = kini.u >= kini.b;
  const kalimat = balik
    ? cukup ? `Satu upah minimum mulai tidak cukup untuk ${orang} orang pada ${balik.th}.` : `Satu upah minimum baru cukup untuk ${orang} orang pada ${balik.th}.`
    : cukup ? `Satu upah minimum tetap cukup untuk ${orang} orang sampai ${UJUNG}.` : `Sampai ${UJUNG}, satu upah minimum belum juga cukup untuk ${orang} orang.`;
  const selisih = nanti.u - nanti.b;

  const lomba = WILAYAH.map((w) => ({ w, ...balapan(data.seri.umk[w]!, data.seri.gk[w]!) }));
  const maks = Math.max(...lomba.flatMap((l) => [l.a, l.b])) * 1.12;
  const min = Math.min(0.4, ...lomba.flatMap((l) => [l.a, l.b]));
  const px = (n: number) => `${((n - min) / (maks - min)) * 100}%`;
  const uji = WILAYAH.map((w) => ({ w, u: ujiRamalan(data.seri.gk[w]!)! })).filter((x) => x.u);
  const terburuk = Math.max(...uji.map((x) => Math.abs(x.u.meleset)));

  const adu = (Object.keys(CARA_RAMAL) as CaraRamal[]).map((c) => {
    const g = ujiCara(c, WILAYAH.map((w) => data.seri.gk[w]!)), u = ujiCara(c, WILAYAH.map((w) => data.seri.umk[w]!));
    return { c, gk: g.rata, umk: u.rata, gabungan: (g.rata + u.rata) / 2 };
  }).sort((a, b) => a.gabungan - b.gabungan);

  return (
    <>
      <Kepala judul="Sampai kapan upah bisa mengejar kebutuhan dasar?">Garis titik-titik adalah perkiraan sampai {UJUNG}. Geser angkanya untuk mencoba masa depan yang lain.</Kepala>
      <div className="saring"><PilihWilayah /><PilihOrang /></div>
      <section className="blok rapat">
        <div className="label-jawaban"><p className="jawaban">{kalimat}</p>
        <p>Pada {UJUNG}, {selisih >= 0 ? "sisa" : "kekurangan"}nya sekitar {rpRingkas(Math.abs(selisih))} sebulan bila kecepatan kenaikannya seperti di bawah ini.</p></div>
        <Garis tinggi={340} ringkasan={kalimat} format={rp} formatSumbu={(n) => (n ? `${(n / 1e6).toLocaleString("id-ID")} jt` : "0")}
          seri={[
            { nama: `Upah minimum ${wilayah}`, warna: UPAH, titik: umk, ramalan: ru.map((r) => ({ x: r.th, n: r.n, bawah: r.bawah, atas: r.atas })) },
            { nama: `Kebutuhan dasar ${orang} orang`, warna: BUTUH, titik: kebutuhan, ramalan: rb.map((r) => ({ x: r.th, n: r.n, bawah: r.bawah, atas: r.atas })) },
          ]} />
        <div className="pengatur">
          <Geser label="Upah naik per tahun" nilai={Math.round(laju.upah * 1000)} tampil={persen(laju.upah)} min={0} max={150} langkah={1} onUbah={(n) => ubah({ upah: n / 1000 })} />
          <Geser label="Kebutuhan dasar naik per tahun" nilai={Math.round(laju.butuh * 1000)} tampil={persen(laju.butuh)} min={0} max={150} langkah={1} onUbah={(n) => ubah({ butuh: n / 1000 })} />
          <button className="tombol halus" disabled={atur?.w !== wilayah} onClick={() => setAtur(null)}><RotateCcw size={16} />Kembali ke pola 5 tahun terakhir</button>
        </div>
      </section>

      <div className="dua-kolom">
        <section className="blok">
          <h2>Siapa menang balapan sejak {lomba[0].dari}?</h2>
          <p className="redup">Kenaikan total sampai {lomba[0].ke}. Bila titik merah muda ada di kanan, kebutuhan dasar naik lebih cepat dari upah.</p>
          <ul className="legenda"><li><i style={{ background: UPAH }} />Upah minimum</li><li><i style={{ background: BUTUH }} />Kebutuhan dasar</li></ul>
          <div className="halter">
            {lomba.map((l) => (
              <div key={l.w} title={`${l.w}: upah +${persen(l.a)}, kebutuhan dasar +${persen(l.b)}`}>
                <span className="nama">{l.w}</span>
                <span className="rel"><i className="tali" style={{ left: px(Math.min(l.a, l.b)), right: `calc(100% - ${px(Math.max(l.a, l.b))})` }} />
                  <i className="bola" style={{ left: px(l.a), background: UPAH }} /><i className="bola" style={{ left: px(l.b), background: BUTUH }} /></span>
                <span className="hasil"><b>{persen(l.a, 0)}</b> lawan <b>{persen(l.b, 0)}</b></span>
              </div>
            ))}
          </div>
        </section>
        <section className="blok">
          <h2>Seberapa bisa dipercaya perkiraan ini?</h2>
          <p className="redup">Kami uji dengan pura-pura berada di tahun {uji[0]?.u.dari}, menebak garis kemiskinan {uji[0]?.u.ke}, lalu membandingkannya dengan kenyataan. Meleset paling jauh {persen(terburuk)}.</p>
          <div className="tabel-gulir"><table>
            <thead><tr><th>Wilayah</th><th className="kanan">Tebakan</th><th className="kanan">Kenyataan</th><th className="kanan">Meleset</th></tr></thead>
            <tbody>{uji.map(({ w, u }) => <tr key={w}><td>{w}</td><td className="kanan">{rp(u.tebak)}</td><td className="kanan">{rp(u.nyata)}</td><td className="kanan">{persen(Math.abs(u.meleset))}</td></tr>)}</tbody>
          </table></div>
        </section>
      </div>
      <section className="blok">
        <h2>Tiga cara menebak, mana yang paling tepat?</h2>
        <p className="redup">Setiap cara disuruh menebak tiga tahun terakhir di lima wilayah tanpa melihat jawabannya. Makin kecil angkanya, makin tepat.</p>
        <p className="jawaban sedang">{adu[0].c === "laju" ? `Cara yang dipakai grafik di atas paling tepat secara gabungan, rata-rata meleset ${persen(adu[0].gabungan)}.` : `Saat ini “${CARA_RAMAL[adu[0].c].nama}” sedikit lebih tepat daripada cara yang dipakai grafik di atas.`}</p>
        <div className="tabel-gulir"><table>
          <thead><tr><th>Cara menebak</th><th className="kanan">Meleset: kebutuhan dasar</th><th className="kanan">Meleset: upah minimum</th><th className="kanan">Gabungan</th></tr></thead>
          <tbody>{adu.map((a) => <tr key={a.c}><td><b>{CARA_RAMAL[a.c].nama}</b><br /><span className="redup kecil">{CARA_RAMAL[a.c].buku}</span></td><td className="kanan">{persen(a.gk)}</td><td className="kanan">{persen(a.umk)}</td><td className="kanan"><b>{persen(a.gabungan)}</b></td></tr>)}</tbody>
        </table></div>
      </section>
      <p className="catatan">Perkiraan meneruskan rata-rata kenaikan lima tahun terakhir. Arsiran menunjukkan rentang yang wajar (kira-kira 8 dari 10 kemungkinan), dihitung dari naik-turunnya kenaikan di masa lalu. Ini bukan ramalan resmi BPS, dan kejadian besar seperti pandemi tidak bisa ditebak dengan cara ini.</p>
    </>
  );
}
