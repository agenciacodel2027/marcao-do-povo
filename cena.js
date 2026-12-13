/* Um dia na primeira casa do Brasil Novo, em desenho riscado.
   Amanhece, o menino vai a pé para a escola, o caminhão-pipa chega e enche os latões, vai embora, o cachorro corre atrás, o menino volta e corre atrás do tatu,
   anoitece, acende a lamparina, pai e filho ouvem o rádio de pilha, o grilo canta, a lua vai e o dia volta. Tudo é função do tempo. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg", DIA = 72, MEIO = 26.2, TARDE = 24; // a tarde (volta da escola, tatu) entra no meio do dia, com o resto parado
  function no(tag, at, pai, txt) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt) e.textContent = txt; if (pai) pai.appendChild(e); return e; }
  function lim(x) { return Math.max(0, Math.min(1, x)); }
  function su(x) { x = lim(x); return x * x * (3 - 2 * x); }
  function kf(t, q) { if (t <= q[0][0]) return q[0][1]; for (var i = 1; i < q.length; i++) if (t < q[i][0]) return q[i - 1][1] + (q[i][1] - q[i - 1][1]) * su((t - q[i - 1][0]) / (q[i][0] - q[i - 1][0])); return q[q.length - 1][1]; }
  function ver(e, o) { e.style.opacity = o; e.style.display = o > .005 ? "" : "none"; }
  function criar(d) {
    var s = no("svg", { viewBox: "0 30 1200 566", "class": "casa-risco", role: "img", "aria-label": "Desenho animado da casa no começo do bairro: o dia nasce, o menino vai a pé para a escola, o caminhão-pipa enche os latões de água, passam seriemas, o menino volta e corre atrás do tatu com o cachorro, anoitece, a lamparina acende e pai e filho ouvem o rádio de pilha do lado de fora" });
    var defs = no("defs", {}, s), fx = no("filter", { id: "tremor", x: "-2%", y: "-2%", width: "104%", height: "104%" }, defs), tb = no("feTurbulence", { type: "fractalNoise", baseFrequency: ".018", numOctaves: 2, seed: 1 }, fx);
    no("feDisplacementMap", { "in": "SourceGraphic", scale: 4 }, fx);
    var rg = no("radialGradient", { id: "lampiao" }, defs); no("stop", { offset: 0, "stop-color": "#ffd75a", "stop-opacity": .6 }, rg); no("stop", { offset: 1, "stop-color": "#ffd75a", "stop-opacity": 0 }, rg);
    var fg = no("linearGradient", { id: "luzfarol", x1: 1, x2: 0 }, defs); no("stop", { offset: 0, "stop-color": "#ffd75a", "stop-opacity": .8 }, fg); no("stop", { offset: 1, "stop-color": "#ffd75a", "stop-opacity": 0 }, fg);
    no("rect", { x: -60, y: -200, width: 1320, height: 712 }, no("clipPath", { id: "ceu" }, defs));
    var tudo = no("g", {}, s), ceu = no("g", { "clip-path": "url(#ceu)" }, tudo), atras = no("g", {}, tudo), casa = no("g", {}, tudo), frente = no("g", {}, tudo), pista = no("g", {}, tudo); // a estrada fica na frente de todo mundo
    var G = d.grupos || {}, partes = {};
    function risco(p, i, pai, cls) { return no("path", { d: p, pathLength: 1, "class": "r " + (cls || ""), style: "--i:" + i }, pai); }

    // ---- céu
    var estrelas = [], r = 7;
    function ale() { r = (r * 16807) % 2147483647; return r / 2147483647; }
    for (var i = 0; i < 34; i++) { var x = 30 + ale() * 1140, y = 44 + ale() * 190, z = 3 + ale() * 5; estrelas.push([no("path", { "class": "estrela", d: "M" + x + " " + (y - z) + "L" + x + " " + (y + z) + "M" + (x - z) + " " + y + "L" + (x + z) + " " + y + (i % 3 ? "" : "M" + (x - z * .6) + " " + (y - z * .6) + "L" + (x + z * .6) + " " + (y + z * .6) + "M" + (x + z * .6) + " " + (y - z * .6) + "L" + (x - z * .6) + " " + (y + z * .6)) }, ceu), ale() * 6, ale()]); }
    var cad = no("path", { "class": "estrela", d: "M0 0L-70 -26M-14 2L-58 -12" }, ceu);
    var sol = no("g", {}, ceu), raios = no("g", {}, sol); no("path", { "class": "tampa", d: "M-36 2C-34 -22 -18 -37 2 -36C24 -35 37 -18 36 3C34 25 18 37 -2 36C-22 35 -38 22 -36 2Z" }, sol);
    for (i = 0; i < 12; i++) no("path", { d: "M0 " + (i % 2 ? -48 : -47) + "Q2 -54 0 " + (i % 2 ? -60 : -68), transform: "rotate(" + i * 30 + ")" }, raios);
    var lua = no("g", { "class": "lua" }, ceu); no("path", { "class": "tampa", d: "M12 -36C-14 -38 -36 -20 -35 4C-34 28 -12 42 12 36C20 34 26 30 30 25C10 26 -4 14 -5 -4C-6 -20 2 -32 12 -36Z" }, lua); no("path", { d: "M-24 -4C-22 -8 -17 -8 -16 -4C-17 0 -22 0 -24 -4M-12 20C-11 16 -6 16 -5 20C-6 24 -11 24 -12 20" }, lua);
    var aves = [0, 1, 2, 3, 4, 5, 6].map(function () { return no("path", { "class": "ave" }, ceu); });

    // ---- o que já estava no desenho: casa, árvores, latões, capim
    ["nuvem1", "nuvem2", "arvore1", "arvore2"].forEach(function (n) { partes[n] = no("g", { "class": n }, n.indexOf("nuvem") ? atras : ceu); });
    no("path", { "class": "tampa liso", d: "M214 368L388 271L548 300L690 366L668 385L643 392L642 511L236 515L238 372Z" }, casa);
    var brilho = no("g", {}, casa); no("circle", { cx: 312, cy: 424, r: 120, "class": "brilho" }, brilho); no("circle", { cx: 583, cy: 430, r: 110, "class": "brilho" }, brilho);
    ["M276 452C274 430 276 412 280 406C298 384 330 384 346 406C350 414 350 432 348 452Z", "M552 452C550 430 552 416 556 412C574 402 596 402 612 412C616 420 616 438 614 452Z", "M476 412C490 410 506 410 516 412C517 422 517 432 516 440C502 441 490 441 476 440Z"].forEach(function (p) { no("path", { d: p, "class": "acesa" }, brilho); });
    no("path", { "class": "chao-luz", d: "M284 528C306 532 328 532 350 528M296 538C314 541 326 541 342 538M560 526C580 530 600 530 620 526" }, brilho);
    var cam = [];
    d.tracos.forEach(function (p, i) {
      var g = G[i];
      if (g === "caminhao") { cam.push(p); return; }
      if (g === "mangueira" || g === "sol") return;
      risco(p, i, partes[g] || casa);
    });

    // ---- água nos latões
    var latoes = [60, 104, 148].map(function (x, i) {
      no("path", { d: "M" + x + " 462C" + (x + 8) + " 468 " + (x + 28) + " 468 " + (x + 36) + " 462L" + (x + 35) + " 522C" + (x + 27) + " 530 " + (x + 9) + " 530 " + (x + 1) + " 522Z" }, no("clipPath", { id: "lt" + i }, defs));
      var g = no("g", { "clip-path": "url(#lt" + i + ")", "class": "agua" }, frente); return { x: x, cheio: no("path", { "class": "agua-cheia" }, g), onda: no("path", {}, g), g: g };
    });
    var mang = no("path", { "class": "mangueira" }, frente), corre = no("path", { "class": "corre" }, frente), jato = no("path", { "class": "jato" }, frente), pingos = no("path", { "class": "jato" }, frente);

    // ---- cachorro vira-lata
    var dog = no("g", { "class": "bicho", style: "stroke-width:2.4" }, frente), rabo = no("path", { d: "M0 0C-9 -6 -15 -16 -11 -25" }, dog), pernas = [[-25, -20], [-16, -18], [19, -19], [27, -22]].map(function (p) { var g = no("g", {}, dog); no("path", { d: "M0 0C-4 7 3 11 0 " + (-p[1]) + "l6 0" }, g); return [g, p]; });
    no("path", { "class": "tampa", d: "M-30 -34C-20 -40 8 -40 22 -37C25 -46 30 -53 38 -54C46 -55 50 -50 52 -46C58 -45 63 -43 63 -39C62 -35 54 -35 48 -35C42 -33 35 -28 31 -24C28 -17 16 -16 4 -17C-10 -15 -22 -15 -29 -20C-34 -25 -34 -31 -30 -34Z" }, dog);
    no("path", { "class": "tampa", d: "M37 -54C31 -51 28 -43 31 -38C37 -40 41 -46 41 -53" }, dog); no("path", { "class": "ponto", d: "M46 -47.500l.1 .1M62 -41l.1 .1" }, dog);
    var late = no("text", { x: 70, y: -58, "class": "fala", style: "font-size:25px" }, dog, "au au!");

    // ---- caminhão-pipa
    var carro = no("g", {}, frente), lata = no("g", {}, carro), rodas = [];
    cam.forEach(function (p, i) { if (i === 6 || i === 7) { var c = i === 6 ? 782 : 1064, g = no("g", {}, carro); no("path", { d: p, "class": "tampa" }, g); no("path", { d: "M" + (c - 10) + " 496L" + (c - 22) + " 496M" + (c + 10) + " 496L" + (c + 22) + " 496M" + c + " 486L" + c + " 474M" + c + " 506L" + c + " 518" }, g); rodas.push([g, c]); } else no("path", { d: p, "class": i === 0 || i === 3 ? "tampa" : "" }, lata); });
    no("text", { x: 838, y: 432, "class": "letreiro" }, lata, "ÁGUA");
    var poeira = [0, 1, 2, 3, 4].map(function () { return no("path", { "class": "poeira", d: "M-12 4C-18 0 -14 -9 -6 -8C-3 -15 8 -14 9 -7C16 -7 17 3 10 4" }, frente); });

    // ---- a estrada e o Fusquinha
    no("path", { "class": "trilha", d: "M-80 572C200 566 460 577 720 571S1120 568 1290 573M-80 590C240 585 520 594 800 588S1160 587 1290 591" }, pista);
    // os três da estrada, todos desenhados olhando para a esquerda: Fusquinha, caminhoneta e o ônibus da linha
    function veiculo(o) {
      var g = no("g", {}, pista), l = no("g", {}, g), f = o.farol; o.g = g; o.lata = l; o.rodas = [];
      no("path", { "class": "tampa", d: o.corpo }, l); no("path", { d: o.linhas }, l); if (o.nome) { o.letra = no("text", { "class": "linha-onibus", textLength: 176, lengthAdjust: "spacingAndGlyphs" }, l, o.nome); }
      o.luz = no("path", { "class": "farol", d: "M" + f[0] + " " + (f[1] - 4) + "l-165 -18l0 50l165 -26Z" }, l);
      o.x.forEach(function (x) { var r = o.raio, w = no("g", {}, g); no("path", { "class": "tampa", d: "M" + (x - r) + " " + -r + "A" + r + " " + r + " 0 1 0 " + (x + r) + " " + -r + "A" + r + " " + r + " 0 1 0 " + (x - r) + " " + -r }, w); no("path", { d: "M" + (x - r * .45) + " " + -r + "L" + (x + r * .45) + " " + -r + "M" + x + " " + -r * 1.45 + "L" + x + " " + -r * .55 }, w); o.rodas.push([w, x]); });
      return o;
    }
    var frota = [
      veiculo({ som: "fusca", meio: 92, raio: 14, x: [-57, 56], esc: 1.12, farol: [-90, -31], corpo: "M-92 -22C-95 -38 -84 -47 -64 -49C-55 -51 -49 -53 -45 -57C-34 -77 -12 -84 9 -83C33 -81 49 -67 57 -51C76 -47 88 -37 91 -22C91 -16 87 -13 80 -13L-82 -13C-89 -13 -92 -16 -92 -22Z", linhas: "M-38 -54C-31 -69 -19 -74 -5 -75L-5 -53C-16 -53 -28 -53 -38 -54ZM4 -75C23 -75 37 -67 45 -52C31 -53 17 -53 4 -53ZM0 -52L0 -15M8 -40L17 -40M-80 -15C-78 -40 -40 -41 -35 -14M33 -14C38 -41 75 -40 79 -15M-94 -19L-100 -19M92 -19L98 -19M-86 -33A6 6 0 1 0 -74 -33A6 6 0 1 0 -86 -33" }),
      veiculo({ som: "caminhoneta", meio: 122, raio: 16, x: [-76, 72], esc: 1.06, farol: [-120, -37], corpo: "M-122 -20C-124 -34 -122 -47 -116 -50C-98 -54 -78 -55 -62 -56C-56 -70 -48 -84 -42 -88C-26 -92 -4 -91 8 -89C13 -80 15 -66 16 -54L122 -53L121 -20L-118 -18Z", linhas: "M-54 -57C-49 -69 -43 -79 -38 -82L-18 -83L-18 -57ZM-11 -83L3 -82C7 -75 8 -66 8 -57L-11 -57ZM-14 -88L-14 -22M-9 -48L-1 -48M16 -54L17 -20M22 -46L116 -45M22 -38L116 -37M-128 -22L-98 -21M-97 -19C-95 -38 -57 -38 -55 -18M51 -18C53 -38 91 -38 93 -19M-118 -37A5 5 0 1 0 -108 -37A5 5 0 1 0 -118 -37M-112 -46L-70 -49M30 -54L30 -74M62 -54L62 -75M94 -54L94 -74M25 -72L112 -73M25 -63L112 -64" }),
      veiculo({ som: "onibus", meio: 150, raio: 17, x: [-92, 88], esc: 1, farol: [-148, -33], nome: "COROMANDEL · SANTA ROSA", corpo: "M-150 -20C-153 -50 -151 -86 -145 -116C-142 -126 -134 -129 -122 -130C-40 -133 70 -133 134 -130C145 -129 149 -123 150 -112C152 -80 152 -46 150 -20C60 -16 -60 -16 -150 -20Z", linhas: "M-146 -113L-128 -113L-127 -72L-149 -71M-120 -116L-98 -116L-98 -24L-120 -24ZM-109 -116L-109 -24M-90 -113L-52 -113L-52 -80L-90 -80ZM-45 -113L-7 -113L-7 -80L-45 -80ZM0 -113L38 -113L38 -80L0 -80ZM45 -113L83 -113L83 -80L45 -80ZM90 -113L138 -113L138 -80L90 -80ZM-92 -74L148 -74M-92 -46L148 -46M-113 -19C-111 -41 -73 -41 -71 -18M67 -18C69 -41 107 -41 109 -19M-156 -22L-120 -20M-146 -33A5 5 0 1 0 -136 -33A5 5 0 1 0 -146 -33M-60 -131C-58 -137 40 -138 44 -132M152 -24L157 -24" })];
    var po = []; for (i = 0; i < 16; i++) po.push(no("path", { "class": "poeira", d: "M-14 4C-21 0 -17 -11 -7 -9C-4 -18 9 -17 11 -8C20 -8 21 4 12 5C6 9 -8 9 -14 4" }, pista));

    // ---- seriemas, que ali tinha muita
    var serie = [0, 1].map(function (i) {
      var g = no("g", { "class": "bicho fino" }, frente), l = [-2, 3].map(function (x) { var q = no("g", {}, g); no("path", { d: "M0 0L-1 10L1 21L6 21M1 21L-3 21" }, q); return [q, x]; });
      no("path", { "class": "tampa", d: "M-13 -29C-22 -28 -30 -23 -37 -15C-30 -16 -22 -19 -14 -23C-8 -20 8 -19 12 -27C14 -33 -8 -36 -13 -29Z" }, g);
      var c = no("g", {}, g); no("path", { "class": "tampa", d: "M8 -32C16 -35 13 -44 17 -50C19 -54 25 -54 26 -50L34 -48L26 -46C22 -45 21 -40 20 -35C19 -30 15 -27 11 -25" }, c); no("path", { d: "M26 -51C29 -56 29 -60 27 -64M24 -52C25 -57 24 -60 21 -63M27 -50C32 -54 33 -57 33 -61" }, c); no("path", { "class": "ponto", d: "M22 -49.500l.1 .1" }, c);
      return { g: g, l: l, c: c };
    });
    var cantoS = no("text", { "class": "fala" }, frente, "kiá! kiá! kiá!");

    // ---- o tatu e os buracos dele
    no("rect", { x: -100, y: 300, width: 1400, height: 222 }, no("clipPath", { id: "chaozinho" }, defs));
    var bocas = [980, 560].map(function (x) { return no("path", { "class": "bicho tampa", d: "M" + (x - 27) + " 522C" + (x - 14) + " 514 " + (x + 14) + " 514 " + (x + 27) + " 522C" + (x + 14) + " 528 " + (x - 14) + " 528 " + (x - 27) + " 522Z" }, frente); });
    var tocaT = no("g", { "clip-path": "url(#chaozinho)" }, frente), tatu = no("g", { "class": "bicho fino" }, tocaT), patas = [-14, -7, 8, 15].map(function (x) { return [no("path", { d: "M0 0L0 6L4 6" }, tatu), x]; });
    no("path", { d: "M-22 -9C-30 -10 -37 -6 -44 -1" }, tatu); no("path", { "class": "tampa", d: "M19 -16C28 -20 36 -12 43 -6C37 -4 28 -4 21 -7Z" }, tatu); no("path", { "class": "tampa", d: "M22 -16C19 -25 25 -27 27 -17" }, tatu);
    no("path", { "class": "tampa", d: "M-23 -6C-26 -21 -10 -29 3 -28C17 -27 25 -17 23 -6Z" }, tatu); no("path", { d: "M-8 -6C-11 -14 -11 -22 -7 -27M0 -6C-2 -14 -2 -22 1 -28M8 -6C7 -14 7 -21 9 -27M-17 -13l.1 0M16 -15l.1 0" }, tatu); no("path", { "class": "ponto", d: "M33 -12.500l.1 .1" }, tatu);
    var terra = []; for (i = 0; i < 9; i++) terra.push(no("path", { "class": "bicho fino", d: "M-2 0L0 -3L3 -1L1 2Z" }, frente));

    // ---- o menino
    var guri = no("g", { "class": "bicho" }, frente), pg = [0, 1].map(function () { var g = no("g", {}, guri); no("path", { d: "M0 0L0 20L7 20" }, g); return g; }), br2 = no("path", { d: "M0 0C1 7 4 12 9 15" }, guri);
    var mochila = no("path", { "class": "tampa", d: "M-7 -45C-15 -46 -18 -42 -18 -36L-17 -27C-16 -24 -10 -24 -7 -25" }, guri);
    no("path", { "class": "tampa", d: "M-6 -46C-9 -38 -9 -28 -8 -17L9 -17C9 -28 9 -38 6 -46Z" }, guri); no("path", { d: "M-8 -26L9 -26" }, guri); var br1 = no("path", { d: "M0 0C1 7 4 12 9 15" }, guri);
    var cabG = no("g", {}, guri); no("path", { "class": "tampa", d: "M-9 -55A9 9 0 1 0 9 -55A9 9 0 1 0 -9 -55" }, cabG); no("path", { d: "M-9 -57C-6 -66 6 -67 9 -58C4 -60 -2 -61 -9 -57M-2 -64C-1 -68 2 -69 4 -68" }, cabG); no("path", { "class": "ponto", d: "M5 -54l.1 .1" }, cabG);
    var falaG = no("text", { "class": "fala" }, frente, "pra escola...");

    // ---- de noite: pai e filho do lado de fora, lamparina e rádio de pilha
    var serao = no("g", { "class": "bicho", transform: "translate(497 515)" }, frente), clarao = no("circle", { cx: 16, cy: -48, r: 92, "class": "brilho" }, serao), lampada = no("g", { transform: "translate(56 -27)" });
    no("path", { d: "M-24 -22L62 -22M-18 -22L-20 0M56 -22L58 0M84 -22L116 -22M88 -22L86 0M112 -22L114 0" }, serao);
    no("path", { "class": "tampa", d: "M-47 0L-45 -10C-45 -13 -35 -13 -35 -10L-33 0ZM-42 -12L-42 -17L-38 -17L-38 -12" }, lampada); var chama = no("path", { "class": "chama", d: "M0 0C-6 -6 -2 -11 0 -17C3 -11 6 -5 0 0Z" }, lampada), fio = no("path", { "class": "fio" }, lampada);
    var pai = no("g", {}, serao); no("path", { "class": "tampa", d: "M-9 -54C-13 -43 -12 -31 -11 -22L-10 -19L12 -19L12 0L20 0L19 -18C19 -22 17 -24 13 -24L8 -24C10 -34 10 -46 7 -54Z" }, pai); no("path", { d: "M1 -49C2 -40 6 -33 15 -29" }, pai);
    var cabP = no("g", {}, pai); no("path", { "class": "tampa", d: "M-8 -62A8 8 0 1 0 8 -62A8 8 0 1 0 -8 -62" }, cabP); no("path", { "class": "tampa", d: "M-15 -67C-7 -64 7 -64 16 -67C11 -70 9 -69 8 -70C8 -80 -7 -80 -8 -70C-9 -69 -11 -70 -15 -67Z" }, cabP);
    var filho = no("g", { transform: "translate(36 -22) scale(.7) translate(0 22)" }, serao), pernaF = no("g", {}, filho); no("path", { d: "M0 0L1 15L8 15" }, pernaF);
    no("path", { "class": "tampa", d: "M-9 -54C-12 -43 -11 -31 -10 -19L14 -19C16 -22 13 -25 8 -25C9 -34 9 -46 7 -54Z" }, filho); no("path", { d: "M0 -48C1 -40 4 -34 12 -30" }, filho);
    var cabF = no("g", {}, filho); no("path", { "class": "tampa", d: "M-9 -63A9 9 0 1 0 9 -63A9 9 0 1 0 -9 -63" }, cabF); no("path", { d: "M-9 -65C-6 -74 6 -75 9 -66C4 -68 -2 -69 -9 -65M-2 -72C-1 -76 2 -77 4 -76" }, cabF);
    var radio = no("g", {}, serao); no("path", { "class": "tampa", d: "M85 -42C85 -44 86 -45 88 -45L112 -45C114 -45 115 -44 115 -42L115 -25C115 -23 114 -22 112 -22L88 -22C86 -22 85 -23 85 -25Z" }, radio); no("path", { d: "M89 -33A5.500 5.500 0 1 0 100 -33A5.500 5.500 0 1 0 89 -33M104 -38L111 -38M104 -33L111 -33M105 -28l.1 0M110 -28l.1 0M111 -45L124 -68M92 -45C92 -50 106 -50 106 -45" }, radio);
    var notas = [0, 1, 2, 3].map(function (i) { return no("path", { d: i % 2 ? "M0 0A3.600 3 0 1 0 7 -1L7 -17L17 -20L17 -4A3.600 3 0 1 0 10 -3" : "M0 0A3.600 3 0 1 0 7 -1L7 -18C9 -14 14 -13 13 -8" }, serao); });
    var prog = no("text", { x: 100, y: -92, "class": "fala" }, serao, "Eu de cá, você de lá...");
    serao.appendChild(lampada); // a lamparina fica na mão do pai, na frente dele

    // ---- grilo
    var grilo = no("g", { "class": "bicho" }, frente);
    no("path", { d: "M-43 -23C-56 -40 -70 -44 -84 -40M-41 -25C-50 -46 -60 -56 -74 -58M-22 -6L-28 4L-35 4M-8 -5L-11 4L-18 4" }, grilo);
    no("path", { "class": "tampa", d: "M-34 -14C-30 -26 -8 -28 14 -22C30 -18 44 -10 48 -6C30 -4 -10 -2 -26 -5C-32 -7 -35 -10 -34 -14Z" }, grilo); no("path", { "class": "tampa", d: "M-46 -17A8 8 0 1 0 -30 -17A8 8 0 1 0 -46 -17" }, grilo); no("path", { d: "M8 -12L30 -44L46 3L54 3" }, grilo); no("path", { "class": "ponto", d: "M-41 -18.500l.1 .1" }, grilo);
    var asa = no("path", { d: "M-18 -23C2 -38 30 -26 46 -9" }, grilo), cris = [no("text", { x: -30, y: -66, "class": "fala" }, frente, "cri cri"), no("text", { x: 34, y: -84, "class": "fala" }, frente, "cri cri")];

    // ---- som da cena, feito na hora pelo navegador (só depois que a pessoa toca no botão)
    var som = {}, A = null, N = {}, prox = {}, ligado = false;
    function ruido() { var b = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), x = b.getChannelData(0); for (var i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; var f = A.createBufferSource(); f.buffer = b; f.loop = true; f.start(); return f; }
    function filtro(tipo, f, q) { var x = A.createBiquadFilter(); x.type = tipo; x.frequency.value = f; x.Q.value = q || .7; return x; }
    function ganho(v, para) { var g = A.createGain(); g.gain.value = v; g.connect(para || N.geral); return g; }
    function oscila(tipo, f) { var o = A.createOscillator(); o.type = tipo; o.frequency.value = f; return o; }
    function preparar() {
      A = new (window.AudioContext || window.webkitAudioContext)(); N.geral = A.createGain(); N.geral.gain.value = 0; N.geral.connect(A.destination);
      // motor: grave irregular, abafado; o do Fusca bate mais ligeiro e mais seco
      [["caminhao", 31, 190, 11], ["fusca", 47, 420, 21], ["caminhoneta", 39, 330, 15], ["onibus", 33, 250, 12]].forEach(function (m) {
        var g = N[m[0]] = ganho(0), f = filtro("lowpass", m[2]), t = ganho(.6, f), o = oscila("sawtooth", m[1]), o2 = oscila("square", m[1] * 1.503), l = oscila("sine", m[3]), lg = ganho(.4, t.gain), r = ruido(), rg = ganho(.5, t);
        f.connect(g); o.connect(t); o2.connect(t); r.connect(rg); l.connect(lg); o.start(); o2.start(); l.start();
      });
      var a = N.agua = ganho(0), b1 = filtro("bandpass", 780, .8), b2 = filtro("bandpass", 2300, .6), r = ruido(), l = oscila("sine", 5.3), lg = ganho(260, b1.frequency); r.connect(b1); r.connect(b2); b1.connect(a); b2.connect(ganho(.35, a)); l.connect(lg); l.start();
      // rádio de pilha: toca a moda de viola da marca, com a caixinha apertada e chiado
      N.radio = ganho(0); try { var el = new Audio("som/radio-de-pilha.mp3"); el.loop = true; N.el = el; var fr = filtro("bandpass", 1250, .75); N.moda = ganho(1, fr); A.createMediaElementSource(el).connect(N.moda); var lo = new Audio("som/radio-locutor.mp3"); N.lo = lo; A.createMediaElementSource(lo).connect(ganho(1.25, fr)); fr.connect(N.radio); var ch = ruido(), chf = filtro("highpass", 2600), chg = ganho(.035, N.radio); ch.connect(chf); chf.connect(chg); } catch (e) {}
      var v = N.vento = ganho(0), fv = filtro("lowpass", 420), lv = oscila("sine", .13), lvg = ganho(160, fv.frequency); ruido().connect(fv); fv.connect(v); lv.connect(lvg); lv.start();
    }
    function bip(tipo, de, ate, ini, dur, vol, q) { var o = oscila(tipo, de), g = ganho(0), f = q ? filtro("bandpass", q, 1.6) : null; o.frequency.setValueAtTime(de, ini); o.frequency.exponentialRampToValueAtTime(ate, ini + dur); g.gain.setValueAtTime(.0001, ini); g.gain.exponentialRampToValueAtTime(vol, ini + dur * .2); g.gain.exponentialRampToValueAtTime(.0001, ini + dur); if (f) { o.connect(f); f.connect(g); } else o.connect(g); o.start(ini); o.stop(ini + dur + .02); }
    // latido "au": a boca abre no "a" (som aberto) e fecha no "u" (som fechado), com um sopro rouco no começo
    function auAu(ini, alt) {
      var d = .2, o = oscila("sawtooth", 380 * alt), o2 = oscila("square", 382 * alt), sai = ganho(0), f1 = filtro("bandpass", 950, 2.2), f2 = filtro("bandpass", 1650, 3), f2g = ganho(.55, sai), mix = ganho(1);
      mix.disconnect(); mix.connect(f1); mix.connect(f2); f1.connect(sai); f2.connect(f2g);
      o.connect(mix); var o2g = A.createGain(); o2g.gain.value = .35; o2.connect(o2g); o2g.connect(mix);
      [o, o2].forEach(function (x, i) { var m = i ? 1.005 : 1; x.frequency.setValueAtTime(380 * alt * m, ini); x.frequency.linearRampToValueAtTime(560 * alt * m, ini + d * .22); x.frequency.exponentialRampToValueAtTime(300 * alt * m, ini + d); });
      f1.frequency.setValueAtTime(950, ini); f1.frequency.setValueAtTime(950, ini + d * .3); f1.frequency.exponentialRampToValueAtTime(420, ini + d);
      f2.frequency.setValueAtTime(1650, ini); f2.frequency.setValueAtTime(1650, ini + d * .3); f2.frequency.exponentialRampToValueAtTime(780, ini + d);
      sai.gain.setValueAtTime(.0001, ini); sai.gain.exponentialRampToValueAtTime(.9, ini + .012); sai.gain.setTargetAtTime(.5, ini + .05, .05); sai.gain.exponentialRampToValueAtTime(.0001, ini + d);
      var r = ruido(), fr = filtro("bandpass", 1800, .9), gr = ganho(0); r.connect(fr); fr.connect(gr); gr.gain.setValueAtTime(.0001, ini); gr.gain.exponentialRampToValueAtTime(.35, ini + .008); gr.gain.exponentialRampToValueAtTime(.0001, ini + .07); r.stop(ini + .09);
      o.start(ini); o2.start(ini); o.stop(ini + d + .03); o2.stop(ini + d + .03);
    }
    // sintonizando o rádio: estalo do botão, chiado que passa pelas estações e o assobio do dial, até a moda entrar
    function sintonia(ini) {
      var d = 1.6, sai = ganho(0, N.geral);
      sai.gain.setValueAtTime(.0001, ini); sai.gain.exponentialRampToValueAtTime(.5, ini + .05); sai.gain.setValueAtTime(.5, ini + d - .45); sai.gain.exponentialRampToValueAtTime(.0001, ini + d);
      bip("square", 2200, 900, ini, .025, .25); // estalo do botão
      var r = ruido(), f = filtro("bandpass", 900, 3.5), rg = A.createGain(); rg.gain.value = .9; r.connect(f); f.connect(rg); rg.connect(sai);
      var dial = [[0, 700], [.35, 2600], [.6, 1500], [.85, 2100], [1.15, 1100], [d, 1250]];
      dial.forEach(function (k, i) { if (i) f.frequency.exponentialRampToValueAtTime(k[1], ini + k[0]); else f.frequency.setValueAtTime(k[1], ini); });
      var o = oscila("sine", 3200), og = A.createGain(); og.gain.value = .18; o.connect(og); og.connect(sai);
      [[0, 3200], [.3, 500], [.5, 2400], [.75, 300], [1, 1700], [1.25, 120], [d, 60]].forEach(function (k, i) { if (i) o.frequency.exponentialRampToValueAtTime(k[1], ini + k[0]); else o.frequency.setValueAtTime(k[1], ini); });
      var tr = oscila("sine", 7), tg = A.createGain(); tg.gain.value = .5; tr.connect(tg); tg.connect(rg.gain); // chiado tremendo
      o.start(ini); tr.start(ini); o.stop(ini + d + .05); tr.stop(ini + d + .05); r.stop(ini + d + .05);
    }
    function tocarCena() {
      if (!ligado || !A) return; var h = A.currentTime, p = function (n, v) { N[n].gain.setTargetAtTime(v, h, .12); };
      p("caminhao", som.caminhao * .2); ["fusca", "caminhoneta", "onibus"].forEach(function (n) { p(n, som.qual === n ? som.estrada * .42 : 0); }); p("agua", som.agua * .3); p("radio", som.radio * (h < (prox.sint || 0) ? .12 : 1.5)); if (N.el) { if (som.radio && N.el.paused) { sintonia(h); prox.sint = h + 1.6; prox.lo = h + 1.5; var pl = N.el.play(); if (pl && pl.catch) pl.catch(function () {}); } else if (!som.radio && !N.el.paused && h > (prox.rd || 0)) { N.el.pause(); N.el.currentTime = 0; } if (som.radio) prox.rd = h + 1; } if (N.lo) { if (som.radio && prox.lo && h > prox.lo) { prox.lo = 0; N.lo.currentTime = 0; N.moda.gain.setTargetAtTime(.12, h, .05); var pf = N.lo.play(); if (pf && pf.catch) pf.catch(function () {}); } if (!som.radio && !N.lo.paused) N.lo.pause(); if (!prox.lo && (N.lo.ended || N.lo.paused)) N.moda.gain.setTargetAtTime(1, h, .4); } p("vento", .05 + (1 - som.dia) * .03);
      if (som.dia > .5 && h > (prox.ave || 0)) { var b = 2400 + Math.random() * 1500, n = 2 + Math.floor(Math.random() * 4), e = .08 + Math.random() * .05; for (var i = 0; i < n; i++) bip("sine", b * (1 + Math.random() * .12), b * (i % 2 ? 1.3 : .82), h + i * e, e * .8, .05); prox.ave = h + .5 + Math.random() * 1.8; }
      if (som.grilo && h > (prox.grilo || 0)) { for (i = 0; i < 4; i++) bip("sine", 4350, 4400, h + i * .042, .034, .06); prox.grilo = h + .42 + Math.random() * .12; }
      if (som.serie && h > (prox.serie || 0)) { var ns = prox.ns = (prox.ns || 0) % 9 + 1, de = 1750 - ns * 55; bip("sawtooth", de, de * .6, h, .16, .13, 1500); bip("square", de * 1.02, de * .62, h + .03, .12, .04, 2100); prox.serie = h + .27 - ns * .012; }
      if (som.passo && h > (prox.passo || 0)) { bip("triangle", 150, 70, h, .06, .22, 260); prox.passo = h + som.passo; }
      if (som.cava && h > (prox.cava || 0)) { var rc = ruido(), fc = filtro("bandpass", 1500 + Math.random() * 900, 1.2), gc2 = ganho(0); rc.connect(fc); fc.connect(gc2); gc2.gain.setValueAtTime(.3, h); gc2.gain.exponentialRampToValueAtTime(.001, h + .09); rc.stop(h + .1); prox.cava = h + .11; }
      if (som.sino && h > (prox.sino || 0)) { bip("sine", 1320, 1318, h, .5, .035); bip("sine", 3560, 3550, h, .22, .012); prox.sino = h + .36; }
      if (som.re && h > (prox.re || 0)) { bip("sine", 980, 985, h, .26, .035); prox.re = h + .62; }
      if (som.late && h > (prox.late || 0)) { auAu(h, 1); auAu(h + .26, .93); prox.late = h + 1.1; }
    }
    function ligarSom(sim) { if (sim && !A) { try { preparar(); } catch (e) { return false; } } ligado = !!sim; if (A) { if (sim) A.resume(); N.geral.gain.setTargetAtTime(sim ? .8 : 0, A.currentTime, .15); if (!sim && N.el) { N.el.pause(); if (N.lo) N.lo.pause(); } } return ligado; }

    function arco(t, a, b) { var an = Math.PI * (1 - (t - a) / (b - a)); return [600 + Math.cos(an) * 585, 572 - Math.sin(an) * 462]; }
    function quadro(T) {
      var u = ((T % DIA) + DIA) % DIA, t = u < MEIO ? u : u < MEIO + TARDE ? MEIO : u - TARDE, noite = t < 24 ? 1 - su((t - .2) / 3.6) : su((t - 29) / 4);
      // sol e lua fazem o mesmo caminho
      var p = arco(u < 58 ? u : u - DIA, -2, 57); sol.setAttribute("transform", "translate(" + p + ")"); raios.setAttribute("transform", "rotate(" + T * 9 + ") scale(" + (1 + Math.sin(T * 2.4) * .05) + ")");
      p = arco(t > 24 ? t : t + 48, 30.5, 51); lua.setAttribute("transform", "translate(" + p + ") rotate(-14)");
      estrelas.forEach(function (e) { ver(e[0], su(noite * 1.6 - e[2] * .6) * (.62 + .38 * Math.sin(T * 2.2 + e[1]))); });
      var k = (t - 38) / 1.1; ver(cad, k > 0 && k < 1 ? Math.sin(k * Math.PI) : 0); cad.setAttribute("transform", "translate(" + (520 + k * 300) + " " + (70 + k * 110) + ")");
      // passarinhos: dois bandos por dia
      aves.forEach(function (a, i) {
        var b = i < 4, v = u - (b ? (u > 30 ? 36 : 1.5) : 18) - i % 4 * .35, w = v / 12;
        if (w < 0 || w > 1) { ver(a, 0); return; }
        var x = b ? -60 + w * 1330 : 1260 - w * 1330, y = (b ? 210 : 120) + [0, -26, 22, -48][i % 4] - w * 70 + Math.sin(v * 1.7 + i) * 9, f = Math.sin(v * 9 + i * 1.4) * (Math.sin(v * 1.1 + i) > -.55 ? 1 : .2), h = 6 + f * 11, l = 19 - Math.abs(f) * 2;
        ver(a, 1); a.setAttribute("d", "M" + (x - l) + " " + (y - h * .7) + "Q" + (x - 8) + " " + (y - h - 4) + " " + x + " " + y + "Q" + (x + 8) + " " + (y - h - 4) + " " + (x + l) + " " + (y - h * .7));
      });
      partes.nuvem1.setAttribute("transform", "translate(" + Math.sin(T * .13) * 46 + " 0)"); partes.nuvem2.setAttribute("transform", "translate(" + Math.sin(T * .11 + 2) * 46 + " 0)");
      partes.arvore1.setAttribute("transform", "rotate(" + (Math.sin(T * .9) * 1.5 + Math.sin(T * 2.3) * .4) + " 1112 512)"); partes.arvore2.setAttribute("transform", "rotate(" + (Math.sin(T * .8 + 1) * 1.5 + Math.sin(T * 2.1) * .4) + " 78 516)");
      // caminhão: chega de ré, enche, vai embora
      var dx = kf(t, [[3, 640], [7.6, 0], [20.4, 0], [25.2, 700]]), anda = (t > 3 && t < 7.6) || (t > 20.4 && t < 25.2), motor = t > 3 && t < 25.2;
      ver(carro, motor ? 1 : 0); carro.setAttribute("transform", "translate(" + dx + " 0)");
      lata.setAttribute("transform", "translate(0 " + (motor ? Math.sin(T * (anda ? 21 : 34)) * (anda ? 2 : .9) : 0) + ") rotate(" + (anda ? Math.sin(T * 11) * .35 : 0) + " 900 496)");
      rodas.forEach(function (q) { q[0].setAttribute("transform", "rotate(" + dx / 24 * 57.3 + " " + q[1] + " 496)"); });
      poeira.forEach(function (q, i) { var f = (T * .9 + i / 5) % 1; ver(q, anda ? Math.sin(f * Math.PI) * .8 : 0); q.setAttribute("transform", "translate(" + (dx + (t < 12 ? 1100 + f * 50 : 730 - f * 80) + i * 6) + " " + (512 - f * 26) + ") scale(" + (.5 + f) + ")"); });
      // mangueira: vai de latão em latão
      var bx = kf(t, [[12.2, 166], [12.9, 122], [15.4, 122], [16.1, 78]]), solta = su((t - 7.9) / 1.2) * (1 - su((t - 19) / 1.1)), agua = t > 9.2 && t < 18.7;
      var md = "M724 440C690 450 690 506 650 500C560 486 420 560 300 540C240 530 " + (bx + 34) + " 500 " + (bx + 24) + " 462C" + (bx + 20) + " 444 " + (bx + 4) + " 440 " + bx + " 452";
      mang.setAttribute("d", md); mang.setAttribute("pathLength", 1); mang.setAttribute("stroke-dasharray", "1 1.1"); mang.setAttribute("stroke-dashoffset", 1 - solta); ver(mang, solta > .01 ? 1 : 0);
      corre.setAttribute("d", md); corre.setAttribute("stroke-dashoffset", -T * 120); ver(corre, agua ? .95 : 0);
      var alto = 0;
      latoes.forEach(function (l, i) {
        var a = [[9.3, 12.2], [12.9, 15.4], [16.1, 18.6]][2 - i], n = t < a[0] ? 0 : su((t - a[0]) / (a[1] - a[0])) * .9; if (t > 26) n *= 1 - su((t - 26 - i * 1.5) / 18) ; // a família usa a água
        var y = 524 - n * 56, b = Math.abs(bx - l.x - 18) < 4 && agua, m = b ? 2.6 : 1, o = "M" + (l.x - 4) + " " + y; for (var q = 0; q < 4; q++) o += "q5.500 " + (Math.sin(T * 6 + q * 2 + i) * 3 * m) + " 11 0"; if (b) alto = y;
        ver(l.g, n > .01 ? 1 : 0); l.onda.setAttribute("d", o); l.cheio.setAttribute("d", o + "L" + (l.x + 44) + " 534L" + (l.x - 4) + " 534Z");
      });
      var jorra = agua && alto > 0; ver(jato, jorra ? 1 : 0); ver(pingos, jorra ? 1 : 0);
      if (jorra) { var v = Math.sin(T * 17) * 1.6; jato.setAttribute("d", "M" + (bx - 3) + " 453Q" + (bx - 3 + v) + " " + (456 + alto) / 2 + " " + (bx - 2) + " " + alto + "M" + (bx + 3) + " 453Q" + (bx + 3 + v) + " " + (456 + alto) / 2 + " " + (bx + 2) + " " + alto); var f = (T * 2.6) % 1; pingos.setAttribute("d", "M" + (bx - 8 - f * 12) + " " + (456 - Math.sin(f * 3.14) * 13) + "l-1 4M" + (bx + 8 + f * 12) + " " + (457 - Math.sin(f * 3.14) * 10) + "l1 4"); }
      // cachorro: corre atrás do caminhão e, de tardinha, volta para casa
      var foi = [[19.6, -70], [22.2, 420], [23, 440], [26.1, 1270]], vem = [[29.5, 1270], [34.6, 590], [44.6, 590], [47.9, -70]], caca = u > 30 && u < 51, ida = t < 29, rota = caca ? [[34, -70], [37.6, 830], [38.4, 880], [40.6, 880], [43, 690], [45.6, 660], [49.6, 1270]] : ida ? foi : vem, rel = caca ? u : t, X = kf(rel, rota), an0 = X - kf(rel - .05, rota), vai = Math.abs(an0) * 20, pas = lim(vai / 90), olha = caca ? (u > 40.600 && u < 43.2 ? -1 : 1) : ida ? 1 : -1, c = T * (ida ? 18 : 13);
      ver(dog, X > -70 && X < 1270 ? 1 : 0); dog.setAttribute("transform", "translate(" + X + " " + (519 - Math.abs(Math.sin(c)) * 3.500 * pas) + ") scale(" + olha * .66 + " .66) rotate(" + Math.sin(c) * 2.5 * pas + ")");
      pernas.forEach(function (q, i) { q[0].setAttribute("transform", "translate(" + q[1] + ") rotate(" + Math.sin(c + [0, 2.6, 3.4, .7][i]) * 34 * pas + ")"); }); rabo.setAttribute("transform", "translate(-31 -32) rotate(" + Math.sin(T * 15) * 22 + ")");
      late.setAttribute("transform", olha > 0 ? "" : "translate(156 0) scale(-1 1)"); ver(late, (t > 22.3 && t < 24.2) || (u > 38.4 && u < 40.2) || (u > 44.2 && u < 45.6) || (t > 34.8 && t < 36) ? lim(Math.sin(T * 9) * 3) : 0);
      // na estrada passam três por dia (Fusquinha, caminhoneta e ônibus), e a ordem muda todo dia; a poeira sobe sempre
      var dia = Math.floor(T / DIA), vez = u > 10.2 && u < 16.6 ? 0 : u > 28.2 && u < 34 ? 1 : u > 50.6 && u < 56.4 ? 2 : -1, ve = vez < 0 ? null : frota[((vez + dia) % 3 + 3) % 3], lado = vez === 2 ? -1 : 1, fX = 9999;
      if (ve) { var an2 = vez === 0 ? (u - 10.2) / 6.4 : vez === 1 ? (u - 28.2) / 5.8 : (u - 50.6) / 5.8; fX = lado > 0 ? 1400 - an2 * 1980 : -200 + an2 * 1980; }
      frota.forEach(function (q) { ver(q.g, q === ve ? 1 : 0); });
      if (ve) {
        ver(ve.luz, vez === 2 ? .5 * su((u - 51) / 1.5) : 0);
        ve.g.setAttribute("transform", "translate(" + fX + " 587) scale(" + lado * ve.esc + " " + ve.esc + ")"); ve.lata.setAttribute("transform", "translate(0 " + (Math.sin(T * 19) * 1.6 + Math.sin(T * 7) * 1.4) + ") rotate(" + Math.sin(T * 6.3) * (ve.nome ? .5 : .9) + ")");
        if (ve.letra) ve.letra.setAttribute("transform", "translate(28 -53) scale(" + lado + " 1) translate(-88 0)");
        ve.rodas.forEach(function (q) { q[0].setAttribute("transform", "rotate(" + -an2 * 1980 / ve.raio * 57.3 + " " + q[1] + " " + -ve.raio + ")"); });
      }
      po.forEach(function (q, i) { var f = (T * .7 + i / 16) % 1, l = ve ? ve.meio * ve.esc : 0; ver(q, ve ? Math.sin(Math.pow(f, .55) * Math.PI) * .85 : 0); q.setAttribute("transform", "translate(" + (fX + lado * (l + f * 270)) + " " + (584 - f * (34 + i % 4 * 24)) + ") scale(" + (.5 + f * 2.3) + ") rotate(" + i * 47 + ")"); });
      // a casinha acende (lamparina, que a luz ainda não tinha chegado)
      var luz = su((t - 31) / .9) * (1 - su((t - 45) / 1.2)); if (t < 2) luz = 0; ver(brilho, luz * (.86 + Math.sin(T * 7) * .05 + Math.sin(T * 12.7) * .05));
      // seriemas: de manhã em par, de tardinha uma passa ligeiro
      serie.forEach(function (q, i) {
        var m = i ? [[.2, 1010], [3, 800], [8.2, 400], [9.8, 400], [15, -80]] : [[.2, 930], [3, 720], [7.6, 330], [9.8, 330], [14.2, -80]], tarde = t > 23; if (tarde) m = [[26.4 + i * .8, -80], [31.6 + i * .8, 1280]];
        var x = kf(t, m), an = lim(Math.abs(x - kf(t - .05, m)) * 20 / 50), f = T * (tarde ? 15 : 8) + i, canta = !tarde && t > 7.9 + i * .3 && t < 9.7; ver(q.g, x > -78 && x < 1278 && t > .2 ? 1 : 0);
        q.g.setAttribute("transform", "translate(" + x + " " + (518 + i * 7 - Math.abs(Math.sin(f)) * 1.5 * an) + ") scale(" + (tarde ? .82 : -.82) + " .82)");
        q.l.forEach(function (w, j) { w[0].setAttribute("transform", "translate(" + w[1] + " -21) rotate(" + Math.sin(f + j * 3.14) * 32 * an + ")"); });
        q.c.setAttribute("transform", "rotate(" + (canta ? -30 + Math.sin(T * 20) * 5 : Math.sin(f * 2) * 4 * an) + " 12 -28)");
      });
      ver(cantoS, t > 8 && t < 9.7 ? lim(Math.sin((t - 8) / 1.7 * Math.PI) * 2) : 0); cantoS.setAttribute("transform", "translate(300 " + (452 - (t - 8) * 5) + ") scale(.8)");
      // o menino: vai a pé para a escola, volta, larga a mochila e corre atrás do tatu
      var esc = [[1.6, 440], [8.6, -50]], volta = [[26.4, -50], [32, 440]], brinca = [[35, 440], [37.8, 900], [40.8, 905], [43.2, 625], [45.8, 625], [47.4, 700], [47.9, 700], [50.6, 440]], et = u < 20 ? esc : u < 33.5 ? volta : brinca;
      var gx = kf(u, et), gv = (gx - kf(u - .05, et)) * 20, corre2 = u > 34 && u < 43.5, gp = lim(Math.abs(gv) / 45), gc = T * (corre2 ? 15 : 8.5), gl = u < 20 ? -1 : u < 33.5 ? 1 : u < 40.8 ? 1 : u < 43.9 ? -1 : u < 47.6 ? 1 : -1;
      var porta = u < 20 ? su((u - 1.1) / .5) : u < 33.5 ? 1 - su((u - 31.9) / .5) : su((u - 34.5) / .5) * (1 - su((u - 50.5) / .5)), pula = u > 45.9 && u < 47.5 ? Math.abs(Math.sin((u - 45.9) * 5.9)) * 15 : 0, procura = (u > 38.2 && u < 40.6) || (u > 43.9 && u < 45.5);
      ver(guri, gx > -48 ? porta : 0); ver(mochila, u < 33 ? 1 : 0);
      guri.setAttribute("transform", "translate(" + gx + " " + (520 - pula - Math.abs(Math.sin(gc)) * (corre2 ? 5 : 2) * gp) + ") scale(" + gl * .95 + " .95) rotate(" + (corre2 ? 9 : 2) * gp + ")");
      pg.forEach(function (q, i) { q.setAttribute("transform", "translate(" + (i ? -3 : 4) + " -20) rotate(" + Math.sin(gc + i * 3.14) * (corre2 ? 46 : 27) * gp + ")"); });
      br1.setAttribute("transform", "translate(0 -42) rotate(" + (pula ? -150 : procura ? -118 + Math.sin(T * 9) * 7 : Math.sin(gc) * (corre2 ? 52 : 26) * gp) + ")"); br2.setAttribute("transform", "translate(0 -42) rotate(" + (pula ? -125 : -Math.sin(gc) * (corre2 ? 52 : 26) * gp) + ")");
      cabG.setAttribute("transform", "rotate(" + (procura ? 10 + Math.sin(T * 4) * 8 : Math.sin(gc * 2) * 2 * gp) + " 0 -46)");
      var ditos = [[2.1, 5.4, "pra escola..."], [27.4, 31.4, "cheguei!"], [35.5, 37.8, "olha o tatu!"], [38.3, 40.5, "cadê?"], [43.9, 45.5, "fugiu de novo!"], [46, 47.8, "quase!"]], dt = null; ditos.forEach(function (q) { if (u > q[0] && u < q[1]) dt = q; });
      ver(falaG, dt ? su((u - dt[0]) / .25) * su((dt[1] - u) / .25) : 0); if (dt) { if (falaG.textContent !== dt[2]) falaG.textContent = dt[2]; falaG.setAttribute("transform", "translate(" + (gx + (u < 20 ? -10 : 4)) + " " + (440 - pula) + ") scale(.95)"); }
      // o tatu: fuça, foge, cava, some num buraco e sai no outro
      var tr = [[31.5, 1290], [34.8, 760], [35.5, 750], [37.7, 972], [40.3, 972], [40.31, 560], [43.1, 560], [43.11, 972], [45.6, 972], [48.9, 1290]], tx = u < 40.3 || u > 43.1 ? kf(u, tr) : 560, tv = Math.abs(tx - kf(u - .05, tr)) * 20; if (tv > 900) tv = 0;
      var fundo = u < 40 ? su((u - 37.7) / .9) : u < 41.6 ? 1 - su((u - 40.4) / .7) : u < 43.2 ? su((u - 42.2) / .8) : 1 - su((u - 45) / .6), td = u < 35.2 ? -1 : 1, cava = (u > 37.7 && u < 38.8) || (u > 42.2 && u < 43.1), sai = (u > 40.3 && u < 41.2) || u > 45 && u < 45.7, ta = lim(tv / 60), tc = T * 24;
      ver(tocaT, u > 31.5 && u < 49 && fundo < .99 ? 1 : 0);
      tatu.setAttribute("transform", "translate(" + tx + " " + (517 + fundo * 40 - Math.abs(Math.sin(tc / 2)) * 2 * ta) + ") scale(" + td + " 1) rotate(" + (sai ? -fundo * 45 : fundo * 42) + ")");
      patas.forEach(function (q, i) { q[0].setAttribute("transform", "translate(" + q[1] + " -7) rotate(" + Math.sin(tc + i * 1.7) * 38 * (cava ? 1 : ta) + ")"); });
      bocas.forEach(function (q, i) { ver(q, i ? su((u - 40.2) / .3) * (1 - su((u - 49.6) / .6)) : su((u - 37.6) / .5) * (1 - su((u - 49.6) / .6))); });
      terra.forEach(function (q, i) { var f = (T * 2.3 + i / 9) % 1, bx2 = u < 40 || u > 44 ? 980 : 560, ld = i % 3 ? -1 : 1; ver(q, cava || sai ? 1 - f : 0); q.setAttribute("transform", "translate(" + (bx2 + ld * (12 + f * (26 + i * 5))) + " " + (516 - Math.sin(f * 2.9) * (20 + i % 4 * 11)) + ") rotate(" + f * 300 + ") scale(1.2)"); });
      // serão: pai e filho ouvindo o rádio
      var se = su((t - 32.2) / 1.1) * (1 - su((t - 45.2) / .9)), toca = se > .9; if (t < 2) se = 0; ver(serao, se);
      if (se > 0) {
        var ch = 1 + Math.sin(T * 13) * .1 + Math.sin(T * 8.3) * .12; chama.setAttribute("transform", "translate(-40 -18) scale(" + (1 + Math.sin(T * 11) * .07) + " " + ch + ") skewX(" + Math.sin(T * 5) * 7 + ")"); clarao.setAttribute("r", 88 + ch * 9); clarao.style.opacity = .8 + ch * .15;
        var fy = -38, fd = "M-40 " + fy; for (var z = 1; z < 5; z++) fd += "q" + Math.sin(T * 2.4 + z) * 5 + " -5 " + Math.sin(T * 2 + z * 1.6) * 3 + " -10"; fio.setAttribute("d", fd);
        cabP.setAttribute("transform", "rotate(" + Math.sin(T * 1.9) * 4 + " 0 -54)"); cabF.setAttribute("transform", "rotate(" + Math.sin(T * 3.8) * 7 + " 0 -54)"); pernaF.setAttribute("transform", "translate(13 -19) rotate(" + Math.sin(T * 3.8) * 22 + ")"); radio.setAttribute("transform", "translate(0 " + (toca ? -Math.abs(Math.sin(T * 7.6)) * .9 : 0) + ")");
        notas.forEach(function (q, i) { var f = (T * .34 + i / 4) % 1; ver(q, toca ? Math.sin(f * Math.PI) : 0); q.setAttribute("transform", "translate(" + (112 + f * 46 + Math.sin(T * 2 + i * 2) * 7) + " " + (-52 - f * 74) + ") scale(.8)"); });
        ver(prog, toca ? su((t - 35) / .8) * (1 - su((t - 43) / .8)) : 0);
      }
      // grilo
      var g = su((t - 33) / 1) * (1 - su((t - 45.5) / .8)), canta = g > .9 && Math.sin(T * 2.1) > -.2; ver(grilo, g); grilo.setAttribute("transform", "translate(985 " + (514 - Math.abs(Math.sin((t - 33) * 5)) * 18 * (1 - su((t - 33) / 1.6))) + ") scale(.5)");
      asa.setAttribute("transform", "rotate(" + (canta ? -8 + Math.sin(T * 60) * 7 : 0) + " 46 -9)"); cris.forEach(function (q, i) { var f = (T * .7 + i * .5) % 1; ver(q, g > .9 ? Math.sin(f * Math.PI) : 0); q.setAttribute("transform", "translate(" + (972 + f * 10) + " " + (526 - f * 16) + ") scale(.68) rotate(" + (i ? 8 : -7) + ")"); });
      som = { passo: gp > .5 && porta > .5 && gx > 0 ? (corre2 ? .19 : .34) : 0, cava: cava || sai, sino: u > 8.6 && u < 11 || u > 25 && u < 26.4, radio: toca ? 1 : 0, serie: t > 8 && t < 9.6, caminhao: motor && dx < 600 ? (anda ? 1 : .45) : 0, re: t > 3.4 && t < 7.4, agua: jorra ? 1 : 0, estrada: ve ? 1 - Math.min(1, Math.abs(fX - 600) / 900) : 0, qual: ve ? ve.som : "", dia: 1 - noite, grilo: canta ? 1 : 0, late: (t > 22.3 && t < 24.2) || (u > 38.4 && u < 40.2) || (u > 44.2 && u < 45.6) || (t > 34.8 && t < 36), tecla: t };
      s._noite = noite; s._foco = u > MEIO - .2 && u < MEIO + TARDE ? kf(u, [[26, 660], [27.6, 160], [31, 400], [34, 600], [35.4, 600], [37.6, 930], [40.4, 930], [42.2, 600], [45, 640], [47.6, 760], [50.2, 640]]) : kf(t, [[0, 520], [1.6, 440], [3.4, 330], [5.4, 900], [7.8, 880], [9.4, 190], [19, 190], [20.6, 620], [23, 800], [26.5, 640], [30, 520], [33, 520], [34.8, 560], [43.5, 560], [45.5, 500], [48, 520]]);
    }
    // relógio: só anda quando a cena está na tela; toque pausa e continua
    var ped = 0, T = 1, ant = 0, sem = 0, parado = false, leve = false;
    function passo(a) {
      ped = requestAnimationFrame(passo); if (a - ant < 38) return;
      T += Math.min(.1, (a - ant) / 1000); ant = a; quadro(T); tocarCena(); if (s.aoQuadro) s.aoQuadro(s._noite, s._foco);
      if (!leve && Math.floor(T * 5) !== sem) { sem = Math.floor(T * 5); tb.setAttribute("seed", sem % 4 + 1); }
    }
    function ligar() { if (ped || parado) return; leve = window.innerWidth < 900 || !window.matchMedia("(hover:hover)").matches; if (leve) tudo.removeAttribute("filter"); else tudo.setAttribute("filter", "url(#tremor)"); ant = performance.now(); ped = requestAnimationFrame(passo); if (ligado) ligarSom(true); }
    function desligar() { cancelAnimationFrame(ped); ped = 0; if (A) { N.geral.gain.setTargetAtTime(0, A.currentTime, .1); if (N.el) N.el.pause(); if (N.lo) N.lo.pause(); } }
    function pausar() { parado = !parado; if (parado) desligar(); else ligar(); return parado; }
    quadro(T);
    return { el: s, quadro: quadro, ligar: ligar, desligar: desligar, pausar: pausar, som: ligarSom, comSom: function () { return ligado; }, pular: function (t) { T = t; quadro(t); if (s.aoQuadro) s.aoQuadro(s._noite, s._foco); }, dia: DIA };
  }
  window.MarcaoCena = { criar: criar };
})();
