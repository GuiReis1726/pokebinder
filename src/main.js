import './style.css'
import { sb } from './supabase.js'
import { SUPABASE_URL } from './config.js'
import { createPokemon, defaultAspects } from './pokemon.js'
import { createSuggest } from './sugestoes.js'
import { createExport } from './exportar.js'
import { createPessoal } from './pessoal.js'

import { createArcade } from './arcade.js'
const API = 'https://api.tcgdex.net/v2'
const KEY = 'pokebinder-v2'
const LANGS = [
  ['en', 'Inglês'], ['ja', 'Japonês'], ['zh-cn', 'Chinês simplificado'], ['zh-tw', 'Chinês tradicional'],
  ['ko', 'Coreano'], ['fr', 'Francês'], ['de', 'Alemão'], ['es', 'Espanhol'], ['it', 'Italiano'], ['pt', 'Português']
]
const $app = document.getElementById('app')
const BASE = import.meta.env.BASE_URL
// imagens: do TCGdex (URL), do binder PC (ficheiros privados no Supabase) ou fotos minhas (data-photo → hydratePhotos)
const imgOf = it => `${it.image}/low.webp`
const placeholderHtml = it => `<span class="card-ph"><strong>${esc(it.name || 'Carta')}</strong><small>${esc(it.lang || '')}</small></span>`
const imgTag = (it, alt = '') => {
  const key = it.pid || it.src || null // foto minha ou ficheiro privado do binder PC
  if (key) return `<img data-photo="${esc(key)}" alt="${esc(alt)}">`
  if (it.url) return `<img data-url="1" data-ph="${esc(placeholderHtml(it))}" loading="lazy" referrerpolicy="no-referrer" src="${esc(it.url)}" alt="${esc(alt)}">`
  if (it.image) return `<img loading="lazy" src="${esc(imgOf(it))}" alt="${esc(alt)}">`
  return placeholderHtml(it) // carta sem foto (por exemplo, para planear um binder)
}

/* ---------- dados (estrutura em localStorage, fotos em IndexedDB) ---------- */
const DEFAULT_CATEGORIES = ['Pessoal', 'Trabalho', 'Compras', 'Coleção']
let data = load()
let view = { page: 'dashboard', binderId: null, pageIdx: 0, edit: false, panel: false, q: '', rlang: 'en', results: [], msg: '', calendarDate: new Date(), selectedDate: today(), categoryFilter: 'all', showPrice: false, link: null, priceMsg: '', valueBack: 'binders', sheet: null, newCard: false }

function normalize(d) {
  d.binders ||= []
  d.lang ||= 'en'
  d.events ||= []
  d.notes ||= []
  d.categories ||= [...DEFAULT_CATEGORIES]
  d.currency ||= 'EUR'
  d.theme ||= 'dark'
  d.prices ||= {}
  d.library ||= []
  d.teams ||= {}
  d.ratings ||= {}
  d.aspects ||= defaultAspects()
  d.files ||= []
  d.folders ||= []
  d.goals ||= []
  d.stuff ||= { cats: [] }
  d.yearly ||= []
  d.trips ||= []
  return d
}
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY))
    if (d && Array.isArray(d.binders)) return normalize(d)
  } catch {}
  return normalize({})
}
function save() {
  data._rev = new Date().toISOString()
  localStorage.setItem(KEY, JSON.stringify(data))
  schedulePush()
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const on = (id, ev, fn) => { const el = document.getElementById(id); if (el) el.addEventListener(ev, fn) }
function today(date = new Date()) {
  const y = date.getFullYear(), m = String(date.getMonth() + 1).padStart(2, '0'), d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}
const dateOf = value => new Date(`${value}T12:00:00`)
const formatDate = value => dateOf(value).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short' })
const money = value => new Intl.NumberFormat('pt-PT', { style: 'currency', currency: data.currency || 'EUR' }).format(value || 0)
const categoryColor = category => {
  const colors = ['#e5502f', '#e3a24a', '#9a9ca3', '#27ae60', '#2d9cdb', '#c0392b']
  const i = Math.max(0, data.categories.indexOf(category))
  return colors[i % colors.length]
}
const icon = name => ({
  home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
  notes: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M7 8h10M7 12h10M7 16h6"/></svg>',
  binders: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5z"/><path d="M5 3a3 3 0 0 0 0 18M9 8h8M9 12h8M9 16h5"/></svg>',
  files: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
  staraptor: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 10.4c2.8-1 5.4-3.4 7.6-7.6.2 2 .2 3.6-.2 5.2l-2.2-.4.6 3.6-2.6-.8-.2 3.6-2.2-1.8"/><g transform="matrix(-1 0 0 1 24 0)"><path d="M15 10.4c2.8-1 5.4-3.4 7.6-7.6.2 2 .2 3.6-.2 5.2l-2.2-.4.6 3.6-2.6-.8-.2 3.6-2.2-1.8"/></g><path d="M9.2 8C9.2 5.4 10.4 4.4 12 4.4s2.8 1 2.8 3.6c0 2-1.2 3.4-2.8 4.8-1.6-1.4-2.8-2.8-2.8-4.8z"/><path d="M9.6 6C9.4 3.6 10.8 1.8 13.4 1.2c-1 1.2-1 2.4-.4 3.6"/><path d="M10.8 15 12 21l1.2-6"/></svg>',
  team: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 20a6 6 0 0 1 12 0M15.4 14.4A5 5 0 0 1 21 19.5"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
  profile: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>',
  moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13z"/></svg>',
  bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/></svg>',
  target: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/></svg>'
})[name]

function renderShell(content, active) {
  document.documentElement.dataset.theme = data.theme
  document.documentElement.style.colorScheme = data.theme === 'dark' ? 'dark' : 'light'
  $app.innerHTML = `
    <header class="app-header">
      <a class="brand" href="#" id="brandHome">
        <img class="brand-logo" src="${BASE}logo.webp" alt="" width="36" height="36"><span>Raptor Rips</span>
      </a>
      <button class="header-profile ${active === 'profile' ? 'active' : ''}" data-tab="profile" aria-label="Perfil">${icon('profile')}</button>
    </header>
    <main class="screen page-${view.page}">${content}</main>
    <nav class="bottom-nav" aria-label="Navegação principal">
      <button data-tab="info" class="${['info', 'calendar', 'notes'].includes(active) ? 'active' : ''}">${icon('info')}<span>Informação</span></button>
      <button data-tab="pessoal" class="${active === 'pessoal' ? 'active' : ''}">${icon('target')}<span>Pessoal</span></button>
      <button data-tab="dashboard" class="home-tab ${active === 'dashboard' ? 'active' : ''}">${icon('home')}<span>Início</span></button>
      <button data-tab="pokemon" class="${active === 'binders' || active === 'pokemon' ? 'active' : ''}">${icon('staraptor')}<span>Pokémon</span></button>
      <button data-tab="files" class="${active === 'files' ? 'active' : ''}">${icon('files')}<span>Ficheiros</span></button>
      <button data-tab="profile" class="nav-profile ${active === 'profile' ? 'active' : ''}">${icon('profile')}<span>Perfil</span></button>
    </nav>
    `

  on('brandHome', 'click', e => { e.preventDefault(); view.page = 'dashboard'; view.profileOpen = false; render() })
  $app.querySelectorAll('[data-tab]').forEach(button => {
    button.addEventListener('click', () => { view.page = button.dataset.tab; render() })
  })
}

/* ---------- ficheiros (gestor de documentos) ---------- */
const FILES_BUCKET = 'documentos'
const FILE_MAX = 20 * 1024 * 1024 // por ficheiro
const FILES_QUOTA = 150 * 1024 * 1024 // limite desta app por conta (a conta grátis do Supabase tem 1 GB no total)
const docs = () => sb.storage.from(FILES_BUCKET)
const MIME_BY_EXT = {
  pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', heic: 'image/heic', heif: 'image/heif',
  txt: 'text/plain', md: 'text/plain', csv: 'text/csv', rtf: 'application/rtf', doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', odt: 'application/vnd.oasis.opendocument.text',
  ods: 'application/vnd.oasis.opendocument.spreadsheet', odp: 'application/vnd.oasis.opendocument.presentation', zip: 'application/zip'
}
const ALLOWED_TYPES = new Set(Object.values(MIME_BY_EXT))
const extOf = name => (String(name).includes('.') ? String(name).split('.').pop() : '').toLowerCase()
const mimeOf = file => (ALLOWED_TYPES.has(file.type) ? file.type : MIME_BY_EXT[extOf(file.name)] || file.type || '')
const fmtSize = n => (n < 1024 ? `${n} B` : n < 1048576 ? `${Math.round(n / 1024)} KB` : `${(n / 1048576).toFixed(1).replace('.', ',')} MB`)
function fileKind(f) {
  const t = f.type || '', e = extOf(f.name)
  if (t.startsWith('image/')) return { label: 'IMG', cls: 'k-img' }
  if (t === 'application/pdf') return { label: 'PDF', cls: 'k-pdf' }
  if (/word|rtf|opendocument\.text/.test(t)) return { label: 'DOC', cls: 'k-doc' }
  if (/excel|spreadsheet|csv/.test(t)) return { label: 'XLS', cls: 'k-xls' }
  if (/powerpoint|presentation/.test(t)) return { label: 'PPT', cls: 'k-ppt' }
  if (t === 'application/zip') return { label: 'ZIP', cls: 'k-zip' }
  if (t.startsWith('text/')) return { label: 'TXT', cls: 'k-txt' }
  return { label: (e || 'FILE').slice(0, 4).toUpperCase(), cls: 'k-txt' }
}
const folderPath = id => { const parts = []; let cur = id; while (cur) { const f = data.folders.find(x => x.id === cur); if (!f) break; parts.unshift(f.name); cur = f.parent || null } return parts.join(' / ') }
const folderDescendants = id => { const out = []; const walk = pid => data.folders.filter(x => (x.parent || null) === pid).forEach(x => { out.push(x.id); walk(x.id) }); walk(id); return out }
const filesInUse = () => data.files.reduce((n, f) => n + (f.size || 0), 0)
async function getFileBlob(f) {
  const cached = await idb('readonly', s => s.get('file:' + f.id)).catch(() => null)
  if (cached) return cached
  if (!user) throw new Error('Entra na tua conta para abrir este ficheiro.')
  const { data: blob, error } = await docs().download(`${user.id}/${f.id}`)
  if (error || !blob) throw new Error('Não consegui obter o ficheiro (verifica a ligação).')
  return blob
}
async function removeFileBlobs(list) {
  for (const f of list) {
    idb('readwrite', s => s.delete('file:' + f.id)).catch(() => {})
    if (f.thumb) releasePhoto('th-' + f.id)
  }
  if (user && list.length) await docs().remove(list.map(f => `${user.id}/${f.id}`)).catch(() => {})
}
async function uploadFiles(fileList, setStatus) {
  const F = view.fm
  if (!user) { alert('Entra na tua conta (com ligação à internet) para guardar ficheiros.'); return { ok: 0, errs: [] } }
  const list = [...fileList]
  let ok = 0
  const errs = []
  for (const [k, file] of list.entries()) {
    setStatus(`A carregar ${k + 1}/${list.length}: ${file.name}…`)
    const type = mimeOf(file)
    if (file.size > FILE_MAX) { errs.push(`${file.name}: passa os ${fmtSize(FILE_MAX)}`); continue }
    if (!ALLOWED_TYPES.has(type)) { errs.push(`${file.name}: tipo de ficheiro não suportado`); continue }
    if (filesInUse() + file.size > FILES_QUOTA) { errs.push(`${file.name}: sem espaço (limite de ${fmtSize(FILES_QUOTA)})`); continue }
    const id = uid()
    const { error } = await docs().upload(`${user.id}/${id}`, file, { contentType: type, upsert: false })
    if (error) { errs.push(`${file.name}: ${error.message}`); continue }
    let thumb = false
    if (type.startsWith('image/') && !/hei[cf]/.test(type)) {
      try { const { blob } = await shrink(file, 240); await storePhoto('th-' + id, blob); thumb = true } catch {}
    }
    data.files.push({ id, name: file.name, folder: F.folder, size: file.size, type, at: new Date().toISOString(), thumb })
    save(); ok++
  }
  return { ok, errs }
}
const FM_SUGGESTED = ['Documentos pessoais', 'Currículo', 'Diplomas e certificados', 'Saúde', 'Faculdade']
function renderFiles() {
  const F = (view.fm ||= { folder: null, q: '', sort: 'name' })
  if (F.folder && !data.folders.some(x => x.id === F.folder)) F.folder = null
  const byName = (a, b) => a.name.localeCompare(b.name, 'pt')
  const sorter = { name: byName, recent: (a, b) => String(b.at).localeCompare(String(a.at)), size: (a, b) => b.size - a.size }[F.sort] || byName
  // lido de cada vez que a lista é desenhada (a pesquisa atualiza só a lista)
  const cur = () => {
    const q = F.q.trim().toLowerCase()
    return {
      q,
      folders: q ? [] : data.folders.filter(x => (x.parent || null) === F.folder).sort(byName),
      files: (q ? data.files.filter(f => f.name.toLowerCase().includes(q)) : data.files.filter(f => (f.folder || null) === F.folder)).sort(sorter)
    }
  }
  const used = filesInUse(), pct = Math.min(100, Math.round(used / FILES_QUOTA * 100))
  const crumbs = []
  for (let c = F.folder; c;) { const f = data.folders.find(x => x.id === c); if (!f) break; crumbs.unshift(f); c = f.parent || null }
  const crumbHtml = `<nav class="fm-crumbs" aria-label="Pastas"><button data-crumb="">Ficheiros</button>${crumbs.map(c => `<span>›</span><button data-crumb="${c.id}">${esc(c.name)}</button>`).join('')}</nav>`
  const folderRow = d => {
    const n = data.files.filter(f => f.folder === d.id).length + data.folders.filter(x => x.parent === d.id).length
    return `<div class="fm-row"><button class="fm-main" data-folder="${d.id}"><span class="fm-icon k-folder">${icon('files')}</span><span class="fm-text"><strong>${esc(d.name)}</strong><small>${n} ${n === 1 ? 'item' : 'itens'}</small></span></button><button class="fm-more" data-fmore="${d.id}" aria-label="Opções da pasta">⋯</button></div>`
  }
  const fileRow = (f, q) => {
    const k = fileKind(f)
    return `<div class="fm-row"><button class="fm-main" data-open="${f.id}"><span class="fm-icon ${k.cls}">${f.thumb ? `<img data-photo="th-${f.id}" alt="">` : k.label}</span><span class="fm-text"><strong>${esc(f.name)}</strong><small>${fmtSize(f.size)} · ${esc(new Date(f.at).toLocaleDateString('pt-PT'))}${f.offline ? ' · ✓ neste aparelho' : ''}${q && f.folder ? ' · ' + esc(folderPath(f.folder)) : ''}</small></span></button><button class="fm-more" data-more="${f.id}" aria-label="Opções do ficheiro">⋯</button></div>`
  }
  const empty = !data.files.length && !data.folders.length
  const listHtml = () => {
    const { q, folders, files } = cur()
    if (empty) return `<div class="empty-card"><strong>Ainda não tens ficheiros</strong><p>Guarda aqui o CC, o CV, diplomas… e consulta-os onde estiveres.</p><button id="fmSuggest" class="primary-button">Criar pastas sugeridas</button></div>`
    return `${folders.map(folderRow).join('')}${files.map(f => fileRow(f, q)).join('')}${!folders.length && !files.length ? `<p class="empty-inline">${q ? 'Nenhum ficheiro com esse nome.' : 'Esta pasta está vazia. Carrega ficheiros ou arrasta-os para aqui.'}</p>` : ''}`
  }
  // ---- janelas ----
  const m = view.fmModal || null
  const target = m && (m.kind === 'folder' ? data.folders.find(x => x.id === m.id) : data.files.find(x => x.id === m.id))
  if (m && !target) view.fmModal = null
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function' && typeof navigator.canShare === 'function'
  const sheet = (title, inner) => `<div class="nt-modal" id="fmModal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="nt-sheet fm-sheet"><div class="nt-sheet-head"><h2>${esc(title)}</h2><button type="button" id="fmClose" class="nt-close" aria-label="Fechar">✕</button></div>${inner}</div></div>`
  let modal = ''
  if (view.fmModal && target) {
    if (m.kind === 'file') {
      modal = sheet(target.name, `<p class="hint">${fmtSize(target.size)} · ${esc(new Date(target.at).toLocaleString('pt-PT'))}</p><div class="fm-actions">
        <button id="fmOpen" class="button-secondary">Abrir</button><button id="fmDownload" class="button-secondary">Descarregar</button>
        ${canShare ? '<button id="fmShare" class="button-secondary">Partilhar</button>' : ''}
        <button id="fmRename" class="button-secondary">Renomear</button><button id="fmMove" class="button-secondary">Mover para…</button>
        <button id="fmOffline" class="button-secondary">${target.offline ? 'Remover deste aparelho' : 'Guardar neste aparelho (offline)'}</button>
        <button id="fmDelete" class="button-secondary fm-danger">Apagar</button></div>`)
    } else if (m.kind === 'folder') {
      modal = sheet(target.name, `<div class="fm-actions"><button id="fmRename" class="button-secondary">Renomear</button><button id="fmDelete" class="button-secondary fm-danger">Apagar pasta</button></div>`)
    } else if (m.kind === 'move') {
      const blocked = new Set()
      if (m.what === 'folder') { blocked.add(m.id); folderDescendants(m.id).forEach(x => blocked.add(x)) }
      const opts = [{ id: '', label: 'Ficheiros (raiz)' }, ...data.folders.filter(x => !blocked.has(x.id)).map(x => ({ id: x.id, label: folderPath(x.id) })).sort((a, b) => a.label.localeCompare(b.label, 'pt'))]
      modal = sheet('Mover para…', `<div class="fm-actions">${opts.map(o => `<button class="button-secondary" data-dest="${o.id}">${esc(o.label)}</button>`).join('')}</div>`)
    } else if (m.kind === 'view') {
      const k = fileKind(target), body = m.state === 'loading' ? '<p class="hint">A abrir…</p>' : m.state === 'error' ? `<p class="hint">${esc(m.msg || 'Não foi possível abrir.')}</p>`
        : k.cls === 'k-img' ? `<img class="fm-preview" src="${esc(m.url)}" alt="${esc(target.name)}">`
        : target.type === 'application/pdf' ? `<iframe class="fm-frame" src="${esc(m.url)}" title="${esc(target.name)}"></iframe>`
        : m.text != null ? `<pre class="fm-text-view">${esc(m.text)}</pre>` : '<p class="hint">Sem pré-visualização para este tipo de ficheiro. Usa Descarregar.</p>'
      modal = sheet(target.name, `<div class="fm-viewer">${body}</div>${m.state === 'ready' ? `<div class="fm-actions fm-actions-row"><a class="button-secondary" href="${esc(m.url)}" target="_blank" rel="noopener">Abrir noutro separador</a><a class="button-secondary" href="${esc(m.url)}" download="${esc(target.name)}">Descarregar</a>${canShare ? '<button id="fmShare" class="button-secondary">Partilhar</button>' : ''}</div>` : ''}`)
    }
  }
  const content = `
    <section class="page-intro"><p class="eyebrow">Os teus documentos</p><h1>Ficheiros</h1><p>Guarda o que precisas de consultar: CC, CV, diplomas… Só tu os vês, depois de entrares na conta.</p></section>
    <div class="fm-toolbar">
      <input id="fmSearch" class="nt-search" type="search" placeholder="Pesquisar ficheiros…" value="${esc(F.q)}" autocomplete="off">
      <button id="fmUpload" class="primary-button" type="button">+ Carregar</button>
      <button id="fmCamera" class="button-secondary" type="button">📷 Foto</button>
      <button id="fmNewFolder" class="button-secondary" type="button">+ Pasta</button>
      <input id="fmFiles" type="file" multiple hidden>
      <input id="fmCam" type="file" accept="image/*" capture="environment" hidden>
    </div>
    ${crumbHtml}
    <div class="fm-meta"><span class="nt-progress"><i style="width:${pct}%"></i></span><small>${fmtSize(used)} de ${fmtSize(FILES_QUOTA)} usados</small>
      <select id="fmSort" aria-label="Ordenar por"><option value="name" ${F.sort === 'name' ? 'selected' : ''}>Nome</option><option value="recent" ${F.sort === 'recent' ? 'selected' : ''}>Mais recentes</option><option value="size" ${F.sort === 'size' ? 'selected' : ''}>Tamanho</option></select></div>
    <p class="hint" id="fmStatus">${user ? '' : 'Sem sessão: entra na conta para usar os ficheiros.'}</p>
    <div class="fm-list" id="fmList">${listHtml()}</div>
    <p class="hint">Os ficheiros ficam no teu espaço privado (só acessível com o teu login), mas não estão cifrados com uma chave só tua: evita guardar o que não queres confiar à conta. Não entram no backup.</p>
    ${modal}`
  renderShell(content, 'files')
  document.body.classList.toggle('nt-lock', Boolean(view.fmModal))
  hydratePhotos()
  const status = msg => { const el = document.getElementById('fmStatus'); if (el) el.textContent = msg }
  const paintList = () => { const l = document.getElementById('fmList'); if (l) l.innerHTML = listHtml(); hydratePhotos() }
  const closeModal = () => { if (view.fmModal && view.fmModal.url) URL.revokeObjectURL(view.fmModal.url); view.fmModal = null; renderFiles() }
  on('fmClose', 'click', closeModal)
  const modalEl = document.getElementById('fmModal')
  if (modalEl) modalEl.addEventListener('mousedown', e => { if (e.target.id === 'fmModal') closeModal() })

  on('fmSearch', 'input', e => { F.q = e.target.value; paintList() })
  on('fmSort', 'change', e => { F.sort = e.target.value; renderFiles() })
  on('fmUpload', 'click', () => document.getElementById('fmFiles').click())
  on('fmCamera', 'click', () => document.getElementById('fmCam').click())
  const doUpload = async list => {
    if (!list || !list.length) return
    const { ok, errs } = await uploadFiles(list, status)
    renderFiles()
    const msg = [ok ? `${ok} ficheiro${ok === 1 ? '' : 's'} guardado${ok === 1 ? '' : 's'}.` : '', ...errs].filter(Boolean).join(' ')
    const el = document.getElementById('fmStatus'); if (el) el.textContent = msg
  }
  on('fmFiles', 'change', e => { const l = [...e.target.files]; e.target.value = ''; doUpload(l) })
  on('fmCam', 'change', e => { const l = [...e.target.files]; e.target.value = ''; doUpload(l) })
  const main = document.querySelector('main.screen')
  if (main && !view.fmModal) {
    let depth = 0
    main.addEventListener('dragenter', e => { if (e.dataTransfer && [...(e.dataTransfer.types || [])].includes('Files')) { depth++; main.classList.add('fm-drop') } })
    main.addEventListener('dragleave', () => { depth = Math.max(0, depth - 1); if (!depth) main.classList.remove('fm-drop') })
    main.addEventListener('dragover', e => { if (e.dataTransfer && [...(e.dataTransfer.types || [])].includes('Files')) e.preventDefault() })
    main.addEventListener('drop', e => { e.preventDefault(); depth = 0; main.classList.remove('fm-drop'); if (e.dataTransfer && e.dataTransfer.files.length) doUpload([...e.dataTransfer.files]) })
  }
  on('fmNewFolder', 'click', () => {
    const name = (prompt('Nome da pasta:', '') || '').trim()
    if (!name) return
    data.folders.push({ id: uid(), name, parent: F.folder }); save(); renderFiles()
  })
  on('fmSuggest', 'click', () => { FM_SUGGESTED.forEach(name => data.folders.push({ id: uid(), name, parent: null })); save(); renderFiles() })
  $app.querySelectorAll('[data-crumb]').forEach(b => b.addEventListener('click', () => { F.folder = b.dataset.crumb || null; F.q = ''; renderFiles() }))
  on('fmList', 'click', e => {
    const t = e.target.closest('[data-folder], [data-open], [data-more], [data-fmore]')
    if (!t) return
    if (t.dataset.folder) { F.folder = t.dataset.folder; F.q = ''; return renderFiles() }
    if (t.dataset.more) { view.fmModal = { kind: 'file', id: t.dataset.more }; return renderFiles() }
    if (t.dataset.fmore) { view.fmModal = { kind: 'folder', id: t.dataset.fmore }; return renderFiles() }
    if (t.dataset.open) openViewer(data.files.find(x => x.id === t.dataset.open))
  })
  if (!view.fmModal || !target) return
  // ---- ações da janela ----
  const ctx2 = view.fmModal
  const fileObj = ctx2.kind === 'file' || ctx2.kind === 'view' ? target : null
  on('fmOpen', 'click', () => openViewer(fileObj))
  on('fmDownload', 'click', async () => {
    try {
      const blob = new Blob([await getFileBlob(fileObj)], { type: fileObj.type })
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fileObj.name
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000)
    } catch (err) { alert(err.message) }
  })
  on('fmShare', 'click', async () => {
    try {
      const file = new File([await getFileBlob(fileObj)], fileObj.name, { type: fileObj.type })
      if (navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: fileObj.name })
      else alert('Este aparelho não permite partilhar este ficheiro.')
    } catch (err) { if (err && err.name !== 'AbortError') alert('Não consegui partilhar o ficheiro.') }
  })
  on('fmRename', 'click', () => {
    const t0 = ctx2.kind === 'folder' ? target : fileObj
    const name = (prompt('Novo nome:', t0.name) || '').trim()
    if (!name) return
    t0.name = name; save(); closeModal()
  })
  on('fmMove', 'click', () => { view.fmModal = { kind: 'move', what: 'file', id: ctx2.id }; renderFiles() })
  on('fmOffline', 'click', async () => {
    try {
      if (fileObj.offline) { await idb('readwrite', s => s.delete('file:' + fileObj.id)); fileObj.offline = false }
      else { const blob = await getFileBlob(fileObj); await idb('readwrite', s => s.put(new Blob([blob], { type: fileObj.type }), 'file:' + fileObj.id)); fileObj.offline = true }
      save(); renderFiles()
    } catch (err) { alert(err.message || 'Não consegui guardar o ficheiro neste aparelho.') }
  })
  on('fmDelete', 'click', async () => {
    if (ctx2.kind === 'folder') {
      const ids = [ctx2.id, ...folderDescendants(ctx2.id)], list = data.files.filter(f => ids.includes(f.folder))
      if (!confirm(`Apagar a pasta "${target.name}"${list.length ? ` e os ${list.length} ficheiro(s) lá dentro` : ''}?`)) return
      data.folders = data.folders.filter(x => !ids.includes(x.id)); data.files = data.files.filter(f => !ids.includes(f.folder))
      if (ids.includes(F.folder)) F.folder = null
      view.fmModal = null; save(); renderFiles(); await removeFileBlobs(list)
    } else {
      if (!confirm(`Apagar "${fileObj.name}"? Não dá para desfazer.`)) return
      data.files = data.files.filter(f => f.id !== fileObj.id)
      view.fmModal = null; save(); renderFiles(); await removeFileBlobs([fileObj])
    }
  })
  $app.querySelectorAll('[data-dest]').forEach(b => b.addEventListener('click', () => {
    const dest = b.dataset.dest || null
    if (ctx2.what === 'folder') target.parent = dest; else target.folder = dest
    view.fmModal = null; save(); renderFiles()
  }))
}
async function openViewer(f) {
  if (!f) return
  if (view.fmModal && view.fmModal.url) URL.revokeObjectURL(view.fmModal.url)
  view.fmModal = { kind: 'view', id: f.id, state: 'loading' }
  renderFiles()
  try {
    const blob = new Blob([await getFileBlob(f)], { type: f.type })
    const text = f.type.startsWith('text/') && blob.size < 400000 ? await blob.text() : null
    if (!view.fmModal || view.fmModal.id !== f.id) return
    view.fmModal = { kind: 'view', id: f.id, state: 'ready', url: URL.createObjectURL(blob), text }
  } catch (err) {
    if (!view.fmModal || view.fmModal.id !== f.id) return
    view.fmModal = { kind: 'view', id: f.id, state: 'error', msg: err.message }
  }
  if (view.page === 'files') renderFiles()
}
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || view.page !== 'files' || !view.fmModal) return
  if (view.fmModal.url) URL.revokeObjectURL(view.fmModal.url)
  view.fmModal = null; renderFiles()
})

function renderProfile() {
  const ownedCards = data.binders.flatMap(b => b.pages.flatMap(p =>
    p.items.filter(item => item.t === 'card' && item.owned)))
  const totalValue = ownedCards.reduce((sum, item) => sum + (priceOf(item) ?? (Number(item.price) || 0)), 0)
  const syncText = sync.status === 'ok' ? `Sincronizado às ${new Date(sync.at).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}.`
    : sync.status === 'pendente' ? 'A guardar na nuvem…'
    : sync.status === 'erro' ? `Erro de sincronização: ${sync.msg}` : 'Sem ligação à nuvem neste momento.'
  const accountHtml = `
    <section class="section-block account-section">
      <div class="section-heading"><div><p class="eyebrow">Sincronização</p><h2>Conta</h2></div></div>
      <p class="hint">${user ? `Sessão iniciada como ${esc(displayId(user.email))}. ${esc(syncText)}` : 'Sem sessão iniciada: os dados ficam só neste aparelho.'}</p>
      <div class="binder-actions">${user ? '<button id="syncNow" class="button-secondary">Sincronizar agora</button><button id="signOut" class="button-secondary">Terminar sessão</button>' : '<button id="goLogin" class="button-secondary">Entrar</button>'}</div>
    </section>`
  const backupHtml = `
    <section class="section-block account-section">
      <div class="section-heading"><div><p class="eyebrow">Segurança</p><h2>Backup</h2></div></div>
      <p class="hint">Um ficheiro com os teus binders, notas, equipas, classificações e fotos, para recuperares tudo se algo correr mal.</p>
      <div class="binder-actions"><button id="exportBackup" class="button-secondary">Exportar backup</button><button id="importBackupBtn" class="button-secondary">Importar backup</button><input id="importBackup" type="file" accept="application/json,.json" hidden></div>
      <p class="hint" id="backupMsg"></p>
    </section>`
  const content = `
    <section class="page-intro"><p class="eyebrow">A tua conta</p><h1>Perfil</h1><p>As tuas preferências e o resumo da tua coleção.</p></section>
    <section class="profile-summary">
      <div class="profile-avatar">${icon('profile')}</div>
      <div><p class="eyebrow">Colecionador</p><h2>O meu perfil</h2><p>${data.binders.length} ${data.binders.length === 1 ? 'binder' : 'binders'} · ${ownedCards.length} ${ownedCards.length === 1 ? 'carta adquirida' : 'cartas adquiridas'}</p></div>
    </section>
    <section class="section-block profile-collection">
      <div class="section-heading"><div><p class="eyebrow">Resumo da coleção</p><h2>Valor das cartas</h2></div></div>
      <div class="collection-value">
        <span>Valor total estimado</span><strong class="collection-total">${money(totalValue)}</strong>
      </div>
    </section>
    <section class="section-block preferences-section">
      <div class="section-heading"><div><p class="eyebrow">Personaliza a aplicação</p><h2>Aparência</h2></div></div>
      <div class="theme-setting">
        <span class="theme-icon">${icon(data.theme === 'dark' ? 'moon' : 'sun')}</span>
        <span class="theme-copy"><strong>${data.theme === 'dark' ? 'Modo noturno' : 'Modo claro'}</strong><small>${data.theme === 'dark' ? 'Confortável em ambientes escuros' : 'Visual luminoso para o dia'}</small></span>
        <button id="themeToggle" class="theme-toggle ${data.theme === 'dark' ? 'is-dark' : ''}" role="switch" aria-checked="${data.theme === 'dark'}" aria-label="Ativar modo ${data.theme === 'dark' ? 'claro' : 'noturno'}"><span></span></button>
      </div>
    </section>
    ${accountHtml}
    ${backupHtml}`
  renderShell(content, 'profile')
  on('themeToggle', 'click', () => {
    data.theme = data.theme === 'dark' ? 'light' : 'dark'
    save()
    renderProfile()
  })
  on('syncNow', 'click', async e => {
    e.target.disabled = true
    clearTimeout(pushTimer)
    try { await pullIfNewer() } catch (err) { sync.status = 'erro'; sync.msg = String(err.message || err) }
    render()
  })
  on('signOut', 'click', () => signOut())
  on('goLogin', 'click', () => renderLogin())
  on('exportBackup', 'click', async e => {
    e.target.disabled = true
    const msg = document.getElementById('backupMsg')
    msg.textContent = 'A preparar o backup…'
    try { const r = await exportBackup(); msg.textContent = `Backup guardado: ${r.binders} binder(s), ${r.notes} nota(s), ${r.photos} foto(s).` } catch { msg.textContent = 'Não consegui criar o backup.' }
    e.target.disabled = false
  })
  on('importBackupBtn', 'click', () => document.getElementById('importBackup').click())
  on('importBackup', 'change', async e => {
    const file = e.target.files[0]; if (!file) return
    const msg = document.getElementById('backupMsg')
    msg.textContent = 'A importar…'
    const r = await importBackup(file)
    e.target.value = ''
    if (r && r.ok) { renderProfile(); document.getElementById('backupMsg').textContent = `Backup importado: ${r.resumo}.` }
    else msg.textContent = r === 'cancelado' ? '' : r
  })
}

// cada item ocupa 1 slot, exceto fotos "largas" (span 2)
const spanOf = it => (it.t === 'photo' ? it.span : 1)
const used = items => items.reduce((n, it) => n + spanOf(it), 0)
function fits(items, cols, rows) {
  let pos = 0
  for (const it of items) {
    const span = spanOf(it)
    if ((pos % cols) + span > cols) return false // um filler largo não pode começar na última coluna
    pos += span
  }
  return pos <= cols * rows
}
const curBinder = () => data.binders.find(b => b.id === view.binderId)
const cardsOf = b => b.pages.flatMap(p => p.items).filter(i => i.t === 'card')

/* ---------- fotos (IndexedDB) ---------- */
const dbp = new Promise((resolve, reject) => {
  const r = indexedDB.open('pokebinder', 1)
  r.onupgradeneeded = () => r.result.createObjectStore('photos')
  r.onsuccess = () => resolve(r.result)
  r.onerror = () => reject(r.error)
})
function idb(mode, fn) {
  return dbp.then(db => new Promise((resolve, reject) => {
    const t = db.transaction('photos', mode)
    const req = fn(t.objectStore('photos'))
    t.oncomplete = () => resolve(req.result)
    t.onerror = () => reject(t.error)
    t.onabort = () => reject(t.error)
  }))
}
const urls = new Map()
const photoPath = key => (key.startsWith('seed/') ? `${user.id}/${key}` : `${user.id}/photos/${key}`)
// key = id de uma foto minha, ou "seed/img/p01_s1.webp" (imagens do binder PC)
async function photoUrl(key) {
  if (urls.has(key)) return urls.get(key)
  let blob = await idb('readonly', s => s.get(key)).catch(() => null)
  if (!blob && user) {
    try {
      const { data: file, error } = await cloud().download(photoPath(key))
      if (!error && file) { blob = file; await idb('readwrite', s => s.put(blob, key)).catch(() => {}) }
    } catch {}
  }
  if (!blob) return key.startsWith('seed/') ? BASE + key : '' // em desenvolvimento, usa a pasta public/seed se existir
  const u = URL.createObjectURL(blob)
  urls.set(key, u)
  return u
}
async function storePhoto(pid, blob) {
  await idb('readwrite', s => s.put(blob, pid))
  if (user) uploadPhoto(pid, blob)
}
async function uploadPhoto(pid, blob) {
  try {
    const { error } = await cloud().upload(`${user.id}/photos/${pid}`, blob, { contentType: blob.type || 'image/jpeg', upsert: true })
    if (error) throw error
  } catch { sync.status = 'erro'; sync.msg = 'Há fotos por enviar para a nuvem.' }
}
function forgetPhoto(pid) {
  const u = urls.get(pid)
  if (u) URL.revokeObjectURL(u)
  urls.delete(pid)
  if (user) cloud().remove([`${user.id}/photos/${pid}`]).catch(() => {})
  return idb('readwrite', s => s.delete(pid)).catch(() => {})
}
async function shrink(file, max = 1400) {
  const bmp = await createImageBitmap(file)
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * k)
  c.height = Math.round(bmp.height * k)
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height)
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.85))
  return { blob, wide: bmp.width / bmp.height > 1.15 }
}
const pidInUse = pid => data.library.some(e => e.pid === pid) || data.binders.some(b => b.pages.some(p => p.items.some(i => i.pid === pid)))
async function releasePhoto(pid) { if (pid && !pidInUse(pid)) await forgetPhoto(pid) }
async function hydratePhotos() {
  $app.querySelectorAll('img[data-url]').forEach(img => { // link de imagem que falhe → espaço reservado
    const fallback = () => { if (img.isConnected) img.outerHTML = img.dataset.ph }
    if (img.complete && img.naturalWidth === 0) fallback(); else img.addEventListener('error', fallback, { once: true })
  })
  await Promise.all([...$app.querySelectorAll('img[data-photo]')].map(async img => {
    const u = await photoUrl(img.dataset.photo)
    if (u && img.isConnected) img.src = u
  }))
}

/* ---------- conta e sincronização (Supabase) ---------- */
let user = null
let seedAvailable = false
let pushTimer = null
const sync = { status: 'offline', at: null, msg: '' }
const cloud = () => sb.storage.from('pokebinder')
const SYNCED_FLAG = 'pokebinder-synced'
const hasData = d => d.binders.length || d.notes.length || d.events.length || d.library.length

function schedulePush() {
  if (!user) return
  sync.status = 'pendente'
  clearTimeout(pushTimer)
  pushTimer = setTimeout(pushNow, 1500)
}
async function pushNow() {
  if (!user) return
  const { error } = await sb.from('app_state').upsert({ user_id: user.id, data, updated_at: data._rev || new Date().toISOString() })
  if (error) { sync.status = 'erro'; sync.msg = error.message; return }
  sync.status = 'ok'; sync.at = Date.now(); sync.msg = ''
  localStorage.setItem(SYNCED_FLAG, user.id)
}
// devolve true se trouxe dados mais recentes da nuvem
async function pullIfNewer() {
  const { data: row, error } = await sb.from('app_state').select('data, updated_at').maybeSingle()
  if (error) { sync.status = 'erro'; sync.msg = error.message; return false }
  if (!row) { data._rev ||= new Date().toISOString(); await pushNow(); return false } // primeira vez: envia o que há neste aparelho
  const remote = Date.parse(row.updated_at), local = Date.parse(data._rev || '1970-01-01')
  if (remote > local) {
    data = normalize(row.data)
    data._rev = row.updated_at
    localStorage.setItem(KEY, JSON.stringify(data))
    localStorage.setItem(SYNCED_FLAG, user.id)
    sync.status = 'ok'; sync.at = Date.now(); sync.msg = ''
    return true
  }
  if (local > remote) await pushNow()
  else { sync.status = 'ok'; sync.at = Date.now() }
  return false
}
// 1.ª sincronização neste aparelho: se houver dados dos dois lados, pergunta qual manter
async function firstSync() {
  const { data: row, error } = await sb.from('app_state').select('data, updated_at').maybeSingle()
  if (error) { sync.status = 'erro'; sync.msg = error.message; return }
  const neverSynced = localStorage.getItem(SYNCED_FLAG) !== user.id
  if (row && neverSynced && hasData(data) && row.data && row.data.binders && row.data.binders.length) {
    const useCloud = confirm('Há dados neste aparelho e também na tua conta.\n\nOK = usar os da conta (os deste aparelho são substituídos)\nCancelar = enviar os deste aparelho para a conta')
    if (useCloud) { data = normalize(row.data); data._rev = row.updated_at; localStorage.setItem(KEY, JSON.stringify(data)); localStorage.setItem(SYNCED_FLAG, user.id); sync.status = 'ok'; sync.at = Date.now() }
    else { data._rev = new Date().toISOString(); localStorage.setItem(KEY, JSON.stringify(data)); await pushNow() }
    return
  }
  await pullIfNewer()
}
async function syncPhotos() {
  if (!user) return
  const pids = new Set([...data.library.map(e => e.pid), ...data.binders.flatMap(b => b.pages.flatMap(p => p.items.map(i => i.pid)))].filter(Boolean))
  if (!pids.size) return
  const { data: remote } = await cloud().list(`${user.id}/photos`, { limit: 1000 })
  const have = new Set((remote || []).map(f => f.name))
  for (const pid of pids) {
    if (have.has(pid)) continue
    const blob = await idb('readonly', s => s.get(pid)).catch(() => null)
    if (blob) await uploadPhoto(pid, blob)
  }
}
// descarrega em segundo plano as imagens do binder PC, para funcionarem sem rede
async function prefetchSeed() {
  const fila = [...new Set(data.binders.flatMap(b => b.pages.flatMap(p => p.items.map(i => i.src))).filter(k => k && k.startsWith('seed/')))]
  const worker = async () => {
    while (fila.length) {
      const k = fila.shift()
      const have = await idb('readonly', s => s.get(k)).catch(() => null)
      if (!have) await photoUrl(k)
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker))
}
async function loadSeedJson() {
  if (user) {
    try {
      const { data: file, error } = await cloud().download(`${user.id}/seed/binder.json`)
      if (!error && file) return JSON.parse(await file.text())
    } catch {}
  }
  return (await fetch(`${BASE}seed/binder.json`)).json() // desenvolvimento: ficheiro local
}

/* ---------- importar listas de cartas (texto ou CSV) ---------- */
function splitLine(line, sep) {
  const out = []; let cur = '', q = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') { if (q && line[i + 1] === '"') { cur += '"'; i++ } else q = !q }
    else if (ch === sep && !q) { out.push(cur.trim()); cur = '' }
    else cur += ch
  }
  out.push(cur.trim())
  return out
}
function normLang(raw) {
  const t = String(raw || '').trim().toLowerCase()
  if (!t) return data.lang || 'en'
  if (LANGS.some(([c]) => c === t)) return t
  if (/simpl|zh-?cn|chs/.test(t)) return 'zh-cn'
  if (/trad|zh-?tw|cht|taiwan/.test(t)) return 'zh-tw'
  if (/chin|zh/.test(t)) return 'zh-cn'
  if (/^(ja|jp)|jap|jpn/.test(t)) return 'ja'
  if (/^ko|cor|kor/.test(t)) return 'ko'
  if (/^en|ingl|eng/.test(t)) return 'en'
  if (/^fr|fran/.test(t)) return 'fr'
  if (/^de|alem|ger/.test(t)) return 'de'
  if (/^es|espan|spa/.test(t)) return 'es'
  if (/^it|ital/.test(t)) return 'it'
  if (/^pt|portu/.test(t)) return 'pt'
  return data.lang || 'en'
}
function parseCardList(text) {
  const lines = String(text).split(/\r?\n/).map(l => l.trim()).filter(Boolean)
  if (!lines.length) return []
  const sepOf = l => (l.includes('\t') ? '\t' : l.includes(';') ? ';' : ',')
  const syn = { name: ['nome', 'name', 'carta', 'card'], lang: ['lang', 'lingua', 'língua', 'idioma', 'language'], ref: ['ref', 'set', 'numero', 'número', 'number', 'set e número', 'set e numero'], price: ['price', 'preco', 'preço', 'valor'], url: ['url', 'link', 'imagem', 'image'] }
  let map = { name: 0, lang: 1, ref: 2, price: 3, url: 4 }, start = 0
  const first = splitLine(lines[0], sepOf(lines[0])).map(c => c.toLowerCase())
  if (first.some(c => syn.name.includes(c)) && first.length > 1 && first.some(c => [...syn.lang, ...syn.ref, ...syn.price, ...syn.url].includes(c))) {
    map = {}
    for (const [k, names] of Object.entries(syn)) { const i = first.findIndex(c => names.includes(c)); if (i >= 0) map[k] = i }
    start = 1
  }
  const out = []
  for (const line of lines.slice(start)) {
    const c = splitLine(line, sepOf(line))
    const name = (c[map.name] || '').trim()
    if (!name) continue
    const priceRaw = Number(String(c[map.price] ?? '').replace(/[€\s]/g, '').replace(',', '.'))
    const item = { name, lang: normLang(c[map.lang]) }
    const ref = (c[map.ref] || '').trim(), url = (c[map.url] || '').trim()
    if (ref) item.ref = ref
    if (/^https?:\/\//i.test(url)) item.url = url
    if (priceRaw > 0) { item.price = priceRaw; item.priceAt = Date.now() }
    out.push(item)
  }
  return out
}

/* ---------- backup (exportar e importar) ---------- */
const blobToDataUrl = blob => new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.onerror = reject; r.readAsDataURL(blob) })
async function exportBackup() {
  const keys = new Set([...data.library.map(e => e.pid), ...data.binders.flatMap(b => b.pages.flatMap(p => p.items.map(i => i.pid)))].filter(Boolean))
  const photos = {}
  for (const pid of keys) {
    await photoUrl(pid) // garante que a foto está neste aparelho (descarrega da conta, se preciso)
    const blob = await idb('readonly', s => s.get(pid)).catch(() => null)
    if (blob) photos[pid] = await blobToDataUrl(blob)
  }
  const file = new Blob([JSON.stringify({ app: 'raptor-rips', version: 1, exportedAt: new Date().toISOString(), data, photos })], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file); a.download = `raptor-rips-backup-${today()}.json`
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
  return { binders: data.binders.length, notes: data.notes.length, photos: Object.keys(photos).length }
}
// devolve uma mensagem de erro, 'cancelado', ou { ok: true, ... }
async function importBackup(file) {
  let obj
  try { obj = JSON.parse(await file.text()) } catch { return 'Esse ficheiro não é um backup válido.' }
  if (!obj || obj.app !== 'raptor-rips' || !obj.data || !Array.isArray(obj.data.binders)) return 'Esse ficheiro não parece ser um backup do Raptor Rips.'
  const d = obj.data, when = obj.exportedAt ? new Date(obj.exportedAt).toLocaleDateString('pt-PT') : 'data desconhecida'
  const resumo = `${d.binders.length} binder(s), ${(d.notes || []).length} nota(s), ${Object.keys(d.ratings || {}).length} Pokémon classificados, ${Object.keys(obj.photos || {}).length} foto(s)`
  if (!confirm(`Importar este backup (${when})?\n\n${resumo}\n\nOs dados atuais, neste aparelho e na tua conta, serão SUBSTITUÍDOS.`)) return 'cancelado'
  for (const [pid, url] of Object.entries(obj.photos || {})) {
    try { await storePhoto(pid, await (await fetch(url)).blob()) } catch {}
  }
  data = normalize(d)
  urls.clear()
  view.noteEditId = null
  save()
  return { ok: true, resumo }
}

// o Supabase só aceita email: o ID de utilizador é convertido num endereço interno (nunca recebe mensagens)
const ID_DOMAIN = 'pokebinder.app'
function emailFor(id) {
  const v = id.trim().toLowerCase()
  if (v.includes('@')) return v // contas antigas, criadas com um email verdadeiro
  return /^[a-z0-9._-]{3,24}$/.test(v) ? `${v}@${ID_DOMAIN}` : null
}
const displayId = email => (email && email.endsWith('@' + ID_DOMAIN) ? email.slice(0, -ID_DOMAIN.length - 1) : email || '')
async function dropForeignLocalData() { // dados locais de outra conta nunca passam para esta
  const prev = localStorage.getItem(SYNCED_FLAG)
  if (prev && prev !== user.id) {
    localStorage.removeItem(KEY); localStorage.removeItem(SYNCED_FLAG)
    await idb('readwrite', s => s.clear()).catch(() => {})
    urls.clear()
    data = load()
  }
}
function renderLogin(msg = '', mode = 'login', keep = '') {
  document.documentElement.dataset.theme = data.theme
  const signup = mode === 'signup'
  $app.innerHTML = `
    <main class="screen login">
      <section class="page-intro login-hero"><img class="login-logo" src="${BASE}logo.webp" alt="Raptor Rips"><h1>${signup ? 'Criar conta' : 'Entrar'}</h1>
        <p>${signup ? 'Escolhe um ID de utilizador e uma palavra-passe. Cada pessoa tem os seus binders privados.' : 'Os teus binders ficam guardados na tua conta, privados.'}</p></section>
      <form id="loginForm" class="login-form">
        <input name="username" type="text" value="${esc(keep)}" placeholder="ID de utilizador" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" required />
        <input name="password" type="password" placeholder="Palavra-passe" autocomplete="${signup ? 'new-password' : 'current-password'}" required />
        ${signup ? '<input name="password2" type="password" placeholder="Repete a palavra-passe" autocomplete="new-password" required />' : ''}
        <button class="primary-button">${signup ? 'Criar conta' : 'Entrar'}</button>
        <p class="hint">${esc(msg)}</p>
        ${signup ? '<p class="hint">Atenção: não há recuperação de palavra-passe. Quando o browser perguntar, escolhe guardá-la.</p>' : ''}
      </form>
      <button id="switchMode" class="text-button" type="button">${signup ? 'Já tenho conta' : 'Criar uma conta nova'}</button>
    </main>`
  on('switchMode', 'click', () => renderLogin('', signup ? 'login' : 'signup'))
  on('loginForm', 'submit', async e => {
    e.preventDefault()
    const f = new FormData(e.target)
    const id = String(f.get('username')).trim(), password = String(f.get('password'))
    const email = emailFor(id)
    if (!email) return renderLogin('O ID deve ter 3 a 24 caracteres: letras, números, ponto, hífen ou _ (sem espaços).', mode, id)
    if (signup) {
      if (password.length < 8) return renderLogin('A palavra-passe precisa de pelo menos 8 caracteres.', mode, id)
      if (password !== String(f.get('password2'))) return renderLogin('As palavras-passe não coincidem.', mode, id)
      const { data: res, error } = await sb.auth.signUp({ email, password })
      if (error) return renderLogin(/registered|exists/i.test(error.message) ? 'Esse ID já existe. Escolhe outro.' : `Não foi possível criar a conta: ${error.message}`, mode, id)
      if (res.session) user = res.user
      else {
        const r = await sb.auth.signInWithPassword({ email, password })
        if (r.error || !r.data.user) return renderLogin('Conta criada, mas ainda não está ativa. Tenta entrar daqui a pouco.', 'login', id)
        user = r.data.user
      }
    } else {
      const { data: res, error } = await sb.auth.signInWithPassword({ email, password })
      if (error || !res || !res.user) return renderLogin('ID ou palavra-passe errados.', mode, id)
      user = res.user
    }
    $app.innerHTML = '<main class="screen"><p class="hint">A sincronizar…</p></main>'
    await dropForeignLocalData()
    await startSession()
  })
}
async function detectSeed() {
  try {
    const { data: files } = await cloud().list(`${user.id}/seed`, { limit: 20 })
    seedAvailable = (files || []).some(f => f.name === 'binder.json')
  } catch { seedAvailable = false }
}
async function startSession() {
  await detectSeed()
  try { await firstSync() } catch (e) { sync.status = 'erro'; sync.msg = String(e.message || e) }
  render()
  syncPhotos().catch(() => {})
  prefetchSeed().catch(() => {})
}
async function signOut() {
  if (!confirm('Terminar sessão neste aparelho? Os dados continuam guardados na tua conta.')) return
  clearTimeout(pushTimer)
  await pushNow()
  if (sync.status === 'erro' && !confirm('Há alterações que não foram enviadas. Terminar mesmo assim?')) return
  await sb.auth.signOut()
  seedAvailable = false
  localStorage.removeItem(KEY); localStorage.removeItem(SYNCED_FLAG)
  await idb('readwrite', s => s.clear()).catch(() => {})
  urls.clear()
  user = null
  data = load()
  view.page = 'dashboard'
  renderLogin()
}
async function boot() {
  if (!SUPABASE_URL || SUPABASE_URL.includes('COLOCA')) {
    $app.innerHTML = '<main class="screen"><section class="page-intro"><h1>Falta configurar</h1><p>Abre o ficheiro <strong>src/config.js</strong> e escreve o endereço e a chave pública do teu projeto Supabase.</p></section></main>'
    return
  }
  $app.innerHTML = '<main class="screen"><p class="hint">A abrir…</p></main>'
  let session = null
  try { session = (await sb.auth.getSession()).data.session } catch {}
  if (!session) {
    if (!navigator.onLine && data.binders.length) return render() // sem rede: usa os dados deste aparelho
    return renderLogin()
  }
  user = session.user
  await startSession()
}
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState !== 'visible' || !user || view.page === 'link') return
  try { if (await pullIfNewer()) render() } catch {}
})
window.addEventListener('online', () => { if (user) schedulePush() })
sb.auth.onAuthStateChange(event => { if (event === 'SIGNED_OUT' && user) { user = null; renderLogin() } })

/* ---------- operações ---------- */
function addItem(b, item) {
  let pg = b.pages[view.pageIdx]
  if (item.t === 'photo' && item.span === 2 && !fits([...pg.items, item], b.cols, b.rows)) item.span = 1
  if (!fits([...pg.items, item], b.cols, b.rows)) {
    pg = { items: [] } // página cheia: abre uma nova a seguir
    b.pages.splice(view.pageIdx + 1, 0, pg)
    view.pageIdx++
  }
  pg.items.push(item)
  save()
}

/* ---------- ecrãs ---------- */
function render() {
  document.body.classList.remove('nt-lock')
  if (view.page === 'info') return renderInfo()
  if (view.page === 'pessoal') return ps.render()
  if (view.page === 'calendar') return renderCalendar()
  if (view.page === 'notes') return renderNotes()
  if (view.page === 'binders') return renderBinders()
  if (view.page === 'binder') return renderBinder()
  if (view.page === 'link') return renderLink()
  if (view.page === 'files') return renderFiles()
  if (view.page === 'arcade') return arcade.render()
  if (['pokemon', 'team', 'teamEdit', 'rate'].includes(view.page)) return pk.render(view.page)
  if (view.page === 'value') return renderValue()
  if (view.page === 'profile') return renderProfile()
  renderDashboard()
}

function categoryOptions(selected = '') {
  return data.categories.map(category => `<option value="${esc(category)}" ${category === selected ? 'selected' : ''}>${esc(category)}</option>`).join('')
}

const noteTitle = note => note.title || note.text || 'Sem título'
const noteBody = note => note.body || ''
const noteDateLabel = note => note.dueDate ? ` · ${formatDate(note.dueDate)}` : ''
const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character]))
function sanitizeNoteHtml(value) {
  const parsed = new DOMParser().parseFromString(String(value), 'text/html')
  const allowedTags = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'UL', 'OL', 'LI', 'P', 'DIV', 'BR'])
  const serialize = node => {
    if (node.nodeType === Node.TEXT_NODE) return escapeHtml(node.textContent || '')
    if (node.nodeType !== Node.ELEMENT_NODE) return ''
    const tag = node.tagName
    const content = [...node.childNodes].map(serialize).join('')
    if (!allowedTags.has(tag)) return content
    if (tag === 'BR') return '<br>'
    const alignment = node.style.textAlign === 'center' ? ' class="note-align-center"' : ''
    return `<${tag.toLowerCase()}${alignment}>${content}</${tag.toLowerCase()}>`
  }
  return [...parsed.body.childNodes].map(serialize).join('')
}
const noteBodyMarkup = note => note.bodyFormat === 'html'
  ? sanitizeNoteHtml(noteBody(note))
  : escapeHtml(noteBody(note)).replace(/\r?\n/g, '<br>')

function renderDashboard() {
  const date = new Date()
  const upcoming = [
    ...data.events.filter(event => event.date >= today()).map(event => ({ ...event, kind: 'event' })),
    ...data.notes.filter(note => !note.done && note.dueDate && note.dueDate >= today()).map(note => ({ ...note, title: noteTitle(note), date: note.dueDate, kind: 'note' }))
  ].sort((a, b) => (a.date + ' ' + (a.time || '00:00')).localeCompare(b.date + ' ' + (b.time || '00:00'))).slice(0, 5)
  const activeNotes = data.notes.filter(note => !note.done)
  const firstName = new Intl.DateTimeFormat('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' }).format(date)
  const content = `
    <section class="welcome">
      <p class="eyebrow">${esc(firstName)}</p>
      <h1>O teu dia, num só lugar.</h1>
      <p>Planos, lembretes e pequenas coisas que não queres esquecer.</p>
    </section>
    <section class="section-block">
      <div class="section-heading"><div><p class="eyebrow">Centro de notificações</p><h2>A seguir</h2></div><button class="text-button" id="openCalendar">Ver calendário →</button></div>
      ${upcoming.length ? `<div class="notification-list">${upcoming.map(event => `
        <article class="notification-card kind-${event.kind}">
          <span class="notification-mark" style="--category-color:${categoryColor(event.category)}">${icon(event.kind === 'note' ? 'notes' : 'calendar')}</span>
          <div class="notification-copy"><strong>${esc(event.title)}</strong><small><b class="kind-tag kind-${event.kind}">${event.kind === 'note' ? 'Nota' : 'Marcação'}</b> · ${formatDate(event.date)}${event.time ? ' · ' + esc(event.time) : ''}${event.date === today() ? ' · Hoje' : ''}</small></div>
          <span class="category-pill" style="--category-color:${categoryColor(event.category)}">${esc(event.category)}</span>
        </article>`).join('')}</div>` : `<div class="empty-card"><span class="empty-icon">${icon('calendar')}</span><strong>Agenda tranquila</strong><p>Os teus próximos eventos aparecem aqui.</p><button class="button-secondary" id="addFirstEvent">Adicionar uma data</button></div>`}
    </section>
    <section class="section-block notes-section">
      <div class="section-heading"><div><p class="eyebrow">As tuas ideias</p><h2>Notas</h2></div><div class="notes-heading-actions"><span class="count-badge">${activeNotes.length}</span><button class="text-button" id="openNotes">Ver todas →</button></div></div>
      ${data.notes.length ? `<div class="dashboard-notes">${data.notes.slice(0, 3).map(note => `
        <article class="dashboard-note ${note.done ? 'is-done' : ''}">
          <strong>${esc(noteTitle(note))}</strong>
          ${noteBody(note) ? `<div class="note-rich-content">${noteBodyMarkup(note)}</div>` : ''}
          ${checklistHtml(note, 'data-ditem', 4)}
          <small>${esc(note.category || 'Pessoal')}${noteDateLabel(note)}</small>
        </article>`).join('')}</div>` : '<p class="empty-inline">As notas que criares aparecem aqui.</p>'}
      <button class="button-secondary notes-create-button" id="createNote">Criar nota</button>
    </section>
    <section class="collection-banner">
      <span class="collection-ball">✦</span><div><strong>Uma coleção em crescimento</strong><small>${data.binders.length} ${data.binders.length === 1 ? 'binder criado' : 'binders criados'}</small></div>
      <button class="text-button" id="openBinders">Explorar →</button>
    </section>`
  renderShell(content, 'dashboard')

  on('openCalendar', 'click', () => { view.page = 'calendar'; render() })
  on('addFirstEvent', 'click', () => { view.page = 'calendar'; render() })
  on('openBinders', 'click', () => { view.page = 'binders'; render() })
  on('openNotes', 'click', () => { view.page = 'notes'; render() })
  on('createNote', 'click', () => { view.page = 'notes'; view.noteEditId = 'new'; render() })
  $app.querySelectorAll('input[data-ditem]').forEach(box => box.addEventListener('change', () => { toggleNoteItem(box.dataset.ditem); renderDashboard() }))
}

const noteItems = note => (Array.isArray(note.items) ? note.items : [])
const noteText = note => `${noteTitle(note)} ${String(noteBody(note)).replace(/<[^>]*>/g, ' ')} ${noteItems(note).map(i => i.text).join(' ')}`.toLowerCase()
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
  const items = noteItems(note)
  if (!items.length) return ''
  const done = items.filter(i => i.done).length
  const shown = limit ? items.slice(0, limit) : items
  return `<div class="nt-checklist">${moneyHtml(note)}
    <div class="nt-progress-row"><span class="nt-progress"><i style="width:${Math.round(done / items.length * 100)}%"></i></span><small>${done}/${items.length}</small></div>
    <ul>${shown.map(it => `<li class="${it.done ? 'done' : ''}"><label><input type="checkbox" ${attr}="${note.id}:${it.id}" ${it.done ? 'checked' : ''}><span class="nt-box" aria-hidden="true"></span><span class="nt-text">${esc(it.text)}</span>${note.valueMode && it.price != null && it.price !== '' ? `<span class="nt-price">${eur(it.price)}</span>` : ''}</label></li>`).join('')}</ul>
    ${limit && items.length > limit ? `<small class="nt-more">+${items.length - limit} itens</small>` : ''}
    ${!limit && done ? `<button class="text-button" data-clear-done="${note.id}">Limpar feitos</button>` : ''}
  </div>`
}
function toggleNoteItem(ref) {
  const [noteId, itemId] = ref.split(':')
  const note = data.notes.find(n => n.id === noteId)
  const item = note && noteItems(note).find(i => i.id === itemId)
  if (item) { item.done = !item.done; save() }
}
function renderNotes() {
  const editId = view.noteEditId || null
  const editing = editId && editId !== 'new' && editId !== 'newlist' ? data.notes.find(n => n.id === editId) || null : null
  if (editId && !editing && editId !== 'new' && editId !== 'newlist') view.noteEditId = null
  const filter = view.noteFilter || 'all'
  const matches = n => {
    const q = (view.noteQuery || '').trim().toLowerCase() // lido de cada vez, para a pesquisa ao escrever
    return (filter === 'all' || n.category === filter) && (!q || noteText(n).includes(q))
  }
  const card = note => `
    <article class="nt-card ${note.done ? 'is-done' : ''}">
      <div class="saved-note-heading">
        <button class="note-check ${note.done ? 'is-done' : ''}" data-note-toggle="${note.id}" aria-label="${note.done ? 'Reabrir nota' : 'Concluir nota'}" aria-pressed="${Boolean(note.done)}">${note.done ? '✓' : ''}</button>
        <h3>${esc(noteTitle(note))}</h3>
        <button class="note-edit" data-note-edit="${note.id}" aria-label="Editar nota" title="Editar">✎</button>
        <button class="note-delete" data-note-delete="${note.id}" aria-label="Apagar nota" title="Apagar">×</button>
      </div>
      ${noteBody(note) ? `<div class="saved-note-body note-rich-content">${noteBodyMarkup(note)}</div>` : ''}
      ${checklistHtml(note)}
      <small class="nt-meta">${esc(note.category || 'Pessoal')}${noteDateLabel(note)}</small>
    </article>`
  const boardHtml = () => {
    const mine = data.notes.filter(matches)
    const active = mine.filter(n => !n.done), done = mine.filter(n => n.done)
    if (!data.notes.length) return '<div class="empty-card"><strong>Ainda não tens notas</strong><p>Cria uma nota de texto ou uma lista de tarefas.</p></div>'
    if (!mine.length) return '<p class="empty-inline">Nenhuma nota encontrada.</p>'
    return `${active.length ? `<div class="nt-board">${active.map(card).join('')}</div>` : '<p class="empty-inline">Sem notas por fazer. 🎉</p>'}
      ${done.length ? `<details class="nt-done"><summary>Concluídas (${done.length})</summary><div class="nt-board">${done.map(card).join('')}</div></details>` : ''}`
  }
  const cats = ['all', ...data.categories]
  const catOptions = categoryOptions(editing ? editing.category : (filter !== 'all' ? filter : data.categories[0])) +
    (editing && editing.category && !data.categories.includes(editing.category) ? `<option value="${esc(editing.category)}" selected>${esc(editing.category)}</option>` : '')
  const modal = !editId ? '' : `
    <div class="nt-modal" id="ntModal" role="dialog" aria-modal="true" aria-label="${editing ? 'Editar nota' : 'Nova nota'}">
      <div class="nt-sheet">
        <div class="nt-sheet-head"><h2>${editing ? 'Editar nota' : editId === 'newlist' ? 'Nova lista' : 'Nova nota'}</h2><button type="button" id="ntClose" class="nt-close" aria-label="Fechar">✕</button></div>
        <form class="note-form" id="newNote">
          <label for="noteTitle">Título</label>
          <input id="noteTitle" name="title" placeholder="Dá um título à nota" value="${esc(editing ? noteTitle(editing) : '')}" required>
          <label for="noteBody">Texto <small>(opcional)</small></label>
          <div class="note-toolbar" role="toolbar" aria-label="Formatação do texto">
            <button type="button" data-note-command="bold" aria-label="Negrito" title="Negrito"><strong>N</strong></button>
            <button type="button" data-note-command="italic" aria-label="Itálico" title="Itálico"><em>I</em></button>
            <button type="button" data-note-command="underline" aria-label="Sublinhado" title="Sublinhado"><u>S</u></button>
            <span class="note-toolbar-divider" aria-hidden="true"></span>
            <button type="button" data-note-command="insertUnorderedList" aria-label="Lista com pontos" title="Lista com pontos">• Lista</button>
            <button type="button" data-note-command="insertOrderedList" aria-label="Lista numerada" title="Lista numerada">1. Lista</button>
            <span class="note-toolbar-divider" aria-hidden="true"></span>
            <button type="button" data-note-command="justifyCenter" aria-label="Centrar texto" title="Centrar texto">≡</button>
          </div>
          <div id="noteBody" class="note-editor" contenteditable="true" role="textbox" aria-label="Texto da nota" aria-multiline="true" data-placeholder="Escreve aqui a tua nota, sem limite de tamanho…"></div>
          <div class="check-editor">
            <label for="newItemText">Lista de tarefas <small>(opcional, com caixas para marcar)</small></label>
            <ul id="draftItems" class="draft-items"></ul>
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
          </div>
          <div class="note-form-options">
            <label for="noteCategory">Categoria</label>
            <select id="noteCategory" name="category" aria-label="Categoria da nota">${catOptions}</select>
            <label class="note-date-field" for="noteDueDate"><span>Data (opcional)</span><input id="noteDueDate" name="dueDate" type="date" value="${esc(editing ? editing.dueDate || '' : '')}" aria-label="Data de lembrete (opcional)"></label>
          </div>
          <button class="primary-button" type="submit">${editing ? 'Guardar alterações <span>✓</span>' : 'Guardar nota <span>+</span>'}</button>
          <button class="button-secondary" type="button" id="cancelNoteEdit">Cancelar</button>
        </form>
      </div>
    </div>`
  const content = `
    <section class="page-intro"><p class="eyebrow">As tuas ideias</p><h1>Notas</h1><p>Texto, listas de tarefas e tudo o que não queres esquecer.</p></section>
    <div class="nt-toolbar">
      <input id="noteSearch" class="nt-search" type="search" placeholder="Pesquisar notas…" value="${esc(view.noteQuery || '')}" autocomplete="off">
      <button class="primary-button" id="newNoteBtn" type="button">+ Nova nota</button>
      <button class="button-secondary" id="newListBtn" type="button">☑ Nova lista</button>
    </div>
    <div class="nt-chips">${cats.map(c => `<button type="button" class="nt-chip ${filter === c ? 'on' : ''}" data-notecat="${esc(c)}">${c === 'all' ? 'Todas' : esc(c)}</button>`).join('')}</div>
    <div id="ntBoard">${boardHtml()}</div>
    ${modal}`
  renderShell(content, 'notes')
  document.body.classList.toggle('nt-lock', Boolean(editId))

  const closeEditor = () => { view.noteEditId = null; renderNotes() }
  const paintBoard = () => { document.getElementById('ntBoard').innerHTML = boardHtml() }
  on('noteSearch', 'input', e => { view.noteQuery = e.target.value; paintBoard() })
  on('newNoteBtn', 'click', () => { view.noteEditId = 'new'; renderNotes() })
  on('newListBtn', 'click', () => { view.noteEditId = 'newlist'; renderNotes() })
  $app.querySelectorAll('[data-notecat]').forEach(b => b.addEventListener('click', () => { view.noteFilter = b.dataset.notecat; renderNotes() }))
  on('ntBoard', 'click', e => {
    const t = e.target.closest('[data-note-toggle], [data-note-edit], [data-note-delete], [data-clear-done]')
    if (!t) return
    if (t.dataset.noteToggle) { const n = data.notes.find(x => x.id === t.dataset.noteToggle); if (n) n.done = !n.done; save(); return paintBoard() }
    if (t.dataset.noteEdit) { view.noteEditId = t.dataset.noteEdit; return renderNotes() }
    if (t.dataset.noteDelete) {
      if (!confirm('Apagar esta nota?')) return
      data.notes = data.notes.filter(x => x.id !== t.dataset.noteDelete); save(); return paintBoard()
    }
    if (t.dataset.clearDone) { const n = data.notes.find(x => x.id === t.dataset.clearDone); if (n) { n.items = noteItems(n).filter(i => !i.done); save(); paintBoard() } }
  })
  on('ntBoard', 'change', e => {
    const box = e.target.closest('input[data-item]')
    if (box) { toggleNoteItem(box.dataset.item); paintBoard() }
  })
  if (!editId) return

  // ---- editor (janela) ----
  const editor = document.getElementById('noteBody')
  if (editing) editor.innerHTML = noteBodyMarkup(editing)
  let draft = noteItems(editing || {}).map(i => ({ ...i }))
  let ntMode = editing ? editing.valueMode || '' : ''
  const paintDraft = () => {
    document.getElementById('draftItems').innerHTML = draft.map((it, i) => `<li data-i="${i}">
      <input type="checkbox" class="draft-done" ${it.done ? 'checked' : ''} aria-label="Feito">
      <input type="text" class="draft-text" value="${esc(it.text)}" aria-label="Texto do item">
      <button type="button" data-up aria-label="Subir" ${i === 0 ? 'disabled' : ''}>↑</button>
      <button type="button" data-down aria-label="Descer" ${i === draft.length - 1 ? 'disabled' : ''}>↓</button>
      <button type="button" data-rm aria-label="Remover">✕</button>${ntMode ? `<input type="text" inputmode="decimal" class="draft-price" value="${it.price != null ? esc(String(it.price).replace('.', ',')) : ''}" placeholder="Preço em €" aria-label="Preço do item">` : ''}</li>`).join('')
  }
  const addItems = text => {
    const lines = String(text).split(/\r?\n/).map(l => l.replace(/^\s*(?:[-*•]|\d+[.)]|\[[ xX]?\])\s*/, '').trim()).filter(Boolean)
    if (!lines.length) return
    lines.forEach(t => draft.push({ id: uid(), text: t, done: false }))
    paintDraft()
  }
  paintDraft()
  const modeSel = document.getElementById('noteValueMode'), budgetWrap = document.getElementById('noteBudgetWrap')
  budgetWrap.hidden = !ntMode
  modeSel.addEventListener('change', () => { ntMode = modeSel.value; budgetWrap.hidden = !ntMode; paintDraft() })
  const newItem = document.getElementById('newItemText')
  newItem.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addItems(newItem.value); newItem.value = ''; newItem.focus() } })
  newItem.addEventListener('paste', e => {
    const text = e.clipboardData ? e.clipboardData.getData('text/plain') : ''
    if (/\r?\n/.test(text.trim())) { e.preventDefault(); addItems(text) }
  })
  on('addItem', 'click', () => { addItems(newItem.value); newItem.value = ''; newItem.focus() })
  const list = document.getElementById('draftItems')
  list.addEventListener('input', e => {
    const li = e.target.closest('li'); if (!li) return
    if (e.target.classList.contains('draft-text')) draft[Number(li.dataset.i)].text = e.target.value
    if (e.target.classList.contains('draft-price')) { const it = draft[Number(li.dataset.i)], v = parseMoney(e.target.value); if (Number.isFinite(v)) it.price = v; else delete it.price }
  })
  list.addEventListener('change', e => { const li = e.target.closest('li'); if (li && e.target.classList.contains('draft-done')) draft[Number(li.dataset.i)].done = e.target.checked })
  list.addEventListener('click', e => {
    const li = e.target.closest('li'), b = e.target.closest('button'); if (!li || !b) return
    const i = Number(li.dataset.i)
    if (b.hasAttribute('data-rm')) draft.splice(i, 1)
    else if (b.hasAttribute('data-up') && i > 0) [draft[i - 1], draft[i]] = [draft[i], draft[i - 1]]
    else if (b.hasAttribute('data-down') && i < draft.length - 1) [draft[i + 1], draft[i]] = [draft[i], draft[i + 1]]
    paintDraft()
  })
  on('newNote', 'submit', e => {
    e.preventDefault()
    const form = new FormData(e.target)
    const title = String(form.get('title')).trim()
    if (!title) return
    if (newItem.value.trim()) addItems(newItem.value) // item que ficou escrito e sem Enter
    const body = sanitizeNoteHtml(editor.innerHTML || '')
    const items = draft.map(i => ({ id: i.id, text: String(i.text).trim(), done: Boolean(i.done), ...(Number.isFinite(i.price) ? { price: i.price } : {}) })).filter(i => i.text)
    const fields = { title, body, bodyFormat: 'html', category: String(form.get('category')), dueDate: String(form.get('dueDate') || '') }
    const valueMode = String(form.get('valueMode') || '')
    if (valueMode) { fields.valueMode = valueMode; const bud = parseMoney(form.get('budget')); fields.budget = bud > 0 ? bud : 0 }
    if (editing) {
      Object.assign(editing, fields); delete editing.text; if (!fields.valueMode) { delete editing.valueMode; delete editing.budget }
      if (items.length) editing.items = items; else delete editing.items
    } else {
      data.notes.unshift({ id: uid(), ...fields, done: false, ...(items.length ? { items } : {}) })
    }
    save(); view.noteEditId = null; renderNotes()
  })
  on('ntClose', 'click', closeEditor)
  on('cancelNoteEdit', 'click', closeEditor)
  document.getElementById('ntModal').addEventListener('mousedown', e => { if (e.target.id === 'ntModal') closeEditor() })
  document.getElementById('ntModal').addEventListener('keydown', e => { if (e.key === 'Escape') closeEditor() })
  editor.addEventListener('paste', event => {
    event.preventDefault()
    document.execCommand('insertText', false, event.clipboardData?.getData('text/plain') || '')
  })
  $app.querySelectorAll('[data-note-command]').forEach(button => {
    button.addEventListener('mousedown', event => event.preventDefault())
    button.addEventListener('click', () => { editor.focus(); document.execCommand(button.dataset.noteCommand) })
  })
  setTimeout(() => (editId === 'newlist' ? newItem : document.getElementById('noteTitle')).focus({ preventScroll: true }), 40)
}

function renderCalendar() {
  const month = new Date(view.calendarDate.getFullYear(), view.calendarDate.getMonth(), 1)
  const monthLabel = month.toLocaleDateString('pt-PT', { month: 'long', year: 'numeric' })
  const firstDay = (month.getDay() + 6) % 7
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const monthEvents = data.events.filter(event => {
    const sameMonth = event.date.slice(0, 7) === today(month).slice(0, 7)
    return sameMonth && (view.categoryFilter === 'all' || event.category === view.categoryFilter)
  })
  const cells = []
  for (let i = 0; i < firstDay; i++) cells.push('<span class="calendar-day outside"></span>')
  for (let day = 1; day <= daysInMonth; day++) {
    const key = today(new Date(month.getFullYear(), month.getMonth(), day))
    const events = monthEvents.filter(event => event.date === key)
    cells.push(`<button class="calendar-day ${key === today() ? 'today' : ''} ${key === view.selectedDate ? 'selected' : ''}" data-date="${key}">
      <span>${day}</span>${events.length ? `<i class="day-dots">${events.slice(0, 3).map(event => `<b style="--category-color:${categoryColor(event.category)}"></b>`).join('')}</i>` : ''}
    </button>`)
  }
  while (cells.length % 7) cells.push('<span class="calendar-day outside"></span>')
  const selectedEvents = data.events.filter(event => event.date === view.selectedDate && (view.categoryFilter === 'all' || event.category === view.categoryFilter)).sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'))
  const upcoming = data.events.filter(event => event.date >= today() && (view.categoryFilter === 'all' || event.category === view.categoryFilter))
    .sort((a, b) => (a.date + ' ' + (a.time || '00:00')).localeCompare(b.date + ' ' + (b.time || '00:00'))).slice(0, 8)
  const content = `
    <section class="page-intro"><p class="eyebrow">Organiza o teu tempo</p><h1>Calendário</h1><p>Datas importantes, planos e tudo o que vem a seguir.</p></section>
    <section class="calendar-card">
      <div class="month-header"><button class="icon-button" id="prevMonth" aria-label="Mês anterior">‹</button><h2>${esc(monthLabel)}</h2><button class="icon-button" id="nextMonth" aria-label="Mês seguinte">›</button></div>
      <div class="calendar-grid weekday-labels">${['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((day, i) => `<span>${day}${i === 0 ? '<i>eg</i>' : i === 1 ? '<i>er</i>' : i === 2 ? '<i>ua</i>' : i === 3 ? '<i>ui</i>' : i === 4 ? '<i>ex</i>' : i === 5 ? '<i>áb</i>' : '<i>om</i>'}</span>`).join('')}</div>
      <div class="calendar-grid">${cells.join('')}</div>
      <div class="calendar-legend"><span><i style="--category-color:#e5502f"></i> Os teus eventos</span><span>${monthEvents.length} ${monthEvents.length === 1 ? 'marcação' : 'marcações'} este mês</span></div>
    </section>
    <section class="section-block">
      <div class="section-heading"><div><p class="eyebrow">Personaliza a tua agenda</p><h2>Marcações</h2></div></div>
      <form class="event-form" id="newEvent">
        <input name="title" placeholder="O que tens marcado?" required maxlength="100" aria-label="Título da marcação">
        <div class="form-row"><input name="date" type="date" value="${view.selectedDate}" required aria-label="Data">
          <select name="category" aria-label="Categoria">${categoryOptions(data.categories[0])}</select></div>
        <label class="time-field"><span>Hora (opcional)</span><input name="time" type="time"></label>
        <button class="primary-button">Adicionar à agenda <span>+</span></button>
      </form>
      <details class="category-manager"><summary>Gerir categorias</summary><form id="newCategory" class="category-form"><input name="name" placeholder="Nova categoria" maxlength="24" required><button class="button-secondary">Adicionar</button></form></details>
    </section>
    <section class="section-block">
      <div class="section-heading filter-heading"><div><p class="eyebrow">A tua agenda, filtrada</p><h2>Próximas marcações</h2></div>
        <select id="categoryFilter" aria-label="Filtrar por categoria"><option value="all">Todas</option>${categoryOptions(view.categoryFilter)}</select>
      </div>
      <div class="event-list">${upcoming.length ? upcoming.map(event => `
        <article class="event-card"><span class="event-date"><strong>${dateOf(event.date).getDate()}</strong><small>${dateOf(event.date).toLocaleDateString('pt-PT', { month: 'short' })}</small></span>
          <div class="event-details"><strong>${esc(event.title)}</strong><small><i style="--category-color:${categoryColor(event.category)}"></i>${event.time ? esc(event.time) + ' · ' : ''}${esc(event.category)}${event.date === today() ? ' · Hoje' : ''}</small></div>
          <button class="note-delete" data-event-delete="${event.id}" aria-label="Apagar marcação">×</button></article>`).join('') : '<p class="empty-inline">Ainda não há marcações nesta categoria.</p>'}</div>
      ${selectedEvents.length ? `<div class="selected-day"><h3>Selecionado: ${formatDate(view.selectedDate)}</h3>${selectedEvents.map(event => `<p><span style="--category-color:${categoryColor(event.category)}"></span>${event.time ? '<b class="ev-time">' + esc(event.time) + '</b> ' : ''}${esc(event.title)} <small>${esc(event.category)}</small><button data-event-delete="${event.id}" aria-label="Apagar marcação">×</button></p>`).join('')}</div>` : ''}
    </section>`
  renderShell(content, 'calendar')

  on('prevMonth', 'click', () => { view.calendarDate = new Date(month.getFullYear(), month.getMonth() - 1, 1); renderCalendar() })
  on('nextMonth', 'click', () => { view.calendarDate = new Date(month.getFullYear(), month.getMonth() + 1, 1); renderCalendar() })
  $app.querySelectorAll('[data-date]').forEach(button => button.addEventListener('click', () => {
    view.selectedDate = button.dataset.date
    renderCalendar()
  }))
  on('categoryFilter', 'change', e => { view.categoryFilter = e.target.value; renderCalendar() })
  on('newEvent', 'submit', e => {
    e.preventDefault()
    const form = new FormData(e.target)
    const title = String(form.get('title')).trim()
    if (!title) return
    data.events.push({ id: uid(), title, date: String(form.get('date')), category: String(form.get('category')), time: String(form.get('time') || '') })
    view.selectedDate = String(form.get('date'))
    save(); renderCalendar()
  })
  on('newCategory', 'submit', e => {
    e.preventDefault()
    const form = new FormData(e.target)
    const name = String(form.get('name')).trim()
    if (!name || data.categories.some(category => category.toLocaleLowerCase() === name.toLocaleLowerCase())) return
    data.categories.push(name)
    save(); renderCalendar()
  })
  $app.querySelectorAll('[data-event-delete]').forEach(button => button.addEventListener('click', () => {
    data.events = data.events.filter(event => event.id !== button.dataset.eventDelete)
    save(); renderCalendar()
  }))
}

function renderBinders() {
  const opts = sel => [2, 3, 4, 5, 6].map(n => `<option ${n === sel ? 'selected' : ''}>${n}</option>`).join('')
  const binders = data.binders.map(b => {
    const cards = cardsOf(b), own = cards.filter(c => c.owned).length
    const pct = cards.length ? Math.round(own / cards.length * 100) : 0
    return `<button class="binder" data-id="${b.id}">
      <span class="binder-topline"><strong>${esc(b.name)}</strong><span class="binder-arrow">↗</span></span>
      <span class="binder-meta">${b.cols}×${b.rows} · ${b.pages.length} páginas · ${own}/${cards.length} cartas</span>
      <span class="bar"><i style="width:${pct}%"></i></span>
    </button>`
  }).join('')
  const content = `
    <button id="toHub" class="back-button">← Pokémon</button>
    <section class="page-intro"><p class="eyebrow">A tua coleção Pokémon</p><h1>Os meus binders</h1><p>Organiza, acompanha e completa as tuas coleções.</p></section>
    <form id="newBinder" class="create-binder-card">
      <label for="binderName">Criar binder</label>
      <div class="create-binder-row"><input id="binderName" name="name" placeholder="Ex.: Cartas favoritas" required>
        <select name="cols" aria-label="Colunas">${opts(3)}</select><span>×</span><select name="rows" aria-label="Linhas">${opts(3)}</select>
        <button class="primary-button">Criar</button></div>
      <small>Tamanho de cada página: colunas × linhas.</small>
    </form>
    <div class="binder-actions">
      ${seedAvailable && !data.binders.some(b => b.seed === 'pc') ? '<button id="importPC" class="button-secondary">Importar binder PC <span>40 páginas</span></button>' : ''}
      ${seedAvailable && data.binders.some(b => b.seed === 'pc' && (b.version || 1) < 3) ? '<button id="updPC" class="button-secondary">Atualizar binder PC</button>' : ''}
      ${data.binders.length ? '<button id="goValue" class="button-secondary">Valor da coleção</button>' : ''}
    </div>
    <section class="binder-list">${binders || '<div class="empty-card"><span class="empty-icon">▤</span><strong>A tua coleção começa aqui</strong><p>Cria o teu primeiro binder para começares a organizar cartas.</p></div>'}</section>`
  renderShell(content, 'binders')

  on('importPC', 'click', async e => {
    e.target.disabled = true
    e.target.textContent = 'A importar…'
    try {
      const b = await loadSeedJson()
      data.binders.push({ ...b, id: uid(), seed: 'pc' })
      save()
    } catch { alert('Não encontrei o binder PC no teu espaço privado (nem na pasta public/seed).') }
    render()
  })
  on('updPC', 'click', async e => {
    e.target.disabled = true
    try {
      const seed = await loadSeedJson()
      mergeSeed(data.binders.find(b => b.seed === 'pc'), seed)
      save()
    } catch { alert('Não encontrei o binder PC atualizado no teu espaço privado (nem na pasta public/seed).') }
    render()
  })
  on('toHub', 'click', () => { view.page = 'pokemon'; render() })
  on('goValue', 'click', () => { view.valueBack = 'binders'; view.page = 'value'; render() })
  on('newBinder', 'submit', e => {
    e.preventDefault()
    const f = new FormData(e.target)
    const name = String(f.get('name')).trim()
    if (!name) return
    data.binders.push({ id: uid(), name, cols: Number(f.get('cols')), rows: Number(f.get('rows')), pages: [{ items: [] }] })
    save(); renderBinders()
  })
  $app.querySelectorAll('.binder').forEach(el => {
    el.onclick = () => {
      Object.assign(view, { page: 'binder', binderId: el.dataset.id, pageIdx: 0, edit: false, panel: false, q: '', results: [], msg: '' })
      render()
    }
  })
}

/* ---------- binder: 1 ou 2 páginas (livro), mover e arrastar ---------- */
const BINDER_VIEW_KEY = 'rr-binder-view'
let spreadShown = false
const spreadOn = () => localStorage.getItem(BINDER_VIEW_KEY) === 'spread' && window.innerWidth >= 700
// páginas que aparecem juntas: [1], [2,3], [4,5] … e a última sozinha se o total for par
const groupsOf = n => { const g = [[0]]; for (let i = 1; i < n; i += 2) g.push(i + 1 < n ? [i, i + 1] : [i]); return g }

// from = { p, i }; to = { p, i } (trocar com um elemento) ou { p, slot } (espaço livre). Devolve uma mensagem de erro ou null.
function moveItem(b, from, to) {
  const A = b.pages[from.p], B = b.pages[to.p]
  const itemA = A.items[from.i]
  const nA = [...A.items], nB = from.p === to.p ? nA : [...B.items]
  if (to.i != null) {
    if (from.p === to.p && to.i === from.i) return null
    const itemB = nB[to.i]
    if (spanOf(itemA) !== spanOf(itemB)) return 'Só dá para trocar elementos do mesmo tamanho (um filler largo ocupa 2 slots). Usa ◀ ▶ para o reordenar.'
    nA[from.i] = itemB; nB[to.i] = itemA
  } else {
    nA.splice(from.i, 1, ...Array.from({ length: spanOf(itemA) }, () => ({ t: 'blank' }))) // o slot de onde sai fica vazio
    while (used(nB) < to.slot) nB.push({ t: 'blank' })
    nB.push(itemA)
  }
  const trim = arr => { while (arr.length && arr[arr.length - 1].t === 'blank') arr.pop() }
  trim(nA); if (nB !== nA) trim(nB)
  if (!fits(nA, b.cols, b.rows) || (nB !== nA && !fits(nB, b.cols, b.rows))) return `Não cabe aí (a página tem ${b.cols * b.rows} slots e um filler largo não pode começar na última coluna).`
  A.items = nA; if (nB !== nA) B.items = nB
  save()
  return null
}

// arrastar e largar (rato ou toque): pela pega ⠿ no telemóvel, e também pela própria carta com o rato
function setupDrag(b) {
  let drag = null
  const targetAt = (x, y) => { const el = document.elementFromPoint(x, y); return el ? el.closest('.cell[data-i], .cell.free[data-slot]') : null }
  const loop = () => {
    if (!drag || !drag.active) return
    if (drag.y < 90) window.scrollBy(0, -14); else if (drag.y > window.innerHeight - 90) window.scrollBy(0, 14)
    requestAnimationFrame(loop)
  }
  const cleanup = () => {
    window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('pointercancel', onCancel)
    if (drag) { if (drag.ghost) drag.ghost.remove(); drag.cell.classList.remove('dragging'); if (drag.target) drag.target.classList.remove('drop-target') }
    document.body.classList.remove('is-dragging')
    drag = null
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.pid) return
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0
    drag.y = e.clientY
    if (!drag.active) {
      if (Math.hypot(dx, dy) < (drag.handle ? 4 : 7)) return
      drag.active = true
      const r = drag.cell.getBoundingClientRect()
      const g = drag.cell.cloneNode(true)
      g.classList.add('drag-ghost'); g.removeAttribute('data-i'); g.querySelectorAll('.ctl').forEach(x => x.remove())
      g.style.width = r.width + 'px'; g.style.height = r.height + 'px'
      document.body.appendChild(g)
      drag.ghost = g; drag.offX = e.clientX - r.left; drag.offY = e.clientY - r.top
      drag.cell.classList.add('dragging'); document.body.classList.add('is-dragging')
      loop()
    }
    drag.ghost.style.transform = `translate(${e.clientX - drag.offX}px, ${e.clientY - drag.offY}px) rotate(2deg)`
    const t = targetAt(e.clientX, e.clientY)
    const valid = t && t !== drag.cell ? t : null
    if (valid !== drag.target) { if (drag.target) drag.target.classList.remove('drop-target'); drag.target = valid; if (valid) valid.classList.add('drop-target') }
  }
  function onUp(e) {
    if (!drag || e.pointerId !== drag.pid) return
    const d = drag, target = d.active ? d.target : null
    cleanup()
    if (!d.active || !target) return
    const from = { p: d.p, i: d.i }
    const to = { p: Number(target.closest('.grid').dataset.pg) }
    if (target.dataset.i != null) to.i = Number(target.dataset.i); else to.slot = Number(target.dataset.slot)
    const err = moveItem(b, from, to)
    if (err) return alert(err)
    view.sheet = null
    render()
  }
  function onCancel() { cleanup() }
  $app.querySelectorAll('.cell[data-i]').forEach(el => el.addEventListener('pointerdown', e => {
    if (e.button !== 0 || el.classList.contains('blank')) return
    const handle = Boolean(e.target.closest('.drag-handle'))
    if (!handle && (e.target.closest('button') || e.pointerType !== 'mouse')) return
    if (drag) cleanup()
    drag = { cell: el, p: Number(el.closest('.grid').dataset.pg), i: Number(el.dataset.i), x0: e.clientX, y0: e.clientY, y: e.clientY, pid: e.pointerId, handle, active: false, ghost: null, target: null }
    window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onCancel)
    if (!handle) e.preventDefault() // evita arrastar a imagem ou selecionar texto
  }))
}
// setas ← → mudam de página no binder (no computador); mudar para livro/1 página ao redimensionar
document.addEventListener('keydown', e => {
  if (view.page !== 'binder' || e.ctrlKey || e.metaKey || e.altKey) return
  if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return
  const btn = document.getElementById(e.key === 'ArrowLeft' ? 'prev' : e.key === 'ArrowRight' ? 'next' : '')
  if (btn && !btn.disabled) btn.click()
})
let resizeTimer = null
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer)
  resizeTimer = setTimeout(() => { if (view.page === 'binder' && spreadOn() !== spreadShown) render() }, 150)
})

function cell(it, i, edit) {
  const ctl = edit ? `<div class="ctl">
      ${it.t === 'blank' ? '' : '<button class="drag-handle" data-drag aria-label="Arrastar" title="Arrastar para outro slot">⠿</button>'}
      <button data-act="left" data-i="${i}">◀</button>
      <button data-act="right" data-i="${i}">▶</button>
      ${it.t === 'photo' ? `<button data-act="span" data-i="${i}">${it.span === 2 ? '1×' : '2×'}</button>` : ''}
      ${it.t === 'card' ? `<button data-act="more" data-i="${i}" aria-label="Mais opções">⋯</button>` : ''}
      <button data-act="del" data-i="${i}">✕</button></div>` : ''
  if (it.t === 'card') {
    const pr = view.showPrice && !edit ? priceOf(it) : null
    return `<div class="cell card ${it.owned ? 'owned' : ''} ${edit && it.id ? 'linked' : ''}" data-i="${i}" title="${esc(it.name || 'Carta')}${it.lang ? ' (' + esc(it.lang) + ')' : ''}">
      ${imgTag(it, it.name || 'Carta')}${pr != null ? `<span class="price">${eur(pr)}</span>` : ''}${ctl}</div>`
  }
  if (it.t === 'photo') {
    const img = imgTag(it)
    return `<div class="cell photo w${it.span}" data-i="${i}">${img}${ctl}</div>`
  }
  return `<div class="cell blank" data-i="${i}">${ctl}</div>`
}

function renderBinder() {
  const b = curBinder()
  if (!b) { view.page = 'binders'; return render() }
  view.pageIdx = Math.min(Math.max(view.pageIdx, 0), b.pages.length - 1)
  const pg = b.pages[view.pageIdx]
  const cap = b.cols * b.rows
  const cards = cardsOf(b), own = cards.filter(c => c.owned).length
  const pct = cards.length ? Math.round(own / cards.length * 100) : 0
  const spread = spreadOn()
  const groups = groupsOf(b.pages.length)
  const gi = Math.max(0, groups.findIndex(g => g.includes(view.pageIdx)))
  const shown = spread ? groups[gi] : [view.pageIdx]
  const canPrev = spread ? gi > 0 : view.pageIdx > 0
  const canNext = spread ? gi < groups.length - 1 : view.pageIdx < b.pages.length - 1
  const navLabel = `${spread && shown.length > 1 ? `Páginas ${shown[0] + 1}–${shown[1] + 1}` : `Página ${shown[0] + 1}`} / ${b.pages.length}`
  const pageHtml = pi => {
    const p = b.pages[pi], u = used(p.items), fr = Math.max(cap - u, 0)
    const tag = spread ? `<button class="page-tag ${pi === view.pageIdx ? 'active' : ''}" data-activate="${pi}" aria-label="Página ${pi + 1}">Página ${pi + 1}</button>` : ''
    return `<div class="page-wrap ${pi === view.pageIdx ? 'is-active' : ''}">${tag}<div class="page" style="--cols:${b.cols}">
      <div class="grid" id="${pi === view.pageIdx ? 'grid' : 'grid' + pi}" data-pg="${pi}">
        ${p.items.map((it, i) => cell(it, i, view.edit)).join('')}
        ${Array.from({ length: fr }, (_, k) => `<div class="cell free" data-slot="${u + k}"></div>`).join('')}
      </div></div></div>`
  }
  const ghost = '<div class="page-ghost" aria-hidden="true"></div>'
  const pagesHtml = spread
    ? `<div class="spread">${gi === 0 ? ghost : ''}${shown.map(pageHtml).join('')}${gi !== 0 && shown.length === 1 ? ghost : ''}</div>`
    : pageHtml(view.pageIdx)

  const sel = view.edit && view.sheet != null ? (b.pages[view.sheetPage] || pg).items[view.sheet] : null
  const isManual = c => c.price > 0 && !(c.id && data.prices[pkey(c)] && data.prices[pkey(c)].v != null)
  const staleManual = c => !c.priceAt || Date.now() - c.priceAt > 30 * 864e5
  const sheetHtml = sel && sel.t === 'card' ? `
    <div class="sheet">
      <p><strong>${esc(sel.name || (sel.hint && sel.hint.n) || 'Carta sem nome')}</strong> <small>${esc(sel.ref ? sel.ref + ' · ' : '')}${esc(sel.lang || (sel.hint && sel.hint.l) || '')}${priceOf(sel) != null ? ' · ' + eur(priceOf(sel)) : ''}${isManual(sel) ? ' · à mão' + (sel.priceAt ? ' em ' + new Date(sel.priceAt).toLocaleDateString('pt-PT') : '') + (staleManual(sel) ? ' ⚠ confirma o preço' : '') : ''}</small></p>
      ${view.sheetEdit ? `<form id="shForm" class="sheet-form">
        <input name="name" value="${esc(sel.name || '')}" placeholder="Nome da carta" />
        ${sel.id ? '' : `<select name="lang">${LANGS.map(([c, n]) => `<option value="${c}" ${(sel.lang || data.lang) === c ? 'selected' : ''}>${n}</option>`).join('')}</select>`}
        <input name="ref" value="${esc(sel.ref || '')}" placeholder="Set e número (opcional, ex.: SVP 001)" />
        <input name="price" inputmode="decimal" value="${sel.price ?? ''}" placeholder="Preço em € (opcional)" />
        <input name="url" value="${esc(sel.url || '')}" placeholder="Link de uma imagem (opcional)" />
        <p class="hint">Dica: procura a imagem (botão "Procurar imagem"), mantém o dedo nela e escolhe "Copiar endereço da imagem". Ou guarda-a no telemóvel e usa "Escolher foto".</p>
        <button class="primary-button">Guardar detalhes</button>
        <label class="button-secondary">Escolher foto<input id="shPhoto" type="file" accept="image/*" hidden></label>
        ${sel.pid ? '<button type="button" id="shNoPhoto" class="button-secondary">Tirar a minha foto</button>' : ''}
        <button type="button" id="shEditClose" class="text-button">Cancelar</button>
      </form>` : `
      ${sel.custom ? '' : '<button id="shLink" class="button-secondary">Ligar ao TCGdex</button>'}
      <button id="shEdit" class="button-secondary">Editar detalhes</button>
      <button id="shSuggest" class="button-secondary">✨ Sugestões de arte</button>
      <button id="shMove" class="button-secondary">Mover para a página…</button>
      <button id="shPrice" class="button-secondary">Preço à mão</button>
      <a class="button-secondary" target="_blank" rel="noopener" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(['pokemon card', sel.name || (sel.hint && sel.hint.n) || '', sel.ref || '', langLabel(sel.lang || '')].join(' ').trim())}">Procurar imagem</a>
      <a class="button-secondary" target="_blank" rel="noopener" href="https://www.cardmarket.com/en/Pokemon/Products/Search?searchString=${encodeURIComponent([sel.name || (sel.hint && sel.hint.n) || '', sel.ref || ''].join(' ').trim())}">Ver no Cardmarket</a>
      <button id="shLib" class="button-secondary">Guardar na biblioteca</button>
      <button id="shClose" class="text-button">Fechar</button>`}
    </div>` : ''
  const libMatches = () => {
    const q = (view.libQ || '').trim().toLowerCase()
    return data.library.filter(e => !q || (e.name || '').toLowerCase().includes(q) || (e.ref || '').toLowerCase().includes(q))
  }
  const libWrapHtml = () => {
    const all = libMatches(), shown = all.slice(0, view.libLimit || 60)
    return `<div class="rgrid" id="lib">${shown.map(e => `<div class="cell card owned libitem" data-lid="${e.lid}">${imgTag(e, e.name)}<small>${esc(e.name || 'Carta')}${e.ref ? ' · ' + esc(e.ref) : ''}</small><button class="libdel" data-del="${e.lid}" aria-label="Remover da biblioteca">✕</button></div>`).join('')}</div>
      ${all.length > shown.length ? `<button id="libMore" class="button-secondary">Mostrar mais (${all.length - shown.length})</button>` : ''}
      ${view.libQ && all.length ? `<button id="libAddAll" class="primary-button">Adicionar estas ${all.length} ao binder</button>` : ''}
      ${!all.length && data.library.length ? '<p class="hint">Nenhuma carta com esse nome.</p>' : ''}`
  }
  const libHtml = view.edit ? `
    <h3 class="subhead">Biblioteca (${data.library.length})</h3>
    <p class="hint">${data.library.length ? 'Toca numa carta para a adicionar à página atual.' : 'Ainda está vazia. Cria cartas à mão, guarda as dos teus binders (botão ⋯) ou importa uma lista.'}</p>
    ${data.library.length > 6 ? `<input id="libSearch" class="pk-input" type="search" placeholder="Pesquisar na biblioteca (nome ou número)" value="${esc(view.libQ || '')}" autocomplete="off">` : ''}
    <div id="libWrap">${libWrapHtml()}</div>
    ${view.libMsg ? `<p class="hint">${esc(view.libMsg)}</p>` : ''}
    <div class="lib-actions"><button id="toggleNew" class="button-secondary">${view.newCard ? 'Cancelar' : '+ Nova carta'}</button><button id="toggleImport" class="button-secondary">${view.importOpen ? 'Fechar importação' : 'Importar lista'}</button></div>
    ${view.importOpen ? `<form id="importForm" class="import-form">
      <p class="hint">Uma carta por linha, separada por ponto e vírgula: <strong>nome; língua; set e número; preço; link da imagem</strong>. Só o nome é obrigatório. Também aceita ficheiros CSV com cabeçalho (nome, lingua, set, preco, link).</p>
      <p class="hint">Exemplo:<br>Roy's Fuecoco; chinês simplificado; SVP 002; 45<br>Pikachu; japonês; 025/071</p>
      <textarea name="list" rows="6" class="pk-input" placeholder="Cola aqui a lista…"></textarea>
      <label class="only"><input type="checkbox" name="toBinder" checked> Adicionar também a este binder</label>
      <div class="import-btns"><button class="primary-button">Importar</button><label class="button-secondary">Abrir ficheiro<input id="importFile" type="file" accept=".csv,.txt,text/csv,text/plain" hidden></label></div>
    </form>` : ''}
    ${view.newCard ? `<form id="newCard" class="newcard">
      <input name="name" placeholder="Nome da carta" value="${esc(view.newName || '')}" required />
      <select name="lang">${LANGS.map(([c, n]) => `<option value="${c}" ${c === data.lang ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <input name="ref" placeholder="Set e número (opcional, ex.: SVP 001)" />
      <input name="price" inputmode="decimal" placeholder="Preço em € (opcional)" />
      <input name="url" placeholder="Link de uma imagem (opcional)" />
      <p class="hint">Dica: procura a imagem no Google, mantém o dedo nela e escolhe "Copiar endereço da imagem".</p>
      <label class="btn">Foto (opcional)<input name="photo" type="file" accept="image/*"></label>
      <button>Guardar e adicionar à página</button>
    </form>` : ''}` : ''

  const content = `
    <div class="binder-topbar"><button id="back" class="back-button">← Todos os binders</button><button id="goValue" class="text-button">Valor da coleção →</button></div>
    <section class="page-intro binder-detail-heading"><p class="eyebrow">A tua coleção</p><h1>${esc(b.name)}</h1><p>${own}/${cards.length} cartas adquiridas (${pct}%)</p>
    <div class="bar"><i style="width:${pct}%"></i></div></section>

    <div class="nav binder-page-nav">
      <button id="prev" ${canPrev ? '' : 'disabled'}>◀</button>
      <span>${navLabel}</span>
      <button id="next" ${canNext ? '' : 'disabled'}>▶</button>
      ${window.innerWidth >= 700 ? `<button id="viewMode" class="${spread ? 'on' : ''}" aria-label="Alternar entre 1 página e 2 páginas" title="1 página / 2 páginas (livro)">${spread ? '▯▯' : '▯'}</button>` : ''}
      <button id="eur" class="${view.showPrice ? 'on' : ''}" aria-label="Mostrar preços">€</button>
      <button id="exportBtn" aria-label="Exportar binder" title="Exportar em imagem ou PDF"><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/></svg></button>
      <button id="mode" class="${view.edit ? 'on' : ''}">${view.edit ? 'Concluir' : 'Editar'}</button>
    </div>

    ${pagesHtml}
    ${sheetHtml}

    ${view.edit ? `
      <p class="hint">As ferramentas atuam na página ${view.pageIdx + 1}${spread ? ' (toca em "Página N" para mudar a página ativa)' : ''}. Arrasta pela pega ⠿ para mudar uma carta de slot.</p>
      <div class="tools">
        <label class="btn">+ Fotos<input id="files" type="file" accept="image/*" multiple hidden></label>
        <label class="btn">+ Cartas (fotos)<input id="cardFiles" type="file" accept="image/*" multiple hidden></label>
        <button id="addBlank">+ Slot vazio</button>
        <button id="goLink">Ligar cartas</button>
        <button id="goSuggest">✨ Sugestões da página</button>
        <button id="addPage">+ Página</button>
        <button id="allOwn">Todas adquiridas</button>
        <button id="noneOwn">Nenhuma adquirida</button>
        <button id="pgLeft" ${view.pageIdx === 0 ? 'disabled' : ''}>Mover página ◀</button>
        <button id="pgRight" ${view.pageIdx === b.pages.length - 1 ? 'disabled' : ''}>Mover página ▶</button>
        <button id="delPage" class="danger">Apagar página</button>
      </div>
      ${view.toolsMsg ? `<p class="hint">${esc(view.toolsMsg)}</p>` : ''}
      <details id="panel" ${view.panel ? 'open' : ''}>
        <summary>Adicionar carta</summary>
        <form id="search" class="row">
          <select name="lang">${LANGS.map(([c, n]) => `<option value="${c}" ${c === data.lang ? 'selected' : ''}>${n}</option>`).join('')}</select>
          <input name="q" value="${esc(view.q)}" placeholder="Nome (em inglês ou na língua da carta)" />
          <button>Pesquisar</button>
        </form>
        <p class="hint">${esc(view.msg)}</p>
        ${view.q && view.msg !== 'A pesquisar…' ? `<button id="createFromSearch" class="button-secondary">${view.results.length ? 'Não é nenhuma destas?' : 'Não encontras a carta?'} Criar "${esc(view.q)}" à mão</button>` : ''}
        <div class="rgrid" id="rgrid">
          ${view.results.map(c => `<div class="cell card owned res" data-id="${esc(c.id)}">
            <img src="${c.image}/low.webp" alt=""><small>${esc(c.name)}</small></div>`).join('')}
        </div>
        ${libHtml}
      </details>
      <button id="delBinder" class="danger">Apagar binder</button>` : ''}`
  renderShell(content, 'binders')
  spreadShown = spread
  const mainEl = document.querySelector('main.screen'); if (mainEl) mainEl.classList.toggle('is-spread', spread)
  $app.querySelectorAll('[data-activate]').forEach(t => t.addEventListener('click', () => { view.pageIdx = Number(t.dataset.activate); view.sheet = null; render() }))
  on('viewMode', 'click', () => { localStorage.setItem(BINDER_VIEW_KEY, spread ? 'single' : 'spread'); render() })
  if (view.edit) setupDrag(b)

  on('back', 'click', () => { view.page = 'binders'; render() })
  on('prev', 'click', () => { view.pageIdx = spread ? groups[gi - 1][0] : view.pageIdx - 1; view.sheet = null; render() })
  on('next', 'click', () => { view.pageIdx = spread ? groups[gi + 1][0] : view.pageIdx + 1; view.sheet = null; render() })
  on('mode', 'click', () => { view.edit = !view.edit; view.sheet = null; view.toolsMsg = ''; render() })
  on('eur', 'click', () => { view.showPrice = !view.showPrice; render() })
  on('goValue', 'click', () => { view.valueBack = 'binder'; view.page = 'value'; render() })
  on('goLink', 'click', () => startLink(b, null))
  on('goSuggest', 'click', () => sg.openPage(b, view.pageIdx))
  on('exportBtn', 'click', () => ex.open(b, view.pageIdx))

  // toque numa carta (modo normal) = marcar/desmarcar como adquirida; botões no modo edição
  $app.querySelectorAll('.grid[data-pg]').forEach(gridEl => gridEl.addEventListener('click', async e => {
    const pg = b.pages[Number(gridEl.dataset.pg)]
    const cellEl = e.target.closest('.cell[data-i]')
    if (!cellEl) return
    const i = Number(cellEl.dataset.i)
    const btn = e.target.closest('button[data-act]')
    if (!btn) {
      if (!view.edit && pg.items[i].t === 'card') { pg.items[i].owned = !pg.items[i].owned; save(); render() }
      return
    }
    const act = btn.dataset.act
    if (act === 'more') { view.sheet = i; view.sheetPage = Number(gridEl.dataset.pg); view.sheetEdit = false; return render() }
    const next = [...pg.items]
    let removed = null
    if (act === 'del') {
      removed = next[i]
      next.splice(i, 1)
    } else if (act === 'span') {
      next[i] = { ...next[i], span: next[i].span === 2 ? 1 : 2 }
    } else {
      const j = act === 'left' ? i - 1 : i + 1
      if (j < 0 || j >= next.length) return
      ;[next[i], next[j]] = [next[j], next[i]]
    }
    if (!fits(next, b.cols, b.rows)) return alert('Não cabe nessa posição (um filler largo não pode começar na última coluna).')
    pg.items = next
    view.sheet = null
    save()
    if (removed && removed.pid) await releasePhoto(removed.pid)
    render()
  }))

  on('cardFiles', 'change', async e => {
    let n = 0
    for (const f of [...e.target.files]) {
      try {
        const { blob } = await shrink(f)
        const pid = uid()
        await storePhoto(pid, blob)
        addItem(b, { t: 'card', custom: true, name: '', lang: data.lang || 'en', pid, owned: false })
        n++
      } catch { alert('Não consegui ler a foto ' + f.name) }
    }
    view.toolsMsg = n ? `${n} carta${n === 1 ? '' : 's'} adicionada${n === 1 ? '' : 's'}. Toca em ⋯ para lhes dar nome, língua e preço.` : ''
    render()
  })
  on('createFromSearch', 'click', () => {
    Object.assign(view, { newCard: true, newName: view.q, panel: true })
    render()
    setTimeout(() => { const f = document.getElementById('newCard'); if (f && f.scrollIntoView) f.scrollIntoView({ behavior: 'smooth', block: 'center' }) }, 60)
  })
  on('files', 'change', async e => {
    for (const f of [...e.target.files]) {
      try {
        const { blob, wide } = await shrink(f)
        const pid = uid()
        await storePhoto(pid, blob)
        addItem(b, { t: 'photo', pid, span: wide ? 2 : 1 })
      } catch { alert('Não consegui ler a foto ' + f.name) }
    }
    render()
  })
  const movePage = d => {
    const j = view.pageIdx + d
    ;[b.pages[view.pageIdx], b.pages[j]] = [b.pages[j], b.pages[view.pageIdx]]
    view.pageIdx = j; save(); render()
  }
  on('pgLeft', 'click', () => movePage(-1))
  on('pgRight', 'click', () => movePage(1))
  on('allOwn', 'click', () => { cardsOf(b).forEach(c => { c.owned = true }); save(); render() })
  on('noneOwn', 'click', () => { cardsOf(b).forEach(c => { c.owned = false }); save(); render() })
  on('addBlank', 'click', () => { addItem(b, { t: 'blank' }); render() })
  on('addPage', 'click', () => { b.pages.splice(view.pageIdx + 1, 0, { items: [] }); view.pageIdx++; save(); render() })
  on('delPage', 'click', async () => {
    if (!confirm('Apagar esta página e o seu conteúdo?')) return
    const pids = pg.items.map(it => it.pid).filter(Boolean)
    if (b.pages.length === 1) pg.items = []
    else { b.pages.splice(view.pageIdx, 1); view.pageIdx = Math.max(0, view.pageIdx - 1) }
    view.sheet = null
    save()
    for (const pid of pids) await releasePhoto(pid)
    render()
  })
  on('delBinder', 'click', async () => {
    if (!confirm(`Apagar o binder "${b.name}" e todas as fotos?`)) return
    const pids = b.pages.flatMap(p => p.items).map(it => it.pid).filter(Boolean)
    data.binders = data.binders.filter(x => x.id !== b.id)
    save(); view.page = 'binders'
    for (const pid of pids) await releasePhoto(pid)
    render()
  })

  // pesquisa de cartas na língua escolhida
  on('panel', 'toggle', e => { view.panel = e.target.open })
  on('search', 'submit', async e => {
    e.preventDefault()
    const f = new FormData(e.target)
    const lang = f.get('lang'), q = f.get('q').trim()
    if (!q) return
    data.lang = lang; save()
    Object.assign(view, { q, rlang: lang, panel: true, msg: 'A pesquisar…', results: [] })
    renderBinder()
    try {
      const { list, via, native } = await searchCards(lang, q)
      view.results = list.slice(0, 120)
      view.msg = view.results.length ? 'Toca numa carta para a adicionar à página atual.' + viaNote(via, native) : 'Sem resultados nesta língua. Tenta o nome em inglês ou na língua da carta.' + zhNote(lang)
    } catch { view.msg = 'Erro ao pesquisar.' }
    renderBinder()
  })
  on('rgrid', 'click', e => {
    const el = e.target.closest('.res'); if (!el) return
    const c = view.results.find(x => x.id === el.dataset.id)
    addItem(b, { t: 'card', id: c.id, name: c.name, lang: view.rlang, image: c.image, owned: false })
    view.msg = `Adicionada: ${c.name} (página ${view.pageIdx + 1})`
    renderBinder()
  })

  // folha de opções da carta (botão ⋯)
  on('shClose', 'click', () => { view.sheet = null; render() })
  on('shLink', 'click', () => startLink(b, sel))
  on('shSuggest', 'click', () => sg.open(b, sel))
  on('shEdit', 'click', () => { view.sheetEdit = true; render() })
  on('shMove', 'click', () => {
    const from = { p: b.pages[view.sheetPage] ? view.sheetPage : view.pageIdx, i: view.sheet }
    const v = prompt(`Mover esta carta para que página? (1 a ${b.pages.length})`, String(Math.min(from.p + 2, b.pages.length)))
    if (v === null) return
    const n = Number(v)
    if (!Number.isInteger(n) || n < 1 || n > b.pages.length) return alert('Página inválida.')
    const err = moveItem(b, from, { p: n - 1, slot: used(b.pages[n - 1].items) })
    if (err) return alert(err)
    view.sheet = null; render()
  })
  on('shEditClose', 'click', () => { view.sheetEdit = false; render() })
  on('shForm', 'submit', e => {
    e.preventDefault()
    const f = new FormData(e.target)
    const price = Number(String(f.get('price')).replace(',', '.')), before = sel.price
    sel.name = String(f.get('name')).trim(); sel.ref = String(f.get('ref')).trim(); sel.url = String(f.get('url')).trim()
    if (!sel.id && f.get('lang')) sel.lang = f.get('lang')
    for (const k of ['name', 'ref', 'url']) if (!sel[k]) delete sel[k]
    if (price > 0) { if (price !== before) sel.priceAt = Date.now(); sel.price = price } else { delete sel.price; delete sel.priceAt }
    view.sheetEdit = false; save(); render()
  })
  on('shPhoto', 'change', async e => {
    const file = e.target.files[0]; if (!file) return
    try {
      const { blob } = await shrink(file)
      const pid = uid(), old = sel.pid
      await storePhoto(pid, blob)
      sel.pid = pid; save()
      if (old) await releasePhoto(old)
      render()
    } catch { alert('Não consegui ler a foto.') }
  })
  on('shNoPhoto', 'click', async () => { const old = sel.pid; delete sel.pid; save(); await releasePhoto(old); render() })
  on('shPrice', 'click', () => {
    const v = prompt('Preço desta carta em euros (ex.: 12,50). Deixa vazio para remover.', sel.price ?? '')
    if (v === null) return
    const n = Number(String(v).replace(',', '.'))
    if (String(v).trim() === '') delete sel.price
    else if (n > 0) { sel.price = n; sel.priceAt = Date.now() }
    else return alert('Valor inválido.')
    if (String(v).trim() === '') delete sel.priceAt
    view.sheet = null; save(); render()
  })
  on('shLib', 'click', () => {
    const dup = data.library.some(e => (sel.pid && e.pid === sel.pid) || (sel.src && e.src === sel.src) || (sel.id && e.tid === sel.id && e.lang === sel.lang) ||
      (!sel.id && !sel.src && !sel.pid && !e.tid && !e.src && !e.pid && e.name === sel.name && (e.lang || '') === (sel.lang || '') && (e.ref || '') === (sel.ref || '')))
    if (dup) { view.sheet = null; render(); return alert('Esta carta já está na biblioteca.') }
    const name = prompt('Nome da carta na biblioteca:', sel.name || (sel.hint && sel.hint.n) || '')
    if (name === null) return
    data.library.push({ lid: uid(), name: name.trim() || 'Carta', lang: sel.lang || (sel.hint && sel.hint.l) || 'en', ref: sel.ref, url: sel.url, price: sel.price, priceAt: sel.priceAt, pid: sel.pid, src: sel.src, image: sel.image, tid: sel.id })
    view.sheet = null; view.panel = true; save(); render()
    alert('Guardada na biblioteca. Em qualquer binder: Editar → Adicionar carta → Biblioteca.')
  })

  // biblioteca e cartas personalizadas (com a tua foto)
  on('toggleNew', 'click', () => { view.newCard = !view.newCard; view.newName = ''; view.panel = true; render() })
  on('newCard', 'submit', async e => {
    e.preventDefault()
    const f = new FormData(e.target)
    const file = f.get('photo'), name = String(f.get('name')).trim()
    if (!name) return alert('Escreve o nome da carta.')
    try {
      let pid
      if (file && file.size) { const { blob } = await shrink(file); pid = uid(); await storePhoto(pid, blob) }
      const price = Number(String(f.get('price')).replace(',', '.')) || undefined
      const lang = f.get('lang'), priceAt = price ? Date.now() : undefined
      const ref = String(f.get('ref')).trim() || undefined, url = String(f.get('url')).trim() || undefined
      data.library.push({ lid: uid(), name, lang, ref, url, price, priceAt, pid })
      addItem(b, { t: 'card', custom: true, name, lang, ref, url, price, priceAt, pid, owned: false })
      Object.assign(view, { newCard: false, newName: '', panel: true, msg: `Adicionada: ${name} (página ${view.pageIdx + 1})` })
      save(); render()
    } catch { alert('Não consegui guardar a foto.') }
  })
  const entryToItem = ent => ({ t: 'card', owned: false, custom: !ent.tid, name: ent.name, lang: ent.lang, ref: ent.ref, url: ent.url, price: ent.price, priceAt: ent.priceAt, pid: ent.pid, src: ent.src, image: ent.image, id: ent.tid })
  const paintLib = () => { const w = document.getElementById('libWrap'); if (w) w.innerHTML = libWrapHtml() }
  on('libSearch', 'input', e => { view.libQ = e.target.value; view.libLimit = 60; paintLib() })
  on('libWrap', 'click', async e => {
    if (e.target.closest('#libMore')) { view.libLimit = (view.libLimit || 60) + 60; return paintLib() }
    if (e.target.closest('#libAddAll')) {
      const list = libMatches()
      if (!confirm(`Adicionar ${list.length} carta(s) da biblioteca ao binder "${b.name}"?`)) return
      list.forEach(ent => addItem(b, entryToItem(ent)))
      Object.assign(view, { panel: true, libMsg: `${list.length} carta(s) adicionada(s) ao binder.` })
      return render()
    }
    const del = e.target.closest('.libdel')
    if (del) {
      if (!confirm('Remover esta carta da biblioteca? (não sai dos binders onde já está)')) return
      const gone = data.library.find(x => x.lid === del.dataset.del)
      data.library = data.library.filter(x => x.lid !== del.dataset.del)
      save()
      if (gone && gone.pid) await releasePhoto(gone.pid)
      view.panel = true; return render()
    }
    const el = e.target.closest('.libitem'); if (!el) return
    const ent = data.library.find(x => x.lid === el.dataset.lid)
    addItem(b, entryToItem(ent))
    Object.assign(view, { panel: true, libMsg: '', msg: `Adicionada: ${ent.name || 'carta'} (página ${view.pageIdx + 1})` })
    render()
  })
  on('toggleImport', 'click', () => { view.importOpen = !view.importOpen; view.panel = true; render() })
  on('importFile', 'change', async e => { const f = e.target.files[0]; if (f) document.querySelector('#importForm textarea').value = await f.text() })
  on('importForm', 'submit', e => {
    e.preventDefault()
    const f = new FormData(e.target)
    const cards = parseCardList(String(f.get('list')))
    if (!cards.length) return alert('Não encontrei nenhuma carta na lista.')
    if (cards.length > 300 && !confirm(`A lista tem ${cards.length} cartas. Importar todas?`)) return
    let added = 0, dups = 0
    const toBinder = f.get('toBinder')
    for (const c of cards) {
      const same = data.library.find(x => !x.tid && (x.name || '').toLowerCase() === c.name.toLowerCase() && x.lang === c.lang && (x.ref || '') === (c.ref || ''))
      const ent = same || { lid: uid(), ...c }
      if (same) dups++; else { data.library.push(ent); added++ }
      if (toBinder) addItem(b, entryToItem(ent))
    }
    save()
    Object.assign(view, { importOpen: false, panel: true, libQ: '', libMsg: `${cards.length} carta(s) lidas: ${added} nova(s) na biblioteca${dups ? `, ${dups} já existia(m)` : ''}${toBinder ? ', todas adicionadas a este binder' : ''}.` })
    render()
  })

  hydratePhotos()
}

/* ---------- pesquisa de cartas: nome na língua da carta OU nome em inglês ---------- */
const asList = r => (Array.isArray(r) ? r : (r && Array.isArray(r.cards) ? r.cards : []))
async function listCards(lang, q) {
  try { return asList(await (await fetch(`${API}/${lang}/cards?name=${encodeURIComponent(q)}`)).json()).filter(c => c.image) } catch { return [] }
}
// nomes oficiais de cada Pokémon em várias línguas (PokéAPI, gratuita)
const POKEAPI = 'https://pokeapi.co/api/v2/pokemon-species/'
const PK_LANG = { ja: ['ja-Hrkt', 'ja'], 'zh-cn': ['zh-Hans', 'zh-Hant'], 'zh-tw': ['zh-Hant'], ko: ['ko'], fr: ['fr'], de: ['de'], es: ['es'], it: ['it'] }
const NOISE = new Set(['v', 'vmax', 'vstar', 'vunion', 'ex', 'gx', 'tag', 'team', 'mega', 'hisuian', 'galarian', 'alolan', 'paldean', 'origin', 'forme', 'rapid', 'strike', 'single', 'radiant', 'the', 'of', 'and', '&'])
const SUFFIX = { v: 'V', vmax: 'VMAX', vstar: 'VSTAR', ex: 'ex', gx: 'GX' }
const speciesCache = new Map()
async function speciesNames(slug) {
  if (speciesCache.has(slug)) return speciesCache.get(slug)
  let names = null
  try {
    const r = await fetch(POKEAPI + slug)
    if (r.ok) { names = {}; for (const n of (await r.json()).names || []) names[n.language.name] = n.name }
  } catch {}
  speciesCache.set(slug, names)
  return names
}
// "Fuecoco" -> nome do Pokémon na língua escolhida (mantém V, VMAX, ex… se estiverem no nome inglês)
async function translateName(lang, q) {
  const words = q.toLowerCase().replace(/[^a-z0-9\s'.\-]/g, ' ').split(/\s+/).filter(Boolean)
  const suffix = SUFFIX[words[words.length - 1]] || ''
  for (const w of words.filter(w => !NOISE.has(w)).slice(0, 4)) {
    const names = await speciesNames(w.replace(/'s$/, '').replace(/['.]/g, ''))
    const found = names ? [...new Set((PK_LANG[lang] || []).map(k => names[k]).filter(Boolean))] : []
    if (found.length) return found.map(n => n + suffix)
  }
  return []
}
// devolve { list, via, native }: 'nome' = como escreveste; 'traducao' = nome inglês traduzido para a língua escolhida
async function searchCards(lang, q) {
  const direct = await listCards(lang, q)
  if (direct.length || lang === 'en') return { list: direct, via: 'nome' }
  for (const native of await translateName(lang, q)) {
    const list = await listCards(lang, native)
    if (list.length) return { list, via: 'traducao', native }
  }
  return { list: [], via: null }
}
const langLabel = l => (LANGS.find(([c]) => c === l) || [l, l])[1]
const zhNote = lang => (lang === 'zh-cn' ? ' O TCGdex ainda não tem chinês simplificado: só aparecem cartas em chinês tradicional. Podes criar a carta à mão.' : '')
const viaNote = (via, native) => (via === 'traducao' ? ` (nome inglês traduzido para ${native})` : '')

/* ---------- preços (Cardmarket via TCGdex) ---------- */
const eur = v => new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(v ?? 0)
const pkey = it => `${it.lang || 'en'}:${it.id}`
const priceOf = it => {
  const p = it.id && data.prices[pkey(it)]
  if (p && p.v != null) return p.v
  const manual = Number(it.price) // preço escrito à mão (cartas que o TCGdex não tem)
  return manual > 0 ? manual : null
}
function pickPrice(cm) {
  if (!cm) return null
  for (const k of ['trend', 'avg', 'trend-holo', 'avg-holo', 'low']) if (typeof cm[k] === 'number') return cm[k]
  return null
}
async function fetchPrice(lang, id) {
  const c = await (await fetch(`${API}/${lang}/cards/${encodeURIComponent(id)}`)).json()
  const cm = c.pricing && c.pricing.cardmarket
  return { v: pickPrice(cm), upd: (cm && cm.updated) || null, at: Date.now() }
}
const fresh = p => p && Date.now() - p.at < 12 * 3600 * 1000
async function refreshPrices() {
  const keys = new Map()
  for (const b of data.binders) for (const c of cardsOf(b)) if (c.id) keys.set(pkey(c), [c.lang || 'en', c.id])
  const todo = [...keys].filter(([k]) => !fresh(data.prices[k]))
  if (!keys.size) { view.priceMsg = 'Ainda não há cartas ligadas. Abre um binder, toca em Editar e depois em Ligar cartas.'; return renderValue() }
  const total = todo.length
  if (!total) { view.priceMsg = 'Os preços já estão atualizados (últimas 12 horas).'; return renderValue() }
  let done = 0
  const worker = async () => {
    while (todo.length) {
      const [k, [lang, id]] = todo.shift()
      try { data.prices[k] = await fetchPrice(lang, id) } catch {}
      done++
      view.priceMsg = `A atualizar preços ${done}/${total}…`
      if (done % 6 === 0 && view.page === 'value') renderValue()
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker))
  save()
  view.priceMsg = 'Preços atualizados.'
  if (view.page === 'value') renderValue()
}

function renderValue() {
  const sum = arr => arr.reduce((n, v) => n + (v ?? 0), 0)
  const rows = data.binders.map(b => {
    const cards = cardsOf(b)
    return {
      b, cards,
      owned: sum(cards.filter(c => c.owned).map(priceOf)),
      all: sum(cards.map(priceOf)),
      ownedN: cards.filter(c => c.owned).length,
      linked: cards.filter(c => c.id).length,
      linkable: cards.filter(c => !c.custom).length,
      noPrice: cards.filter(c => c.id && priceOf(c) == null).length
    }
  })
  const totalOwned = sum(rows.map(r => r.owned)), totalAll = sum(rows.map(r => r.all))
  const everyCard = data.binders.flatMap(cardsOf).filter(c => priceOf(c) != null)
  const ownedCards = everyCard.filter(c => c.owned)
  const top = (ownedCards.length ? ownedCards : everyCard).sort((a, c) => priceOf(c) - priceOf(a)).slice(0, 10)
  const upds = Object.values(data.prices).map(p => p.upd).filter(Boolean).sort()
  const manualCards = data.binders.flatMap(cardsOf).filter(c => c.price > 0 && !(c.id && data.prices[pkey(c)] && data.prices[pkey(c)].v != null))
  const oldManual = manualCards.filter(c => !c.priceAt || Date.now() - c.priceAt > 30 * 864e5).length
  const noPriceCards = data.binders.flatMap(cardsOf).filter(c => (c.id || c.custom) && priceOf(c) == null)
  const langName = l => (LANGS.find(([c]) => c === l) || [l, l])[1]
  const byLang = {}
  for (const c of noPriceCards) byLang[c.lang || 'en'] = (byLang[c.lang || 'en'] || 0) + 1
  const noPriceNote = Object.entries(byLang).map(([l, n]) => `${langName(l)}: ${n}`).join(' · ')
  const noPriceShown = noPriceCards.slice(0, 20)
  const manualNote = manualCards.length ? ` ${manualCards.length} carta(s) com preço à mão${oldManual ? ` (${oldManual} com mais de 30 dias ou sem data: confirma no Cardmarket)` : ''}.` : ''
  const content = `
    <button id="back" class="back-button">← Voltar</button>
    <section class="page-intro"><p class="eyebrow">Cardmarket · preços em euros</p><h1>Valor da coleção</h1><p>Conta só as cartas ligadas ao TCGdex e marcadas como adquiridas.</p></section>
    <div class="collection-value"><span>Valor das cartas adquiridas</span><strong>${eur(totalOwned)}</strong><small>Com todas as cartas ligadas: ${eur(totalAll)}</small></div>
    <div class="binder-actions"><button id="refresh" class="primary-button">Atualizar preços</button></div>
    <p class="hint">${esc(view.priceMsg || (rows.some(r => r.linked) ? '' : 'Ainda não há cartas ligadas. Abre um binder, toca em Editar e depois em Ligar cartas.'))}${upds.length ? ` Dados do Cardmarket de ${esc(upds[upds.length - 1].slice(0, 10))}.` : ''}${manualNote}</p>
    <section class="binder-list">${rows.map(r => `<div class="binder">
      <span class="binder-topline"><strong>${esc(r.b.name)}</strong></span>
      <span class="binder-meta">${r.ownedN}/${r.cards.length} adquiridas · valor ${eur(r.owned)}</span>
      <span class="binder-meta">${r.linked}/${r.linkable} cartas ligadas${r.noPrice ? ` · ${r.noPrice} sem preço` : ''}</span>
    </div>`).join('')}</section>
    ${noPriceCards.length ? `<section class="section-block"><div class="section-heading"><div><p class="eyebrow">Atenção</p><h2>Sem preço (${noPriceCards.length})</h2></div></div>
      <p class="hint">${Object.keys(data.prices).length ? `Estas cartas ainda não têm preço (${esc(noPriceNote)}): o TCGdex não o devolveu, ou ainda não o escreveste. Podes escrever à mão.` : 'Carrega primeiro em "Atualizar preços". As que continuarem aqui não têm preço no TCGdex, ou são cartas tuas.'}</p>
      ${noPriceShown.map((c, i) => `<div class="vrow">${imgTag(c)}<span>${esc(c.name || (c.hint && c.hint.n) || 'Carta sem nome')} <small>${esc(langName(c.lang || 'en'))}</small></span><button class="button-secondary" data-nopricei="${i}">Preço à mão</button></div>`).join('')}
      ${noPriceCards.length > noPriceShown.length ? `<p class="hint">E mais ${noPriceCards.length - noPriceShown.length} cartas.</p>` : ''}</section>` : ''}
    ${top.length ? `<section class="section-block"><div class="section-heading"><div><p class="eyebrow">Top 10</p><h2>${ownedCards.length ? 'Mais valiosas (adquiridas)' : 'Mais valiosas'}</h2></div></div>${top.map(c => `
      <div class="vrow">${imgTag(c)}<span>${esc(c.name || (c.hint && c.hint.n) || 'Carta')} <small>${esc(c.lang || 'en')}</small></span><strong>${eur(priceOf(c))}</strong></div>`).join('')}</section>` : ''}`
  renderShell(content, 'binders')
  hydratePhotos()
  on('back', 'click', () => { view.page = view.valueBack; render() })
  on('refresh', 'click', refreshPrices)
  $app.querySelectorAll('[data-nopricei]').forEach(b => b.addEventListener('click', () => {
    const card = noPriceShown[Number(b.dataset.nopricei)]
    const v = prompt('Preço desta carta em euros (ex.: 12,50).', '')
    if (v === null) return
    const n = Number(String(v).replace(',', '.'))
    if (!(n > 0)) return alert('Valor inválido.')
    card.price = n; card.priceAt = Date.now()
    save(); renderValue()
  }))
}

/* ---------- ligar cartas do binder ao TCGdex ---------- */
function pickNext(b, L) { return cardsOf(b).find(c => !c.id && !c.custom && !c.skip && !L.skipped.includes(c)) || null }
function startLink(b, item) {
  view.page = 'link'
  view.link = { bid: b.id, skipped: [], cur: item || null, lang: 'en', q: '', results: [], msg: '', token: 0 }
  if (!item) view.link.cur = pickNext(b, view.link)
  loadCurrent(b)
}
function loadCurrent(b) {
  const L = view.link, c = L.cur
  if (c) {
    L.lang = (c.hint && c.hint.l) || c.lang || data.lang || 'en'
    L.q = (c.hint && c.hint.n) || c.name || ''
  }
  L.results = []; L.msg = ''
  renderLink()
  if (c && L.q) linkSearch()
}
async function linkSearch() {
  const L = view.link, tok = ++L.token
  L.msg = 'A pesquisar…'; L.results = []
  renderLink()
  try {
    const { list, via, native } = await searchCards(L.lang, L.q)
    if (tok !== L.token) return
    L.results = list.slice(0, 120)
    L.msg = L.results.length ? 'Toca na carta igual à tua.' + viaNote(via, native) : 'Sem resultados: tenta o nome em inglês ou na língua da carta.' + zhNote(L.lang)
  } catch { if (tok !== L.token) return; L.msg = 'Erro ao pesquisar.' }
  if (view.page === 'link') renderLink()
}
function renderLink() {
  const L = view.link
  const b = data.binders.find(x => x.id === L.bid)
  if (!b) { view.page = 'binders'; return render() }
  const cards = cardsOf(b).filter(c => !c.custom), linked = cards.filter(c => c.id).length
  const content = `
    <button id="stop" class="back-button">← Voltar ao binder</button>
    <section class="page-intro binder-detail-heading"><p class="eyebrow">${esc(b.name)}</p><h1>Ligar cartas</h1><p>${linked}/${cards.length} cartas ligadas</p>
    <div class="bar"><i style="width:${cards.length ? Math.round(linked / cards.length * 100) : 0}%"></i></div></section>
    ${L.cur ? `
      <div class="linkcur">
        ${imgTag(L.cur)}
        <div>
          <p class="hint">Esta é a carta do teu binder. Escolhe nos resultados a mesma carta (mesma arte e número).</p>
          <button id="skip" class="button-secondary">Saltar</button>
          <button id="ignore" class="button-secondary">Sem correspondência</button>
          <button id="manual" class="button-secondary">Preço à mão</button>
        </div>
      </div>
      <form id="lform" class="row">
        <select name="lang">${LANGS.map(([c, n]) => `<option value="${c}" ${c === L.lang ? 'selected' : ''}>${n}</option>`).join('')}</select>
        <input name="q" value="${esc(L.q)}" placeholder="Nome (em inglês ou na língua da carta)" />
        <button>Pesquisar</button>
      </form>
      <p class="hint">${esc(L.msg)}</p>
      <div class="rgrid" id="lres">
        ${L.results.map(c => `<div class="cell card owned res" data-id="${esc(c.id)}"><img src="${c.image}/low.webp" alt=""><small>${esc(c.name)} · ${esc(c.localId ?? '')}</small></div>`).join('')}
      </div>` : '<div class="empty-card"><strong>Tudo ligado</strong><p>Não há mais cartas por ligar neste binder.</p></div>'}`
  renderShell(content, 'binders')
  hydratePhotos()
  on('stop', 'click', () => { view.page = 'binder'; render() })
  on('skip', 'click', () => { L.skipped.push(L.cur); L.cur = pickNext(b, L); loadCurrent(b) })
  on('ignore', 'click', () => { L.cur.skip = true; save(); L.cur = pickNext(b, L); loadCurrent(b) })
  on('manual', 'click', () => {
    const v = prompt('Preço desta carta em euros (ex.: 12,50). Deixa vazio para remover.', L.cur.price ?? '')
    if (v === null) return
    const n = Number(String(v).replace(',', '.'))
    if (String(v).trim() === '') delete L.cur.price
    else if (n > 0) { L.cur.price = n; L.cur.priceAt = Date.now() }
    else return alert('Valor inválido.')
    L.cur.skip = true
    save(); L.cur = pickNext(b, L); loadCurrent(b)
  })
  on('lform', 'submit', e => {
    e.preventDefault()
    const f = new FormData(e.target)
    L.lang = f.get('lang'); L.q = String(f.get('q')).trim()
    if (L.q) linkSearch()
  })
  on('lres', 'click', e => {
    const el = e.target.closest('.res'); if (!el) return
    const c = L.results.find(x => x.id === el.dataset.id)
    Object.assign(L.cur, { id: c.id, lang: L.lang, name: c.name, image: c.image })
    data.lang = L.lang
    save()
    L.cur = pickNext(b, L)
    loadCurrent(b)
  })
}

/* ---------- atualizar o binder PC importado com a versão nova do seed ---------- */
function mergeSeed(pc, seed) {
  if ((pc.version || 1) < 2) pc.pages.splice(24, 0, seed.pages[24]) // página 25 em falta (Hoenn)
  const hints = new Map()
  for (const p of seed.pages) for (const it of p.items) if (it.hint) hints.set(it.src, it.hint)
  for (const p of pc.pages) for (const it of p.items) if (it.src && !it.hint && hints.has(it.src)) it.hint = hints.get(it.src)
  pc.version = seed.version
}

const ps = createPessoal({ getData: () => data, save, renderShell, esc, uid, view, render })
function renderInfo() {
  const card = (page, ic, title, sub) => `<button class="hub-card" data-go="${page}"><span class="hub-icon">${icon(ic)}</span><span class="hub-text"><strong>${title}</strong><small>${sub}</small></span><span class="hub-arrow">→</span></button>`
  const events = data.events.filter(e => e.date >= today()).length
  const notes = data.notes.filter(n => !n.done).length
  renderShell(`<div class="pk"><section class="page-intro"><p class="eyebrow">Organiza o teu dia</p><h1>Informação</h1><p>Calendário e notas num só lugar.</p></section>
    <div class="hub-list">${card('calendar', 'calendar', 'Calendário', events + (events === 1 ? ' marcação por vir' : ' marcações por vir'))}${card('notes', 'notes', 'Notas', notes + (notes === 1 ? ' nota por fazer' : ' notas por fazer'))}</div></div>`, 'info')
  $app.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { view.page = b.dataset.go; render() }))
}
const ex = createExport({ photoUrl, esc, getTheme: () => data.theme })
const sg = createSuggest({ API, esc, addItem, view, render, photoUrl })
const arcade = createArcade({ getData: () => data, save, renderShell, esc, view, go: page => { view.page = page; render() } })
const pk = createPokemon({ getData: () => data, save, renderShell, on, esc, uid, icon, view, render, root: () => $app, go: page => { view.page = page; render() } })
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(`${BASE}sw.js`).catch(() => {})
boot()
