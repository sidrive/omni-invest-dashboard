# Fixture respons API kiosk

Contoh respons untuk `docs/handoff/kiosk-data-api.md`. Semua angka, nama
node/VM/client, dan URL adalah **data contoh**, bukan data produksi.
Bentuk (nama field, tipe, satuan) adalah kontrak yang harus diikuti backend.

| File | Endpoint |
|------|----------|
| `proxmox-summary.json` | `GET /api/proxmox/summary` (backend Zakanet) |
| `clients-stats.json` | `GET /api/clients/stats?hours=24` (backend Zakanet) |
| `portfolio-history.json` | `GET /api/portfolio-history?days=30` (backend Omni-Invest) |
