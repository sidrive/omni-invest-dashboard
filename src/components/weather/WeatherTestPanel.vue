<script setup>
// Tombol mengambang + panel kecil untuk ganti mode/intensity/scenery overlay
// cuaca secara manual — KHUSUS TESTING, belum terhubung ke API cuaca
// sungguhan (lihat README paket untuk contoh integrasi modeFromWeather() +
// Open-Meteo kalau nanti mau dibuat otomatis berdasarkan cuaca asli).
//
// Cara melepas panel ini kalau sudah tidak diperlukan: hapus baris
// `<WeatherTestPanel />` di App.vue (dan import-nya) — WeatherOverlayHost.vue
// + store tetap bisa dipakai tanpa panel ini kalau mode/intensity/scenery
// mau di-drive dari sumber lain (mis. API cuaca asli).
import { ref } from 'vue'
import { useWeatherOverlayStore } from '@/stores/weatherOverlay'

const store = useWeatherOverlayStore()
const open = ref(false)

const MODES = [
  { value: 'off', label: 'Mati' },
  { value: 'wind', label: 'Angin' },
  { value: 'rain', label: 'Hujan' },
  { value: 'storm', label: 'Badai' },
]
const SCENERY_OPTIONS = [
  { value: 'full', label: 'Penuh (+ rumah & pohon)' },
  { value: 'light', label: 'Ringan (latar saja)' },
  { value: 'off', label: 'Mati (cuma efek)' },
]
</script>

<template>
  <div class="weather-test-panel">
    <button
      class="weather-fab"
      :class="{ active: open }"
      title="Testing: ganti cuaca / setting overlay"
      @click="open = !open"
    >
      🌦️
    </button>

    <transition name="fade">
      <div v-if="open" class="weather-panel">
        <div class="weather-panel-header">
          <span>Weather Overlay</span>
          <span class="weather-panel-tag">testing</span>
          <span class="weather-panel-close" @click="open = false">×</span>
        </div>

        <div class="weather-panel-section">
          <div class="weather-panel-label">Mode</div>
          <div class="weather-mode-row">
            <button
              v-for="m in MODES"
              :key="m.value"
              class="weather-mode-btn"
              :class="{ active: store.mode === m.value }"
              @click="store.setMode(m.value)"
            >
              {{ m.label }}
            </button>
          </div>
        </div>

        <div class="weather-panel-section">
          <div class="weather-panel-label">
            Intensity <span class="mono">{{ store.intensity.toFixed(2) }}</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            :value="store.intensity"
            @input="store.setIntensity(Number($event.target.value))"
          />
        </div>

        <div class="weather-panel-section">
          <div class="weather-panel-label">Scenery</div>
          <select
            class="weather-select"
            :value="store.scenery"
            @change="store.setScenery($event.target.value)"
          >
            <option v-for="s in SCENERY_OPTIONS" :key="s.value" :value="s.value">
              {{ s.label }}
            </option>
          </select>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.weather-test-panel {
  position: fixed;
  right: 18px;
  bottom: 18px;
  z-index: 2000;
  font-family: var(--font-ui);
}

.weather-fab {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font-size: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 24px -8px rgba(0, 0, 0, 0.6);
}
.weather-fab.active,
.weather-fab:hover {
  border-color: var(--accent);
  background: var(--bg3);
}

.weather-panel {
  position: absolute;
  right: 0;
  bottom: 56px;
  width: 240px;
  padding: 14px;
  border-radius: 12px;
  background: var(--bg3);
  border: 1px solid var(--border);
  box-shadow: 0 16px 40px -12px rgba(0, 0, 0, 0.7);
}

.weather-panel-header {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 700;
  color: var(--text);
  margin-bottom: 12px;
}
.weather-panel-tag {
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--warn);
  background: rgba(255, 217, 61, 0.14);
  border: 1px solid rgba(255, 217, 61, 0.3);
  padding: 1px 6px;
  border-radius: 20px;
}
.weather-panel-close {
  margin-left: auto;
  cursor: pointer;
  color: var(--text2);
  font-size: 16px;
  line-height: 1;
}
.weather-panel-close:hover { color: var(--text); }

.weather-panel-section { margin-bottom: 12px; }
.weather-panel-section:last-child { margin-bottom: 0; }
.weather-panel-label {
  font-size: 10px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text2);
  margin-bottom: 6px;
}
.mono { font-family: var(--font-mono); }

.weather-mode-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}
.weather-mode-btn {
  padding: 6px 8px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text2);
  font-size: 11.5px;
  cursor: pointer;
}
.weather-mode-btn.active {
  border-color: var(--accent);
  background: rgba(0, 229, 160, 0.1);
  color: var(--accent);
}

.weather-select {
  width: 100%;
  padding: 6px 8px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font-size: 11.5px;
}

input[type='range'] { width: 100%; }

.fade-enter-active, .fade-leave-active { transition: opacity 0.15s, transform 0.15s; }
.fade-enter-from, .fade-leave-to { opacity: 0; transform: translateY(6px); }
</style>
