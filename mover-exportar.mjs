// Raptor Rips · muda o botão "Exportar" para a barra de controlos do binder
// (junto às setas das páginas, ao modo de 2 páginas, ao € e ao Editar).
// Uso (na pasta do projeto):  node mover-exportar.mjs
// Só mexe nesse botão. Se algo não bater certo, diz o quê e não altera nada.
import fs from 'node:fs'

const MAIN = 'src/main.js', CSS = 'src/style.css'
const raw = fs.readFileSync(MAIN, 'utf8')
const crlf = raw.includes('\r\n')
let main = raw.replace(/\r\n/g, '\n')
if (!main.includes('createExport')) { console.error('Ainda não aplicaste o aplicar-exportar.mjs. Corre esse primeiro.'); process.exit(1) }
if (main.includes('title="Exportar em imagem ou PDF"')) { console.log('Já estava aplicado. Nada a fazer.'); process.exit(0) }

const ICON = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/></svg>'
const OLD_TOP = '<button id="exportBtn" class="text-button">⬇ Exportar</button>'
const MODE = `<button id="mode" class="\${view.edit ? 'on' : ''}">\${view.edit ? 'Concluir' : 'Editar'}</button>`
const edits = [
  [OLD_TOP, ''],
  [MODE, `<button id="exportBtn" aria-label="Exportar binder" title="Exportar em imagem ou PDF">${ICON}</button>\n      ${MODE}`]
]
for (const [from] of edits) {
  const n = main.split(from).length - 1
  if (n !== 1) { console.error(`Não consegui aplicar (encontrei ${n} vezes) este pedaço:\n  ${from.slice(0, 100)}\nNada foi alterado.`); process.exit(1) }
}
fs.copyFileSync(MAIN, MAIN + '.bak'); fs.copyFileSync(CSS, CSS + '.bak')
for (const [from, to] of edits) main = main.split(from).join(to)
fs.writeFileSync(MAIN, crlf ? main.replace(/\n/g, '\r\n') : main)

fs.appendFileSync(CSS, `
/* ===== Exportar: botão na barra do binder ===== */
.binder-page-nav #exportBtn { display: grid; place-items: center; }
.binder-page-nav #exportBtn svg { display: block; }
@media (max-width: 400px) {
  .binder-page-nav { gap: 4px; padding: 8px; }
  .binder-page-nav button { padding: 8px; }
  .binder-page-nav span { font-size: 11px; }
}
`)

const gi = fs.existsSync('.gitignore') ? fs.readFileSync('.gitignore', 'utf8') : ''
if (!/^\*\.bak$/m.test(gi)) fs.appendFileSync('.gitignore', (gi.endsWith('\n') || !gi ? '' : '\n') + '*.bak\n')

console.log('Feito! O botão de exportar está agora na barra dos controlos do binder.')
console.log('Cópias de segurança: src/main.js.bak e src/style.css.bak')
