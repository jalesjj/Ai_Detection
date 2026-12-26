// Deterministic pseudo-random generator so dots are stable across reloads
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

function buildDataset() {
  const rand = mulberry32(42)
  const dots = []
  const countPerClass = 50

  for (let i = 0; i < countPerClass; i++) {
    // Score in 0..100: Human centered around 34, std 9.1
    const score = Math.min(82, Math.max(8, gaussian(rand, 34, 9.1)))
    const cy = Math.min(340, Math.max(60, gaussian(rand, 195, 58)))
    const by = Math.min(238, Math.max(90, gaussian(rand, 185, 36)))
    dots.push({
      id: `h-${i}`,
      type: 'human',
      score,
      rx: 40 + rand() * 520,
      ry: 35 + rand() * 350,
      cx: 30 + (score / 100) * 540,
      cy,
      by,
    })
  }

  for (let i = 0; i < countPerClass; i++) {
    // Score in 0..100: AI centered around 66, std 9.0
    const score = Math.min(94, Math.max(20, gaussian(rand, 66, 9.0)))
    const cy = Math.min(340, Math.max(60, gaussian(rand, 195, 58)))
    const by = Math.min(238, Math.max(90, gaussian(rand, 185, 36)))
    dots.push({
      id: `a-${i}`,
      type: 'ai',
      score,
      rx: 40 + rand() * 520,
      ry: 35 + rand() * 350,
      cx: 30 + (score / 100) * 540,
      cy,
      by,
    })
  }

  return dots
}

function buildBellCurvePath(meanScore, stdScore, amplitude = 175) {
  const points = []
  for (let s = 2; s <= 98; s += 1.5) {
    const x = 30 + (s / 100) * 540
    const exponent = -0.5 * Math.pow((s - meanScore) / stdScore, 2)
    const y = 245 - amplitude * Math.exp(exponent)
    points.push(`${x.toFixed(1)},${y.toFixed(1)}`)
  }
  return `M 40.8,245 L ${points.join(' L ')} L 559.2,245 Z`
}

export default {
  name: 'HowItWorks',
  data() {
    const dataset = buildDataset()
    return {
      dataset,
      threshold: 50,
      dragging: false,
      sampleTokens: [
        'To', 'be', 'honest', ',', 'I', 'wasn', "'t", 'sure', 'what', 'to', 'write', 'about', 'at', 'first', '.',
      ],
      snippets: [
        { id: 1, type: 'human', left: '6%', top: '34%', text: 'I remember the first time I rode a bike without training wheels...' },
        { id: 2, type: 'human', left: '34%', top: '8%', text: 'My dad fixes everything with duct tape and optimism...' },
        { id: 3, type: 'ai', left: '54%', top: '24%', text: 'The philosophical implications of artificial intelligence raise...' },
        { id: 4, type: 'human', left: '31%', top: '45%', text: 'I once found a $20 bill and spent a week deciding what to do...' },
        { id: 5, type: 'ai', left: '58%', top: '52%', text: 'In conclusion, the evidence clearly demonstrates that renewable...' },
        { id: 6, type: 'ai', left: '20%', top: '70%', text: 'The economic implications of automation require careful policy...' },
      ],
      humanCurvePath: buildBellCurvePath(34, 12, 170),
      aiCurvePath: buildBellCurvePath(66, 12, 170),
    }
  },
  computed: {
    rawDots() {
      return this.dataset
    },
    sampleDots() {
      return this.dataset
    },
    thresholdX() {
      return 30 + (this.threshold / 100) * 540
    },
    boundaryDots() {
      return this.dataset.map((dot) => {
        const isError =
          (dot.type === 'human' && dot.score >= this.threshold) ||
          (dot.type === 'ai' && dot.score < this.threshold)
        return {
          ...dot,
          x: 30 + (dot.score / 100) * 540,
          isError,
        }
      })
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
    scrollToStep1() {
      if (this.$refs.step1) {
        this.$refs.step1.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    },
    updateThresholdFromEvent(e) {
      const svg = this.$refs.boundarySvg
      if (!svg) return
      const rect = svg.getBoundingClientRect()
      const relX = ((e.clientX - rect.left) / rect.width) * 600
      const score = ((relX - 30) / 540) * 100
      this.threshold = Math.min(85, Math.max(15, Math.round(score * 2) / 2))
    },
    startDrag(e) {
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
