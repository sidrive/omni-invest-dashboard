# cozy-weather-overlay

Overlay cuaca bergaya desa (angin kencang, hujan lebat, badai petir) sebagai **Web Component**.
Satu paket yang sama bisa dipakai di app Vue 2, Vue 3, React, atau HTML biasa. Tanpa dependency.

- Tidak menangkap klik (`pointer-events: none`) dan `aria-hidden="true"`.
- Style dan aset terisolasi di Shadow DOM, jadi tidak bentrok dengan CSS app.
- Menghormati `prefers-reduced-motion` (animasi dan kilat petir dimatikan).
- Aman di-import di SSR (Nuxt/Next): tidak menyentuh DOM saat import di server.
- Tidak menampilkan suhu atau lokasi.

## Coba demo

Buka `demo/index.html` di browser (tanpa server). Demo memakai `dist/cozy-weather-overlay.iife.js`.

## Build dan test

```bash
npm run build   # menghasilkan dist/ (ESM + IIFE), SVG di-inline sebagai data URI
npm test        # build + unit test modeFromWeather
```

Aset sumber ada di `assets/`. Ubah SVG di sana lalu jalankan `npm run build`.

## API

```html
<cozy-weather-overlay mode="rain" intensity="0.6" scenery="light"></cozy-weather-overlay>
```

| Atribut / properti | Nilai | Default | Keterangan |
|---|---|---|---|
| `mode` | `off` `wind` `rain` `storm` | `off` | Efek yang tampil. |
| `intensity` | `0` sampai `1` | `1` | Mengatur kekuatan efek (opacity layer cuaca). |
| `scenery` | `full` `light` `off` | `full` | `full` = latar + rumah + pohon, `light` = hanya latar, `off` = efek saja. |
| `disabled` | boolean | tidak ada | Mematikan overlay (setara `mode="off"`), cocok untuk toggle "matikan efek" di pengaturan user. |

Event: `weather-change` dengan `detail: { mode, previous }`.

CSS custom property (set di elemen atau di `:root`):

| Variabel | Default | Fungsi |
|---|---|---|
| `--cozy-weather-z` | `9999` | z-index overlay |
| `--cozy-weather-scenery-opacity` | `.22` | opacity latar |
| `--cozy-weather-prop-opacity` | `.8` | opacity rumah dan pohon |

### Rekomendasi untuk app yang padat

`scenery="full"` menaruh rumah dan pohon di kiri bawah dan bisa menutupi konten
(lihat demo). Untuk dashboard, tabel, atau form, pakai `scenery="light"` atau `scenery="off"`.

## Mengubah data cuaca jadi mode

```js
import { modeFromWeather } from 'cozy-weather-overlay';

modeFromWeather({ weatherCode: 95 });                         // 'storm'
modeFromWeather({ precipitation: 4 });                        // 'rain'
modeFromWeather({ windSpeed: 45 });                           // 'wind'
modeFromWeather({ windSpeed: 45 }, { windKmh: 30 });          // ambang bisa disetel
```

Prioritas: storm, lalu rain, lalu wind, lalu off.

| Pemicu | Default |
|---|---|
| storm | WMO code 95, 96, 99 |
| rain | WMO code 63, 65, 66, 67, 81, 82, atau `precipitation >= 2.5` mm/jam |
| wind | `windSpeed >= 40` km/jam atau `windGusts >= 60` km/jam |

Ambang ini titik awal, silakan sesuaikan dengan penyedia data cuaca dan kebutuhan app.

Contoh dengan [Open-Meteo](https://open-meteo.com) (kode WMO dan km/jam sudah sesuai default):

```js
const url = 'https://api.open-meteo.com/v1/forecast?latitude=-6.2&longitude=106.8'
  + '&current=weather_code,precipitation,wind_speed_10m,wind_gusts_10m';
const { current } = await (await fetch(url)).json();

overlay.mode = modeFromWeather({
  weatherCode: current.weather_code,
  precipitation: current.precipitation,
  windSpeed: current.wind_speed_10m,
  windGusts: current.wind_gusts_10m,
});
```

Catatan privasi: request ke API cuaca membutuhkan koordinat. Gunakan lokasi kasar (kota/wilayah)
dan cache hasilnya (misalnya 10 sampai 15 menit) supaya tidak menembak API di setiap render.

## Integrasi

### HTML biasa

```html
<cozy-weather-overlay id="weather"></cozy-weather-overlay>
<script src="dist/cozy-weather-overlay.iife.js"></script>
<script>document.getElementById('weather').mode = 'rain';</script>
```

### Vue 3

```js
// main.js
import 'cozy-weather-overlay';
// vite.config.js
// vue({ template: { compilerOptions: { isCustomElement: (t) => t === 'cozy-weather-overlay' } } })
```

```vue
<template>
  <cozy-weather-overlay :mode="mode" :intensity="0.7" scenery="light" />
</template>
<script setup>
import { ref } from 'vue';
import { modeFromWeather } from 'cozy-weather-overlay';
const mode = ref('off');
// mode.value = modeFromWeather(dataDariApi);
</script>
```

### Vue 2

```js
// main.js
import 'cozy-weather-overlay';
Vue.config.ignoredElements = ['cozy-weather-overlay'];
```

```vue
<template>
  <cozy-weather-overlay :mode="mode" intensity="0.7" scenery="light"></cozy-weather-overlay>
</template>
```

Di Vue 2, nilai di-set sebagai atribut, jadi `intensity` dikirim sebagai string. Itu sudah ditangani komponen.

### React

```jsx
import 'cozy-weather-overlay';

export const Weather = ({ mode }) => (
  <cozy-weather-overlay mode={mode} intensity="0.7" scenery="light" />
);
```

Untuk TypeScript, deklarasikan elemen di JSX/Vue jika perlu. Tipe kelas ada di `src/index.d.ts`.

### Memasang di beberapa app

1. Jadikan folder ini paket internal (npm private registry, git dependency, atau workspace monorepo).
2. Di tiap app: import sekali di entry point, pasang `<cozy-weather-overlay>` sekali di root layout,
   lalu isi `mode` dari state atau API cuaca.
3. Sediakan toggle di pengaturan user yang mengisi atribut `disabled`.

## Perubahan dari starter pack

- Bug `\n` literal di demo lama dihapus.
- Layer yang bergeser (awan, angin, daun, hujan) dibuat sedikit lebih besar dari viewport agar tepinya tidak terlihat saat animasi.
- Awan juga tampil di mode hujan (di starter pack hanya di badai).
- Opsi `scenery` dan `intensity`, event `weather-change`, dan `modeFromWeather()` ditambahkan.
- Animasi dijeda saat mode `off`, dan layer disembunyikan setelah fade-out selesai.
