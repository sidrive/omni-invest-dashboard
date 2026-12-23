<script setup>
import { computed } from 'vue'

// Cincin persentase (CPU/RAM Proxmox). value = fraksi 0..1.
const props = defineProps({
  value: { type: Number, default: null },
  label: { type: String, required: true },
  sub: { type: String, default: '' },
  color: { type: String, default: '#34d399' },
})

const C = 2 * Math.PI * 42
const frac = computed(() => (props.value == null ? 0 : Math.max(0, Math.min(1, props.value))))
const text = computed(() => (props.value == null ? '—' : `${Math.round(frac.value * 100)}%`))
</script>

<template>
  <div class="kr">
    <div class="kr-dial">
      <svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="42" fill="none" stroke="#1d2830" stroke-width="8" />
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          :stroke="color"
          stroke-width="8"
          stroke-linecap="round"
          :stroke-dasharray="C"
          :stroke-dashoffset="C * (1 - frac)"
          transform="rotate(-90 50 50)"
          class="kr-arc"
        />
      </svg>
      <span class="kr-val mono">{{ text }}</span>
    </div>
    <div class="kr-label">{{ label }}</div>
    <div v-if="sub" class="kr-sub mono">{{ sub }}</div>
  </div>
</template>

<style scoped>
.mono { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }
.kr { text-align: center; }
.kr-dial { position: relative; width: 142px; height: 142px; margin: 0 auto; }
.kr-dial svg { width: 100%; height: 100%; display: block; }
.kr-arc { transition: stroke-dashoffset 0.8s ease; }
.kr-val { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 34px; font-weight: 700; color: #e6edf3; }
.kr-label { font-size: 18px; font-weight: 600; margin-top: 4px; color: #e6edf3; }
.kr-sub { font-size: 16px; color: #6b7b84; }
</style>
