// Overlay cuaca: data dari Open-Meteo (publik, tanpa API key) untuk lokasi
// yang sama dengan jadwal shalat (config/adzan.js).
export const WEATHER_REFRESH_MS = 10 * 60_000

// Batas fps mesin canvas. 60 = paling halus; turunkan ke 30 kalau STB berat.
export const WEATHER_MAX_FPS = 60

// Target 0..1 per unsur efek. Mesin (utils/weatherEngine.js) menggeser nilai
// yang sedang tampil pelan-pelan ke target ini, jadi pergantian cuaca halus.
export const WEATHER_CALM = { rain: 0, wind: 0.1, cloud: 0, fog: 0, storm: 0 }

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

/**
 * Kode cuaca WMO dari Open-Meteo (`current.weather_code`) + curah hujan &
 * angin → kondisi untuk UI (label, ikon) dan target efek overlay.
 * https://open-meteo.com/en/docs (bagian "WMO Weather interpretation codes")
 */
export function conditionFromCurrent(cur) {
  const code = Number(cur?.weather_code ?? 0)
  const precip = Number(cur?.precipitation ?? 0) // mm (jam terakhir)
  const windKmh = Number(cur?.wind_speed_10m ?? 0)

  let key = 'cerah'
  let label = 'Cerah'
  let fx = { ...WEATHER_CALM, cloud: 0.1 }

  if (code === 2) {
    key = 'berawan'; label = 'Cerah berawan'; fx = { ...fx, cloud: 0.45, wind: 0.2 }
  } else if (code === 3) {
    key = 'berawan'; label = 'Berawan'; fx = { ...fx, cloud: 0.8, wind: 0.25, fog: 0.15 }
  } else if (code === 45 || code === 48) {
    key = 'kabut'; label = 'Berkabut'; fx = { ...fx, cloud: 0.6, fog: 0.7 }
  } else if (code >= 51 && code <= 57) {
    key = 'gerimis'; label = 'Gerimis'; fx = { ...fx, rain: 0.25, cloud: 0.7, fog: 0.2, wind: 0.15 }
  } else if ((code >= 61 && code <= 67) || (code >= 71 && code <= 86)) {
    // Salju (71–86) praktis tidak terjadi di lokasi ini — diperlakukan hujan.
    const heavy = code === 65 || code === 67 || code === 82
    key = 'hujan'
    label = heavy ? 'Hujan lebat' : 'Hujan'
    fx = { ...fx, rain: clamp(0.4 + precip * 0.05, heavy ? 0.85 : 0.4, 0.9), cloud: 0.9, fog: 0.35, wind: 0.35 }
  } else if (code >= 95) {
    key = 'badai'; label = 'Badai petir'; fx = { rain: 1, wind: 0.75, cloud: 1, fog: 0.5, storm: 1 }
  }

  // Angin kencang ditumpuk di kondisi apa pun (15 km/j mulai terasa, 45+ penuh).
  const windFx = clamp((windKmh - 15) / 30, 0, 1)
  fx.wind = Math.max(fx.wind, windFx)
  if (windKmh > 30 && fx.rain === 0) label = 'Berangin'

  return { key, label, fx }
}
