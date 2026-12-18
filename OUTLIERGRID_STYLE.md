# OutlierGrid: Panduan Gaya Video (permanen)

Panduan ini berlaku untuk SEMUA video OutlierGrid. Baca file ini sebelum membuat atau mengubah video apa pun.
Bahasa konten di layar dan voiceover: Inggris (target audiens AS). Bahasa komunikasi dengan saya: Indonesia.

## 1. Identitas visual: "the grid"

Nama channel adalah OutlierGrid, jadi grid dijadikan ciri khas yang tidak dimiliki channel fakta lain.

- **Latar dasar**: hitam pekat `#0A0A0E`, dengan grid tipis (garis 1px, putih opasitas 6%, jarak 60px) yang bergerak sangat pelan (parallax).
- **Gaya "blueprint / HUD ilmiah"**: garis ukur, label kecil, tanda centang skala, koordinat, angka monospace. Setiap fakta terasa seperti sedang "diukur", bukan sekadar ditampilkan.
- **Warna**:
  - Oranye matahari `#FF7A1A`: aksen utama, kata kunci, angka penting.
  - Cyan cahaya `#5CE1E6`: semua yang berhubungan dengan cahaya, waktu, kecepatan.
  - Putih `#F5F5F0`: teks utama.
  - Abu `#8A8A95`: label sekunder.
  - Maksimal 2 warna aksen dalam satu layar.
- **Font** (via `@remotion/google-fonts`):
  - Judul: `Archivo Black`, huruf kapital, tracking sedikit rapat.
  - Caption: `Inter` (weight 700–800).
  - Angka dan label HUD: `JetBrains Mono`.
- **Watermark**: `@OutlierGrid` kecil, opasitas 40%, di kiri atas (bukan di tengah bawah).

## 1b. Ukuran minimum (pada lebar 1080 px)

- Label HUD (tag monospace, keterangan kecil): minimal **28 px**.
- Angka dan label di dalam diagram (jarak, nama objek, satuan): minimal **36 px**.
- Ikon (mobil, kantong, planet kecil, simbol): minimal **64 px** (sisi terpanjang).
- Teks angka dan label diagram selalu **horizontal**, tidak pernah miring mengikuti garis.

## 2. Komposisi dan safe zone Shorts (1080×1920)

- Area bawah ±25% tertutup judul dan tombol YouTube. Jangan taruh teks penting di sana.
- Sisi kanan ±15% tertutup tombol like/comment. Jangan taruh teks penting di sana.
- Judul adegan di sekitar y = 18–28%. Visual utama di tengah. Caption di sekitar y = 62–70%.
- Sediakan helper `SafeZoneOverlay` yang bisa dinyalakan saat preview untuk mengecek.

## 3. Caption

- Ambil timestamp per kata dari audio voiceover (pakai `@remotion/install-whisper-cpp` + `@remotion/captions`, atau timestamp dari ElevenLabs kalau tersedia). Jangan menebak timing.
- Tampilkan 2–4 kata per potongan, rata tengah, dengan stroke/shadow tipis supaya terbaca di atas visual apa pun.
- Kata yang sedang diucapkan: putih penuh dengan sedikit scale pop (1.0 → 1.08, spring). Kata kunci (angka, kata emosional): oranye atau cyan.
- Jarak antar kata harus tetap terlihat saat kata aktif membesar: pakai gap tetap di container flex (sekitar 0.3em) plus margin sekitar 0.07em per kata, dan scale dengan `transform-origin: center`. Jangan mengandalkan spasi biasa, karena kata yang di-scale akan menempel ke kata di sebelahnya.
- Kalau video loop, caption terakhir dipudarkan dalam 0,3 detik terakhir supaya frame terakhir identik dengan frame pertama.
- JANGAN tampilkan kata berikutnya dalam keadaan pudar (gaya lama). Satu potongan muncul, lalu diganti potongan berikutnya.
- Caption SELALU di y = 62–70% tinggi layar, di semua adegan, tanpa pengecualian. Kalau sebuah diagram bertabrakan dengan caption, yang digeser adalah diagramnya (ke atas), bukan caption-nya.

## 4. Gerak dan ritme

- Visual harus berubah setiap 1,5–2,5 detik (cut, zoom, elemen baru, atau perubahan angka). Tidak boleh ada frame diam lebih dari 3 detik.
- Semua animasi memakai `spring()` atau easing `Easing.bezier(0.22, 1, 0.36, 1)`. Hindari gerak linear kecuali untuk counter.
- Kamera virtual: push-in pelan terus-menerus (scale 1.00 → 1.06 per adegan) supaya tidak terasa statis.
- Angka besar selalu dianimasikan sebagai counter (`JetBrains Mono`, tabular numbers), dengan satuan muncul setelah angka selesai.
- Transisi: whip/zoom, match cut (bentuk yang sama di adegan berikutnya), atau grid wipe (grid "menyapu" layar). Jangan memakai crossfade biasa sebagai default.
- Adegan diagram (peta jarak, orbit, penampang) juga wajib bergerak: tambahkan gerak kamera (zoom ke subjek lalu pull-back, pan, atau rotasi pelan). Tidak ada adegan yang terlihat diam lebih dari 3 detik.
- Diagram utama dibuat besar dan ditaruh di tengah layar (area x 8–82%, y 18–62%), bukan kecil di pojok.
- Counter langsung bergerak dari 0 ke angka tujuan saat adegan dimulai. Jangan tertahan di "~0" atau menunggu kata tertentu. Jangan menampilkan persentase/progress yang tidak berubah.

## 5. Proporsi visual original vs stok

- Minimal 70% durasi berisi motion graphic buatan sendiri: diagram, peta skala, counter, ilustrasi vektor.
- Footage stok (Pixabay/Coverr) maksimal 30%, dipakai sebagai suasana. Selalu di-grade (kontras naik, saturasi turun ±20%, tint hangat/dingin sesuai palet) dan diberi overlay grid + vignette supaya menyatu dengan gaya channel.
- Setiap video WAJIB punya minimal 3 adegan animasi yang dirancang khusus untuk topiknya (bukan komponen generik yang hanya diganti teksnya).

## 6. Suara

- Voiceover: target loudness sekitar -14 LUFS.
- Musik latar: dari YouTube Audio Library atau buatan sendiri. Volume jauh di bawah suara (sekitar -28 sampai -30 LUFS saat ada voiceover), dengan ducking otomatis.
- SFX: whoosh di transisi, tick halus di counter, riser sebelum twist, impact/sub-boom pelan di hook. Jangan berlebihan, maksimal 1 SFX per 2 detik.
- Simpan sumber dan lisensi setiap audio dan footage di `credits.md` per video.

## 7. Aturan anti "inauthentic content"

Ini wajib, supaya channel tidak dianggap pabrik konten bertemplate:

1. **Urutan adegan tidak boleh sama** antar video. Komponen boleh dipakai ulang, tapi susunan dan desain adegan inti harus berbeda.
2. **Variasi jenis hook**: pernyataan mengejutkan, pertanyaan, eksperimen pikiran, perbandingan skala, "mitos vs fakta". Jangan pakai jenis yang sama di 3 video berturut-turut.
3. **Setiap video punya minimal 1 twist** yang jarang dibahas channel lain, plus penjelasan singkat "kenapa", bukan hanya daftar angka.
4. **Akurasi**: setiap angka punya sumber terpercaya (NASA, ESA, jurnal, universitas). Tulis sumbernya di `description.md` per video. Kalau angkanya hanya perkiraan, naskah harus menyebutnya sebagai perkiraan.
5. **Penutup**: boleh loop ke kalimat pertama, tapi jangan selalu memakai kalimat penutup yang sama.

## 8. Struktur kode yang disarankan

- `src/brand/`: token warna, font, `GridBackground`, `Watermark`, `SafeZoneOverlay`.
- `src/components/`: blok yang bisa dipakai ulang (`KineticTitle`, `NumberCounter`, `CaptionTrack`, `MeasureLine`, `HudLabel`, `StockClip` dengan grade otomatis).
- `src/videos/<slug>/`: adegan khusus per video, `script.txt`, `voiceover.mp3`, `captions.json`, `credits.md`, `description.md`.
- Timing semua adegan diambil dari timestamp voiceover, bukan angka frame yang ditulis manual.

## 9. Render dan QA

- Output: 1080×1920, 30fps, H.264, kualitas tinggi (CRF ±18), audio AAC 192 kbps.
- Sebelum render penuh, render still di setiap awal adegan, lalu cek:
  - teks tidak masuk safe zone terlarang;
  - caption terbaca di atas visual paling terang;
  - tidak ada frame kosong atau elemen yang terpotong.
- Pastikan durasi video = durasi voiceover + maksimal 0,5 detik.
