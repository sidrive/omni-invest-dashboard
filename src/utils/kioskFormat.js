// Format angka untuk kiosk 1080p (dibaca dari jarak 2–3 meter).

const nf = (frac) =>
  new Intl.NumberFormat('id-ID', { minimumFractionDigits: frac, maximumFractionDigits: frac })

// Rupiah penuh: 1284312500 → "Rp1.284.312.500"
export function rp(n) {
  if (n == null || Number.isNaN(Number(n))) return '—'
  return 'Rp' + Math.round(n).toLocaleString('id-ID')
}

// Rupiah bertanda: +Rp3.420.000 / −Rp1.200.000
export function rpSigned(n) {
  if (n == null || Number.isNaN(Number(n))) return '—'
  const sign = n > 0 ? '+' : n < 0 ? '−' : ''
  return sign + rp(Math.abs(n))
}

// Persen bertanda: 0.27 → "+0,27%", -2.1 → "−2,10%"
export function pctSigned(n, frac = 2) {
  if (n == null || Number.isNaN(Number(n))) return '—'
  const sign = n > 0 ? '+' : n < 0 ? '−' : ''
  return sign + nf(frac).format(Math.abs(n)) + '%'
}

// Persen biasa: 99.1 → "99,1%"
export function pct(n, frac = 1) {
  if (n == null || Number.isNaN(Number(n))) return '—'
  return nf(frac).format(n) + '%'
}

// Byte → "1,2 TB" / "80 GB"
export function bytes(n) {
  if (n == null || !Number.isFinite(n)) return '—'
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']
  let i = 0
  let v = n
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024
    i++
  }
  return nf(v >= 100 || i < 3 ? 0 : 1).format(v) + ' ' + units[i]
}

// "HH:MM" dari ISO / Date
export function hhmm(input) {
  const d = input instanceof Date ? input : input ? new Date(input) : null
  if (!d || Number.isNaN(d.getTime())) return '—'
  const pad = (x) => String(x).padStart(2, '0')
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// Durasi ringkas sejak input: "6m", "1j 12m", "2h 3j"
export function since(input, now = Date.now()) {
  const d = input instanceof Date ? input : input ? new Date(input) : null
  if (!d || Number.isNaN(d.getTime())) return '—'
  const min = Math.max(0, Math.floor((now - d.getTime()) / 60000))
  if (min < 60) return `${min}m`
  const h = Math.floor(min / 60)
  if (h < 24) return `${h}j ${min % 60}m`
  return `${Math.floor(h / 24)}h ${h % 24}j`
}

// Rupiah ringkas tanpa tanda, untuk angka pendamping persen:
// < 1 juta ditulis penuh ("Rp. 124.250"), >= 1 juta disingkat satu desimal
// ("Rp. 1,5 jt"), >= 1 miliar "Rp. 1,2 M". Arah naik/turun dibaca dari
// persen & warnanya, jadi di sini selalu nilai mutlak.
export function rpShort(n) {
  if (n == null || Number.isNaN(Number(n))) return '—'
  const a = Math.abs(n)
  if (a >= 1e9) return `Rp. ${nf(1).format(a / 1e9)} M`
  if (a >= 1e6) return `Rp. ${nf(1).format(a / 1e6)} jt`
  return `Rp. ${Math.round(a).toLocaleString('id-ID')}`
}
