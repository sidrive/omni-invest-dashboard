import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getPortfolioHistory } from '@/api'

// Snapshot harian nilai portofolio (GET /api/portfolio-history). Backend
// menulis satu snapshot per hari setelah pipeline, jadi polling jarang cukup.
export const usePortfolioHistoryStore = defineStore('portfolioHistory', () => {
  const days = ref([]) // [{ date, total_nilai, total_modal, total_pl, total_pl_pct, per_kelas }]
  let timer = null

  async function fetchHistory(n = 30) {
    try {
      const res = await getPortfolioHistory(n)
      days.value = Array.isArray(res.data) ? res.data : []
    } catch (err) {
      console.error('[PORTFOLIO_HISTORY_ERROR]', err)
    }
  }

  function startPolling(interval = 10 * 60_000) {
    if (timer) return
    fetchHistory()
    timer = setInterval(fetchHistory, interval)
  }

  function stopPolling() {
    clearInterval(timer)
    timer = null
  }

  return { days, fetchHistory, startPolling, stopPolling }
})
