// Deterministic pseudo-random generator so 3D spheres are stable across reloads
function mulberry32(seed) {
  let a = seed
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function gaussian(rand, mean, std) {
  const u1 = Math.max(rand(), 1e-6)
  const u2 = rand()
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
  return mean + z * std
}

function clamp(v, min = 0, max = 1) {
  return Math.min(max, Math.max(min, v))
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

function lerp(a, b, t) {
  return a + (b - a) * t
}

const VIEW_W = 1200
const VIEW_H = 680
const CX = VIEW_W / 2
const CY = VIEW_H / 2
const FOCAL = 700

function project3D(x, y, z, yaw, pitch, camZ = 0, offsetY = 0) {
  // Rotate around Y (yaw)
  const cosY = Math.cos(yaw)
  const sinY = Math.sin(yaw)
  const x1 = x * cosY - z * sinY
  const z1 = x * sinY + z * cosY

  // Rotate around X (pitch)
  const cosX = Math.cos(pitch)
  const sinX = Math.sin(pitch)
  const y2 = y * cosX - z1 * sinX
  const z2 = y * sinX + z1 * cosX

  const depth = FOCAL + z2 - camZ
  if (depth < 40) {
    return null
  }
  const scale = FOCAL / depth
  return {
    sx: CX + x1 * scale,
    sy: CY + offsetY + y2 * scale,
    scale,
    depth,
  }
}

function buildDataset() {
  const rand = mulberry32(42)
  const dots = []
  const countPerClass = 50

  // Exactly 1 human overlap >= 50 and 2 AI overlaps < 50 so threshold 0.50 = 97.0% accuracy
  const humanOverlapScores = [52.4]
  const aiOverlapScores = [46.8, 48.5]

  for (let i = 0; i < countPerClass; i++) {
    let score
    if (i < humanOverlapScores.length) {
      score = humanOverlapScores[i]
    } else {
      score = clamp(gaussian(rand, 32, 8.2), 10, 49.0)
    }
    const worldX = ((score - 50) / 50) * 340
    const cy = clamp(gaussian(rand, -10, 62), -145, 95)
    const by = clamp(gaussian(rand, 48, 36), -45, 112)
    const cz = clamp(gaussian(rand, 0, 75), -145, 145)
    dots.push({
      id: `h-${i}`,
      type: 'human',
      score,
      // Scattered across the full 3D room
      rx: (rand() - 0.5) * 980,
      ry: (rand() - 0.5) * 470,
      rz: (rand() - 0.5) * 440,
      // Clustered & boundary 3D positions
      cx: worldX,
      cy,
      by,
      cz,
      phase: rand() * Math.PI * 2,
      baseR: 7.5 + rand() * 3.5,
    })
  }

  for (let i = 0; i < countPerClass; i++) {
    let score
    if (i < aiOverlapScores.length) {
      score = aiOverlapScores[i]
    } else {
      score = clamp(gaussian(rand, 68, 8.2), 51.0, 92)
    }
    const worldX = ((score - 50) / 50) * 340
    const cy = clamp(gaussian(rand, -10, 62), -145, 95)
    const by = clamp(gaussian(rand, 48, 36), -45, 112)
    const cz = clamp(gaussian(rand, 0, 75), -145, 145)
    dots.push({
      id: `a-${i}`,
      type: 'ai',
      score,
      rx: (rand() - 0.5) * 980,
      ry: (rand() - 0.5) * 470,
      rz: (rand() - 0.5) * 440,
      cx: worldX,
      cy,
      by,
      cz,
      phase: rand() * Math.PI * 2,
      baseR: 7.5 + rand() * 3.5,
    })
  }

  return dots
}

export default {
  name: 'HowItWorks',
  data() {
    const dataset = buildDataset()
    return {
      dataset,
      threshold: 50,
      dragging: false,
      progress: 0,
      time: 0,
      mouseX: 0,
      mouseY: 0,
      smoothMouseX: 0,
      smoothMouseY: 0,
      animRafId: null,
      scrollRafId: null,
      navSteps: [
        { id: 0, label: 'Data' },
        { id: 1, label: 'One Sample' },
        { id: 2, label: 'Features' },
        { id: 3, label: 'Boundary' },
      ],
      sampleTokens: [
        'It', "'s", 'oke', 'to', 'be', 'sad', 'sometimes', ',', 'feel', 'this', 'way', '.',
      ],
      snippets: [
        { id: 1, type: 'human', left: '15%', top: '36%', text: 'As we know, shopping is activity that we buy something and...' },
        { id: 2, type: 'human', left: '34%', top: '12%', text: 'Many people think about cybersecurity and Data privacy are the...' },
        { id: 3, type: 'ai', left: '53%', top: '24%', text: 'Reliability is not simply the ability to produce an answer; it is the capacity...' },
        { id: 4, type: 'human', left: '32%', top: '52%', text: 'Open-Source Software is a software that accessable for public...' },
        { id: 5, type: 'ai', left: '54%', top: '56%', text: 'Media shapes how people think, talk, and act. Today, two...' },
        { id: 6, type: 'ai', left: '22%', top: '74%', text: 'The evolution of customer support has introduced a fundamental shift, pitting...' },
      ],
    }
  },
  mounted() {
    this.updateScrollProgress()
    window.addEventListener('scroll', this.onScroll, { passive: true })
    window.addEventListener('resize', this.onScroll, { passive: true })
    window.addEventListener('pointermove', this.onWindowPointerMove, { passive: true })
    this.startLoop()
  },
  beforeUnmount() {
    window.removeEventListener('scroll', this.onScroll)
    window.removeEventListener('resize', this.onScroll)
    window.removeEventListener('pointermove', this.onWindowPointerMove)
    if (this.animRafId) cancelAnimationFrame(this.animRafId)
    if (this.scrollRafId) cancelAnimationFrame(this.scrollRafId)
  },
  computed: {
    activeStepIndex() {
      if (this.progress < 0.85) return 0
      if (this.progress < 1.95) return 1
      if (this.progress < 2.95) return 2
      return 3
    },

    // Step 1 snippet bubbles fade out as 3D camera flies in
    snippetOpacity() {
      return 1 - smoothstep(0.55, 0.90, this.progress)
    },

    // 3D Camera fly-through into Step 2, pull back out for Step 3
    dotZoomFactor() {
      const zoomIn = smoothstep(0.68, 1.12, this.progress)
      const zoomOut = smoothstep(1.78, 2.12, this.progress)
      return zoomIn * (1 - zoomOut)
    },

    // Camera yaw / pitch / Z depth
    cameraYaw() {
      const idle = Math.sin(this.time * 0.45) * 0.055
      const stepTilt = this.boundaryReveal * -0.06
      return idle + this.smoothMouseX * 0.16 + stepTilt
    },
    cameraPitch() {
      const basePitch = lerp(0.06, 0.22, this.curveReveal)
      return basePitch - this.smoothMouseY * 0.10
    },
    cameraZ() {
      return this.dotZoomFactor * 360
    },
    // Gently lift the 3D scene upward in Step 4 so the floating HUD below never overlaps it
    sceneOffsetY() {
      return -this.panelReveal * 85
    },
    // Subtle 3D tilt for the floating Step 4 HUD so it moves in sync with the 3D space
    panelHudStyle() {
      const ty = (1 - this.panelReveal) * 28
      const rotY = (this.smoothMouseX * 6).toFixed(2)
      const rotX = (-this.smoothMouseY * 4).toFixed(2)
      return {
        opacity: this.panelReveal.toFixed(3),
        transform: `translate(-50%, ${ty.toFixed(1)}px) perspective(900px) rotateY(${rotY}deg) rotateX(${rotX}deg)`,
        pointerEvents: this.panelReveal > 0.5 ? 'auto' : 'none',
      }
    },

    // Step 2: Sample Inspector card visibility + staggered sub-reveals
    sampleCardOpacity() {
      const enter = smoothstep(0.88, 1.12, this.progress)
      const exit = smoothstep(1.75, 1.98, this.progress)
      return enter * (1 - exit)
    },
    sampleCardScale() {
      const enter = smoothstep(0.88, 1.15, this.progress)
      const exit = smoothstep(1.75, 2.0, this.progress)
      return 0.90 + enter * 0.10 - exit * 0.10
    },
    sampleSignalsReveal() {
      return smoothstep(1.12, 1.32, this.progress)
    },
    sampleTokensProgress() {
      return smoothstep(1.24, 1.56, this.progress)
    },
    sampleVectorReveal() {
      return smoothstep(1.50, 1.72, this.progress)
    },

    // Step 3: Dots morph from scattered 3D room -> 3D clusters -> settled over floor
    clusterMorph() {
      return smoothstep(2.02, 2.58, this.progress)
    },
    boundarySettle() {
      return smoothstep(2.92, 3.28, this.progress)
    },

    // Step 3 -> 4: 3D Bell curves & perspective grid rise
    curveReveal() {
      return smoothstep(2.42, 2.90, this.progress)
    },
    clusterLabelOpacity() {
      const enter = smoothstep(2.35, 2.65, this.progress)
      const fadeForBoundary = smoothstep(3.0, 3.25, this.progress)
      return enter * (1 - fadeForBoundary * 0.85)
    },

    // Step 4: 3D Decision Plane drops down & interactive panel slides up
    boundaryReveal() {
      return smoothstep(2.98, 3.36, this.progress)
    },
    panelReveal() {
      return smoothstep(3.12, 3.48, this.progress)
    },
    isBoundaryInteractive() {
      return this.boundaryReveal > 0.5
    },

    // 3D Perspective Floor Grid (for Steps 3 & 4)
    floorGridLines() {
      if (this.curveReveal < 0.01) return []
      const lines = []
      const y = 122
      const yaw = this.cameraYaw
      const pitch = this.cameraPitch
      const camZ = this.cameraZ
      const offY = this.sceneOffsetY

      // Z-depth horizontal lines
      for (const z of [-150, -75, 0, 75, 150]) {
        const p1 = project3D(-400, y, z, yaw, pitch, camZ, offY)
        const p2 = project3D(400, y, z, yaw, pitch, camZ, offY)
        if (p1 && p2) {
          lines.push({ id: `fz-${z}`, x1: p1.sx, y1: p1.sy, x2: p2.sx, y2: p2.sy })
        }
      }
      // X vertical depth lines
      for (const x of [-340, -170, 0, 170, 340]) {
        const p1 = project3D(x, y, -150, yaw, pitch, camZ, offY)
        const p2 = project3D(x, y, 150, yaw, pitch, camZ, offY)
        if (p1 && p2) {
          lines.push({ id: `fx-${x}`, x1: p1.sx, y1: p1.sy, x2: p2.sx, y2: p2.sy })
        }
      }
      return lines
    },

    // 3D Multi-Slice Bell Curves (Human & AI across 3 Z-planes)
    bellCurveSlices() {
      if (this.curveReveal < 0.01) return []
      const yaw = this.cameraYaw
      const pitch = this.cameraPitch
      const camZ = this.cameraZ
      const offY = this.sceneOffsetY
      const baseY = 122
      const hScale = this.curveReveal
      const slices = [
        { z: 110, amp: 145, strokeWidth: 1.6, dash: '5 4', fillOpacity: 0.16, strokeOpacity: 0.55 },
        { z: 0, amp: 185, strokeWidth: 2.8, dash: '', fillOpacity: 0.34, strokeOpacity: 1 },
        { z: -110, amp: 145, strokeWidth: 2.0, dash: '6 4', fillOpacity: 0.18, strokeOpacity: 0.72 },
      ]

      const buildSlicePath = (meanScore, stdScore, z, amp, closePath) => {
        const pts = []
        for (let s = 4; s <= 96; s += 2) {
          const wx = ((s - 50) / 50) * 340
          const exp = -0.5 * Math.pow((s - meanScore) / stdScore, 2)
          const wy = baseY - amp * hScale * Math.exp(exp)
          const p = project3D(wx, wy, z, yaw, pitch, camZ, offY)
          if (p) pts.push(`${p.sx.toFixed(1)},${p.sy.toFixed(1)}`)
        }
        if (pts.length < 2) return ''
        if (!closePath) return `M ${pts.join(' L ')}`
        const pStart = project3D(((4 - 50) / 50) * 340, baseY, z, yaw, pitch, camZ, offY)
        const pEnd = project3D(((96 - 50) / 50) * 340, baseY, z, yaw, pitch, camZ, offY)
        if (!pStart || !pEnd) return ''
        return `M ${pStart.sx.toFixed(1)},${pStart.sy.toFixed(1)} L ${pts.join(' L ')} L ${pEnd.sx.toFixed(1)},${pEnd.sy.toFixed(1)} Z`
      }

      const result = []
      slices.forEach((sl, idx) => {
        result.push({
          id: `h-slice-${idx}`,
          fillPath: buildSlicePath(34, 12, sl.z, sl.amp, true),
          strokePath: buildSlicePath(34, 12, sl.z, sl.amp, false),
          fill: `rgba(186, 252, 162, ${sl.fillOpacity})`,
          strokeWidth: sl.strokeWidth,
          dash: sl.dash,
          strokeOpacity: sl.strokeOpacity,
        })
        result.push({
          id: `a-slice-${idx}`,
          fillPath: buildSlicePath(68, 11, sl.z, sl.amp, true),
          strokePath: buildSlicePath(68, 11, sl.z, sl.amp, false),
          fill: `rgba(105, 210, 231, ${sl.fillOpacity})`,
          strokeWidth: sl.strokeWidth,
          dash: sl.dash,
          strokeOpacity: sl.strokeOpacity,
        })
      })
      return result
    },

    // Projected 3D Cluster Labels
    clusterLabels() {
      const yaw = this.cameraYaw
      const pitch = this.cameraPitch
      const camZ = this.cameraZ
      const offY = this.sceneOffsetY
      const h = project3D(-135, -145, 0, yaw, pitch, camZ, offY)
      const a = project3D(135, -145, 0, yaw, pitch, camZ, offY)
      return {
        humanX: h ? h.sx : 420,
        humanY: h ? h.sy : 140,
        aiX: a ? a.sx : 780,
        aiY: a ? a.sy : 140,
      }
    },

    // 3D Decision Boundary Plane (Step 4)
    boundaryPlane() {
      if (this.boundaryReveal < 0.01) return null
      const wx = ((this.threshold - 50) / 50) * 340
      const topY = -175
      const bottomY = lerp(topY, 125, this.boundaryReveal)
      const yaw = this.cameraYaw
      const pitch = this.cameraPitch
      const camZ = this.cameraZ
      const offY = this.sceneOffsetY

      const pTopFront = project3D(wx, topY, -155, yaw, pitch, camZ, offY)
      const pTopBack = project3D(wx, topY, 155, yaw, pitch, camZ, offY)
      const pBotBack = project3D(wx, bottomY, 155, yaw, pitch, camZ, offY)
      const pBotFront = project3D(wx, bottomY, -155, yaw, pitch, camZ, offY)
      const pHandle = project3D(wx, topY - 12, 0, yaw, pitch, camZ, offY)
      const pCenterBot = project3D(wx, bottomY, 0, yaw, pitch, camZ, offY)

      if (!pTopFront || !pTopBack || !pBotBack || !pBotFront || !pHandle || !pCenterBot) return null

      return {
        polygon: `${pTopFront.sx.toFixed(1)},${pTopFront.sy.toFixed(1)} ${pTopBack.sx.toFixed(1)},${pTopBack.sy.toFixed(1)} ${pBotBack.sx.toFixed(1)},${pBotBack.sy.toFixed(1)} ${pBotFront.sx.toFixed(1)},${pBotFront.sy.toFixed(1)}`,
        handleX: pHandle.sx,
        handleY: pHandle.sy,
        lineBotX: pCenterBot.sx,
        lineBotY: pCenterBot.sy,
      }
    },

    // 110 3D Projected & Z-Sorted Spheres
    projectedSpheres() {
      const m = this.clusterMorph
      const s = this.boundarySettle
      const showErrors = this.boundaryReveal > 0.45
      const yaw = this.cameraYaw
      const pitch = this.cameraPitch
      const camZ = this.cameraZ
      const offY = this.sceneOffsetY
      const t = this.time
      const dimFactor = 1 - this.dotZoomFactor * 0.62

      const items = []
      for (const dot of this.dataset) {
        const floatY = Math.sin(t * 1.3 + dot.phase) * 5 * (1 - s * 0.65)
        const floatZ = Math.cos(t * 1.1 + dot.phase) * 6 * (1 - s * 0.65)

        const wx = lerp(dot.rx, dot.cx, m)
        const wy = lerp(lerp(dot.ry, dot.cy, m), dot.by, s) + floatY
        const wz = lerp(dot.rz, dot.cz, m) + floatZ

        const p = project3D(wx, wy, wz, yaw, pitch, camZ, offY)
        if (!p) continue

        // Skip spheres flying completely off-canvas during zoom
        if (p.sx < -40 || p.sx > VIEW_W + 40 || p.sy < -40 || p.sy > VIEW_H + 40) continue

        const isError =
          showErrors &&
          ((dot.type === 'human' && dot.score >= this.threshold) ||
            (dot.type === 'ai' && dot.score < this.threshold))

        const r = clamp((isError ? dot.baseR + 2 : dot.baseR) * p.scale, 3, 28)
        const depthAlpha = clamp(1.18 - (p.depth / 1200) * 0.45, 0.45, 1) * dimFactor

        items.push({
          id: dot.id,
          sx: p.sx,
          sy: p.sy,
          r,
          depth: p.depth,
          fill: isError ? '#EF4444' : (dot.type === 'human' ? '#BAFCA2' : '#69D2E7'),
          opacity: depthAlpha.toFixed(3),
          strokeWidth: Math.max(1.2, Math.min(2.6, 1.9 * p.scale)).toFixed(2),
          hiX: p.sx - r * 0.30,
          hiY: p.sy - r * 0.32,
          hiR: Math.max(1.1, r * 0.28),
          isError,
        })
      }

      // Painter's algorithm: farthest first, closest on top
      items.sort((a, b) => b.depth - a.depth)
      return items
    },

    metrics() {
      const humans = this.dataset.filter((d) => d.type === 'human')
      const ais = this.dataset.filter((d) => d.type === 'ai')
      const fpCount = humans.filter((d) => d.score >= this.threshold).length
      const fnCount = ais.filter((d) => d.score < this.threshold).length
      const total = this.dataset.length
      const correct = total - fpCount - fnCount

      return {
        accuracy: ((correct / total) * 100).toFixed(1),
        fpr: Math.round((fpCount / humans.length) * 100),
        fnr: Math.round((fnCount / ais.length) * 100),
        fpCount,
        fnCount,
      }
    },
  },
  methods: {
    startLoop() {
      let last = performance.now()
      const tick = (now) => {
        const dt = Math.min(0.05, (now - last) / 1000)
        last = now
        this.time += dt
        this.smoothMouseX += (this.mouseX - this.smoothMouseX) * 0.08
        this.smoothMouseY += (this.mouseY - this.smoothMouseY) * 0.08
        this.animRafId = requestAnimationFrame(tick)
      }
      this.animRafId = requestAnimationFrame(tick)
    },
    onWindowPointerMove(e) {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1
      this.mouseX = clamp(nx, -1, 1)
      this.mouseY = clamp(ny, -1, 1)
    },
    onScroll() {
      if (this.scrollRafId) return
      this.scrollRafId = requestAnimationFrame(() => {
        this.scrollRafId = null
        this.updateScrollProgress()
      })
    },
    updateScrollProgress() {
      const track = this.$refs.scrollyTrack
      if (!track) return
      const rect = track.getBoundingClientRect()
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight)
      const scrolled = clamp(-rect.top, 0, scrollable)
      this.progress = (scrolled / scrollable) * 4.0
    },
    scrollToStep(stepIdx) {
      const targetRef = this.$refs[`chapter${stepIdx}`]
      const el = Array.isArray(targetRef) ? targetRef[0] : targetRef
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    },
    scrollToStep1() {
      this.scrollToStep(0)
    },
    tokenVisibleStyle(idx) {
      const total = this.sampleTokens.length
      const start = (idx / total) * 0.7
      const local = clamp((this.sampleTokensProgress - start) / 0.3, 0, 1)
      return {
        opacity: local.toFixed(3),
        transform: `translateY(${((1 - local) * 10).toFixed(1)}px) scale(${(0.85 + local * 0.15).toFixed(3)})`,
      }
    },
    updateThresholdFromEvent(e) {
      if (!this.isBoundaryInteractive) return
      const svg = this.$refs.stageSvg
      if (!svg) return
      const rect = svg.getBoundingClientRect()
      const svgX = ((e.clientX - rect.left) / rect.width) * VIEW_W
      // Map SVG X around center (CX ± 340) to score 0..100
      const worldX = svgX - CX
      const score = 50 + (worldX / 340) * 50
      this.threshold = Math.min(85, Math.max(15, Math.round(score * 2) / 2))
    },
    startDrag(e) {
      if (!this.isBoundaryInteractive) return
      this.dragging = true
      this.updateThresholdFromEvent(e)
    },
    onDrag(e) {
      if (!this.dragging) return
      this.updateThresholdFromEvent(e)
    },
    stopDrag() {
      this.dragging = false
    },
  },
}
