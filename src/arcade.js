// Raptor Rips · Aventura (Kanto): batalhas por turnos, capturas, ginásios, Elite 4 e campeão.
// O progresso fica em data.arcade (campo novo; não mexe nos outros dados).
import { sb } from './supabase.js'
const IMG = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/'
const cap = s => s.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ')
const NAMES = { 29: 'Nidoran ♀', 32: 'Nidoran ♂', 83: "Farfetch'd", 122: 'Mr. Mime' }
// [nome, máx. Pokémon, nível máx., equipa "número:nível"]
const BOSSES = [
  ['Brock', 2, 20, '74:12 95:14'], ['Misty', 3, 25, '120:18 121:21'], ['Lt. Surge', 3, 30, '100:21 25:18 26:24'],
  ['Erika', 4, 35, '71:29 114:24 45:29'], ['Koga', 4, 45, '109:37 89:39 109:37 110:43'], ['Sabrina', 4, 48, '64:38 122:37 49:38 65:43'],
  ['Blaine', 5, 52, '58:42 77:40 78:42 59:47'], ['Giovanni', 5, 55, '111:45 51:42 31:44 34:45 112:50'],
  ['Elite 4 · Lorelei', 6, 62, '87:53 91:51 80:54 124:56 131:56'], ['Elite 4 · Bruno', 6, 63, '95:53 107:55 106:55 95:56 68:58'],
  ['Elite 4 · Agatha', 6, 64, '94:56 42:56 93:55 24:58 94:60'], ['Elite 4 · Lance', 6, 66, '130:58 148:56 148:56 142:60 149:62'],
  ['Campeão · Blue', 6, 70, '18:61 65:59 112:61 59:63 103:61 9:65']
]
// caras dos treinadores: ligação ao Pokémon Showdown (nada é guardado no repositório)
const FACES = 'brock misty ltsurge erika koga sabrina blaine giovanni lorelei bruno agatha lance blue'.split(' ')
const face = (i, size) => `<img src="https://play.pokemonshowdown.com/sprites/trainers/${FACES[i]}.png" alt="" width="${size}" height="${size}" style="image-rendering:pixelated;vertical-align:middle;margin-right:10px;object-fit:contain" onerror="this.remove()">`
// loja: [nome, preço, para que serve, evoluções {número: novo número}]
const ITEMS = [
  ['Potion', 200, 'Recupera metade da vida na luta'], ['Great Ball', 400, 'Apanha mais facilmente'], ['Rare Candy', 1200, 'Sobe 1 nível'],
  ['Fire Stone', 1500, 'Evolução', { 37: 38, 58: 59, 133: 136 }], ['Water Stone', 1500, 'Evolução', { 61: 62, 90: 91, 120: 121, 133: 134 }],
  ['Thunder Stone', 1500, 'Evolução', { 25: 26, 133: 135 }], ['Leaf Stone', 1500, 'Evolução', { 44: 45, 70: 71, 102: 103 }],
  ['Moon Stone', 1500, 'Evolução', { 30: 31, 33: 34, 35: 36, 39: 40 }], ['Cabo de Ligação', 2000, 'Evolução por troca', { 64: 65, 67: 68, 75: 76, 93: 94 }]
]
// mapa: [x, y, nome] de cada ginásio (o 9.º é o Indigo Plateau) e de cada zona
const TOWNS = [[92,82,'Pewter'],[244,70,'Cerulean'],[244,222,'Vermilion'],[170,146,'Celadon'],[198,292,'Fuchsia'],[244,146,'Saffron'],[62,338,'Cinnabar'],[92,200,'Viridian'],[34,48,'Indigo']]
const WILD = [[92,240],[166,62],[316,88],[198,252],[128,338],[34,128]]
const ROAD = 'M92 270V82Q130 50 166 62T244 70H316V146H170M244 70V222M316 146V222L198 292M170 146V220L198 292H128L62 338L92 270M92 200H34V48'
const STYLE = `<style>
.ar-map{display:block;width:100%;max-width:520px;margin:10px auto;border:3px solid var(--pk-text);border-radius:18px;background:#5aa9dc}
.ar-map text{font:700 10px system-ui;fill:#fff;stroke:#1c1c1f;stroke-width:3;paint-order:stroke;text-anchor:middle}
.ar-map [data-a]{cursor:pointer}.ar-map .lock{opacity:.5;cursor:default}
.ar-next{animation:arPulse 1.2s infinite alternate}@keyframes arPulse{from{stroke-width:2}to{stroke-width:9}}
.ar-walk{animation:arWalk .9s ease-in-out}@keyframes arWalk{from{transform:translate(var(--fx),var(--fy))}}
.ar-bob{animation:arBob .8s infinite alternate ease-in-out}@keyframes arBob{to{transform:translateY(-4px)}}
.ar-hit{animation:arHit .5s}@keyframes arHit{20%,60%{transform:translateX(-9px);opacity:.3}40%,80%{transform:translateX(9px)}}
@media(prefers-reduced-motion:reduce){.ar *{animation:none!important}}
</style>`
// zonas: abrem com N vitórias
const ZONES = [[0, 'Route 1', 2, 8, [16, 19, 10, 13, 21, 25, 56, 29, 32]], [1, 'Mt. Moon', 9, 18, [41, 74, 46, 35, 27, 23, 43, 69]],
  [2, 'Route 9', 17, 26, [100, 81, 66, 63, 96, 52, 54, 60]], [4, 'Safari Zone', 26, 40, [111, 113, 115, 123, 127, 128, 147, 48]],
  [6, 'Seafoam Islands', 36, 52, [86, 90, 116, 120, 72, 79, 131, 58, 77]], [8, 'Victory Road', 45, 62, [95, 67, 75, 93, 42, 105, 142, 133, 143]]]
const EVO = Object.fromEntries('1:16:2 2:32:3 4:16:5 5:36:6 7:16:8 8:36:9 10:7:11 11:10:12 13:7:14 14:10:15 16:18:17 17:36:18 19:20:20 21:20:22 23:22:24 27:22:28 29:16:30 32:16:33 41:22:42 43:21:44 46:24:47 48:31:49 50:26:51 52:28:53 54:33:55 56:28:57 60:25:61 63:16:64 66:28:67 69:21:70 72:30:73 74:25:75 77:40:78 79:37:80 81:30:82 84:31:85 86:34:87 88:38:89 92:25:93 96:26:97 98:28:99 100:30:101 104:28:105 109:35:110 111:42:112 116:32:117 118:33:119 129:20:130 138:40:139 140:40:141 147:30:148 148:55:149'.split(' ').map(x => x.split(':').map(Number)).map(([a, l, b]) => [a, [l, b]]))
// tipo: [golpe, golpe forte (nv. 24+), muito eficaz contra, pouco eficaz contra, sem efeito]
const T = {
  normal: ['Swift', 'Body Slam', '', 'rock steel', 'ghost'], fire: ['Ember', 'Flamethrower', 'grass ice bug steel', 'fire water rock dragon'],
  water: ['Water Gun', 'Surf', 'fire ground rock', 'water grass dragon'], electric: ['Thunder Shock', 'Thunderbolt', 'water flying', 'electric grass dragon', 'ground'],
  grass: ['Vine Whip', 'Giga Drain', 'water ground rock', 'fire grass poison flying bug dragon steel'], ice: ['Powder Snow', 'Ice Beam', 'grass ground flying dragon', 'fire water ice steel'],
  fighting: ['Karate Chop', 'Brick Break', 'normal ice rock dark steel', 'poison flying psychic bug fairy', 'ghost'], poison: ['Acid', 'Sludge Bomb', 'grass fairy', 'poison ground rock ghost', 'steel'],
  ground: ['Mud Slap', 'Earthquake', 'fire electric poison rock steel', 'grass bug', 'flying'], flying: ['Gust', 'Air Slash', 'grass fighting bug', 'electric rock steel'],
  psychic: ['Confusion', 'Psychic', 'fighting poison', 'psychic steel', 'dark'], bug: ['Bug Bite', 'X-Scissor', 'grass psychic dark', 'fire fighting poison flying ghost steel fairy'],
  rock: ['Rock Throw', 'Rock Slide', 'fire ice flying bug', 'fighting ground steel'], ghost: ['Lick', 'Shadow Ball', 'psychic ghost', 'dark', 'normal'],
  dragon: ['Twister', 'Dragon Claw', 'dragon', 'steel', 'fairy'], steel: ['Metal Claw', 'Iron Head', 'ice rock fairy', 'fire water electric steel'],
  dark: ['Bite', 'Crunch', 'psychic ghost', 'fighting dark fairy'], fairy: ['Fairy Wind', 'Moonblast', 'fighting dragon dark', 'fire poison steel']
}
const has = (list, t) => (list || '').split(' ').includes(t)
const rnd = n => Math.floor(Math.random() * n)

export function createArcade(ctx) {
  const { renderShell, esc, save, go } = ctx
  const A = () => ctx.getData().arcade
  let dex = {}, battle = null, pick = null, note = '', shop = false, here = [92, 270], from = here, walking = false
  try { dex = JSON.parse(localStorage.getItem('rr-arc-dex')) || {} } catch {}
  // o teu mapa: a imagem fica só neste aparelho; as posições dos locais vão com o jogo
  const SPOTS = [...TOWNS, ...WILD], BASE = SPOTS.map(p => [p[0], p[1]])
  const NAMES_AT = [...TOWNS.map(t => t[2]), ...ZONES.map(z => z[1])]
  let own = null, stored = null, placing = null, menu = 'start', tab = 'play', uid = null, syncing = false
  try { stored = JSON.parse(localStorage.getItem('rr-arc-map')) } catch {}
  const bucket = () => sb.storage.from('pokebinder')
  const keep = m => { stored = m; try { localStorage.setItem('rr-arc-map', JSON.stringify(m)) } catch {} }
  // envia o mapa para a tua pasta privada, ou vai buscá-lo se mudou noutro aparelho
  async function syncMap() {
    const a = A(); if (!a || syncing) return
    syncing = true
    try {
      uid = (await sb.auth.getSession()).data.session?.user.id || null
      if (!uid) return
      const mine = stored && (!stored.uid || stored.uid === uid)
      if (mine && (!a.mapV || stored.pending)) {
        const v = Date.now(), blob = await (await fetch(stored.url)).blob()
        const { error } = await bucket().upload(`${uid}/arcade/mapa.jpg`, blob, { contentType: 'image/jpeg', upsert: true })
        if (error) { note = 'O mapa ficou só neste aparelho: não consegui enviá-lo para a tua conta.'; keep({ ...stored, uid, pending: true }) }
        else { a.mapV = v; a.mapH = stored.h; keep({ url: stored.url, h: stored.h, uid, v }); save(); note = '' }
        render()
      } else if (a.mapV && (!mine || stored.v !== a.mapV)) {
        const { data: blob } = await bucket().download(`${uid}/arcade/mapa.jpg`)
        if (!blob) return
        const url = await new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob) })
        keep({ url, h: a.mapH, uid, v: a.mapV }); render()
      }
    } catch {} finally { syncing = false }
  }
  function layout() {
    SPOTS.forEach((p, i) => { const c = own && A()?.spots?.[i]; p[0] = c ? Math.round(c[0] * 360) : BASE[i][0]; p[1] = c ? Math.round(c[1] * own.h) : BASE[i][1] })
  }
  async function useMap(file) {
    try {
      const bmp = await createImageBitmap(file), k = Math.min(1, 900 / Math.max(bmp.width, bmp.height))
      const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k)
      c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height)
      const next = { url: c.toDataURL('image/jpeg', 0.85), h: Math.round(360 * c.height / c.width) }
      keep({ ...next, pending: true }); A().mapMode = 'own'; placing = A().spots?.length === NAMES_AT.length ? null : 0; menu = null; save(); syncMap()
    } catch { note = 'Não consegui usar essa imagem. Experimenta outra, em JPG ou PNG.' }
    render()
  }
  async function need(ids) {
    await Promise.all([...new Set(ids)].filter(i => !dex[i]).map(async i => {
      const r = await fetch(`https://pokeapi.co/api/v2/pokemon/${i}`); if (!r.ok) throw new Error('api')
      const j = await r.json(), s = j.stats.map(x => x.base_stat)
      dex[i] = { n: NAMES[i] || cap(j.name), t: j.types.map(x => x.type.name), hp: s[0], a: Math.max(s[1], s[3]), d: Math.round((s[2] + s[4]) / 2), v: s[5] }
    }))
    try { localStorage.setItem('rr-arc-dex', JSON.stringify(dex)) } catch {}
  }
  const fighter = (m, lv = m.lv) => {
    const p = dex[m.id], f = b => Math.floor(b * 2 * lv / 100) + 5, max = f(p.hp) + lv + 5
    return { ...p, id: m.id, lv, ref: m, max, cur: max, atk: f(p.a), def: f(p.d) }
  }
  const moves = f => [['Tackle', 'normal', 40], ...f.t.filter(t => T[t]).map(t => [T[t][0], t, 50]), ...(f.lv >= 24 ? f.t.filter(t => T[t]).map(t => [T[t][1], t, 90]) : [])].slice(-4)
  const eff = (type, def) => def.t.reduce((n, t) => n * (has(T[type][4], t) ? 0 : has(T[type][2], t) ? 2 : has(T[type][3], t) ? 0.5 : 1), 1)
  function hit(a, b, [name, type, pow]) {
    const e = eff(type, b)
    const dmg = e && Math.max(1, Math.round((((2 * a.lv / 5 + 2) * pow * a.atk / b.def) / 50 + 2) * e * (a.t.includes(type) ? 1.5 : 1) * (0.85 + Math.random() * 0.15)))
    b.cur = Math.max(0, b.cur - dmg); b.hurt = dmg > 0
    battle.log.push(`${a.n} usou ${name}${e > 1 ? ' — super eficaz!' : e === 0 ? ' — não afeta.' : e < 1 ? ' — pouco eficaz.' : '.'}`)
  }
  const best = (a, b) => moves(a).sort((x, y) => y[2] * eff(y[1], b) * (a.t.includes(y[1]) ? 1.5 : 1) - x[2] * eff(x[1], b) * (a.t.includes(x[1]) ? 1.5 : 1))[0]
  const qty = i => A().bag?.[i] || 0
  const give = (i, n) => { const a = A(); (a.bag ||= {})[i] = qty(i) + n }
  const earn = v => { const a = A(); a.money = (a.money || 0) + v; battle.log.push(`Ganhaste ${v} moedas.`) }
  const usable = (i, m) => (i === 2 ? m.lv < 100 : Boolean(ITEMS[i][3]?.[m.id]))
  function reward(foe) {
    earn(foe.lv * 10)
    battle.mine.forEach((f, i) => {
      const m = f.ref; if (m.lv >= 100) return
      m.xp = (m.xp || 0) + Math.round(foe.lv * (i === battle.i ? 10 : 4))
      while (m.lv < 100 && m.xp >= m.lv * 12) { m.xp -= m.lv * 12; m.lv++; battle.log.push(`${f.n} subiu para o nível ${m.lv}!`) }
      const e = EVO[m.id]; if (e && m.lv >= e[0]) { m.id = e[1]; battle.log.push(`${f.n} evoluiu!`); need([m.id]).catch(() => {}) }
    })
    save()
  }
  function foeTurn() {
    const me = battle.mine[battle.i], foe = battle.foes[battle.j]
    hit(foe, me, Math.random() < 0.7 ? best(foe, me) : moves(foe)[rnd(moves(foe).length)])
    if (me.cur) return
    battle.log.push(`${me.n} desmaiou.`)
    const next = battle.mine.findIndex(f => f.cur)
    if (next < 0) { battle.end = 'Perdeste. Treina mais e volta!' } else battle.i = next
  }
  function fainted() {
    const foe = battle.foes[battle.j]
    if (foe.cur) return false
    battle.log.push(`${foe.n} desmaiou.`); reward(foe)
    if (++battle.j < battle.foes.length) return true
    battle.j--
    if (battle.boss != null && battle.boss === A().wins) { earn((battle.boss + 1) * 600); A().wins++; save() }
    battle.end = battle.boss === BOSSES.length - 1 ? 'És o Mestre Pokémon de Kanto!' : 'Vitória!'
    return true
  }
  function turn(kind, n) {
    if (!battle || battle.end) return
    battle.log = []
    ;[...battle.mine, ...battle.foes].forEach(f => { f.hurt = false })
    const me = battle.mine[battle.i], foe = battle.foes[battle.j]
    if (kind === 'sw') { battle.i = n; foeTurn() }
    else if (kind === 'potion') { if (!qty(0) || me.cur === me.max) return; give(0, -1); me.cur = Math.min(me.max, me.cur + Math.ceil(me.max / 2)); battle.log.push(`${me.n} recuperou vida.`); save(); foeTurn() }
    else if (kind === 'ball' || kind === 'great') {
      if (kind === 'great') { if (!qty(1)) return; give(1, -1); save() }
      if (Math.random() < 0.25 + 0.65 * (1 - foe.cur / foe.max) + (kind === 'great' ? 0.25 : 0)) {
        const a = A(); (a.team.length < 6 ? a.team : a.box).push({ id: foe.id, lv: foe.lv, xp: 0 }); save(); battle.end = `Apanhaste ${foe.n}!`
      } else { battle.log.push('Escapou da Poké Ball!'); foeTurn() }
    } else {
      const move = kind === 'auto' ? best(me, foe) : moves(me)[n]
      if (me.v >= foe.v) { hit(me, foe, move); if (!fainted()) foeTurn() }
      else { foeTurn(); if (me.cur) { hit(me, foe, move); fainted() } }
    }
    render()
  }
  async function start(foes, team, boss) {
    note = 'A preparar a batalha…'; render()
    try {
      await need([...foes, ...team].map(m => m.id))
      const max = boss == null ? 100 : BOSSES[boss][2]
      battle = { boss, i: 0, j: 0, log: [], end: '', mine: team.map(m => fighter(m, Math.min(m.lv, max))), foes: foes.map(m => fighter(m)) }
      note = ''; pick = null
    } catch { note = 'Não consegui obter os dados da PokéAPI. Verifica a ligação.' }
    render()
  }
  const scale = lv => Math.max(2, Math.min(100, Math.round(lv * [0.85, 1, 1.15][A().diff])))
  const bar = f => `<div class="ar-mon"><strong>${esc(f.n)}</strong> <small>Nv. ${f.lv}</small><span class="bar"><i style="width:${f.cur / f.max * 100}%"></i></span><small>${f.cur}/${f.max} HP</small></div>`
  const row = (m, extra) => `<div class="ar-row"><img src="${IMG}${m.id}.png" alt=""><span><strong>${esc(dex[m.id]?.n || '#' + m.id)}</strong> <small>Nv. ${m.lv}</small></span>${extra}</div>`
  const btn = (act, n, label, cls = 'button-secondary', off = false) => `<button class="${cls}" data-a="${act}" data-n="${n}" ${off ? 'disabled' : ''}>${label}</button>`

  function map(a) {
    const gym = TOWNS.map((t, i) => {
      const n = Math.min(a.wins, i === 8 ? BOSSES.length - 1 : i), done = i === 8 ? a.wins >= BOSSES.length : i < a.wins, open = i === 8 ? a.wins >= 8 : i <= a.wins, next = Math.min(a.wins, 8) === i && !done
      return `<g ${open ? `data-a="boss" data-n="${i === 8 ? n : i}"` : 'class="lock"'}><circle cx="${t[0]}" cy="${t[1]}" r="13" fill="${done ? '#ee4e26' : open ? '#fff' : '#777'}" stroke="#ffd43b" stroke-width="${next ? 3 : 0}" class="${next ? 'ar-next' : ''}"/><text x="${t[0]}" y="${t[1] + 4}">${done ? '★' : open ? '!' : '🔒'}</text><text x="${t[0]}" y="${t[1] + 25}">${t[2]}</text></g>`
    }).join('')
    const wild = ZONES.map((z, i) => { const [x, y] = WILD[i], open = a.wins >= z[0]; return `<g ${open ? `data-a="zone" data-n="${i}"` : 'class="lock"'}><circle cx="${x}" cy="${y}" r="15" fill="#2f7d3b" stroke="#fff" stroke-width="1.5"/>${open ? `<image class="ar-bob" href="${IMG}${z[4][0]}.png" x="${x - 20}" y="${y - 24}" width="40" height="40"/>` : ''}<text x="${x}" y="${y + 23}">${z[1]}</text></g>` }).join('')
    const walk = `--fx:${from[0] - here[0]}px;--fy:${from[1] - here[1]}px`
    from = here
    return `<svg class="ar-map" viewBox="0 0 360 ${own ? own.h : 370}" role="group" aria-label="Mapa de Kanto">
      ${own ? `<image href="${own.url}" width="360" height="${own.h}"/>` : `<path d="M10 20Q120 0 200 34T350 50V250Q300 300 236 316T140 300Q60 300 60 260T14 190Z" fill="#8cc76a" stroke="#f1dc9a" stroke-width="6"/>
      <ellipse cx="62" cy="340" rx="30" ry="20" fill="#8cc76a" stroke="#f1dc9a" stroke-width="4"/>
      <path d="M50 20l20 30H30zM140 40l26-26 26 26zM10 100l22-28 22 28z" fill="#9b8a70"/>
      <path d="${ROAD}" fill="none" stroke="#e8cf8b" stroke-width="7" stroke-linejoin="round"/>
      <text x="92" y="285">Pallet</text>`}${wild}${gym}
      <g class="ar-walk" style="${walk}" pointer-events="none"><image class="ar-bob" href="${IMG}${a.team[0].id}.png" x="${here[0] - 28}" y="${here[1] - 46}" width="56" height="56"/></g></svg>`
  }
  function screen() {
    const a = A()
    if (!a) return `<h1>Aventura</h1><p>Escolhe a dificuldade e o teu primeiro Pokémon.</p>
      <select id="arDiff" class="pk-input"><option value="0">Fácil</option><option value="1" selected>Normal</option><option value="2">Difícil</option></select>
      <div class="ar-grid">${[[1, 'Bulbasaur'], [4, 'Charmander'], [7, 'Squirtle']].map(([i, n]) => `<button class="pk-cell" data-a="starter" data-n="${i}"><img src="${IMG}${i}.png" alt=""><small>${n}</small></button>`).join('')}</div>`
    if (battle) {
      const me = battle.mine[battle.i], foe = battle.foes[battle.j]
      return `<h2>${battle.boss == null ? 'Pokémon selvagem' : face(battle.boss, 72) + esc(BOSSES[battle.boss][0])}</h2>
        <div class="ar-field"><div class="ar-side">${bar(foe)}<img class="${foe.hurt ? 'ar-hit' : 'ar-bob'}" src="${IMG}${foe.id}.png" alt=""></div><div class="ar-side"><img class="${me.hurt ? 'ar-hit' : 'ar-bob'}" src="${IMG}back/${me.id}.png" alt="">${bar(me)}</div></div>
        <div class="ar-log" role="status">${battle.log.map(esc).join('<br>') || 'O que vais fazer?'}${battle.end ? `<br><strong>${esc(battle.end)}</strong>` : ''}</div>
        ${battle.end ? btn('leave', 0, 'Continuar', 'primary-button') : `<div class="ar-grid two">${moves(me).map(([n, t], i) => btn('mv', i, `${n}<small>${t}</small>`, 'primary-button')).join('')}</div>
        <div class="chips">${battle.mine.map((f, i) => (i !== battle.i && f.cur ? btn('sw', i, '⇄ ' + esc(f.n), 'chip') : '')).join('')}</div>
        <div class="ar-grid two">${battle.boss == null ? btn('ball', 0, 'Poké Ball') + btn('auto', 0, 'Auto') : ''}${btn('potion', 0, `Potion (${qty(0)})`, 'button-secondary', !qty(0) || me.cur === me.max)}${battle.boss == null ? btn('great', 0, `Great Ball (${qty(1)})`, 'button-secondary', !qty(1)) : ''}${btn('leave', 0, 'Fugir')}</div>`}`
    }
    if (menu) return `<h1>Aventura</h1><div class="seg">${btn('tab', 0, 'Jogar', tab === 'play' ? 'on' : '')}${btn('tab', 1, 'Configurações', tab === 'config' ? 'on' : '')}</div>
      ${tab === 'play' ? `<p class="hint">Kanto · ${Math.min(a.wins, 8)}/8 medalhas · ${a.money || 0} moedas</p>${btn('enter', 0, 'Ir para a aventura', 'primary-button')}`
        : `<p class="eyebrow">Mapa</p><div class="chips">${btn('nomap', 0, 'Mapa desenhado', own ? 'chip' : 'chip on')}${stored ? btn('ownmap', 0, 'O meu mapa', own ? 'chip on' : 'chip') : ''}<label class="chip">${stored ? 'Trocar imagem' : 'Usar o meu mapa'}<input id="arMap" type="file" accept="image/*" hidden></label>${own ? btn('adjust', 0, 'Ajustar locais', 'chip') : ''}</div>
        <p class="hint">A tua imagem fica no teu espaço privado.</p>
        <p class="eyebrow">Dificuldade</p><select id="arDiff" class="pk-input" aria-label="Dificuldade">${['Fácil', 'Normal', 'Difícil'].map((d, i) => `<option value="${i}" ${a.diff === i ? 'selected' : ''}>${d}</option>`).join('')}</select>`}`
    if (shop) return `<h1>Loja</h1><p><strong>${a.money || 0} moedas</strong></p>
        ${ITEMS.map(([n, price, what], i) => `<div class="ar-row"><span><strong>${n}</strong> <small>${what} · tens ${qty(i)}</small></span>${btn('buy', i, `${price} 🪙`, 'chip', (a.money || 0) < price)}</div>`).join('')}
        <p class="eyebrow">Usar na equipa</p>${a.team.map((m, t) => row(m, ITEMS.map((it, i) => (i > 1 && qty(i) && usable(i, m) ? btn('use', i * 10 + t, it[0], 'chip') : '')).join(''))).join('')}
        ${btn('shop', 0, 'Fechar loja')}`
    if (pick != null) {
      const [name, max, lv] = BOSSES[pick.boss]
      return `<h2>${face(pick.boss, 72)}${esc(name)}</h2><p>Até ${max} Pokémon. Acima do nível ${lv} lutam como nível ${lv}.</p>
        ${a.team.map((m, i) => row(m, btn('choose', i, pick.sel.includes(i) ? '✓' : '+', pick.sel.includes(i) ? 'chip on' : 'chip'))).join('')}
        ${btn('fight', 0, `Lutar (${pick.sel.length}/${max})`, 'primary-button', !pick.sel.length)} ${btn('cancel', 0, 'Voltar')}`
    }
    return `<h1>Aventura · Kanto</h1><p class="hint">${Math.min(a.wins, 8)}/8 medalhas · ${a.money || 0} moedas</p>${btn('shop', 1, '🛒 Loja e mochila', 'primary-button')}
      ${btn('menu', 0, '⚙ Menu do jogo', 'chip')}
      ${placing != null ? `<p><strong>Toca no mapa onde fica: ${NAMES_AT[placing]}</strong> (${placing + 1}/${NAMES_AT.length})</p>` : ''}${map(a)}
      <details><summary>Lista de locais e desafios</summary><div class="ar-grid two">${ZONES.map((z, i) => btn('zone', i, `${z[1]}<small>Nv. ${z[2]}–${z[3]}</small>`, 'button-secondary', a.wins < z[0])).join('')}</div>
      ${BOSSES.map((b, i) => btn('boss', i, `${face(i, 48)}${i < a.wins ? '✓ ' : i > a.wins ? '🔒 ' : ''}${esc(b[0])}<small>máx. ${b[1]} · nv. ${b[2]}</small>`, 'ar-boss', i > a.wins)).join('')}</details>
      <p class="eyebrow">Equipa</p>${a.team.map((m, i) => row(m, btn('first', i, '↑', 'chip', !i) + btn('store', i, 'Guardar', 'chip', a.team.length < 2))).join('')}
      <details><summary>Caixa (${a.box.length})</summary>${a.box.map((m, i) => row(m, btn('take', i, 'Levar', 'chip', a.team.length > 5))).join('')}</details>`
  }
  function act(k, n) {
    const a = A()
    if (k === 'zone' || k === 'boss') {
      if (walking) return
      const to = k === 'zone' ? WILD[n] : TOWNS[Math.min(n, 8)]
      if (document.querySelector('.ar-map') && (to[0] !== here[0] || to[1] !== here[1])) {
        walking = true; from = here; here = to; render()
        return void setTimeout(() => { walking = false; if (ctx.view.page === 'arcade') act(k, n) }, 900)
      }
      here = to; from = to
    }
    if (k === 'starter') { ctx.getData().arcade = { v: 1, diff: Number(document.getElementById('arDiff').value), wins: 0, team: [{ id: n, lv: 8, xp: 0 }], box: [] }; save(); need([n]).then(render).catch(() => {}) }
    else if (k === 'mv' || k === 'sw' || k === 'ball' || k === 'great' || k === 'potion' || k === 'auto') return turn(k, n)
    else if (k === 'zone') { const z = ZONES[n]; return start([{ id: z[4][rnd(z[4].length)], lv: scale(z[2] + rnd(z[3] - z[2] + 1)) }], a.team, null) }
    else if (k === 'boss') pick = { boss: n, sel: a.team.map((_, i) => i).slice(0, BOSSES[n][1]) }
    else if (k === 'choose') { const s = pick.sel, i = s.indexOf(n); if (i >= 0) s.splice(i, 1); else if (s.length < BOSSES[pick.boss][1]) s.push(n) }
    else if (k === 'fight') return start(BOSSES[pick.boss][3].split(' ').map(x => { const [id, lv] = x.split(':').map(Number); return { id, lv: scale(lv) } }), pick.sel.map(i => a.team[i]), pick.boss)
    else if (k === 'cancel') pick = null
    else if (k === 'adjust') { placing = 0; menu = null }
    else if (k === 'nomap') { a.mapMode = 'drawn'; placing = null; save() }
    else if (k === 'ownmap') { a.mapMode = 'own'; save() }
    else if (k === 'tab') tab = n ? 'config' : 'play'
    else if (k === 'enter') menu = null
    else if (k === 'menu') { menu = 'start'; tab = 'play' }
    else if (k === 'shop') shop = Boolean(n)
    else if (k === 'buy') { if ((a.money || 0) < ITEMS[n][1]) return; a.money -= ITEMS[n][1]; give(n, 1); save() }
    else if (k === 'use') {
      const i = Math.floor(n / 10), m = a.team[n % 10]
      if (!m || !qty(i) || !usable(i, m)) return
      if (i === 2) { m.lv++; const e = EVO[m.id]; if (e && m.lv >= e[0]) m.id = e[1] } else m.id = ITEMS[i][3][m.id]
      give(i, -1); save(); need([m.id]).then(render).catch(() => {})
    }
    else if (k === 'leave') battle = null
    else if (k === 'first') { a.team.unshift(...a.team.splice(n, 1)); save() }
    else if (k === 'store') { a.box.push(...a.team.splice(n, 1)); save() }
    else if (k === 'take') { a.team.push(...a.box.splice(n, 1)); save() }
    render()
  }
  function render() {
    if (ctx.view.page !== 'arcade') return
    if (!document.querySelector('.ar') && !battle) { menu = 'start'; tab = 'play'; shop = false; pick = null; placing = null }
    own = stored && (!stored.uid || !uid || stored.uid === uid) && A()?.mapMode !== 'drawn' ? stored : null
    layout()
    renderShell(`${STYLE}<div class="pk ar"><button class="back-button" data-a="hub">← Pokémon</button>${note ? `<p class="hint">${esc(note)}</p>` : ''}${screen()}</div>`, 'pokemon')
    const root = document.querySelector('.ar')
    root.querySelector('#arMap')?.addEventListener('change', e => { if (e.target.files[0]) useMap(e.target.files[0]) })
    root.querySelector('.ar-map')?.addEventListener('click', e => {
      if (placing == null) return
      e.stopPropagation()
      const svg = e.currentTarget, p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse())
      ;(A().spots ||= [])[placing] = [p.x / 360, p.y / own.h]; save()
      placing = placing + 1 < NAMES_AT.length ? placing + 1 : null
      layout(); here = from = [TOWNS[0][0], TOWNS[0][1]]; render()
    })
    root.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (!t) return; if (t.dataset.a === 'hub') shop = false; if (t.dataset.a === 'hub') return go('pokemon'); act(t.dataset.a, Number(t.dataset.n)) })
    root.querySelector('#arDiff')?.addEventListener('change', e => { if (A()) { A().diff = Number(e.target.value); save() } })
    if (A()) syncMap()
    const a = A(), missing = a ? [...a.team, ...a.box].map(m => m.id).filter(i => !dex[i]) : []
    if (missing.length && !note) need(missing).then(render).catch(() => {})
  }
  return { render }
}
