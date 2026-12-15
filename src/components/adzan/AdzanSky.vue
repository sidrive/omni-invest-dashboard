<script setup>
import { computed } from 'vue'
import { ADZAN_SKY_THEMES } from '@/config/adzanTheme'
import { useWeatherOverlayStore } from '@/stores/weatherOverlay'

// Latar layar penuh adzan: langit per waktu (crossfade antar waktu lewat
// opacity saja), bintang, matahari/bulan, dan siluet masjid 3 lapis.
// Semua animasi cuma transform/opacity — aman untuk GPU STB.
const props = defineProps({
  eventKey: { type: String, default: 'isya' },
  // Lampu jendela masjid dinyalakan penuh saat waktu sholat.
  litBoost: { type: Boolean, default: false },
})

const keys = Object.keys(ADZAN_SKY_THEMES)

// Langit ikut cuaca asli: makin mendung makin kelabu, badai makin gelap;
// matahari/bulan & bintang meredup di balik awan. Transisi lewat CSS opacity.
const wx = useWeatherOverlayStore()
const overcast = computed(() => Math.min(0.85, Math.max(0, (wx.fx.cloud - 0.4) * 1.4)))
const stormy = computed(() => wx.fx.storm * 0.9)
const clearness = computed(() => 1 - Math.max(overcast.value, stormy.value))
const theme = computed(() => ADZAN_SKY_THEMES[props.eventKey] ?? ADZAN_SKY_THEMES.isya)
const litOpacity = computed(() =>
  props.litBoost ? Math.max(0.6, theme.value.lit) : theme.value.lit * 0.6,
)

// Skyline kota lapis tengah — deterministik (bukan Math.random) supaya
// bentuknya sama setiap render.
const skylinePath = (() => {
  let d = 'M0 300L0 250'
  let x = 0
  let seed = 7
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280
  while (x < 1000) {
    const w = 30 + rnd() * 50
    const h = 200 + rnd() * 50
    d += `L${x} ${h}`
    d += rnd() > 0.7 ? `Q${x + w / 2} ${h - 30} ${x + w} ${h}` : `L${x + w} ${h}`
    x += w
  }
  return d + 'L1000 300Z'
})()
</script>

<template>
  <div class="sky-root" aria-hidden="true">
    <div
      v-for="k in keys"
      :key="k"
      :class="['sky-layer', { 'sky-layer--on': k === eventKey }]"
      :style="{ background: `linear-gradient(180deg, ${ADZAN_SKY_THEMES[k].top}, ${ADZAN_SKY_THEMES[k].bottom})` }"
    ></div>

    <div class="sky-layer sky-layer--overcast" :style="{ opacity: overcast }"></div>
    <div class="sky-layer sky-layer--storm" :style="{ opacity: stormy }"></div>

    <div class="sky-stars" :style="{ opacity: theme.stars * clearness }"></div>
    <div class="sky-stars sky-stars--b" :style="{ '--stars': theme.stars * clearness }"></div>

    <div
      :class="['sky-orb', `sky-orb--${theme.orb}`]"
      :style="{ left: `${theme.x}%`, top: `${theme.y}%`, opacity: 0.15 + clearness * 0.85 }"
    ></div>

    <svg class="sky-mosque" viewBox="0 0 1000 300" preserveAspectRatio="xMidYMax slice">
      <path
        d="M0 300L0 215Q120 180 260 205T540 195T800 200T1000 190L1000 300Z"
        fill="rgba(0,0,0,.16)"
      />
      <path :d="skylinePath" fill="rgba(0,0,0,.3)" />
      <rect x="0" y="250" width="1000" height="50" fill="rgba(0,0,0,.62)" />
      <g transform="translate(0,-24)">
        <g fill="rgba(0,0,0,.58)">
          <rect x="300" y="226" width="400" height="50" />
          <rect x="380" y="190" width="240" height="40" />
          <path d="M405 192Q405 112 500 100Q595 112 595 192Z" />
          <rect x="497" y="70" width="6" height="34" />
          <circle cx="500" cy="64" r="7" />
          <rect x="330" y="118" width="24" height="110" />
          <path d="M326 120L342 82L358 120Z" />
          <rect x="646" y="118" width="24" height="110" />
          <path d="M642 120L658 82L674 120Z" />
          <path d="M300 228Q300 196 330 192Q360 196 360 228Z" />
          <path d="M640 228Q640 196 670 192Q700 196 700 228Z" />
        </g>
        <g class="sky-lit" fill="#ffe7a8" :style="{ opacity: litOpacity }">
          <path d="M430 270v-26q12-14 24 0v26Z" />
          <path d="M488 270v-30q12-16 24 0v30Z" />
          <path d="M546 270v-26q12-14 24 0v26Z" />
          <rect x="410" y="200" width="10" height="16" rx="5" />
          <rect x="580" y="200" width="10" height="16" rx="5" />
        </g>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.sky-root { position: absolute; inset: 0; overflow: hidden; }

.sky-layer { position: absolute; inset: 0; opacity: 0; transition: opacity 1.2s ease; }
.sky-layer--on { opacity: 1; }
.sky-layer--overcast { background: linear-gradient(180deg, #4a5462, #96a0ac); transition: opacity 2.5s ease; }
.sky-layer--storm { background: linear-gradient(180deg, #161b26, #38404e); transition: opacity 2.5s ease; }

.sky-stars {
  position: absolute;
  inset: 0 0 30% 0;
  transition: opacity 1.2s ease;
  background-image:
    radial-gradient(1.5px 1.5px at 12% 18%, #fff 50%, transparent 51%),
    radial-gradient(1px 1px at 28% 40%, #fff 50%, transparent 51%),
    radial-gradient(1.5px 1.5px at 44% 12%, #fff 50%, transparent 51%),
    radial-gradient(1px 1px at 63% 30%, #fff 50%, transparent 51%),
    radial-gradient(1.5px 1.5px at 82% 22%, #fff 50%, transparent 51%),
    radial-gradient(1px 1px at 92% 46%, #fff 50%, transparent 51%),
    radial-gradient(1px 1px at 6% 52%, #fff 50%, transparent 51%),
    radial-gradient(1px 1px at 54% 50%, #fff 50%, transparent 51%);
}
.sky-stars--b { background-position: 70px 40px; animation: skyTwinkle 4s ease-in-out infinite alternate; }
@keyframes skyTwinkle { from { opacity: 0.15; } to { opacity: var(--stars, 1); } }

.sky-orb {
  position: absolute;
  width: 72px;
  height: 72px;
  margin: -36px 0 0 -36px;
  border-radius: 50%;
  transition: left 1.2s ease, top 1.2s ease, background 1.2s ease, box-shadow 1.2s ease, opacity 2.5s ease;
}
.sky-orb--sun {
  background: radial-gradient(circle at 40% 40%, #fffbe6, #ffd36b 70%);
  box-shadow: 0 0 0 20px rgba(255, 220, 130, 0.14), 0 0 0 52px rgba(255, 220, 130, 0.07);
}
.sky-orb--moon { background: transparent; box-shadow: inset -18px 7px 0 0 #f3e7b8; }

.sky-mosque { position: absolute; left: 0; right: 0; bottom: 0; width: 100%; display: block; }
.sky-lit { transition: opacity 1.2s ease; }

@media (prefers-reduced-motion: reduce) {
  .sky-stars--b { animation: none; }
}
</style>
