<script setup>
import { useWeatherOverlayStore } from '@/stores/weatherOverlay'

// Dipasang SEKALI di App.vue, di luar percabangan STB/normal supaya efeknya
// tampil di kedua mode. Elemen ini sendiri pointer-events:none + aria-hidden
// (lihat README paket), jadi aman ditaruh di atas segala UI tanpa mengganggu
// interaksi apa pun — termasuk kiosk STB yang tanpa mouse/keyboard.
const store = useWeatherOverlayStore()
</script>

<template>
  <cozy-weather-overlay
    :mode="store.mode"
    :intensity="store.intensity"
    :scenery="store.scenery"
  />
</template>
