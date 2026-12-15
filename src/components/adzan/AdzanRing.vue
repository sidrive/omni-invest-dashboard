<script setup>
import { computed } from 'vue'

// Cincin hitung mundur: busur aksen mengosong seiring sisa waktu.
// Bagian tengahnya panel kaca (lihat .glass di AdzanTakeoverOverlay.vue).
const props = defineProps({
  remainingMs: { type: Number, default: null },
  totalMs: { type: Number, default: null },
  text: { type: String, default: '00:00' },
  caption: { type: String, default: '' },
})

const CIRC = 2 * Math.PI * 46
const dashOffset = computed(() => {
  if (!props.totalMs || props.remainingMs == null) return 0
  const frac = Math.max(0, Math.min(1, props.remainingMs / props.totalMs))
  return CIRC * (1 - frac)
})
</script>

<template>
  <div class="ring">
    <svg viewBox="0 0 100 100" class="ring-svg">
      <circle class="ring-bg" cx="50" cy="50" r="46" />
      <circle
        class="ring-pg"
        cx="50"
        cy="50"
        r="46"
        :stroke-dasharray="CIRC"
        :stroke-dashoffset="dashOffset"
      />
    </svg>
    <div class="ring-core adzan-glass adzan-glass--round">
      <div class="ring-text mono">{{ text }}</div>
      <div v-if="caption" class="ring-caption">{{ caption }}</div>
    </div>
  </div>
</template>

<style scoped>
.mono { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }

.ring { position: relative; width: 236px; height: 236px; }
.ring-svg { width: 100%; height: 100%; transform: rotate(-90deg); }
.ring-bg { fill: none; stroke: rgba(255, 255, 255, 0.22); stroke-width: 3; }
.ring-pg {
  fill: none;
  stroke: var(--adzan-accent, #e8c76f);
  stroke-width: 3.4;
  stroke-linecap: round;
  transition: stroke-dashoffset 1s linear, stroke 0.8s ease;
}
.ring-core {
  position: absolute;
  inset: 26px;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.ring-text { font-size: 58px; font-weight: 700; line-height: 1; color: #fff; letter-spacing: 0.01em; }
.ring-caption { font-size: 13px; margin-top: 8px; color: rgba(255, 255, 255, 0.8); }
</style>
