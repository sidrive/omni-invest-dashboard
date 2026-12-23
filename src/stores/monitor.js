import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getClients, getClusters, getClientStats, syncClients as apiSyncClients } from '@/api/monitor'
import { parseDateSafe, offlineSince } from '@/utils/time'

export const useMonitorStore = defineStore('monitor', () => {
  // ── State ──
  const clients = ref([])
  const clusters = ref([])
  const loading = ref(false)
  const error = ref(null)
  const lastSyncAt = ref(null)
  let pollingTimer = null
  // Statistik 24 jam (uptime, insiden per jam) — null sampai berhasil diambil
  const stats = ref(null)
  let statsTimer = null

  // ── Getters ──
  const online = computed(() => !error.value && lastSyncAt.value != null)
  const totalCount = computed(() => clients.value.length)
  const onlineCount = computed(() => clients.value.filter((c) => c.status === 'online').length)
  const offlineCount = computed(() => clients.value.filter((c) => c.status === 'offline').length)
  // "inactive" = dinonaktifkan manual lewat zakanet-monitoring-frontend
  // (bukan gangguan jaringan) — dihitung terpisah dari offline supaya tidak
  // ikut mempengaruhi uptimePct (device yang sengaja dimatikan bukan insiden).
  const inactiveCount = computed(() => clients.value.filter((c) => c.status === 'inactive').length)
  const uptimePct = computed(() =>
    totalCount.value ? Math.round((onlineCount.value / totalCount.value) * 1000) / 10 : 0,
  )
  const offlineList = computed(() =>
    clients.value
      .filter((c) => c.status === 'offline')
      .slice()
      // Urut "paling lama offline" pakai offline_since (fallback last_ping
      // untuk data lama) — bukan last_ping mentah, yang terus ke-update
      // tiap percobaan ping walau gagal dan bikin urutannya salah.
      .sort(
        (a, b) =>
          (parseDateSafe(offlineSince(a))?.getTime() ?? 0) -
          (parseDateSafe(offlineSince(b))?.getTime() ?? 0),
      ),
  )
  const inactiveList = computed(() =>
    clients.value
      .filter((c) => c.status === 'inactive')
      .slice()
      .sort(
        (a, b) =>
          (parseDateSafe(a.inactive_since)?.getTime() ?? 0) -
          (parseDateSafe(b.inactive_since)?.getTime() ?? 0),
      ),
  )

  function clusterNameOf(clusterId) {
    const c = clusters.value.find((cl) => cl.id === clusterId)
    return c ? c.name : '—'
  }

  // ── Actions ──
  async function fetchClients() {
    loading.value = true
    error.value = null
    try {
      const res = await getClients()
      clients.value = Array.isArray(res.data?.data) ? res.data.data : []
      lastSyncAt.value = new Date()
    } catch (err) {
      console.error('[MONITOR_FETCH_CLIENTS_ERROR]', err)
      error.value = 'Backend Zakanet tidak dapat dihubungi'
      clients.value = []
    } finally {
      loading.value = false
    }
  }

  async function fetchClusters() {
    try {
      const res = await getClusters()
      clusters.value = Array.isArray(res.data) ? res.data : []
    } catch (err) {
      console.error('[MONITOR_FETCH_CLUSTERS_ERROR]', err)
    }
  }

  async function sync() {
    try {
      await apiSyncClients()
      await fetchClients()
    } catch (err) {
      console.error('[MONITOR_SYNC_ERROR]', err)
      error.value = 'Sync Zakanet gagal'
    }
  }

  async function fetchStats(hours = 24) {
    try {
      const res = await getClientStats(hours)
      stats.value = res.data?.data ?? null
    } catch (err) {
      // Data lama dipertahankan; panel cukup jatuh ke angka saat ini
      console.error('[MONITOR_FETCH_STATS_ERROR]', err)
    }
  }

  function startStatsPolling(interval = 60000) {
    if (statsTimer) return
    fetchStats()
    statsTimer = setInterval(fetchStats, interval)
  }

  function stopStatsPolling() {
    clearInterval(statsTimer)
    statsTimer = null
  }

  function startPolling(interval = 10000) {
    if (pollingTimer) return
    fetchClients()
    pollingTimer = setInterval(fetchClients, interval)
  }

  function stopPolling() {
    if (pollingTimer) {
      clearInterval(pollingTimer)
      pollingTimer = null
    }
  }

  return {
    clients,
    clusters,
    loading,
    error,
    lastSyncAt,
    online,
    totalCount,
    onlineCount,
    offlineCount,
    inactiveCount,
    uptimePct,
    offlineList,
    inactiveList,
    clusterNameOf,
    fetchClients,
    fetchClusters,
    sync,
    startPolling,
    stopPolling,
    stats,
    fetchStats,
    startStatsPolling,
    stopStatsPolling,
  }
})
