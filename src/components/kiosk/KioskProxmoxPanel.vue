<script setup>
import { computed } from 'vue'
import { useProxmoxStore } from '@/stores/proxmox'
import KioskRing from './KioskRing.vue'
import { bytes, hhmm, since, pct } from '@/utils/kioskFormat'

// Kolom tengah kiosk 1080p: Proxmox versi ringkas — hanya yang penting.
// Kontrak data: docs/handoff/kiosk-data-api.md §1 (tabel "Yang dipakai UI").
// Tidak ada nama node yang di-hardcode: cluster sekarang dan server tunggal
// setelah migrasi sama-sama jalan.
const store = useProxmoxStore()
const s = computed(() => store.summary)

const onlineNodes = computed(() => (s.value?.nodes ?? []).filter((n) => n.status === 'online'))

// CPU total = rata-rata berbobot jumlah core; RAM total = Σ terpakai / Σ total
const cpu = computed(() => {
  let used = 0
  let cores = 0
  for (const n of onlineNodes.value) {
    if (n.cpu == null) continue
    const c = n.cpu_count || 1
    used += n.cpu * c
    cores += c
  }
  return cores ? { value: used / cores, cores } : null
})
const ram = computed(() => {
  let used = 0
  let total = 0
  for (const n of onlineNodes.value) {
    if (n.mem_used == null || !n.mem_total) continue
    used += n.mem_used
    total += n.mem_total
  }
  return total ? { value: used / total, used, total } : null
})

const guests = computed(() => s.value?.guests ?? null)
const stoppedText = computed(() => {
  const list = guests.value?.stopped ?? []
  if (!list.length) return 'semua berjalan'
  const names = list.slice(0, 2).map((g) => g.name ?? g.vmid)
  return 'mati: ' + names.join(', ') + (list.length > 2 ? ` +${list.length - 2}` : '')
})

// Backup: backend menghitung per task vzdump (satu job bisa banyak guest)
const backup = computed(() => s.value?.backup ?? null)
const backupTotal = computed(() => (backup.value ? backup.value.ok + backup.value.failed : 0))

const storage = computed(() =>
  [...(s.value?.storage ?? [])].sort((a, b) => (b.usage ?? 0) - (a.usage ?? 0)).slice(0, 4),
)

// "Perlu perhatian": hanya yang bermasalah
const issues = computed(() => {
  const d = s.value
  if (!d) return []
  const out = []
  if (d.stale) out.push({ lvl: 'warn', title: 'Data Proxmox tidak diperbarui', sub: `terakhir ${since(d.fetched_at)} lalu` })
  for (const n of d.nodes ?? []) {
    if (n.status !== 'online') out.push({ lvl: 'crit', title: `Node ${n.name} offline`, sub: 'tidak menjawab' })
  }
  for (const st of d.storage ?? []) {
    if (st.status === 'unavailable') out.push({ lvl: 'crit', title: `${st.id} tidak tersedia`, sub: 'storage' })
    else if (st.level === 'warn' || st.level === 'crit')
      out.push({ lvl: st.level, title: `${st.id} ${pct((st.usage ?? 0) * 100, 0)} terpakai`, sub: `sisa ${bytes((st.total ?? 0) - (st.used ?? 0))}` })
  }
  for (const g of d.backup?.failed_guests ?? []) {
    out.push({ lvl: 'crit', title: `Backup gagal${g.name ? ': ' + g.name : ''}`, sub: `vzdump ${hhmm(d.backup.last_started_at)}` })
  }
  for (const x of d.disks?.issues ?? []) {
    out.push({ lvl: 'crit', title: `Disk ${x.disk ?? ''} ${x.health === 'PASSED' ? 'hampir aus' : x.health}`, sub: x.node })
  }
  for (const p of d.disks?.zfs_pools ?? []) {
    if (p.health !== 'ONLINE') out.push({ lvl: 'crit', title: `ZFS ${p.name} ${p.health}`, sub: p.node })
  }
  return out
})

const headerChip = computed(() => {
  if (!s.value) return null
  const n = issues.value.length
  return n ? { text: `${n} perlu perhatian`, cls: 'kk-chip--amber' } : { text: 'Semua normal', cls: '' }
})

const emptyText = computed(() => {
  if (!store.loaded) return 'Memuat data Proxmox…'
  if (store.errorCode === 'PROXMOX_NOT_CONFIGURED') return 'Proxmox belum dikonfigurasi di backend'
  if (store.errorCode === 'PROXMOX_UNREACHABLE') return 'Proxmox tidak terjangkau'
  return 'Backend tidak dapat dihubungi'
})
</script>

<template>
  <div class="kk-col">
    <div class="kk-pn" :class="{ 'kk-pn--grow': !s }">
      <div class="kk-ph">
        <h3>Proxmox</h3>
        <span v-if="s" class="kk-sub kp-nodes">
          <i :class="['kk-dot', s.cluster.nodes_online < s.cluster.nodes_total ? 'kk-dot--off' : '']"></i>
          {{ s.cluster.nodes_online }}/{{ s.cluster.nodes_total }} node
        </span>
        <span v-if="headerChip" :class="['kk-chip', headerChip.cls]">{{ headerChip.text }}</span>
      </div>
      <div v-if="s" class="kp-rings">
        <KioskRing :value="cpu?.value ?? null" label="CPU" :sub="cpu ? `${cpu.cores} core` : ''" color="#60a5fa" />
        <KioskRing :value="ram?.value ?? null" label="RAM" :sub="ram ? `${bytes(ram.used)} / ${bytes(ram.total)}` : ''" color="#34d399" />
      </div>
      <div v-else class="kk-empty">{{ emptyText }}</div>
    </div>

    <template v-if="s">
      <div class="kp-duo">
        <div class="kk-tile">
          <span class="kk-label">VM &amp; LXC berjalan</span>
          <b class="mono">{{ guests?.running ?? '—' }}<span class="kk-of">/{{ guests?.total ?? '—' }}</span></b>
          <span class="kk-sub kp-ell">{{ stoppedText }}</span>
        </div>
        <div class="kk-tile">
          <span class="kk-label">Backup {{ backup?.last_started_at ? hhmm(backup.last_started_at) : '' }}</span>
          <template v-if="backupTotal">
            <b :class="['mono', backup.failed ? 'wa' : '']">{{ backup.ok }}<span class="kk-of">/{{ backupTotal }}</span></b>
            <span class="kk-sub">job sukses</span>
          </template>
          <template v-else>
            <b class="mono muted">—</b>
            <span class="kk-sub">tidak ada dalam {{ backup?.window_hours ?? 26 }} jam</span>
          </template>
        </div>
      </div>

      <div class="kk-pn">
        <div class="kk-ph"><h3>Storage</h3></div>
        <div v-for="st in storage" :key="`${st.node}/${st.id}`" class="kk-row">
          <span class="kp-sname">{{ st.id }}</span>
          <div class="kk-bar"><i :class="st.level" :style="{ width: `${Math.round((st.usage ?? 0) * 100)}%` }"></i></div>
          <span :class="['mono', 'kp-spct', st.level === 'warn' ? 'wa' : st.level === 'crit' ? 'dn' : '']">
            {{ Math.round((st.usage ?? 0) * 100) }}%
          </span>
        </div>
        <div v-if="!storage.length" class="kk-sub">Tidak ada storage.</div>
      </div>

      <div class="kk-pn kk-pn--grow">
        <div class="kk-ph"><h3>Perlu perhatian</h3></div>
        <div v-for="(x, i) in issues.slice(0, 4)" :key="i" class="kp-issue">
          <i :class="['kp-ico', `kp-ico--${x.lvl}`]">{{ x.lvl === 'crit' ? '✕' : '!' }}</i>
          <span class="kp-issue-txt"><b>{{ x.title }}</b><span class="kk-sub">{{ x.sub }}</span></span>
        </div>
        <div v-if="issues.length > 4" class="kk-sub">+{{ issues.length - 4 }} lainnya</div>
        <div v-if="!issues.length" class="kk-empty kp-ok"><span class="up">✓</span> Semua normal</div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.kp-nodes { display: inline-flex; align-items: center; gap: 6px; }
.kp-rings { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
.kp-duo { display: grid; grid-template-columns: 1fr 1fr; gap: 17px; flex-shrink: 0; }
.kp-duo .kk-tile { display: flex; flex-direction: column; }
.kp-ell { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.kp-sname { flex: 0 0 140px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.kp-spct { width: 58px; text-align: right; }
.kp-issue { display: flex; gap: 13px; align-items: flex-start; padding: 10px 0; border-bottom: 1px solid var(--kk-bd); }
.kp-issue:last-of-type { border-bottom: 0; }
.kp-ico { flex: none; width: 29px; height: 29px; border-radius: 8px; display: grid; place-items: center; font-style: normal; font-size: 16px; font-weight: 800; }
.kp-ico--warn { color: var(--kk-amber); background: rgba(251, 191, 36, 0.15); }
.kp-ico--crit { color: var(--kk-red); background: rgba(248, 113, 113, 0.15); }
.kp-issue-txt { display: flex; flex-direction: column; min-width: 0; }
.kp-issue-txt b { font-size: 18px; font-weight: 600; color: var(--kk-tx); }
.kp-ok { font-size: 20px; gap: 8px; }
</style>
