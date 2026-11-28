# cozy-weather-overlay (vendored)

Paket Web Component pihak ketiga (bukan npm registry — private package, tidak ada
dependency lain). File `cozy-weather-overlay.js` adalah build ESM resmi dari paket
tsb (`dist/cozy-weather-overlay.js`), di-vendor langsung ke sini karena tidak
dipublish ke registry npm manapun.

Jangan edit `cozy-weather-overlay.js` manual — kalau perlu versi baru, timpa file
ini dengan build ESM terbaru dari paket sumbernya.

Lihat `README.md` di folder ini untuk dokumentasi API lengkap (atribut `mode`,
`intensity`, `scenery`, event `weather-change`, helper `modeFromWeather()`, dst).

Dipasang di app ini lewat:
- `src/main.js` — `import '@/vendor/cozy-weather-overlay/cozy-weather-overlay.js'`
  (registrasi custom element `<cozy-weather-overlay>`, sekali saat app start).
- `vite.config.js` — `isCustomElement` supaya Vue compiler tidak coba resolve
  tag ini sebagai komponen Vue biasa.
- `src/stores/weatherOverlay.js` — state (mode/intensity/scenery) dipusatkan di
  sini via Pinia.
- `src/components/weather/WeatherOverlayHost.vue` — render `<cozy-weather-overlay>`
  yang terikat ke store, dipasang sekali di `App.vue`.
- `src/components/weather/WeatherTestPanel.vue` — tombol mengambang + panel kecil
  untuk ganti mode/intensity/scenery secara manual (TESTING ONLY, lihat komentar
  di file itu untuk cara melepasnya kalau sudah tidak diperlukan).
