// Raptor Rips · separador Pessoal: objetivos, itens pessoais, gastos anuais e orçamentos (viagens, etc.)
// Os dados ficam em data.goals, data.stuff, data.yearly e data.trips (sincronizados com a conta, como o resto).
const PERIODS = [['week', 'Semanal'], ['month', 'Mensal'], ['year', 'Anual']]
const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
const eur = v => new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(v || 0)
const iso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const fmtDate = v => (v ? new Date(`${v}T12:00:00`).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short', year: 'numeric' }) : '')
const num = v => { const n = Number(String(v).replace(/\s|€/g, '').replace(',', '.')); return Number.isFinite(n) ? n : NaN }
const sum = (list, key) => list.reduce((n, x) => n + (Number(x[key]) || 0), 0)
const CYCLES = [['month', 'Mensal'], ['year', 'Anual'], ['week', 'Semanal']]
const perMonth = s => (s.cycle === 'year' ? s.price / 12 : s.cycle === 'week' ? s.price * 52 / 12 : s.price)
// próximo pagamento: avança a data guardada, ciclo a ciclo, até chegar a hoje ou ao futuro
function nextDue(s) {
  if (!s.next) return ''
  const [y0, m0, d0] = s.next.split('-').map(Number), t = iso()
  let i = 0, cur = s.next
  while (cur < t && i < 2000) {
    i++
    if (s.cycle === 'week') cur = iso(new Date(y0, m0 - 1, d0 + 7 * i))
    else {
      const total = s.cycle === 'year' ? (m0 - 1) + 12 * i : (m0 - 1) + i
      const y = y0 + Math.floor(total / 12), m = ((total % 12) + 12) % 12
      cur = iso(new Date(y, m, Math.min(d0, new Date(y, m + 1, 0).getDate())))
    }
  }
  return cur
}

export function createPessoal(ctx) {
  const { renderShell, esc, save, view, uid } = ctx
  const D = () => {
    const d = ctx.getData()
    d.goals ||= []; d.stuff ||= { cats: [] }; d.stuff.cats ||= []; d.yearly ||= []; d.trips ||= []; d.subs ||= []
    return d
  }
  const S = () => (view.ps ||= { seg: 'goals', gper: 'all', cat: null, year: new Date().getFullYear(), trip: null })

  /* ---------- objetivos ---------- */
  const MONTHS_FULL = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']
  const fmtN = n => String(Math.round(n * 100) / 100).replace('.', ',')
  const parseIso = v => new Date(`${v}T12:00:00`)
  const shortDate = x => `${x.getDate()} ${MONTHS[x.getMonth()].toLowerCase()}`
  const PER = { week: ['semana', 'semanas'], month: ['mês', 'meses'], year: ['ano', 'anos'] }
  // os períodos seguidos de um objetivo repetido: semanas (seg a dom), meses ou anos inteiros, a partir da data escolhida
  function periodsFrom(startIso, period, n) {
    const base = parseIso(startIso || iso()), out = []
    for (let i = 0; i < n; i++) {
      let a, z, label
      if (period === 'month') { a = new Date(base.getFullYear(), base.getMonth() + i, 1, 12); z = new Date(a.getFullYear(), a.getMonth() + 1, 0, 12); label = `${MONTHS_FULL[a.getMonth()]} ${a.getFullYear()}` }
      else if (period === 'year') { a = new Date(base.getFullYear() + i, 0, 1, 12); z = new Date(a.getFullYear(), 11, 31, 12); label = String(a.getFullYear()) }
      else { a = new Date(base.getFullYear(), base.getMonth(), base.getDate() - ((base.getDay() + 6) % 7) + 7 * i, 12); z = new Date(a.getFullYear(), a.getMonth(), a.getDate() + 6, 12); label = `Semana de ${shortDate(a)} a ${shortDate(z)}` }
      out.push({ start: iso(a), due: iso(z), label })
    }
    return out
  }
  const isNow = g => Boolean(g.start && g.due && g.start <= iso() && iso() <= g.due)
  // guarda o progresso e marca como conseguido (com a data de hoje) quando chega à quantidade
  function setProgress(g, n) {
    g.progress = Math.max(0, Math.round(n * 100) / 100)
    if (g.progress >= g.target) { if (!g.done) { g.done = true; g.doneAt = iso() } } else if (g.done) { g.done = false; g.doneAt = '' }
  }
  function goalsHtml(d, s) {
    const lab = p => (PERIODS.find(x => x[0] === p) || [0, ''])[1]
    const list = d.goals.filter(g => s.gper === 'all' || g.period === s.gper)
    // os objetivos repetidos (mesma série) ficam juntos num só cartão
    const groups = [], bySeries = new Map()
    for (const g of list) {
      if (!g.seriesId) { groups.push({ single: g }); continue }
      let gr = bySeries.get(g.seriesId)
      if (!gr) { gr = { items: [] }; bySeries.set(g.seriesId, gr); groups.push(gr) }
      gr.items.push(g)
    }
    groups.forEach(gr => { if (gr.items) gr.items.sort((x, y) => String(x.start).localeCompare(String(y.start))) })
    const isDone = gr => (gr.single ? Boolean(gr.single.done) : gr.items.every(x => x.done))
    const lastDone = gr => (gr.single ? String(gr.single.doneAt || '') : gr.items.map(x => String(x.doneAt || '')).sort().pop())
    const open = groups.filter(gr => !isDone(gr))
    const done = groups.filter(isDone).sort((x, y) => lastDone(y).localeCompare(lastDone(x)))
    const progressHtml = g => {
      if (!(g.target > 0)) return ''
      const p = Number(g.progress) || 0, pct = Math.min(100, Math.round(p / g.target * 100))
      return `<span class="ps-prog"><i style="width:${pct}%"></i></span>
        <span class="ps-count"><button type="button" data-a="gdec" data-id="${g.id}" aria-label="Menos um">−</button><button type="button" class="ps-num" data-a="gset" data-id="${g.id}" title="Escrever o valor">${fmtN(p)}/${fmtN(g.target)}${g.unit ? ' ' + esc(g.unit) : ''}</button><button type="button" data-a="ginc" data-id="${g.id}" aria-label="Mais um">+</button></span>`
    }
    const row = (g, inSeries) => {
      const bits = inSeries ? [isNow(g) && !g.done ? 'Agora' : ''] : [lab(g.period), g.due && !g.done ? 'prazo ' + fmtDate(g.due) : '']
      const when = g.done ? `conseguido a <input type="date" class="ps-date" data-doneat="${g.id}" value="${esc(g.doneAt || '')}" aria-label="Data em que foi conseguido">` : ''
      return `<div class="ps-row ${g.done ? 'is-done' : ''} ${inSeries && isNow(g) && !g.done ? 'is-now' : ''}">
        <button class="note-check ${g.done ? 'is-done' : ''}" data-a="gtoggle" data-id="${g.id}" aria-pressed="${Boolean(g.done)}" aria-label="${g.done ? 'Reabrir objetivo' : 'Marcar como conseguido'}">${g.done ? '✓' : ''}</button>
        <span class="ps-main"><strong>${esc(inSeries ? g.label : g.title)}</strong>
          <small>${[...bits.filter(Boolean), when].filter(Boolean).join(' · ')}</small>${progressHtml(g)}</span>
        ${inSeries ? '' : `<button class="note-delete" data-a="gdel" data-id="${g.id}" aria-label="Apagar objetivo">×</button>`}</div>`
    }
    const seriesHtml = gr => {
      const it = gr.items, first = it[0], n = it.length, doneN = it.filter(x => x.done).length
      const cur = it.find(isNow) || it.find(x => !x.done) || it[n - 1], per = PER[first.period] || ['período', 'períodos']
      const sumP = it.reduce((t, x) => t + (Number(x.progress) || 0), 0)
      const what = first.target > 0 ? `${fmtN(first.target)}${first.unit ? ' ' + esc(first.unit) : ''} por ${per[0]}` : lab(first.period)
      const total = first.target > 0 ? ` · total ${fmtN(sumP)}/${fmtN(first.target * n)}${first.unit ? ' ' + esc(first.unit) : ''}` : ''
      return `<section class="ps-series ${doneN === n ? 'is-done' : ''}">
        <div class="ps-series-head"><span class="ps-main"><strong>${esc(first.title)}</strong><small>${what} · ${n} ${per[1]} · ${doneN}/${n} cumpridos${total}</small></span>
          <button class="note-delete" data-a="gsdel" data-id="${first.seriesId}" aria-label="Apagar objetivo repetido">×</button></div>
        ${doneN < n ? row(cur, true) : ''}
        <details class="ps-details"><summary>Ver os ${n} ${per[1]}</summary>${it.map(x => row(x, true)).join('')}</details></section>`
    }
    const show = gr => (gr.single ? row(gr.single, false) : seriesHtml(gr))
    const chips = [['all', 'Todos'], ...PERIODS].map(([k, n]) => `<button class="chip ${s.gper === k ? 'on' : ''}" data-a="gper" data-id="${k}">${n}</button>`).join('')
    return `<div class="chips">${chips}</div>
      <form class="ps-form" data-form="gadd">
        <input class="pk-input" name="title" placeholder="Novo objetivo (ex.: ler livros)" maxlength="120" required>
        <div class="ps-two"><select class="pk-input" name="period" aria-label="Período">${PERIODS.map(([k, n]) => `<option value="${k}" ${k === (s.gper === 'all' ? 'month' : s.gper) ? 'selected' : ''}>${n}</option>`).join('')}</select>
          <input class="pk-input" name="target" inputmode="decimal" placeholder="Quantidade (ex.: 10)" aria-label="Quantidade a atingir (opcional)"></div>
        <div class="ps-two"><input class="pk-input" name="unit" maxlength="20" placeholder="Unidade (ex.: livros)" aria-label="Unidade (opcional)">
          <input class="pk-input" name="due" type="date" aria-label="Prazo (opcional)"></div>
        <details class="ps-repeat"><summary>Repetir em vários períodos (ex.: 12 meses)</summary>
          <div class="ps-two"><label>Repetir em<input class="pk-input" name="repeat" type="number" inputmode="numeric" min="1" max="120" value="1"></label>
            <label>A partir de<input class="pk-input" name="start" type="date" value="${iso()}"></label></div>
          <p class="hint">Cria o mesmo objetivo em cada período seguido. Exemplo: “Mensal”, quantidade 2, unidade “livros”, repetir em 12 → “ler 2 livros” aparece nos próximos 12 meses, cada um com a sua contagem. Quando repetes, o prazo é o fim de cada período.</p>
        </details>
        <button class="primary-button">Adicionar objetivo <span>+</span></button></form>
      <p class="hint">${done.length} de ${groups.length} conseguidos</p>
      ${open.length ? open.map(show).join('') : '<p class="empty-inline">Sem objetivos por cumprir. Cria o primeiro!</p>'}
      ${done.length ? `<details class="ps-details" open><summary>Conseguidos (${done.length})</summary>${done.map(show).join('')}</details>` : ''}`
  }

  /* ---------- itens pessoais por categoria ---------- */
  function stuffHtml(d, s) {
    const cats = d.stuff.cats
    const cat = cats.find(c => c.id === s.cat) || cats[0] || null
    const all = cats.flatMap(c => c.items)
    const chips = cats.map(c => `<button class="chip ${cat && c.id === cat.id ? 'on' : ''}" data-a="cat" data-id="${c.id}">${esc(c.name)}</button>`).join('')
    const row = it => `<div class="ps-row"><span class="ps-main"><strong>${esc(it.name)}</strong><small>${it.date ? 'Comprado a ' + fmtDate(it.date) : 'Sem data'}</small></span>
      <strong class="ps-money">${eur(it.price)}</strong>
      <button class="note-edit" data-a="iedit" data-id="${it.id}" aria-label="Editar item">✎</button>
      <button class="note-delete" data-a="idel" data-id="${it.id}" aria-label="Apagar item">×</button></div>`
    return `<div class="collection-value"><span>Valor total dos teus itens</span><strong>${eur(sum(all, 'price'))}</strong><small>${all.length} ${all.length === 1 ? 'item' : 'itens'} em ${cats.length} ${cats.length === 1 ? 'categoria' : 'categorias'}</small></div>
      <form class="ps-form" data-form="cadd"><div class="ps-two ps-grow"><input class="pk-input" name="name" placeholder="Nova categoria (ex.: Setup)" maxlength="40" required><button class="button-secondary">Criar</button></div></form>
      ${cats.length ? `<div class="chips">${chips}</div>` : '<p class="empty-inline">Cria uma categoria para começares (por exemplo: Setup, Pop Figures).</p>'}
      ${cat ? `<section class="section-block ps-cat"><div class="section-heading"><div><p class="eyebrow">Categoria</p><h2>${esc(cat.name)}</h2></div><strong class="ps-money">${eur(sum(cat.items, 'price'))}</strong></div>
        <div class="ps-actions"><button class="text-button" data-a="cren" data-id="${cat.id}">Renomear</button><button class="text-button" data-a="cdel" data-id="${cat.id}">Apagar categoria</button></div>
        <form class="ps-form" data-form="iadd">
          <input class="pk-input" name="name" placeholder="Nome do item" maxlength="80" required>
          <div class="ps-two"><input class="pk-input" name="price" inputmode="decimal" placeholder="Preço em €" required><input class="pk-input" name="date" type="date" value="${iso()}" aria-label="Data de aquisição"></div>
          <button class="primary-button">Adicionar item <span>+</span></button></form>
        ${cat.items.length ? [...cat.items].sort((a, b) => String(b.date).localeCompare(String(a.date))).map(row).join('') : '<p class="empty-inline">Ainda não há itens nesta categoria.</p>'}</section>` : ''}`
  }

  /* ---------- gastos anuais ---------- */
  function yearHtml(d, s) {
    const yearOf = e => Number(String(e.date).slice(0, 4))
    const years = [...new Set([new Date().getFullYear(), s.year, ...d.yearly.map(yearOf)])].filter(Boolean).sort((a, b) => b - a)
    const list = d.yearly.filter(e => yearOf(e) === s.year).sort((a, b) => String(b.date).localeCompare(String(a.date)))
    const months = Array.from({ length: 12 }, (_, m) => sum(list.filter(e => Number(String(e.date).slice(5, 7)) === m + 1), 'amount'))
    const top = Math.max(...months, 1)
    const row = e => `<div class="ps-row"><span class="ps-main"><strong>${esc(e.desc)}</strong><small>${fmtDate(e.date)}${e.cat ? ' · ' + esc(e.cat) : ''}</small></span>
      <strong class="ps-money">${eur(e.amount)}</strong><button class="note-delete" data-a="edel" data-id="${e.id}" aria-label="Apagar gasto">×</button></div>`
    const cats = [...new Set(d.yearly.map(e => e.cat).filter(Boolean))]
    return `<div class="chips">${years.map(y => `<button class="chip ${y === s.year ? 'on' : ''}" data-a="year" data-id="${y}">${y}</button>`).join('')}</div>
      <div class="collection-value"><span>Gastos em ${s.year}</span><strong>${eur(sum(list, 'amount'))}</strong><small>${list.length} ${list.length === 1 ? 'registo' : 'registos'}</small></div>
      <div class="ps-bars" role="img" aria-label="Gastos por mês em ${s.year}">${months.map((v, m) => `<div class="ps-bar" title="${MONTHS[m]}: ${eur(v)}"><i style="height:${Math.round(v / top * 100)}%"></i><small>${MONTHS[m]}</small></div>`).join('')}</div>
      <form class="ps-form" data-form="eadd">
        <input class="pk-input" name="desc" placeholder="O que foi? (ex.: seguro do carro)" maxlength="80" required>
        <div class="ps-two"><input class="pk-input" name="amount" inputmode="decimal" placeholder="Valor em €" required><input class="pk-input" name="date" type="date" value="${s.year === new Date().getFullYear() ? iso() : s.year + '-01-01'}" aria-label="Data"></div>
        <input class="pk-input" name="cat" list="psCats" placeholder="Categoria (opcional)" maxlength="30"><datalist id="psCats">${cats.map(c => `<option value="${esc(c)}">`).join('')}</datalist>
        <button class="primary-button">Registar gasto <span>+</span></button></form>
      ${list.length ? list.map(row).join('') : '<p class="empty-inline">Sem gastos registados neste ano.</p>'}`
  }

  /* ---------- orçamentos (viagens e outros projetos) ---------- */
  function tripsHtml(d, s) {
    const trip = d.trips.find(t => t.id === s.trip)
    if (!trip) {
      return `<form class="ps-form" data-form="tadd"><input class="pk-input" name="name" placeholder="Novo orçamento (ex.: Viagem a Itália)" maxlength="60" required>
          <input class="pk-input" name="budget" inputmode="decimal" placeholder="Orçamento total em € (opcional)">
          <button class="primary-button">Criar orçamento <span>+</span></button></form>
        ${d.trips.length ? d.trips.map(t => {
          const spent = sum(t.entries, 'amount'), pct = t.budget > 0 ? Math.min(100, Math.round(spent / t.budget * 100)) : 0
          return `<button class="binder ps-trip" data-a="trip" data-id="${t.id}"><span class="binder-topline"><strong>${esc(t.name)}</strong><span class="binder-arrow">↗</span></span>
            <span class="binder-meta">${eur(spent)}${t.budget > 0 ? ' de ' + eur(t.budget) : ' gastos'}</span>${t.budget > 0 ? `<span class="bar"><i style="width:${pct}%"></i></span>` : ''}</button>`
        }).join('') : '<p class="empty-inline">Ainda não tens nenhum orçamento.</p>'}`
    }
    const spent = sum(trip.entries, 'amount'), left = (trip.budget || 0) - spent, over = trip.budget > 0 && left < 0
    const pct = trip.budget > 0 ? Math.min(100, Math.round(spent / trip.budget * 100)) : 0
    const row = e => `<div class="ps-row"><span class="ps-main"><strong>${esc(e.desc)}</strong><small>${fmtDate(e.date)}${e.cat ? ' · ' + esc(e.cat) : ''}</small></span>
      <strong class="ps-money">${eur(e.amount)}</strong><button class="note-delete" data-a="xdel" data-id="${e.id}" aria-label="Apagar gasto">×</button></div>`
    const cats = [...new Set(trip.entries.map(e => e.cat).filter(Boolean))]
    const byCat = cats.map(c => `${esc(c)}: ${eur(sum(trip.entries.filter(e => e.cat === c), 'amount'))}`).join(' · ')
    return `<button class="back-button" data-a="tripback">← Todos os orçamentos</button>
      <div class="collection-value"><span>${esc(trip.name)}</span><strong>${eur(spent)}</strong>
        <small>${trip.budget > 0 ? (over ? `Passaste ${eur(-left)} do orçamento de ${eur(trip.budget)}` : `Restam ${eur(left)} de ${eur(trip.budget)}`) : 'Sem orçamento definido'}</small></div>
      ${trip.budget > 0 ? `<div class="bar ${over ? 'ps-over' : ''}"><i style="width:${pct}%"></i></div>` : ''}
      ${byCat ? `<p class="hint">${byCat}</p>` : ''}
      <form class="ps-form" data-form="xadd"><input class="pk-input" name="desc" placeholder="Gasto (ex.: voos)" maxlength="80" required>
        <div class="ps-two"><input class="pk-input" name="amount" inputmode="decimal" placeholder="Valor em €" required><input class="pk-input" name="date" type="date" value="${iso()}" aria-label="Data"></div>
        <input class="pk-input" name="cat" list="psTripCats" placeholder="Categoria (ex.: Alojamento)" maxlength="30"><datalist id="psTripCats">${cats.map(c => `<option value="${esc(c)}">`).join('')}</datalist>
        <button class="primary-button">Adicionar gasto <span>+</span></button></form>
      ${trip.entries.length ? [...trip.entries].sort((a, b) => String(b.date).localeCompare(String(a.date))).map(row).join('') : '<p class="empty-inline">Ainda não há gastos neste orçamento.</p>'}
      <div class="ps-actions"><button class="text-button" data-a="tren" data-id="${trip.id}">Renomear / mudar orçamento</button><button class="text-button" data-a="tdel" data-id="${trip.id}">Apagar orçamento</button></div>`
  }

  /* ---------- subscrições (Netflix, Spotify…) ---------- */
  function subsHtml(d) {
    const active = d.subs.filter(x => x.active !== false).sort((a, b) => nextDue(a).localeCompare(nextDue(b)))
    const paused = d.subs.filter(x => x.active === false)
    const month = active.reduce((n, x) => n + perMonth(x), 0)
    const lab = c => (CYCLES.find(x => x[0] === c) || [0, ''])[1].toLowerCase()
    const row = x => {
      const due = nextDue(x), days = due ? Math.round((new Date(`${due}T12:00:00`) - new Date(`${iso()}T12:00:00`)) / 864e5) : null
      const when = x.active === false ? 'Em pausa' : due ? `Próximo pagamento ${fmtDate(due)}${days === 0 ? ' · hoje' : days === 1 ? ' · amanhã' : days <= 7 ? ` · daqui a ${days} dias` : ''}` : 'Sem data de pagamento'
      return `<div class="ps-row ${x.active === false ? 'is-done' : ''}"><span class="ps-main"><strong>${esc(x.name)}</strong><small>${lab(x.cycle)}${x.cat ? ' · ' + esc(x.cat) : ''} · ${when}</small></span>
        <strong class="ps-money">${eur(x.price)}</strong>
        <button class="note-edit" data-a="sedit" data-id="${x.id}" aria-label="Editar subscrição">✎</button>
        <button class="note-edit" data-a="stoggle" data-id="${x.id}" aria-label="${x.active === false ? 'Retomar' : 'Pausar'} subscrição" title="${x.active === false ? 'Retomar' : 'Pausar'}">${x.active === false ? '▶' : '⏸'}</button>
        <button class="note-delete" data-a="sdel" data-id="${x.id}" aria-label="Apagar subscrição">×</button></div>`
    }
    const cats = [...new Set(d.subs.map(x => x.cat).filter(Boolean))]
    return `<div class="collection-value"><span>Gastas por mês em subscrições</span><strong>${eur(month)}</strong><small>${eur(month * 12)} por ano · ${active.length} ${active.length === 1 ? 'ativa' : 'ativas'}</small></div>
      <form class="ps-form" data-form="sadd"><input class="pk-input" name="name" placeholder="Nome (ex.: Netflix, Spotify)" maxlength="60" required>
        <div class="ps-two"><input class="pk-input" name="price" inputmode="decimal" placeholder="Preço em €" required>
          <select class="pk-input" name="cycle" aria-label="Ciclo de pagamento">${CYCLES.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></div>
        <div class="ps-two"><input class="pk-input" name="next" type="date" value="${iso()}" aria-label="Data do próximo pagamento">
          <input class="pk-input" name="cat" list="psSubCats" placeholder="Categoria (opcional)" maxlength="30"></div>
        <datalist id="psSubCats">${cats.map(c => `<option value="${esc(c)}">`).join('')}</datalist>
        <p class="hint">Indica a data de um pagamento (o próximo ou um passado). A app calcula os seguintes.</p>
        <button class="primary-button">Adicionar subscrição <span>+</span></button></form>
      ${active.length ? active.map(row).join('') : '<p class="empty-inline">Ainda não tens subscrições ativas.</p>'}
      ${paused.length ? `<details class="ps-details"><summary>Em pausa (${paused.length})</summary>${paused.map(row).join('')}</details>` : ''}`
  }

  /* ---------- ecrã ---------- */
  function render() {
    const d = D(), s = S()
    const segs = [['goals', 'Objetivos'], ['stuff', 'Itens'], ['year', 'Gastos'], ['subs', 'Subscrições'], ['trips', 'Orçamentos']]
    const body = { goals: goalsHtml, stuff: stuffHtml, year: yearHtml, subs: subsHtml, trips: tripsHtml }[s.seg](d, s)
    renderShell(`<div class="pk ps"><section class="page-intro"><p class="eyebrow">Só para ti</p><h1>Pessoal</h1><p>Objetivos, itens, gastos, subscrições e orçamentos.</p></section>
      <div class="seg ps-seg" role="tablist" style="grid-template-columns:repeat(auto-fit,minmax(108px,1fr))">${segs.map(([k, n]) => `<button role="tab" aria-selected="${s.seg === k}" class="${s.seg === k ? 'on' : ''}" data-a="seg" data-id="${k}">${n}</button>`).join('')}</div>
      ${body}</div>`, 'pessoal')
    const root = document.querySelector('.ps')
    root.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (t) act(t.dataset.a, t.dataset.id) })
    root.addEventListener('change', e => {
      const el = e.target.closest('[data-doneat]'); if (!el) return
      const g = d.goals.find(x => x.id === el.dataset.doneat)
      if (g && el.value) { g.doneAt = el.value; save(); render() }
    })
    root.addEventListener('submit', e => {
      e.preventDefault()
      const f = e.target.closest('[data-form]'); if (f && submit(f.dataset.form, new FormData(f))) render()
    })
  }

  function submit(kind, f) {
    const d = D(), s = S()
    const txt = k => String(f.get(k) || '').trim()
    if (kind === 'gadd') {
      const target = txt('target') ? num(txt('target')) : 0
      if (!(target >= 0)) { alert('A quantidade tem de ser um número (ex.: 10).'); return false }
      const rep = Math.max(1, Math.min(120, Math.round(Number(txt('repeat')) || 1)))
      const base = { title: txt('title'), period: txt('period'), done: false, doneAt: '', ...(target > 0 ? { target, progress: 0, unit: txt('unit') } : {}) }
      if (rep > 1) {
        const sid = uid()
        d.goals.unshift(...periodsFrom(txt('start') || iso(), base.period, rep).map(p => ({ id: uid(), ...base, seriesId: sid, start: p.start, due: p.due, label: p.label })))
      } else d.goals.unshift({ id: uid(), ...base, due: txt('due') })
    } else if (kind === 'cadd') {
      const name = txt('name')
      if (d.stuff.cats.some(c => c.name.toLowerCase() === name.toLowerCase())) { alert('Já tens uma categoria com esse nome.'); return false }
      const c = { id: uid(), name, items: [] }; d.stuff.cats.push(c); s.cat = c.id
    } else if (kind === 'iadd') {
      const cat = d.stuff.cats.find(c => c.id === s.cat) || d.stuff.cats[0]; const price = num(txt('price'))
      if (!cat) return false
      if (!(price >= 0)) { alert('Escreve o preço em euros (ex.: 49,90).'); return false }
      cat.items.push({ id: uid(), name: txt('name'), price, date: txt('date') })
    } else if (kind === 'eadd') {
      const amount = num(txt('amount'))
      if (!(amount >= 0)) { alert('Escreve o valor em euros (ex.: 120,50).'); return false }
      const date = txt('date') || iso(); d.yearly.push({ id: uid(), desc: txt('desc'), amount, date, cat: txt('cat') }); s.year = Number(date.slice(0, 4))
    } else if (kind === 'sadd') {
      const price = num(txt('price'))
      if (!(price >= 0)) { alert('Escreve o preço em euros (ex.: 7,99).'); return false }
      d.subs.push({ id: uid(), name: txt('name'), price, cycle: txt('cycle') || 'month', next: txt('next') || iso(), cat: txt('cat'), active: true })
    } else if (kind === 'tadd') {
      const b = txt('budget') ? num(txt('budget')) : 0
      if (!(b >= 0)) { alert('O orçamento tem de ser um valor em euros.'); return false }
      const t = { id: uid(), name: txt('name'), budget: b, entries: [] }; d.trips.unshift(t); s.trip = t.id
    } else if (kind === 'xadd') {
      const t = d.trips.find(x => x.id === s.trip); const amount = num(txt('amount'))
      if (!t) return false
      if (!(amount >= 0)) { alert('Escreve o valor em euros (ex.: 85).'); return false }
      t.entries.push({ id: uid(), desc: txt('desc'), amount, date: txt('date') || iso(), cat: txt('cat') })
    } else return false
    save(); return true
  }

  function act(a, id) {
    const d = D(), s = S()
    if (a === 'seg') { s.seg = id; s.trip = null }
    else if (a === 'gper') s.gper = id
    else if (a === 'gtoggle') {
      const g = d.goals.find(x => x.id === id)
      if (g) {
        g.done = !g.done; g.doneAt = g.done ? iso() : ''
        if (g.target > 0) { const p = Number(g.progress) || 0; if (g.done) g.progress = Math.max(p, g.target); else if (p >= g.target) g.progress = Math.max(0, g.target - 1) }
        save()
      }
    }
    else if (a === 'ginc' || a === 'gdec') { const g = d.goals.find(x => x.id === id); if (g && g.target > 0) { setProgress(g, (Number(g.progress) || 0) + (a === 'ginc' ? 1 : -1)); save() } }
    else if (a === 'gset') {
      const g = d.goals.find(x => x.id === id); if (!g || !(g.target > 0)) return
      const v = prompt(`Quanto já tens? (objetivo: ${fmtN(g.target)}${g.unit ? ' ' + g.unit : ''})`, fmtN(Number(g.progress) || 0)); if (v === null) return
      const n = num(v); if (!(n >= 0)) return alert('Escreve um número (ex.: 3).')
      setProgress(g, n); save()
    }
    else if (a === 'gsdel') {
      const rows = d.goals.filter(x => x.seriesId === id); if (!rows.length) return
      if (!confirm(`Apagar "${rows[0].title}" e todos os ${rows.length} períodos?`)) return
      d.goals = d.goals.filter(x => x.seriesId !== id); save()
    }
    else if (a === 'gdel') { if (!confirm('Apagar este objetivo?')) return; d.goals = d.goals.filter(x => x.id !== id); save() }
    else if (a === 'cat') s.cat = id
    else if (a === 'cren') {
      const c = d.stuff.cats.find(x => x.id === id), n = (prompt('Novo nome da categoria:', c.name) || '').trim()
      if (!n) return; c.name = n; save()
    } else if (a === 'cdel') {
      const c = d.stuff.cats.find(x => x.id === id)
      if (!confirm(`Apagar a categoria "${c.name}"${c.items.length ? ` e os ${c.items.length} item(ns) lá dentro` : ''}?`)) return
      d.stuff.cats = d.stuff.cats.filter(x => x.id !== id); s.cat = null; save()
    } else if (a === 'idel') {
      if (!confirm('Apagar este item?')) return
      d.stuff.cats.forEach(c => { c.items = c.items.filter(x => x.id !== id) }); save()
    } else if (a === 'iedit') {
      const it = d.stuff.cats.flatMap(c => c.items).find(x => x.id === id); if (!it) return
      const name = prompt('Nome do item:', it.name); if (name === null) return
      const price = num(prompt('Preço em € :', String(it.price).replace('.', ',')) ?? ''); if (!(price >= 0)) return alert('Preço inválido.')
      const date = prompt('Data de aquisição (AAAA-MM-DD):', it.date || ''); if (date === null) return
      Object.assign(it, { name: name.trim() || it.name, price, date: /^\d{4}-\d{2}-\d{2}$/.test(date.trim()) ? date.trim() : it.date }); save()
    } else if (a === 'year') s.year = Number(id)
    else if (a === 'edel') { if (!confirm('Apagar este gasto?')) return; d.yearly = d.yearly.filter(x => x.id !== id); save() }
    else if (a === 'stoggle') { const x = d.subs.find(v => v.id === id); if (x) { x.active = x.active === false; save() } }
    else if (a === 'sdel') { if (!confirm('Apagar esta subscrição?')) return; d.subs = d.subs.filter(x => x.id !== id); save() }
    else if (a === 'sedit') {
      const x = d.subs.find(v => v.id === id); if (!x) return
      const name = prompt('Nome:', x.name); if (name === null) return
      const price = num(prompt('Preço em €:', String(x.price).replace('.', ',')) ?? ''); if (!(price >= 0)) return alert('Preço inválido.')
      const next = prompt('Data de um pagamento (AAAA-MM-DD):', x.next || ''); if (next === null) return
      Object.assign(x, { name: name.trim() || x.name, price, next: /^\d{4}-\d{2}-\d{2}$/.test(next.trim()) ? next.trim() : x.next }); save()
    }
    else if (a === 'trip') s.trip = id
    else if (a === 'tripback') s.trip = null
    else if (a === 'tren') {
      const t = d.trips.find(x => x.id === id), n = prompt('Nome:', t.name); if (n === null) return
      const b = prompt('Orçamento total em € (0 = sem orçamento):', String(t.budget || 0).replace('.', ',')); if (b === null) return
      if (!(num(b) >= 0)) return alert('Valor inválido.')
      t.name = n.trim() || t.name; t.budget = num(b); save()
    } else if (a === 'tdel') {
      const t = d.trips.find(x => x.id === id)
      if (!confirm(`Apagar "${t.name}" e todos os seus gastos?`)) return
      d.trips = d.trips.filter(x => x.id !== id); s.trip = null; save()
    } else if (a === 'xdel') {
      const t = d.trips.find(x => x.id === s.trip); if (!t || !confirm('Apagar este gasto?')) return
      t.entries = t.entries.filter(x => x.id !== id); save()
    }
    render()
  }

  return { render }
}
