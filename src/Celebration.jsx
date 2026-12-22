import { useEffect, useRef } from 'react'

// 우승 축하 효과: 화면 위에 폭죽이 몇 번 터지고 꽃가루가 떨어집니다. (약 4초, 저장 이미지에는 안 들어감)
// 움직임 줄이기 설정을 켠 기기에서는 보여 주지 않습니다.
const COLORS = ['#ffd24a', '#ff5a5f', '#4ad1ff', '#7cff6b', '#ff8ad8', '#ffffff', '#ffa53b']
const DURATION = 4200

export default function Celebration() {
  const ref = useRef(null)

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0
    let h = 0
    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const rnd = (a, b) => a + Math.random() * (b - a)
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

    // 꽃가루: 위에서 흔들리며 떨어지는 작은 종이
    const confetti = Array.from({ length: Math.min(160, Math.round(w / 3)) }, () => ({
      x: rnd(0, w),
      y: rnd(-h * 0.6, -10),
      vy: rnd(1.6, 3.4),
      sway: rnd(0.6, 1.8),
      phase: rnd(0, Math.PI * 2),
      rot: rnd(0, Math.PI),
      vr: rnd(-0.12, 0.12),
      size: rnd(6, 11),
      color: pick(COLORS),
    }))

    // 폭죽: 정해진 때에 한 점에서 사방으로 퍼지는 불꽃
    const sparks = []
    const bursts = [0, 450, 900, 1500, 2100].map((t) => ({ t, done: false }))
    const burst = () => {
      const cx = rnd(w * 0.15, w * 0.85)
      const cy = rnd(h * 0.12, h * 0.45)
      const color = pick(COLORS)
      const n = 46
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + rnd(-0.05, 0.05)
        const sp = rnd(2.2, 5.2)
        sparks.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, color: Math.random() < 0.25 ? '#fff' : color })
      }
    }

    const start = performance.now()
    let raf
    const frame = (now) => {
      const t = now - start
      ctx.clearRect(0, 0, w, h)
      const fade = t > DURATION - 800 ? Math.max(0, (DURATION - t) / 800) : 1

      bursts.forEach((b) => {
        if (!b.done && t >= b.t) {
          b.done = true
          burst()
        }
      })

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        s.vx *= 0.97
        s.vy = s.vy * 0.97 + 0.06
        s.x += s.vx
        s.y += s.vy
        s.life -= 0.016
        if (s.life <= 0) {
          sparks.splice(i, 1)
          continue
        }
        ctx.globalAlpha = Math.max(0, s.life) * fade
        ctx.fillStyle = s.color
        ctx.beginPath()
        ctx.arc(s.x, s.y, 2.6, 0, Math.PI * 2)
        ctx.fill()
      }

      confetti.forEach((c) => {
        c.y += c.vy
        c.phase += 0.05
        c.x += Math.sin(c.phase) * c.sway
        c.rot += c.vr
        ctx.globalAlpha = fade
        ctx.save()
        ctx.translate(c.x, c.y)
        ctx.rotate(c.rot)
        ctx.scale(1, Math.abs(Math.cos(c.phase)) * 0.7 + 0.3)
        ctx.fillStyle = c.color
        ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2)
        ctx.restore()
      })
      ctx.globalAlpha = 1

      if (t < DURATION) raf = requestAnimationFrame(frame)
      else ctx.clearRect(0, 0, w, h)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={ref} className="celebration" aria-hidden="true" />
}
