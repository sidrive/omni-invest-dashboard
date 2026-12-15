import axios from 'axios'

// Open-Meteo adalah API cuaca publik pihak ketiga tanpa API key (bukan
// backend Omni-Invest/Zakanet) — base URL fixed, sama untuk semua environment.
const weatherApi = axios.create({
  baseURL: 'https://api.open-meteo.com/v1',
  timeout: 15000,
})

export const getCurrentWeather = (latitude, longitude) =>
  weatherApi.get('/forecast', {
    params: {
      latitude,
      longitude,
      current: 'temperature_2m,weather_code,precipitation,wind_speed_10m,is_day',
      timezone: 'Asia/Jakarta',
    },
  })

export default weatherApi
