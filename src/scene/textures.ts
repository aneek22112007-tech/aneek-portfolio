import * as THREE from 'three'
import type { Exhibit } from '../data/portfolioData'

function drawGrid(ctx: CanvasRenderingContext2D, w: number, h: number, accent: string) {
  ctx.fillStyle = '#050711'
  ctx.fillRect(0, 0, w, h)

  const grad = ctx.createRadialGradient(w * 0.62, h * 0.42, 10, w * 0.62, h * 0.42, w * 0.68)
  grad.addColorStop(0, `${accent}24`)
  grad.addColorStop(0.55, '#0f102460')
  grad.addColorStop(1, '#04050c00')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  ctx.strokeStyle = 'rgba(255,255,255,0.055)'
  ctx.lineWidth = 1
  for (let x = 0; x <= w; x += 48) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, h)
    ctx.stroke()
  }
  for (let y = 0; y <= h; y += 48) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
    ctx.stroke()
  }
}

function drawDiagram(ctx: CanvasRenderingContext2D, exhibit: Exhibit, w: number, h: number) {
  const { sculpture, accent } = exhibit
  ctx.save()

  if (sculpture === 'iris') {
    const cx = w * 0.68
    const cy = h * 0.52
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath()
      ctx.arc(cx, cy, 48 + i * 32, 0, Math.PI * 2)
      ctx.strokeStyle = i === 1 ? accent : 'rgba(255,255,255,0.18)'
      ctx.lineWidth = i === 1 ? 2.5 : 1.2
      ctx.stroke()
    }
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2
      ctx.beginPath()
      ctx.moveTo(cx + Math.cos(a) * 52, cy + Math.sin(a) * 52)
      ctx.lineTo(cx + Math.cos(a + 0.35) * 140, cy + Math.sin(a + 0.35) * 140)
      ctx.strokeStyle = 'rgba(56,232,255,0.35)'
      ctx.lineWidth = 1.5
      ctx.stroke()
    }
    ctx.strokeStyle = '#ff6b4a'
    ctx.lineWidth = 2
    ctx.strokeRect(cx + 90, cy - 110, 68, 68)
    ctx.fillStyle = '#ff6b4a26'
    ctx.fillRect(cx + 90, cy - 110, 68, 68)
  } else if (sculpture === 'canary') {
    const startX = 430
    const baseY = 330
    for (let i = 0; i < 12; i += 1) {
      const x = startX + i * 38
      const caught = i === 2 || i === 4 || i === 7 || i === 9 || i === 11
      const barH = caught ? 145 : 75
      ctx.fillStyle = caught ? '#ff6b4a' : 'rgba(56,232,255,0.45)'
      ctx.fillRect(x, baseY - barH, 22, barH)
      if (caught) {
        ctx.strokeStyle = '#ffd1c7'
        ctx.lineWidth = 1.5
        ctx.strokeRect(x - 3, baseY - barH - 3, 28, barH + 6)
      }
    }
  } else if (sculpture === 'graph') {
    const cx = w * 0.69
    const cy = h * 0.52
    const nodes: Array<[number, number]> = []
    for (let i = 0; i < 11; i += 1) {
      const a = (i / 11) * Math.PI * 2 - Math.PI / 2
      const rad = i % 2 === 0 ? 132 : 96
      nodes.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad])
    }
    ctx.strokeStyle = 'rgba(44,230,181,0.42)'
    ctx.lineWidth = 1.6
    nodes.forEach(([nx, ny], idx) => {
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.lineTo(nx, ny)
      ctx.stroke()
      const next = nodes[(idx + 1) % nodes.length]
      ctx.beginPath()
      ctx.moveTo(nx, ny)
      ctx.lineTo(next[0], next[1])
      ctx.stroke()
    })
    nodes.forEach(([nx, ny]) => {
      ctx.beginPath()
      ctx.arc(nx, ny, 8, 0, Math.PI * 2)
      ctx.fillStyle = accent
      ctx.fill()
    })
    ctx.beginPath()
    ctx.arc(cx, cy, 18, 0, Math.PI * 2)
    ctx.fillStyle = '#ffffff'
    ctx.fill()
  } else if (sculpture === 'guardrail') {
    const cx = w * 0.69
    const cy = h * 0.52
    ctx.strokeStyle = '#f5b749'
    ctx.lineWidth = 2.4
    ctx.strokeRect(cx - 145, cy - 110, 290, 220)
    ctx.beginPath()
    ctx.arc(cx - 52, cy, 56, 0, Math.PI * 2)
    ctx.strokeStyle = '#38e8ff'
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(cx + 52, cy, 56, 0, Math.PI * 2)
    ctx.strokeStyle = '#f5b749'
    ctx.stroke()
  } else if (sculpture === 'watershed') {
    const cx = w * 0.69
    const cy = h * 0.54
    for (let i = 1; i <= 7; i += 1) {
      ctx.beginPath()
      ctx.ellipse(cx + (i % 2 === 0 ? 8 : -8), cy, i * 24, i * 16, 0.25, 0, Math.PI * 2)
      ctx.strokeStyle = i > 4 ? '#f5b749' : '#3cd6a0'
      ctx.lineWidth = 2
      ctx.stroke()
    }
  } else if (sculpture === 'rl') {
    for (let curve = 0; curve < 3; curve += 1) {
      ctx.beginPath()
      ctx.strokeStyle = curve === 0 ? '#8c7aff' : curve === 1 ? '#38e8ff' : '#2ce6b5'
      ctx.lineWidth = 2.5
      for (let x = 0; x <= 420; x += 12) {
        const px = 440 + x
        const py = 390 - Math.pow(x / 420, 0.7 + curve * 0.22) * 185 - Math.sin(x * 0.05 + curve) * 14
        if (x === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()
    }
  } else if (sculpture === 'hpx') {
    const sx = 430
    const ex = 885
    const cy = 295
    for (let lane = -3; lane <= 3; lane += 1) {
      ctx.beginPath()
      ctx.moveTo(sx, cy)
      ctx.bezierCurveTo(sx + 130, cy + lane * 36, ex - 130, cy + lane * 36, ex, cy)
      ctx.strokeStyle = lane === 0 ? '#ffffff' : accent
      ctx.lineWidth = lane === 0 ? 2.6 : 1.5
      ctx.stroke()
    }
  } else {
    const cx = w * 0.69
    const cy = h * 0.52
    ctx.strokeStyle = accent
    ctx.lineWidth = 2.2
    ctx.beginPath()
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 6
      const px = cx + Math.cos(a) * 124
      const py = cy + Math.sin(a) * 124
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.closePath()
    ctx.stroke()
    ctx.strokeRect(cx - 56, cy - 56, 112, 112)
  }

  ctx.restore()
}

export function renderExhibitCanvas(exhibit: Exhibit): HTMLCanvasElement {
  const w = 960
  const h = 600
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  drawGrid(ctx, w, h, exhibit.accent)
  drawDiagram(ctx, exhibit, w, h)

  // Corner brackets
  ctx.strokeStyle = exhibit.accent
  ctx.lineWidth = 2.5
  const pad = 28
  const len = 26
  // Top-left
  ctx.beginPath()
  ctx.moveTo(pad, pad + len)
  ctx.lineTo(pad, pad)
  ctx.lineTo(pad + len, pad)
  ctx.stroke()
  // Bottom-right
  ctx.beginPath()
  ctx.moveTo(w - pad - len, h - pad)
  ctx.lineTo(w - pad, h - pad)
  ctx.lineTo(w - pad, h - pad - len)
  ctx.stroke()

  // Typography
  ctx.fillStyle = exhibit.accent
  ctx.font = '600 18px ui-monospace, SFMono-Regular, Menlo, monospace'
  ctx.fillText(`EXHIBIT ${exhibit.index} // ${exhibit.categoryLabel.toUpperCase()}`, 56, 76)

  ctx.fillStyle = '#ffffff'
  ctx.font = '700 54px "Barlow Condensed", "Avenir Next", sans-serif'
  ctx.fillText(exhibit.title.toUpperCase(), 56, 146)

  ctx.fillStyle = 'rgba(255,255,255,0.72)'
  ctx.font = '400 22px "Figtree", "Avenir Next", sans-serif'
  ctx.fillText(exhibit.subtitle, 56, 186)

  if (exhibit.metric) {
    ctx.fillStyle = 'rgba(255,255,255,0.06)'
    ctx.fillRect(56, 232, 300, 96)
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'
    ctx.lineWidth = 1
    ctx.strokeRect(56, 232, 300, 96)

    ctx.fillStyle = exhibit.accent
    ctx.font = '700 32px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.fillText(exhibit.metric.value, 76, 278)
    ctx.fillStyle = 'rgba(255,255,255,0.68)'
    ctx.font = '400 16px "Figtree", sans-serif'
    ctx.fillText(exhibit.metric.label, 76, 308)
  }

  // Stack pills
  let px = 56
  const py = h - 72
  ctx.font = '500 15px ui-monospace, SFMono-Regular, Menlo, monospace'
  for (const tag of exhibit.stack.slice(0, 4)) {
    const tw = ctx.measureText(tag).width + 24
    ctx.fillStyle = 'rgba(255,255,255,0.08)'
    ctx.fillRect(px, py - 24, tw, 34)
    ctx.strokeStyle = 'rgba(255,255,255,0.2)'
    ctx.strokeRect(px, py - 24, tw, 34)
    ctx.fillStyle = '#e6ecff'
    ctx.fillText(tag, px + 12, py - 2)
    px += tw + 10
  }

  ctx.fillStyle = 'rgba(255,255,255,0.52)'
  ctx.font = '500 15px ui-monospace, SFMono-Regular, Menlo, monospace'
  ctx.fillText('CLICK SCREEN TO INSPECT CASE STUDY ↗', 56, h - 118)

  return canvas
}

export function createExhibitTexture(exhibit: Exhibit, maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = renderExhibitCanvas(exhibit)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = Math.min(maxAnisotropy, 8)
  tex.needsUpdate = true
  return tex
}
