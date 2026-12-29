# Jogja Cukup?

Dashboard Business Intelligence D.I. Yogyakarta yang menjawab satu pertanyaan:
**cukupkah penghasilan seseorang untuk hidup di Jogja, sekarang dan nanti?**
Datanya diambil lewat **API resmi BPS** (domain 3400) dan siap di-hosting di Vercel.

## Bedanya dengan dashboard lain

| | Dashboard Pemda (IDMC) | Dashboard wilayah pada umumnya | Jogja Cukup? |
|---|---|---|---|
| Pertanyaan | Berapa anggaran terserap? | Wilayah mana yang miskin? | Cukupkah untuk **keluargaku**? |
| Pusat cerita | OPD | Kabupaten/kota | Warga |
| Peran penonton | Melihat | Melihat | Mengisi, menebak, memutuskan |
| Masa depan | Tidak ada | Garis tren | Skenario sampai 2035 yang **diuji ke masa lalu** |
| Data | Terbatas yang disediakan | Terbatas yang disediakan | Bisa mencari tabel BPS DIY lain saat itu juga |

## Halaman

1. **Cukupkah?** Penghasilan, jumlah orang, dan tempat tinggal diubah menjadi posisi di tangga kesejahteraan BPS.
2. **Langkahmu.** Langkah lanjutan untuk kelima kelas, dari bantuan sosial dan lowongan sampai cara membantu, dengan tautan layanan resmi.
3. **Siaga.** Simulasi musibah: berapa lama keluarga bertahan, apa yang diurus lebih dulu, dan berapa tabungan yang perlu disiapkan.
4. **Mesin Waktu.** Upah minimum lawan kebutuhan dasar sampai 2035, lengkap dengan rentang dan uji ketepatan.
5. **100 Warga.** Persentase digambar sebagai 100 orang, bisa diputar per tahun.
6. **Pola Tersembunyi.** Mencari hal yang bergerak bersama (korelasi dan regresi) dan wilayah yang paling mirip (klaster).
7. **Tebak Data.** Penonton menggambar perkiraannya sebelum data dibuka.
8. **Kursi Gubernur.** Membagi kemampuan mengentaskan 40 ribu orang ke lima wilayah.
9. **Jelajah BPS.** Mencari tabel BPS DIY, digambar dan diringkas otomatis.
10. **Sumber Data.** Status tiap tabel (langsung atau salinan), rilis terbaru BPS, dan arti istilah.

Tombol **Presentasi** memandu sepuluh langkah cerita (panah kiri/kanan untuk pindah, Esc untuk keluar).

## Hosting di Vercel

1. Buat API key gratis di <https://webapi.bps.go.id/developer/>.
2. Vercel > **Add New Project** > impor repo ini. Pengaturan build biarkan bawaan.
3. **Environment Variables**: tambahkan `BPS_API_KEY`, lalu deploy.
4. Buka halaman *Sumber Data*. Kalau berhasil tertulis "9 dari 9 tabel diambil langsung dari BPS".

Key hanya dibaca di server dan tidak pernah dikirim ke browser. Jangan menulis key di dalam kode karena repo ini publik.

## Menjalankan di komputer sendiri

```bash
npm install
cp .env.example .env.local   # lalu isi BPS_API_KEY
npm run dev
```

`npm run uji` menjalankan uji hitungan. `npm run bps-tiruan` menyalakan API BPS tiruan untuk pengembangan tanpa key.

## Cara kerja data

- Browser langsung menampilkan salinan data, lalu meminta data terbaru ke `/api/data`.
- Server mengambil 9 tabel (142, 134, 168, 272, 291, 695, 524, 333, 374) dan menyimpannya 6 jam. Tahun yang diminta selalu sampai tahun depan, jadi rilis baru BPS muncul tanpa mengubah kode.
- Kalau BPS tidak bisa dihubungi, tabel itu memakai salinan Desember 2026 dan ditandai jelas.
- UMK 2026 dan 2027 belum ada di tabel BPS, jadi diambil dari keputusan gubernur (`data/upah-minimum.json`). Angka BPS otomatis menggantikannya setelah dirilis.

## Metode dan batasannya

- **Kelas kesejahteraan** memakai kelipatan garis kemiskinan: miskin <1, rentan 1–1,5, menuju menengah 1,5–3,5, menengah 3,5–17, atas >17. BPS mengukur *pengeluaran*, sedangkan kalkulator memakai *penghasilan*, jadi hasilnya perkiraan.
- **Siaga** menghitung bulan demi bulan: kebutuhan dikurangi penghasilan yang tersisa dan JKP (60% upah, upah paling tinggi Rp5 juta, 6 bulan, PP 6/2025), sisanya diambil dari tabungan. Kenaikan harga pangan hanya mengenai 73% belanja, sesuai porsi makanan dalam garis kemiskinan DIY Maret 2026.
- **Perkiraan** meneruskan rata-rata kenaikan 5 tahun terakhir. Rentangnya dari simpangan kenaikan tahunan (±1,28 simpangan baku × akar jarak tahun, sekitar 80%).
- **Uji ketepatan** menebak 3 tahun terakhir hanya dengan data sebelumnya.
- **Kursi Gubernur** hanya menghitung akibat pembagian, dengan biaya per orang dianggap sama. Jumlah penduduk diturunkan dari jumlah miskin dibagi persentase miskin.

## Kaitan dengan buku kuliah

Metodenya mengikuti *Introduction to R for Business Intelligence* (Jay Gendron, 2016).

| Bab | Metode di buku | Letaknya di dashboard |
|---|---|---|
| 1 | ETL | `lib/bps.ts`, `lib/uraikan.ts`, halaman Jelajah BPS |
| 2 | Pembersihan summarize, fix, convert, adapt | `lib/dataset.ts`, halaman Sumber Data |
| 3 | `cor`, `cor.test` | Pola Tersembunyi |
| 4 | `lm`, titik berpengaruh | Pola Tersembunyi (klik titik untuk mengeluarkannya) |
| 5 | `scale`, `hclust` ward.D2, `cutree` | Pola Tersembunyi, bagian wilayah mirip |
| 6 | Regresi waktu, selisih, `arima` | Mesin Waktu, adu tiga cara menebak |
| 7 dan 8 | Menceritakan data, dashboard interaktif | Seluruh halaman dan mode presentasi |

Dashboard menghitungnya dengan TypeScript. Hitungan yang sama ditulis ulang dengan R di `analisis/analisis.R`, dan `npm run uji` memastikan hasil keduanya sama:

```bash
Rscript analisis/analisis.R
```

`npm run csv` membuat ulang `analisis/data.csv` dari salinan data.

Naskah presentasi dan jawaban untuk pertanyaan dosen: [docs/PRESENTASI.md](docs/PRESENTASI.md).
