<script setup>
import { computed } from 'vue'
import { formatClock } from '@/utils/adzanFormat'
import { ADZAN_TIMELINE_START_MIN, ADZAN_TIMELINE_END_MIN } from '@/config/adzanTheme'

// Garis waktu hari ini untuk footer STB (fase idle): tiap waktu shalat
// diletakkan sesuai jamnya, garis hijau terisi sampai jam sekarang, titik
// waktu berikutnya berdenyut.
const props = defineProps({
  events: { type: Array, default: () => [] },
  nextEvent: { type: Object, default: null },
  now: { type: Date, required: true },
})

const minutesOf = (d) => d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60
const pos = (min) =>
  Math.max(0, Math.min(100, ((min - ADZAN_TIMELINE_START_MIN) / (ADZAN_TIMELINE_END_MIN - ADZAN_TIMELINE_START_MIN)) * 100))

const fillPct = computed(() => pos(minutesOf(props.now)))

// Imsak & Subuh cuma berjarak ~10 menit — label keduanya pasti bertumpuk.
// Yang bukan "berikutnya" di antara keduanya ditampilkan sebagai titik kecil
// tanpa label (default: Imsak yang dikecilkan).
const nodes = computed(() => {
  const nextKey = props.nextEvent?.key
  const nowMin = minutesOf(props.now)
  return props.events.map((ev) => {
    const min = minutesOf(ev.time)
    const mini = (ev.key === 'imsak' && nextKey !== 'imsak') || (ev.key === 'subuh' && nextKey === 'imsak')
    return {
      key: ev.key,
      label: ev.label,
      time: formatClock(ev.time),
      left: pos(min),
      next: ev.key === nextKey,
      done: ev.key !== nextKey && min < nowMin,
      mini,
    }
  })
})
</script>

<template>
  <div class="tl">
    <div class="tl-track"></div>
    <div class="tl-fill" :style="{ width: `${fillPct}%` }"></div>
    <div
      v-for="n in nodes"
      :key="n.key"
      :class="['tl-node', { 'tl-node--next': n.next, 'tl-node--done': n.done, 'tl-node--mini': n.mini }]"
      :style="{ left: `${n.left}%` }"
    >
      <span class="tl-label">{{ n.label }}</span>
      <i class="tl-dot"></i>
      <span class="tl-time mono">{{ n.time }}</span>
    </div>
  </div>
</template>

<style scoped>
.mono { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }

.tl { position: relative; flex: 1; height: 100%; margin: 0 18px; }
.tl-track,
.tl-fill { position: absolute; left: 0; top: 50%; height: 2px; margin-top: -1px; border-radius: 2px; }
.tl-track { right: 0; background: #1f2a32; }
.tl-fill { background: linear-gradient(90deg, #1f6f55, #34d399); transition: width 1s linear; }
.tl-fill::after {
  content: '';
  position: absolute;
  right: -4px;
  top: 50%;
  width: 8px;
  height: 8px;
  margin-top: -4px;
  border-radius: 50%;
  background: #bff5df;
}

.tl-node {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: 7px 0;
}
.tl-label,
.tl-time { white-space: nowrap; font-size: 11px; line-height: 1; color: #5b6b74; }
.tl-label { font-weight: 600; }
.tl-dot { width: 8px; height: 8px; border-radius: 50%; background: #2a3740; position: relative; }

.tl-node--done .tl-label,
.tl-node--done .tl-time { color: #3c4a52; }
.tl-node--done .tl-dot { background: #1f6f55; }

.tl-node--next .tl-label { color: #e6edf3; }
.tl-node--next .tl-time { color: #e6edf3; font-weight: 600; }
.tl-node--next .tl-dot { background: #34d399; }
.tl-node--next .tl-dot::after {
  content: '';
  position: absolute;
  inset: -5px;
  border-radius: 50%;
  border: 1.5px solid #34d399;
  animation: tlPing 2s ease-out infinite;
}
@keyframes tlPing {
  from { transform: scale(0.6); opacity: 1; }
  to { transform: scale(1.8); opacity: 0; }
}

.tl-node--mini .tl-label,
.tl-node--mini .tl-time { visibility: hidden; }
.tl-node--mini .tl-dot { width: 5px; height: 5px; }

@media (prefers-reduced-motion: reduce) {
  .tl-node--next .tl-dot::after { animation: none; }
}
</style>
