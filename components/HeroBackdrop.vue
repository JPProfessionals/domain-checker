<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'

/**
 * Decorative background of the hero: a teal glow (CSS) and a halftone dot grid (canvas)
 * whose dots follow slowly travelling waves. `active` speeds the waves up.
 */
const props = defineProps<{ active?: boolean }>()

const SPACING = 14
const FRAME_MS = 1000 / 30
const WAVE_PERIOD_S = 16
const ACTIVE_SPEED = 3
// Dots are drawn in batches of equal opacity, which keeps it to a few fills per frame
const ALPHA_STEPS = 12

const root = useTemplateRef('root')
const canvas = useTemplateRef('canvas')
const ready = ref(false)
const paused = ref(false)

interface Dot { x: number, y: number, weight: number }

let cleanup: (() => void) | undefined

function smoothstep(from: number, to: number, value: number): number {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

/** Static opacity of a dot: fades out at the edges and behind the text column. */
function dotWeight(x: number, y: number, width: number, height: number): number {
  const sides = smoothstep(0, width * 0.08, Math.min(x, width - x))
  const bottom = 1 - smoothstep(height * 0.55, height * 0.96, y)
  const columnHalf = Math.min(width / 2, 448)
  const besideColumn = smoothstep(columnHalf * 0.8, columnHalf * 1.3, Math.abs(x - width / 2))
  const aboveText = 1 - smoothstep(50, 150, y)
  const clear = Math.max(besideColumn, aboveText)
  return sides * bottom * (0.12 + 0.88 * clear)
}

/** Brightness (0-1) of the wave field at a point. */
function wave(x: number, y: number, phase: number): number {
  const sum = Math.sin(x * 0.011 + y * 0.006 - phase)
    + Math.sin(x * -0.006 + y * 0.014 - phase * 0.7 + 1.3)
    + Math.sin((x + y) * 0.004 + Math.sin(y * 0.009 + phase * 0.4) * 1.6 + phase * 0.5)
  return ((sum + 3) / 6) ** 2.2
}

onMounted(() => {
  const host = root.value
  const el = canvas.value
  const ctx = el?.getContext('2d')
  if (!host || !el || !ctx) return

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let dots: Dot[] = []
  let width = 0
  let height = 0
  let color = ''
  let phase = 4
  let speed = 1
  let visible = true
  let frame = 0
  let last = 0

  function draw() {
    if (!ctx) return
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = color
    const batches = Array.from({ length: ALPHA_STEPS + 1 }, () => new Path2D())
    for (const { x, y, weight } of dots) {
      const level = wave(x, y, phase)
      const step = Math.round(weight * (0.12 + 0.88 * level) * ALPHA_STEPS)
      if (step === 0) continue
      const radius = 0.6 + level * 2
      const batch = batches[step]
      batch?.moveTo(x + radius, y)
      batch?.arc(x, y, radius, 0, Math.PI * 2)
    }
    batches.forEach((batch, step) => {
      ctx.globalAlpha = step / ALPHA_STEPS
      ctx.fill(batch)
    })
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    const elapsed = now - last
    // Small tolerance, or a 60 Hz display would drop to 20 fps
    if (elapsed < FRAME_MS - 4) return
    last = now
    const seconds = Math.min(elapsed, 100) / 1000
    // Ease the speed, never the phase: the waves accelerate without a jump
    const target = props.active ? ACTIVE_SPEED : 1
    speed += (target - speed) * (1 - Math.exp(-seconds / (props.active ? 0.35 : 1.6)))
    phase += seconds * speed * (Math.PI * 2 / WAVE_PERIOD_S)
    draw()
  }

  function updateRunning() {
    const run = visible && !document.hidden && !reducedMotion.matches
    paused.value = !run
    cancelAnimationFrame(frame)
    if (run) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    } else {
      draw()
    }
  }

  function readColor() {
    if (el) color = getComputedStyle(el).color
  }

  function resize() {
    if (!host || !el || !ctx) return
    width = host.clientWidth
    height = host.clientHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    el.width = Math.round(width * dpr)
    el.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    dots = []
    // Grid is centered, so it stays symmetric at every width
    for (let x = (width / 2) % SPACING; x < width; x += SPACING) {
      for (let y = SPACING / 2; y < height; y += SPACING) {
        const weight = dotWeight(x, y, width, height)
        if (weight > 0.02) dots.push({ x, y, weight })
      }
    }
    draw()
  }

  const resizeObserver = new ResizeObserver(resize)
  const intersectionObserver = new IntersectionObserver((entries) => {
    visible = entries.at(-1)?.isIntersecting ?? true
    updateRunning()
  })
  // The color mode is a class on <html>
  const themeObserver = new MutationObserver(() => {
    readColor()
    draw()
  })

  readColor()
  resize()
  resizeObserver.observe(host)
  intersectionObserver.observe(host)
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  document.addEventListener('visibilitychange', updateRunning)
  reducedMotion.addEventListener('change', updateRunning)
  updateRunning()
  ready.value = true

  cleanup = () => {
    cancelAnimationFrame(frame)
    resizeObserver.disconnect()
    intersectionObserver.disconnect()
    themeObserver.disconnect()
    document.removeEventListener('visibilitychange', updateRunning)
    reducedMotion.removeEventListener('change', updateRunning)
  }
})

onBeforeUnmount(() => cleanup?.())
</script>

<template>
  <div
    ref="root"
    aria-hidden="true"
    class="backdrop pointer-events-none absolute inset-x-0 bottom-0 -top-(--ui-header-height) -z-10 overflow-hidden"
    :class="{ 'is-paused': paused }"
  >
    <div class="glow glow-main" />
    <div class="glow glow-side" />
    <canvas
      ref="canvas"
      class="absolute inset-0 size-full text-primary transition-opacity duration-1000"
      :class="ready ? 'opacity-(--backdrop-dots)' : 'opacity-0'"
    />
  </div>
</template>

<style scoped>
/* The whole layer runs out into the page color, so the results sit on a calm plane */
.backdrop {
  mask-image: linear-gradient(to bottom, black 55%, transparent);
}
.glow {
  position: absolute;
  opacity: var(--backdrop-glow);
  background: radial-gradient(closest-side, var(--ui-primary), transparent);
  animation: drift 18s ease-in-out infinite alternate;
}
.glow-main {
  top: -45%;
  left: 5%;
  width: 90%;
  height: 100%;
}
.glow-side {
  top: 0;
  right: -25%;
  width: 65%;
  height: 90%;
  animation-duration: 23s;
  animation-direction: alternate-reverse;
}
.is-paused .glow {
  animation-play-state: paused;
}
@keyframes drift {
  from {
    opacity: calc(var(--backdrop-glow) * 0.65);
    transform: translate3d(-4%, -2%, 0) scale(0.95);
  }
  to {
    opacity: var(--backdrop-glow);
    transform: translate3d(4%, 3%, 0) scale(1.08);
  }
}
@media (prefers-reduced-motion: reduce) {
  .glow {
    animation: none;
  }
}
</style>
