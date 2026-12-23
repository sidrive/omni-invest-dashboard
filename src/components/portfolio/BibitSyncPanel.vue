<script setup>
/**
 * BibitSyncPanel — Rekonsiliasi reksa dana DB vs Bibit (opsi-D tahap 1).
 * User buka app Bibit → ketik unit + (NAB rata-rata ATAU total modal) per
 * produk → "Cek Delta" (preview) → "Terapkan" (apply, backend yang menulis
 * portfolio.json + sync Firestore + trigger pipeline).
 */
import { ref, computed } from 'vue'
import { reksaReconcile } from '@/api'
import { useToast } from '@/composables/useToast'
import { formatRupiah } from '@/utils/formatters'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'

const props = defineProps({
  reksa: { type: Array, default: () => [] }, // dari portfolioStore: [{id, nama, qty_unit, avg_buy_nab}]
})
const emit = defineEmits(['applied'])

const { showToast } = useToast()

// ── State ─────────────────────────────────────────────────────
const avgMode = ref('nab') // 'nab' = input NAB rata-rata | 'modal' = input total modal
const rows = ref([])
const preview = ref(null)
const loading = ref(false)
const applying = ref(false)

const INITIALIZED = ref(false)

function buildRows() {
  rows.value = (props.reksa ?? []).map((r) => ({
    id: r.id,
    nama: r.nama,
    db_qty: r.qty_unit ?? 0,
    db_avg: r.avg_buy_nab ?? 0,
    qty_in: '',   // kosong = tidak dikirim
    avg_in: '',   // artinya tergantung avgMode
    changed: false,
  }))
  preview.value = null
}

// Populate sekali saat prop pertama terisi (jangan menimpa input user saat re-fetch)
if (props.reksa?.length) { buildRows(); INITIALIZED.value = true }

function ensureRows() {
  if (!INITIALIZED.value && props.reksa?.length) {
    buildRows()
    INITIALIZED.value = true
  }
}
defineExpose({ ensureRows })

// ── Build payload ─────────────────────────────────────────────
function buildItems() {
  return rows.value
    .filter((r) => String(r.qty_in).trim() !== '')
    .map((r) => {
      const item = { id: r.id, qty_unit: Number(String(r.qty_in).replace(',', '.')) }
      const val = String(r.avg_in).trim().replace(',', '.')
      if (val !== '') {
        if (avgMode.value === 'nab') item.avg_buy_nab = Number(val)
        else item.total_modal = Number(val)
      }
      return item
    })
}

// ── Preview ───────────────────────────────────────────────────
async function doPreview() {
  const items = buildItems()
  if (!items.length) {
    showToast('Isi minimal satu kolom Unit (Bibit)', 'warn')
    return
  }
  loading.value = true
  try {
    const { data } = await reksaReconcile(items, 'preview')
    preview.value = data
    // Tandai baris yang berubah (berdasarkan urutan hasil)
    const changedIds = new Set((data.items ?? []).filter((i) => i.changed).map((i) => i.id))
    rows.value.forEach((r) => { r.changed = changedIds.has(r.id) })
    showToast(`Cek selesai — ${data.summary.changed} produk berbeda`, data.summary.changed ? 'warn' : 'ok')
  } catch (e) {
    showToast(`Gagal cek: ${e?.response?.data?.message || e.message}`, 'error')
  } finally {
    loading.value = false
  }
}

// ── Apply ─────────────────────────────────────────────────────
async function doApply() {
  if (!preview.value?.updates || Object.keys(preview.value.updates).length === 0) return
  if (!confirm(`Terapkan ${Object.keys(preview.value.updates).length} perbaikan ke portfolio? Report akan di-refresh otomatis.`)) return
  applying.value = true
  try {
    const items = buildItems()
    const { data } = await reksaReconcile(items, 'apply')
    if (data.applied) {
      showToast(`✅ ${data.summary.applied_count} produk disesuaikan dengan Bibit`, 'ok')
      emit('applied')
      buildRows()       // reset input, INITIALIZED tetap
      INITIALIZED.value = true
    } else {
      showToast('Tidak ada perubahan untuk diterapkan', 'warn')
    }
  } catch (e) {
    showToast(`Gagal terapkan: ${e?.response?.data?.message || e.message}`, 'error')
  } finally {
    applying.value = false
  }
}

// ── Format helpers ────────────────────────────────────────────
const fmtQty = (n) => Number(n ?? 0).toLocaleString('id-ID', { maximumFractionDigits: 4 })
const fmtNab = (n) => (n == null ? '—' : formatRupiah(Math.round(n * 100) / 100))
const sign = (n) => (n > 0 ? '+' : '')

const changedItems = computed(() => (preview.value?.items ?? []).filter((i) => i.changed))
const applyCount = computed(() => Object.keys(preview.value?.updates ?? {}).length)
</script>

<template>
  <div class="bibit-sync">
    <!-- Petunjuk -->
    <div class="hint">
      <p><strong>🔄 Sinkron Bibit</strong> — cocokkan posisi reksa dana di DB dengan app Bibit.</p>
      <p class="hint-sub">
        Buka Bibit → Portfolio → catat <em>Jumlah unit</em> dan <em>rata-rata NAB</em>
        (atau total modal) tiap produk → isi di bawah → <em>Cek Delta</em>.
        Yang tidak diisi dilewati, tidak ada yang berubah tanpa konfirmasi.
      </p>
    </div>

    <!-- Mode input -->
    <div class="mode-row">
      <span class="mode-label">Kolom kedua diisi dengan:</span>
      <button
        class="mode-btn"
        :class="{ active: avgMode === 'nab' }"
        @click="avgMode = 'nab'"
      >NAB rata-rata</button>
      <button
        class="mode-btn"
        :class="{ active: avgMode === 'modal' }"
        @click="avgMode = 'modal'"
      >Total modal</button>
    </div>

    <!-- Tabel input -->
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th class="left">Produk</th>
            <th>Unit (DB)</th>
            <th>Unit (Bibit)</th>
            <th>{{ avgMode === 'nab' ? 'NAB Rata² (Bibit)' : 'Total Modal (Bibit)' }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.id" :class="{ changed: r.changed }">
            <td class="left">
              <span class="nama">{{ r.nama }}</span>
              <span class="kode">{{ r.id }}</span>
            </td>
            <td class="num">{{ fmtQty(r.db_qty) }}</td>
            <td>
              <input
                v-model="r.qty_in"
                type="text"
                inputmode="decimal"
                placeholder="—"
                class="cell-input"
              />
            </td>
            <td>
              <input
                v-model="r.avg_in"
                type="text"
                inputmode="decimal"
                placeholder="—"
                class="cell-input"
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Aksi -->
    <div class="actions">
      <button class="btn primary" :disabled="loading || applying" @click="doPreview">
        <span v-if="loading" class="mini-spin" /><span v-else>⚖️</span> Cek Delta
      </button>
      <button
        v-if="preview"
        class="btn apply"
        :disabled="applying || applyCount === 0"
        @click="doApply"
      >
        <span v-if="applying" class="mini-spin" /><span v-else>✓</span>
        Terapkan {{ applyCount }} perubahan
      </button>
    </div>

    <LoadingSpinner v-if="loading || applying" size="md" />

    <!-- Hasil preview -->
    <div v-if="preview" class="preview">
      <div v-if="preview.invalid?.length" class="block error-block">
        <strong>⚠️ Input tidak valid:</strong>
        <span v-for="(v, i) in preview.invalid" :key="i" class="mono">
          {{ v.id || '(kosong)' }} — {{ v.reason }}
        </span>
      </div>
      <div v-if="preview.missing_in_db?.length" class="block warn-block">
        <strong>Tidak ada di DB (lewati):</strong>
        <span class="mono">{{ preview.missing_in_db.join(', ') }}</span>
      </div>

      <table v-if="changedItems.length">
        <thead>
          <tr>
            <th class="left">Produk</th>
            <th>Unit DB → Bibit</th>
            <th>Avg NAB DB → Bibit</th>
            <th>Δ Modal</th>
            <th>Δ Nilai (live)</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="it in changedItems" :key="it.id">
            <td class="left"><span class="nama">{{ it.nama }}</span></td>
            <td class="num">
              <span class="old">{{ fmtQty(it.db.qty_unit) }}</span>
              <span class="arrow">→</span>
              <span class="new">{{ fmtQty(it.bibit.qty_unit) }}</span>
            </td>
            <td class="num">
              <span class="old">{{ fmtNab(it.db.avg_buy_nab) }}</span>
              <span class="arrow">→</span>
              <span class="new">{{ it.bibit.avg_buy_nab != null ? fmtNab(it.bibit.avg_buy_nab) : '(tetap)' }}</span>
            </td>
            <td class="num" :class="it.delta.modal >= 0 ? 'pos' : 'neg'">
              {{ sign(it.delta.modal) }}{{ formatRupiah(Math.round(it.delta.modal)) }}
            </td>
            <td class="num" :class="(it.delta.nilai_live ?? 0) >= 0 ? 'pos' : 'neg'">
              {{ it.delta.nilai_live != null ? sign(it.delta.nilai_live) + formatRupiah(Math.round(it.delta.nilai_live)) : '—' }}
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="!changedItems.length && !preview.invalid?.length" class="block ok-block">
        ✓ Semua cocok dengan Bibit — tidak ada yang perlu diubah.
      </div>
      <div v-if="preview.summary.unchanged" class="block dim">
        {{ preview.summary.unchanged }} produk sudah cocok (tidak ditampilkan).
      </div>
    </div>
  </div>
</template>

<style scoped>
.bibit-sync { display: flex; flex-direction: column; gap: 14px; }

.hint {
  background: rgba(0, 132, 255, 0.06);
  border: 1px solid rgba(0, 132, 255, 0.3);
  border-radius: 8px;
  padding: 12px 14px;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--text);
}
.hint p { margin: 0 0 4px; }
.hint-sub { color: var(--text2); font-size: 11.5px; }

.mode-row { display: flex; align-items: center; gap: 8px; }
.mode-label { font-size: 11px; color: var(--text2); }
.mode-btn {
  font-family: var(--font-mono);
  font-size: 11px;
  padding: 5px 12px;
  border-radius: 6px;
  border: 1px solid var(--border);
  background: transparent;
  color: var(--text2);
  cursor: pointer;
}
.mode-btn.active {
  border-color: var(--blue);
  color: var(--blue);
  background: rgba(0, 132, 255, 0.1);
}

.table-wrap { overflow-x: auto; }
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12.5px;
}
thead th {
  font-family: var(--font-mono);
  font-size: 9.5px;
  letter-spacing: 1.2px;
  text-transform: uppercase;
  color: var(--text3);
  background: var(--surface);
  padding: 8px 10px;
  text-align: right;
  border-bottom: 1px solid var(--border);
  white-space: nowrap;
}
thead th.left { text-align: left; }
tbody td {
  padding: 8px 10px;
  border-bottom: 1px solid var(--border);
  text-align: right;
  font-variant-numeric: tabular-nums;
}
tbody td.left { text-align: left; }
tbody tr.changed { background: rgba(255, 217, 61, 0.05); }

.nama { display: block; font-weight: 600; color: var(--text); }
.kode {
  display: block;
  font-family: var(--font-mono);
  font-size: 9.5px;
  color: var(--text3);
}
.num { font-family: var(--font-mono); font-size: 12px; }

.cell-input {
  width: 110px;
  background: var(--bg2);
  border: 1px solid var(--border);
  border-radius: 6px;
  color: var(--text);
  font-family: var(--font-mono);
  font-size: 12px;
  padding: 6px 8px;
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.cell-input:focus {
  outline: none;
  border-color: var(--blue);
  box-shadow: 0 0 6px rgba(0, 132, 255, 0.3);
}

.actions { display: flex; gap: 10px; align-items: center; }
.btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  padding: 8px 16px;
  border-radius: 7px;
  cursor: pointer;
  border: 1px solid var(--border);
  background: transparent;
  color: var(--text2);
}
.btn.primary { border-color: var(--blue); color: var(--blue); }
.btn.primary:hover:not(:disabled) { background: rgba(0, 132, 255, 0.12); }
.btn.apply { border-color: var(--accent); color: var(--accent); }
.btn.apply:hover:not(:disabled) { background: rgba(0, 229, 160, 0.12); }
.btn:disabled { opacity: 0.4; cursor: not-allowed; }

.mini-spin {
  display: inline-block;
  width: 10px; height: 10px;
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.preview { display: flex; flex-direction: column; gap: 8px; }
.block {
  font-size: 12px;
  padding: 8px 12px;
  border-radius: 6px;
  border: 1px solid var(--border);
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: center;
}
.error-block { border-color: rgba(255, 71, 87, 0.4); background: rgba(255, 71, 87, 0.06); color: var(--red); }
.warn-block { border-color: rgba(255, 217, 61, 0.35); background: rgba(255, 217, 61, 0.05); color: var(--warn); }
.ok-block { border-color: rgba(0, 229, 160, 0.3); background: rgba(0, 229, 160, 0.05); color: var(--green); }
.dim { color: var(--text3); }

.old { color: var(--text3); text-decoration: line-through; }
.new { color: var(--warn); font-weight: 700; }
.arrow { color: var(--text3); margin: 0 4px; }
.pos { color: var(--green); }
.neg { color: var(--red); }
.mono { font-family: var(--font-mono); font-size: 11px; }

@media (max-width: 768px) {
  .cell-input { width: 90px; }
}
</style>
