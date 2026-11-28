import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
// Registrasi custom element <cozy-weather-overlay> — lihat
// src/vendor/cozy-weather-overlay/NOTICE.md. Import sekali di sini saja,
// cukup untuk seluruh app (web component mendaftar dirinya sendiri ke
// customElements saat modul ini di-import).
import '@/vendor/cozy-weather-overlay/cozy-weather-overlay.js'

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
document.getElementById('app-loading')?.remove()
