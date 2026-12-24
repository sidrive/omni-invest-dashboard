<script setup>
import { computed } from 'vue'
import { useReportStore } from '@/stores/report'
import { usePortfolioStore } from '@/stores/portfolio'
import { usePortfolioHistoryStore } from '@/stores/portfolioHistory'
import KioskSparkline from './KioskSparkline.vue'
import { rp, rpSigned, rpShort, pctSigned, hhmm } from '@/utils/kioskFormat'

// Kolom kiri kiosk 1080p: ringkasan Omni-Invest. Semua angka dari data yang
// sudah ada (/report, /portfolio) + histori harian (/portfolio-history).
const report = useReportStore()
const portfolio = usePortfolioStore()
const history = usePortfolioHistoryStore()

const summary = computed(() => report.summary ?? {})
const total = computed(() => summary.value.total_nilai ?? null)

function todayKey() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// Perubahan hari ini = nilai live sekarang − snapshot hari sebelumnya.
const change = computed(() => {
  const prev = [...history.days].reverse().find((d) => d.date < todayKey())
  if (!prev || total.value == null || !prev.total_nilai) return null
  const diff = total.value - prev.total_nilai
  return { diff, pct: (diff / prev.total_nilai) * 100 }
})

const sparkValues = computed(() => history.days.map((d) => d.total_nilai))

// Perubahan sepanjang rentang grafik: snapshot pertama → nilai live sekarang
const rangeChange = computed(() => {
  const first = history.days[0]
  if (!first?.total_nilai || total.value == null || history.days.length < 2) return null
  const diff = total.value - first.total_nilai
  return { diff, pct: (diff / first.total_nilai) * 100 }
})

// ── Alokasi aktual vs target ──
// aktual (dari engine) memakai key "reksadana"; target_allocation "reksa".
const CLASSES = [
  { key: 'emas', label: 'Emas', report: 'emas', target: 'emas', color: '#e8c76f' },
  { key: 'saham', label: 'Saham', report: 'saham', target: 'saham', color: '#60a5fa' },
  { key: 'reksadana', label: 'Reksa dana', report: 'reksadana', target: 'reksa', color: '#34d399' },
  { key: 'valas', label: 'Valas', report: 'valas', target: 'valas', color: '#a78bfa' },
]

const classes = computed(() => {
  const aktual = report.allokasi?.aktual ?? {}
  const target = portfolio.portfolio?.target_allocation ?? {}
  return CLASSES.map((c) => {
    const sec = report.report?.[c.report] ?? {}
    // valas: engine menaruh total di level section; versi lama di .summary
    const src = sec.total_nilai != null ? sec : c.key === 'valas' ? report.valasSummary : sec
    return {
      ...c,
      pct: Number(aktual[c.key] ?? 0),
      targetPct: target[c.target] ?? null,
      nilai: src.total_nilai ?? null,
      plPct: src.total_pl_pct ?? null,
      plRp: src.total_pl ?? (src.total_nilai != null && src.total_modal != null ? src.total_nilai - src.total_modal : null),
    }
  })
})

// Chip: kelas dengan selisih terbesar dari target (≥5 poin)
const allocNote = computed(() => {
  let worst = null
  for (const c of classes.value) {
    if (c.targetPct == null) continue
    const d = c.pct - c.targetPct
    if (Math.abs(d) >= 5 && (!worst || Math.abs(d) > Math.abs(worst.d))) worst = { c, d }
  }
  if (!worst) return null
  // Selisih dalam rupiah = selisih poin persen × total aset
  const rpDiff = total.value != null ? rpShort((Math.abs(worst.d) / 100) * total.value) + ' ' : ''
  return `${worst.c.label} ${rpDiff}${worst.d > 0 ? 'di atas' : 'di bawah'} target`
})

// ── Sinyal: prioritas critical/high dulu, lalu terbaru ──
const PRIO = { critical: 0, high: 1, medium: 2, normal: 3, low: 4 }
const signals = computed(() =>
  [...(report.signals ?? [])]
    .sort(
      (a, b) =>
        (PRIO[a.priority] ?? 3) - (PRIO[b.priority] ?? 3) ||
        String(b.timestamp ?? '').localeCompare(String(a.timestamp ?? '')),
    )
    .slice(0, 2),
)
function signalTag(type) {
  const t = String(type ?? '').toUpperCase()
  if (t === 'BUY' || t === 'AVG_DOWN') return { text: 'BELI', cls: 'buy' }
  if (t === 'SELL' || t === 'TAKE_PROFIT' || t === 'CUT_LOSS') return { text: 'JUAL', cls: 'sell' }
  return { text: t.replace(/_/g, ' ') || 'INFO', cls: 'info' }
}

// ── Pergerakan terbesar sejak beli (|P&L %| tertinggi lintas kelas) ──
const movers = computed(() => {
  const items = [
    ...(report.report?.emas?.items ?? []),
    ...(report.report?.saham?.items ?? []),
    ...(report.report?.reksadana?.items ?? []),
    ...(report.valasItems ?? []),
  ]
  return items
    .filter((i) => Number.isFinite(Number(i.pl_pct)))
    .sort((a, b) => Math.abs(b.pl_pct) - Math.abs(a.pl_pct))
    .slice(0, 3)
    .map((i) => ({
      name: i.ticker ? String(i.ticker).replace('.JK', '') : i.nama ?? i.kode ?? '—',
      pct: Number(i.pl_pct),
      plRp: i.pl ?? null,
    }))
})

const updatedAt = computed(() => report.report?.analyzed_at ?? null)
</script>

<template>
  <div class="kk-col">
    <div class="kk-pn">
      <div class="kk-ph">
        <h3>Omni-Invest</h3>
        <span v-if="updatedAt" class="kk-chip">Data {{ hhmm(updatedAt) }}</span>
      </div>
      <div class="kk-label">Total aset</div>
      <div class="ki-total mono">{{ rp(total) }}</div>
      <div class="ki-stats">
        <div>
          <span class="kk-label">Hari ini</span>
          <b v-if="change" :class="['mono', change.diff >= 0 ? 'up' : 'dn']">
            {{ rpSigned(change.diff) }} <small>{{ pctSigned(change.pct) }}</small>
          </b>
          <b v-else class="mono muted">—</b>
        </div>
        <div>
          <span class="kk-label">Floating P&amp;L</span>
          <b :class="['mono', (summary.total_pl ?? 0) >= 0 ? 'up' : 'dn']">
            {{ rpSigned(summary.total_pl) }} <small>{{ pctSigned(summary.total_pl_pct) }}</small>
          </b>
        </div>
        <div>
          <span class="kk-label">Modal</span>
          <b class="mono">{{ rp(summary.total_modal) }}</b>
        </div>
      </div>
      <KioskSparkline class="ki-spark" :values="sparkValues" />
      <div v-if="rangeChange" class="kk-sub">
        {{ sparkValues.length }} hari:
        <b :class="['mono', rangeChange.diff >= 0 ? 'up' : 'dn']">
          {{ pctSigned(rangeChange.pct) }} <span class="ki-rp">({{ rpShort(rangeChange.diff) }})</span>
        </b>
      </div>
      <div v-else class="kk-sub">Nilai portofolio {{ sparkValues.length }} hari terakhir</div>
    </div>

    <div class="kk-pn kk-pn--grow">
      <div class="kk-ph">
        <h3>Alokasi &amp; kelas aset</h3>
        <span v-if="allocNote" class="kk-chip kk-chip--amber">{{ allocNote }}</span>
      </div>
      <div class="ki-alloc">
        <i v-for="c in classes" :key="c.key" :style="{ width: `${c.pct}%`, background: c.color }"></i>
      </div>
      <div v-for="c in classes" :key="c.key" class="kk-row ki-r">
        <i class="ki-sw" :style="{ background: c.color }"></i>
        <span class="kk-grow">
          {{ c.label }}
          <span class="kk-sub mono">{{ c.pct.toFixed(0) }}% / {{ c.targetPct != null ? c.targetPct + '%' : '—' }}</span>
        </span>
        <span class="mono">{{ rp(c.nilai) }}</span>
        <span :class="['mono', 'ki-pl', (c.plPct ?? 0) >= 0 ? 'up' : 'dn']">
          {{ pctSigned(c.plPct, 1) }}<span v-if="c.plRp != null" class="ki-rp"> ({{ rpShort(c.plRp) }})</span>
        </span>
      </div>

      <div class="kk-ph ki-gap">
        <h3>Sinyal aktif</h3>
        <span class="kk-chip">{{ report.signals?.length ?? 0 }}</span>
      </div>
      <div v-for="s in signals" :key="`${s.aset}-${s.type}-${s.timestamp}`" class="kk-row ki-r">
        <span :class="['ki-tag', `ki-tag--${signalTag(s.type).cls}`]">{{ signalTag(s.type).text }}</span>
        <span class="kk-grow">{{ s.aset }}<span v-if="s.alasan" class="kk-sub"> · {{ s.alasan }}</span></span>
        <span class="kk-sub mono">{{ hhmm(s.timestamp) }}</span>
      </div>
      <div v-if="!signals.length" class="kk-sub">Tidak ada sinyal aktif.</div>

      <template v-if="movers.length">
        <div class="kk-ph ki-gap">
          <h3>Pergerakan terbesar</h3>
          <span class="kk-sub" style="margin-left: auto">sejak beli</span>
        </div>
        <div class="ki-movers">
          <div v-for="m in movers" :key="m.name" class="kk-tile">
            <span class="kk-sub ki-mv-name">{{ m.name }}</span>
            <b :class="['mono', m.pct >= 0 ? 'up' : 'dn']">{{ pctSigned(m.pct, 1) }}</b>
            <span v-if="m.plRp != null" :class="['mono', 'ki-mv-rp', m.pct >= 0 ? 'up' : 'dn']">{{ rpShort(m.plRp) }}</span>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.ki-total { font-size: 50px; font-weight: 700; line-height: 1.05; letter-spacing: -0.01em; color: var(--kk-tx); margin-top: 2px; }
.ki-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-top: 12px; }
.ki-stats b { display: block; font-size: 20px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ki-stats small { display: block; font-size: 16px; font-weight: 500; margin-top: 1px; }
.ki-spark { margin-top: 10px; height: 46px; }
.ki-alloc { display: flex; height: 14px; border-radius: 6px; overflow: hidden; margin: 0 0 6px; background: #1d2830; }
.ki-alloc i { display: block; height: 100%; }
.ki-sw { width: 13px; height: 13px; border-radius: 3px; flex: none; }
.ki-pl { width: 232px; text-align: right; white-space: nowrap; }
.ki-rp { font-size: 16px; font-weight: 500; }
.ki-gap { margin-top: 8px; margin-bottom: 4px; }
.ki-r { padding: 6px 0; }
.ki-tag { font-size: 15px; font-weight: 700; padding: 2px 9px; border-radius: 6px; flex: none; }
.ki-tag--buy { background: rgba(52, 211, 153, 0.15); color: var(--kk-green); }
.ki-tag--sell { background: rgba(248, 113, 113, 0.15); color: var(--kk-red); }
.ki-tag--info { background: rgba(159, 176, 184, 0.12); color: var(--kk-t2); }
.ki-movers { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 11px; }
.ki-movers .kk-tile { padding: 6px 15px; }
.ki-movers b { font-size: 23px; line-height: 1.15; }
.ki-mv-rp { display: block; font-size: 17px; font-weight: 600; }
.ki-mv-name { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
</style>
