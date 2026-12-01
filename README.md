# 🌱 EMBERGARDEN — Kebun Empat Musim

[![Make the best gardening game](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_campaign=best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/DadayXz-code/makefun-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_campaign=best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/DadayXz-code/makefun-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_campaign=best-gardening-game-20261201-2200)

Tanam, siram, dan panen melewati empat musim — Semi, Panas, Gugur, Dingin — dalam
20 hari berkebun. Game berkebun 2D orisinal yang berjalan sepenuhnya offline di
browser desktop, tanpa build step dan tanpa permintaan jaringan.

## Cara bermain

- **Pilih benih** di rak kiri (tombol 1–4) — Wortel cepat panen, Tomat seimbang,
  Bunga Matahari suka panas, Labu lambat tapi mahal.
- **Klik bedeng kosong** untuk menanam, **klik tanaman** untuk menyiram dengan
  watering can, **klik tanaman berkilau** untuk memanen.
- **Usir siput** dengan sekali klik sebelum ia memakan pertumbuhan tanamanmu.
- **Akhiri hari** (Spasi) untuk menumbuhkan tanaman; hujan menyiram gratis,
  musim panas mengeringkan tanah lebih cepat, musim dingin membekukan bedeng.
- **Penuhi target panen** tiap musim untuk bonus koin; tiap musim punya tanaman
  favorit yang harga jualnya naik.
- **Beli benih** (B), ganti alat siram (W), jeda (P), bisu (M).

Setelah 20 hari, layar akhir menampilkan skor, total panen, dan bintang kebunmu.

## Struktur

- `game/index.html` — halaman permainan (canvas 2D)
- `game/src/config.js` — tanaman, musim, dan angka penyeimbang
- `game/src/world.js` — aturan: bedeng, air, musim, hama, hari
- `game/src/render.js` — semua gambar: langit, tanah, tanaman, HUD
- `game/src/input.js` — mouse dan keyboard
- `game/src/audio.js` — suara synth WebAudio prosedural
- `game/src/shots.js` — adegan screenshot deterministik
- `game/src/main.js` — loop utama dan layar
- `main.ts` — program penyerahan (menyalin `game/` + `screenshots/` ke `/output`)

## Menjalankan lokal

```sh
node serve.ts
# buka http://localhost:8080
```

## Lisensi

MIT — lihat [LICENSE](LICENSE).

---

Built for [make.fun](https://make.fun/?ref=c1yxpfdh) — [bounty gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200?ref=c1yxpfdh).
