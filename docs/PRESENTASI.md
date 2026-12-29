# Naskah presentasi (sekitar 10 menit)

Angka di bawah memakai data per Desember 2026. Teks di mode presentasi menghitung ulang sendiri kalau data BPS berubah.

| Langkah | Yang ditunjukkan | Kalimat kunci |
|---|---|---|
| 1. Satu keluarga | Cukupkah?, 4 orang, satu UMK Kota Yogyakarta | "Upah minimum 2027 di kota Rp3.015.487. Dibagi empat orang, Rp753.872. Garis kemiskinannya Rp818.090. Belum cukup." |
| 2. Dua orang bekerja | Ganti ke dua upah minimum, lalu minta angka dari penonton | "Dua orang bekerja membuat tumpukan uangnya melewati batas aman." |
| 3. Lalu harus bagaimana | Langkahmu, klik Miskin lalu Atas | "Dashboard ini tidak berhenti di angka. Yang kurang diarahkan ke bantuan, lowongan, dan pelatihan resmi. Yang lebih diajak membuka jalan untuk mereka." |
| 4. Kalau musibah datang | Siaga, Kena PHK, isi tabungan dari penonton, lalu nyalakan JKP | "Dengan tabungan tiga juta, keluarga ini hanya bertahan 29 hari. Kalau JKP diurus, menjadi 2 bulan 14 hari. Hak itu hangus kalau tidak diurus dalam 6 bulan." |
| 5. Ke depan | Mesin Waktu | "Sejak 2018 kebutuhan dasar di kota naik 75%, upah hanya 65%. Itu satu-satunya wilayah yang upahnya kalah." |
| 6. 100 orang | 100 Warga, tekan Putar | "10 dari 100 warga DIY masih miskin. Puncaknya 2021, saat pandemi." |
| 7. Pola tersembunyi | Pola Tersembunyi, tanya dulu sebelum grafiknya dibahas | "Wilayah miskin justru paling sedikit penganggurnya. Orang yang sangat butuh uang tidak bisa menunggu pekerjaan bagus." |
| 8. Penonton menebak | Tebak Data, satu orang maju | "Coba gambar menurut perasaanmu." |
| 9. Memutuskan | Kursi Gubernur, tekan tiga cara bergantian | "Angka DIY-nya sama, 8,75%. Tapi bagi rata justru memperlebar jurang, dari 7,6 menjadi 8,1 poin." |
| 10. Data hidup | Jelajah BPS, topik dari penonton | "Ini bukan data yang saya ketik. Ini diambil dari BPS sekarang." |

Sebelum mulai, buka *Sumber Data* dan pastikan tertulis "9 dari 9 tabel diambil langsung dari BPS".

## Pertanyaan yang mungkin muncul

**Apa kebaruannya?** Data yang sama dibalik sudut pandangnya: dari wilayah ke keluarga. Penonton ikut mengisi, menebak, dan memutuskan. Ramalannya diuji ke masa lalu dan hasil ujinya ditampilkan.

**Mengapa kota yang paling makmur justru bermasalah?** Persentase miskin di kota memang terendah (5,86%). Tetapi garis kemiskinannya jauh lebih tinggi dan naiknya lebih cepat, sehingga keluarga yang hanya mengandalkan satu upah minimum lebih tertekan di sana.

**Seberapa akurat perkiraannya?** Saat diuji menebak garis kemiskinan 2026 memakai data sampai 2023, melesetnya 0,2% sampai 3,1% di lima wilayah. Tetapi perkiraan sampai 2035 jauh lebih tidak pasti, karena itu ada arsiran.

**Bagian mana yang memakai buku kuliah?** Buka *Sumber Data*, ada tabel bab, metode, dan halamannya. Hitungannya juga ditulis dengan R di `analisis/analisis.R` dan hasilnya sama.

**Datanya hanya lima wilayah, apa korelasinya sah?** Lemah, dan itu ditulis di halamannya. Karena itu ada uji signifikansi (kemiskinan dan pengangguran: r = −0,95, p = 0,011). Kalau Kota Yogyakarta dikeluarkan, arahnya tetap sama (r = −0,92), tetapi p menjadi 0,075 sehingga tidak lagi signifikan pada batas 0,05. Jadi ini petunjuk awal, bukan bukti sebab akibat.

**Berarti kemiskinan mengurangi pengangguran?** Tidak. Buku Bab 3 mengingatkan bahwa korelasi bukan sebab akibat. Penjelasan soal warga yang tidak bisa lama menganggur adalah dugaan yang perlu diteliti lagi.

**Kenapa memakai klaster hierarkis, bukan k-means?** Dengan lima wilayah, pohon menunjukkan urutan kemiripan semuanya dan jumlah kelompok tidak perlu ditentukan di awal. Data diskalakan dulu supaya rupiah tidak mengalahkan persen.

**Kenapa tidak ARIMA penuh?** Datanya tahunan dan hanya 9 sampai 10 titik per wilayah, sedangkan buku Bab 6 mengingatkan data pendek membuat ramalan buruk. Yang diuji adalah bentuk paling sederhana, ARIMA(0,1,0). Untuk garis kemiskinan cara itu sedikit lebih tepat (meleset 1,2% lawan 2,0%), tetapi untuk upah kalah jauh (3,1% lawan 0,9%). Gabungannya, cara yang dipakai grafik paling tepat.

**Garis kemiskinan itu biaya hidup layak?** Bukan. Itu kebutuhan paling dasar. Karena itu dipakai batas aman 1,5 kali garis kemiskinan.

**Dari mana angka 29 hari itu?** Tabungan Rp3 juta dibagi kebutuhan Rp3.015.487 sebulan, karena penghasilannya nol. JKP memberi 60% upah (Rp1.809.292) selama paling lama 6 bulan, sehingga tabungan hanya menutup sisanya. Ini perkiraan: pesangon dan pekerjaan baru belum dihitung.

**Bukankah kalkulator dana darurat sudah banyak?** Ya. Bedanya, di sini hasilnya dibandingkan dengan garis kemiskinan wilayahnya, langsung menunjukkan pengaruh JKP dan BPJS Kesehatan, dan mengarah ke urusan yang punya tenggat.

**Apakah tautan bantuannya resmi?** Ya, dari Kemensos, Kemnaker, BPJS, Pemda DIY dan kabupaten/kota, OJK, serta lembaga sosial terdaftar. Alamatnya dicocokkan Desember 2026. Kelas di dashboard hanya perkiraan. Penerima bantuan tetap ditentukan instansinya lewat data DTSEN.

**Dari mana angka "setara sekian warga miskin"?** Indeks kedalaman kemiskinan dibagi persentase penduduk miskin, lalu dikali garis kemiskinan, semuanya tahun 2025. Di Gunungkidul hasilnya sekitar Rp58 ribu per orang sebulan.

**Siapa yang terbantu?** Warga dan pencari kerja (menilai tawaran gaji), pemerintah (melihat akibat cara membagi bantuan), serta pelajar dan media (memahami angka BPS tanpa istilah teknis).

**Kenapa ada angka bukan dari BPS?** Hanya UMK 2026 dan 2027, karena BPS belum memasukkannya ke tabel. Sumbernya keputusan gubernur dan ditulis di halaman Sumber Data.
