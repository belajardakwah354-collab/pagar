# Pagar 3D — Tanah 25 × 8 m

Desain 3D interaktif (Three.js) pagar keliling untuk tanah **25 × 8 m**:

- Lebar depan 8 m menghadap jalan (selatan), kedalaman 25 m ke belakang
- Keliling total 66 m: tembok ±62,3 m + gerbang geser besi 3,5 m
- Tinggi pagar bisa diatur (slider 1,5–2,2 m, bawaan 1,8 m)

## Konstruksi

| Bagian | Spesifikasi | Takaran |
|---|---|---|
| Pondasi | Batu belah menerus, penampang ±0,16 m² | Pasangan 1 semen : 4 pasir |
| Sloof + kolom praktis | Cor 15×20 cm / 15×15 cm, kolom tiap ±2,8 m | **1 semen : 2 pasir : 3 split**, air ±0,5 dari semen (20–25 L/sak) |
| Panel dinding | Kain geotekstil 2 lapis dicelup adonan + kawat ram di tengah, tebal total ±3 cm | **1 semen : 2 pasir** (pasirnya yang 2), air 0,40–0,45 dari berat semen |
| Penutup luar | Plester + cat anti-UV (wajib — geotekstil tidak tahan matahari) | 1 semen : 3 pasir |

## Fitur halaman

- Putar / zoom / geser (OrbitControls), 4 tombol tampak: Sudut, Depan, Samping, Atas
- Centang lapisan: pondasi, cor, panel, kawat ram, topi pagar, garis ukuran, lingkungan
- Gerbang geser bisa dibuka–ditutup (animasi)
- Hitungan bahan otomatis (semen, pasir, split, batu, besi, geotekstil, kawat ram)
- Modal **Rincian Biaya**: estimasi bahan, harga kasar Jawa Timur 2026

## Cara membuka

Buka `index.html` di browser (butuh internet untuk library Three.js dari CDN),
atau lewat Vercel: import repo ini, framework preset "Other", tanpa build command.

## Catatan

Ini desain konsep + estimasi, bukan gambar kerja struktur. Untuk tanah lunak /
pagar di atas 2 m, konsultasikan pondasi dan tulangan ke tukang/insinyur setempat.
