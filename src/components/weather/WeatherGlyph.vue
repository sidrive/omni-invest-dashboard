<script setup>
// Ikon kecil kondisi cuaca untuk pil (garis putih, mengikuti currentColor).
defineProps({
  condition: { type: String, default: 'cerah' },
  isDay: { type: Boolean, default: true },
})
</script>

<template>
  <svg class="wg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <template v-if="condition === 'cerah'">
      <template v-if="isDay">
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
      </template>
      <path v-else d="M20 14.5A8 8 0 0 1 9.5 4a7 7 0 1 0 10.5 10.5Z" />
    </template>
    <template v-else>
      <path d="M7 17.5h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6 1.5A3.3 3.3 0 0 0 7 17.5Z" :transform="condition === 'berawan' || condition === 'kabut' ? '' : 'translate(0,-3)'" />
      <path v-if="condition === 'gerimis'" d="M9 18.5l-.5 1.5M13 18.5l-.5 1.5M17 18.5l-.5 1.5" />
      <path v-else-if="condition === 'hujan'" d="M8.5 17.5l-1 3M12.5 17.5l-1 3M16.5 17.5l-1 3" />
      <path v-else-if="condition === 'badai'" d="M12.5 15.5l-2 3.5h3l-2 3.5" />
      <path v-else-if="condition === 'kabut'" d="M5 20.5h14M7 22.5h10" transform="translate(0,-1.5)" />
    </template>
  </svg>
</template>

<style scoped>
.wg { width: 1.15em; height: 1.15em; flex: none; display: block; }
</style>
