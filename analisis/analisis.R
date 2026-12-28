# Hitungan dashboard "Jogja Cukup?" memakai cara dari buku
# Introduction to R for Business Intelligence (Jay Gendron, 2016).
# Jalankan dari folder utama proyek:  Rscript analisis/analisis.R
# Hanya memakai R bawaan, tanpa paket tambahan.

data <- read.csv("analisis/data.csv", stringsAsFactors = FALSE)
wilayah <- c("Kota Yogyakarta", "Sleman", "Bantul", "Kulon Progo", "Gunungkidul")

# --- Bab 2: summarize dan fix ---
str(data)
cat("Nilai kosong:", sum(is.na(data$nilai)), "\n")

ambil <- function(u, th) sapply(wilayah, function(w) data$nilai[data$ukuran == u & data$wilayah == w & data$tahun == th])
terbaru <- function(u) ambil(u, max(data$tahun[data$ukuran == u & data$wilayah == "Sleman"]))

# --- Bab 3: korelasi dan signifikansi ---
uji <- cor.test(ambil("p0", 2026), ambil("tpt", 2026))
cat("KORELASI", uji$estimate, uji$p.value, "\n")

# --- Bab 4: regresi linear sederhana, lalu tanpa Kota Yogyakarta ---
d <- data.frame(p0 = ambil("p0", 2026), tpt = ambil("tpt", 2026))
model <- lm(tpt ~ p0, data = d)
print(summary(model))
cat("REGRESI", coef(model), summary(model)$r.squared, "\n")
tanpa <- d[rownames(d) != "Kota Yogyakarta", ]
cat("TANPA_KOTA", cor(tanpa$p0, tanpa$tpt), cor.test(tanpa$p0, tanpa$tpt)$p.value, "\n")

# --- Bab 5: klaster hierarkis Ward pada data yang sudah diskalakan ---
x <- scale(sapply(c("p0", "tpt", "ipm", "upah", "gini"), terbaru))
pohon <- hclust(dist(x), method = "ward.D2")
cat("KLASTER", pohon$height, "\n")
print(cutree(pohon, k = 3))
cat("KELOMPOK", cutree(pohon, k = 3), "\n")

# --- Bab 6: tiga cara menebak, diuji pada tiga tahun terakhir ---
adu <- function(u) {
  hasil <- sapply(wilayah, function(w) {
    s <- data[data$ukuran == u & data$wilayah == w, ]; s <- s[order(s$tahun), ]
    t1 <- max(s$tahun); lama <- s[s$tahun <= t1 - 3, ]; baru <- s[s$tahun > t1 - 3, ]
    n <- nrow(lama); h <- baru$tahun - max(lama$tahun)
    a <- lama[lama$tahun >= max(lama$tahun) - 5, ][1, ]
    laju <- lama$nilai[n] * (lama$nilai[n] / a$nilai)^(h / (lama$tahun[n] - a$tahun))
    lurus <- predict(lm(nilai ~ tahun, data = lama), baru)
    # ARIMA(0,1,0) dengan drift: xreg berupa nomor urut waktu
    fit <- arima(lama$nilai, order = c(0, 1, 0), xreg = seq_len(n), method = "ML")
    selisih <- predict(fit, newxreg = n + h)$pred
    rowMeans(abs(rbind(laju, lurus, selisih = as.numeric(selisih)) / rep(baru$nilai, each = 3) - 1))
  })
  rowMeans(hasil)
}
cat("RAMAL_GK", adu("gk"), "\n")
cat("RAMAL_UMK", adu("umk"), "\n")
