// Raptor Rips · secção Pokémon: equipas favoritas por jogo, classificação de Pokémon e favoritos
// Os dados (nomes e imagens) vêm da PokéAPI, gratuita; as tuas escolhas ficam na tua conta.
const SPRITE = id => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`
const ART = id => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`
const DEX_URL = 'https://pokeapi.co/api/v2/pokemon-species?limit=1200'
const DEX_KEY = 'rr-dex-v1'

export const REGIONS = [
  { gen: 1, name: 'Kanto', from: 1, to: 151 },
  { gen: 2, name: 'Johto', from: 152, to: 251 },
  { gen: 3, name: 'Hoenn', from: 252, to: 386 },
  { gen: 4, name: 'Sinnoh', from: 387, to: 493 },
  { gen: 5, name: 'Unova', from: 494, to: 649 },
  { gen: 6, name: 'Kalos', from: 650, to: 721 },
  { gen: 7, name: 'Alola', from: 722, to: 809 },
  { gen: 8, name: 'Galar', from: 810, to: 905 },
  { gen: 9, name: 'Paldea', from: 906, to: 99999 }
]
export const GAMES = [
  { id: 'rby', gen: 1, name: 'Red / Blue / Yellow' },
  { id: 'gsc', gen: 2, name: 'Gold / Silver / Crystal' },
  { id: 'rse', gen: 3, name: 'Ruby / Sapphire / Emerald' },
  { id: 'frlg', gen: 3, name: 'FireRed / LeafGreen' },
  { id: 'dppt', gen: 4, name: 'Diamond / Pearl / Platinum' },
  { id: 'hgss', gen: 4, name: 'HeartGold / SoulSilver' },
  { id: 'bw', gen: 5, name: 'Black / White' },
  { id: 'b2w2', gen: 5, name: 'Black 2 / White 2' },
  { id: 'xy', gen: 6, name: 'X / Y' },
  { id: 'oras', gen: 6, name: 'Omega Ruby / Alpha Sapphire' },
  { id: 'sm', gen: 7, name: 'Sun / Moon' },
  { id: 'usum', gen: 7, name: 'Ultra Sun / Ultra Moon' },
  { id: 'lg', gen: 7, name: "Let's Go, Pikachu! / Eevee!" },
  { id: 'swsh', gen: 8, name: 'Sword / Shield' },
  { id: 'bdsp', gen: 8, name: 'Brilliant Diamond / Shining Pearl' },
  { id: 'pla', gen: 8, name: 'Legends: Arceus' },
  { id: 'sv', gen: 9, name: 'Scarlet / Violet' },
  { id: 'za', gen: 9, name: 'Legends: Z-A' },
  { id: 'dream', gen: 0, name: 'Equipa de sonho (todas as gerações)' }
]
export const defaultAspects = () => [
  { id: 'design', name: 'Design' },
  { id: 'fofura', name: 'Fofura' },
  { id: 'fixe', name: 'Fixe' },
  { id: 'forca', name: 'Força' },
  { id: 'nostalgia', name: 'Nostalgia' }
]

const SPECIAL = {
  'nidoran-f': 'Nidoran ♀', 'nidoran-m': 'Nidoran ♂', 'mr-mime': 'Mr. Mime', 'mime-jr': 'Mime Jr.', 'mr-rime': 'Mr. Rime',
  farfetchd: "Farfetch'd", sirfetchd: "Sirfetch'd", 'type-null': 'Type: Null', 'ho-oh': 'Ho-Oh', 'porygon-z': 'Porygon-Z',
  'jangmo-o': 'Jangmo-o', 'hakamo-o': 'Hakamo-o', 'kommo-o': 'Kommo-o', flabebe: 'Flabébé',
  'wo-chien': 'Wo-Chien', 'chien-pao': 'Chien-Pao', 'ting-lu': 'Ting-Lu', 'chi-yu': 'Chi-Yu'
}
const prettyName = slug => SPECIAL[slug] || slug.split('-').map(w => (w ? w[0].toUpperCase() + w.slice(1) : w)).join(' ')
export const regionOf = id => REGIONS.find(r => id >= r.from && id <= r.to) || REGIONS[REGIONS.length - 1]
const pad = id => String(id).padStart(3, '0')

export function createPokemon(ctx) {
  const { renderShell, on, esc, save, view, icon } = ctx
  const D = () => ctx.getData()
  const S = () => (view.pk ||= {
    gameId: null, slot: null, search: '', gen: 0, limit: 60,
    rate: { region: 0, only: true, cur: 0, manage: false, seg: 'rate', jump: '' },
    fav: { aspect: 'all' }
  })
  const root = () => ctx.root()

  /* ---------- lista de Pokémon (PokéAPI), guardada no aparelho ---------- */
  let dex = null, dexMap = new Map(), dexErr = false, dexLoading = null
  async function loadDex() {
    if (dex) return dex
    if (dexLoading) return dexLoading
    dexLoading = (async () => {
      let list = null
      try {
        const cached = JSON.parse(localStorage.getItem(DEX_KEY))
        if (Array.isArray(cached) && cached.length > 1000) list = cached.map(([id, name]) => ({ id, name }))
      } catch {}
      if (!list) {
        const r = await fetch(DEX_URL)
        if (!r.ok) throw new Error('dex')
        const j = await r.json()
        list = j.results
          .map(x => ({ id: Number((x.url.match(/\/(\d+)\/?$/) || [])[1]), name: prettyName(x.name) }))
          .filter(x => x.id > 0).sort((a, b) => a.id - b.id)
        try { localStorage.setItem(DEX_KEY, JSON.stringify(list.map(x => [x.id, x.name]))) } catch {}
      }
      dex = list; dexMap = new Map(list.map(p => [p.id, p]))
      return dex
    })()
    try { return await dexLoading } finally { dexLoading = null }
  }
  const nameOf = id => (dexMap.get(id) ? dexMap.get(id).name : `Pokémon ${id}`)
  function needDex(page) {
    if (dex) return true
    renderShell(`<div class="pk"><section class="page-intro"><p class="eyebrow">Pokémon</p><h1>${dexErr ? 'Sem ligação' : 'A carregar…'}</h1>
      <p class="hint">${dexErr ? 'Não consegui obter a lista de Pokémon. Verifica a ligação e tenta outra vez.' : 'A obter a lista de Pokémon (só a primeira vez).'}</p>
      ${dexErr ? '<button id="retryDex" class="button-secondary">Tentar outra vez</button> <button id="dexBack" class="text-button">← Voltar</button>' : ''}</section></div>`, 'pokemon')
    on('retryDex', 'click', () => { dexErr = false; ctx.render() })
    on('dexBack', 'click', () => go('pokemon'))
    if (!dexErr) loadDex().then(() => { if (view.page === page) ctx.render() }).catch(() => { dexErr = true; if (view.page === page) ctx.render() })
    return false
  }
  const go = page => ctx.go(page)
  const sprite = (id, cls = '') => `<img class="${cls}" loading="lazy" src="${SPRITE(id)}" alt="${esc(nameOf(id))}" width="64" height="64">`
  const art = (id, cls = '') => `<img class="${cls}" loading="lazy" src="${ART(id)}" alt="${esc(nameOf(id))}">`
  const intro = (eyebrow, title, text) => `<section class="page-intro"><p class="eyebrow">${eyebrow}</p><h1>${title}</h1>${text ? `<p>${text}</p>` : ''}</section>`
  const back = (id, label) => `<button id="${id}" class="back-button">← ${label}</button>`

  /* ---------- menu Pokémon ---------- */
  function renderHub() {
    const d = D()
    const rated = Object.values(d.ratings).filter(r => Object.keys(r).length).length
    const teams = Object.values(d.teams).filter(t => t.some(Boolean)).length
    const card = (go, ic, title, sub) => `<button class="hub-card" data-go="${go}"><span class="hub-icon">${icon(ic)}</span><span class="hub-text"><strong>${title}</strong><small>${sub}</small></span><span class="hub-arrow">→</span></button>`
    renderShell(`<div class="pk">${intro('O mundo Pokémon', 'Pokémon', 'Coleção, equipas e favoritos num só lugar.')}
      <div class="hub-list">
        ${card('binders', 'binders', 'Os meus binders', `${d.binders.length} binder${d.binders.length === 1 ? '' : 's'} · cartas e valor`)}
        ${card('team', 'team', 'A minha equipa', `${teams} equipa${teams === 1 ? '' : 's'} · 6 Pokémon por jogo`)}
        ${card('arcade', 'team', 'Aventura', 'Batalhas, capturas e ginásios de Kanto')}
        ${card('rate', 'star', 'Classificar Pokémon', `${rated} classificado${rated === 1 ? '' : 's'} · descobre os teus favoritos`)}
      </div></div>`, 'pokemon')
    root().querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => go(b.dataset.go)))
  }

  /* ---------- equipas por geração / jogo ---------- */
  const teamOf = gameId => { const d = D(); return (d.teams[gameId] ||= [0, 0, 0, 0, 0, 0]) }
  function renderTeams() {
    if (!needDex('team')) return
    const d = D()
    const groups = [...REGIONS.map(r => ({ title: `Geração ${r.gen} · ${r.name}`, games: GAMES.filter(g => g.gen === r.gen) })), { title: 'Especial', games: GAMES.filter(g => g.gen === 0) }]
      .filter(g => g.games.length)
    const row = g => {
      const t = d.teams[g.id] || []
      return `<button class="team-row" data-game="${g.id}"><span class="team-name">${esc(g.name)}${(d.gameInfo && d.gameInfo[g.id] && d.gameInfo[g.id].done) ? ' <small class="team-done">✓ Completo</small>' : ''}</span><span class="mini-row">${[0, 1, 2, 3, 4, 5].map(i => t[i] ? sprite(t[i], 'mini') : '<span class="mini empty"></span>').join('')}</span></button>`
    }
    renderShell(`<div class="pk">${back('backHub', 'Pokémon')}${intro('As tuas equipas', 'Equipa favorita', 'Escolhe os teus 6 Pokémon de cada jogo.')}
      ${groups.map(g => `<section class="section-block"><p class="eyebrow">${g.title}</p>${g.games.map(row).join('')}</section>`).join('')}</div>`, 'pokemon')
    on('backHub', 'click', () => go('pokemon'))
    root().querySelectorAll('[data-game]').forEach(b => b.addEventListener('click', () => { Object.assign(S(), { gameId: b.dataset.game, slot: null, search: '', gen: 0, limit: 60 }); go('teamEdit') }))
  }

  // ---------- dados de cada Pokémon da equipa e de cada jogo ----------
  const NATURES = ['Hardy', 'Lonely', 'Brave', 'Adamant', 'Naughty', 'Bold', 'Docile', 'Relaxed', 'Impish', 'Lax', 'Timid', 'Hasty', 'Serious', 'Jolly', 'Naive', 'Modest', 'Mild', 'Quiet', 'Bashful', 'Rash', 'Calm', 'Gentle', 'Sassy', 'Careful', 'Quirky']
  // Os dados ficam à parte das equipas (d.teamInfo e d.gameInfo): as equipas antigas continuam iguais.
  const hasData = e => Boolean(e && (e.nick || e.level || e.ability || e.nature || e.item || e.shiny || e.notes || (e.moves || []).some(Boolean)))
  const teamInfoOf = gameId => { const d = D(); d.teamInfo ||= {}; return (d.teamInfo[gameId] ||= {}) }
  const infoOf = (gameId, i) => { const e = ((D().teamInfo || {})[gameId] || {})[i], id = (D().teams[gameId] || [])[i]; return e && id && e.pid === id && hasData(e) ? e : null }
  const dropInfo = (gameId, i) => { const x = (D().teamInfo || {})[gameId]; if (x) delete x[i] }
  const entryFor = (gameId, i, pid) => { const x = teamInfoOf(gameId); if (!x[i] || x[i].pid !== pid) x[i] = { pid, moves: ['', '', '', ''] }; x[i].moves ||= ['', '', '', '']; return x[i] }
  const readGame = gameId => (D().gameInfo || {})[gameId] || {}
  const todayIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
  // habilidades e golpes de cada Pokémon (PokéAPI), só para sugerir ao escrever
  const pokeInfo = new Map()
  async function loadPokeInfo(id) {
    if (pokeInfo.has(id)) return pokeInfo.get(id)
    const pretty = x => x.split('-').map(w => (w ? w[0].toUpperCase() + w.slice(1) : w)).join(' ')
    try {
      const r = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`)
      if (r.ok) {
        const j = await r.json()
        const info = { abilities: j.abilities.map(a => pretty(a.ability.name)), moves: j.moves.map(m => pretty(m.move.name)).sort() }
        pokeInfo.set(id, info); return info
      }
    } catch {}
    return { abilities: [], moves: [] }
  }
  function detailHtml(gameId, i, pid) {
    const e = infoOf(gameId, i) || { moves: [] }, mv = k => esc((e.moves || [])[k] || '')
    return `<section class="tm-detail"><div class="tm-head">${sprite(pid, 'mini')}<div><p class="eyebrow">Posição ${i + 1}</p><h2>${esc(nameOf(pid))}</h2></div><button id="tmSwap" class="button-secondary">Trocar Pokémon</button></div>
      <div class="tm-grid">
        <label>Alcunha<input class="pk-input" data-f="nick" maxlength="24" value="${esc(e.nick || '')}"></label>
        <label>Nível<input class="pk-input" data-f="level" type="number" inputmode="numeric" min="1" max="100" value="${e.level || ''}"></label>
        <label>Habilidade<input class="pk-input" data-f="ability" list="tmAbilities" maxlength="30" value="${esc(e.ability || '')}"></label>
        <label>Natureza<input class="pk-input" data-f="nature" list="tmNatures" maxlength="20" value="${esc(e.nature || '')}"></label>
        <label class="tm-wide">Item<input class="pk-input" data-f="item" maxlength="30" value="${esc(e.item || '')}"></label>
      </div>
      <p class="eyebrow">Golpes</p>
      <div class="tm-grid">${[0, 1, 2, 3].map(k => `<input class="pk-input" data-m="${k}" list="tmMoves" maxlength="30" placeholder="Golpe ${k + 1}" aria-label="Golpe ${k + 1}" value="${mv(k)}">`).join('')}</div>
      <label class="only"><input type="checkbox" data-f="shiny" ${e.shiny ? 'checked' : ''}> ✨ Shiny</label>
      <label>Notas<textarea class="pk-input" data-f="notes" rows="3" maxlength="500" placeholder="Onde o apanhaste, o que teve de especial…">${esc(e.notes || '')}</textarea></label>
      <datalist id="tmAbilities"></datalist><datalist id="tmMoves"></datalist><datalist id="tmNatures">${NATURES.map(n => `<option value="${n}">`).join('')}</datalist>
      <button id="tmClose" class="button-secondary">Fechar</button></section>`
  }
  function bindDetail(gameId, i, t) {
    const s = S(), pid = t[i], box = document.querySelector('.tm-detail')
    if (!box) return
    const onEdit = e => {
      const el = e.target, f = el.dataset.f, m = el.dataset.m
      if (f == null && m == null) return
      const x = entryFor(gameId, i, pid)
      if (m != null) x.moves[Number(m)] = el.value.trim()
      else if (f === 'level') {
        const n = Math.round(Number(el.value)); x.level = Number.isFinite(n) && n > 0 ? Math.min(100, n) : ''
        const slot = document.querySelector(`.slot[data-slot="${i}"]`)
        if (slot) {
          let lv = slot.querySelector('.slot-lv')
          if (x.level) { if (!lv) { lv = document.createElement('small'); lv.className = 'slot-lv'; slot.querySelector('.slot-name').after(lv) } lv.textContent = `Nv. ${x.level}` } else if (lv) lv.remove()
        }
      } else if (f === 'shiny') x.shiny = el.checked
      else x[f] = el.value.trim()
      if (!hasData(x)) delete teamInfoOf(gameId)[i]
      save()
    }
    box.addEventListener('input', onEdit); box.addEventListener('change', onEdit)
    on('tmSwap', 'click', () => { s.pick = true; ctx.render() })
    on('tmClose', 'click', () => { s.slot = null; s.pick = false; ctx.render() })
    loadPokeInfo(pid).then(inf => {
      if (!document.body.contains(box)) return
      document.getElementById('tmAbilities').innerHTML = inf.abilities.map(a => `<option value="${esc(a)}">`).join('')
      document.getElementById('tmMoves').innerHTML = inf.moves.map(a => `<option value="${esc(a)}">`).join('')
    })
    if (s.scroll) { s.scroll = false; setTimeout(() => { if (box.scrollIntoView) box.scrollIntoView({ behavior: 'smooth', block: 'start' }) }, 50) }
  }
  function gameInfoHtml(gameId) {
    const g = readGame(gameId)
    return `<details class="tm-game" ${g.done || g.hours || g.notes ? 'open' : ''}><summary>Dados do jogo</summary>
      <label class="only"><input type="checkbox" data-g="done" ${g.done ? 'checked' : ''}> Jogo completado</label>
      <div class="tm-grid">
        <label>Data em que completaste<input class="pk-input" type="date" data-g="doneAt" value="${esc(g.doneAt || '')}"></label>
        <label>Horas de jogo<input class="pk-input" type="number" inputmode="numeric" min="0" max="9999" data-g="hours" value="${g.hours || ''}"></label>
      </div>
      <label>Notas do jogo<textarea class="pk-input" data-g="notes" rows="3" maxlength="800" placeholder="Versão, dificuldade, momentos marcantes…">${esc(g.notes || '')}</textarea></label></details>`
  }
  function bindGameInfo(gameId) {
    const box = document.querySelector('.tm-game')
    if (!box) return
    const onEdit = e => {
      const k = e.target.dataset.g
      if (!k) return
      const d = D(); d.gameInfo ||= {}
      const g = (d.gameInfo[gameId] ||= {})
      if (k === 'done') {
        g.done = e.target.checked
        if (g.done && !g.doneAt) { g.doneAt = todayIso(); const di = box.querySelector('[data-g="doneAt"]'); if (di) di.value = g.doneAt }
      } else if (k === 'hours') { const n = Math.round(Number(e.target.value)); g.hours = n > 0 ? n : '' }
      else g[k] = e.target.value
      save()
    }
    box.addEventListener('input', onEdit); box.addEventListener('change', onEdit)
  }

  function renderTeamEdit() {
    if (!needDex('teamEdit')) return
    const s = S(), game = GAMES.find(g => g.id === s.gameId)
    if (!game) return go('team')
    const t = teamOf(game.id)
    const slots = t.map((id, i) => `<div class="slot ${s.slot === i ? 'sel' : ''}" data-slot="${i}">
        ${id ? `${art(id, 'slot-art')}<span class="slot-name">${esc(nameOf(id))}</span>${infoOf(game.id, i) && infoOf(game.id, i).level ? `<small class="slot-lv">Nv. ${infoOf(game.id, i).level}</small>` : ''}<button class="slot-x" data-clear="${i}" aria-label="Tirar">✕</button>` : '<span class="slot-plus">+</span><span class="slot-name muted">Escolher</span>'}</div>`).join('')
    const chips = `<button class="chip ${s.gen === 0 ? 'on' : ''}" data-gen="0">Todas</button>` + REGIONS.map(r => `<button class="chip ${s.gen === r.gen ? 'on' : ''}" data-gen="${r.gen}">${r.name}</button>`).join('')
    const showDetail = s.slot != null && Boolean(t[s.slot]) && !s.pick
    const picker = s.slot == null ? '<p class="hint">Toca num espaço para escolher um Pokémon ou para ver e editar os seus dados.</p>' : showDetail ? detailHtml(game.id, s.slot, t[s.slot]) : `
      <section class="picker"><p class="eyebrow">Posição ${s.slot + 1}</p>
        <input id="pkSearch" class="pk-input" type="search" placeholder="Pesquisar por nome ou número" value="${esc(s.search)}" autocomplete="off" />
        <div class="chips">${chips}</div><div id="pkResults"></div></section>`
    renderShell(`<div class="pk">${back('backTeams', 'Equipas')}${intro(game.gen ? `Geração ${game.gen} · ${REGIONS.find(r => r.gen === game.gen).name}` : 'Especial', esc(game.name), 'A tua equipa de 6.')}
      <div class="team-grid">${slots}</div>${picker}${gameInfoHtml(game.id)}</div>`, 'pokemon')
    on('backTeams', 'click', () => go('team'))
    root().querySelectorAll('[data-slot]').forEach(el => el.addEventListener('click', e => {
      const clear = e.target.closest('[data-clear]')
      if (clear) {
        const n = Number(clear.dataset.clear)
        if (infoOf(game.id, n) && !confirm('Tirar este Pokémon apaga também o nível, a habilidade e os restantes dados guardados. Continuar?')) return
        t[n] = 0; dropInfo(game.id, n)
        if (s.slot === n) { s.slot = null; s.pick = false }
        save(); return ctx.render()
      }
      const n = Number(el.dataset.slot)
      if (s.slot === n) { s.slot = null; s.pick = false } else { s.slot = n; s.pick = !t[n] }
      s.scroll = s.slot != null; ctx.render()
    }))
    bindGameInfo(game.id)
    if (s.slot == null) return
    if (showDetail) return bindDetail(game.id, s.slot, t)
    root().querySelectorAll('[data-gen]').forEach(b => b.addEventListener('click', () => { s.gen = Number(b.dataset.gen); s.limit = 60; ctx.render() }))
    const paint = () => {
      const q = s.search.trim().toLowerCase()
      const list = dex.filter(p => (s.gen === 0 || regionOf(p.id).gen === s.gen) && (!q || p.name.toLowerCase().includes(q) || String(p.id) === q || pad(p.id).includes(q)))
      const shown = list.slice(0, s.limit)
      document.getElementById('pkResults').innerHTML = `<div class="pk-grid">${shown.map(p => `<button class="pk-cell ${t.includes(p.id) ? 'taken' : ''}" data-pick="${p.id}" ${t.includes(p.id) ? 'disabled' : ''}>${sprite(p.id)}<small>${esc(p.name)}</small></button>`).join('')}</div>
        ${list.length > shown.length ? `<button id="pkMore" class="button-secondary">Mostrar mais (${list.length - shown.length})</button>` : ''}${list.length ? '' : '<p class="hint">Nenhum Pokémon encontrado.</p>'}`
      document.querySelectorAll('[data-pick]').forEach(b => b.addEventListener('click', () => { const id = Number(b.dataset.pick), prev = t[s.slot]
        if (prev && prev !== id && infoOf(game.id, s.slot) && !confirm('Mudar de Pokémon apaga o nível, a habilidade e os golpes guardados nesta posição. Continuar?')) return
        if (prev !== id) dropInfo(game.id, s.slot)
        t[s.slot] = id; s.pick = false; s.search = ''; save(); ctx.render() }))
      on('pkMore', 'click', () => { s.limit += 60; paint() })
    }
    if (s.scroll) { s.scroll = false; const pk = document.querySelector('.picker'); if (pk && pk.scrollIntoView) setTimeout(() => pk.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50) }
    document.getElementById('pkSearch').addEventListener('input', e => { s.search = e.target.value; s.limit = 60; paint() })
    paint()
  }

  /* ---------- classificar ---------- */
  const aspectsOf = () => D().aspects
  const ratingsOf = id => D().ratings[id] || {}
  const isComplete = id => aspectsOf().every(a => ratingsOf(id)[a.id])
  const ratedAny = id => aspectsOf().some(a => ratingsOf(id)[a.id])
  const listFor = region => dex.filter(p => !region || regionOf(p.id).gen === region).map(p => p.id)
  function pickNext(list, cur, only) {
    const i = Math.max(0, list.indexOf(cur))
    for (let k = 1; k <= list.length; k++) {
      const id = list[(i + k) % list.length]
      if (!only || !isComplete(id)) return id
    }
    return list[i]
  }
  // modo de navegação: "order" (por ordem numérica) ou "random" (sempre aleatório); fica guardado neste aparelho
  const MODE_KEY = 'rr-rate-mode'
  const readMode = () => { try { return localStorage.getItem(MODE_KEY) === 'random' ? 'random' : 'order' } catch { return 'order' } }
  const saveMode = m => { try { localStorage.setItem(MODE_KEY, m) } catch {} }
  function pickRandom(list, cur, only) {
    let pool = list.filter(id => id !== cur && (!only || !isComplete(id)))
    if (!pool.length) pool = list.filter(id => id !== cur)
    return pool.length ? pool[Math.floor(Math.random() * pool.length)] : cur
  }
  function renderRate() {
    if (!needDex('rate')) return
    const R = S().rate, d = D()
    R.mode ||= readMode()
    if (R.seg === 'favs') return renderFavs()
    const list = listFor(R.region)
    if (!list.includes(R.cur)) R.cur = list.find(id => !isComplete(id)) || list[0]
    const doneN = list.filter(isComplete).length
    const reg = regionOf(R.cur)
    const chips = `<button class="chip ${R.region === 0 ? 'on' : ''}" data-region="0">Todas</button>` + REGIONS.map(r => `<button class="chip ${R.region === r.gen ? 'on' : ''}" data-region="${r.gen}">${r.name}</button>`).join('')
    const stars = a => `<div class="aspect-row"><span>${esc(a.name)}</span><div class="stars" data-aspect="${a.id}">${[1, 2, 3, 4, 5].map(v => `<button class="star ${v <= (ratingsOf(R.cur)[a.id] || 0) ? 'lit' : ''}" data-v="${v}" aria-label="${v} estrelas">★</button>`).join('')}</div></div>`
    const manage = R.manage ? `<section class="section-block manage"><p class="eyebrow">Aspetos</p>
        ${d.aspects.map(a => `<div class="manage-row"><span>${esc(a.name)}</span><button class="button-secondary" data-delaspect="${a.id}">Remover</button></div>`).join('')}
        <form id="addAspect" class="manage-add"><input name="n" class="pk-input" placeholder="Novo aspeto (ex.: Voz, Shiny, Anime…)" maxlength="24" required /><button class="button-secondary">Adicionar</button></form></section>` : ''
    renderShell(`<div class="pk">${back('backHub', 'Pokémon')}${intro('Os teus gostos', 'Classificar', 'Dá estrelas a cada Pokémon. No fim, descobre os teus favoritos.')}
      <div class="seg"><button class="on" data-seg="rate">Classificar</button><button data-seg="favs">Favoritos</button></div>
      <div class="seg seg-sm" role="group" aria-label="Modo de navegação"><button class="${R.mode === 'order' ? 'on' : ''}" data-rmode="order">Por ordem</button><button class="${R.mode === 'random' ? 'on' : ''}" data-rmode="random">🎲 Aleatório</button></div>
      <div class="chips">${chips}</div>
      <p class="hint" id="rateProgress">${doneN}/${list.length} completos${R.region ? ' · ' + REGIONS.find(r => r.gen === R.region).name : ''}</p>
      <section class="rate-card"><img class="rate-art" src="${ART(R.cur)}" alt="${esc(nameOf(R.cur))}">
        <p class="rate-id">#${pad(R.cur)} · ${reg.name}</p><h2>${esc(nameOf(R.cur))}</h2>
        ${d.aspects.map(stars).join('')}</section>
      <div class="rate-nav ${R.mode === 'random' ? 'two' : ''}"><button id="prevP" class="button-secondary">← Anterior</button>${R.mode === 'random' ? '' : '<button id="randP" class="button-secondary" aria-label="Aleatório">🎲</button>'}<button id="nextP" class="primary-button">Seguinte →</button></div>
      <label class="only"><input type="checkbox" id="onlyNew" ${R.only ? 'checked' : ''}> Saltar os que já classifiquei</label>
      <form id="jumpForm" class="manage-add"><input name="q" class="pk-input" placeholder="Ir para um Pokémon (nome ou número)" value="${esc(R.jump)}" /><button class="button-secondary">Ir</button></form>
      <button id="toggleManage" class="text-button">${R.manage ? 'Fechar aspetos' : 'Gerir aspetos'}</button>${manage}</div>`, 'pokemon')
    on('backHub', 'click', () => go('pokemon'))
    root().querySelectorAll('[data-seg]').forEach(b => b.addEventListener('click', () => { R.seg = b.dataset.seg; ctx.render() }))
    root().querySelectorAll('[data-region]').forEach(b => b.addEventListener('click', () => { R.region = Number(b.dataset.region); R.cur = 0; ctx.render() }))
    // estrelas: atualizam sem recarregar a imagem
    root().querySelectorAll('.star').forEach(b => b.addEventListener('click', () => {
      const aspect = b.closest('.stars').dataset.aspect, v = Number(b.dataset.v)
      const r = (d.ratings[R.cur] ||= {})
      if (r[aspect] === v) delete r[aspect]; else r[aspect] = v
      if (!Object.keys(r).length) delete d.ratings[R.cur]
      save()
      b.closest('.stars').querySelectorAll('.star').forEach(x => x.classList.toggle('lit', Number(x.dataset.v) <= (r[aspect] || 0)))
      document.getElementById('rateProgress').textContent = `${list.filter(isComplete).length}/${list.length} completos${R.region ? ' · ' + REGIONS.find(x => x.gen === R.region).name : ''}`
    }))
    on('nextP', 'click', () => {
      R.hist ||= []
      if (R.mode === 'random') { R.hist.push(R.cur); if (R.hist.length > 50) R.hist.shift(); R.cur = pickRandom(list, R.cur, R.only) }
      else R.cur = pickNext(list, R.cur, R.only)
      ctx.render()
    })
    on('prevP', 'click', () => {
      R.hist ||= []
      if (R.mode === 'random') {
        let back = null
        while (R.hist.length && back == null) { const c = R.hist.pop(); if (list.includes(c)) back = c }
        if (back != null) { R.cur = back; return ctx.render() }
      }
      const i = list.indexOf(R.cur); R.cur = list[(i - 1 + list.length) % list.length]; ctx.render()
    })
    on('randP', 'click', () => { const pool = list.filter(id => !R.only || !isComplete(id)); const src = pool.length ? pool : list; R.cur = src[Math.floor(Math.random() * src.length)]; ctx.render() })
    on('onlyNew', 'change', e => { R.only = e.target.checked })
    root().querySelectorAll('[data-rmode]').forEach(b => b.addEventListener('click', () => { R.mode = b.dataset.rmode; R.hist = []; saveMode(R.mode); ctx.render() }))
    on('jumpForm', 'submit', e => {
      e.preventDefault()
      const q = String(new FormData(e.target).get('q')).trim().toLowerCase(); R.jump = q
      const hit = dex.find(p => p.name.toLowerCase() === q || String(p.id) === q) || dex.find(p => p.name.toLowerCase().includes(q))
      if (hit) { R.region = 0; R.cur = hit.id; R.jump = ''; ctx.render() }
    })
    on('toggleManage', 'click', () => { R.manage = !R.manage; ctx.render() })
    on('addAspect', 'submit', e => {
      e.preventDefault()
      const n = String(new FormData(e.target).get('n')).trim()
      if (n && !d.aspects.some(a => a.name.toLowerCase() === n.toLowerCase())) { d.aspects.push({ id: ctx.uid(), name: n }); save() }
      ctx.render()
    })
    root().querySelectorAll('[data-delaspect]').forEach(b => b.addEventListener('click', () => {
      if (d.aspects.length <= 1) return alert('Tem de ficar pelo menos um aspeto.')
      const a = d.aspects.find(x => x.id === b.dataset.delaspect)
      if (!confirm(`Remover "${a.name}" e todas as estrelas dadas a esse aspeto?`)) return
      d.aspects = d.aspects.filter(x => x.id !== a.id)
      for (const id of Object.keys(d.ratings)) { delete d.ratings[id][a.id]; if (!Object.keys(d.ratings[id]).length) delete d.ratings[id] }
      save(); ctx.render()
    }))
  }

  /* ---------- favoritos ---------- */
  function scoreOf(id, aspect) {
    const r = ratingsOf(id)
    if (aspect === 'all') { const v = aspectsOf().map(a => r[a.id]).filter(Boolean); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null }
    return r[aspect] || null
  }
  function ranking(aspect, region = 0) {
    return Object.keys(D().ratings).map(Number)
      .filter(id => !region || regionOf(id).gen === region)
      .map(id => ({ id, s: scoreOf(id, aspect), o: scoreOf(id, 'all') || 0 }))
      .filter(x => x.s != null)
      .sort((a, b) => b.s - a.s || b.o - a.o || a.id - b.id)
  }
  const fmt = n => (Number.isInteger(n) ? String(n) : n.toFixed(1))
  function renderFavs() {
    const R = S().rate, F = S().fav, d = D()
    if (F.aspect !== 'all' && !d.aspects.some(a => a.id === F.aspect)) F.aspect = 'all'
    const total = Object.keys(d.ratings).length
    const hall = d.aspects.map(a => ({ a, top: ranking(a.id)[0] })).filter(x => x.top)
    const aspectName = F.aspect === 'all' ? 'Geral' : d.aspects.find(a => a.id === F.aspect).name
    const rank = ranking(F.aspect)
    const row = (x, i) => `<div class="fav-row"><span class="fav-rank">${i + 1}</span>${sprite(x.id, 'fav-img')}<span class="fav-name">${esc(nameOf(x.id))}<small>${regionOf(x.id).name}</small></span><span class="fav-score">★ ${fmt(x.s)}</span></div>`
    const regionBlocks = REGIONS.map(r => {
      const top = ranking(F.aspect, r.gen).slice(0, 3)
      return top.length ? `<div class="fav-region"><p class="eyebrow">${r.name}</p><div class="fav-top3">${top.map(x => `<div class="fav-mini">${sprite(x.id, 'fav-img')}<strong>${esc(nameOf(x.id))}</strong><small>★ ${fmt(x.s)}</small></div>`).join('')}</div></div>` : ''
    }).join('')
    const chips = `<button class="chip ${F.aspect === 'all' ? 'on' : ''}" data-fav="all">Geral</button>` + d.aspects.map(a => `<button class="chip ${F.aspect === a.id ? 'on' : ''}" data-fav="${a.id}">${esc(a.name)}</button>`).join('')
    renderShell(`<div class="pk">${back('backHub', 'Pokémon')}${intro('Os teus gostos', 'Favoritos', total ? `Com base nos ${total} Pokémon que classificaste.` : '')}
      <div class="seg"><button data-seg="rate">Classificar</button><button class="on" data-seg="favs">Favoritos</button></div>
      ${total ? `
      ${hall.length ? `<section class="section-block"><p class="eyebrow">O favorito de cada aspeto</p><div class="hall">${hall.map(x => `<div class="hall-card">${art(x.top.id, 'hall-art')}<small>${esc(x.a.name)}</small><strong>${esc(nameOf(x.top.id))}</strong></div>`).join('')}</div></section>` : ''}
      <section class="section-block"><p class="eyebrow">Ver por aspeto</p><div class="chips">${chips}</div>
        <h2 class="fav-title">Top 10 · ${esc(aspectName)}</h2>${rank.slice(0, 10).map(row).join('') || '<p class="hint">Ainda ninguém tem estrelas neste aspeto.</p>'}</section>
      <section class="section-block"><p class="eyebrow">Por região · ${esc(aspectName)}</p>${regionBlocks || '<p class="hint">Classifica Pokémon para veres os favoritos por região.</p>'}</section>`
      : '<div class="empty-card"><strong>Ainda não há favoritos</strong><p>Classifica alguns Pokémon e volta aqui.</p><button id="goRate" class="primary-button">Começar a classificar</button></div>'}</div>`, 'pokemon')
    on('backHub', 'click', () => go('pokemon'))
    on('goRate', 'click', () => { R.seg = 'rate'; ctx.render() })
    root().querySelectorAll('[data-seg]').forEach(b => b.addEventListener('click', () => { R.seg = b.dataset.seg; ctx.render() }))
    root().querySelectorAll('[data-fav]').forEach(b => b.addEventListener('click', () => { F.aspect = b.dataset.fav; ctx.render() }))
  }

  return {
    render(page) {
      if (page === 'pokemon') return renderHub()
      if (page === 'team') return renderTeams()
      if (page === 'teamEdit') return renderTeamEdit()
      if (page === 'rate') return renderRate()
    }
  }
}
