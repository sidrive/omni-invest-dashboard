# Handoff: data untuk kiosk 1920×1080 (Omni-Invest · Zakanet · Proxmox)

Dokumen ini untuk sesi/developer yang mengerjakan **backend**. Setelah semua
endpoint di sini tersedia, sesi frontend tinggal mengimplementasikan UI kiosk
tiga panel (mockup: artifact "Kiosk tiga panel 1080p").

- Status: **selesai** — backend Zakanet (`/api/proxmox/summary`, `/api/clients/stats`)
  dan backend Flask (`/api/portfolio-history`) sudah tersedia; UI di
  `src/views/kiosk/KioskWideView.vue` (dibuat 2026-12-22, diperbarui 2026-12-23)
- Frontend konsumen: repo ini (`sidrive/omni-invest-dashboard`), layout baru
  hanya untuk layar ≥1600px. **STB 1024×768 tetap dua panel** (tidak berubah).
- Contoh respons (fixture) untuk dev UI: `docs/handoff/fixtures/*.json`.
  Bentuk respons backend **harus sama** dengan fixture ini.

## Ringkasan pekerjaan

| # | Data | Backend | Endpoint | Prioritas |
|---|------|---------|----------|-----------|
| 1 | Proxmox: node, storage, VM/LXC, backup, disk | Zakanet (Node/Express) | `GET /api/proxmox/summary` | Tinggi |
| 2 | Uptime 24 jam + insiden per jam | Zakanet (Node/Express) | `GET /api/clients/stats?hours=24` | Sedang |
| 3 | Nilai portofolio 30 hari (+ perubahan hari ini) | Omni-Invest (Flask) | `GET /api/portfolio-history?days=30` | Sedang |

Yang **sudah ada** dan tidak perlu kerja backend: total aset, P&L per kelas
aset, alokasi aktual (`/report`), target alokasi (`/portfolio` →
`target_allocation`), harga emas + histori (`/market`, `/gold-history`),
sinyal aktif (`/report` → `signals`), status client + daftar offline/tidak
aktif (`/clients`), peta cluster (`/clusters`), jadwal shalat, cuaca.

---

## 1. Proxmox → `GET /api/proxmox/summary`

Kondisi sekarang: **satu cluster**, rencana **dimigrasi jadi satu server**.
Desain di bawah bekerja untuk keduanya tanpa ubah kode — hanya `.env` yang
berubah saat migrasi. Frontend tidak boleh meng-hardcode nama node.

### 1.1 Setup di Proxmox (sekali, oleh admin)

Buat user + API token **read-only** (role `PVEAuditor`, tidak bisa mengubah
apa pun). Jalankan di salah satu node:

```bash
pveum user add kiosk@pve --comment "Dashboard kiosk (read-only)"
pveum acl modify / --users kiosk@pve --roles PVEAuditor
pveum user token add kiosk@pve dashboard --privsep 1
pveum acl modify / --tokens 'kiosk@pve!dashboard' --roles PVEAuditor
```

Perintah `token add` menampilkan secret **sekali saja** — simpan langsung ke
`.env` backend, jangan ke chat/issue/commit.

Ambil CA Proxmox supaya TLS bisa diverifikasi (sertifikat bawaan self-signed):

```bash
# di node Proxmox
cat /etc/pve/pve-root-ca.pem
# salin ke server backend, mis. /opt/zakanet-backend/certs/pve-root-ca.pem
```

### 1.2 Konfigurasi backend (`.env`, tidak di-commit)

| Key | Contoh | Keterangan |
|-----|--------|------------|
| `PVE_API_URLS` | `https://pve-01.lan:8006,https://pve-02.lan:8006` | Satu atau lebih node, dipisah koma. Dicoba berurutan (failover). Setelah migrasi: cukup satu URL. |
| `PVE_TOKEN_ID` | `kiosk@pve!dashboard` | |
| `PVE_TOKEN_SECRET` | *(rahasia)* | Hanya di `.env` server. |
| `PVE_CA_CERT_PATH` | `/opt/zakanet-backend/certs/pve-root-ca.pem` | Wajib. **Jangan** pakai `rejectUnauthorized: false`. |
| `PVE_CACHE_TTL_MS` | `15000` | Cache respons ringkas. |
| `PVE_TIMEOUT_MS` | `8000` | Timeout per request ke Proxmox. |

Header ke Proxmox: `Authorization: PVEAPIToken=${PVE_TOKEN_ID}=${PVE_TOKEN_SECRET}`.
Base path: `${url}/api2/json`.

> Backend Zakanet harus bisa menjangkau port 8006 node Proxmox (jaringan
> yang sama/ZeroTier). Cek dulu dari server backend:
> `curl --cacert <ca> -H "Authorization: PVEAPIToken=..." https://<node>:8006/api2/json/version`

### 1.3 Panggilan ke Proxmox API

| Panggilan | Dipakai untuk |
|-----------|---------------|
| `GET /cluster/status` | Daftar node + `online`, nama cluster (`type: cluster`), quorum. Di server tunggal tanpa cluster tetap mengembalikan entri node. |
| `GET /cluster/resources` | Satu panggilan untuk semua node, VM (`qemu`), LXC (`lxc`), storage: `status`, `cpu`, `maxcpu`, `mem`, `maxmem`, `disk`, `maxdisk`, `uptime`, `name`, `vmid`, `node`, `template`, `shared`. |
| `GET /nodes/{node}/status` | Per node online: `loadavg`, `pveversion`, `memory`, `uptime`, `cpuinfo`. |
| `GET /nodes/{node}/rrddata?timeframe=hour&cf=AVERAGE` | Sparkline `netin`/`netout` (byte/detik) 60 menit terakhir. |
| `GET /nodes/{node}/tasks?typefilter=vzdump&limit=50` | Hasil backup terakhir. |
| `GET /nodes/{node}/disks/list` | Kesehatan disk: `health` (PASSED/FAILED/UNKNOWN), `wearout`, `model`, `size`. |
| `GET /nodes/{node}/disks/zfs` | Kesehatan pool ZFS (`health`: ONLINE/DEGRADED/…). Boleh kosong. |

Aturan pengolahan:

- Lewati guest dengan `template: 1`.
- Storage dengan `shared: 1` muncul sekali per node → **dedupe per `storage`**.
  Storage `status !== 'available'` tetap dikirim dengan `status: "unavailable"`.
- Panggilan per node dijalankan **paralel**; node yang `online: false` tidak
  dipanggil `/nodes/{node}/*` (hanya muncul dengan `status: "offline"`).
- Satu panggilan per node yang gagal tidak menggagalkan seluruh respons:
  field terkait diisi `null` dan pesan ditambahkan ke `warnings`.
- Backup: ambil task `vzdump` **26 jam terakhir** dari semua node. Satu task
  vzdump bisa mencakup banyak guest; status per guest dibaca dari `id`
  (vmid) task bila ada. Minimal kirim: jumlah task OK/gagal, waktu mulai
  terakhir, dan daftar vmid/nama yang gagal.
- Ambang (dihitung backend supaya UI tinggal mewarnai):
  `level` = `"ok"` (<80%), `"warn"` (≥80%), `"crit"` (≥90%) untuk storage &
  RAM node.

### 1.4 Bentuk respons

Envelope sama dengan endpoint Zakanet lain: `{ "success": true, "data": {...} }`.
Contoh lengkap: [`fixtures/proxmox-summary.json`](fixtures/proxmox-summary.json).

Satuan: byte untuk memori/disk, **fraksi 0..1** untuk CPU/pemakaian, detik
untuk uptime, ISO 8601 (`+07:00`) untuk waktu. Frontend yang memformat.

```jsonc
{
  "success": true,
  "data": {
    "fetched_at": "2026-12-22T09:30:05+07:00",
    "stale": false,                 // true = Proxmox tak terjangkau, ini cache terakhir
    "source_url": "https://pve-01.lan:8006", // node yang menjawab (tanpa token)
    "cluster": { "name": "home", "quorate": true, "nodes_online": 2, "nodes_total": 2 },
                                    // server tunggal: name null, quorate null
    "nodes": [{
      "name": "pve-01", "status": "online", "uptime": 3542400, "pve_version": "9.1.2",
      "cpu": 0.38, "cpu_count": 16, "loadavg": [1.42, 1.30, 1.18],
      "mem_used": 48318382080, "mem_total": 68719476736, "mem_level": "ok",
      "net_in_bps": [ /* 60 titik */ ], "net_out_bps": [ /* 60 titik */ ]
    }],
    "storage": [{
      "id": "zfs-data", "type": "zfspool", "shared": false, "node": "pve-01",
      "used": 3518437208883, "total": 4398046511104, "usage": 0.81, "level": "warn",
      "status": "available"
    }],
    "guests": {
      "running": 15, "total": 16,
      "qemu": { "running": 3, "total": 4 }, "lxc": { "running": 12, "total": 12 },
      "top": [{                    // maks 8, urut cpu desc, lalu mem desc
        "vmid": 101, "name": "zakanet-backend", "type": "lxc", "node": "pve-01",
        "status": "running", "cpu": 0.24, "mem_used": 2254857830, "mem_total": 4294967296,
        "uptime": 864000
      }],
      "stopped": [{ "vmid": 210, "name": "win11-lab", "type": "qemu", "node": "pve-02" }]
    },
    "backup": {
      "window_hours": 26, "last_started_at": "2026-12-22T02:00:04+07:00",
      "ok": 15, "failed": 1,
      "failed_guests": [{ "vmid": 210, "name": "win11-lab", "error": "job errors" }]
    },
    "disks": {
      "summary": { "total": 6, "failed": 0, "unknown": 1 },
      "zfs_pools": [{ "node": "pve-01", "name": "rpool", "health": "ONLINE" }],
      "issues": []                 // disk dengan health != PASSED atau wearout <= 10
    },
    "warnings": []
  }
}
```

### 1.4a Yang dipakai UI (panel ringkas)

Panel Proxmox di kiosk sengaja sederhana. UI hanya membaca:

| Tampilan | Field |
|----------|-------|
| Jumlah node online | `cluster.nodes_online` / `cluster.nodes_total` |
| Cincin CPU | rata-rata `nodes[].cpu` berbobot `cpu_count` (node online saja) |
| Cincin RAM | Σ `nodes[].mem_used` / Σ `nodes[].mem_total` |
| VM & LXC berjalan | `guests.running` / `guests.total`, nama dari `guests.stopped` |
| Backup semalam | `backup.ok` / (`backup.ok` + `backup.failed`) — dihitung **per task vzdump** (satu job bisa mencakup banyak guest), UI menulis "job sukses"; `backup.last_started_at` |
| Storage | `storage[]` (`id`, `usage`, `level`) |
| Perlu perhatian | dirakit frontend dari: node `status != online`, storage `level` warn/crit, `backup.failed_guests`, `disks.issues`, ZFS `health != ONLINE`, `stale: true` |

Karena itu **prioritaskan** field di tabel ini. `nodes[].net_in_bps/net_out_bps`,
`nodes[].loadavg` dan `guests.top` **opsional** — boleh dikirim `null`/`[]`
di versi pertama (lewati panggilan `rrddata` bila belum dibuat).

### 1.5 Cache, error, keamanan

- Cache di memori `PVE_CACHE_TTL_MS`; request bersamaan memakai **satu
  promise in-flight** (jangan menembak Proxmox berkali-kali).
- Proxmox tak terjangkau:
  - ada cache lama → `200` dengan data lama, `stale: true`, `fetched_at`
    tetap waktu data itu diambil;
  - belum pernah berhasil → `503`
    `{ "success": false, "error": "PROXMOX_UNREACHABLE", "message": "..." }`.
- Jangan pernah mengirim token, header Authorization, atau isi `.env` di
  respons/log. Log error cukup: URL tanpa query + status code.
- Endpoint ikut middleware `API_KEY` yang sudah ada (opt-in) dan CORS yang
  sama dengan `/clients`.
- Endpoint **read-only**; jangan menambah endpoint yang meneruskan aksi
  (start/stop VM) — token-nya pun memang tidak punya izin itu.

### 1.6 Migrasi cluster → satu server

1. Ganti `PVE_API_URLS` ke URL server baru (satu nilai).
2. Buat ulang user/token `kiosk@pve` di server baru (§1.1) dan salin CA-nya.
3. Restart backend (`pm2 restart`). Tidak ada perubahan kode/frontend.
   `cluster.name`/`quorate` akan `null`, `nodes` berisi satu node.

---

## 2. Client monitoring → `GET /api/clients/stats?hours=24`

Saat ini backend hanya tahu **status sekarang** per client. Uptime 24 jam
dan grafik insiden butuh **log transisi status**.

### 2.1 Catat transisi

Backend sudah menulis ke Firestore seketika saat status client berubah.
Di titik yang sama, tambahkan dokumen ke koleksi baru **`status_events`**:

```json
{ "client_id": "abc123", "from": "online", "to": "offline", "at": "<Firestore Timestamp>" }
```

- Hanya transisi `online ↔ offline`. Perubahan ke/dari `inactive`
  (dinonaktifkan manual) dicatat dengan `to: "inactive"` / `from: "inactive"`
  supaya periode tidak aktif bisa dikecualikan dari uptime.
- Retensi 30 hari (hapus via job harian atau TTL policy Firestore pada `at`).
- Index: `at` (asc). Query selalu dibatasi rentang waktu.

### 2.2 Respons

Contoh: [`fixtures/clients-stats.json`](fixtures/clients-stats.json).

```jsonc
{
  "success": true,
  "data": {
    "window_hours": 24,
    "generated_at": "2026-12-22T09:30:00+07:00",
    "uptime_pct": 99.1,               // 1 desimal
    "incidents_total": 7,             // jumlah transisi online→offline di window
    "incidents_by_hour": [0,0,1,0,0,0,0,2,0,0,0,1,0,0,0,0,1,0,0,0,1,0,0,1],
                                      // 24 angka, index 0 = jam paling lama, 23 = jam berjalan
    "longest_offline": { "client_id": "abc123", "name": "Client 017", "minutes": 72 }
                                      // null bila tidak ada
  }
}
```

Rumus uptime: total detik online semua client **aktif** ÷ (detik window ×
jumlah client aktif), dengan periode `inactive` dikeluarkan dari pembilang
maupun penyebut. Status awal window direkonstruksi dari event terakhir
sebelum window; client tanpa event dianggap pada status sekarang sepanjang
window. Cache 60 detik.

Sebelum histori 24 jam terkumpul, kirim apa adanya ditambah
`"partial": true` dan `"since": "<waktu event pertama>"`; UI akan memberi
label "sejak …".

---

## 3. Omni-Invest → `GET /api/portfolio-history?days=30`

### 3.1 Snapshot harian

Setiap kali pipeline (`POST /api/run`) selesai sukses, **upsert** satu
snapshot per tanggal (WIB) — run terakhir di hari itu yang menang:

```json
{
  "date": "2026-12-22",
  "total_nilai": 1284000000, "total_modal": 1196000000,
  "total_pl": 88000000, "total_pl_pct": 7.36,
  "per_kelas": {
    "emas":  { "nilai": 539100000, "pl_pct": 12.4 },
    "saham": { "nilai": 359500000, "pl_pct": -2.1 },
    "reksa": { "nilai": 256800000, "pl_pct": 4.8 },
    "valas": { "nilai": 128400000, "pl_pct": 1.2 }
  }
}
```

Angka diambil dari hasil yang sama dengan `/report` (`summary.*`, per kelas)
supaya konsisten. Simpan di penyimpanan yang sudah dipakai backend Flask.

### 3.2 Respons

Envelope Flask yang sudah ada (`{ "status": "ok", "data": [...] }`), urut
tanggal **naik**, maksimal `days` (default 30, maks 365). Tanggal tanpa
snapshot **tidak** diisi buatan. Contoh:
[`fixtures/portfolio-history.json`](fixtures/portfolio-history.json).

"Perubahan hari ini" dihitung frontend: `total_nilai` snapshot hari ini
(atau `summary.total_nilai` live) dikurangi snapshot hari sebelumnya.

---

## 4. Kontrak untuk sesi frontend (repo ini)

| Data | File API | Store | Polling |
|------|----------|-------|---------|
| Proxmox | `src/api/proxmox.js` → `getProxmoxSummary()` (pakai `monitorApi`) | `src/stores/proxmox.js` | 15 detik |
| Statistik client | `src/api/monitor.js` → `getClientStats(hours)` | `src/stores/monitor.js` (tambah state `stats`) | 60 detik |
| Histori portofolio | `src/api/index.js` → `getPortfolioHistory(days)` | `src/stores/report.js` atau store baru | 10 menit |

- Fixture di `docs/handoff/fixtures` dipakai sebagai mock respons saat uji
  visual (Playwright `page.route`), tidak dibaca aplikasi dan tidak ikut build.
- Tiap panel harus punya state kosong/error sendiri: Proxmox `503` → panel
  menampilkan "Proxmox tidak terjangkau" tanpa mengganggu dua panel lain;
  `stale: true` → label "data X menit lalu".
- Layout tiga panel hanya aktif di lebar ≥1600px; mode STB 1024×768 dan
  ~1205×904 tidak berubah.

## 5. Checklist serah terima backend

- [ ] `curl` ke `/api/proxmox/summary` mengembalikan bentuk yang sama dengan fixture (cek dengan `jq 'keys'` per level).
- [ ] Matikan akses ke Proxmox → respons `stale: true` (atau `503` saat belum ada cache), backend tidak crash.
- [ ] Token tidak muncul di log maupun respons (`grep -r PVEAPIToken logs/` kosong).
- [ ] `status_events` terisi saat satu client dicabut lalu dipasang lagi; `/api/clients/stats` menghitung 1 insiden.
- [ ] Setelah satu kali pipeline, `/api/portfolio-history?days=30` berisi snapshot hari ini.
- [ ] Endpoint baru tercatat di README backend masing-masing.

## 6. Hal terbuka

- **Nominal rupiah di kiosk** (bisa terlihat tamu): tampil penuh atau hanya
  persentase — keputusan UI, tidak memengaruhi API.
- **Target alokasi valas** belum ada di `target_allocation` (hanya emas,
  saham, reksa). UI menampilkan "—" untuk valas sampai ditambahkan.
