// Raptor Rips · exportar um binder em imagem (uma página) ou PDF (várias páginas).
// Tudo é feito no teu aparelho: cada página é desenhada num canvas e o PDF é montado aqui mesmo (sem serviços externos).
const CARD_RATIO = 1.397 // altura / largura de uma carta, igual à da app
const W = 1500, PAD = 44, GAP = 16, HEAD = 100, FOOT = 64
const spanOf = it => (it.t === 'photo' ? it.span || 1 : 1)

const THEMES = {
  dark: { bg: '#121213', fg: '#f4f4f5', mut: '#9a9ca3', slot: '#2e2f33', ph1: '#2b2c30', ph2: '#17171a', phLine: '#4a4b50', phText: '#e5e6e8' },
  light: { bg: '#f7f7f8', fg: '#1c1c1f', mut: '#7e8085', slot: '#d4d4d9', ph1: '#f4f4f6', ph2: '#e2e2e6', phLine: '#c9c9ce', phText: '#2a2b2f' }
}

function roundRect(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2)
  c.beginPath(); c.moveTo(x + r, y)
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r)
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath()
}
function wrapText(c, text, maxW) {
  const lines = []; let line = ''
  for (const word of String(text).split(/\s+/).filter(Boolean)) {
    const t = line ? `${line} ${word}` : word
    if (c.measureText(t).width > maxW && line) { lines.push(line); line = word } else line = t
  }
  if (line) lines.push(line)
  return lines
}
function drawFit(c, im, x, y, w, h, cover) {
  const s = (cover ? Math.max : Math.min)(w / im.naturalWidth, h / im.naturalHeight)
  const dw = im.naturalWidth * s, dh = im.naturalHeight * s
  c.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
}
// cartas que ainda não tens: a cinzento e meio transparentes, como na app (sem depender de ctx.filter, que o Safari não tem)
function drawGray(c, im, x, y, w, h) {
  const t = document.createElement('canvas'); t.width = Math.round(w); t.height = Math.round(h)
  const tc = t.getContext('2d'); drawFit(tc, im, 0, 0, t.width, t.height, false)
  const d = tc.getImageData(0, 0, t.width, t.height), p = d.data
  for (let i = 0; i < p.length; i += 4) { const g = p[i] * 0.299 + p[i + 1] * 0.587 + p[i + 2] * 0.114; p[i] = p[i + 1] = p[i + 2] = g; p[i + 3] *= 0.5 }
  tc.putImageData(d, 0, 0); c.drawImage(t, x, y, w, h)
}
function placeholder(c, col, it, x, y, w, h, dim) {
  c.save(); if (dim) c.globalAlpha = 0.55
  const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, col.ph1); g.addColorStop(1, col.ph2)
  roundRect(c, x, y, w, h, 16); c.fillStyle = g; c.fill()
  c.setLineDash([10, 8]); c.lineWidth = 3; c.strokeStyle = col.phLine; roundRect(c, x + 2, y + 2, w - 4, h - 4, 14); c.stroke(); c.setLineDash([])
  c.fillStyle = col.phText; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 28px system-ui, sans-serif'
  const lines = wrapText(c, it.name || (it.hint && it.hint.n) || 'Carta', w - 40).slice(0, 5)
  lines.forEach((l, i) => c.fillText(l, x + w / 2, y + h / 2 - ((lines.length - 1) * 17) + i * 34))
  if (it.lang) { c.font = '700 20px system-ui, sans-serif'; c.fillStyle = '#f08a3c'; c.fillText(String(it.lang).toUpperCase(), x + w / 2, y + h - 30) }
  c.restore()
}
const loadImg = url => new Promise(res => {
  const im = new Image(); im.crossOrigin = 'anonymous'; im.referrerPolicy = 'no-referrer'
  im.onload = () => res(im); im.onerror = () => res(null); im.src = url
})

export function createExport(ctx) {
  const { photoUrl, esc, getTheme } = ctx

  // imagem de cada item: foto tua / ficheiro do binder PC / link / TCGdex
  async function imageFor(it) {
    const key = it.pid || it.src
    if (key) { const u = await photoUrl(key); return u ? loadImg(u) : null }
    if (it.url) return loadImg(it.url)
    if (it.image) return (await loadImg(`${it.image}/high.webp`)) || loadImg(`${it.image}/low.webp`)
    return null
  }

  async function renderPage(b, pi, opts) {
    const page = b.pages[pi], cols = b.cols, rows = b.rows, col = THEMES[opts.dark ? 'dark' : 'light']
    const cellW = (W - 2 * PAD - (cols - 1) * GAP) / cols, cellH = cellW * CARD_RATIO
    const H = Math.round(HEAD + rows * cellH + (rows - 1) * GAP + FOOT)
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H
    const c = cv.getContext('2d')
    c.fillStyle = col.bg; c.fillRect(0, 0, W, H)
    // cabeçalho
    c.textBaseline = 'middle'; c.textAlign = 'right'; c.fillStyle = col.mut; c.font = '600 30px system-ui, sans-serif'
    const right = `Página ${pi + 1} de ${b.pages.length}`
    c.fillText(right, W - PAD, HEAD / 2)
    c.textAlign = 'left'; c.fillStyle = col.fg; c.font = '800 46px system-ui, sans-serif'
    let title = String(b.name), maxT = W - 2 * PAD - c.measureText(right).width - 40
    while (title.length > 1 && c.measureText(title).width > maxT) title = title.slice(0, -1)
    c.fillText(title === b.name ? title : title.trimEnd() + '…', PAD, HEAD / 2)

    const imgs = await Promise.all(page.items.map(it => (it.t === 'blank' ? null : imageFor(it))))
    const slot = (pos, span) => ({ x: PAD + (pos % cols) * (cellW + GAP), y: HEAD + Math.floor(pos / cols) * (cellH + GAP), w: span * cellW + (span - 1) * GAP, h: cellH })
    const outline = s => { c.save(); c.setLineDash([10, 8]); c.lineWidth = 2; c.strokeStyle = col.slot; roundRect(c, s.x + 1, s.y + 1, s.w - 2, s.h - 2, 15); c.stroke(); c.restore() }
    let pos = 0, missing = 0
    page.items.forEach((it, i) => {
      const span = spanOf(it), s = slot(pos, Math.min(span, cols - (pos % cols))); pos += span
      if (Math.floor((pos - span) / cols) >= rows) return
      if (it.t === 'blank') return outline(s)
      const im = imgs[i], dim = opts.gray && it.t === 'card' && !it.owned
      if (im) {
        c.save(); roundRect(c, s.x, s.y, s.w, s.h, 16); c.clip()
        if (it.t === 'photo') drawFit(c, im, s.x, s.y, s.w, s.h, true)
        else if (dim) drawGray(c, im, s.x, s.y, s.w, s.h)
        else drawFit(c, im, s.x, s.y, s.w, s.h, false)
        c.restore()
      } else {
        if (it.pid || it.src || it.url || it.image) missing++
        placeholder(c, col, it, s.x, s.y, s.w, s.h, dim)
      }
    })
    for (let p = pos; p < cols * rows; p++) outline(slot(p, 1))
    // rodapé
    const cards = b.pages.flatMap(p => p.items).filter(i => i.t === 'card'), own = cards.filter(i => i.owned).length
    c.textAlign = 'center'; c.fillStyle = col.mut; c.font = '700 26px system-ui, sans-serif'
    c.fillText(`Raptor Rips${cards.length ? ` · ${own}/${cards.length} cartas adquiridas` : ''}`, W / 2, H - FOOT / 2)
    return { canvas: cv, missing }
  }

  const toBlob = (cv, type, q) => new Promise((res, rej) => cv.toBlob(bl => (bl ? res(bl) : rej(new Error('toBlob'))), type, q))
  const blobBytes = async bl => new Uint8Array(bl.arrayBuffer ? await bl.arrayBuffer() : await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsArrayBuffer(bl) }))

  // PDF simples: uma imagem JPEG por página (largura A4, altura proporcional)
  function makePdf(pages) {
    const enc = new TextEncoder(), parts = [], offs = []
    let len = 0
    const push = x => { const bytes = typeof x === 'string' ? enc.encode(x) : x; parts.push(bytes); len += bytes.length }
    push('%PDF-1.4\n')
    offs[1] = len; push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n')
    offs[2] = len; push(`2 0 obj\n<< /Type /Pages /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] /Count ${pages.length} >>\nendobj\n`)
    pages.forEach((p, i) => {
      const n = 3 + i * 3, PW = 595, H = (p.h * PW / p.w).toFixed(2), content = `q ${PW} 0 0 ${H} 0 0 cm /Im0 Do Q`
      offs[n] = len; push(`${n} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${H}] /Resources << /XObject << /Im0 ${n + 2} 0 R >> >> /Contents ${n + 1} 0 R >>\nendobj\n`)
      offs[n + 1] = len; push(`${n + 1} 0 obj\n<< /Length ${content.length} >>\nstream\n${content}\nendstream\nendobj\n`)
      offs[n + 2] = len; push(`${n + 2} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>\nstream\n`)
      push(p.jpeg); push('\nendstream\nendobj\n')
    })
    const total = 3 + pages.length * 3, xref = len
    let x = `xref\n0 ${total}\n0000000000 65535 f \n`
    for (let n = 1; n < total; n++) x += `${String(offs[n]).padStart(10, '0')} 00000 n \n`
    push(`${x}trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`)
    return new Blob(parts, { type: 'application/pdf' })
  }

  const fmtSize = n => (n < 1048576 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1).replace('.', ',')} MB`)
  const slugOf = name => String(name).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'binder'

  function open(b, pageIdx = 0) {
    if (document.getElementById('exModal')) return
    const total = b.pages.length, slug = slugOf(b.name)
    const overlay = document.createElement('div'); overlay.id = 'exModal'; overlay.className = 'ex-modal'
    overlay.innerHTML = `<div class="ex-sheet" role="dialog" aria-modal="true" aria-label="Exportar binder">
      <div class="ex-head"><h2>Exportar binder</h2><button type="button" id="exClose" class="ex-close" aria-label="Fechar">✕</button></div>
      <p class="ex-hint">Cria uma imagem de uma página, ou um PDF com várias, do binder “${esc(b.name)}”, para guardares ou partilhares. É tudo feito no teu aparelho.</p>
      <label class="ex-check"><input type="checkbox" id="exGray" checked> Mostrar a cinzento as cartas que ainda não tenho</label>
      <div class="ex-block"><strong>Imagem de uma página</strong>
        <select id="exPage" aria-label="Página">${b.pages.map((_, i) => `<option value="${i}" ${i === pageIdx ? 'selected' : ''}>Página ${i + 1}</option>`).join('')}</select>
        <button type="button" id="exImg" class="primary-button">Criar imagem</button></div>
      <div class="ex-block"><strong>PDF com várias páginas</strong>
        <div class="ex-range">Da página <input id="exFrom" type="number" inputmode="numeric" min="1" max="${total}" value="1" aria-label="Primeira página"> à <input id="exTo" type="number" inputmode="numeric" min="1" max="${total}" value="${total}" aria-label="Última página"></div>
        <button type="button" id="exPdf" class="primary-button">Criar PDF</button></div>
      <p id="exMsg" class="hint" role="status"></p>
      <div id="exDone"></div></div>`
    document.body.appendChild(overlay); document.body.classList.add('nt-lock')
    const $ = id => document.getElementById(id)
    let busy = false, cancelled = false, resultUrl = null

    const close = () => {
      cancelled = true
      if (resultUrl) URL.revokeObjectURL(resultUrl)
      document.removeEventListener('keydown', onKey); overlay.remove(); document.body.classList.remove('nt-lock')
    }
    const onKey = e => { if (e.key === 'Escape') close() }
    document.addEventListener('keydown', onKey)
    $('exClose').addEventListener('click', close)
    overlay.addEventListener('mousedown', e => { if (e.target === overlay) close() })

    const setMsg = t => { $('exMsg').textContent = t }
    const lock = on => { busy = on; ;['exImg', 'exPdf', 'exPage', 'exFrom', 'exTo', 'exGray'].forEach(id => { $(id).disabled = on }) }
    function showResult(blob, name, note) {
      if (resultUrl) URL.revokeObjectURL(resultUrl)
      resultUrl = URL.createObjectURL(blob)
      const file = new File([blob], name, { type: blob.type })
      const canShare = typeof navigator.canShare === 'function' && typeof navigator.share === 'function' && navigator.canShare({ files: [file] })
      $('exDone').innerHTML = `${blob.type === 'image/png' ? `<img class="ex-preview" src="${resultUrl}" alt="Pré-visualização da página">` : ''}
        <div class="ex-actions"><a class="primary-button" href="${resultUrl}" download="${esc(name)}">Guardar (${fmtSize(blob.size)})</a>${canShare ? '<button type="button" id="exShare" class="button-secondary">Partilhar…</button>' : ''}</div>`
      setMsg(note || 'Pronto!')
      const share = $('exShare')
      if (share) share.addEventListener('click', async () => { try { await navigator.share({ files: [file], title: name }) } catch (err) { if (!err || err.name !== 'AbortError') setMsg('Não consegui abrir a partilha. Usa “Guardar”.') } })
    }
    const missingNote = n => (n ? `${n} carta${n === 1 ? '' : 's'} sem imagem (o servidor da imagem não a deixou usar): aparece${n === 1 ? '' : 'm'} só com o nome.` : 'Pronto!')

    async function run(kind) {
      if (busy) return
      cancelled = false; $('exDone').innerHTML = ''; lock(true)
      const opts = { gray: $('exGray').checked, dark: getTheme() !== 'light' }
      try {
        if (kind === 'img') {
          const i = Number($('exPage').value)
          setMsg(`A preparar a página ${i + 1}…`)
          const { canvas, missing } = await renderPage(b, i, opts)
          showResult(await toBlob(canvas, 'image/png'), `${slug}-pagina-${i + 1}.png`, missingNote(missing))
        } else {
          let from = Math.round(Number($('exFrom').value)), to = Math.round(Number($('exTo').value))
          if (!(from >= 1 && to >= from && to <= total)) { setMsg(`Escolhe páginas entre 1 e ${total} (a primeira não pode passar a última).`); return }
          const pages = []; let missingAll = 0
          for (let i = from - 1; i < to; i++) {
            if (cancelled) return
            setMsg(`A preparar a página ${i - from + 2} de ${to - from + 1}…`)
            const { canvas, missing } = await renderPage(b, i, opts)
            missingAll += missing
            pages.push({ jpeg: await blobBytes(await toBlob(canvas, 'image/jpeg', 0.9)), w: canvas.width, h: canvas.height })
            canvas.width = canvas.height = 0 // liberta memória
          }
          showResult(makePdf(pages), `${slug}${from === 1 && to === total ? '' : `-p${from}-${to}`}.pdf`, missingNote(missingAll))
        }
      } catch {
        if (!cancelled) setMsg('Não consegui criar o ficheiro. Tenta com menos páginas ou noutro navegador.')
      } finally { if (document.getElementById('exModal')) lock(false) }
    }
    $('exImg').addEventListener('click', () => run('img'))
    $('exPdf').addEventListener('click', () => run('pdf'))
  }

  return { open }
}
