<script setup>
import { computed } from 'vue'

// Grafik area kecil (nilai portofolio 30 hari). Digambar di viewBox tetap
// lalu direntangkan — cukup untuk tren, bukan untuk membaca angka.
const props = defineProps({
  values: { type: Array, default: () => [] },
  color: { type: String, default: '#34d399' },
})

const W = 300
const H = 60
const paths = computed(() => {
  const v = props.values.filter((x) => Number.isFinite(x))
  if (v.length < 2) return null
  const mn = Math.min(...v)
  const mx = Math.max(...v)
  const span = mx - mn || 1
  const pts = v.map((y, i) => [(i / (v.length - 1)) * W, H - 4 - ((y - mn) / span) * (H - 8)])
  const line = 'M' + pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')
  return { line, area: `${line}L${W} ${H}L0 ${H}Z` }
})
</script>

<template>
  <svg v-if="paths" class="ks" :viewBox="`0 0 ${W} ${H}`" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="ks-grad" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" :stop-color="color" stop-opacity="0.35" />
        <stop offset="1" :stop-color="color" stop-opacity="0" />
      </linearGradient>
    </defs>
    <path :d="paths.area" fill="url(#ks-grad)" />
    <path :d="paths.line" fill="none" :stroke="color" stroke-width="2" vector-effect="non-scaling-stroke" />
  </svg>
  <div v-else class="ks ks-empty">Grafik muncul setelah ada data minimal 2 hari</div>
</template>

<style scoped>
.ks { width: 100%; height: 56px; display: block; }
.ks-empty { display: flex; align-items: center; font-size: 16px; color: #6b7b84; }
</style>
