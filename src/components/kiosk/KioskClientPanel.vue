<script setup>
import { computed } from 'vue'
import { useMonitorStore } from '@/stores/monitor'
import ZakanetMapCore from '@/components/monitor/ZakanetMapCore.vue'
import { offlineSince } from '@/utils/time'
import { pct, since, hhmm } from '@/utils/kioskFormat'

// Kolom kanan kiosk 1080p: client monitoring Zakanet (ringkas).
// Statistik 24 jam dari GET /api/clients/stats (handoff §2); kalau belum
// tersedia, uptime jatuh ke persentase online saat ini.
const props = defineProps({
  now: { type: Date, required: true },
})

const store = useMonitorStore()
const stats = computed(() => store.stats)

const uptime = computed(() =>
  stats.value ? { label: 'Uptime 24j', value: stats.value.uptime_pct } : { label: 'Online kini', value: store.uptimePct },
)

const offline = computed(() =>
  store.offlineList.slice(0, 4).map((c) => ({
    id: c.client_id ?? c.id ?? c.name,
    name: c.name ?? c.client_id ?? '—',
    cluster: store.clusterNameOf(c.cluster_id),
    dur: since(offlineSince(c), props.now.getTime()),
  })),
)

const bars = computed(() => {
  const arr = stats.value?.incidents_by_hour ?? []
  const max = Math.max(1, ...arr)
  return arr.map((v) => ({ v, h: v ? 25 + (v / max) * 75 : 6 }))
})
</script>

<template>
  <div class="kk-col">
    <div class="kc-kpis">
      <div class="kk-tile"><span class="kk-label">Online</span><b class="mono up">{{ store.onlineCount }}</b></div>
      <div class="kk-tile"><span class="kk-label">Offline</span><b :class="['mono', store.offlineCount ? 'dn' : '']">{{ store.offlineCount }}</b></div>
      <div class="kk-tile"><span class="kk-label">Tidak aktif</span><b class="mono" style="color: var(--kk-t2)">{{ store.inactiveCount }}</b></div>
      <div class="kk-tile"><span class="kk-label">{{ uptime.label }}</span><b class="mono">{{ pct(uptime.value) }}</b></div>
    </div>

    <div class="kk-pn kk-pn--grow kc-mappn">
      <div class="kk-ph">
        <h3>Zakanet · client</h3>
        <span :class="['kk-chip', store.error ? 'kk-chip--red' : '']">
          {{ store.error ? 'Backend tak terjangkau' : `Sync ${hhmm(store.lastSyncAt)}` }}
        </span>
      </div>
      <div class="kc-map">
        <ZakanetMapCore :interactive="false" :show-legend="false" />
      </div>
    </div>

    <div class="kc-split">
      <div class="kk-pn">
        <div class="kk-ph">
          <h3>Offline</h3>
          <span :class="['kk-chip', store.offlineCount ? 'kk-chip--red' : '']">{{ store.offlineCount }}</span>
        </div>
        <div v-for="c in offline" :key="c.id" class="kk-row">
          <i class="kk-dot kk-dot--off"></i>
          <span class="kk-grow">{{ c.name }}<span v-if="c.cluster !== '—'" class="kk-sub"> · {{ c.cluster }}</span></span>
          <span class="kk-sub mono">{{ c.dur }}</span>
        </div>
        <div v-if="store.offlineCount > offline.length" class="kk-sub">+{{ store.offlineCount - offline.length }} lainnya</div>
        <div v-if="!store.offlineCount" class="kk-sub"><span class="up">✓</span> Semua online</div>
      </div>
      <div class="kk-pn">
        <div class="kk-ph">
          <h3>Insiden</h3>
          <span v-if="stats" :class="['kk-chip', stats.incidents_total ? 'kk-chip--red' : '']">{{ stats.incidents_total }}</span>
        </div>
        <template v-if="stats">
          <div class="kc-bars">
            <i v-for="(b, i) in bars" :key="i" :class="{ hit: b.v }" :style="{ height: `${b.h}%` }"></i>
          </div>
          <div class="kc-axis kk-sub">
            <span>{{ stats.partial ? `sejak ${hhmm(stats.since)}` : '24 jam lalu' }}</span><span>sekarang</span>
          </div>
        </template>
        <div v-else class="kk-sub">Belum ada data 24 jam.</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.kc-kpis { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 13px; flex-shrink: 0; }
.kc-kpis .kk-tile { padding: 11px 15px; }
.kc-kpis b { font-size: 36px; }
.kc-mappn { padding: 15px; }
.kc-map { flex: 1; min-height: 0; border-radius: 11px; overflow: hidden; }
.kc-map :deep(.zm-map-shell) { height: 100%; border-color: var(--kk-bd); }
.kc-split { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 17px; flex-shrink: 0; }
.kc-bars { display: flex; gap: 4px; align-items: flex-end; height: 56px; }
.kc-bars i { flex: 1; background: #24414a; border-radius: 2px 2px 0 0; }
.kc-bars i.hit { background: var(--kk-red); }
.kc-axis { display: flex; justify-content: space-between; margin-top: 6px; }
</style>
