// Raptor Rips · Aventura (Kanto): batalhas por turnos, capturas, ginásios, Elite 4 e campeão.
// O progresso fica em data.arcade (campo novo; não mexe nos outros dados).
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
  ['Campeão · Blue', 6, 70, '18:61 65:59 112:61 59:63 103:61 9:65'],
  ['Falkner', 2, 20, '16:9 17:13'], ['Bugsy', 3, 25, '11:15 14:15 123:17'], ['Whitney', 3, 30, '35:17 241:19'], ['Morty', 4, 35, '92:21 93:21 94:25 93:23'],
  ['Chuck', 4, 45, '57:29 62:31'], ['Jasmine', 4, 48, '81:30 81:30 208:35'], ['Pryce', 5, 52, '86:30 87:32 221:34'], ['Clair', 5, 55, '130:38 148:38 148:38 230:41'],
  ['Elite 4 · Will', 6, 62, '178:52 124:53 103:53 80:54 178:56'], ['Elite 4 · Koga', 6, 63, '168:53 49:54 205:55 89:54 169:57'],
  ['Elite 4 · Bruno', 6, 64, '237:54 107:55 106:55 95:56 68:58'], ['Elite 4 · Karen', 6, 66, '197:56 45:56 94:57 198:57 229:59'],
  ['Campeão · Lance', 6, 70, '130:60 149:60 149:60 142:61 6:62 149:64'],
  ["Roxanne", 2, 20, '74:12 299:15'],
  ["Brawly", 3, 25, '66:17 296:20'],
  ["Wattson", 3, 30, '100:22 82:22 310:25'],
  ["Flannery", 4, 35, '322:27 218:27 324:30'],
  ["Norman", 4, 45, '327:37 288:37 264:37 289:40'],
  ["Winona", 4, 48, '333:40 279:40 227:40 334:43'],
  ["Tate & Liza", 5, 52, '344:44 178:44 337:44 338:47'],
  ["Wallace", 5, 55, '370:47 340:47 364:47 119:47 350:50'],
  ["Elite 4 · Sidney", 6, 62, '262:53 275:53 332:53 342:53 359:56'],
  ["Elite 4 · Phoebe", 6, 63, '356:54 354:54 302:54 354:54 356:57'],
  ["Elite 4 · Glacia", 6, 64, '364:55 362:55 364:55 362:55 365:58'],
  ["Elite 4 · Drake", 6, 66, '372:57 334:57 330:57 330:57 373:60'],
  ["Campeão · Steven", 6, 70, '227:61 344:61 306:61 346:61 348:61 376:64'],
  ["Roark", 2, 20, '74:12 95:12 408:15'],
  ["Gardenia", 3, 25, '420:17 387:17 407:20'],
  ["Maylene", 3, 30, '307:22 67:22 448:25'],
  ["Crasher Wake", 4, 35, '130:27 195:27 419:30'],
  ["Fantina", 4, 45, '426:37 94:37 429:40'],
  ["Byron", 4, 48, '436:40 208:40 411:43'],
  ["Candice", 5, 52, '459:44 215:44 308:44 460:47'],
  ["Volkner", 5, 55, '26:47 424:47 224:47 405:50'],
  ["Elite 4 · Aaron", 6, 62, '267:53 269:53 214:53 416:53 452:56'],
  ["Elite 4 · Bertha", 6, 63, '340:54 472:54 76:54 464:54 450:57'],
  ["Elite 4 · Flint", 6, 64, '229:55 136:55 78:55 392:55 467:58'],
  ["Elite 4 · Lucian", 6, 66, '122:57 196:57 437:57 65:57 475:60'],
  ["Campeão · Cynthia", 6, 70, '442:61 407:61 468:61 448:61 350:61 445:64'],
  ["Cilan", 2, 20, '506:12 511:15'],
  ["Lenora", 3, 25, '507:17 505:20'],
  ["Burgh", 3, 30, '544:22 557:22 542:25'],
  ["Elesa", 4, 35, '587:27 587:27 523:30'],
  ["Clay", 4, 45, '552:37 536:37 530:40'],
  ["Skyla", 4, 48, '528:40 521:40 581:43'],
  ["Brycen", 5, 52, '583:44 615:44 614:47'],
  ["Drayden", 5, 55, '611:47 621:47 612:50'],
  ["Elite 4 · Shauntal", 6, 62, '563:53 593:53 623:53 609:56'],
  ["Elite 4 · Grimsley", 6, 63, '560:54 510:54 553:54 625:57'],
  ["Elite 4 · Caitlin", 6, 64, '579:55 518:55 561:55 576:58'],
  ["Elite 4 · Marshal", 6, 66, '538:57 539:57 534:57 620:60'],
  ["Campeão · Alder", 6, 70, '617:61 626:61 621:61 584:61 589:61 637:64'],
  ["Viola", 2, 20, '283:12 666:15'],
  ["Grant", 3, 25, '698:17 696:20'],
  ["Korrina", 3, 30, '619:22 67:22 701:25'],
  ["Ramos", 4, 35, '189:27 70:27 673:30'],
  ["Clemont", 4, 45, '587:37 82:37 695:40'],
  ["Valerie", 4, 48, '303:40 122:40 700:43'],
  ["Olympia", 5, 52, '561:44 199:44 678:47'],
  ["Wulfric", 5, 55, '460:47 615:47 713:50'],
  ["Elite 4 · Malva", 6, 62, '668:53 324:53 609:53 663:56'],
  ["Elite 4 · Siebold", 6, 63, '693:54 130:54 121:54 689:57'],
  ["Elite 4 · Wikstrom", 6, 64, '707:55 476:55 212:55 681:58'],
  ["Elite 4 · Drasna", 6, 66, '691:57 621:57 334:57 715:60'],
  ["Campeão · Diantha", 6, 70, '701:61 697:61 699:61 711:61 706:61 282:64'],
  ["Ilima", 2, 20, '235:12 735:15'],
  ["Lana", 3, 25, '170:17 752:20'],
  ["Kiawe", 3, 30, '105:22 758:25'],
  ["Mallow", 4, 35, '753:27 763:30'],
  ["Sophocles", 4, 45, '737:37 777:37 738:40'],
  ["Hala", 4, 48, '297:40 57:40 740:43'],
  ["Olivia", 5, 52, '299:44 525:44 745:47'],
  ["Nanu", 5, 55, '302:47 552:47 53:50'],
  ["Elite 4 · Molayne", 6, 62, '707:53 462:53 823:56'],
  ["Elite 4 · Acerola", 6, 63, '302:54 426:54 478:54 770:54 781:57'],
  ["Elite 4 · Kahili", 6, 64, '227:55 630:55 169:55 741:55 733:58'],
  ["Elite 4 · Hapu", 6, 66, '423:57 330:57 51:57 750:60'],
  ["Campeão · Kukui", 6, 70, '745:61 628:61 462:61 143:61 727:61 38:64'],
  ["Milo", 2, 20, '829:12 830:15'],
  ["Nessa", 3, 25, '118:17 846:17 834:20'],
  ["Kabu", 3, 30, '38:22 59:22 851:25'],
  ["Bea", 4, 35, '237:27 675:27 865:27 68:30'],
  ["Opal", 4, 45, '110:37 303:37 468:37 869:40'],
  ["Gordie", 4, 48, '689:40 213:40 874:40 839:43'],
  ["Piers", 5, 52, '560:44 687:44 435:44 862:47'],
  ["Raihan", 5, 55, '526:47 330:47 844:47 884:50'],
  ["Taça · Marnie", 6, 62, '510:53 454:53 560:53 861:53 877:56'],
  ["Taça · Hop", 6, 63, '832:54 823:54 143:54 812:54 888:57'],
  ["Taça · Bede", 6, 64, '303:55 282:55 78:55 858:55 475:58'],
  ["Taça · Rose", 6, 66, '589:57 598:57 863:57 601:57 879:60'],
  ["Campeão · Leon", 6, 70, '681:61 612:61 887:61 815:61 866:61 6:64'],
  ["Katy", 2, 20, '917:12 919:12 216:15'],
  ["Brassius", 3, 25, '548:17 928:17 185:20'],
  ["Iono", 3, 30, '940:22 939:22 404:22 429:25'],
  ["Kofu", 4, 35, '976:27 961:27 740:30'],
  ["Larry", 4, 45, '775:37 981:37 398:40'],
  ["Ryme", 4, 48, '778:40 354:40 972:40 849:43'],
  ["Tulip", 5, 52, '981:44 282:44 956:44 671:47'],
  ["Grusha", 5, 55, '873:47 614:47 975:47 334:50'],
  ["Elite 4 · Rika", 6, 62, '340:53 323:53 232:53 51:53 980:56'],
  ["Elite 4 · Poppy", 6, 63, '879:54 462:54 437:54 823:54 959:57'],
  ["Elite 4 · Hassel", 6, 64, '715:55 612:55 691:55 841:55 998:58'],
  ["Elite 4 · Larry", 6, 66, '357:57 741:57 334:57 973:57 398:60'],
  ["Campeão · Geeta", 6, 70, '956:61 673:61 976:61 713:61 983:61 970:64'],
  ["Torneio · Red", 6, 100, '25:96 3:96 6:96 9:96 131:96 143:99'],
  ["Torneio · Steven", 6, 100, '227:96 344:96 306:96 346:96 348:96 376:99'],
  ["Torneio · Leon", 6, 100, '681:96 612:96 887:96 815:96 866:96 6:99'],
  ["Torneio · Cynthia", 6, 100, '442:96 407:96 468:96 448:96 350:96 445:99']
]
// caras dos treinadores: ligação ao Pokémon Showdown (nada é guardado no repositório)
const FACES = 'brock misty ltsurge erika koga sabrina blaine giovanni lorelei bruno agatha lance blue falkner bugsy whitney morty chuck jasmine pryce clair will koga bruno karen lance'.split(' ')
const face = (i, size) => `<img src="https://play.pokemonshowdown.com/sprites/trainers/${FACES[i] || BOSSES[i][0].split('· ').pop().toLowerCase().replace(/[^a-z]/g, '')}.png" alt="" width="${size}" height="${size}" style="image-rendering:pixelated;vertical-align:middle;margin-right:10px;object-fit:contain" onerror="this.remove()">`
// loja: [nome, preço, para que serve, evoluções {número: novo número}]
const ITEMS = [
  ['Potion', 200, 'Recupera metade da vida na luta'], ['Great Ball', 400, 'Apanha mais facilmente'], ['Rare Candy', 1200, 'Sobe 1 nível'],
  ['Fire Stone', 1500, 'Evolução', { 37: 38, 58: 59, 133: 136 }], ['Water Stone', 1500, 'Evolução', { 61: 62, 90: 91, 120: 121, 133: 134 }],
  ['Thunder Stone', 1500, 'Evolução', { 25: 26, 133: 135 }], ['Leaf Stone', 1500, 'Evolução', { 44: 45, 70: 71, 102: 103 }],
  ['Moon Stone', 1500, 'Evolução', { 30: 31, 33: 34, 35: 36, 39: 40 }], ['Cabo de Ligação', 2000, 'Evolução por troca', { 64: 65, 67: 68, 75: 76, 93: 94 }], ['Mega Stone', 0, 'Mega evolução na luta']
]
const STYLE = `<style>
.ar-dex{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:4px;text-align:center}.ar-dex img{width:100%}
.ar-biomes{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin:10px 0}
.ar-biome{position:relative;padding:0;overflow:hidden;border:3px solid var(--pk-text);border-radius:18px;cursor:pointer;background:none;line-height:0}
.ar-biome svg{width:100%;height:130px}.ar-biome img{position:absolute;right:8px;bottom:4px;width:84px;image-rendering:pixelated}
.ar-biome span{position:absolute;left:8px;bottom:8px;padding:4px 12px;border-radius:99px;background:#000b;color:#fff;font:800 14px/1.4 system-ui}
.ar-place{position:relative;margin:8px 0;border:3px solid var(--pk-text);border-radius:18px;overflow:hidden;line-height:0}
.ar-place svg{width:100%;height:270px}.ar-place img{position:absolute;bottom:6px;width:24%;max-width:110px;image-rendering:pixelated}
.ar-map{display:block;width:100%;max-width:640px;margin:10px auto;border:3px solid var(--pk-text);border-radius:18px;background:#5aa9dc}
.ar-map text{font:700 10px system-ui;fill:#fff;stroke:#1c1c1f;stroke-width:3;paint-order:stroke;text-anchor:middle}
.ar-map [data-a]{cursor:pointer}.ar-map .lock{opacity:.5;cursor:default}
.ar-next{animation:arPulse 1.2s infinite alternate}@keyframes arPulse{from{stroke-width:2}to{stroke-width:9}}
.ar-walk{animation:arWalk .9s ease-in-out}@keyframes arWalk{from{transform:translate(var(--fx),var(--fy))}}
.ar-bob{animation:arBob .8s infinite alternate ease-in-out}@keyframes arBob{to{transform:translateY(-4px)}}
.ar-hit{animation:arHit .5s}@keyframes arHit{20%,60%{transform:translateX(-9px);opacity:.3}40%,80%{transform:translateX(9px)}}
@media(prefers-reduced-motion:reduce){.ar *{animation:none!important}}
</style>`
// biomas: [nome, cor, tipos, x, y]
const BIOMES = [['Floresta', '#2f7d3b', 'grass bug fairy', 80, 90], ['Gruta', '#7a6650', 'rock ground dragon', 180, 60], ['Mar', '#2779b5', 'water', 285, 95],
  ['Planície', '#a7a23c', 'normal flying', 95, 185], ['Vulcão', '#c0442b', 'fire fighting', 200, 165], ['Neve', '#7fb8d0', 'ice steel', 285, 200],
  ['Central', '#c99a12', 'electric poison', 110, 280], ['Torre', '#6b4c8f', 'ghost psychic dark', 250, 285]]
const GENS = [['Kanto', 1, 151], ['Johto', 152, 251], ['Hoenn', 252, 386], ['Sinnoh', 387, 493], ['Unova', 494, 649], ['Kalos', 650, 721], ['Alola', 722, 809], ['Galar', 810, 905], ['Paldea', 906, 1025]]
// missões: [nome, o que fazer, meta, valor atual, lendários libertados {bioma: números}, itens {item: quantidade}]
const QUESTS = [
  ['Primeiros passos', 'Regista 10 Pokémon', 10, (a, n) => n, null, { 1: 5 }], ['Luz da lua', 'Ganha 3 medalhas', 3, a => a.wins, null, { 7: 1, 2: 2 }],
  ['Aves lendárias', 'Ganha 5 medalhas', 5, a => a.wins, { 5: 144, 6: 145, 4: 146 }], ['Cães errantes', 'Regista 40 Pokémon', 40, (a, n) => n, { 0: 251, 3: 243, 4: 244, 2: 245 }],
  ['Terra, mar e céu', 'Regista 80 Pokémon', 80, (a, n) => n, { 4: 383, 2: 382, 1: 384 }], ['A experiência', 'Vence o campeão', 13, a => a.wins, { 7: 150 }],
  ['O antepassado', 'Regista 150 Pokémon', 150, (a, n) => n, { 0: 151 }],
  ['Poder oculto', 'Ganha 8 medalhas', 8, a => a.wins, null, { 9: 1 }], ['Céu de Johto', 'Vence o campeão de Johto', 26, a => a.wins, { 2: 249, 4: 250 }],
  ['Titãs', 'Regista 120 Pokémon', 120, (a, n) => n, { 1: 377, 5: 378, 6: 379 }], ['Criação', 'Regista 200 Pokémon', 200, (a, n) => n, { 1: 483, 2: 484, 7: 487 }],
  ['Verdade e ideais', 'Regista 250 Pokémon', 250, (a, n) => n, { 4: 643, 6: 644, 5: 646 }], ['Ordem de Kalos', 'Regista 300 Pokémon', 300, (a, n) => n, { 0: 716, 7: 717, 1: 718 }],
  ['Luz de Alola', 'Regista 350 Pokémon', 350, (a, n) => n, { 3: 791, 7: 792, 6: 800 }], ['Heróis de Galar', 'Regista 400 Pokémon', 400, (a, n) => n, { 3: 888, 5: 889, 2: 890 }],
  ['Paradoxo', 'Regista 450 Pokémon', 450, (a, n) => n, { 4: 1007, 6: 1008 }]
]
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
// paisagens originais de cada bioma (mesma ordem de BIOMES)
const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`
const C = (x, y, r, f, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const pine = (x, y, h, f) => P(`M${x - 2} ${y}h4v8h-4z`, '#5b3a22') + P(`M${x} ${y - h}l${h * .28} ${h * .45}h-${h * .12}l${h * .25} ${h * .55}h-${h * .82}l${h * .25}-${h * .55}h-${h * .12}z`, f)
const cloud = (x, y) => C(x, y, 9, '#fff', .9) + C(x + 11, y - 4, 12, '#fff', .9) + C(x + 24, y, 9, '#fff', .9)
const SCENES = [
  ['#9fd8f5', '#e8f8d8', () => cloud(40, 30) + many(14, i => pine(i * 28, 92, 44 + i % 3 * 8, '#4f9a5a')) + P('M0 92Q180 70 360 95V160H0z', '#3f8b45') + many(9, i => pine(i * 45 + 8, 125, 52, '#1f5c35')) + many(16, i => C(i * 23 + 9, 142 + i % 3 * 5, 2.5, ['#ffd43b', '#fff', '#ff8fa3'][i % 3]))],
  ['#2b2118', '#6b5540', () => P('M0 0H360V30' + many(12, i => `L${350 - i * 30} ${i % 2 ? 20 : 62}`) + 'L0 30z', '#1c140e') + P('M0 120L50 88L95 118L150 96L220 125L290 90L360 118V160H0z', '#4a3828') + P('M110 145q70-18 140 0q-70 18-140 0z', '#3f8fb0') + many(7, i => P(`M${i * 55 + 15} 132l7-24 8 24z`, ['#8ee3f5', '#c59bf2'][i % 2]))],
  ['#7fc8f8', '#dff3ff', () => C(300, 34, 18, '#ffe066') + cloud(50, 36) + cloud(180, 24) + P('M0 78H360V160H0z', '#2e8fc9') + P('M228 92q34-22 72 0z', '#e9d28f') + P('M262 80q-2-20 6-32', 'none', 'stroke="#7a5230" stroke-width="4"') + P('M268 48q-22-6-28 8q16-6 28-4q6-18 28-8q-16 0-24 8q18 0 24 14q-14-12-28-10z', '#2f8a4a') + many(4, r => many(9, i => P(`M${i * 44 - r % 2 * 20} ${96 + r * 17}q11-9 22 0`, 'none', 'stroke="#cdeeff" stroke-width="2.5"')))],
  ['#8fd0ff', '#fdf6d0', () => C(60, 32, 17, '#ffd43b') + cloud(230, 30) + P('M0 95Q90 55 190 92T360 80V160H0z', '#a9d46a') + P('M0 112Q110 90 220 118T360 108V160H0z', '#82bd4e') + P('M170 100Q215 122 150 160H215Q260 122 183 100z', '#e6cd8c') + P('M298 92l6-42h8l6 42z', '#f4efe2') + many(4, i => P(`M308 50l${[28, -5, -28, 5][i]} ${[5, 28, -5, -28][i]}`, 'none', 'stroke="#8a6b4a" stroke-width="4"')) + many(14, i => C(i * 27 + 6, 138 + i % 4 * 5, 2.5, ['#fff', '#ff7b7b'][i % 2]))],
  ['#4a1c1c', '#f08a3c', () => C(175, 26, 16, '#6d6468', .8) + C(198, 14, 20, '#837b7f', .7) + C(160, 8, 13, '#837b7f', .6) + P('M60 130L150 44H205L300 130z', '#3d2a28') + P('M150 44H205L196 56L188 50L184 92L174 58L167 74L162 52z', '#ff6b1a') + P('M0 122L70 104L140 130L230 112L360 128V160H0z', '#2a1b1a') + P('M20 150q60-22 120-4t130-6t90 6v14H20z', '#ff7a1a') + many(14, i => C(i * 26 + 10, 40 + i * 37 % 70, 1.8, '#ffd43b'))],
  ['#6f93c9', '#e6f1fb', () => P('M0 110L75 35L130 92L215 22L305 100L360 62V160H0z', '#7d93b5') + P('M55 56L75 35L96 57L84 53L76 62L66 52zM188 48L215 22L246 49L230 45L218 56L204 43z', '#fff') + P('M0 112Q100 92 200 118T360 108V160H0z', '#f4f9ff') + many(8, i => pine(i * 50 + 14, 132, 34, '#3d6b66')) + many(30, i => C(i * 53 % 360, i * 29 % 140, 1.6, '#fff'))],
  ['#1f2a4a', '#7a6a9a', () => P('M0 112H360V160H0z', '#38432f') + many(3, i => P(`M${40 + i * 115} 115l16-80l16 80M${44 + i * 115} 95h24M${49 + i * 115} 70h14M${36 + i * 115} 48h40`, 'none', 'stroke="#c3c9d6" stroke-width="2.5"')) + P('M0 50Q56 70 56 48Q113 74 171 48Q228 74 286 48Q325 68 360 55', 'none', 'stroke="#c3c9d6" stroke-width="1"') + P('M95 120V82h60v38z', '#59606e') + many(6, i => P(`M${102 + i % 3 * 17} ${90 + (i > 2) * 14}h9v8h-9z`, '#ffd43b')) + P('M245 8l-22 42h14l-12 36l36-50h-15l13-28z', '#ffe45c')],
  ['#120d2a', '#4b3570', () => C(292, 32, 19, '#f6f0c9') + C(284, 27, 16, '#1c1438') + many(24, i => C(i * 67 % 360, i * 23 % 70, 1.2, '#fff')) + P('M0 118Q120 96 240 122T360 112V160H0z', '#241b36') + P('M140 122V40h-8l33-30l33 30h-8v82z', '#3a2d55') + many(3, i => P(`M158 ${50 + i * 24}q7-10 14 0v10h-14z`, '#ffb84d')) + many(6, i => P(`M${18 + i * 62} 146v-18q9-12 18 0v18z`, '#7d7794')) + many(5, i => C(i * 90, 140, 34, '#cfc4ee', .16))]
,
  ['#5b6fb0', '#f6c98a', () => P('M0 100L60 40L120 95L180 20L250 100L310 50L360 95V160H0z', '#6d5a63') + P('M0 122H360V160H0z', '#8a7a6a') + P('M120 122V70h20V52l40-24l40 24v18h20v52z', '#e8dcc0') + P('M108 70h44L130 46zM208 70h44L230 46z', '#c0442b') + P('M165 122V96q15-18 30 0v26z', '#4a3828') + P('M180 122l-42 38h84z', '#d8c9a3') + P('M180 28V6l24 8l-24 8', '#ee4e26')],
  ['#dfe9f2', '#f7fafc', () => P('M0 112H360V160H0z', '#c9b59a') + P('M20 30h90v60H20z', '#8a6b4a') + many(9, i => C(34 + i % 3 * 30, 40 + Math.floor(i / 3) * 20, 7, ['#e5502f', '#2d9cdb', '#37b24d'][i % 3])) + P('M140 88h120v10H140zM150 98h8v30h-8zM242 98h8v30h-8z', '#7a7d85') + P('M160 88V68h16l8 20zM215 88l6-30h10l6 30z', '#7fc8f8') + P('M285 40h50v72h-50z', '#59606e') + P('M292 48h36v26h-36z', '#6ee7a8')]
]
// mapa do mundo: [x, y] de cada bioma, pela ordem de BIOMES
const SPOT = [[72, 188], [182, 162], [52, 362], [122, 268], [284, 96], [80, 88], [272, 282], [294, 190]]
const rand = i => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1
const scatter = (n, [x, y], rx, ry, seed, fn) => Array.from({ length: n }, (_, i) => { const a = rand(seed + i) * 7, d = Math.sqrt(rand(seed + i + 99)); return [x + Math.cos(a) * d * rx, y + Math.sin(a) * d * ry, i] }).sort((p, q) => p[1] - q[1]).map(p => fn(...p)).join('')
const peak = (x, y, h, f, top) => P(`M${x - h} ${y}L${x} ${y - h * 1.2}L${x + h} ${y}z`, f) + P(`M${x} ${y - h * 1.2}L${x + h} ${y}H${x + h * .2}z`, '#0004') + (top ? P(`M${x - h * .4} ${y - h * .72}L${x} ${y - h * 1.2}L${x + h * .4} ${y - h * .72}l-${h * .25}-2l-${h * .2} 4l-${h * .2}-4z`, top) : '')
const tree = (x, y) => C(x, y, 5, '#1f5c35') + C(x - 1.5, y - 2, 3, '#4f9a5a')
const TERRAIN = [
  c => scatter(60, c, 46, 40, 1, tree),
  c => scatter(18, c, 40, 30, 2, (x, y) => peak(x, y, 9, '#8a7460')) + P(`M${c[0] - 7} ${c[1] + 12}q7-16 14 0z`, '#1c140e'),
  c => scatter(16, c, 42, 34, 3, (x, y) => P(`M${x - 6} ${y}q6-6 12 0`, 'none', 'stroke="#fff" stroke-width="1.5"')) + P(`M${c[0] - 14} ${c[1] - 6}q14-12 30 0z`, '#e9d28f'),
  c => scatter(45, c, 46, 34, 4, (x, y, i) => i % 3 ? P(`M${x - 3} ${y}l3-5l3 5`, 'none', 'stroke="#5f8f35" stroke-width="1.3"') : C(x, y, 1.8, i % 2 ? '#fff' : '#ffd43b')),
  c => scatter(10, c, 44, 32, 5, (x, y) => peak(x, y, 9, '#4a3330')) + peak(c[0], c[1] + 12, 25, '#3d2a28', '#ff6b1a') + C(c[0] + 4, c[1] - 26, 7, '#777', .8) + C(c[0] + 13, c[1] - 34, 5, '#999', .7),
  c => scatter(16, c, 46, 34, 6, (x, y, i) => (i % 2 ? pine(x, y, 13, '#3d6b66') : peak(x, y, 11, '#8da3c4', '#fff'))),
  c => scatter(7, c, 40, 28, 7, (x, y) => P(`M${x - 5} ${y}l5-20l5 20M${x - 6} ${y - 14}h12`, 'none', 'stroke="#444c5c" stroke-width="1.6"')) + P(`M${c[0] - 4} ${c[1] - 22}l-7 18h6l-4 14l14-20h-7l5-12z`, '#ffe45c', 'stroke="#444" stroke-width=".7"'),
  c => scatter(14, c, 40, 32, 8, (x, y) => P(`M${x - 3} ${y}v-6q3-5 6 0v6z`, '#d9d5e8')) + P(`M${c[0] - 8} ${c[1] + 8}v-30h-4l12-15l12 15h-4v30z`, '#3a2d55') + P(`M${c[0] - 3} ${c[1] - 14}q3-6 6 0v6h-6z`, '#ffb84d')
]
const GROUND = ['#4f9a4a', '#b39a78', '#3f9fd0', '#b5d45f', '#8c5142', '#eef5fb', '#d8bd52', '#8676a8']
const label = (x, y, t) => `<text x="${x}" y="${y}">${t}</text>`
const worldMap = lead => `<svg class="ar-map" viewBox="0 0 360 420" role="group" aria-label="Mapa do mundo">
  <path d="M0 0H360V420H0z" fill="#4f9fb5"/>${scatter(60, [180, 210], 250, 290, 20, (x, y) => P(`M${x} ${y}q4-4 8 0`, 'none', 'stroke="#9fd3de" stroke-width="1"'))}
  <path d="M40 40Q100 8 150 28Q185 4 220 30Q300 18 338 60Q356 120 340 170Q358 240 326 300Q330 370 260 392Q200 414 140 386Q90 390 100 340Q60 320 30 300Q8 240 26 180Q6 100 40 40Z" fill="#8cc76a" stroke="#f1dc9a" stroke-width="7"/>
  ${SPOT.map(([x, y], i) => (i === 2 ? '' : scatter(9, [x, y], 30, 24, 40 + i, (px, py) => C(px, py, 24, GROUND[i], .85)))).join('')}
  ${C(212, 228, 17, '#3f9fd0')}${C(228, 236, 12, '#3f9fd0')}
  <path d="M185 355Q150 320 122 268Q80 230 72 188Q120 180 182 162Q240 150 294 190Q300 240 272 282Q230 340 185 355M182 162V70M80 88Q120 130 182 120Q240 130 284 96" fill="none" stroke="#f3e2a6" stroke-width="5" stroke-dasharray="9 4"/>
  ${SPOT.map((c, i) => `<g data-a="zone" data-n="${i}"><ellipse cx="${c[0]}" cy="${c[1]}" rx="46" ry="40" fill="${i === 2 ? GROUND[2] : 'transparent'}"/>${TERRAIN[i](c)}${label(c[0], c[1] + 30, BIOMES[i][0])}</g>`).join('')}
  <g data-a="view" data-n="1"><ellipse cx="182" cy="56" rx="52" ry="40" fill="transparent"/>${peak(146, 76, 20, '#7a6670', '#fff')}${peak(218, 76, 20, '#7a6670', '#fff')}${P('M162 72V48h8V38l12-10l12 10v10h8v24z', '#f0e4c6')}${P('M156 48h18l-9-12zM190 48h18l-9-12z', '#c0442b')}${P('M176 72v-12q6-8 12 0v12z', '#4a3828')}${P('M182 28V14l14 5l-14 5', '#ee4e26')}${label(182, 88, 'Victory Road')}</g>
  <g data-a="view" data-n="4"><ellipse cx="185" cy="355" rx="40" ry="30" fill="transparent"/>${P('M164 362v-22h42v22z', '#f7f4ec')}${P('M159 341l26-18l26 18z', '#ee4e26')}${P('M169 346h8v7h-8zM193 346h8v7h-8z', '#3f9fd0')}${P('M181 362v-11h8v11z', '#6b4a32')}${label(185, 376, 'Laboratório')}</g>
  <image class="ar-walk ar-bob" style="--fx:${lead.fx}px;--fy:${lead.fy}px" pointer-events="none" href="${IMG}${lead.id}.png" x="${lead.x - 24}" y="${lead.y - 40}" width="48" height="48"/></svg>`
const scene = i => { const [a, b, draw] = SCENES[i]; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sk${i}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><path d="M0 0H360V160H0z" fill="url(#sk${i})"/>${draw()}</svg>` }
const MEGA = { 3: 10033, 6: 10034, 9: 10036, 65: 10037, 94: 10038, 130: 10041, 150: 10043, 254: 10065, 257: 10050, 260: 10064, 448: 10059 }
const has = (list, t) => (list || '').split(' ').includes(t)
const rnd = n => Math.floor(Math.random() * n)

export function createArcade(ctx) {
  const { renderShell, esc, save, go } = ctx
  const A = () => ctx.getData().arcade
  let dex = {}, battle = null, pick = null, note = '', shop = false, here = [185, 355], from = here
  try { dex = JSON.parse(localStorage.getItem('rr-arc-dex')) || {} } catch {}
  let bio = null, menu = 'start', tab = 'play', walking = false, view2 = 'map', region = 0
  const pools = {}, spc = {}
  const json = async u => { const r = await fetch('https://pokeapi.co/api/v2/' + u); if (!r.ok) throw new Error('api'); return r.json() }
  const idOf = u => Number(u.split('/').filter(Boolean).pop())
  const known = () => { const a = A(); return new Set([...Object.keys(a.dex || {}).map(Number), ...a.team.map(m => m.id), ...a.box.map(m => m.id)]) }
  const register = id => { (A().dex ||= {})[id] = 1 }
  async function species(i) {
    if (spc[i]) return spc[i]
    const j = await json('pokemon-species/' + i)
    return (spc[i] = { rate: j.capture_rate, rare: j.is_legendary || j.is_mythical, evolved: Boolean(j.evolves_from_species), chain: j.evolution_chain?.url })
  }
  // evoluções das gerações 2+ (as que não são por nível passam a ser no nível 36)
  async function evolution(i) {
    if (i <= 151 || dex[i].e !== undefined) return
    const url = (await species(i)).chain; if (!url) return
    let node = [(await (await fetch(url)).json()).chain]
    while (node.length) { const c = node.shift(); if (idOf(c.species.url) === i) { const to = c.evolves_to[0]; dex[i].e = to ? [to.evolution_details[0]?.min_level || 36, idOf(to.species.url)] : null; return } node.push(...c.evolves_to) }
  }
  async function encounter(b) {
    const a = A(), have = known()
    const roaming = QUESTS.filter((q, i) => a.quests?.[i] && q[4]?.[b]).map(q => q[4][b]).filter(i => !have.has(i))
    if (roaming.length && Math.random() < 0.04) return { id: roaming[rnd(roaming.length)], legend: true }
    pools[b] ||= (await Promise.all(BIOMES[b][2].split(' ').map(t => json('type/' + t)))).flatMap(j => j.pokemon.filter(p => p.slot === 1).map(p => idOf(p.pokemon.url))).filter(i => i <= 1025)
    // quanto mais fácil de apanhar, mais aparece; evoluções são mais raras; lendários e míticos nunca
    for (let k = 0; k < 40; k++) {
      const id = pools[b][rnd(pools[b].length)], sp = await species(id)
      if (!sp.rare && Math.random() < Math.max(0.03, sp.rate / 255) * (sp.evolved ? 0.25 : 1)) return { id }
    }
    return { id: pools[b].find(i => spc[i] && !spc[i].rare) }
  }
  async function explore(b) {
    note = 'A procurar Pokémon…'; render()
    try {
      const e = await encounter(b), top = (BOSSES[Math.min(A().wins, BOSSES.length - 1)][2]) - 5
      await start([{ id: e.id, lv: e.legend ? Math.max(30, top) : Math.min(scale(3 + rnd(top - 2)), top + 5) }], A().team, null)
      if (battle) battle.legend = e.legend
      render()
    } catch { note = 'Não consegui obter os dados da PokéAPI. Verifica a ligação.'; render() }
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
      const e = EVO[m.id] || dex[m.id]?.e; if (e && m.lv >= e[0]) { m.id = e[1]; register(m.id); battle.log.push(`${f.n} evoluiu!`); need([m.id]).catch(() => {}) }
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
    battle.end = battle.boss === BOSSES.length - 1 ? 'Venceste o torneio: és o melhor treinador de todos!' : 'Vitória!'
    return true
  }
  function turn(kind, n) {
    if (!battle || battle.end) return
    battle.log = []
    ;[...battle.mine, ...battle.foes].forEach(f => { f.hurt = false })
    const me = battle.mine[battle.i], foe = battle.foes[battle.j]
    if (kind === 'sw') { battle.i = n; foeTurn() }
    else if (kind === 'potion') { if (!qty(0) || me.cur === me.max) return; give(0, -1); me.cur = Math.min(me.max, me.cur + Math.ceil(me.max / 2)); battle.log.push(`${me.n} recuperou vida.`); save(); foeTurn() }
    else if (kind === 'mega') { const p = dex[MEGA[me.id]]; if (!p || me.mega) return; const k = b => Math.floor(b * 2 * me.lv / 100) + 5; Object.assign(me, { id: MEGA[me.id], mega: true, n: p.n, t: p.t, atk: k(p.a), def: k(p.d), v: p.v }); battle.mine.forEach(f => { f.canMega = false }); battle.log.push(`${me.n}: mega evolução!`) }
    else if (kind === 'ball' || kind === 'great') {
      if (kind === 'great') { if (!qty(1)) return; give(1, -1); save() }
      if (Math.random() < (0.25 + 0.65 * (1 - foe.cur / foe.max) + (kind === 'great' ? 0.25 : 0)) * (battle.legend ? 0.3 : 1)) {
        const a = A(); register(foe.id); (a.team.length < 6 ? a.team : a.box).push({ id: foe.id, lv: foe.lv, xp: 0 }); save(); battle.end = `Apanhaste ${foe.n}!`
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
      await Promise.all(team.map(m => evolution(m.id).catch(() => {})))
      const max = boss == null ? 100 : BOSSES[boss][2]
      battle = { boss, i: 0, j: 0, log: [], end: '', mine: team.map(m => fighter(m, Math.min(m.lv, max))), foes: foes.map(m => fighter(m)) }
      note = ''; pick = null
      if (qty(9)) { const can = battle.mine.filter(f => MEGA[f.id]); await need(can.map(f => MEGA[f.id])).catch(() => {}); can.forEach(f => { f.canMega = true }) }
    } catch { note = 'Não consegui obter os dados da PokéAPI. Verifica a ligação.' }
    render()
  }
  const scale = lv => Math.max(2, Math.min(100, Math.round(lv * [0.85, 1, 1.15][A().diff])))
  const bar = f => `<div class="ar-mon"><strong>${esc(f.n)}</strong> <small>Nv. ${f.lv}</small><span class="bar"><i style="width:${f.cur / f.max * 100}%"></i></span><small>${f.cur}/${f.max} HP</small></div>`
  const row = (m, extra) => `<div class="ar-row"><img src="${IMG}${m.id}.png" alt=""><span><strong>${esc(dex[m.id]?.n || '#' + m.id)}</strong> <small>Nv. ${m.lv}</small></span>${extra}</div>`
  const btn = (act, n, label, cls = 'button-secondary', off = false) => `<button class="${cls}" data-a="${act}" data-n="${n}" ${off ? 'disabled' : ''}>${label}</button>`

  function map(a) {
    const lead = { id: a.team[0].id, x: here[0], y: here[1], fx: from[0] - here[0], fy: from[1] - here[1] }
    from = here
    return worldMap(lead) + '<p class="hint">Toca num local para entrares.</p>'
  }
  const local = (k, sprites) => `<div class="ar-place">${scene(k)}${sprites.map((id, n) => `<img class="ar-bob" style="left:${8 + n * 34}%;animation-delay:-${n * .3}s" src="${IMG}${id}.png" alt="">`).join('')}</div>`
  const WILDLIFE = [[10, 43, 25], [74, 41, 95], [72, 120, 129], [16, 52, 133], [58, 4, 77], [86, 220, 215], [100, 81, 25], [92, 63, 198]]
  function place(a) {
    const back = btn('view', 0, '← Mapa', 'chip')
    if (view2 === 'place') return `${back}<h2>${BIOMES[bio][0]}</h2>${local(bio, WILDLIFE[bio])}${btn('search', 0, 'Procurar Pokémon', 'primary-button')}`
    if (view2 === 'lab') return `${back}<h2>Laboratório</h2>${local(9, [1, 4, 7])}<div class="ar-grid">${btn('view', 3, 'Missões')}${btn('shop', 1, 'Loja e mochila')}${btn('view', 2, 'Pokédex')}</div>`
    const row = (b, i) => btn('boss', i, `${face(i, 48)}${i < a.wins ? '✓ ' : i > a.wins ? '🔒 ' : ''}${esc(b[0])}<small>máx. ${b[1]} · nível máx. ${b[2]}</small>`, 'ar-boss', i > a.wins)
    return `${back}<h2>Victory Road</h2>${local(8, [])}${BOSSES[a.wins] ? `<p class="eyebrow">Próximo desafio</p>${row(BOSSES[a.wins], a.wins)}` : ''}${['Kanto', 'Johto', 'Hoenn', 'Sinnoh', 'Unova', 'Kalos', 'Alola', 'Galar', 'Paldea', 'Torneio final'].map((r, g) => `<details ${Math.floor(a.wins / 13) === g ? 'open' : ''}><summary>${r}</summary>${BOSSES.slice(g * 13, g * 13 + 13).map((b, i) => row(b, g * 13 + i)).join('')}</details>`).join('')}`
  }
  function pokedex() {
    const have = known(), [, lo, hi] = GENS[region]
    return `<p><strong>${have.size}/1025 no total</strong></p><div class="chips">${GENS.map(([n, x, y], i) => btn('region', i, `${n} ${[...have].filter(v => v >= x && v <= y).length}/${y - x + 1}`, region === i ? 'chip on' : 'chip')).join('')}</div>
      <div class="ar-dex">${Array.from({ length: hi - lo + 1 }, (_, k) => lo + k).map(i => `<span><img loading="lazy" src="${IMG}${i}.png" alt="" ${have.has(i) ? '' : 'style="filter:brightness(0);opacity:.35"'}><small>#${i}</small></span>`).join('')}</div>`
  }
  function quests(a) {
    const n = known().size
    return QUESTS.map(([name, what, goal, cur, legends, items], i) => { const v = Math.min(goal, cur(a, n)), done = a.quests?.[i]
      return `<div class="ar-row"><span><strong>${name}</strong><small>${what} · ${v}/${goal}</small><small>Prémio: ${legends ? 'lendários passam a vaguear' : Object.entries(items).map(([k, q]) => `${q}× ${ITEMS[k][0]}`).join(', ')}</small></span>${done ? '✓' : btn('claim', i, 'Receber', 'chip', v < goal)}</div>` }).join('')
  }
  function screen() {
    const a = A()
    if (!a) return `<h1>Aventura</h1><p>Escolhe a dificuldade e o teu primeiro Pokémon.</p>
      <select id="arDiff" class="pk-input"><option value="0">Fácil</option><option value="1" selected>Normal</option><option value="2">Difícil</option></select>
      <div class="ar-grid">${[[1, 'Bulbasaur'], [4, 'Charmander'], [7, 'Squirtle']].map(([i, n]) => `<button class="pk-cell" data-a="starter" data-n="${i}"><img src="${IMG}${i}.png" alt=""><small>${n}</small></button>`).join('')}</div>`
    if (battle) {
      const me = battle.mine[battle.i], foe = battle.foes[battle.j]
      return `<h2>${battle.boss == null ? 'Pokémon selvagem' : face(battle.boss, 72) + esc(BOSSES[battle.boss][0])}</h2>
        <div class="ar-field" ${battle.boss == null && bio != null ? `style="background:url('data:image/svg+xml,${encodeURIComponent(scene(bio)).replace(/'/g, '%27')}') center/cover"` : ''}><div class="ar-side">${bar(foe)}<img class="${foe.hurt ? 'ar-hit' : 'ar-bob'}" src="${IMG}${foe.id}.png" alt=""></div><div class="ar-side"><img class="${me.hurt ? 'ar-hit' : 'ar-bob'}" src="${IMG}back/${me.id}.png" alt="">${bar(me)}</div></div>
        <div class="ar-log" role="status">${battle.log.map(esc).join('<br>') || 'O que vais fazer?'}${battle.end ? `<br><strong>${esc(battle.end)}</strong>` : ''}</div>
        ${battle.end ? btn('leave', 0, 'Continuar', 'primary-button') : `<div class="ar-grid two">${moves(me).map(([n, t], i) => btn('mv', i, `${n}<small>${t}</small>`, 'primary-button')).join('')}</div>
        <div class="chips">${battle.mine.map((f, i) => (i !== battle.i && f.cur ? btn('sw', i, '⇄ ' + esc(f.n), 'chip') : '')).join('')}</div>
        <div class="ar-grid two">${battle.boss == null ? btn('ball', 0, 'Poké Ball') + btn('auto', 0, 'Auto') : ''}${btn('potion', 0, `Potion (${qty(0)})`, 'button-secondary', !qty(0) || me.cur === me.max || battle.boss >= 117)}${battle.boss == null ? btn('great', 0, `Great Ball (${qty(1)})`, 'button-secondary', !qty(1)) : ''}${me.canMega ? btn('mega', 0, '✦ Mega evoluir') : ''}${btn('leave', 0, 'Fugir')}</div>`}`
    }
    if (menu) return `<h1>Aventura</h1><div class="seg">${btn('tab', 0, 'Jogar', tab === 'play' ? 'on' : '')}${btn('tab', 1, 'Configurações', tab === 'config' ? 'on' : '')}</div>
      ${tab === 'play' ? `<p class="hint">Kanto · ${Math.min(72, Math.floor(a.wins / 13) * 8 + Math.min(a.wins % 13, 8))}/72 medalhas · ${a.money || 0} moedas</p>${btn('enter', 0, 'Ir para a aventura', 'primary-button')}`
        : `<p class="eyebrow">Dificuldade</p><select id="arDiff" class="pk-input" aria-label="Dificuldade">${['Fácil', 'Normal', 'Difícil'].map((d, i) => `<option value="${i}" ${a.diff === i ? 'selected' : ''}>${d}</option>`).join('')}</select>`}`
    if (shop) return `<h1>Loja</h1><p><strong>${a.money || 0} moedas</strong></p>
        ${ITEMS.map(([n, price, what], i) => !price ? '' : `<div class="ar-row"><span><strong>${n}</strong> <small>${what} · tens ${qty(i)}</small></span>${btn('buy', i, `${price} 🪙`, 'chip', (a.money || 0) < price)}</div>`).join('')}
        <p class="eyebrow">Usar na equipa</p>${a.team.map((m, t) => row(m, ITEMS.map((it, i) => (i > 1 && qty(i) && usable(i, m) ? btn('use', i * 10 + t, it[0], 'chip') : '')).join(''))).join('')}
        ${btn('shop', 0, 'Fechar loja')}`
    if (pick != null) {
      const [name, max, lv] = BOSSES[pick.boss]
      return `<h2>${face(pick.boss, 72)}${esc(name)}</h2><p>Até ${max} Pokémon. Só podem lutar Pokémon até ao nível ${lv}.</p>
        ${a.team.map((m, i) => row(m, btn('choose', i, pick.sel.includes(i) ? '✓' : '+', pick.sel.includes(i) ? 'chip on' : 'chip', m.lv > lv))).join('')}
        ${btn('fight', 0, `Lutar (${pick.sel.length}/${max})`, 'primary-button', !pick.sel.length)} ${btn('cancel', 0, 'Voltar')}`
    }
    return `<h1>Aventura</h1><p class="hint">${Math.min(72, Math.floor(a.wins / 13) * 8 + Math.min(a.wins % 13, 8))}/72 medalhas · ${a.money || 0} moedas</p>
      ${btn('menu', 0, '⚙ Menu do jogo', 'chip')}
      ${view2 === 'map' ? map(a) : view2 === 'dex' ? btn('view', 4, '← Laboratório', 'chip') + pokedex() : view2 === 'quests' ? btn('view', 4, '← Laboratório', 'chip') + quests(a) : place(a)}
      <p class="eyebrow">Equipa</p>${a.team.map((m, i) => row(m, btn('first', i, '↑', 'chip', !i) + btn('store', i, 'Guardar', 'chip', a.team.length < 2))).join('')}
      <details><summary>Caixa (${a.box.length})</summary>${a.box.map((m, i) => row(m, btn('take', i, 'Levar', 'chip', a.team.length > 5))).join('')}</details>`
  }
  function act(k, n) {
    const a = A()
    if (k === 'search') return explore(bio)
    if (k === 'zone') {
      if (walking) return
      bio = n; from = here; here = SPOT[n]; walking = true; render()
      return void setTimeout(() => { walking = false; view2 = 'place'; render() }, 900)
    }
    if (k === 'boss') bio = null
    if (k === 'starter') { ctx.getData().arcade = { v: 1, diff: Number(document.getElementById('arDiff').value), wins: 0, team: [{ id: n, lv: 8, xp: 0 }], box: [] }; save(); need([n]).then(render).catch(() => {}) }
    else if (k === 'mv' || k === 'sw' || k === 'ball' || k === 'great' || k === 'potion' || k === 'mega' || k === 'auto') return turn(k, n)
    else if (k === 'boss') pick = { boss: n, sel: a.team.map((_, i) => i).filter(i => a.team[i].lv <= BOSSES[n][2]).slice(0, BOSSES[n][1]) }
    else if (k === 'choose') { const s = pick.sel, i = s.indexOf(n); if (i >= 0) s.splice(i, 1); else if (s.length < BOSSES[pick.boss][1]) s.push(n) }
    else if (k === 'fight') return start(BOSSES[pick.boss][3].split(' ').map(x => { const [id, lv] = x.split(':').map(Number); return { id, lv: scale(lv) } }), pick.sel.map(i => a.team[i]), pick.boss)
    else if (k === 'cancel') pick = null
    else if (k === 'view') view2 = ['map', 'bosses', 'dex', 'quests', 'lab'][n]
    else if (k === 'region') region = n
    else if (k === 'claim') { (a.quests ||= {})[n] = 1; Object.entries(QUESTS[n][5] || {}).forEach(([i, q]) => give(Number(i), q)); save() }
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
    if (!document.querySelector('.ar') && !battle) { menu = 'start'; tab = 'play'; shop = false; pick = null }
    renderShell(`${STYLE}<div class="pk ar"><button class="back-button" data-a="hub">← Pokémon</button>${note ? `<p class="hint">${esc(note)}</p>` : ''}${screen()}</div>`, 'pokemon')
    const root = document.querySelector('.ar')
    root.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (!t) return; if (t.dataset.a === 'hub') shop = false; if (t.dataset.a === 'hub') return go('pokemon'); act(t.dataset.a, Number(t.dataset.n)) })
    root.querySelector('#arDiff')?.addEventListener('change', e => { if (A()) { A().diff = Number(e.target.value); save() } })
    const a = A(), missing = a ? [...a.team, ...a.box].map(m => m.id).filter(i => !dex[i]) : []
    if (missing.length && !note) need(missing).then(render).catch(() => {})
  }
  return { render }
}
