<script setup>
import { computed } from 'vue'
import AdzanSky from './AdzanSky.vue'
import AdzanRing from './AdzanRing.vue'
import WeatherCanvas from '@/components/weather/WeatherCanvas.vue'
import WeatherGlyph from '@/components/weather/WeatherGlyph.vue'
import { useWeatherOverlayStore } from '@/stores/weatherOverlay'
import './adzanGlass.css'
import { ADZAN_GLASS, ADZAN_SKY_THEMES } from '@/config/adzanTheme'
import { formatCountdown, formatClock } from '@/utils/adzanFormat'

// Layar penuh untuk fase takeover-adzan / takeover-iqomah / takeover-sholat
// (Imsak cuma pernah takeover-adzan — dijamin adzanStateMachine.js).
// Langit, aksen, dan posisi matahari/bulan mengikuti activeEvent.key.
const props = defineProps({
  phase: { type: String, required: true },
  activeEvent: { type: Object, required: true },
  events: { type: Array, default: () => [] },
  countdownRemainingMs: { type: Number, default: null },
  countdownTotalMs: { type: Number, default: null },
  countdownTarget: { type: Date, default: null },
  clockText: { type: String, default: '00:00:00' },
  dateText: { type: String, default: '' },
  hijriText: { type: String, default: null },
})

const weather = computed(() => useWeatherOverlayStore().current)

const key = computed(() => props.activeEvent?.key ?? 'isya')
const isImsak = computed(() => key.value === 'imsak')
const isSholat = computed(() => props.phase === 'takeover-sholat')
const accent = computed(() => (ADZAN_SKY_THEMES[key.value] ?? ADZAN_SKY_THEMES.isya).accent)

const STEPS = [
  { phase: 'takeover-adzan', label: 'Adzan' },
  { phase: 'takeover-iqomah', label: 'Iqomah' },
  { phase: 'takeover-sholat', label: 'Sholat' },
]
const stepIndex = computed(() => STEPS.findIndex((s) => s.phase === props.phase))

const subLabel = computed(() => {
  if (isImsak.value) return 'Menjelang imsak'
  return { 'takeover-adzan': 'Menjelang adzan', 'takeover-iqomah': 'Menuju iqomah', 'takeover-sholat': 'Waktu sholat' }[props.phase] ?? ''
})

const countdownText = computed(() => formatCountdown(props.countdownRemainingMs))
const caption = computed(() => {
  if (!props.countdownTarget) return ''
  const what = props.phase === 'takeover-iqomah' ? 'iqomah' : isImsak.value ? 'imsak' : 'adzan'
  return `${what} pukul ${formatClock(props.countdownTarget)}`
})
</script>

<template>
  <div :class="['ov-root', { 'adzan-glass-on': ADZAN_GLASS }]" :style="{ '--adzan-accent': accent }">
    <AdzanSky :event-key="key" :lit-boost="isSholat" />
    <WeatherCanvas mode="full" />

    <div class="ov-top">
      <div class="ov-pill adzan-glass">
        <b>{{ dateText }}</b><template v-if="hijriText"> · {{ hijriText }}</template>
      </div>
      <div class="ov-pill ov-right adzan-glass">
        <template v-if="weather">
          <span class="ov-wx"><WeatherGlyph :condition="weather.key" :is-day="weather.isDay" /><b class="mono">{{ weather.temp }}°</b>{{ weather.label }}</span>
          <i class="ov-sep"></i>
        </template>
        <span class="ov-clock mono">{{ clockText }}</span>
      </div>
    </div>

    <div class="ov-core">
      <div v-if="!isImsak" class="ov-steps adzan-glass">
        <template v-for="(s, i) in STEPS" :key="s.phase">
          <span v-if="i > 0" class="ov-step-line"></span>
          <span :class="['ov-step', { 'ov-step--on': i === stepIndex, 'ov-step--done': i < stepIndex }]">
            <i></i>{{ s.label }}
          </span>
        </template>
      </div>

      <div class="ov-sublabel">{{ subLabel }}</div>
      <div class="ov-name">{{ activeEvent.label }}</div>

      <transition name="ov-swap" mode="out-in">
        <div v-if="isSholat" key="sholat" class="ov-breath">
          <span class="ov-breath-wave"></span>
          <span class="ov-breath-wave ov-breath-wave--2"></span>
          <div class="ov-breath-orb adzan-glass adzan-glass--round"></div>
        </div>
        <AdzanRing
          v-else
          key="ring"
          class="ov-ring"
          :remaining-ms="countdownRemainingMs"
          :total-ms="countdownTotalMs"
          :text="countdownText"
          :caption="caption"
        />
      </transition>
    </div>

    <div class="ov-dock adzan-glass">
      <div
        v-for="ev in events"
        :key="ev.key"
        :class="['ov-dock-item', { 'ov-dock-item--on': ev.key === key }]"
      >
        <span>{{ ev.label }}</span>
        <b class="mono">{{ formatClock(ev.time) }}</b>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mono { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }

.ov-root {
  position: absolute;
  inset: 0;
  /* Leaflet menaruh kontrolnya di z-index ~1000 di dalam stacking context
     peta — overlay ini harus jauh di atasnya supaya benar2 menutup semua. */
  z-index: 9999;
  overflow: hidden;
  color: #fff;
  background: #050a18;
}

/* Masuk: lingkaran membesar dari bawah tengah; keluar: fade. Dipakai lewat
   <transition name="adzan-reveal"> di StbDashboardView.vue. */
.adzan-reveal-enter-active { transition: clip-path 0.9s cubic-bezier(0.6, 0, 0.2, 1); }
.adzan-reveal-enter-from { clip-path: circle(0% at 50% 100%); }
.adzan-reveal-enter-to { clip-path: circle(130% at 50% 100%); }
.adzan-reveal-leave-active { transition: opacity 0.6s ease; }
.adzan-reveal-leave-to { opacity: 0; }

.ov-top {
  position: absolute;
  left: 26px;
  right: 26px;
  top: 22px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}
.ov-pill { padding: 6px 14px; border-radius: 999px; font-size: 14px; color: rgba(255, 255, 255, 0.9); }
.ov-pill b { font-weight: 700; color: #fff; }
.ov-right { display: flex; align-items: center; gap: 10px; }
.ov-clock { font-size: 15px; font-weight: 700; color: #fff; }
.ov-wx { display: flex; align-items: center; gap: 6px; }
.ov-wx b { font-weight: 700; color: #fff; }
.ov-sep { width: 1px; height: 16px; background: linear-gradient(180deg, transparent, rgba(255, 255, 255, 0.45), transparent); }

.ov-core {
  position: absolute;
  left: 0;
  right: 0;
  top: 9%;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.ov-steps {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 16px;
  border-radius: 999px;
  font-size: 13px;
  margin-bottom: 20px;
}
.ov-step { display: flex; align-items: center; gap: 6px; opacity: 0.55; transition: opacity 0.4s ease, color 0.4s ease; }
.ov-step i { width: 8px; height: 8px; border-radius: 50%; border: 1.5px solid currentColor; }
.ov-step--on { opacity: 1; color: var(--adzan-accent); font-weight: 700; }
.ov-step--on i { background: currentColor; }
.ov-step--done { opacity: 0.85; }
.ov-step--done i { background: #fff; border-color: #fff; }
.ov-step-line { width: 22px; height: 1.5px; background: rgba(255, 255, 255, 0.35); }

.ov-sublabel { font-size: 17px; color: rgba(255, 255, 255, 0.85); margin-bottom: 4px; }
.ov-name {
  font-size: 64px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.01em;
  text-shadow: 0 3px 20px rgba(0, 0, 0, 0.3);
}
.ov-ring { margin-top: 22px; }

/* Waktu sholat: bola kaca diam, hanya gelombang di sekitarnya yang
   bergerak (elemen kaca tidak dianimasikan). Tanpa teks. */
.ov-breath { position: relative; width: 236px; height: 236px; margin-top: 22px; display: flex; align-items: center; justify-content: center; }
.ov-breath-wave {
  position: absolute;
  inset: 30px;
  border-radius: 50%;
  border: 2.5px solid var(--adzan-accent);
  animation: ovBreath 5s ease-in-out infinite;
}
.ov-breath-wave--2 { inset: 0; opacity: 0.35; animation-delay: -2.5s; }
@keyframes ovBreath {
  0%, 100% { transform: scale(0.88); opacity: 0.25; }
  50% { transform: scale(1); opacity: 0.9; }
}
.ov-breath-orb {
  width: 124px;
  height: 124px;
  border-radius: 50%;
  background: radial-gradient(circle at 50% 120%, var(--adzan-accent), transparent 70%), rgba(8, 12, 28, 0.42);
}
.adzan-glass-on .ov-breath-orb {
  background:
    radial-gradient(circle at 50% 120%, var(--adzan-accent), transparent 70%),
    linear-gradient(135deg, rgba(255, 255, 255, 0.26), rgba(255, 255, 255, 0.05));
}

.ov-swap-enter-active,
.ov-swap-leave-active { transition: opacity 0.5s ease, transform 0.5s ease; }
.ov-swap-enter-from,
.ov-swap-leave-to { opacity: 0; transform: scale(0.94); }

.ov-dock {
  position: absolute;
  left: 50%;
  bottom: 18px;
  transform: translateX(-50%);
  display: flex;
  gap: 3px;
  padding: 5px;
  border-radius: 999px;
}
.ov-dock-item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 5px 16px;
  border-radius: 999px;
  font-size: 12px;
  line-height: 1.25;
  color: rgba(255, 255, 255, 0.8);
  min-width: 82px;
}
.ov-dock-item b { font-size: 13px; font-weight: 600; color: #fff; }
.ov-dock-item--on {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.95), var(--adzan-accent));
  box-shadow: inset 0 1px 0 #fff, 0 3px 10px rgba(0, 0, 0, 0.2);
  color: #14151c;
  font-weight: 600;
}
.ov-dock-item--on b { color: #14151c; font-weight: 700; }

@media (prefers-reduced-motion: reduce) {
  .ov-breath-wave { animation: none; }
  .adzan-reveal-enter-active,
  .adzan-reveal-leave-active,
  .ov-swap-enter-active,
  .ov-swap-leave-active { transition: none; }
}

/* Layar Full HD (1920x1080): ukuran elemen didesain untuk ~1024x768, jadi
   diperbesar 1.5x. Hanya blok UI yang di-zoom — langit & kanvas cuaca
   (ukurannya dibaca dari getBoundingClientRect) sengaja tidak disentuh. */
@media (min-width: 1600px) {
  .ov-top,
  .ov-core,
  .ov-dock { zoom: 1.5; }
}

@media (max-width: 700px) {
  .ov-name { font-size: 44px; }
  .ov-dock-item { min-width: 0; padding: 4px 8px; }
}
</style>
