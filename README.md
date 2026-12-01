# Pagar 3D — Tanah ±40 × 28 m (2 Kubangan)

## Struktur file (dipecah biar ringkas & ringan)

```
index.html / kerangka.html / proses.html   ← shell tipis (HTML + panel saja)
assets/css/base.css                        ← gaya dasar bersama
assets/css/index|kerangka|proses.css       ← gaya khas tiap halaman
assets/js/common.js                        ← material, helper mesh, label, easing
assets/js/worker.js                        ← figur pekerja + pose + efek gali
assets/js/index|kerangka|proses.js         ← logika tiap halaman
```

Kode bersama (pekerja, helper 3D, material) hanya ditulis sekali di
`common.js` / `worker.js` dan di-cache browser untuk semua halaman — halaman
utama turun dari ±43 KB jadi ±7 KB, halaman proses dari ±39 KB jadi ±2,5 KB.

Desain 3D interaktif (Three.js) pagar keliling untuk tanah **±40,2 × 27,6 m** (hasil ukur satelit 1 Des 2026; di dalam ada 2 kubangan asli ±39×13 m & ±40×10 m; gerbang di sisi barat):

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

## Tombol PLAY di halaman utama

Di halaman utama ada tombol **▶ PLAY** besar: sekali klik, dua pekerja animasi
membangun pagar keliling tanah ±40 × 28 m tahap demi tahap dari awal (gali pondasi →
pondasi batu → sloof + kolom cor → bentang kawat ram → tempel panel → topi +
gerbang), mengikuti garis bangun keliling tanah. Tombol ⏹ di panel bawah
mengembalikan tampilan ke pagar jadi.

## Halaman kerangka (`kerangka.html`)

3D khusus rancangan kerangka: detail 1 bidang (pondasi, sloof, kolom, balok atas —
semua dengan tulangan besi Ø10 + begel Ø6 yang terlihat lewat beton transparan/X-ray),
kawat ram sebagai tulangan panel, slider "ledakkan" untuk memisahkan lapisan panel
(kain–semen luar / kawat ram / kain–semen dalam), plus mode kerangka keliling (1 bidang contoh).
Tinggi total pagar 1,8 m = sloof 0,20 + panel 1,35 + balok atas 0,15 + topi 0,10
(pondasi 0,45 m tertanam). Kerangka versi ini DITAMBAH balok atas cor 12×15 dibanding
desain awal, supaya ujung kolom terikat dan tidak goyang.

## Halaman animasi proses (`proses.html`) — VERSI DETAIL 3 MENIT

Animasi 3D proses pembuatan 1 bidang pagar oleh 2 pekerja animasi, **12 bab,
total 180 detik**: ukur & gali (15″) → **racik & aduk DETAIL 45″** (7 sub-langkah:
gelar bahan → takar ember berlabel 1 semen/2 pasir/3 split → tuang berurutan →
aduk kering → kawah + tuang air ±½ ember bertahap → aduk basah → uji konsistensi)
→ batu pondasi (12″) → tulangan (15″) → cor sloof & kolom (15″) → kawat ram (15″) →
celup & tempel panel (18″) → plester (15″) → curing siram (8″) → balok atas + topi
(12″) → cat anti-UV (5″) → selesai + cek ukuran (5″).
Ada "sutradara kamera" (preset close-up per bab, bisa dimatikan; zoom/putar manual
selalu bebas), label presisi melayang (galian 50×45 cm, begel Ø6 jarak 15 cm, lubang
ram 2,5 cm, panel 3 cm, tinggi 1,8 m), chip loncat per bab, dan kecepatan 0,5–4×.

## Cara membuka

Buka `index.html` di browser (butuh internet untuk library Three.js dari CDN),
atau lewat Vercel: import repo ini, framework preset "Other", tanpa build command.

## Catatan

Ini desain konsep + estimasi, bukan gambar kerja struktur. Untuk tanah lunak /
pagar di atas 2 m, konsultasikan pondasi dan tulangan ke tukang/insinyur setempat.
