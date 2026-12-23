import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getProxmoxSummary } from '@/api/proxmox'

// Ringkasan Proxmox untuk kiosk 1080p (GET /api/proxmox/summary di backend
// Zakanet). Polling 15 detik, sama dengan cache di backend.
export const useProxmoxStore = defineStore('proxmox', () => {
  const summary = ref(null)
  // null | 'PROXMOX_NOT_CONFIGURED' | 'PROXMOX_UNREACHABLE' | 'NETWORK'
  const errorCode = ref(null)
  const loaded = ref(false)
  let timer = null

  async function fetchSummary() {
    try {
      const res = await getProxmoxSummary()
      summary.value = res.data?.data ?? null
      errorCode.value = null
    } catch (err) {
      errorCode.value = err.response?.data?.error ?? 'NETWORK'
      // 503 = belum pernah berhasil di backend → tidak ada data sama sekali.
      // Error jaringan ke backend: data terakhir di browser tetap ditampilkan.
      if (err.response?.status === 503) summary.value = null
      console.error('[PROXMOX_FETCH_ERROR]', errorCode.value)
    } finally {
      loaded.value = true
    }
  }

  function startPolling(interval = 15000) {
    if (timer) return
    fetchSummary()
    timer = setInterval(fetchSummary, interval)
  }

  function stopPolling() {
    clearInterval(timer)
    timer = null
  }

  return { summary, errorCode, loaded, fetchSummary, startPolling, stopPolling }
})
