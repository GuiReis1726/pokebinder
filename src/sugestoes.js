// Raptor Rips · sugestões de arte para o binder.
//
// 1) ARTE PARECIDA (principal): compara a imagem da carta em que tocaste (ou de todas as cartas da página) (foto tua, carta do binder PC, link ou TCGdex,
//    em qualquer língua) com um ÍNDICE de ilustrações em inglês da TCGdex, que o teu aparelho prepara uma vez e guarda.
//    A comparação olha para a composição (contornos e contraste por zonas) e para as cores. Tudo no teu aparelho.
// 2) MESMO ILUSTRADOR E SET (extra, só cartas ligadas ao TCGdex): ilustrador, set, números vizinhos e composição.
// Só usa a TCGdex (gratuita, sem chave). As sugestões calculam-se na hora; só o índice fica guardado (IndexedDB).
const SHOW = 18
const POOL = 60
const enc = encodeURIComponent
const asList = r => (Array.isArray(r) ? r : (r && Array.isArray(r.cards) ? r.cards : []))
const numOf = v => { const n = parseInt(String(v ?? '').replace(/\D/g, ''), 10); return Number.isFinite(n) ? n : null }
const setOf = id => String(id).slice(0, Math.max(0, String(id).lastIndexOf('-')))

const cache = new Map()
const getJson = url => {
  if (!cache.has(url)) cache.set(url, fetch(url).then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json() }))
  return cache.get(url).catch(e => { cache.delete(url); throw e })
}
const loadImg = url => new Promise(res => {
  const im = new Image(); im.crossOrigin = 'anonymous'; im.referrerPolicy = 'no-referrer'
  im.onload = () => res(im); im.onerror = () => res(null); im.src = url
})
async function mapLimit(list, n, fn) {
  const out = new Array(list.length); let i = 0
  await Promise.all(Array.from({ length: Math.min(n, list.length) }, async () => { while (i < list.length) { const k = i++; out[k] = await fn(list[k], k) } }))
  return out
}

/* ---------- assinatura da ilustração ---------- */
// Usa só a zona da arte (sem margens nem caixas de texto). Guarda, por zona (grelha 6x5): contornos horizontais e verticais,
// luminosidade relativa, textura e cor média. São 210 números por carta.
const GX = 6, GY = 5, RW = 96, RH = 80
async function signatureOf(im) {
  const cv = document.createElement('canvas'); cv.width = RW; cv.height = RH
  const c = cv.getContext('2d', { willReadFrequently: true })
  try {
    c.drawImage(im, im.naturalWidth * 0.06, im.naturalHeight * 0.05, im.naturalWidth * 0.88, im.naturalHeight * 0.53, 0, 0, RW, RH)
    const d = c.getImageData(0, 0, RW, RH).data, L = new Float32Array(RW * RH)
    let mu = 0
    for (let i = 0; i < RW * RH; i++) { L[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]; mu += L[i] }
    mu /= RW * RH
    const gh = RH - 1, gw = RW - 1, ch = Math.floor(gh / GY), cw = Math.floor(gw / GX), kh = Math.floor(RH / GY), kw = Math.floor(RW / GX)
    const ex = [], ey = [], lr = [], sd = [], col = []
    let sumE = 0
    for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) {
      let sx = 0, sy = 0, sl = 0, sq = 0
      for (let y = j * ch; y < (j + 1) * ch; y++) for (let x = i * cw; x < (i + 1) * cw; x++) {
        const v = L[y * RW + x]
        sx += Math.abs(L[y * RW + x + 1] - v); sy += Math.abs(L[(y + 1) * RW + x] - v); sl += v; sq += v * v
      }
      const n = ch * cw, m = sl / n
      ex.push(sx / n); ey.push(sy / n); lr.push(m - mu); sd.push(Math.sqrt(Math.max(0, sq / n - m * m))); sumE += sx / n + sy / n
      let r = 0, g = 0, b = 0
      for (let y = j * kh; y < (j + 1) * kh; y++) for (let x = i * kw; x < (i + 1) * kw; x++) { const p = (y * RW + x) * 4; r += d[p]; g += d[p + 1]; b += d[p + 2] }
      col.push(r / (kh * kw), g / (kh * kw), b / (kh * kw))
    }
    const norm = sumE / (GX * GY * 2) || 1 // contornos relativos ao contraste da própria imagem
    const edges = []; for (let k = 0; k < GX * GY; k++) edges.push(ex[k] / norm, ey[k] / norm)
    return [...edges, ...lr, ...sd, ...col].map(v => Math.round(v * 100) / 100)
  } catch { return null } // imagem que o navegador não deixa ler
}
// quanto mais pequeno, mais parecidas (composição + cores)
function distance(a, b) {
  const N = GX * GY
  let de = 0, dl = 0, ds = 0, dc = 0
  for (let i = 0; i < N * 2; i++) de += Math.abs(a[i] - b[i])
  for (let i = 0; i < N; i++) { dl += Math.abs(a[N * 2 + i] - b[N * 2 + i]); ds += Math.abs(a[N * 3 + i] - b[N * 3 + i]) }
  for (let i = 0; i < N; i++) { const o = N * 4 + i * 3; dc += Math.hypot(a[o] - b[o], a[o + 1] - b[o + 1], a[o + 2] - b[o + 2]) / 441 }
  return (de / (N * 2)) * 0.5 + (dl / N / 255) * 1.5 + ds / N / 128 + 0.5 * (dc / N)
}

/* ---------- índice guardado no aparelho (IndexedDB própria) ---------- */
const STORE = 'sig'
let dbPromise = null // uma só ligação à base de dados, reutilizada
const dbOpen = () => (dbPromise ||= new Promise((res, rej) => { const r = indexedDB.open('rr-arte', 1); r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => { dbPromise = null; rej(r.error) } }))
const idbTx = async (mode, fn) => { const db = await dbOpen(); return new Promise((res, rej) => { const t = db.transaction(STORE, mode), req = fn(t.objectStore(STORE)); t.oncomplete = () => res(req && req.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error) }) }
const allSigs = () => idbTx('readonly', s => s.getAll())
const putMany = items => idbTx('readwrite', s => { items.forEach(i => s.put(i)) })
const clearSigs = () => idbTx('readwrite', s => s.clear())
const META = 'rr-arte-meta'
const getMeta = () => { try { return JSON.parse(localStorage.getItem(META)) || {} } catch { return {} } }
const setMeta = m => { try { localStorage.setItem(META, JSON.stringify(m)) } catch {} }

export function createSuggest(ctx) {
  const { API, esc, addItem, view, render } = ctx
  const photoUrl = ctx.photoUrl || (async () => '')

  // imagem da carta em que tocaste: foto tua / binder PC / link / TCGdex
  async function imageOf(sel) {
    const key = sel.pid || sel.src
    if (key) { const u = await photoUrl(key); return u ? loadImg(u) : null }
    if (sel.url) return loadImg(sel.url)
    if (sel.image) return loadImg(`${sel.image}/low.webp`)
    return null
  }

  async function listIllustrations() {
    const qs = ['rarity=illustration', `rarity=${enc('Illustration rare')}`, `rarity=${enc('Special illustration rare')}`]
    const res = await Promise.all(qs.map(q => getJson(`${API}/en/cards?${q}`).then(asList).catch(() => [])))
    const map = new Map()
    res.flat().forEach(c => { if (c && c.id && c.image) map.set(c.id, c) })
    return [...map.values()]
  }
  // prepara (ou completa) o índice. Lança 'lista' (sem lista) ou 'cors' (imagens não legíveis).
  async function buildIndex(progress, stopped) {
    const list = await listIllustrations()
    if (!list.length) throw new Error('lista')
    const have = new Set((await allSigs()).map(s => s.id))
    const todo = list.filter(c => !have.has(c.id))
    let done = list.length - todo.length, failed = 0, batch = []
    const flush = async () => { if (batch.length) { const bt = batch; batch = []; await putMany(bt) } }
    const doOne = async c => {
      const im = await loadImg(`${c.image}/low.webp`), sig = im && await signatureOf(im)
      if (sig) batch.push({ id: c.id, name: c.name, localId: c.localId, image: c.image, sig }); else failed++
      done++; progress(done, list.length)
      if (batch.length >= 25) await flush()
      return Boolean(sig)
    }
    // teste: se as primeiras 3 não puderem ser lidas, o servidor das imagens não o permite
    let ok = todo.length === 0
    for (const c of todo.slice(0, 3)) { if (await doOne(c)) ok = true }
    if (!ok) throw new Error('cors')
    await mapLimit(todo.slice(3), 6, async c => { if (!stopped()) await doOne(c) })
    await flush()
    setMeta({ total: list.length, at: Date.now() })
    return { total: list.length, failed }
  }

  /* ---------- extra: mesmo ilustrador e set (só cartas ligadas) ---------- */
  async function findByIllustrator(sel, onlyArt, progress) {
    const lang = sel.lang || 'en', notes = []
    progress('A ler os dados da carta…')
    const cur = await getJson(`${API}/${lang}/cards/${enc(sel.id)}`)
    const illus = cur.illustrator || '', setId = (cur.set && cur.set.id) || setOf(sel.id), curNum = numOf(cur.localId)
    const list = q => getJson(`${API}/${lang}/cards?${q}`).then(asList).catch(() => [])
    progress('A procurar cartas do mesmo ilustrador e do mesmo set…')
    let byIllus = []
    if (illus) {
      if (onlyArt) {
        const [a, b] = await Promise.all([list(`illustrator=${enc(illus)}&rarity=illustration`), list(`illustrator=${enc(illus)}&rarity=${enc('art rare')}`)])
        byIllus = [...a, ...b]
        if (!byIllus.length) { byIllus = await list(`illustrator=${enc(illus)}`); notes.push('Não consegui filtrar só as cartas de ilustração, por isso mostro todas as raridades deste ilustrador.') }
      } else byIllus = await list(`illustrator=${enc(illus)}`)
    } else notes.push('Esta carta não tem o ilustrador registado na TCGdex, por isso comparo só o set e a composição.')
    let bySet = []
    if (setId && curNum != null) {
      const s = await getJson(`${API}/${lang}/sets/${enc(setId)}`).catch(() => null)
      bySet = ((s && s.cards) || []).filter(c => { const n = numOf(c.localId); return n != null && Math.abs(n - curNum) <= 8 })
    }
    const map = new Map()
    const put = (c, fromIllus) => { if (!c || !c.id || !c.image || c.id === sel.id) return; const e = map.get(c.id) || { ...c, fromIllus: false }; e.fromIllus ||= fromIllus; map.set(c.id, e) }
    byIllus.forEach(c => put(c, true))
    if (!(onlyArt && illus)) bySet.forEach(c => put(c, false))
    const cands = [...map.values()].map(c => {
      const sameSet = setOf(c.id) === setId, n = numOf(c.localId), d = sameSet && n != null && curNum != null ? Math.abs(n - curNum) : null
      const reasons = []; let score = 0
      if (c.fromIllus) { score += 3; reasons.push('mesmo ilustrador') }
      if (sameSet) { score += 2; reasons.push('mesmo set') }
      if (d != null && d <= 6) { score += d === 1 ? 4 : d === 2 ? 3 : d === 3 ? 2 : 1; reasons.push(d <= 3 ? `número vizinho (${n})` : `número perto (${n})`) }
      return { ...c, score, reasons }
    }).sort((a, b) => b.score - a.score).slice(0, POOL)
    progress('A comparar as ilustrações…')
    const curIm = await loadImg(`${cur.image || sel.image}/low.webp`), curSig = curIm && await signatureOf(curIm)
    if (curSig) {
      const sigs = await mapLimit(cands, 6, async c => { const im = await loadImg(`${c.image}/low.webp`); return im && signatureOf(im) })
      cands.forEach((c, i) => { if (!sigs[i]) return; const sim = Math.max(0, Math.min(1, 1 - (distance(curSig, sigs[i]) - 0.4) / 0.8)); c.score += 4 * sim; if (sim > 0.5) c.reasons.push('composição parecida') })
    } else notes.push('Não consegui comparar as ilustrações (o servidor das imagens não o permitiu), por isso ordenei só pelos dados das cartas.')
    cands.sort((a, b) => b.score - a.score)
    return { cur, lang, notes, list: cands.slice(0, SHOW) }
  }

  /* ---------- janela ---------- */
  const hasImg = c => Boolean(c && (c.pid || c.src || c.url || c.image))
  // sugestões a partir de UMA carta (menu ⋯ da carta)
  function open(b, sel) {
    if (!sel) return
    if (!hasImg(sel)) { alert('Esta carta ainda não tem imagem (foto, link ou ligação ao TCGdex): preciso dela para comparar a arte.'); return }
    openModal(b, [sel], null)
  }
  // sugestões a partir de TODAS as cartas da página (botão "Sugestões da página")
  function openPage(b, pageIdx) {
    const refs = ((b.pages[pageIdx] || {}).items || []).filter(i => i.t === 'card' && hasImg(i))
    if (!refs.length) { alert('Esta página ainda não tem cartas com imagem. Adiciona uma (foto, link ou ligada ao TCGdex) e as sugestões partem das cartas que lá estiverem.'); return }
    openModal(b, refs, pageIdx)
  }
  function openModal(b, refs, pageIdx) {
    if (document.getElementById('sgModal')) return
    const single = pageIdx == null, sel = single ? refs[0] : null
    const overlay = document.createElement('div'); overlay.id = 'sgModal'; overlay.className = 'sg-modal'
    overlay.innerHTML = `<div class="sg-sheet" role="dialog" aria-modal="true" aria-label="Sugestões de arte">
      <div class="sg-head"><h2>${single ? 'Sugestões de arte' : `Sugestões para a página ${pageIdx + 1}`}</h2><button type="button" id="sgClose" class="sg-close" aria-label="Fechar">✕</button></div>
      ${single
        ? `<div class="sg-cur"><img id="sgCurImg" alt="${esc(sel.name || 'Carta')}"><p class="sg-hint">Cartas cuja ilustração se pode ligar a <strong>${esc(sel.name || 'esta carta')}</strong>. Toca numa para a adicionares à página atual do binder.</p></div>`
        : `<p class="sg-hint">As sugestões partem das <strong>${refs.length}</strong> carta${refs.length === 1 ? '' : 's'} desta página. Escolhe uma delas para ver só as parecidas com essa. Toca numa sugestão para a adicionares à página.</p><div id="sgRefs" class="sg-refs"></div>`}
      <h3 class="sg-sub">Arte parecida <small>(cartas de ilustração em inglês)</small></h3>
      <p id="sgMsg" class="sg-hint" role="status">A preparar…</p>
      <div id="sgIndex"></div>
      <div id="sgGrid" class="sg-grid"></div>
      ${single && sel.id ? `<details class="sg-more" id="sgMore"><summary>Mesmo ilustrador e set (cartas ligadas)</summary>
        <label class="sg-check"><input type="checkbox" id="sgArt" checked> Só cartas de ilustração</label>
        <p id="sgMsg2" class="sg-hint"></p><div id="sgNotes"></div><div id="sgGrid2" class="sg-grid"></div></details>` : ''}</div>`
    document.body.appendChild(overlay); document.body.classList.add('nt-lock')
    const $ = id => document.getElementById(id)
    let stop = false, token2 = 0
    const close = () => { stop = true; token2++; document.removeEventListener('keydown', onKey); overlay.remove(); document.body.classList.remove('nt-lock') }
    const onKey = e => { if (e.key === 'Escape') close() }
    document.addEventListener('keydown', onKey)
    $('sgClose').addEventListener('click', close)
    overlay.addEventListener('mousedown', e => { if (e.target === overlay) close() })

    const inBinder = () => new Set(b.pages.flatMap(p => p.items).filter(i => i.id).map(i => `${i.lang}:${i.id}`))
    function showCards(grid, cards, lang, labelOf) {
      const have = inBinder(), mine = c => have.has(`${lang}:${c.id}`)
      const list = [...cards].sort((x, y) => Number(mine(x)) - Number(mine(y))) // as que já tens vão para o fim
      grid.innerHTML = list.map((c, k) => `<button type="button" class="sg-card ${mine(c) ? 'added' : ''}" data-k="${k}">
        <img loading="lazy" referrerpolicy="no-referrer" src="${esc(c.image)}/low.webp" alt="${esc(c.name)}">
        <span class="sg-name">${esc(c.name)}</span><small>${mine(c) ? '✓ já neste binder' : esc(labelOf(c))}</small></button>`).join('')
      grid.onclick = e => {
        const btn = e.target.closest('.sg-card'); if (!btn) return
        const c = list[Number(btn.dataset.k)]
        if (btn.classList.contains('added') && !confirm('Esta carta já está neste binder. Adicionar outra vez?')) return
        addItem(b, { t: 'card', id: c.id, name: c.name, lang, image: c.image, owned: false })
        btn.classList.add('added'); btn.querySelector('small').textContent = '✓ adicionada'
        $('sgMsg').textContent = `Adicionada: ${c.name} (página ${view.pageIdx + 1}).`
        render()
      }
    }
    const idLabel = c => `${setOf(c.id).toUpperCase()} · ${c.localId}`

    async function main() {
      // imagem e assinatura de cada carta de referência (a da carta, ou todas as da página)
      const loaded = (await mapLimit(refs, 6, async c => { const im = await imageOf(c); const sig = im && await signatureOf(im); return sig ? { c, im, sig } : null })).filter(Boolean)
      if (!loaded.length) {
        $('sgMsg').textContent = single
          ? 'Não consegui ler a imagem desta carta para a comparar (o servidor dela não o permitiu). Com fotos tuas ou do binder PC isto não acontece.'
          : 'Não consegui ler as imagens das cartas desta página para as comparar.'
        return
      }
      if (single) $('sgCurImg').src = loaded[0].im.src
      let pick = -1, entries = null
      const renderRefs = () => {
        const box = $('sgRefs'); if (!box) return
        box.innerHTML = `<button type="button" class="sg-ref ${pick === -1 ? 'on' : ''}" data-r="-1"><span>Todas (${loaded.length})</span></button>` +
          loaded.map((r, i) => `<button type="button" class="sg-ref ${pick === i ? 'on' : ''}" data-r="${i}"><img src="${esc(r.im.src)}" alt=""><span>${esc(r.c.name || 'Carta')}</span></button>`).join('')
        box.onclick = e => { const x = e.target.closest('.sg-ref'); if (!x) return; pick = Number(x.dataset.r); renderRefs(); show() }
      }
      const ids = new Set(loaded.map(r => r.c.id).filter(Boolean))
      function show() {
        const use = pick === -1 ? loaded : [loaded[pick]]
        // uma lista por carta de referência; com várias, intercalam-se para cada carta da página ter a sua parte
        const lists = use.map((r, k) => entries.filter(e => e.sig && !ids.has(e.id)).map(e => ({ e, d: distance(r.sig, e.sig), k })).sort((x, y) => x.d - y.d))
        const top = [], seen = new Set(), at = lists.map(() => 0)
        while (top.length < SHOW && lists.some((l, i) => at[i] < l.length)) {
          for (let i = 0; i < lists.length && top.length < SHOW; i++) {
            while (at[i] < lists[i].length && seen.has(lists[i][at[i]].e.id)) at[i]++
            if (at[i] < lists[i].length) { const t = lists[i][at[i]++]; seen.add(t.e.id); top.push(t) }
          }
        }
        $('sgMsg').textContent = `${top.length} sugestões, de ${entries.length} ilustrações analisadas.`
        showCards($('sgGrid'), top.map(t => ({ ...t.e, _from: use[t.k].c.name })), 'en', c => idLabel(c) + (use.length > 1 && c._from ? ` · parecida com ${c._from}` : ''))
      }
      const refresh = async () => {
        entries = (await allSigs()).filter(e => e.sig)
        const meta = getMeta()
        if (!entries.length) {
          $('sgMsg').textContent = 'Ainda não há índice de ilustrações neste aparelho.'
          $('sgIndex').innerHTML = `<div class="sg-box"><p>Para comparar a arte, a app tem de analisar <strong>uma vez</strong> as ilustrações em inglês da TCGdex (algumas centenas de cartas, uns 5 a 15 MB de dados). Fica guardado neste aparelho e não precisas de repetir.</p>
            <button type="button" id="sgBuild" class="primary-button">Preparar o índice</button></div>`
          $('sgGrid').innerHTML = ''; $('sgBuild').addEventListener('click', build); return
        }
        const incomplete = meta.total && entries.length < meta.total * 0.98
        $('sgIndex').innerHTML = `<p class="sg-hint">${incomplete ? `O índice está incompleto (${entries.length}/${meta.total}). ` : ''}<button type="button" id="sgBuild" class="text-button">${incomplete ? 'Completar' : 'Atualizar'} o índice</button> · <button type="button" id="sgClear" class="text-button">Apagar o índice</button></p>`
        $('sgBuild').addEventListener('click', build)
        $('sgClear').addEventListener('click', async () => { if (confirm('Apagar o índice guardado neste aparelho? Podes prepará-lo outra vez quando quiseres.')) { await clearSigs(); setMeta({}); refresh() } })
        show()
      }
      async function build() {
        stop = false
        $('sgIndex').innerHTML = `<div class="sg-box"><div class="sg-prog"><i id="sgBar"></i></div><button type="button" id="sgStop" class="button-secondary">Parar</button></div>`
        $('sgStop').addEventListener('click', () => { stop = true })
        try {
          $('sgMsg').textContent = 'A obter a lista de ilustrações…'
          await buildIndex((n, total) => { if (!document.getElementById('sgMsg')) return; $('sgMsg').textContent = `A analisar as ilustrações: ${n}/${total}…`; const bar = $('sgBar'); if (bar) bar.style.width = `${Math.round(n / total * 100)}%` }, () => stop)
        } catch (e) {
          if (!document.getElementById('sgMsg')) return
          $('sgIndex').innerHTML = ''
          $('sgMsg').textContent = e.message === 'cors'
            ? 'O servidor das imagens não deixa o navegador ler as ilustrações, por isso não consigo comparar a arte neste momento.'
            : 'Não consegui obter a lista de ilustrações da TCGdex (verifica a ligação e tenta outra vez).'
          return
        }
        if (document.getElementById('sgMsg')) { stop = false; refresh() }
      }
      renderRefs()
      refresh()
    }
    main().catch(() => { if (document.getElementById('sgMsg')) $('sgMsg').textContent = 'Algo correu mal ao comparar. Tenta outra vez.' })

    const more = $('sgMore')
    if (more) {
      const run = async () => {
        const my = ++token2; $('sgGrid2').innerHTML = ''; $('sgNotes').innerHTML = ''; $('sgArt').disabled = true
        try {
          const r = await findByIllustrator(sel, $('sgArt').checked, t => { if (my === token2) $('sgMsg2').textContent = t })
          if (my !== token2) return
          $('sgNotes').innerHTML = r.notes.map(n => `<p class="sg-note">${esc(n)}</p>`).join('')
          if (!r.list.length) { $('sgMsg2').textContent = 'Não encontrei sugestões. Tenta desligar “Só cartas de ilustração”.'; return }
          $('sgMsg2').textContent = `${r.list.length} sugestões${r.cur.illustrator ? ` · ilustrador: ${r.cur.illustrator}` : ''}${r.cur.set ? ` · set: ${r.cur.set.name}` : ''}`
          showCards($('sgGrid2'), r.list, r.lang, c => c.reasons.join(' · ') || 'sugestão')
        } catch { if (my === token2) $('sgMsg2').textContent = 'Não consegui obter sugestões (verifica a ligação e tenta outra vez).' }
        finally { if (my === token2 && document.getElementById('sgModal')) $('sgArt').disabled = false }
      }
      let ran = false
      more.addEventListener('toggle', () => { if (more.open && !ran) { ran = true; run() } })
      $('sgArt').addEventListener('change', run)
    }
  }

  return { open, openPage, findByIllustrator, buildIndex }
}
