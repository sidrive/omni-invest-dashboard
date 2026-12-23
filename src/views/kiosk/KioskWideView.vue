<script setup>
import { computed, onMounted, onUnmounted } from 'vue'
import { useReportStore } from '@/stores/report'
import { usePortfolioStore } from '@/stores/portfolio'
import { usePortfolioHistoryStore } from '@/stores/portfolioHistory'
import { useMonitorStore } from '@/stores/monitor'
import { useProxmoxStore } from '@/stores/proxmox'
import { useAdzanState } from '@/composables/useAdzanState'
import { useClock } from '@/composables/useSTBMode'
import KioskInvestPanel from '@/components/kiosk/KioskInvestPanel.vue'
import KioskProxmoxPanel from '@/components/kiosk/KioskProxmoxPanel.vue'
import KioskClientPanel from '@/components/kiosk/KioskClientPanel.vue'
import AdzanFooter from '@/components/adzan/AdzanFooter.vue'
import AdzanTakeoverOverlay from '@/components/adzan/AdzanTakeoverOverlay.vue'
import WeatherCanvas from '@/components/weather/WeatherCanvas.vue'
import { formatDateLongId } from '@/utils/adzanFormat'
import '@/components/kiosk/kiosk.css'

// Kiosk layar lebar 1920x1080: tiga kolom Omni-Invest | Proxmox | Zakanet.
// STB 4:3 (1024x768 / ~1205x904) tetap memakai StbDashboardView dua panel.
// Desain: artifact "Kiosk tiga panel 1080p"; kontrak data:
// docs/handoff/kiosk-data-api.md.
const reportStore = useReportStore()
const portfolioStore = usePortfolioStore()
const historyStore = usePortfolioHistoryStore()
const monitorStore = useMonitorStore()
const proxmoxStore = useProxmoxStore()
const { now } = useClock()

const {
  events: adzanEvents,
  nextEvent: adzanNextEvent,
  phase: adzanPhase,
  activeEvent: adzanActiveEvent,
  countdownTarget: adzanCountdownTarget,
  countdownRemainingMs: adzanCountdownMs,
  phaseTotalMs: adzanPhaseTotalMs,
  isTakeover: adzanIsTakeover,
  hijriText: adzanHijriText,
} = useAdzanState(now)

const pad = (n) => String(n).padStart(2, '0')
const clockStr = computed(() => {
  const d = now.value
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
})
const dateStr = computed(() => formatDateLongId(now.value))

let reportTimer = null
onMounted(async () => {
  reportStore.fetchReport()
  portfolioStore.fetchPortfolio()
  reportTimer = setInterval(() => reportStore.fetchReport(), 60_000)
  historyStore.startPolling()
  proxmoxStore.startPolling()
  monitorStore.startStatsPolling()
  await monitorStore.fetchClusters()
  monitorStore.startPolling(10_000)
})
onUnmounted(() => {
  clearInterval(reportTimer)
  historyStore.stopPolling()
  proxmoxStore.stopPolling()
  monitorStore.stopStatsPolling()
  monitorStore.stopPolling()
})
</script>

<template>
  <div class="kw kk-root">
    <header class="kw-top">
      <div class="kw-brand">Omni Home<small>Investasi · Server · Jaringan</small></div>
      <div class="kw-pill">{{ dateStr }}<template v-if="adzanHijriText"> · {{ adzanHijriText }}</template></div>
      <div class="kw-clock mono">{{ clockStr }}</div>
    </header>

    <main class="kw-main">
      <KioskInvestPanel />
      <KioskProxmoxPanel />
      <KioskClientPanel :now="now" />
    </main>

    <footer class="kw-foot">
      <AdzanFooter
        :events="adzanEvents"
        :next-event="adzanNextEvent"
        :phase="adzanPhase === 'notification' ? 'notification' : 'idle'"
        :active-event="adzanActiveEvent"
        :countdown-remaining-ms="adzanCountdownMs"
        :countdown-total-ms="adzanPhaseTotalMs"
        :now="now"
      />
    </footer>

    <!-- Efek cuaca tipis; layar adzan punya kanvas cuaca penuhnya sendiri -->
    <div v-if="!adzanIsTakeover" class="kw-weather"><WeatherCanvas mode="ambient" /></div>

    <transition name="adzan-reveal">
      <AdzanTakeoverOverlay
        v-if="adzanIsTakeover && adzanActiveEvent"
        :phase="adzanPhase"
        :active-event="adzanActiveEvent"
        :events="adzanEvents"
        :countdown-remaining-ms="adzanCountdownMs"
        :countdown-total-ms="adzanPhaseTotalMs"
        :countdown-target="adzanCountdownTarget"
        :clock-text="clockStr"
        :date-text="dateStr"
        :hijri-text="adzanHijriText"
      />
    </transition>
  </div>
</template>

<style scoped>
.mono { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }

.kw {
  position: fixed;
  inset: 0;
  display: grid;
  grid-template-rows: 84px minmax(0, 1fr) 88px;
  background: var(--kk-bg);
  color: var(--kk-tx);
  font-family: 'Inter', system-ui, sans-serif;
  font-size: 18px;
  overflow: hidden;
}

.kw-top { display: flex; align-items: center; gap: 23px; padding: 0 25px; border-bottom: 1px solid var(--kk-bd); }
.kw-brand { font-size: 24px; font-weight: 800; letter-spacing: -0.01em; margin-right: auto; }
.kw-brand small { font-size: 17px; font-weight: 500; color: var(--kk-t3); margin-left: 12px; }
.kw-pill {
  padding: 8px 19px;
  border-radius: 99px;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.03));
  border: 1px solid rgba(255, 255, 255, 0.14);
  font-size: 17px;
  color: var(--kk-t2);
}
.kw-clock { font-size: 40px; font-weight: 700; }

.kw-main {
  display: grid;
  grid-template-columns: 38fr 28fr 34fr;
  gap: 17px;
  padding: 17px 25px;
  min-height: 0;
}

/* Footer jadwal shalat: komponen didesain untuk 60px → diperbesar 1.45x */
.kw-foot { border-top: 1px solid var(--kk-bd); display: flex; align-items: center; padding: 0 12px; }
.kw-foot > * { zoom: 1.45; }

/* Di atas peta Leaflet (z ~1000), di bawah layar adzan (z 9999) */
.kw-weather { position: absolute; inset: 0; z-index: 1500; pointer-events: none; }
</style>
