// Tampilan layar penuh adzan (STB). Murni visual — tidak mempengaruhi
// state machine/timing di config/adzan.js.

// Efek "liquid glass" (backdrop-filter) pada panel kecil di layar penuh
// adzan & footer. Kalau STB terasa tersendat saat takeover, set ke false:
// tampilan kembali ke panel gelap semi-transparan biasa (layout sama).
export const ADZAN_GLASS = true

// Langit per waktu: gradasi atas→bawah, warna aksen (cincin, penanda tahap,
// dok jadwal aktif), benda langit + posisinya (persen layar), opasitas
// bintang, dan opasitas lampu jendela masjid.
export const ADZAN_SKY_THEMES = {
  imsak: { top: '#070c26', bottom: '#29336e', accent: '#c9c2ff', orb: 'moon', x: 78, y: 20, stars: 1, lit: 1 },
  subuh: { top: '#1b2257', bottom: '#e39a83', accent: '#ffd2b8', orb: 'sun', x: 18, y: 64, stars: 0.45, lit: 0.8 },
  dzuhur: { top: '#1256a6', bottom: '#79c0ee', accent: '#fff1b8', orb: 'sun', x: 84, y: 18, stars: 0, lit: 0 },
  ashar: { top: '#9a4f26', bottom: '#f0c07c', accent: '#fff0c9', orb: 'sun', x: 74, y: 32, stars: 0, lit: 0 },
  maghrib: { top: '#2a1747', bottom: '#ea6a3c', accent: '#ffc29a', orb: 'sun', x: 84, y: 66, stars: 0.3, lit: 0.9 },
  isya: { top: '#030918', bottom: '#172a5c', accent: '#e8d8a0', orb: 'moon', x: 22, y: 15, stars: 1, lit: 1 },
}

// Rentang garis waktu footer (menit sejak 00:00). Imsak ~04:00 s/d Isya
// ~19:30 sepanjang tahun di Indonesia, jadi 03:30–20:00 memberi sedikit
// ruang di kedua ujung.
export const ADZAN_TIMELINE_START_MIN = 3 * 60 + 30
export const ADZAN_TIMELINE_END_MIN = 20 * 60
