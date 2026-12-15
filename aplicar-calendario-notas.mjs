// Raptor Rips · calendário e notas:
//  1) notas e marcações diferentes no Início ("A seguir")
//  2) hora (opcional) nas marcações do calendário
//  3) valores nas notas: descontar de um total ou somar ao marcar
// Uso (na pasta do projeto):  node aplicar-calendario-notas.mjs
// Só acrescenta código. Se algo não bater certo, diz o quê e não altera nada.
import fs from 'node:fs'

const MAIN = 'src/main.js', CSS = 'src/style.css'
const raw = fs.readFileSync(MAIN, 'utf8')
const crlf = raw.includes('\r\n')
let main = raw.replace(/\r\n/g, '\n')
if (main.includes('moneyHtml')) { console.log('Já estava aplicado. Nada a fazer.'); process.exit(0) }

// os pedaços a trocar estão no fim deste ficheiro (dentro do comentário PATCHES)
const self = fs.readFileSync(new URL(import.meta.url), 'utf8').replace(/\r\n/g, '\n')
const block = self.slice(self.lastIndexOf('\n/*PATCHES\n') + 11, self.lastIndexOf('\nPATCHES*/'))
const patches = []
let cur = null, mode = null
for (const line of block.split('\n')) {
  if (line === '@@ ANCHOR') { cur = { a: [], r: [] }; mode = 'a'; continue }
  if (line === '@@ REPLACE') { mode = 'r'; continue }
  if (line === '@@ END') { patches.push({ a: cur.a.join('\n'), r: cur.r.join('\n') }); cur = null; mode = null; continue }
  if (mode) cur[mode].push(line)
}

for (const p of patches) {
  const n = main.split(p.a).length - 1
  if (n !== 1) {
    console.error(`Não consegui aplicar (encontrei ${n} vezes) este pedaço:\n  ${p.a.slice(0, 100)}\nNada foi alterado.`)
    process.exit(1)
  }
}
fs.copyFileSync(MAIN, MAIN + '.bak'); fs.copyFileSync(CSS, CSS + '.bak')
for (const p of patches) main = main.split(p.a).join(p.r)
fs.writeFileSync(MAIN, crlf ? main.replace(/\n/g, '\r\n') : main)

const css = `
/* ===== Início: notas e marcações diferentes ===== */
.notification-card { border-left: 4px solid #ee4e26; }
.notification-card.kind-note { border-left-color: #2d9cdb; }
.notification-card.kind-note .notification-mark { --category-color: #2d9cdb !important; }
.kind-tag { display: inline-block; padding: 1px 7px; border-radius: 99px; background: #fdeee9; color: #dd4822; font-size: 10px; font-weight: 800; letter-spacing: .02em; }
.kind-tag.kind-note { background: #e6f2fb; color: #1b78b5; }
:root[data-theme="dark"] .kind-tag { background: #2b1e19; color: #f88f75; }
:root[data-theme="dark"] .kind-tag.kind-note { background: #172733; color: #6bb8e8; }
/* ===== Calendário: hora ===== */
.time-field { display: grid; gap: 5px; color: #7e8085; font-size: 11px; font-weight: 750; }
.time-field input { width: 100%; min-width: 0; }
:root[data-theme="dark"] .time-field { color: #a4a5a8; }
.ev-time { color: #ee4e26; font-weight: 800; }
/* ===== Notas: valores ===== */
.nt-money { display: grid; gap: 5px; padding: 10px 12px; border-radius: 12px; background: var(--nt-chip); color: var(--nt-text); }
.nt-money strong { font-size: 15px; }
.nt-money small { color: var(--nt-muted); }
.nt-money.is-over strong { color: #d6403a; }
.nt-money.is-over .nt-progress i { background: #d65361; }
.nt-price { flex: none; margin-left: auto; padding-left: 8px; color: var(--nt-accent); font-size: 13px; font-weight: 800; white-space: nowrap; }
.nt-money-edit { display: grid; gap: 8px; margin-top: 12px; }
.nt-money-edit label { color: var(--nt-muted); font-size: 11px; font-weight: 750; }
#noteBudgetWrap { display: grid; gap: 6px; }
#noteBudgetWrap[hidden] { display: none; }
.draft-items .draft-price { grid-column: 2 / 4; min-width: 0; padding: 8px 12px; border-radius: 10px; border: 1px solid var(--nt-border); background: var(--nt-card); color: var(--nt-text); font: inherit; }
`
fs.appendFileSync(CSS, css)

// as cópias de segurança (.bak) não devem ir para o GitHub
const gi = fs.existsSync('.gitignore') ? fs.readFileSync('.gitignore', 'utf8') : ''
if (!/^\*\.bak$/m.test(gi)) fs.appendFileSync('.gitignore', (gi.endsWith('\n') || !gi ? '' : '\n') + '*.bak\n')

console.log('Feito! Cópias de segurança: src/main.js.bak e src/style.css.bak')
console.log('Agora corre:  npm run dev')

/*PATCHES
@@ ANCHOR
.sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5)
@@ REPLACE
.sort((a, b) => (a.date + ' ' + (a.time || '00:00')).localeCompare(b.date + ' ' + (b.time || '00:00'))).slice(0, 5)
@@ END
@@ ANCHOR
<article class="notification-card">
@@ REPLACE
<article class="notification-card kind-${event.kind}">
@@ END
@@ ANCHOR
<span class="notification-mark" style="--category-color:${categoryColor(event.category)}">${icon('bell')}</span>
@@ REPLACE
<span class="notification-mark" style="--category-color:${categoryColor(event.category)}">${icon(event.kind === 'note' ? 'notes' : 'calendar')}</span>
@@ END
@@ ANCHOR
<small>${event.kind === 'note' ? 'Lembrete' : 'Marcação'} · ${formatDate(event.date)}${event.date === today() ? ' · Hoje' : ''}</small>
@@ REPLACE
<small><b class="kind-tag kind-${event.kind}">${event.kind === 'note' ? 'Nota' : 'Marcação'}</b> · ${formatDate(event.date)}${event.time ? ' · ' + esc(event.time) : ''}${event.date === today() ? ' · Hoje' : ''}</small>
@@ END
@@ ANCHOR
<select name="category" aria-label="Categoria">${categoryOptions(data.categories[0])}</select></div>
@@ REPLACE
<select name="category" aria-label="Categoria">${categoryOptions(data.categories[0])}</select></div>
        <label class="time-field"><span>Hora (opcional)</span><input name="time" type="time"></label>
@@ END
@@ ANCHOR
data.events.push({ id: uid(), title, date: String(form.get('date')), category: String(form.get('category')) })
@@ REPLACE
data.events.push({ id: uid(), title, date: String(form.get('date')), category: String(form.get('category')), time: String(form.get('time') || '') })
@@ END
@@ ANCHOR
.sort((a, b) => a.date.localeCompare(b.date)).slice(0, 8)
@@ REPLACE
.sort((a, b) => (a.date + ' ' + (a.time || '00:00')).localeCompare(b.date + ' ' + (b.time || '00:00'))).slice(0, 8)
@@ END
@@ ANCHOR
</i>${esc(event.category)}${event.date === today() ? ' · Hoje' : ''}</small></div>
@@ REPLACE
</i>${event.time ? esc(event.time) + ' · ' : ''}${esc(event.category)}${event.date === today() ? ' · Hoje' : ''}</small></div>
@@ END
@@ ANCHOR
</span>${esc(event.title)} <small>${esc(event.category)}</small>
@@ REPLACE
</span>${event.time ? '<b class="ev-time">' + esc(event.time) + '</b> ' : ''}${esc(event.title)} <small>${esc(event.category)}</small>
@@ END
@@ ANCHOR
const selectedEvents = data.events.filter(event => event.date === view.selectedDate && (view.categoryFilter === 'all' || event.category === view.categoryFilter))
@@ REPLACE
const selectedEvents = data.events.filter(event => event.date === view.selectedDate && (view.categoryFilter === 'all' || event.category === view.categoryFilter)).sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'))
@@ END
@@ ANCHOR
function checklistHtml(note, attr = 'data-item', limit = 0) {
@@ REPLACE
const parseMoney = v => { const t = String(v ?? '').replace(/\s|€/g, '').replace(',', '.'); const n = Number(t); return t !== '' && Number.isFinite(n) ? n : NaN }
function noteMoney(note) {
  if (!note.valueMode) return null
  const items = noteItems(note)
  const add = list => list.reduce((n, i) => n + (Number(i.price) || 0), 0)
  const marked = add(items.filter(i => i.done)), planned = add(items)
  const total = Number(note.budget) > 0 ? Number(note.budget) : null
  return { marked, planned, total, left: total != null ? total - marked : null }
}
function moneyHtml(note) {
  const m = noteMoney(note)
  if (!m || !noteItems(note).length) return ''
  const down = note.valueMode === 'down'
  const over = down && m.left != null && m.left < 0
  const base = down ? m.total : (m.total != null ? m.total : m.planned)
  const pct = base > 0 ? Math.min(100, Math.round((m.marked / base) * 100)) : 0
  const head = down
    ? (m.total == null ? `Gasto: ${eur(m.marked)}` : over ? `Passaste ${eur(-m.left)}` : `Restam ${eur(m.left)}`)
    : `Marcado: ${eur(m.marked)}`
  const sub = down
    ? (m.total == null ? 'Define um total (✎ editar) para ver o que resta' : `${eur(m.marked)} gastos de ${eur(m.total)}`)
    : `de ${eur(base)}${m.total == null ? ' previstos' : ''}`
  return `<div class="nt-money ${over ? 'is-over' : ''}"><strong>${head}</strong><small>${sub}</small><span class="nt-progress"><i style="width:${pct}%"></i></span></div>`
}
function checklistHtml(note, attr = 'data-item', limit = 0) {
@@ END
@@ ANCHOR
return `<div class="nt-checklist">
@@ REPLACE
return `<div class="nt-checklist">${moneyHtml(note)}
@@ END
@@ ANCHOR
<span class="nt-text">${esc(it.text)}</span></label></li>
@@ REPLACE
<span class="nt-text">${esc(it.text)}</span>${note.valueMode && it.price != null && it.price !== '' ? `<span class="nt-price">${eur(it.price)}</span>` : ''}</label></li>
@@ END
@@ ANCHOR
<div class="check-add"><input id="newItemText" type="text" placeholder="Novo item e Enter (podes colar várias linhas)" autocomplete="off"><button type="button" id="addItem" class="button-secondary" aria-label="Adicionar item">+</button></div>
@@ REPLACE
<div class="check-add"><input id="newItemText" type="text" placeholder="Novo item e Enter (podes colar várias linhas)" autocomplete="off"><button type="button" id="addItem" class="button-secondary" aria-label="Adicionar item">+</button></div>
            <div class="nt-money-edit">
              <label for="noteValueMode">Valores <small>(opcional)</small></label>
              <select id="noteValueMode" name="valueMode" aria-label="Valores na lista">
                <option value="">Sem valores</option>
                <option value="down" ${editing && editing.valueMode === 'down' ? 'selected' : ''}>Descontar de um total (o que resta)</option>
                <option value="up" ${editing && editing.valueMode === 'up' ? 'selected' : ''}>Somar o que vou marcando</option>
              </select>
              <div id="noteBudgetWrap"><label for="noteBudget">Total em € <small>(podes mudá-lo quando quiseres)</small></label>
                <input id="noteBudget" name="budget" inputmode="decimal" placeholder="Ex.: 100" value="${editing && editing.budget ? esc(String(editing.budget).replace('.', ',')) : ''}"></div>
            </div>
@@ END
@@ ANCHOR
<button type="button" data-rm aria-label="Remover">✕</button></li>
@@ REPLACE
<button type="button" data-rm aria-label="Remover">✕</button>${ntMode ? `<input type="text" inputmode="decimal" class="draft-price" value="${it.price != null ? esc(String(it.price).replace('.', ',')) : ''}" placeholder="Preço em €" aria-label="Preço do item">` : ''}</li>
@@ END
@@ ANCHOR
let draft = noteItems(editing || {}).map(i => ({ ...i }))
@@ REPLACE
let draft = noteItems(editing || {}).map(i => ({ ...i }))
  let ntMode = editing ? editing.valueMode || '' : ''
@@ END
@@ ANCHOR
  paintDraft()
  const newItem = document.getElementById('newItemText')
@@ REPLACE
  paintDraft()
  const modeSel = document.getElementById('noteValueMode'), budgetWrap = document.getElementById('noteBudgetWrap')
  budgetWrap.hidden = !ntMode
  modeSel.addEventListener('change', () => { ntMode = modeSel.value; budgetWrap.hidden = !ntMode; paintDraft() })
  const newItem = document.getElementById('newItemText')
@@ END
@@ ANCHOR
list.addEventListener('input', e => { const li = e.target.closest('li'); if (li && e.target.classList.contains('draft-text')) draft[Number(li.dataset.i)].text = e.target.value })
@@ REPLACE
list.addEventListener('input', e => {
    const li = e.target.closest('li'); if (!li) return
    if (e.target.classList.contains('draft-text')) draft[Number(li.dataset.i)].text = e.target.value
    if (e.target.classList.contains('draft-price')) { const it = draft[Number(li.dataset.i)], v = parseMoney(e.target.value); if (Number.isFinite(v)) it.price = v; else delete it.price }
  })
@@ END
@@ ANCHOR
const items = draft.map(i => ({ id: i.id, text: String(i.text).trim(), done: Boolean(i.done) })).filter(i => i.text)
@@ REPLACE
const items = draft.map(i => ({ id: i.id, text: String(i.text).trim(), done: Boolean(i.done), ...(Number.isFinite(i.price) ? { price: i.price } : {}) })).filter(i => i.text)
@@ END
@@ ANCHOR
const fields = { title, body, bodyFormat: 'html', category: String(form.get('category')), dueDate: String(form.get('dueDate') || '') }
@@ REPLACE
const fields = { title, body, bodyFormat: 'html', category: String(form.get('category')), dueDate: String(form.get('dueDate') || '') }
    const valueMode = String(form.get('valueMode') || '')
    if (valueMode) { fields.valueMode = valueMode; const bud = parseMoney(form.get('budget')); fields.budget = bud > 0 ? bud : 0 }
@@ END
@@ ANCHOR
Object.assign(editing, fields); delete editing.text
@@ REPLACE
Object.assign(editing, fields); delete editing.text; if (!fields.valueMode) { delete editing.valueMode; delete editing.budget }
@@ END
PATCHES*/
