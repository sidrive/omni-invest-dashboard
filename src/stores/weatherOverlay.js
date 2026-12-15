import { defineStore } from 'pinia'
import { ref } from 'vue'

// State untuk <cozy-weather-overlay> (web component vendored, lihat
// src/vendor/cozy-weather-overlay/NOTICE.md). Dipusatkan di store supaya
// WeatherOverlayHost.vue (yang render elemennya) dan sumber data cuaca
// nanti tidak perlu saling kenal — keduanya cukup baca/tulis store ini.
// (Panel tes manual WeatherTestPanel.vue sudah dihapus.)
export const useWeatherOverlayStore = defineStore('weatherOverlay', () => {
  // 'off' | 'wind' | 'rain' | 'storm'
  const mode = ref('off')
  // 0..1 — kekuatan efek (opacity layer cuaca)
  const intensity = ref(0.7)
  // 'full' | 'light' | 'off' — full = + rumah & pohon, light = cuma latar,
  // off = efek cuaca saja tanpa latar/scenery. 'light' dipilih sebagai
  // default karena app ini padat (dashboard/tabel), sesuai rekomendasi
  // README paket untuk menghindari scenery menutupi konten.
  const scenery = ref('light')

  function setMode(next) {
    mode.value = next
  }
  function setIntensity(next) {
    intensity.value = next
  }
  function setScenery(next) {
    scenery.value = next
  }

  return { mode, intensity, scenery, setMode, setIntensity, setScenery }
})
