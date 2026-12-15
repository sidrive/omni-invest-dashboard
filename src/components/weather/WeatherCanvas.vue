<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useWeatherOverlayStore } from '@/stores/weatherOverlay'
import { createWeatherEngine } from '@/utils/weatherEngine'
import { WEATHER_MAX_FPS } from '@/config/weather'

// Kanvas efek cuaca. mode 'ambient' = tipis di atas dashboard,
// 'full' = penuh di layar adzan. Target efek dibaca dari store (Open-Meteo).
const props = defineProps({
  mode: { type: String, default: 'ambient' },
})

const store = useWeatherOverlayStore()
const canvasEl = ref(null)
let engine = null

onMounted(() => {
  engine = createWeatherEngine(canvasEl.value, { mode: props.mode, maxFps: WEATHER_MAX_FPS })
  engine.setTargets(store.fx)
})
watch(
  () => store.fx,
  (fx) => engine?.setTargets(fx),
  { deep: true },
)
onBeforeUnmount(() => engine?.destroy())
</script>

<template>
  <canvas ref="canvasEl" class="wx-canvas" aria-hidden="true"></canvas>
</template>

<style scoped>
.wx-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  pointer-events: none;
}
</style>
