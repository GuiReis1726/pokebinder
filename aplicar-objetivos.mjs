// Raptor Rips · objetivos com quantidade (progresso) e repetição: acrescenta o estilo (barras, botões − e +, cartões das séries).
// Antes de correr: copia o novo pessoal.js para a pasta src (a substituir o antigo).
// Uso (na pasta do projeto):  node aplicar-objetivos.mjs
// Só acrescenta estilo. Não mexe nos teus dados nem no main.js.
import fs from 'node:fs'

const CSS = 'src/style.css', MOD = 'src/pessoal.js'
if (!fs.existsSync(MOD) || !fs.readFileSync(MOD, 'utf8').includes('periodsFrom')) { console.error('O src/pessoal.js ainda é a versão antiga. Copia o novo pessoal.js para a pasta src (a substituir).'); process.exit(1) }
const css = fs.readFileSync(CSS, 'utf8')
if (css.includes('.ps-prog')) { console.log('Já estava aplicado. Nada a fazer.'); process.exit(0) }
fs.copyFileSync(CSS, CSS + '.bak')
fs.appendFileSync(CSS, `
/* ===== Objetivos: progresso e repetição ===== */
.ps-prog { display: block; height: 6px; margin-top: 6px; overflow: hidden; border-radius: 99px; background: var(--pk-chip); }
.ps-prog i { display: block; height: 100%; background: linear-gradient(90deg, #d9482b, #ee7a35); transition: width .2s; }
.ps-count { display: flex; align-items: center; gap: 6px; margin-top: 6px; }
.ps-count button { min-width: 32px; height: 32px; padding: 0 8px; border: 1px solid var(--pk-border); border-radius: 10px; background: var(--pk-chip); color: var(--pk-text); font: inherit; font-size: 16px; font-weight: 800; line-height: 1; cursor: pointer; }
.ps-count .ps-num { min-width: 0; padding: 0 10px; border-color: transparent; background: transparent; color: var(--pk-accent); font-size: 13px; white-space: nowrap; }
.ps-row.is-now { border-color: var(--pk-accent); }
.ps-series { margin: 10px 0; padding: 12px; background: var(--pk-card); border: 1px solid var(--pk-border); border-radius: 18px; }
.ps-series.is-done { opacity: .75; }
.ps-series-head { display: flex; align-items: flex-start; gap: 10px; }
.ps-series .ps-row { background: transparent; }
.ps-series .ps-details { margin: 8px 0 0; padding: 8px 10px; }
.ps-repeat { margin: 0; padding: 10px 12px; }
.ps-repeat summary { cursor: pointer; font-size: 13px; font-weight: 700; }
.ps-repeat[open] summary { margin-bottom: 8px; }
.ps-two label { display: grid; gap: 4px; color: var(--pk-muted); font-size: 12px; font-weight: 700; }
`)
const gi = fs.existsSync('.gitignore') ? fs.readFileSync('.gitignore', 'utf8') : ''
if (!/^\*\.bak$/m.test(gi)) fs.appendFileSync('.gitignore', (gi.endsWith('\n') || !gi ? '' : '\n') + '*.bak\n')
console.log('Feito! Cópia de segurança: src/style.css.bak')
console.log('Agora corre:  npm run dev')
