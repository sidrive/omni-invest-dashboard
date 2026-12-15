// Mesin efek cuaca berbasis satu <canvas> 2D: awan, kabut, hujan berlapis
// kedalaman, percikan, butiran di kaca, garis angin, daun, dan petir.
//
// Semua kondisi berupa angka 0..1 (rain/wind/cloud/fog/storm). setTargets()
// hanya mengganti target; nilai yang tampil digeser pelan tiap frame, jadi
// pergantian cuaca selalu halus (2–3 detik), tidak pernah meloncat.
//
// mode 'ambient' = tipis di atas dashboard (data tetap terbaca)
// mode 'full'    = penuh di layar adzan (langit digambar AdzanSky.vue, mesin
//                  ini hanya menggambar cuaca di atasnya)
//
// Hemat untuk STB: tanpa filter/blur, sprite awan & butiran dirender sekali,
// hujan digambar per kelompok kedalaman dalam satu path, loop berhenti total
// saat tidak ada yang perlu digambar atau tab tidak terlihat.

const N_DROPS = 380
const KEYS = ['rain', 'wind', 'cloud', 'fog', 'storm']
const R = (a, b) => a + Math.random() * (b - a)

function sprite(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'))
  return c
}

function cloudSprite(rgb) {
  return sprite(420, 170, (g) => {
    for (let i = 0; i < 14; i++) {
      const x = R(70, 350)
      const y = R(70, 115)
      const r = R(40, 75)
      const gr = g.createRadialGradient(x, y, 0, x, y, r)
      gr.addColorStop(0, `rgba(${rgb},.55)`)
      gr.addColorStop(1, `rgba(${rgb},0)`)
      g.fillStyle = gr
      g.beginPath()
      g.arc(x, y, r, 0, Math.PI * 2)
      g.fill()
    }
  })
}

function dropSprite() {
  return sprite(64, 64, (g) => {
    g.fillStyle = 'rgba(255,255,255,.07)'
    g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fill()
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2
    g.beginPath(); g.arc(32, 32, 25, 0, 7); g.stroke()
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 3
    g.beginPath(); g.arc(32, 32, 22, 0.3, 2.8); g.stroke()
    g.fillStyle = 'rgba(255,255,255,.75)'
    g.beginPath(); g.ellipse(23, 21, 7, 4, -0.6, 0, 7); g.fill()
  })
}

export function createWeatherEngine(canvas, { mode = 'ambient', maxFps = 60 } = {}) {
  const ctx = canvas.getContext('2d')
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  const minFrameMs = 1000 / maxFps - 1

  const tg = { rain: 0, wind: 0.1, cloud: 0, fog: 0, storm: 0 }
  const cur = { ...tg }
  let W = 0
  let H = 0
  let raf = 0
  let last = 0
  let lastDraw = 0
  let destroyed = false

  const CL = [0, 1, 2].map(() => cloudSprite('255,255,255'))
  const CD = [0, 1, 2].map(() => cloudSprite('70,80,96'))
  const DROP = dropSprite()

  const newDrop = (init) => {
    const z = Math.random() ** 1.4 * 0.75 + 0.25
    return { x: R(-0.2, 1.2), y: init ? Math.random() : R(-0.3, 0), z, len: R(0.7, 1.3) }
  }
  const drops = Array.from({ length: N_DROPS }, () => newDrop(true))
  const clouds = Array.from({ length: 7 }, (_, i) => ({ x: Math.random(), y: R(-0.05, 0.3), s: R(0.6, 1.3), v: R(0.6, 1.2), i: i % 3 }))
  const leaves = Array.from({ length: 12 }, () => ({ x: Math.random(), y: Math.random(), a: R(0, 6), r: R(3, 6), v: R(0.6, 1.2), c: Math.random() < 0.5 ? '#6f8f3a' : '#a0743a' }))
  const glass = []
  const splash = []
  const streaks = []
  let flash = 0
  let flick = 0
  let bolt = null
  let nextBolt = 3

  function resize() {
    const r = canvas.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    W = r.width
    H = r.height
    canvas.width = Math.max(1, Math.round(W * dpr))
    canvas.height = Math.max(1, Math.round(H * dpr))
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (reduced) draw(0, performance.now())
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)

  function mkBolt() {
    const pts = []
    const br = []
    let x = R(0.2, 0.8) * W
    let y = 0
    const end = H * R(0.45, 0.7)
    pts.push([x, 0])
    while (y < end) {
      const nx = x + R(-28, 28)
      const ny = y + R(14, 30)
      pts.push([nx, ny])
      if (Math.random() < 0.12) {
        const b = [[nx, ny]]
        let bx = nx
        let by = ny
        for (let i = 0, n = R(3, 7); i < n; i++) {
          bx += R(-30, 30)
          by += R(10, 24)
          b.push([bx, by])
        }
        br.push(b)
      }
      x = nx
      y = ny
    }
    return { pts, br }
  }

  function line(p) {
    ctx.beginPath()
    ctx.moveTo(p[0][0], p[0][1])
    for (const q of p) ctx.lineTo(q[0], q[1])
    ctx.stroke()
  }

  // true kalau tidak ada lagi yang perlu digambar (loop boleh berhenti)
  function idle() {
    const settled = KEYS.every((k) => Math.abs(cur[k] - tg[k]) < 0.005)
    return settled && cur.rain < 0.01 && cur.cloud < 0.02 && cur.fog < 0.01 && cur.storm < 0.01 &&
      cur.wind < 0.35 && !glass.length && !splash.length && !streaks.length && flash < 0.01
  }

  function draw(dt, now) {
    const k = reduced ? 1 : 1 - Math.exp(-dt * 1.3)
    for (const p of KEYS) cur[p] += (tg[p] - cur[p]) * k
    const { rain, wind, cloud, fog, storm } = cur
    const full = mode === 'full'
    const amb = full ? 1 : 0.6

    ctx.clearRect(0, 0, W, H)

    // Awan — makin mendung makin kelabu (sprite gelap menimpa sprite putih)
    const dk = Math.max(storm, Math.min(1, (cloud - 0.45) * 1.6))
    if (cloud > 0.01) {
      for (const c of clouds) {
        c.x += (0.006 + wind * 0.05) * c.v * dt
        if (c.x > 1.25) {
          c.x = -0.45
          c.y = R(-0.05, 0.3)
        }
        const w = W * 0.42 * c.s
        const h = (w * 170) / 420
        const x = c.x * W - w / 2
        const y = (full ? c.y : c.y * 0.5 - 0.06) * H
        ctx.globalAlpha = cloud * (full ? 0.7 : 0.18) * (1 - dk * 0.7)
        ctx.drawImage(CL[c.i], x, y, w, h)
        if (dk > 0.02) {
          ctx.globalAlpha = dk * cloud * (full ? 0.85 : 0.3)
          ctx.drawImage(CD[c.i], x, y + h * 0.1, w, h)
        }
      }
      ctx.globalAlpha = 1
    }
    if (!full && storm > 0.02) {
      ctx.fillStyle = `rgba(8,12,24,${0.22 * storm})`
      ctx.fillRect(0, 0, W, H)
    }

    // Kabut — dua pita di bagian bawah
    if (fog > 0.01) {
      for (let i = 0; i < 2; i++) {
        const y = H * (full ? 0.62 + i * 0.12 : 0.7 + i * 0.1)
        const g = ctx.createLinearGradient(0, y - H * 0.15, 0, y + H * 0.15)
        const a = fog * (full ? 0.35 : 0.12)
        g.addColorStop(0, 'rgba(220,228,238,0)')
        g.addColorStop(0.5, `rgba(220,228,238,${a})`)
        g.addColorStop(1, 'rgba(220,228,238,0)')
        ctx.fillStyle = g
        ctx.fillRect(0, y - H * 0.15, W, H * 0.3)
      }
    }

    // Hujan — 3 kelompok kedalaman, satu stroke per kelompok
    const cnt = Math.round(rain * N_DROPS * (full ? 1 : 0.6))
    const slant = wind * 0.55
    const B = [[], [], []]
    for (let i = 0; i < N_DROPS; i++) {
      const d = drops[i]
      if (i >= cnt) {
        // tetes di luar jatah tetap jatuh sampai habis, tidak hilang mendadak
        if (d.y < 1.1) d.y += dt * (1 + d.z) * 1.4
        else continue
      } else {
        const sp = 1.1 + d.z * 1.3
        d.y += sp * dt
        d.x += slant * sp * dt * 0.55
        if (d.y > 1.05 || d.x > 1.3) {
          if (full && d.z > 0.7 && splash.length < 70) splash.push({ x: d.x * W, y: H * (0.92 + (d.z - 0.7) * 0.25), t: 0 })
          Object.assign(d, newDrop(false))
          if (wind > 0.3) d.x -= slant * 0.6
        }
      }
      if (d.y <= 1.1) B[d.z < 0.5 ? 0 : d.z < 0.8 ? 1 : 2].push(d)
    }
    ctx.lineCap = 'round'
    B.forEach((b, bi) => {
      if (!b.length) return
      const z = [0.35, 0.65, 0.95][bi]
      ctx.strokeStyle = `rgba(210,225,245,${(0.16 + z * 0.42) * amb})`
      ctx.lineWidth = 0.5 + z * 1.1
      ctx.beginPath()
      for (const d of b) {
        const L = (8 + z * 26) * d.len
        const x = d.x * W
        const y = d.y * H
        ctx.moveTo(x - slant * L * 0.55, y - L)
        ctx.lineTo(x, y)
      }
      ctx.stroke()
    })

    // Percikan di tanah (layar adzan)
    if (splash.length) {
      ctx.strokeStyle = 'rgba(220,232,250,.5)'
      ctx.lineWidth = 1
      for (let i = splash.length - 1; i >= 0; i--) {
        const s = splash[i]
        s.t += dt * 3
        if (s.t > 1) {
          splash.splice(i, 1)
          continue
        }
        ctx.globalAlpha = 1 - s.t
        ctx.beginPath()
        ctx.ellipse(s.x, s.y, 2 + s.t * 9, 1 + s.t * 2.5, 0, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
    }

    // Butiran di kaca — menempel, sesekali meluncur turun
    const gN = Math.round(rain * 38)
    if (glass.length < gN && Math.random() < dt * 6 * rain) {
      glass.push({ x: Math.random(), y: Math.random() * 0.9, r: R(3, 9), a: 0, v: 0, life: R(6, 16) })
    }
    for (let i = glass.length - 1; i >= 0; i--) {
      const g = glass[i]
      g.life -= dt
      g.a = Math.min(1, g.a + dt * 2)
      if (g.v === 0 && g.r > 6 && Math.random() < dt * 0.15) g.v = R(0.04, 0.12)
      g.y += g.v * dt
      if (g.v) g.x += wind * 0.01 * dt
      if (g.y > 1.05 || g.life <= 0 || (glass.length > gN + 6 && Math.random() < dt)) {
        glass.splice(i, 1)
        continue
      }
      const fade = g.life < 1 ? Math.max(0, g.life) : 1
      const x = g.x * W
      const y = g.y * H
      const r = g.r * (W / 700)
      ctx.globalAlpha = g.a * fade * (full ? 1 : 0.8)
      if (g.v) {
        ctx.strokeStyle = 'rgba(255,255,255,.18)'
        ctx.lineWidth = r * 0.5
        ctx.beginPath()
        ctx.moveTo(x, y - r * 5)
        ctx.lineTo(x, y)
        ctx.stroke()
      }
      ctx.drawImage(DROP, x - r, y - r, r * 2, r * 2.2)
    }
    ctx.globalAlpha = 1

    // Garis angin
    if (wind > 0.35 && streaks.length < wind * 26 && Math.random() < dt * 12) {
      streaks.push({ x: -0.2, y: Math.random(), l: R(0.08, 0.22), t: 0, v: R(0.8, 1.4) })
    }
    ctx.lineWidth = 1.2
    for (let i = streaks.length - 1; i >= 0; i--) {
      const s = streaks[i]
      s.t += dt
      s.x += (0.5 + wind) * s.v * dt
      if (s.x > 1.3) {
        streaks.splice(i, 1)
        continue
      }
      const a = Math.min(1, s.t * 2) * Math.max(0, wind - 0.3) * 0.5 * amb
      ctx.strokeStyle = `rgba(235,240,248,${a})`
      const x = s.x * W
      const y = s.y * H
      const l = s.l * W
      ctx.beginPath()
      ctx.moveTo(x - l, y)
      ctx.quadraticCurveTo(x - l * 0.4, y - 8, x, y + Math.sin(s.t * 3) * 4)
      ctx.stroke()
    }

    // Daun terbawa angin (hanya saat angin kencang tanpa hujan deras)
    if (wind > 0.6 && rain < 0.5) {
      const la = ((wind - 0.6) / 0.4) * (1 - rain * 2) * amb
      for (const f of leaves) {
        f.x += (0.25 + wind * 0.35) * f.v * dt
        f.y += Math.sin(now / 600 + f.a) * dt * 0.05 + dt * 0.03
        f.a += dt * 3 * f.v
        if (f.x > 1.1) {
          f.x = -0.1
          f.y = Math.random()
        }
        if (f.y > 1) f.y = 0
        ctx.save()
        ctx.globalAlpha = la
        ctx.translate(f.x * W, f.y * H)
        ctx.rotate(f.a)
        ctx.fillStyle = f.c
        ctx.beginPath()
        ctx.ellipse(0, 0, f.r, f.r * 0.45, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }
    }

    // Petir — kilatan ganda + bentuk acak
    if (storm > 0.5 && !reduced) {
      nextBolt -= dt
      if (nextBolt <= 0) {
        bolt = mkBolt()
        flash = 1
        flick = 0.13
        nextBolt = R(4, 9)
      }
    }
    if (flick > 0) {
      flick -= dt
      if (flick <= 0) flash = Math.max(flash, 0.8)
    }
    if (flash > 0.01) {
      ctx.fillStyle = `rgba(215,225,255,${flash * (full ? 0.38 : 0.16)})`
      ctx.fillRect(0, 0, W, H)
      if (bolt && flash > 0.25) {
        ctx.lineJoin = 'round'
        ctx.strokeStyle = `rgba(190,205,255,${flash * 0.25})`
        ctx.lineWidth = 9
        line(bolt.pts)
        ctx.strokeStyle = `rgba(255,255,255,${flash})`
        ctx.lineWidth = 2.2
        line(bolt.pts)
        ctx.lineWidth = 1.1
        bolt.br.forEach(line)
      }
      flash *= Math.exp(-dt * 5)
    }
  }

  function loop(now) {
    raf = 0
    if (destroyed || document.hidden) return
    if (now - lastDraw >= minFrameMs) {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      lastDraw = now
      draw(dt, now)
      if (idle()) {
        ctx.clearRect(0, 0, W, H)
        return
      }
    }
    raf = requestAnimationFrame(loop)
  }

  function start() {
    if (destroyed || raf || reduced || document.hidden) return
    last = performance.now()
    raf = requestAnimationFrame(loop)
  }

  function onVisibility() {
    if (!document.hidden) start()
  }
  document.addEventListener('visibilitychange', onVisibility)

  return {
    setTargets(t) {
      for (const k of KEYS) if (typeof t?.[k] === 'number') tg[k] = t[k]
      if (reduced) draw(0, performance.now())
      else start()
    },
    destroy() {
      destroyed = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    },
  }
}
