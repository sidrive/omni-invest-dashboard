import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getCurrentWeather } from '@/api/weather'
import { ADZAN_LOCATION } from '@/config/adzan'
import { WEATHER_REFRESH_MS, WEATHER_CALM, conditionFromCurrent } from '@/config/weather'

// Cuaca saat ini (Open-Meteo) + target efek overlay. Dibaca oleh
// WeatherCanvas.vue (efek), pil cuaca di AdzanFooter/AdzanTakeoverOverlay,
// dan AdzanSky.vue (langit ikut mendung). Polling dimulai sekali di App.vue.
export const useWeatherOverlayStore = defineStore('weatherOverlay', () => {
  // { temp, label, key, isDay } — null sampai fetch pertama berhasil
  const current = ref(null)
  // Target 0..1: rain, wind, cloud, fog, storm (lihat config/weather.js)
  const fx = ref({ ...WEATHER_CALM })
  const error = ref(null)
  let timer = null

  async function fetchNow() {
    try {
      const res = await getCurrentWeather(ADZAN_LOCATION.latitude, ADZAN_LOCATION.longitude)
      const cur = res.data?.current
      if (!cur) throw new Error('Respons cuaca tidak lengkap')
      const cond = conditionFromCurrent(cur)
      current.value = {
        temp: Math.round(Number(cur.temperature_2m)),
        label: cond.label,
        key: cond.key,
        isDay: cur.is_day !== 0,
      }
      fx.value = cond.fx
      error.value = null
    } catch (err) {
      // Data lama tetap dipakai — overlay tidak ikut hilang hanya karena
      // satu kali gagal fetch.
      console.error('[WEATHER_FETCH_ERROR]', err)
      error.value = 'Gagal memuat cuaca'
    }
  }

  function startPolling() {
    if (timer) return
    fetchNow()
    timer = setInterval(fetchNow, WEATHER_REFRESH_MS)
  }

  function stopPolling() {
    clearInterval(timer)
    timer = null
  }

  return { current, fx, error, fetchNow, startPolling, stopPolling }
})
