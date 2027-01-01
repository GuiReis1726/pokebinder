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
.ar-walkmap{display:block;width:100%;max-width:640px;margin:8px auto;border:3px solid var(--pk-text);border-radius:14px;touch-action:manipulation}
.ar-pad{display:grid;grid-template-columns:repeat(3,64px);justify-content:center;gap:6px}.ar-pad button{height:48px;font-size:18px}
.ar-pad button:nth-child(1){grid-column:2}.ar-pad button:nth-child(2){grid-row:2;grid-column:1}.ar-pad button:nth-child(3){grid-row:2;grid-column:3}.ar-pad button:nth-child(4){grid-row:2;grid-column:2}
.ar-map text{font-family:Georgia,serif;fill:#3a2410;stroke:#fdf3d6}
.ar-scroll{animation:arScroll 1.4s ease-out}@keyframes arScroll{from{transform:translateY(-96px)}}
.ar-map{display:block;width:100%;max-width:640px;margin:10px auto;border:3px solid var(--pk-text);border-radius:18px;background:#5aa9dc}
.ar-map text{font:700 11px Georgia,serif;fill:#3a2410;stroke:#fdf3d6;stroke-width:3;paint-order:stroke;text-anchor:middle}
.ar-map [data-a]{cursor:pointer}.ar-map .lock{opacity:.5;cursor:default}
.ar-next{animation:arPulse 1.2s infinite alternate}@keyframes arPulse{from{stroke-width:2}to{stroke-width:9}}
.ar-walk{animation:arWalk .9s ease-in-out}@keyframes arWalk{from{transform:translate(var(--fx),var(--fy))}}
.ar-bob{animation:arBob .8s infinite alternate ease-in-out}@keyframes arBob{to{transform:translateY(-4px)}}
.ar-hit{animation:arHit .5s}@keyframes arHit{20%,60%{transform:translateX(-9px);opacity:.3}40%,80%{transform:translateX(9px)}}
@media(prefers-reduced-motion:reduce){.ar *{animation:none!important}}
.ar-top{display:flex;align-items:center;gap:12px;margin:4px 0 8px}.ar-top h2{flex:1;margin:0;font-size:20px;text-align:right}
.ar-nav{min-height:48px;padding:0 20px;border:0;border-radius:14px;background:#ee4e26;color:#fff;font:800 15px system-ui}
.ar-stats{margin:0 0 4px;font-size:13px;opacity:.75;text-align:right}
.ar-stage{width:100%;max-width:720px;aspect-ratio:4/3;margin:6px auto 10px;overflow:auto;border:3px solid var(--pk-text);border-radius:16px;background:var(--pk-card)}
.ar-stage>svg{display:block;width:100%;max-width:none;margin:0;border:0;border-radius:0}.ar-stage>svg:not([aria-label="Victory Road"]){height:100%}
.ar-stage>.ar-field{height:100%;border:0;border-radius:0;display:flex;flex-direction:column;justify-content:space-around}
.ar-panel{padding:12px}
.ar-stage .ar-side{height:50%;min-height:0}.ar-stage .ar-side img{height:92%;width:auto;max-width:45%;object-fit:contain}.ar-sq .chip{white-space:nowrap}
.ar-team{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:720px;margin:12px auto}
.ar-sq{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 4px;text-align:center;border:2px solid var(--pk-border);border-radius:14px;background:var(--pk-card)}
.ar-sq.on{border-color:#ee4e26}.ar-sq>img{width:100%;max-width:110px;aspect-ratio:1;image-rendering:pixelated}.ar-sq strong{font-size:12px}.ar-sq div{display:flex;gap:4px;margin-top:4px}.ar-sq .chip{padding:8px 9px;font-size:12px}
.ar-save{display:flex;align-items:center;gap:8px;margin:0 0 8px;padding:8px 10px;border:2px solid var(--pk-border);border-radius:14px}.ar-save>div{flex:1;min-width:0}.ar-save.on{border-color:#ee4e26}.ar-save img{width:34px;height:34px}
.gb{height:100%;display:flex;flex-direction:column;font-family:ui-monospace,'Courier New',monospace;background:#383850;color:#303038}
.gb-scene{position:relative;flex:1;min-height:0;background-color:#90c868;background-size:cover;background-position:center;image-rendering:pixelated;overflow:hidden}
.gb-plat{position:absolute;width:36%;height:16%;border-radius:50%;background:#d8e8a0;border:3px solid #88a850}.gb-plat.foe{right:7%;top:42%}.gb-plat.me{left:6%;bottom:-6%}
.gb-scene img{position:absolute;image-rendering:pixelated;object-fit:contain}.gb-foe{right:6%;top:-14%;height:100%;width:38%}.gb-me{left:2%;bottom:-24%;height:115%;width:46%}
.gb-box{position:absolute;width:44%;display:grid;grid-template-columns:1fr auto;align-items:center;column-gap:4px;padding:2px 6px;background:#f8f8d8;border:3px solid #404048;border-radius:4px 12px;box-shadow:3px 3px 0 #0005;font-size:11px;line-height:1.25;z-index:1}
.gb-box.foe{left:2%;top:4%}.gb-box.me{right:2%;bottom:5%}.gb-box div{grid-column:1/-1;display:flex;justify-content:space-between;gap:4px}.gb-box b{white-space:nowrap;overflow:hidden}
.gb-box i{display:block;height:7px;margin:2px 0;background:#505058;border:1px solid #303038}.gb-box u{display:block;height:100%}.gb .gb-box small{font-size:10px;opacity:1}
.gb-msg{height:30px;flex:none;overflow:auto;margin:3px 3px 0;padding:2px 8px;background:#f8f8f0;border:3px solid #c87830;border-radius:8px;font-size:11px;font-weight:700;line-height:13px}
.gb-menu{display:flex;gap:4px;height:33%;min-height:76px;flex:none;padding:4px 3px}
.gb-grid{flex:1;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:1fr;gap:4px}.gb-side{display:flex;flex-direction:column;gap:4px;width:25%}
.gb-btn{flex:1;min-height:0;padding:0 4px;overflow:hidden;background:var(--c);color:#202028;border:3px solid #303038;border-radius:8px;box-shadow:inset 0 -3px 0 #0003,inset 0 2px 0 #fff8;font:800 12px/1.1 ui-monospace,'Courier New',monospace;cursor:pointer}
.gb .gb-btn small{display:block;font-size:9px;text-transform:uppercase;opacity:.75}.gb-btn:disabled{opacity:.45}.gb-btn:active{transform:translateY(2px)}
.gb-menu>.gb-btn{font-size:16px}
.ar-quiz{text-align:center}.ar-quiz{padding:6px 10px}.ar-quiz p{margin:0}.ar-quiz .ar-grid{margin:0;gap:6px}.ar-quiz button{padding:8px 4px}
.ar-quiz>img{width:92px;height:92px;image-rendering:pixelated;filter:brightness(0);background:none}
:root[data-theme=dark] .ar-quiz>img{filter:brightness(0) invert(1)}
.ar-prof{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px;padding:8px;background:linear-gradient(#8fd0f5 0 62%,#66b155 62%)}
.ar-prof img{height:64%;image-rendering:pixelated}.ar-prof p{width:100%;margin:0;padding:8px 12px;overflow:auto;background:#f8f8f0;color:#202028;border:4px solid #c87830;border-radius:10px;font:700 13px/1.35 ui-monospace,'Courier New',monospace}
.ar-hero{display:flex;align-items:center;gap:6px}.ar-hero img{width:30px;height:40px;image-rendering:pixelated}.ar-map image,.ar-walkmap image{image-rendering:pixelated}
/* o jogo usa o máximo do ecrã, sem a janela passar da altura visível */
main.page-arcade{max-width:none}
.ar{container-type:inline-size;width:min(100%,max(360px,calc((100vh - 140px) * 4 / 3)));width:min(100%,max(360px,calc((100dvh - 140px) * 4 / 3)));margin:0 auto}
.ar .ar-stage,.ar .ar-team{width:100%;max-width:none}
@container (min-width:700px){.ar-team{grid-template-columns:repeat(6,minmax(0,1fr))}
.gb .gb-box{font-size:1.6cqw;border-width:4px}.gb .gb-box small{font-size:1.4cqw}.gb .gb-box i{height:1.1cqw}
.gb .gb-msg{height:5.4cqw;font-size:1.7cqw;line-height:2.2cqw}.gb .gb-btn{font-size:1.9cqw}.gb .gb-btn small{font-size:1.3cqw}.gb .gb-menu>.gb-btn{font-size:2.4cqw}
.ar .ar-prof p{font-size:1.8cqw}.ar .ar-panel{font-size:1.6cqw}}
</style>`
// biomas: [nome, cor, tipos, x, y]
const BIOMES = [['Floresta', '#2f7d3b', 'grass bug fairy', 80, 90], ['Gruta', '#7a6650', 'rock ground dragon', 180, 60], ['Mar', '#2779b5', 'water', 285, 95],
  ['Planície', '#a7a23c', 'normal flying', 95, 185], ['Vulcão', '#c0442b', 'fire fighting', 200, 165], ['Neve', '#7fb8d0', 'ice steel', 285, 200],
  ['Central', '#c99a12', 'electric poison', 110, 280], ['Torre', '#6b4c8f', 'ghost psychic dark', 250, 285]]
const GENS = [['Kanto', 1, 151], ['Johto', 152, 251], ['Hoenn', 252, 386], ['Sinnoh', 387, 493], ['Unova', 494, 649], ['Kalos', 650, 721], ['Alola', 722, 809], ['Galar', 810, 905], ['Paldea', 906, 1025]]
// missões: [nome, o que fazer, meta, valor atual, lendários libertados {bioma: números}, itens {item: quantidade}]
// lendários por região: [comuns (campeão + 70% da Pokédex), errantes (minijogo), fortes (missão), míticos (missão final)]
const L = t => (t ? t.split(' ').map(Number) : [])
const LEGENDS = [
  ['144 145 146', '', '150', '151'], ['', '243 244 245', '249 250', '251'], ['377 378 379', '380 381', '382 383 384', '385 386'],
  ['480 481 482 485 486 488', '', '483 484 487', '489 490 491 492 493'], ['638 639 640', '641 642 645', '643 644 646', '494 647 648 649'],
  ['', '', '716 717 718', '719 720 721'], ['772 773 793 794 795 796 797 798 799 803 804 805 806', '785 786 787 788', '789 790 791 792 800', '801 802 807 808 809'],
  ['891 892', '894 895 896 897 905', '888 889 890 898', '893'], ['1001 1002 1003 1004', '1014 1015 1016 1017', '1007 1008 1024', '1025']
].map(r => r.map(L))
const WANTED = ['25 133 147', '175 196 246', '280 349 371', '403 447 443', '570 610 633', '674 679 704', '744 778 782', '848 884 885', '921 935 996'].map(L)
const SPOTS_Q = [[0, 4], [11, 4], [5, 0], [5, 8]]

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
const SPOT = [[90, 176], [240, 158], [52, 310], [150, 262], [382, 90], [98, 80], [354, 272], [392, 178]]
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
const many2 = (n, c, rx, ry, seed, fn) => scatter(Math.round(n), c, rx, ry, seed, fn)
const LAND = 'M38 48L70 22L112 34L150 14L196 8L236 30L262 20L316 40L350 70L340 112L356 150L338 196L352 240L322 270L340 316L312 362L268 372L240 404L196 392L150 408L108 382L112 344L82 332L40 312L18 270L34 232L10 190L30 150L14 104Z'
const AREA = [[70, 192, 74, 62], [180, 164, 64, 54], [40, 372, 0, 0], [112, 270, 78, 58], [296, 90, 70, 64], [72, 78, 76, 62], [282, 290, 74, 66], [306, 192, 62, 56]]
const worldMap = lead => `<svg class="ar-map" viewBox="-24 -18 528 396" role="group" aria-label="Mapa do mundo"><rect x="-24" y="-18" width="528" height="396" fill="#3d86b0"/>
  <image href="${worldPx()}" width="480" height="360" style="image-rendering:pixelated"/>
  ${SPOT.map((c, i) => `<g data-a="zone" data-n="${i}"><ellipse cx="${c[0]}" cy="${c[1]}" rx="42" ry="36" fill="transparent"/>${label(c[0], c[1] + 30, BIOMES[i][0])}</g>`).join('')}
  <g data-a="view" data-n="1"><ellipse cx="240" cy="56" rx="52" ry="40" fill="transparent"/>${label(240, 96, 'Victory Road')}</g>
  <g data-a="view" data-n="4"><ellipse cx="250" cy="310" rx="40" ry="30" fill="transparent"/>${label(250, 340, 'Laboratório')}</g>
  <g data-a="view" data-n="7"><rect x="394" y="292" width="80" height="66" fill="transparent"/>${label(432, 357, 'Porto')}</g>
  <image class="ar-walk ar-bob" style="--fx:${lead.fx}px;--fy:${lead.fy}px" pointer-events="none" href="${lead.img}" x="${lead.x - 24}" y="${lead.y - 40}" width="48" height="48"/></svg>`
// habitats onde se anda: 11×9 casas. 0 = caminho, 1 = erva (há encontros), 2 = obstáculo
const tile = (b, x, y) => (x === 5 || y === 4 ? (rand(b * 71 + x * 13 + y) < 0.3 ? 1 : 0) : rand(b * 97 + x * 31 + y * 7) < 0.2 ? 2 : rand(b * 53 + (x >> 1) * 17 + (y >> 1) * 5) < 0.6 ? 1 : 0)
const ROCK = [(x, y) => tree(x, y - 3) + tree(x - 7, y + 6) + tree(x + 7, y + 6), (x, y) => peak(x, y + 12, 14, '#6b5540'), (x, y) => peak(x, y + 10, 12, '#5d6b78'), (x, y) => tree(x, y) + tree(x + 6, y + 7), (x, y) => peak(x, y + 12, 14, '#3d2a28', '#ff6b1a'), (x, y) => pine(x, y + 6, 24, '#3d6b66'), (x, y) => P(`M${x - 11} ${y - 10}h22v22h-22z`, '#59606e') + P(`M${x + 2} ${y - 8}l-8 11h6l-3 8l10-12h-6z`, '#ffe45c'), (x, y) => P(`M${x - 9} ${y + 12}v-16q9-13 18 0v16z`, '#d9d5e8')]
const walkMap = (b, pos, lead, mark) => `<svg class="ar-walkmap" viewBox="0 0 384 288" aria-label="${BIOMES[b][0]}"><image href="${habitat(b)}" width="384" height="288" style="image-rendering:pixelated"/>${Array.from({ length: 108 }, (_, k) => {
  const x = k % 12, y = Math.floor(k / 12)
  return `<rect x="${x * 32}" y="${y * 32}" width="32" height="32" fill="transparent" data-x="${x}" data-y="${y}"/>`
}).join('')}${mark ? `<text x="${mark.at[0] * 32 + 16}" y="${mark.at[1] * 32 + 26}" text-anchor="middle" font-size="28" fill="#ffd43b" stroke="#000" stroke-width="1" pointer-events="none">✦</text>` : ''}<image id="arMe" pointer-events="none" style="image-rendering:pixelated" href="${lead}" x="${pos[0] * 32 - 8}" y="${pos[1] * 32 - 18}" width="48" height="48"/></svg>`
// rua do laboratório: um edifício por serviço [ação, número, nome, x, y da base, largura, parede, telhado, emblema]
const HOUSES = [
  ['view', 6, 'Breeding', 62, 148, 80, '#fff1c4', '#e3a21a', (x, y) => P(`M${x} ${y - 9}c9 0 12 19 0 19s-9-19 0-19z`, '#fff', 'stroke="#4a3828"') + C(x - 2, y + 2, 2, '#7ac74c')],
  ['view', 2, 'Pokédex', 180, 132, 96, '#e3e7ee', '#59606e', (x, y) => P(`M${x - 14} ${y - 8}h28v18h-28z`, '#6ee7a8', 'stroke="#245"')],
  ['shop', 1, 'Loja', 298, 148, 80, '#dcecfb', '#2d7fd0', (x, y) => P(`M${x - 8} ${y - 3}h16l-2 13h-12z`, '#2d7fd0') + P(`M${x - 4} ${y - 3}q4-11 8 0`, 'none', 'stroke="#2d7fd0" stroke-width="2"')],
  ['view', 5, 'Pokécenter', 82, 278, 128, '#fff', '#e5332f', (x, y) => C(x, y, 12, '#fff') + P(`M${x - 3} ${y - 9}h6v6h6v6h-6v6h-6v-6h-6v-6h6z`, '#e5332f')],
  ['view', 3, 'Missões', 278, 278, 128, '#e8cfa0', '#8a5a32', (x, y) => P(`M${x - 13} ${y - 10}h26v20h-26z`, '#c9a06a', 'stroke="#4a3828"') + P(`M${x - 9} ${y - 6}h7v9h-7zM${x + 2} ${y - 4}h7v9h-7z`, '#fffbe8')]
]
const house = ([act, n, name, x, y, w, wall, roof, emblem]) => {
  const h = w * .56, l = x - w / 2, top = y - h, ink = 'stroke="#4a3828" stroke-width="2"'
  return `<g data-a="${act}" data-n="${n}"><ellipse cx="${x}" cy="${y}" rx="${w * .6}" ry="7" fill="#0003"/>${P(`M${l} ${y}V${top}h${w}V${y}z`, wall, ink)}
    ${P(`M${l - 7} ${top + 4}L${l + w * .18} ${top - w * .24}H${l + w * .82}L${l + w + 7} ${top + 4}z`, roof, ink)}
    ${P(`M${x - w * .09} ${y}v-${h * .42}h${w * .18}v${h * .42}z`, '#6b4a32', ink)}
    ${[-.3, .3].map(d => P(`M${x + d * w - w * .1} ${y - h * .5}h${w * .2}v${h * .26}h-${w * .2}z`, '#8fd0f5', ink)).join('')}
    ${emblem(x, top - 2)}<text x="${x}" y="${y + 17}">${name}</text></g>`
}
// ---------- pixel art: tudo é desenhado num canvas pequeno e ampliado ----------
const PX = {}
function px(key, W, H, draw) {
  if (PX[key]) return PX[key]
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H
  const g = cv.getContext('2d'), R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))) }
  const speck = (x, y, w, h, n, c, seed, pw = 1, ph = 1) => { for (let i = 0; i < n; i++) R(x + rand(seed + i) * (w - pw), y + rand(seed + i + 500) * (h - ph), pw, ph, c) }
  const ball = (x, y, r, c) => { for (let k = -r; k <= r; k++) { const w = Math.round(Math.sqrt(r * r - k * k)); R(x - w, y + k, w * 2 + 1, 1, c) } }
  const tri = (x, y, h, c, half = h * .8) => { for (let k = 0; k < h; k++) { const w = Math.round(half * k / h); R(x - w, y - h + k, w * 2 + 1, 1, c) } }
  // um obstáculo de cada bioma, centrado em x,y (cabe numa casa de 16)
  const obj = (b, x, y) => {
    ball(x, y + 5, 5, '#0003')
    if (b === 0 || b === 3) { R(x - 1, y + 2, 3, 5, '#5a3a22'); ball(x, y - 1, 7, '#173d2c'); ball(x, y - 2, 6, '#2c6b3f'); ball(x - 2, y - 4, 3, '#44904a'); speck(x - 4, y - 6, 7, 6, 5, '#8fd065', x * y) }
    else if (b === 5) { R(x - 1, y + 4, 3, 3, '#5a3a22'); for (const [o, h] of [[5, 8], [1, 7], [-3, 6]]) { tri(x, y + o, h, '#2f5f5c'); tri(x, y + o - 3, 3, '#fff') } }
    else if (b === 7) { R(x - 5, y - 4, 10, 11, '#55506a'); R(x - 4, y - 6, 8, 12, '#b9b5cc'); R(x - 4, y - 6, 3, 12, '#d8d5e8'); R(x - 1, y - 3, 2, 6, '#55506a'); R(x - 3, y - 1, 6, 2, '#55506a') }
    else if (b === 6) { R(x - 6, y - 6, 13, 13, '#2c3240'); R(x - 5, y - 5, 11, 11, '#7d8799'); R(x - 5, y - 5, 11, 3, '#aab4c6'); R(x, y - 3, 3, 4, '#ffe45c'); R(x - 2, y + 1, 3, 4, '#ffe45c') }
    else { const c = [0, ['#4a3828', '#8a7256', '#b49a76'], ['#2b4a5c', '#6f8c9c', '#a8c4d0'], 0, ['#1c1010', '#4a2c28', '#7a4a3c']][b]; ball(x, y, 6, c[0]); ball(x, y - 1, 5, c[1]); ball(x - 2, y - 3, 2, c[2]); if (b === 4) { R(x, y - 2, 1, 6, '#ff7a1a'); R(x + 1, y + 2, 3, 1, '#ffd43b') } }
  }
  draw({ g, R, speck, ball, tri, obj })
  return (PX[key] = cv.toDataURL())
}
const PAL = [['#4f9a46', '#66b155', '#2f7436'], ['#a98d68', '#c2a67e', '#6f563c'], ['#3b8fce', '#7cc0ee', '#2a6fa8'], ['#86bd4c', '#a3d463', '#5f9637'], ['#7a4a40', '#94604f', '#d8621f'], ['#dfeaf4', '#ffffff', '#a9c2da'], ['#cdb052', '#e2c96a', '#9a8132'], ['#76689a', '#9082b4', '#4d4270']]
const tuft = (R, x, y, c) => { R(x, y + 2, 1, 3, c); R(x + 2, y, 1, 5, c); R(x + 4, y + 2, 1, 3, c); R(x, y + 5, 5, 1, c) }
const habitat = b => px('h' + b, 192, 144, ({ R, speck, obj }) => {
  const [base, light, dark] = PAL[b]
  for (let k = 0; k < 108; k++) {
    const x = k % 12, y = Math.floor(k / 12), X = x * 16, Y = y * 16, t = tile(b, x, y)
    R(X, Y, 16, 16, base); speck(X, Y, 16, 16, 9, light, k + b, 2, 1)
    if (t === 1) for (const [dx, dy] of [[1, 1], [9, 3], [4, 9], [11, 10]]) { tuft(R, X + dx + 1, Y + dy + 1, '#0004'); tuft(R, X + dx, Y + dy, dark) }
    if (t === 2) obj(b, X + 8, Y + 8)
  }
})
const backdrop = b => px('b' + b, 180, 100, ({ R, speck, ball, obj }) => {
  R(0, 0, 180, 40, b === 7 || b === 6 ? '#3a3466' : b === 4 ? '#b0563a' : '#8fd0f5'); ball(30, 12, 5, '#fff'); ball(37, 10, 6, '#fff'); ball(44, 13, 4, '#fff')
  const [base, light, dark] = PAL[b]; R(0, 40, 180, 60, base); R(0, 40, 180, 2, dark); speck(0, 42, 180, 58, 420, light, b, 2, 1); speck(0, 42, 180, 58, 160, dark, b + 9)
  for (let x = 4; x < 185; x += 14) obj(b, x, 36 + (x % 3) * 2)
})
const CENTERS = SPOT => SPOT.map(([x, y]) => [x / 2, y / 2])
const worldPx = () => px('world', 240, 180, ({ g, R, speck, ball, tri, obj }) => {
  const c = [...CENTERS(SPOT), [120, 29], [125, 153]]
  R(0, 0, 240, 180, '#3d86b0'); speck(0, 0, 240, 180, 500, '#5aa3c8', 3, 4, 1)
  for (let y = 0; y < 180; y += 1) for (let x = 0; x < 240; x += 1) {
    const nx = x + 6 * Math.sin(y / 9) + 3 * Math.sin(y / 3.7 + x / 8), ny = y + 6 * Math.sin(x / 11) + 3 * Math.sin(x / 4.3)
    const edge = ((nx - 120) / 114) ** 4 + ((ny - 90) / 86) ** 4
    if (edge > 1.12) continue
    if (edge > 1) { R(x, y, 1, 1, '#a8d8e8'); continue }
    if (edge > .86) { R(x, y, 1, 1, (x + y) % 7 ? '#e8d39a' : '#cfb578'); continue }
    let best = 9, d = 1e9
    c.forEach(([cx, cy], i) => { const q = Math.hypot(nx - cx, ny - cy); if (q < d) { d = q; best = i } })
    const pal = d < 30 && best < 8 ? PAL[best] : PAL[3]
    R(x, y, 1, 1, rand(x * 7 + y * 131) < .12 ? pal[1] : rand(x * 17 + y * 37) < .06 ? pal[2] : pal[0])
  }
  const way = (a, b) => { for (let i = 0; i <= 60; i++) { const x = a[0] + (b[0] - a[0]) * i / 60, y = a[1] + (b[1] - a[1]) * i / 60; R(x - 2, y - 2, 4, 4, '#dcc084') } }
  for (const [a, b] of [[9, 3], [9, 6], [3, 0], [6, 7], [0, 1], [7, 1], [1, 8], [5, 1], [4, 1]]) way(c[a], c[b])
  c.slice(0, 8).forEach(([x, y], i) => {
    const spots = []
    for (let k = 0; k < 60 && spots.length < [14, 8, 4, 6, 6, 11, 2, 5][i]; k++) { const p = [x + (rand(k + i * 61) - .5) * 48, y + (rand(k + i * 61 + 300) - .5) * 38]; if (spots.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > 9)) spots.push(p) }
    spots.sort((p, q) => p[1] - q[1]).forEach(p => obj(i === 6 ? 1 : i, ...p))
    if (i === 4) { tri(x, y + 10, 24, '#3d2a28', 20); tri(x, y - 8, 6, '#ff7a1a', 5); ball(x + 4, y - 18, 3, '#8a8488'); ball(x + 9, y - 22, 2, '#a8a2a6') }
    if (i === 7) { R(x - 7, y - 14, 14, 24, '#2c2244'); tri(x, y - 13, 11, '#4a3a6e', 10); R(x - 2, y - 6, 4, 6, '#ffb84d') }
    if (i === 6) for (const o of [-13, 2, 16]) { tri(x + o, y + 8, 22, '#3f4858', 6); R(x + o - 6, y - 8, 13, 1, '#3f4858'); R(x + o - 1, y - 3, 3, 4, '#ffe45c') }
    if (i === 1) { tri(x, y + 8, 20, '#6f563c', 18); R(x - 4, y, 9, 8, '#1c140e') }
  })
  g.translate(29, 0)
  for (let x = 62; x < 124; x += 12) { tri(x, 40 + (x % 5), 15, '#6a5a66'); tri(x, 30 + (x % 5), 5, '#fff', 4) }
  R(81, 24, 22, 18, '#3b2a20'); R(82, 25, 20, 16, '#ecdfc0'); tri(83, 26, 9, '#c0442b', 5); tri(101, 26, 9, '#c0442b', 5); R(89, 33, 6, 9, '#4a3828'); R(91, 13, 1, 12, '#3b2a20'); R(92, 13, 8, 5, '#ee4e26')
  g.save(); g.translate(-29, 0); R(204, 160, 26, 4, '#8a5a34'); for (let x = 205; x < 230; x += 6) R(x, 164, 2, 5, '#5a3a22')
  R(206, 169, 22, 6, '#3b2a20'); R(209, 175, 16, 2, '#3b2a20'); R(207, 170, 20, 3, '#d8453a'); R(216, 150, 2, 19, '#3b2a20'); tri(222, 165, 13, '#fff', 6); g.restore()
  g.translate(4, -25)
  R(83, 172, 20, 13, '#3b2a20'); R(84, 173, 18, 11, '#f6f2e8'); tri(93, 173, 9, '#d8453a', 13); R(90, 177, 5, 8, '#8a5a34')
})
const GYM = color => px('g' + color, 56, 40, ({ R, tri, ball }) => {
  ball(28, 37, 3, '#0004'); R(6, 17, 44, 22, '#3b2a20'); R(7, 18, 42, 20, '#e6dccb'); tri(28, 19, 15, '#3b2a20', 27); tri(28, 19, 13, color, 24); R(5, 17, 46, 3, '#3b2a20')
  R(22, 25, 12, 14, '#3b2a20'); R(23, 26, 10, 13, '#57483c'); for (const x of [10, 39]) { R(x, 23, 8, 8, '#3b2a20'); R(x + 1, 24, 6, 6, '#8fd0f5') } ball(28, 13, 3, '#ffd43b')
})
// rua em pixel art, desenhada ponto a ponto num canvas pequeno e ampliada
let streetUrl = ''
function street() {
  if (streetUrl) return streetUrl
  const cv = document.createElement('canvas'); cv.width = 220; cv.height = 165
  const g = cv.getContext('2d'), R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)) }
  const speck = (x, y, w, h, n, c, seed, pw = 1, ph = 1) => { for (let i = 0; i < n; i++) R(x + rand(seed + i) * (w - pw), y + rand(seed + i + 500) * (h - ph), pw, ph, c) }
  const ball = (x, y, r, c) => { for (let k = -r; k <= r; k++) { const w = Math.round(Math.sqrt(r * r - k * k)); R(x - w, y + k, w * 2 + 1, 1, c) } }
  const oak = (x, y) => { ball(x, y + 9, 7, '#0003'); R(x - 2, y + 2, 4, 8, '#5a3a22'); ball(x, y, 9, '#173d2c'); ball(x - 1, y - 1, 8, '#2c6b3f'); ball(x - 3, y - 3, 5, '#44904a'); speck(x - 7, y - 8, 11, 9, 9, '#7cc05a', x + y) }
  R(0, 0, 220, 165, '#5ca04c'); speck(0, 0, 220, 165, 700, '#6fb357', 1, 1, 2); speck(0, 0, 220, 165, 450, '#4b8a41', 2)
  for (let x = 4; x < 230; x += 13) { oak(x, 9); oak(x + 6, 17) }
  g.translate(20, 0)
  const road = (x, y, w, h) => { R(x - 1, y - 1, w + 2, h + 2, '#a8864f'); R(x, y, w, h, '#dcc084'); speck(x, y, w, h, w * h / 14, '#c9a96c', x + y, 2, 1); speck(x, y, w, h, w * h / 30, '#efd9a4', x + y + 9) }
  road(4, 77, 172, 9); road(4, 145, 172, 10); road(81, 66, 18, 99)
  const house = (cx, base, w, h, roof, dark, light, wall) => {
    const l = cx - w / 2, eave = base - h, top = eave - Math.round(w * .34)
    R(l + 3, base - 2, w + 3, 5, '#0004')
    R(l, eave, w, h, '#3b2a20'); R(l + 1, eave, w - 2, h - 1, wall); R(l + w - 6, eave, 5, h - 1, '#0002'); R(l + 1, eave, w - 2, 3, '#0003'); R(l + 1, base - 4, w - 2, 3, '#8a8078')
    for (let y = top; y < eave + 2; y++) { const t = (y - top) / (eave - top), half = w * .34 + t * (w * .22); R(cx - half - 1, y, half * 2 + 2, 1, '#3b2a20'); R(cx - half, y, half * 2, 1, (y - top) % 4 === 3 ? dark : roof)
      for (let x = cx - half + ((y - top) % 8 < 4 ? 2 : 5); x < cx + half - 1; x += 6) R(x, y, 1, 1, dark) }
    R(cx - w * .34, top, w * .68, 2, light); R(cx - w * .56, eave + 2, w * 1.12, 1, '#3b2a20')
    const dy = base - 14; R(cx - 6, dy, 12, 14, '#3b2a20'); R(cx - 5, dy + 1, 10, 13, '#8a5a34'); R(cx - 5, dy + 1, 4, 13, '#a9744a'); R(cx + 2, dy + 7, 1, 2, '#ffd86b'); R(cx - 8, base, 16, 2, '#b9b0a4')
    for (const x of [l + 4, l + w - 15]) { R(x, eave + 7, 11, 10, '#3b2a20'); R(x + 1, eave + 8, 9, 8, '#4f8fc0'); R(x + 1, eave + 8, 9, 3, '#9fd4ee'); R(x + 2, eave + 9, 2, 5, '#e6f8ff'); R(x + 5, eave + 8, 1, 8, '#3b2a20'); R(x - 1, eave + 17, 13, 2, '#e8ddc8') }
  }
  const sign = (cx, y, c) => { R(cx - 8, y - 7, 16, 14, '#3b2a20'); R(cx - 7, y - 6, 14, 12, '#f6f1e4'); R(cx - 7, y + 4, 14, 2, c) }
  house(31, 72, 40, 22, '#d9962b', '#a86c17', '#f6c45a', '#f3e2b8'); sign(31, 41, '#d9962b'); ball(31, 40, 3, '#3b2a20'); ball(31, 40, 2, '#fff'); R(30, 39, 2, 2, '#6cbf4a')
  house(90, 66, 48, 23, '#66758c', '#46536a', '#97a6bd', '#d8dde6'); sign(90, 33, '#66758c'); R(85, 29, 10, 7, '#1d4a44'); R(86, 30, 8, 5, '#6ee7a8')
  house(149, 72, 40, 22, '#3577c4', '#245590', '#6da9e8', '#dbe9f7'); sign(149, 41, '#3577c4'); R(145, 38, 8, 6, '#3577c4'); R(147, 36, 4, 2, '#3b2a20')
  house(42, 139, 62, 27, '#d8453a', '#a52d27', '#f47a68', '#f7f2ea'); sign(42, 96, '#d8453a'); R(40, 91, 4, 10, '#d8453a'); R(37, 94, 10, 4, '#d8453a')
  house(138, 139, 62, 27, '#8a5a36', '#633d22', '#b9835a', '#e4c795'); sign(138, 96, '#8a5a36'); R(134, 91, 8, 10, '#fff8dc'); R(136, 93, 4, 1, '#8a5a36'); R(136, 96, 4, 1, '#8a5a36')
  for (let i = 0; i < 26; i++) { const x = 6 + rand(i + 40) * 66 + (i % 2) * 96, y = 157 + rand(i + 70) * 6; R(x, y, 3, 3, ['#fff', '#ffd43b', '#ff7d92'][i % 3]); R(x + 1, y + 1, 1, 1, '#c0551f') }
  oak(3, 112); oak(177, 112); oak(5, 134); oak(175, 134)
  return (streetUrl = cv.toDataURL())
}
// [ação, número, nome, área tocável: x, y, largura, altura]
const DOORS = [['view', 6, 'Breeding', 18, 46, 88, 100], ['view', 2, 'Pokédex', 128, 30, 104, 104], ['shop', 1, 'Loja', 254, 46, 88, 100], ['view', 5, 'Pokécenter', 16, 160, 136, 120], ['view', 3, 'Missões', 208, 160, 136, 120]]
const lab = () => `<svg class="ar-map" viewBox="0 0 440 330" role="group" aria-label="Rua do laboratório"><image href="${street()}" width="440" height="330" style="image-rendering:pixelated"/><g transform="translate(40)">
  ${DOORS.map(([a, n, name, x, y, w, h]) => `<g data-a="${a}" data-n="${n}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/><text x="${x + w / 2}" y="${y + h + 9}">${name}</text></g>`).join('')}</g></svg>`
const scene = i => { const [a, b, draw] = SCENES[i]; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 160" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sk${i}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><path d="M0 0H360V160H0z" fill="url(#sk${i})"/>${draw()}</svg>` }
const MEGA = { 3: 10033, 6: 10034, 9: 10036, 65: 10037, 94: 10038, 130: 10041, 150: 10043, 254: 10065, 257: 10050, 260: 10064, 448: 10059 }
// destinos do porto: [nome, descrição, aspeto do habitat, Pokémon que só ali aparecem]
const ISLES = [
  ['Hisui', 'O Sinnoh de outros tempos', 5, [10229, 10230, 10231, 10232, 10233, 10234, 10235, 10236, 10237, 10238, 10239, 10240, 10241, 10242, 10243, 10244, 899, 900, 901, 902, 903, 904]],
  ['Kitakami', 'Terra de festivais e máscaras', 0, [1011, 1012, 1013, 10272]],
  ['Área Zero', 'Pokémon paradoxo, do passado e do futuro', 1, [984, 985, 986, 987, 988, 989, 990, 991, 992, 993, 994, 995, 1005, 1006, 1009, 1010, 1020, 1021, 1022, 1023]],
  ['Ilhas de Alola', 'Formas moldadas pelo sol das ilhas', 3, [10091, 10092, 10093, 10100, 10101, 10102, 10103, 10104, 10105, 10106, 10107, 10108, 10109, 10110, 10111, 10112, 10113, 10114, 10115]],
  ['Costa de Galar', 'Formas adaptadas à indústria', 6, [10161, 10162, 10163, 10164, 10165, 10166, 10167, 10168, 10169, 10170, 10171, 10172, 10173, 10174, 10175, 10176, 10179, 10180]]
]
const ONLY_THERE = new Set(ISLES.flatMap(x => x[3]))
const STARTERS = [[1, 4, 7], [152, 155, 158], [252, 255, 258], [387, 390, 393], [495, 498, 501], [650, 653, 656], [722, 725, 728], [810, 813, 816], [906, 909, 912]]
const INTRO = [
  'Olá! Sou o Professor Castanheira. Passei a vida a viajar atrás de Pokémon, e ainda não vi tudo.',
  'Kanto e Johto são vizinhas cheias de tradição. Hoenn vive entre a terra e o mar. Sinnoh guarda os mitos da criação.',
  'Unova é feita de grandes cidades, Kalos de beleza e Alola de ilhas ao sol. Galar ergue estádios e Paldea esconde um abismo.',
  'E há terras de que poucos falam: a antiga Hisui, Kitakami, a Área Zero… só de barco lá chegas.',
  'O teu sonho é ser Mestre Pokémon? Então escolhe o teu primeiro companheiro, da região que quiseres.'
]
const STORY = [
  'Dizem que três aves guardam o gelo, o trovão e o fogo de Kanto. Mais fundo, num laboratório em ruínas, ficaram notas sobre Mew… e sobre a criatura que tentaram criar a partir dele.',
  'Uma torre ardeu em Johto e três Pokémon renasceram das cinzas. Desde então correm a região sem parar, enquanto Lugia e Ho-Oh vigiam do mar e do céu.',
  'Quando a terra e o mar se enfrentaram, Hoenn quase desapareceu. Só um dragão vindo da camada de ozono acalmou os dois titãs.',
  'Antes do tempo havia um ovo no vazio. Dele, contam em Sinnoh, saíram o tempo, o espaço e os guardiões da mente.',
  'Um dragão partiu-se em dois quando dois irmãos discordaram: um procurava a verdade, o outro os ideais.',
  'Há 3000 anos, um rei de Kalos construiu uma arma. A vida e a destruição ainda dormem na floresta e nas montanhas.',
  'Em Alola, o sol e a lua têm rosto. Chegam por fendas no céu, e os guardiões das ilhas estão atentos.',
  'Há muito tempo, a Escuridão cobriu Galar. Um herói com espada e outro com escudo travaram-na, mas a história ficou incompleta.',
  'No fundo de Paldea, o Grande Abismo brilha com cristais. Quem lá desceu voltou a falar de tesouros, ruínas e criaturas fora do tempo.'
]
// contorno escuro à volta de tudo o que foi desenhado, como nos sprites dos jogos
function outline(g, W, H) {
  const d = g.getImageData(0, 0, W, H).data, on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d[(y * W + x) * 4 + 3] > 200
  g.fillStyle = '#3a2c2a'
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) g.fillRect(x, y, 1, 1)
}
const professor = () => px('prof2', 48, 76, ({ g, R, ball }) => {
  const skin = '#eab98c', shade = '#c98f66', hair = '#d5d9df', hair2 = '#a4abb8', coat = '#eef3f4', coat2 = '#a9c6cf', coat3 = '#6f93a3', pants = '#a8895c', pants2 = '#7f6442', shoe = '#6b4a32'
  R(16, 50, 7, 20, pants); R(25, 50, 7, 20, pants); R(21, 52, 2, 18, pants2); R(30, 52, 2, 18, pants2); R(14, 70, 9, 4, shoe); R(26, 70, 10, 4, shoe); R(15, 70, 4, 1, '#b08a66'); R(28, 70, 4, 1, '#b08a66')
  R(13, 28, 23, 28, coat); R(11, 44, 6, 16, coat); R(32, 44, 6, 17, coat2); R(30, 30, 6, 26, coat2); R(34, 46, 3, 12, coat3); R(19, 29, 11, 22, '#3f8f86'); R(19, 29, 3, 22, '#2f6f69'); R(23, 31, 3, 12, '#ee4e26'); R(19, 50, 11, 3, '#5a4030')
  R(17, 28, 3, 18, coat2); R(29, 28, 2, 18, coat3); R(14, 46, 5, 5, coat2); R(14, 46, 5, 1, coat3)
  R(35, 30, 6, 20, coat2); R(38, 34, 3, 14, coat3); R(35, 50, 5, 4, skin); R(8, 30, 7, 10, coat); R(5, 36, 7, 7, coat); R(5, 41, 7, 2, coat3); R(4, 31, 6, 6, skin); R(4, 35, 6, 2, shade)
  ball(7, 26, 5, '#f4f4f4'); R(2, 21, 11, 5, '#e5332f'); R(4, 20, 7, 1, '#e5332f'); R(2, 25, 11, 2, '#3a2c2a'); R(6, 24, 3, 3, '#fff'); R(3, 22, 2, 2, '#ff9a8a')
  R(21, 25, 7, 5, shade); R(16, 8, 17, 17, skin); R(31, 12, 2, 12, shade); R(14, 14, 2, 6, skin); R(33, 14, 2, 6, shade)
  R(15, 4, 19, 6, hair); R(18, 2, 13, 3, hair); R(13, 7, 5, 8, hair); R(31, 7, 5, 9, hair2); R(20, 8, 9, 2, hair2); R(16, 5, 6, 2, '#fff')
  for (const x of [17, 25]) { R(x, 14, 7, 5, '#3a2c2a'); R(x + 1, 15, 5, 3, '#cdeaf8'); R(x + 3, 15, 2, 3, '#3a2c2a') } R(24, 15, 1, 1, '#3a2c2a'); R(18, 12, 5, 1, hair2); R(26, 12, 5, 1, hair2)
  R(23, 18, 3, 3, shade); R(18, 21, 13, 5, hair); R(20, 26, 9, 3, hair); R(22, 29, 5, 2, hair2); R(22, 22, 5, 1, '#8a4a38')
  outline(g, 48, 76)
})
// o nosso treinador: 0 = rapaz, 1 = rapariga
const trainer = n => px('me' + n, 24, 32, ({ g, R }) => {
  const skin = '#eab98c', hair = n ? '#8a4a2a' : '#3f2c28'
  R(8, 22, 4, 7, '#3f5f9a'); R(13, 22, 4, 7, '#33507f'); R(7, 29, 5, 2, '#5a4030'); R(13, 29, 5, 2, '#5a4030')
  R(7, 14, 11, 9, '#2f3142'); R(7, 14, 3, 9, '#454862'); R(11, 14, 3, 8, '#fff'); R(5, 15, 2, 7, '#ee4e26'); R(18, 15, 2, 7, '#c63c1c'); R(5, 22, 2, 2, skin); R(18, 22, 2, 2, skin); R(17, 15, 2, 7, '#e8a13a')
  R(7, 5, 11, 9, skin); R(16, 7, 2, 6, '#c98f66'); R(9, 9, 2, 2, '#3a2c2a'); R(14, 9, 2, 2, '#3a2c2a'); R(11, 12, 3, 1, '#a8604a')
  R(6, 5, 2, 6, hair); R(17, 5, 2, 6, hair); if (n) { R(5, 8, 2, 11, hair); R(18, 7, 3, 12, hair) }
  R(7, 1, 11, 5, '#ee4e26'); R(6, 3, 13, 3, '#ee4e26'); R(10, 2, 5, 3, '#fff'); R(5, 6, 15, 1, '#a52d14')
  outline(g, 24, 32)
})
const has = (list, t) => (list || '').split(' ').includes(t)
const rnd = n => Math.floor(Math.random() * n)

export function createArcade(ctx) {
  const { renderShell, esc, save, go } = ctx
  const A = () => ctx.getData().arcade
  let dex = {}, battle = null, pick = null, note = '', shop = false, here = [250, 310], from = here
  try { dex = JSON.parse(localStorage.getItem('rr-arc-dex')) || {} } catch {}
  let hero = 0, intro = 0, island = null, dry = 0, at = [5, 4], parents = [], bio = null, menu = 'start', tab = 'play', walking = false, view2 = 'map', region = 0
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
    const roaming = LEGENDS.flatMap((l, g) => [...(champ(g) && share(g) >= 0.7 ? l[0] : []), ...(a.q2?.['r' + g] ? l[1] : [])]).filter(i => i % 8 === b && !have.has(i))
    if (roaming.length && Math.random() < 0.04) return { id: roaming[rnd(roaming.length)], legend: true }
    pools[b] ||= (await Promise.all(BIOMES[b][2].split(' ').map(t => json('type/' + t)))).flatMap(j => j.pokemon.filter(p => p.slot === 1).map(p => idOf(p.pokemon.url))).filter(i => i <= 1025 && !ONLY_THERE.has(i))
    // quanto mais fácil de apanhar, mais aparece; evoluções são mais raras; lendários e míticos nunca
    for (let k = 0; k < 40; k++) {
      const id = pools[b][rnd(pools[b].length)], sp = await species(id)
      if (!sp.rare && Math.random() < Math.max(0.03, sp.rate / 255) * (sp.evolved ? 0.25 : 1)) return { id }
    }
    return { id: pools[b].find(i => spc[i] && !spc[i].rare) }
  }
  const noZoom = document.createElement('style')
  noZoom.textContent = 'html{touch-action:manipulation}.ar-pad,.ar-walkmap{user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}'
  document.head.appendChild(noZoom)
  function step(d, to) {
    if (battle || note || view2 !== 'place' || !document.querySelector('.ar-walkmap')) return
    const [dx, dy] = [[0, -1], [-1, 0], [1, 0], [0, 1]][d], x = at[0] + dx, y = at[1] + dy
    if (x < 0 || y < 0 || x > 11 || y > 8 || tile(bio, x, y) === 2) return
    at = [x, y]
    const me = document.getElementById('arMe'); me.setAttribute('x', x * 32 - 8); me.setAttribute('y', y * 32 - 18)
    const egg = A().egg; if (egg && egg.left > 0) { egg.left--; if (!egg.left) { note = 'O ovo está pronto! Vai ao Breeding, no Laboratório.'; save(); return render() } }
    const q = spotFor(bio); if (q && q.at[0] === x && q.at[1] === y) { dry = 0; return reach(q) }
    if (tile(bio, x, y) === 1 && (++dry >= 6 || Math.random() < 0.25)) { dry = 0; if (egg) save(); explore(bio) }
  }
  document.addEventListener('keydown', e => { const d = ['ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown'].indexOf(e.key); if (d >= 0 && ctx.view.page === 'arcade' && document.querySelector('.ar-walkmap')) { e.preventDefault(); step(d) } })
  async function lay() {
    const a = A(), [m, o] = parents.map(i => a.team[i])
    try {
      await need([m.id, o.id]); const sp = await species(m.id)
      if (sp.rare || (await species(o.id)).rare) note = 'Os lendários e míticos não põem ovos.'
      else if (!dex[m.id].t.some(t => dex[o.id].t.includes(t))) note = 'Estes dois não combinam: têm de partilhar um tipo.'
      else { const base = sp.chain ? idOf((await (await fetch(sp.chain)).json()).chain.species.url) : m.id; a.egg = { id: base, left: 80 }; parents = []; note = ''; save() }
    } catch { note = 'Não consegui obter os dados da PokéAPI.' }
    render()
  }
  function breed(a) {
    if (a.egg) return `<p>Ovo: ${a.egg.left ? `faltam <strong>${a.egg.left}</strong> passos nos habitats.` : 'pronto a abrir!'}</p>${a.egg.left ? '' : btn('hatch', 0, 'Abrir o ovo', 'primary-button')}`
    return `<p class="hint">Escolhe dois Pokémon da equipa que partilhem um tipo. O ovo é da família do primeiro.</p>${a.team.map((m, i) => row(m, btn('parent', i, parents.includes(i) ? String(parents.indexOf(i) + 1) : '+', parents.includes(i) ? 'chip on' : 'chip'))).join('')}${btn('lay', 0, 'Criar ovo', 'primary-button', parents.length !== 2)}`
  }
  async function explore(b) {
    note = 'A procurar Pokémon…'; render()
    try {
      const e = island != null ? { id: ISLES[island][3][rnd(ISLES[island][3].length)] } : await encounter(b), top = (BOSSES[Math.min(A().wins, BOSSES.length - 1)][2]) - 5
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
    const lead = { img: trainer(a.hero || 0), x: here[0], y: here[1], fx: from[0] - here[0], fy: from[1] - here[1] }
    from = here
    return worldMap(lead)
  }
  const local = (k, sprites) => `<div class="ar-place">${scene(k)}${sprites.map((id, n) => `<img class="ar-bob" style="left:${8 + n * 34}%;animation-delay:-${n * .3}s" src="${IMG}${id}.png" alt="">`).join('')}</div>`
  const WILDLIFE = [[10, 43, 25], [74, 41, 95], [72, 120, 129], [16, 52, 133], [58, 4, 77], [86, 220, 215], [100, 81, 25], [92, 63, 198]]
  let passed = null
  function road(a) {
    const cur = Math.min(a.wins, BOSSES.length - 1), lo = Math.max(0, cur - 2), hi = Math.min(BOSSES.length - 1, Math.max(cur + 3, lo + 5))
    const n = hi - lo + 1, H = n * 96 + 20, at_ = i => [i % 2 ? 238 : 122, H - 100 - (i - lo) * 96]
    const moved = passed != null && a.wins > passed; passed = a.wins
    const nodes = Array.from({ length: n }, (_, k) => lo + k).map(i => {
      const [x, y] = at_(i), done = i < a.wins, next = i === a.wins, b = BOSSES[i], side = i % 2 ? -1 : 1
      return `<g ${i <= a.wins ? `data-a="boss" data-n="${i}"` : 'class="lock"'}>${next ? `<ellipse class="ar-next" cx="${x}" cy="${y + 58}" rx="54" ry="14" fill="none" stroke="#ffd43b"/>` : ''}
        <image href="${GYM(done ? '#7d8a96' : next ? '#e5502f' : '#4a5568')}" x="${x - 56}" y="${y - 14}" width="112" height="80" style="image-rendering:pixelated"/>
        <image href="https://play.pokemonshowdown.com/sprites/trainers/${FACES[i] || b[0].split('· ').pop().toLowerCase().replace(/[^a-z]/g, '')}.png" x="${x + side * 56 - 30}" y="${y + 2}" width="60" height="60" style="image-rendering:pixelated" onerror="this.remove()"/>
        <text x="${x}" y="${y + 80}">${done ? '★ ' : next ? '▶ ' : '🔒 '}${esc(b[0])} · nv. ${b[2]}</text></g>`
    }).join('')
    const [mx, my] = at_(cur)
    const trail = px('road' + n, 180, Math.round(H / 2), ({ R, speck, obj }) => {
      const h = Math.round(H / 2); R(0, 0, 180, h, '#8a7a5c'); speck(0, 0, 180, h, h * 6, '#9d8d6c', 4, 2, 1); speck(0, 0, 180, h, h * 2, '#6f6046', 5)
      for (let y = 0; y < h; y++) { const x = 90 + 29 * Math.sin((h - y - 20) / 48 * Math.PI - Math.PI / 2); R(x - 13, y, 26, 1, '#a8864f'); R(x - 11, y, 22, 1, '#dcc084') }
      for (let y = 8; y < h; y += 14) { obj(1, 9 + rand(y) * 8, y); obj(0, 170 - rand(y + 3) * 8, y + 6) }
    })
    return `<svg class="ar-map" viewBox="0 0 360 ${H}" role="group" aria-label="Victory Road"><image href="${trail}" width="360" height="${H}" style="image-rendering:pixelated"/>
      <g class="${moved ? 'ar-scroll' : ''}">${nodes}<image class="ar-bob" pointer-events="none" href="${trainer(a.hero || 0)}" style="image-rendering:pixelated" x="${mx - 36}" y="${my + 40}" width="72" height="72"/></g></svg>`
  }
  function place(a) {
    if (view2 === 'place') return walkMap(bio, at, trainer(a.hero || 0), spotFor(bio))
    if (view2 === 'lab') return lab()
    if (view2 === 'center') return `<div class="ar-panel"><p class="hint">A equipa está recuperada. Caixa (${a.box.length}):</p>${a.box.map((m, i) => row(m, btn('take', i, 'Levar', 'chip', a.team.length > 5))).join('') || '<p>A Caixa está vazia.</p>'}</div>`
    if (view2 === 'breed') return `<div class="ar-panel">${breed(a)}</div>`
    return road(a)
  }
  function pokedex() {
    const have = known(), [, lo, hi] = GENS[region]
    return `<p><strong>${[...have].filter(i => i <= 1025).length}/1025 no total · ${[...have].filter(i => i > 10000).length} formas alternativas</strong></p><div class="chips">${GENS.map(([n, x, y], i) => btn('region', i, `${n} ${[...have].filter(v => v >= x && v <= y).length}/${y - x + 1}`, region === i ? 'chip on' : 'chip')).join('')}</div>
      <div class="ar-dex">${Array.from({ length: hi - lo + 1 }, (_, k) => lo + k).map(i => `<span><img loading="lazy" src="${IMG}${i}.png" alt="" ${have.has(i) ? '' : 'style="filter:brightness(0);opacity:.35"'}><small>#${i}</small></span>`).join('')}</div>`
  }
  let quiz = null
  const champ = g => A().wins >= 13 * (g + 1)
  const inRegion = g => [...known()].filter(i => i >= GENS[g][1] && i <= GENS[g][2]).length
  const share = g => inRegion(g) / (GENS[g][2] - GENS[g][1] + 1)
  // a lenda em curso numa região: primeiro as fortes, depois as míticas
  function legend(g) {
    const have = known(), [, , strong, myth] = LEGENDS[g]
    const s1 = strong.find(i => !have.has(i)), target = s1 ?? myth.find(i => !have.has(i))
    if (!target) return null
    const need_ = s1 ? 0.5 : 0.7, open = champ(g) && share(g) >= need_
    const saved = A().q2?.['s' + g], n = saved?.target === target ? saved.n : 0
    return { g, target, n, open, need_, myth: !s1, biomes: [target % 8, (target + 3) % 8] }
  }
  const spotFor = b => { if (!A() || island != null) return null; for (let g = 0; g < 9; g++) { const l = legend(g); if (l && l.open && l.n > 0 && l.biomes[Math.min(l.n, 2) - 1] === b) return { ...l, at: SPOTS_Q[l.target % 4] } } return null }
  async function reach(q) {
    const a = A()
    if (q.n === 1) { (a.q2 ||= {})['s' + q.g] = { target: q.target, n: 2 }; save(); note = `Encontraste uma pista! Segue para: ${BIOMES[q.biomes[1]][0]}.`; return render() }
    note = 'Sentes uma presença poderosa…'; render()
    await start([{ id: q.target, lv: scale(q.myth ? 80 : 70) }], a.team, null)
    if (battle) battle.legend = true
    render()
  }
  async function startQuiz(g, kind) {
    const [, lo, hi] = GENS[g], pickId = () => lo + rnd(hi - lo + 1)
    const rounds = Array.from({ length: 5 }, () => { const set = new Set(); while (set.size < 4) set.add(pickId()); const opts = [...set]; return { opts, ans: opts[rnd(4)] } })
    note = 'A preparar o minijogo…'; render()
    try { await need(rounds.flatMap(r => r.opts).map(id => ({ id })).map(m => m.id)); quiz = { g, kind, rounds, i: 0, ok: 0 }; view2 = 'quiz'; note = '' } catch { note = 'Não consegui preparar o minijogo. Verifica a ligação.' }
    render()
  }
  function answer(id) {
    if (!quiz || quiz.i >= 5) return
    if (id === quiz.rounds[quiz.i].ans) quiz.ok++
    if (++quiz.i === 5 && quiz.ok >= 4) {
      const a = A(), q = (a.q2 ||= {})
      if (quiz.kind === 'roam') q['r' + quiz.g] = 1
      else { const l = legend(quiz.g); if (l) q['s' + quiz.g] = { target: l.target, n: 1 } }
      save()
    }
    render()
  }
  function quizHtml() {
    if (!quiz) return ''
    if (quiz.i >= 5) return `<div class="ar-panel"><h3>${quiz.ok >= 4 ? 'Conseguiste!' : 'Quase!'}</h3><p>Acertaste ${quiz.ok} de 5 (precisas de 4).</p>${btn('view', 3, 'Voltar às missões', 'primary-button')}</div>`
    const r = quiz.rounds[quiz.i]
    return `<div class="ar-panel ar-quiz"><p>Quem é este Pokémon? (${quiz.i + 1}/5)</p><img src="${IMG}${r.ans}.png" alt="Silhueta"><div class="ar-grid two">${r.opts.map(id => btn('answer', id, esc(dex[id]?.n || '#' + id))).join('')}</div></div>`
  }
  function quests(a) {
    const g = region, [name, lo, hi] = GENS[g], have = known(), total = hi - lo + 1
    const gyms = Math.max(0, Math.min(8, a.wins - 13 * g)), [common, roam] = LEGENDS[g]
    const card = (title, text, extra = '') => `<div class="ar-row"><span><strong>${title}</strong><small>${text}</small></span>${extra}</div>`
    const prize = (key, ok, item) => (a.q2?.[key] ? '✓' : btn('claim', item, 'Receber', 'chip', !ok))
    const goal = Math.ceil(total * 0.3), found = WANTED[g].filter(i => have.has(i)).length
    let html = `<div class="chips">${GENS.map((x, i) => btn('region', i, x[0], i === g ? 'chip on' : 'chip')).join('')}</div>${btn('view', 8, '📖 Ouvir a lenda de ' + name, 'primary-button')}`
    html += card('Explorador de ' + name, `Regista ${goal} Pokémon da região (${Math.min(inRegion(g), goal)}/${goal}). Prémio: 5× Great Ball`, prize('e' + g, inRegion(g) >= goal, 1))
    html += card('Os 8 líderes', `Vence os líderes (${gyms}/8). Prémio: ${g ? '3× Rare Candy' : 'Mega Stone'}`, prize('l' + g, gyms >= 8, g ? 2 : 9))
    html += card('Procura-se', `Apanha ${WANTED[g].map(i => dex[i]?.n || '#' + i).join(', ')} (${found}/3). Prémio: 3× Rare Candy`, prize('p' + g, found === 3, 102))
    if (roam.length) html += card('Errantes', a.q2?.['r' + g] ? 'Já vagueiam pelos habitats.' : `Vence 4 líderes e acerta 4 em 5 no “Quem é este Pokémon?”.`, a.q2?.['r' + g] ? '✓' : btn('quiz', g * 2, 'Jogar', 'chip', gyms < 4))
    if (common.length) html += card('Lendas livres', `Aparecem nos habitats depois do campeão ${champ(g) ? '✓' : '✗'} e com 70% da Pokédex (${Math.floor(share(g) * 100)}%). Apanhadas: ${common.filter(i => have.has(i)).length}/${common.length}`)
    const l = legend(g)
    if (!l) html += card('Grandes lendas', 'Todas apanhadas!', '✓')
    else html += card(`${l.myth ? 'Mito' : 'Lenda'}: ${dex[l.target]?.n || '???'}`, !l.open ? `Precisas de vencer o campeão ${champ(g) ? '✓' : '✗'} e de ${l.need_ * 100}% da Pokédex (${Math.floor(share(g) * 100)}%).`
      : l.n === 0 ? 'Passo 1 de 3: vence o “Quem é este Pokémon?”.' : `Passo ${l.n + 1} de 3: viaja até ${BIOMES[l.biomes[l.n - 1]][0]} e encontra o ✦.`, l.open && l.n === 0 ? btn('quiz', g * 2 + 1, 'Jogar', 'chip') : '')
    const missing = [...WANTED[g], ...(l ? [l.target] : [])].filter(i => !dex[i])
    if (missing.length) need(missing).then(render).catch(() => {})
    return html
  }
  let info = null, bag = false
  const TYPE_COLOR = { normal: '#d8d8c0', fire: '#f89858', water: '#80b0f8', electric: '#f8d850', grass: '#98d870', ice: '#b0e0e0', fighting: '#e07868', poison: '#c888c8', ground: '#e8c878', flying: '#c0b0f8', psychic: '#f890b0', bug: '#c0d048', rock: '#c8b468', ghost: '#a890c8', dragon: '#a078f8', steel: '#c8c8d8', dark: '#a89080', fairy: '#f0b0c0' }
  const abilities = {}
  const medals = w => Math.min(72, Math.floor(w / 13) * 8 + Math.min(w % 13, 8))
  const bar_ = (title, left) => `<div class="ar-top">${left}<h2>${title}</h2></div>`
  const nav = (act, n, label) => `<button class="ar-nav" data-a="${act}" data-n="${n}">${label}</button>`
  const stage = html => `<div class="ar-stage">${html}</div>`
  const heroes = cur => `<p class="eyebrow">O teu treinador</p><div class="chips">${['Rapaz', 'Rapariga'].map((n, i) => `<button class="chip ar-hero ${cur === i ? 'on' : ''}" data-a="hero" data-n="${i}"><img src="${trainer(i)}" alt="">${n}</button>`).join('')}</div>`
  function saves(a) {
    const all = [...(a ? [a] : []), ...(ctx.getData().arcadeSaves || [])]
    return all.map((x, i) => { const n = a ? i - 1 : i
      return `<div class="ar-save ${x === a ? 'on' : ''}"><div><strong>Jogo ${x.slot || 1}</strong><small>${medals(x.wins)}/72 medalhas · ${x.money || 0} moedas · ${x.team.length + x.box.length} Pokémon</small>
        <span>${x.team.map(m => `<img src="${IMG}${m.id}.png" alt="">`).join('')}</span></div>${x === a ? btn('enter', 0, 'Continuar', 'primary-button') : btn('load', n, 'Jogar', 'primary-button') + btn('wipe', n, 'Apagar', 'chip')}</div>` }).join('')
  }
  function squares(a) {
    if (!a || menu || pick != null) return ''
    const list = battle ? battle.mine : a.team.map(m => (dex[m.id] ? fighter(m) : { ref: m, id: m.id, lv: m.lv, cur: '?', max: '?' }))
    return `<div class="ar-team">${list.map((f, i) => `<div class="ar-sq ${battle && i === battle.i ? 'on' : ''}"><img src="${IMG}${f.id}.png" alt=""><strong>${esc(dex[f.id]?.n || '#' + f.id)}</strong><small>Nv. ${f.ref.lv} · HP ${f.cur}/${f.max}</small>
      <div>${battle ? btn('sw', i, 'Trocar', 'chip', Boolean(battle.end) || i === battle.i || !f.cur) : btn('up', i, '▲', 'chip', !i) + btn('info', i, 'Info', 'chip')}</div></div>`).join('')}</div>`
  }
  function details(a) {
    const m = a.team[info], p = dex[m.id]
    if (!p) return `<div class="ar-panel">A carregar…</div>`
    if (!abilities[m.id]) { abilities[m.id] = '…'; json('pokemon/' + m.id).then(j => { abilities[m.id] = j.abilities.map(x => cap(x.ability.name)).join(', '); render() }).catch(() => { abilities[m.id] = 'sem ligação' }) }
    const f = fighter(m)
    return `<div class="ar-panel"><h3>${esc(p.n)} · Nv. ${m.lv}</h3><img width="120" src="${IMG}${m.id}.png" alt="">
      <p>Tipos: <strong>${p.t.join(', ')}</strong><br>Habilidades: <strong>${esc(abilities[m.id])}</strong><br>HP ${f.max} · Ataque ${f.atk} · Defesa ${f.def} · Velocidade ${p.v}<br>Experiência: ${m.xp || 0}/${m.lv * 12}</p>
      <p>Golpes: ${moves(f).map(x => x[0]).join(' · ')}</p>${btn('store', info, 'Guardar na Caixa', 'chip', a.team.length < 2)}</div>`
  }
  const TITLES = { map: 'Mapa', bosses: 'Victory Road', dex: 'Pokédex', quests: 'Missões', lab: 'Laboratório', center: 'Pokécenter', breed: 'Breeding', quiz: 'Minijogo', port: 'Porto', story: 'A lenda' }
  function screen() {
    const a = A()
    if (!a) return bar_(intro < INTRO.length ? 'Bem-vindo' : 'Primeiro Pokémon', nav('hub', 0, '← Pokémon')) + (intro < INTRO.length
      ? stage(`<div class="ar-prof"><img src="${professor()}" alt="Professor Castanheira"><p><b>Prof. Castanheira</b><br>${INTRO[intro]}</p></div>`) + btn('intro', intro + 1, 'Seguinte ▶', 'primary-button') + (intro ? '' : btn('intro', INTRO.length, 'Saltar a introdução'))
      : stage(`<div class="ar-panel"><select id="arDiff" class="pk-input"><option value="0">Fácil</option><option value="1" selected>Normal</option><option value="2">Difícil</option></select>${heroes(hero)}
        <div class="chips">${GENS.map((x, i) => btn('region', i, x[0], i === region ? 'chip on' : 'chip')).join('')}</div>
        <div class="ar-grid">${STARTERS[region].map(i => `<button class="pk-cell" data-a="starter" data-n="${i}"><img src="${IMG}${i}.png" alt=""><small>${dex[i]?.n || '#' + i}</small></button>`).join('')}</div></div>`)) + (ctx.getData().arcadeSaves?.length ? saves(null) : '')
    if (menu) return bar_('Aventura', nav('hub', 0, '← Pokémon')) + `<div class="seg">${btn('tab', 0, 'Os meus jogos', tab === 'play' ? 'on' : '')}${btn('tab', 1, 'Configurações', tab === 'config' ? 'on' : '')}</div>` +
      stage(`<div class="ar-panel">${tab === 'play' ? saves(a) + btn('new', 0, '+ Novo jogo') : `<p class="eyebrow">Dificuldade</p><select id="arDiff" class="pk-input" aria-label="Dificuldade">${['Fácil', 'Normal', 'Difícil'].map((d, i) => `<option value="${i}" ${a.diff === i ? 'selected' : ''}>${d}</option>`).join('')}</select>${heroes(a.hero || 0)}`}</div>`)
    if (battle) {
      const me = battle.mine[battle.i], foe = battle.foes[battle.j], wild = battle.boss == null
      const box = (f, cls) => `<div class="gb-box ${cls}"><div><b>${esc(f.n)}</b><b>Nv${f.lv}</b></div><i><u style="width:${f.cur / f.max * 100}%;background:${f.cur / f.max > 0.5 ? '#38c060' : f.cur / f.max > 0.2 ? '#f0b020' : '#e03830'}"></u></i><small>${f.cur}/${f.max}</small></div>`
      const cmd = (act, n, label, color, off) => `<button class="gb-btn" style="--c:${color}" data-a="${act}" data-n="${n}" ${off ? 'disabled' : ''}>${label}</button>`
      const list = moves(me)
      const menu_ = battle.end ? cmd('leave', 0, 'Continuar ▶', '#f8b060')
        : bag ? `<div class="gb-grid">${wild ? cmd('ball', 0, 'Poké Ball <small>∞</small>', '#f08070') + cmd('great', 0, `Great Ball <small>×${qty(1)}</small>`, '#70a8f0', !qty(1)) : ''}${cmd('potion', 0, `Potion <small>×${qty(0)}</small>`, '#c890e8', !qty(0) || me.cur === me.max || battle.boss >= 117)}${me.canMega ? cmd('mega', 0, '✦ Mega', '#f8d050') : ''}</div><div class="gb-side">${cmd('bag', 0, '◀ Voltar', '#d8d8d0')}</div>`
        : `<div class="gb-grid">${[0, 1, 2, 3].map(i => (list[i] ? cmd('mv', i, `${list[i][0]} <small>${list[i][1]}</small>`, TYPE_COLOR[list[i][1]] || '#d8d8d0') : cmd('none', 0, '—', '#d8d8d0', true))).join('')}</div>
          <div class="gb-side">${cmd('bag', 1, '🎒 Mala', '#f8b060')}${wild ? cmd('auto', 0, 'Auto', '#90d890') : ''}</div>`
      return bar_(wild ? 'Pokémon selvagem' : esc(BOSSES[battle.boss][0]), battle.end ? nav('leave', 0, '← Voltar') : nav('leave', 0, 'Fugir')) +
        stage(`<div class="gb"><div class="gb-scene" ${wild && bio != null ? `style="background-image:url(${backdrop(bio)})"` : ''}>
          ${box(foe, 'foe')}<span class="gb-plat foe"></span><span class="gb-plat me"></span>
          <img class="gb-foe ${foe.hurt ? 'ar-hit' : 'ar-bob'}" src="${IMG}${foe.id}.png" alt=""><img class="gb-me ${me.hurt ? 'ar-hit' : 'ar-bob'}" src="${IMG}back/${me.id}.png" alt="">${box(me, 'me')}</div>
          <div class="gb-msg" role="status">${[...battle.log, battle.end].filter(Boolean).map(esc).join('<br>') || `O que vai fazer ${esc(me.n)}?`}</div>
          <div class="gb-menu">${menu_}</div></div>`)
    }
    if (pick != null) {
      const [name, max, lv] = BOSSES[pick.boss]
      return bar_(esc(name), nav('cancel', 0, '← Voltar')) + stage(`<div class="ar-panel"><p>${face(pick.boss, 72)} Até ${max} Pokémon, no máximo nível ${lv}.</p>
        ${a.team.map((m, i) => row(m, btn('choose', i, pick.sel.includes(i) ? '✓' : '+', pick.sel.includes(i) ? 'chip on' : 'chip', m.lv > lv))).join('')}</div>`) +
        btn('fight', 0, `Lutar (${pick.sel.length}/${max})`, 'primary-button', !pick.sel.length)
    }
    const up = nav('view', 4, '← Laboratório'), toMap = nav('view', 0, '← Mapa')
    const stats = `<p class="ar-stats">${medals(a.wins)}/72 medalhas · ${a.money || 0} moedas</p>`
    let top, body, under = ''
    if (info != null && a.team[info]) { top = bar_('Informação', nav('closeinfo', 0, '← Voltar')); body = details(a) }
    else if (shop) { top = bar_('Loja', nav('shop', 0, '← Laboratório')); body = `<div class="ar-panel">${ITEMS.map(([n, price, what], i) => !price ? '' : `<div class="ar-row"><span><strong>${n}</strong><small>${what} · tens ${qty(i)}</small></span>${btn('buy', i, `${price} 🪙`, 'chip', (a.money || 0) < price)}</div>`).join('')}
      <p class="eyebrow">Usar na equipa</p>${a.team.map((m, t) => row(m, ITEMS.map((it, i) => (i > 1 && qty(i) && usable(i, m) ? btn('use', i * 10 + t, it[0], 'chip') : '')).join(''))).join('')}</div>` }
    else {
      top = bar_(view2 === 'place' ? (island != null ? ISLES[island][0] : BIOMES[bio][0]) : TITLES[view2], view2 === 'map' ? nav('menu', 0, '✕ Sair do jogo') : view2 === 'quiz' || view2 === 'story' ? nav('view', 3, '← Missões') : view2 === 'place' && island != null ? nav('view', 7, '← Porto') : ['dex', 'quests', 'center', 'breed'].includes(view2) ? up : toMap)
      body = view2 === 'port' ? `<div class="ar-panel"><p class="hint">⛵ Para onde navegamos? Estes Pokémon só se encontram lá.</p>${ISLES.map(([n, d, , ids], i) => `<button class="ar-boss" data-a="sail" data-n="${i}">⛵ ${n}<small>${d} · ${ids.filter(x => known().has(x)).length}/${ids.length} apanhados</small></button>`).join('')}</div>`
        : view2 === 'story' ? `<div class="ar-prof"><img src="${professor()}" alt=""><p><b>A lenda de ${GENS[region][0]}</b><br>${STORY[region]}</p></div>` : view2 === 'quiz' ? quizHtml() : view2 === 'map' ? map(a) : view2 === 'dex' ? `<div class="ar-panel">${pokedex()}</div>` : view2 === 'quests' ? `<div class="ar-panel">${quests(a)}</div>` : place(a)
      if (view2 === 'place') under = `<div class="ar-pad">${['▲', '◀', '▶', '▼'].map((c, d) => btn('step', d, c)).join('')}</div>`
    }
    return top + stats + (note ? '' : '') + stage(body) + under
  }
  function act(k, n) {
    const a = A()
    if (k === 'hero') { if (a) { a.hero = n; save() } else hero = n; return render() }
    if (k === 'intro') { intro = n; return render() }
    if (k === 'sail') { island = n; bio = ISLES[n][2]; at = [5, 4]; note = ''; view2 = 'place'; return render() }
    if (k === 'bag') { bag = Boolean(n); return render() }
    if (battle) bag = false
    if (k === 'step') return step(n)
    const d = ctx.getData(), list = (d.arcadeSaves ||= [])
    const nextSlot = () => 1 + Math.max(0, ...[d.arcade, ...list].filter(Boolean).map(x => x.slot || 1))
    if (k === 'info') { info = n; return render() }
    if (k === 'closeinfo' || k === 'view') info = null
    if (k === 'up') [a.team[n - 1], a.team[n]] = [a.team[n], a.team[n - 1]], save()
    if (k === 'new') { list.unshift(a); delete d.arcade; intro = 0; region = 0; save() }
    if (k === 'load') { const next = list.splice(n, 1)[0]; if (a) list.unshift(a); d.arcade = next; here = from = [250, 310]; view2 = 'map'; menu = null; info = null; save() }
    if (k === 'wipe') { if (!confirm(`Apagar o Jogo ${list[n].slot || 1}? Não dá para recuperar.`)) return; list.splice(n, 1); save() }
    if (k === 'lay') return lay()
    if (k === 'parent') { const i = parents.indexOf(n); if (i >= 0) parents.splice(i, 1); else if (parents.length < 2) parents.push(n) }
    if (k === 'hatch' && a.egg && !a.egg.left) { const id = a.egg.id; (a.team.length < 6 ? a.team : a.box).push({ id, lv: 5, xp: 0 }); register(id); delete a.egg; save(); need([id]).then(render).catch(() => {}) }
    if (k === 'zone') {
      if (walking) return
      bio = n; island = null; at = [5, 4]; note = ''; from = here; here = SPOT[n]; walking = true; render()
      return void setTimeout(() => { walking = false; view2 = 'place'; render() }, 900)
    }
    if (k === 'boss') bio = null
    if (k === 'starter') { view2 = 'map'; ctx.getData().arcade = { v: 1, hero, slot: nextSlot(), diff: Number(document.getElementById('arDiff').value), wins: 0, team: [{ id: n, lv: 8, xp: 0 }], box: [] }; save(); need([n]).then(render).catch(() => {}) }
    else if (k === 'mv' || k === 'sw' || k === 'ball' || k === 'great' || k === 'potion' || k === 'mega' || k === 'auto') return turn(k, n)
    else if (k === 'boss') pick = { boss: n, sel: a.team.map((_, i) => i).filter(i => a.team[i].lv <= BOSSES[n][2]).slice(0, BOSSES[n][1]) }
    else if (k === 'choose') { const s = pick.sel, i = s.indexOf(n); if (i >= 0) s.splice(i, 1); else if (s.length < BOSSES[pick.boss][1]) s.push(n) }
    else if (k === 'fight') return start(BOSSES[pick.boss][3].split(' ').map(x => { const [id, lv] = x.split(':').map(Number); return { id, lv: scale(lv) } }), pick.sel.map(i => a.team[i]), pick.boss)
    else if (k === 'cancel') pick = null
    else if (k === 'view') view2 = ['map', 'bosses', 'dex', 'quests', 'lab', 'center', 'breed', 'port', 'story'][n]
    else if (k === 'region') region = n
    else if (k === 'claim') {
      const key = { 1: 'e', 9: 'l', 2: 'l', 102: 'p' }[n] + region; if (a.q2?.[key]) return
      ;(a.q2 ||= {})[key] = 1; give(n === 102 ? 2 : n, n === 1 ? 5 : n === 9 ? 1 : 3); save()
    }
    else if (k === 'quiz') return startQuiz(Math.floor(n / 2), n % 2 ? 'legend' : 'roam')
    else if (k === 'answer') return answer(n)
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
    else if (k === 'store') { a.box.push(...a.team.splice(n, 1)); info = null; save() }
    else if (k === 'take') { a.team.push(...a.box.splice(n, 1)); save() }
    render()
  }
  function render() {
    if (ctx.view.page !== 'arcade') return
    if (!document.querySelector('.ar') && !battle) { menu = 'start'; tab = 'play'; shop = false; pick = null }
    if (A()) A().slot ||= 1
    else if (STARTERS[region].some(i => !dex[i]) && intro >= INTRO.length) need(STARTERS[region]).then(render).catch(() => {})
    renderShell(`${STYLE}<div class="pk ar">${note ? `<p class="hint">${esc(note)}</p>` : ''}${screen()}${squares(A())}</div>`, 'pokemon')
    const root = document.querySelector('.ar')
    root.querySelector('.ar-walkmap')?.addEventListener('click', e => { const c = e.target.dataset; if (c.x == null) return; const dx = c.x - at[0], dy = c.y - at[1]; if (dx || dy) step(Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 1 : 2) : dy < 0 ? 0 : 3) })
    root.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (!t) return; if (t.dataset.a === 'hub') shop = false; if (t.dataset.a === 'hub') return go('pokemon'); act(t.dataset.a, Number(t.dataset.n)) })
    root.querySelector('#arDiff')?.addEventListener('change', e => { if (A()) { A().diff = Number(e.target.value); save() } })
    const msg = root.querySelector('.gb-msg'); if (msg) msg.scrollTop = msg.scrollHeight
    const st = root.querySelector('.ar-stage'), here_ = root.querySelector('.ar-next')
    if (st && here_) st.scrollTop += here_.getBoundingClientRect().top - st.getBoundingClientRect().top - st.clientHeight * 0.6
    const a = A(), missing = a ? [...a.team, ...a.box].map(m => m.id).filter(i => !dex[i]) : []
    if (missing.length && !note) need(missing).then(render).catch(() => {})
  }
  return { render }
}
