import { authState } from './auth'

const FITUR_V1 = [
  { key: 'lexical_richness',     label: 'Vocabulary Variety' },
  { key: 'hapax_legomenon_rate', label: 'Unique Words' },
  { key: 'avg_sentence_length',  label: 'Sentence Length' },
  { key: 'flesch_reading_ease',  label: 'Readability' },
  { key: 'gunning_fog',          label: 'Complexity Level' },
  { key: 'difficult_ratio',      label: 'Difficult Words' },
  { key: 'avg_word_len',         label: 'Word Length' },
  { key: 'noun_ratio',           label: 'Nouns' },
  { key: 'verb_ratio',           label: 'Verbs' },
  { key: 'adj_modifier',         label: 'Adjectives' },
  { key: 'content_func_ratio',   label: 'Information Density' },
  { key: 'voiced_ratio',         label: 'Sound Pattern' },
]

const FITUR_V2 = [
  { key: 'lexical_richness',         label: 'Vocabulary Variety' },
  { key: 'hapax_legomenon_rate',     label: 'Unique Words' },
  { key: 'avg_sentence_length',      label: 'Sentence Length' },
  { key: 'sent_len_std',             label: 'Sentence Variation' },
  { key: 'flesch_reading_ease',      label: 'Readability' },
  { key: 'gunning_fog',              label: 'Complexity Level' },
  { key: 'difficult_ratio',          label: 'Difficult Words' },
  { key: 'avg_word_len',             label: 'Word Length' },
  { key: 'noun_ratio',               label: 'Nouns' },
  { key: 'verb_ratio',               label: 'Verbs' },
  { key: 'adj_modifier_per100',      label: 'Adjectives' },
  { key: 'content_func_ratio',       label: 'Information Density' },
  { key: 'contraction_ratio_per100', label: 'Contractions' },
  { key: 'bigram_rep_rate',          label: 'Phrase Repetition' },
  { key: 'typo_rate',                label: 'Typo / Rare Terms' },
  { key: 'voiced_ratio',             label: 'Sound Pattern' },
]

const FITUR_V3 = [
  { key: 'perplexity',           label: 'Text Predictability' },
  { key: 'burstiness_ppl',       label: 'Predictability Rhythm' },
  { key: 'p90_surprisal',        label: 'Peak Surprisal' },
  { key: 'burstiness_kalimat',   label: 'Sentence Burstiness' },
  { key: 'ttr',                  label: 'Vocabulary Variety' },
  { key: 'hapax_rate',           label: 'Unique Words' },
  { key: 'rata_panjang_kalimat', label: 'Sentence Length' },
  { key: 'rata_panjang_kata',    label: 'Word Length' },
  { key: 'rasio_kata_transisi',  label: 'Transition Words' },
  { key: 'rasio_pronoun_1',      label: 'Personal Pronouns' },
  { key: 'rasio_kontraksi',      label: 'Contractions' },
  { key: 'rasio_koma',           label: 'Comma Frequency' },
]

function formatAssessment(key, val) {
  if (val === undefined || val === null) return '-'
  const n = parseFloat(val)
  if (Number.isNaN(n)) return '-'
  switch (key) {
    case 'lexical_richness':
    case 'ttr':
      return n >= 0.55 ? 'Very Diverse' : n >= 0.4 ? 'Moderately Diverse' : 'Repetitive'
    case 'hapax_legomenon_rate':
    case 'hapax_rate':
      return n >= 0.6 ? 'Many Unique Words' : n >= 0.4 ? 'Moderately Unique' : 'Often Repeated'
    case 'avg_sentence_length':
    case 'rata_panjang_kalimat':
      return n >= 20 ? 'Long Sentences' : n >= 12 ? 'Medium Sentences' : 'Short Sentences'
    case 'flesch_reading_ease':
      return n >= 60 ? 'Easy to Read' : n >= 40 ? 'Moderately Complex' : 'Hard to Read'
    case 'gunning_fog':
      return n >= 14 ? 'Very Academic' : n >= 10 ? 'Intermediate' : 'Light Language'
    case 'difficult_ratio':
      return n >= 0.2 ? 'Many Complex Words' : n >= 0.1 ? 'Moderately Simple' : 'Everyday Words'
    case 'avg_word_len':
    case 'rata_panjang_kata':
      return n >= 5.5 ? 'Long Words' : n >= 4.5 ? 'Medium Words' : 'Short Words'
    case 'noun_ratio':
      return n >= 0.3 ? 'Noun-Heavy' : 'Balanced'
    case 'verb_ratio':
      return n >= 0.2 ? 'Action-Oriented' : 'Descriptive'
    case 'adj_modifier':
      return n >= 15 ? 'Very Descriptive' : n >= 5 ? 'Moderately Descriptive' : 'Minimal Adjectives'
    case 'adj_modifier_per100':
      return n >= 8 ? 'Very Descriptive' : n >= 4 ? 'Moderately Descriptive' : 'Minimal Adjectives'
    case 'content_func_ratio':
      return n >= 1.2 ? 'Information-Dense' : 'Connector-Heavy'
    case 'voiced_ratio':
      return n >= 0.6 ? 'Voiced-Dominant' : 'Balanced Sound'
    case 'sent_len_std':
      return n >= 8 ? 'High Variation' : n >= 4 ? 'Moderate Variation' : 'Uniform Length'
    case 'contraction_ratio_per100':
      return n >= 1.5 ? 'Casual / Personal' : n >= 0.3 ? 'Some Contractions' : 'Formal / None'
    case 'bigram_rep_rate':
      return n >= 0.15 ? 'High Repetition' : n >= 0.06 ? 'Moderate Repetition' : 'Low Repetition'
    case 'typo_rate':
      return n >= 0.05 ? 'Notable Imperfections' : n >= 0.01 ? 'Slight Imperfections' : 'Very Clean'
    case 'perplexity':
      return n >= 50 ? 'Unpredictable (Human)' : n >= 20 ? 'Moderate' : 'Very Smooth (AI-like)'
    case 'burstiness_ppl':
      return n >= 0.6 ? 'Dynamic Rhythm' : n >= 0.3 ? 'Moderate Rhythm' : 'Flat Rhythm'
    case 'p90_surprisal':
      return n >= 6.5 ? 'High Surprisal' : n >= 4.5 ? 'Moderate Surprisal' : 'Low Surprisal'
    case 'burstiness_kalimat':
      return n >= 0.5 ? 'Varied Rhythm' : n >= 0.3 ? 'Moderate Rhythm' : 'Uniform Rhythm'
    case 'rasio_kata_transisi':
      return n >= 0.015 ? 'Frequent Connectors' : n >= 0.005 ? 'Some Connectors' : 'Minimal Connectors'
    case 'rasio_pronoun_1':
      return n >= 0.03 ? 'Personal Tone' : n >= 0.01 ? 'Slightly Personal' : 'Impersonal Tone'
    case 'rasio_kontraksi':
      return n >= 0.015 ? 'Casual / Personal' : n >= 0.003 ? 'Some Contractions' : 'Formal / None'
    case 'rasio_koma':
      return n >= 0.08 ? 'Comma-Heavy' : n >= 0.04 ? 'Balanced Commas' : 'Minimal Commas'
    default:
      return '-'
  }
}

export function formatWritingStyleRows(fitur, modelVersion = '') {
  if (!fitur || typeof fitur !== 'object') return []
  const ver = (modelVersion || '').toLowerCase()
  let list = FITUR_V1
  if (ver === 'v3' || 'ttr' in fitur || 'rata_panjang_kalimat' in fitur) {
    list = FITUR_V3
  } else if (ver === 'v2' || 'windowed_ttr' in fitur || 'adj_modifier_per100' in fitur) {
    list = FITUR_V2
  }
  return list
    .filter((item) => {
      const val = fitur[item.key]
      return val !== undefined && val !== null && !Number.isNaN(parseFloat(val))
    })
    .map((item) => ({
      label: item.label,
      assessment: formatAssessment(item.key, fitur[item.key]),
    }))
}

function formatDateTime(dateInput) {
  const d = dateInput ? new Date(dateInput) : new Date()
  if (Number.isNaN(d.getTime())) return new Date().toLocaleString('id-ID')
  return d.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

function getUserDisplay() {
  if (authState && authState.user && authState.user.username) {
    const role = authState.user.role ? ` (${authState.user.role})` : ''
    return `${authState.user.username}${role}`
  }
  return 'Guest'
}

function makeFileStamp() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/* ============================================================
   CSV EXPORT (No, Tanggal, Nama File, Label Hasil, Ringkasan Teks - FULL TEXT)
   ============================================================ */
function escapeCsvCell(value) {
  const str = String(value ?? '').replace(/\r?\n/g, ' ').trim()
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

export function exportToCsv(entries) {
  if (!entries || !entries.length) return
  const headers = ['No', 'Tanggal', 'Nama File', 'Label Hasil', 'Ringkasan Teks']
  const rows = [headers.map(escapeCsvCell).join(',')]

  entries.forEach((entry, idx) => {
    const fullText = String(entry.text || '').replace(/\s+/g, ' ').trim()
    const row = [
      idx + 1,
      formatDateTime(entry.createdAt),
      entry.fileName ? entry.fileName : 'Text Input',
      `${entry.label} (${entry.confidence}%)`,
      fullText,
    ]
    rows.push(row.map(escapeCsvCell).join(','))
  })

  // UTF-8 BOM so Excel displays characters cleanly
  const csvContent = '\uFEFF' + rows.join('\r\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const prefix = entries.length > 1 ? 'AiDetector_Batch' : 'AiDetector_Report'
  triggerDownload(blob, `${prefix}_${makeFileStamp()}.csv`)
}

/* ============================================================
   PURE-JS CLEAN FORMAL PDF 1.4 REPORT GENERATOR
   - Simple, formal typography (non-neobrutalism)
   - Full file names wrapped cleanly (never truncated with ...)
   - 2-column Writing Style Analysis (Metric | Assessment)
   - Justified (rata kanan-kiri) Analyzed Text using accurate Helvetica widths
   ============================================================ */
function sanitizePdfText(str) {
  return String(str ?? '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x20-\x7E\xA1-\xFF]/g, ' ')
}

function escapePdfLiteral(str) {
  return sanitizePdfText(str)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
}

// Accurate standard Type1 Helvetica character width approximation (in em units)
const HELVETICA_WIDTHS = {
  ' ': 0.278, '!': 0.278, '"': 0.355, '#': 0.556, '$': 0.556, '%': 0.889, '&': 0.667, "'": 0.191,
  '(': 0.333, ')': 0.333, '*': 0.389, '+': 0.584, ',': 0.278, '-': 0.333, '.': 0.278, '/': 0.278,
  '0': 0.556, '1': 0.556, '2': 0.556, '3': 0.556, '4': 0.556, '5': 0.556, '6': 0.556, '7': 0.556,
  '8': 0.556, '9': 0.556, ':': 0.278, ';': 0.278, '<': 0.584, '=': 0.584, '>': 0.584, '?': 0.556,
  '@': 1.015, 'A': 0.667, 'B': 0.667, 'C': 0.722, 'D': 0.722, 'E': 0.667, 'F': 0.611, 'G': 0.778,
  'H': 0.722, 'I': 0.278, 'J': 0.500, 'K': 0.667, 'L': 0.556, 'M': 0.833, 'N': 0.722, 'O': 0.778,
  'P': 0.667, 'Q': 0.778, 'R': 0.722, 'S': 0.667, 'T': 0.611, 'U': 0.722, 'V': 0.667, 'W': 0.944,
  'X': 0.667, 'Y': 0.667, 'Z': 0.611, '[': 0.278, '\\': 0.278, ']': 0.278, '^': 0.469, '_': 0.556,
  '`': 0.333, 'a': 0.556, 'b': 0.556, 'c': 0.500, 'd': 0.556, 'e': 0.556, 'f': 0.278, 'g': 0.556,
  'h': 0.556, 'i': 0.222, 'j': 0.222, 'k': 0.500, 'l': 0.222, 'm': 0.833, 'n': 0.556, 'o': 0.556,
  'p': 0.556, 'q': 0.556, 'r': 0.333, 's': 0.500, 't': 0.278, 'u': 0.556, 'v': 0.500, 'w': 0.722,
  'x': 0.500, 'y': 0.500, 'z': 0.500, '{': 0.334, '|': 0.260, '}': 0.334, '~': 0.584,
}

function measureTextWidth(text, fontSize, bold = false) {
  const s = sanitizePdfText(text)
  let total = 0
  for (let i = 0; i < s.length; i++) {
    total += HELVETICA_WIDTHS[s[i]] || 0.556
  }
  return total * fontSize * (bold ? 1.04 : 1.0)
}

function breakLongWord(word, maxWidth, fontSize, bold) {
  const parts = []
  let chunk = ''
  for (let i = 0; i < word.length; i++) {
    const next = chunk + word[i]
    if (chunk && measureTextWidth(next, fontSize, bold) > maxWidth) {
      parts.push(chunk)
      chunk = word[i]
    } else {
      chunk = next
    }
  }
  if (chunk) parts.push(chunk)
  return parts
}

// Wraps text strictly by PDF point width, preserving paragraph endings for justification
function wrapTextByWidth(text, maxWidth, fontSize = 9.5, bold = false) {
  const clean = sanitizePdfText(text).replace(/\r\n/g, '\n')
  const paragraphs = clean.split('\n')
  const result = []

  for (const para of paragraphs) {
    const trimmed = para.trim()
    if (!trimmed) {
      result.push({ text: '', isLastInPara: true })
      continue
    }
    const rawWords = trimmed.split(/\s+/)
    const words = []
    for (const w of rawWords) {
      if (measureTextWidth(w, fontSize, bold) > maxWidth) {
        words.push(...breakLongWord(w, maxWidth, fontSize, bold))
      } else {
        words.push(w)
      }
    }

    let current = ''
    for (const word of words) {
      if (!current) {
        current = word
      } else {
        const candidate = `${current} ${word}`
        if (measureTextWidth(candidate, fontSize, bold) <= maxWidth) {
          current = candidate
        } else {
          result.push({ text: current, isLastInPara: false })
          current = word
        }
      }
    }
    if (current) {
      result.push({ text: current, isLastInPara: true })
    }
  }
  return result
}

function createPdfBuilder() {
  const PAGE_W = 595
  const PAGE_H = 842
  const MARGIN = 48
  const CONTENT_W = PAGE_W - MARGIN * 2
  const FOOTER_Y = 46

  const pages = []
  let cmds = []
  let cursorY = PAGE_H - MARGIN

  function startNewPage() {
    if (cmds.length) pages.push(cmds)
    cmds = []
    cursorY = PAGE_H - MARGIN
  }

  function ensureSpace(neededHeight) {
    if (cursorY - neededHeight < FOOTER_Y + 18) {
      startNewPage()
    }
  }

  function drawRect(x, yTop, w, h, fillRgb = null, strokeRgb = null, lineWidth = 0.6) {
    const yBottom = yTop - h
    cmds.push('q')
    cmds.push(`${lineWidth} w`)
    if (fillRgb) cmds.push(`${fillRgb[0]} ${fillRgb[1]} ${fillRgb[2]} rg`)
    if (strokeRgb) cmds.push(`${strokeRgb[0]} ${strokeRgb[1]} ${strokeRgb[2]} RG`)
    cmds.push(`${x.toFixed(2)} ${yBottom.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re`)
    if (fillRgb && strokeRgb) cmds.push('B')
    else if (fillRgb) cmds.push('f')
    else if (strokeRgb) cmds.push('S')
    cmds.push('Q')
  }

  function drawLine(x1, y1, x2, y2, strokeRgb = [0.82, 0.85, 0.88], lineWidth = 0.7) {
    cmds.push('q')
    cmds.push(`${lineWidth} w`)
    cmds.push(`${strokeRgb[0]} ${strokeRgb[1]} ${strokeRgb[2]} RG`)
    cmds.push(`${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`)
    cmds.push('Q')
  }

  function drawText(text, x, y, size = 10, bold = false, rgb = [0.12, 0.16, 0.23]) {
    const font = bold ? '/F2' : '/F1'
    cmds.push('BT')
    cmds.push(`${rgb[0]} ${rgb[1]} ${rgb[2]} rg`)
    cmds.push(`${font} ${size} Tf`)
    cmds.push(`${x.toFixed(2)} ${y.toFixed(2)} Td`)
    cmds.push(`(${escapePdfLiteral(text)}) Tj`)
    cmds.push('ET')
  }

  // Draws a single line justified across exact width using PDF Tw word-spacing
  function drawJustifiedLine(text, x, y, maxWidth, size = 9.5, rgb = [0.15, 0.18, 0.24]) {
    const clean = sanitizePdfText(text)
    const spaceCount = (clean.match(/ /g) || []).length
    const naturalWidth = measureTextWidth(clean, size, false)
    let extraPerSpace = 0
    if (spaceCount > 0 && naturalWidth < maxWidth) {
      extraPerSpace = Math.min(8, (maxWidth - naturalWidth) / spaceCount)
    }
    cmds.push('BT')
    cmds.push(`${rgb[0]} ${rgb[1]} ${rgb[2]} rg`)
    cmds.push(`/F1 ${size} Tf`)
    cmds.push(`${extraPerSpace.toFixed(3)} Tw`)
    cmds.push(`${x.toFixed(2)} ${y.toFixed(2)} Td`)
    cmds.push(`(${escapePdfLiteral(clean)}) Tj`)
    cmds.push('0 Tw')
    cmds.push('ET')
  }

  function buildPdfBytes() {
    if (cmds.length) {
      pages.push(cmds)
      cmds = []
    }

    const totalPages = pages.length
    pages.forEach((pageCmds, i) => {
      pageCmds.push(`q 0.6 w 0.82 0.85 0.88 RG ${MARGIN} 42 m ${PAGE_W - MARGIN} 42 l S Q`)
      const note = 'AiDetector Detection Report - Results are statistical probability estimates.'
      const pageNum = `Page ${i + 1} of ${totalPages}`
      pageCmds.push(
        `BT 0.45 0.50 0.56 rg /F1 8 Tf ${MARGIN} 28 Td (${escapePdfLiteral(note)}) Tj ET`
      )
      pageCmds.push(
        `BT 0.30 0.35 0.42 rg /F2 8 Tf ${PAGE_W - MARGIN - 48} 28 Td (${escapePdfLiteral(pageNum)}) Tj ET`
      )
    })

    const objects = []
    const pageObjIds = []
    const baseObjCount = 4
    pages.forEach((_, idx) => {
      pageObjIds.push(baseObjCount + idx * 2 + 2)
    })

    objects.push(`1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`)
    objects.push(
      `2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${totalPages} >>\nendobj\n`
    )
    objects.push(`3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n`)
    objects.push(`4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n`)

    const encoder = new TextEncoder()
    pages.forEach((pageCmds, idx) => {
      const contentObjId = baseObjCount + idx * 2 + 1
      const pageObjId = baseObjCount + idx * 2 + 2
      const streamStr = pageCmds.join('\n')
      const streamBytesLen = encoder.encode(streamStr).length
      objects.push(
        `${contentObjId} 0 obj\n<< /Length ${streamBytesLen} >>\nstream\n${streamStr}\nendstream\nendobj\n`
      )
      objects.push(
        `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`
      )
    })

    const header = '%PDF-1.4\n'
    const chunks = [encoder.encode(header)]
    const offsets = [0]
    let currentOffset = chunks[0].length

    for (const objStr of objects) {
      offsets.push(currentOffset)
      const bytes = encoder.encode(objStr)
      chunks.push(bytes)
      currentOffset += bytes.length
    }

    const xrefStart = currentOffset
    let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
    for (let i = 1; i <= objects.length; i++) {
      xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`
    }
    xref += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`
    chunks.push(encoder.encode(xref))

    const totalLen = chunks.reduce((acc, c) => acc + c.length, 0)
    const out = new Uint8Array(totalLen)
    let pos = 0
    for (const c of chunks) {
      out.set(c, pos)
      pos += c.length
    }
    return out
  }

  return {
    PAGE_W,
    PAGE_H,
    MARGIN,
    CONTENT_W,
    getY: () => cursorY,
    setY: (y) => { cursorY = y },
    moveY: (delta) => { cursorY -= delta },
    startNewPage,
    ensureSpace,
    drawRect,
    drawLine,
    drawText,
    drawJustifiedLine,
    buildPdfBytes,
  }
}

export function exportToPdf(entries) {
  if (!entries || !entries.length) return

  const pdf = createPdfBuilder()
  const { MARGIN, CONTENT_W } = pdf
  const isBatch = entries.length > 1
  const userLabel = getUserDisplay()
  const reportDate = formatDateTime(entries[0].createdAt || new Date())

  // Clean formal colors
  const NAVY = [0.12, 0.16, 0.23]
  const MUTED = [0.39, 0.45, 0.54]
  const BORDER = [0.80, 0.84, 0.88]
  const SOFT_BG = [0.97, 0.98, 0.99]

  // ---- SIMPLE CLEAN REPORT HEADER ----
  pdf.drawText('AiDetector - Detection Report', MARGIN, pdf.getY() - 14, 17, true, NAVY)
  pdf.drawText(`Date & Time: ${reportDate}    |    User: ${userLabel}`, MARGIN, pdf.getY() - 32, 9.2, false, MUTED)
  pdf.drawLine(MARGIN, pdf.getY() - 42, MARGIN + CONTENT_W, pdf.getY() - 42, NAVY, 1.2)
  pdf.moveY(58)

  // ---- BATCH SUMMARY TABLE (Page 1 when batch > 1) ----
  if (isBatch) {
    const humanCount = entries.filter((e) => e.label === 'Human-Written').length
    const aiCount = entries.length - humanCount

    pdf.drawText('Batch Summary', MARGIN, pdf.getY(), 11.5, true, NAVY)
    pdf.moveY(14)

    pdf.drawRect(MARGIN, pdf.getY(), CONTENT_W, 26, SOFT_BG, BORDER, 0.7)
    pdf.drawText(
      `Total Files: ${entries.length}     |     Human-Written: ${humanCount}     |     AI-Generated: ${aiCount}`,
      MARGIN + 12,
      pdf.getY() - 16.5,
      9.2,
      true,
      NAVY
    )
    pdf.moveY(34)

    const colNo = MARGIN
    const colFile = MARGIN + 30
    const colFileW = 285
    const colLabel = MARGIN + 322
    const colConf = MARGIN + 428

    // Table header
    pdf.drawRect(MARGIN, pdf.getY(), CONTENT_W, 21, NAVY, NAVY, 0.7)
    pdf.drawText('No', colNo + 7, pdf.getY() - 14, 8.8, true, [1, 1, 1])
    pdf.drawText('Source / File Name', colFile + 4, pdf.getY() - 14, 8.8, true, [1, 1, 1])
    pdf.drawText('Classification', colLabel + 4, pdf.getY() - 14, 8.8, true, [1, 1, 1])
    pdf.drawText('Confidence', colConf + 4, pdf.getY() - 14, 8.8, true, [1, 1, 1])
    pdf.moveY(21)

    entries.forEach((entry, idx) => {
      const srcName = entry.fileName || 'Text Input'
      // Full file name wrapped across lines (NEVER truncated!)
      const nameLines = wrapTextByWidth(srcName, colFileW, 8.8, false)
      const rowH = Math.max(20, nameLines.length * 11.5 + 9)
      pdf.ensureSpace(rowH + 4)

      const rowBg = idx % 2 === 0 ? [1, 1, 1] : SOFT_BG
      pdf.drawRect(MARGIN, pdf.getY(), CONTENT_W, rowH, rowBg, BORDER, 0.5)
      pdf.drawText(String(idx + 1), colNo + 7, pdf.getY() - 13.5, 8.8, false, NAVY)

      nameLines.forEach((ln, lIdx) => {
        pdf.drawText(ln.text, colFile + 4, pdf.getY() - 13.5 - lIdx * 11.5, 8.8, false, NAVY)
      })

      const labelColor = entry.label === 'AI-Generated' ? [0.72, 0.11, 0.11] : [0.05, 0.44, 0.22]
      pdf.drawText(entry.label || '-', colLabel + 4, pdf.getY() - 13.5, 8.8, true, labelColor)
      pdf.drawText(`${entry.confidence ?? '-'}%`, colConf + 4, pdf.getY() - 13.5, 8.8, true, NAVY)
      pdf.moveY(rowH)
    })

    pdf.moveY(22)
  }

  // ---- DETAILED SECTION FOR EACH ITEM (Repeated N times for N batch items) ----
  entries.forEach((entry, idx) => {
    if (idx > 0) {
      pdf.ensureSpace(150)
      pdf.drawLine(MARGIN, pdf.getY(), MARGIN + CONTENT_W, pdf.getY(), BORDER, 0.8)
      pdf.moveY(18)
    }

    const srcName = entry.fileName || 'Text Input'
    const headerTitle = isBatch ? `Result ${idx + 1} of ${entries.length}` : 'Detection Result'
    pdf.ensureSpace(95)
    pdf.drawText(headerTitle, MARGIN, pdf.getY(), 11.5, true, NAVY)
    pdf.moveY(13)

    // 1) Clean Formal Verdict Box (Full wrapped source name, never truncated!)
    const isAi = entry.label === 'AI-Generated'
    const boxFill = isAi ? [0.996, 0.949, 0.949] : [0.925, 0.992, 0.961]
    const boxBorder = isAi ? [0.92, 0.65, 0.65] : [0.60, 0.88, 0.74]
    const verdictColor = isAi ? [0.70, 0.11, 0.11] : [0.04, 0.42, 0.22]

    const srcWrapped = wrapTextByWidth(srcName, CONTENT_W - 84, 9.2, false)
    const verdictBoxH = Math.max(46, srcWrapped.length * 12 + 30)
    pdf.ensureSpace(verdictBoxH + 16)

    pdf.drawRect(MARGIN, pdf.getY(), CONTENT_W, verdictBoxH, boxFill, boxBorder, 0.8)
    pdf.drawText('Source :', MARGIN + 12, pdf.getY() - 16, 9.2, true, MUTED)
    srcWrapped.forEach((ln, lIdx) => {
      pdf.drawText(ln.text, MARGIN + 62, pdf.getY() - 16 - lIdx * 12, 9.2, false, NAVY)
    })

    const resultY = pdf.getY() - 16 - srcWrapped.length * 12 - 4
    pdf.drawText('Result :', MARGIN + 12, resultY, 9.2, true, MUTED)
    pdf.drawText(
      `${entry.label || '-'}  (Confidence: ${entry.confidence ?? '-'}%)`,
      MARGIN + 62,
      resultY,
      10.5,
      true,
      verdictColor
    )
    pdf.moveY(verdictBoxH + 16)

    // 2) Writing Style Analysis (2 clean columns: Metric | Assessment — NO Description column!)
    const styleRows = formatWritingStyleRows(entry.fitur, entry.modelVersion)
    pdf.ensureSpace(46)
    pdf.drawText('Writing Style Analysis', MARGIN, pdf.getY(), 10.5, true, NAVY)
    pdf.moveY(13)

    if (styleRows.length > 0) {
      const colMetric = MARGIN
      const colAssess = MARGIN + Math.round(CONTENT_W * 0.5)

      pdf.drawRect(MARGIN, pdf.getY(), CONTENT_W, 20, SOFT_BG, BORDER, 0.7)
      pdf.drawText('Metric', colMetric + 10, pdf.getY() - 13.5, 8.8, true, NAVY)
      pdf.drawText('Assessment', colAssess + 10, pdf.getY() - 13.5, 8.8, true, NAVY)
      pdf.moveY(20)

      styleRows.forEach((row, rIdx) => {
        pdf.ensureSpace(19)
        const bg = rIdx % 2 === 0 ? [1, 1, 1] : SOFT_BG
        pdf.drawRect(MARGIN, pdf.getY(), CONTENT_W, 18, bg, BORDER, 0.45)
        pdf.drawText(row.label, colMetric + 10, pdf.getY() - 12.5, 8.8, false, NAVY)
        pdf.drawText(row.assessment, colAssess + 10, pdf.getY() - 12.5, 8.8, true, NAVY)
        pdf.moveY(18)
      })
      pdf.moveY(16)
    } else {
      pdf.drawText('Writing style metrics are not available for this record.', MARGIN, pdf.getY(), 8.8, false, MUTED)
      pdf.moveY(16)
    }

    // 3) Analyzed Text (Full text, Justified / rata kanan-kiri across full CONTENT_W)
    pdf.ensureSpace(42)
    pdf.drawText('Analyzed Text', MARGIN, pdf.getY(), 10.5, true, NAVY)
    pdf.moveY(14)

    const textFontSize = 9.2
    const lineHeight = 13.5
    const wrappedLines = wrapTextByWidth(entry.text || '(No text)', CONTENT_W, textFontSize, false)

    wrappedLines.forEach((lineObj) => {
      pdf.ensureSpace(lineHeight + 4)
      if (lineObj.text) {
        if (lineObj.isLastInPara) {
          pdf.drawText(lineObj.text, MARGIN, pdf.getY() - 9, textFontSize, false, [0.15, 0.18, 0.24])
        } else {
          pdf.drawJustifiedLine(lineObj.text, MARGIN, pdf.getY() - 9, CONTENT_W, textFontSize, [0.15, 0.18, 0.24])
        }
      }
      pdf.moveY(lineHeight)
    })

    pdf.moveY(14)
  })

  const pdfBytes = pdf.buildPdfBytes()
  const blob = new Blob([pdfBytes], { type: 'application/pdf' })
  const prefix = isBatch ? 'AiDetector_Batch_Report' : 'AiDetector_Report'
  triggerDownload(blob, `${prefix}_${makeFileStamp()}.pdf`)
}
