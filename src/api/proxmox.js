import monitorApi from './monitor'

// Ringkasan Proxmox disajikan backend Zakanet (token Proxmox hanya ada di
// server backend, tidak pernah di browser). Kontrak:
// docs/handoff/kiosk-data-api.md §1.
export const getProxmoxSummary = () => monitorApi.get('/proxmox/summary')
