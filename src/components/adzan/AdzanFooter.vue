<script setup>
import { computed } from 'vue'
import AdzanTimeline from './AdzanTimeline.vue'
import WeatherGlyph from '@/components/weather/WeatherGlyph.vue'
import { useWeatherOverlayStore } from '@/stores/weatherOverlay'
import './adzanGlass.css'
import { ADZAN_GLASS } from '@/config/adzanTheme'
import { formatCountdown, formatClock } from '@/utils/adzanFormat'

// phase: 'idle' -> garis waktu hari ini + kapsul "berapa lama lagi";
// 'notification' -> kapsul emas dengan progress bar + hitung mundur untuk
// activeEvent. Fase takeover ditangani AdzanTakeoverOverlay.vue (menutup
// seluruh frame, bukan cuma footer ini).
const props = defineProps({
  events: { type: Array, default: () => [] },
  nextEvent: { type: Object, default: null },
  phase: { type: String, default: 'idle' },
  activeEvent: { type: Object, default: null },
  countdownRemainingMs: { type: Number, default: null },
  countdownTotalMs: { type: Number, default: null },
  now: { type: Date, required: true },
})

// Cuaca saat ini digabung ke pil jadwal (satu kapsul, dipisah garis tipis).
const weather = computed(() => useWeatherOverlayStore().current)

// "2j 10m lagi" / "35 menit lagi" — sampai waktu shalat berikutnya.
const nextIn = computed(() => {
  if (!props.nextEvent) return ''
  const totalMin = Math.max(0, Math.ceil((props.nextEvent.time.getTime() - props.now.getTime()) / 60_000))
  const h = Math.floor(totalMin / 60)
  const m = totalMin % 60
  return h ? `${h}j ${m}m lagi` : `${m} menit lagi`
})

// Persen jendela notifikasi yang sudah lewat (bar terisi menuju adzan).
const notifPct = computed(() => {
  if (!props.countdownTotalMs || props.countdownRemainingMs == null) return 0
  return Math.max(0, Math.min(100, (1 - props.countdownRemainingMs / props.countdownTotalMs) * 100))
})
</script>

<template>
  <div :class="['af-root', { 'adzan-glass-on': ADZAN_GLASS }]">
    <transition name="af-swap">
      <div v-if="phase === 'notification' && activeEvent" key="notif" class="af-layer af-notif adzan-glass">
        <span class="af-crescent"></span>
        <div class="af-notif-text">
          <b>{{ activeEvent.label }} · <span class="mono">{{ formatClock(activeEvent.time) }}</span></b>
          <small>{{ activeEvent.key === 'imsak' ? 'Menjelang imsak' : 'Menjelang adzan' }}</small>
        </div>
        <div class="af-bar"><i :style="{ width: `${notifPct}%` }"></i></div>
        <div class="af-countdown mono">{{ formatCountdown(countdownRemainingMs) }}</div>
        <template v-if="weather">
          <i class="af-sep af-sep--gold"></i>
          <span class="af-wx af-wx--gold"><WeatherGlyph :condition="weather.key" :is-day="weather.isDay" /><b class="mono">{{ weather.temp }}°</b></span>
        </template>
      </div>
      <div v-else key="idle" class="af-layer af-idle">
        <AdzanTimeline :events="events" :next-event="nextEvent" :now="now" />
        <div v-if="nextEvent || weather" class="af-pill adzan-glass">
          <template v-if="weather">
            <span class="af-wx"><WeatherGlyph :condition="weather.key" :is-day="weather.isDay" /><b class="mono">{{ weather.temp }}°</b><span class="af-wx-label">{{ weather.label }}</span></span>
            <i v-if="nextEvent" class="af-sep"></i>
          </template>
          <template v-if="nextEvent">
            <span>{{ nextEvent.label }} <span class="mono">{{ formatClock(nextEvent.time) }}</span></span>
            <b>{{ nextIn }}</b>
          </template>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.mono { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }

.af-root { position: relative; width: 100%; height: 100%; }
/* Cahaya hijau/emas samar di belakang footer supaya panel kaca punya
   sesuatu untuk dibiaskan (latar dashboard aslinya gelap datar). */
.af-root.adzan-glass-on {
  background:
    radial-gradient(60% 140% at 20% 100%, rgba(52, 211, 153, 0.12), transparent),
    radial-gradient(50% 140% at 85% 100%, rgba(232, 199, 111, 0.1), transparent);
}

.af-layer { position: absolute; inset: 0; display: flex; align-items: center; gap: 14px; }

.af-pill {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 13px;
  color: #e6edf3;
  border-color: rgba(52, 211, 153, 0.28);
}
.af-pill > b { color: #34d399; font-weight: 600; }

/* Segmen cuaca di dalam pil yang sama — dipisah garis tipis vertikal */
.af-wx { display: flex; align-items: center; gap: 6px; color: #cfe3ff; }
.af-wx b { font-weight: 700; color: #fff; }
.af-wx-label { color: #9fb0b8; }
.af-wx--gold { color: #f0d184; }
.af-wx--gold b { color: #f4e3b0; font-size: 15px; }
.af-sep { flex: none; width: 1px; height: 16px; background: linear-gradient(180deg, transparent, rgba(255, 255, 255, 0.35), transparent); }
.af-sep--gold { height: 22px; background: linear-gradient(180deg, transparent, rgba(240, 209, 132, 0.5), transparent); }

.af-notif {
  inset: 8px 0;
  padding: 0 18px;
  border-radius: 999px;
  overflow: hidden;
  border-color: rgba(240, 209, 132, 0.35);
}
.adzan-glass-on .af-notif {
  background: linear-gradient(135deg, rgba(240, 209, 132, 0.2), rgba(240, 209, 132, 0.04));
  border-color: rgba(240, 209, 132, 0.38);
}
/* Kilau yang melintas — elemen terpisah (bukan panel kacanya) yang
   digeser dengan transform. */
.af-notif::after {
  content: '';
  position: absolute;
  inset: 0;
  width: 30%;
  background: linear-gradient(90deg, transparent, rgba(255, 236, 180, 0.12), transparent);
  animation: afSweep 3.5s ease-in-out infinite;
  pointer-events: none;
}
@keyframes afSweep {
  from { transform: translateX(-100%); }
  to { transform: translateX(420%); }
}

.af-crescent { flex: none; width: 20px; height: 20px; border-radius: 50%; box-shadow: inset -6px 2px 0 0 #e8c76f; }
.af-notif-text { display: flex; flex-direction: column; line-height: 1.2; }
.af-notif-text b { font-size: 14px; color: #f4e3b0; font-weight: 600; }
.af-notif-text small { font-size: 11px; color: #b9a46a; }
.af-bar { flex: 1; height: 4px; border-radius: 4px; background: rgba(232, 199, 111, 0.15); overflow: hidden; }
.af-bar i { display: block; height: 100%; background: linear-gradient(90deg, #b08a35, #f0d184); transition: width 1s linear; }
.af-countdown { font-size: 24px; font-weight: 700; color: #f0d184; letter-spacing: 0.02em; }

.af-swap-enter-active,
.af-swap-leave-active { transition: opacity 0.5s ease, transform 0.5s ease; }
.af-swap-enter-from,
.af-swap-leave-to { opacity: 0; transform: translateY(40%); }

@media (prefers-reduced-motion: reduce) {
  .af-notif::after { animation: none; }
  .af-swap-enter-active,
  .af-swap-leave-active { transition: none; }
}
</style>
