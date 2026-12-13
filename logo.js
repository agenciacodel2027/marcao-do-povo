/* A logo oficial do Marcão do Povo em movimento: o chapéu é riscado à mão e pintado, o nome entra letra por letra,
   a faixa se desenrola e a estradinha passa embaixo. Formas geradas por ferramentas/logo_oficial.py.
   MarcaoLogo.criar(lugar, { slogan, velocidade, classe }) devolve { el, dur, quadro(segundos), tocar(), fim() } */
(function () {
  "use strict";
  var F = {"chapeu": ["M332 563C285 522 262 480 261 435C262 340 350 278 443 278C500 279 545 297 572 310L601 326C664 352 740 408 800 446C850 474 890 486 935 486C1030 486 1094 444 1183 372C1245 318 1300 285 1358 285C1430 285 1487 340 1487 410C1487 470 1440 535 1385 561C1420 520 1443 470 1443 415C1443 360 1410 320 1358 320C1300 322 1256 354 1190 410C1112 476 1036 523 915 523L580 523C500 525 440 545 393 572C412 520 455 474 585 473C680 473 760 497 834 509C756 482 690 425 610 378C560 350 510 327 447 327C350 327 298 395 298 465C298 500 312 535 332 563Z", "M572 310C610 230 650 160 690 110C720 70 750 43 797 43C850 43 880 80 920 80C955 80 970 54 1006 54C1060 54 1095 120 1120 180C1145 245 1165 310 1183 372L1170 386L1122 381C1105 300 1075 190 1050 135C1035 105 1025 92 1012 92C985 95 970 131 925 131C875 131 830 79 780 79C750 80 725 105 700 140C665 190 625 270 601 326Z", "M760 106C715 160 680 220 652 281C715 235 755 180 760 106Z", "M720 393C850 345 990 350 1109 378C1000 387 890 402 796 422Z"], "nome": ["M262 579L344 579L373 692L430 579L513 579L490 822L413 828L427 697L381 783L339 785L314 667L295 838L218 850Z", "M587 579L671 579L712 816L635 817L629 780L575 782L559 821L490 822ZM619 643L593 729L629 729Z", "M743 579L850 579C895 579 920 600 919 640C918 690 905 728 862 741L901 815L820 816L793 751L787 751L780 816L712 816ZM802 634L794 692L820 692C838 692 846 680 848 660C849 645 843 634 830 634Z", "M1108 673L1042 673C1045 648 1040 635 1024 635C1001 635 994 655 990 700C986 748 987 770 1007 770C1024 770 1031 757 1034 730L1097 730C1090 792 1060 828 1002 828C945 828 914 800 915 745C918 640 950 574 1030 574C1086 574 1113 608 1108 673Z", "M1169 579L1259 579L1307 828L1230 824L1223 783L1166 783L1151 821L1084 820ZM1210 645L1180 729L1218 729Z", "M1129 559C1145 520 1165 503 1190 503C1212 503 1222 517 1240 517L1243 505L1282 506C1270 540 1250 558 1222 558C1200 558 1192 547 1182 547C1174 547 1170 552 1168 559Z", "M1416 572C1480 572 1517 605 1517 665C1512 780 1480 844 1400 844C1335 844 1300 815 1300 750C1302 640 1335 572 1416 572ZM1411 636C1385 636 1378 690 1377 735C1376 765 1382 778 1397 778C1425 778 1433 720 1434 680C1434 650 1428 636 1411 636Z"], "faixa": "M222 881C600 820 1150 820 1522 879C1430 905 1350 950 1324 1024C1050 980 650 975 389 1018C370 950 310 895 222 881Z", "povo": ["M459 870L515 866C560 866 575 890 574 920C572 965 545 985 448 991ZM499 897L492 952C520 952 530 942 532 920C533 905 528 896 514 896Z", "M657 854C695 854 716 878 715 910C713 955 685 977 640 977C605 977 585 957 586 925C588 880 615 854 657 854ZM654 890C636 890 627 908 627 925C627 938 634 944 645 944C664 944 673 925 673 908C673 897 667 890 654 890Z", "M795 850L850 850C885 850 901 868 899 892C896 925 870 937 822 937L818 970L776 970ZM833 877L829 906L840 906C851 906 858 902 860 892C861 884 857 877 848 877Z", "M978 850C1015 850 1037 875 1035 908C1033 950 1005 976 960 976C925 976 905 952 906 920C908 878 935 850 978 850ZM972 887C955 887 946 905 946 922C946 935 953 941 964 941C982 941 991 925 991 906C991 895 985 887 972 887Z", "M1047 856L1094 858L1110 932L1145 859L1187 861L1125 980L1072 978Z", "M1247 864C1285 866 1307 890 1306 922C1304 967 1280 994 1234 993C1195 992 1173 970 1174 935C1176 895 1205 862 1247 864ZM1241 902C1224 902 1215 920 1215 938C1215 951 1222 957 1233 957C1252 957 1262 940 1262 922C1262 910 1254 902 1241 902Z"], "estrada": "M448 1040C580 1020 760 1018 880 1026C1010 1035 1140 1044 1266 1030C1150 1060 1000 1054 876 1045C750 1036 590 1032 448 1040Z"};
  var NS = "http://www.w3.org/2000/svg", n = 0;
  function no(tag, at, pai) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (pai) pai.appendChild(e); return e; }
  function lim(x) { return Math.max(0, Math.min(1, x)); }
  function entre(t, a, b) { return lim((t - a) / (b - a)); }
  function suave(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function tremido(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647 - .5; }; }
  function zigue(x0, x1, y0, y1, passo, inc, semente) {
    var r = tremido(semente), p = [], x = x0, c = false;
    while (x < x1) { p.push([x + (c ? inc : 0) + r() * passo * .5, (c ? y0 : y1) + r() * 24]); x += passo * (.85 + r() * .3); c = !c; }
    return "M" + p[0] + p.slice(1).map(function (q, i) { var a = p[i]; return "Q" + [(a[0] + q[0]) / 2 + r() * 24, (a[1] + q[1]) / 2 + r() * 24] + " " + q; }).join("");
  }
  function criar(lugar, o) {
    o = o || {};
    var id = "lg" + (++n), partes = [], v = o.velocidade || 1;
    var s = no("svg", { viewBox: "198 14 1344 " + (o.slogan ? 1216 : 1066), "class": "logo-viva " + (o.classe || ""), role: "img", "aria-label": (o.nome || "Marcão") + " " + (o.sobrenome || "do Povo") });
    var defs = no("defs", {}, s);
    function some(f) { partes.push(f); }
    function traco(el, a, b, some2, fim2) { el.setAttribute("pathLength", 1); el.setAttribute("stroke-dasharray", "1 1.02"); some(function (t) { var k = suave(entre(t, a, b)); el.setAttribute("stroke-dashoffset", 1 - k); el.style.opacity = (k > 0 ? 1 : 0) * (some2 ? 1 - entre(t, some2, fim2) : 1); }); }
    // pintura em zigue-zague, como lápis de cor, que termina cheia
    function pintar(grupo, x0, x1, y0, y1, a, b, semente, passo, grossura) {
      var m = no("mask", { id: id + semente, maskUnits: "userSpaceOnUse", x: 100, y: -40, width: 1540, height: 1300 }, defs);
      traco(no("path", { d: zigue(x0, x1, y0, y1, passo, 90, semente), fill: "none", stroke: "#fff", "stroke-width": grossura, "stroke-linecap": "round", "stroke-linejoin": "round" }, m), a, b);
      var r = no("rect", { x: 100, y: -40, width: 1540, height: 1300, fill: "#fff" }, m); some(function (t) { r.setAttribute("opacity", suave(entre(t, b - .12, b + .22))); }); grupo.setAttribute("mask", "url(#" + id + semente + ")");
    }
    // ---- estradinha
    var gE = no("g", { "class": "lv-estrada" }, s), cE = no("rect", { x: 440, y: 1000, width: 0, height: 80 }, no("clipPath", { id: id + "e" }, defs)); no("path", { d: F.estrada, fill: "currentColor" }, gE); gE.setAttribute("clip-path", "url(#" + id + "e)"); some(function (t) { cE.setAttribute("width", 840 * suave(entre(t, 2.45, 3.05))); });
    // ---- faixa: desenrola do meio para as pontas
    var gF = no("g", { "class": "lv-faixa" }, s); no("path", { d: F.faixa, fill: "currentColor" }, gF);
    some(function (t) { var k = entre(t, 1.75, 2.25), e = k >= 1 ? 1 : suave(k) * (1 + Math.sin(k * Math.PI) * .07); gF.setAttribute("transform", "translate(872 " + (950 - (1 - suave(k)) * 40) + ") scale(" + Math.max(.001, e) + " " + (.35 + .65 * suave(k)) + ") translate(-872 -950)"); gF.style.opacity = k > 0 ? 1 : 0; });
    // ---- DO POVO: letra por letra, pulando para dentro da faixa
    var gP = no("g", { "class": "lv-povo" }, s);
    F.povo.forEach(function (d, i) { var c = [511, 650, 838, 970, 1117, 1240][i], p = no("path", { d: d, fill: "currentColor", "fill-rule": "evenodd" }, gP); some(function (t) { var k = entre(t, 2.02 + i * .07, 2.42 + i * .07), q = k >= 1 ? 1 : k <= 0 ? .001 : 1 - Math.pow(1 - k, 3) * Math.cos(k * 7.5); p.setAttribute("transform", "translate(" + c + " 950) scale(" + q + ") translate(" + -c + " -950)"); p.style.opacity = k > 0 ? 1 : 0; }); });
    // ---- MARCÃO: risca o contorno e pinta
    var gN = no("g", { "class": "lv-nome" }, s), gNc = no("g", {}, gN);
    F.nome.forEach(function (d, i) {
      no("path", { d: d, fill: "currentColor", "fill-rule": "evenodd" }, gNc);
      var ini = .95 + i * .085;
      [["", 7, 0], ["translate(5 -5) rotate(.5)", 3.5, .1]].forEach(function (q) { traco(no("path", { d: d, fill: "none", stroke: "currentColor", "stroke-width": q[1], "stroke-linejoin": "round", transform: q[0] }, gN), ini + q[2], ini + .62 + q[2], 2, 2.25); });
    });
    pintar(gNc, 160, 1560, 490, 870, 1.3, 1.98, 33, 52, 88);
    some(function (t) { var k = entre(t, 1.95, 2.3); gN.setAttribute("transform", "translate(0 " + -Math.sin(k * Math.PI) * 10 + ")"); });
    // ---- chapéu: rascunho solto, traço firme, pintura; no fim ele dá uma tirada de chapéu
    var gC = no("g", { "class": "lv-chapeu" }, s), gCc = no("g", {}, gC);
    F.chapeu.forEach(function (d, i) {
      no("path", { d: d, fill: "currentColor" }, gCc);
      var ini = [0, .3, .62, .7][i], dur = i < 2 ? .85 : .35;
      [["", 7, .08], ["rotate(1.1 870 330) translate(6 -9)", 3.5, 0], ["rotate(-1 870 330) translate(-7 7)", 3.5, .16]].forEach(function (q, j) { if (j && i > 1) return; traco(no("path", { d: d, fill: "none", stroke: "currentColor", "stroke-width": q[1], "stroke-linejoin": "round", "stroke-linecap": "round", transform: q[0] }, gC), ini + q[2], ini + dur + q[2], 1.45, 1.8); });
    });
    pintar(gCc, 200, 1540, 20, 590, .75, 1.5, 77, 60, 84);
    some(function (t) { var k = entre(t, 2.6, 3.35), a = k <= 0 || k >= 1 ? 0 : Math.sin(k * Math.PI) * (1 - k * .35); gC.setAttribute("transform", "translate(0 " + -a * 34 + ") rotate(" + -a * 8 + " 1330 520)"); });
    if (o.slogan) { var sl = no("text", { x: 870, y: 1180, "text-anchor": "middle", "font-size": 104, "font-weight": 700, "class": "lv-slogan", fill: "currentColor" }, s); sl.textContent = o.slogan; some(function (t) { var k = suave(entre(t, 2.95, 3.5)); sl.style.opacity = k; sl.setAttribute("transform", "translate(0 " + (1 - k) * 22 + ")"); }); }
    var dur = 3.6, ped = 0;
    function quadro(t) { partes.forEach(function (p) { p(t); }); }
    function fim() { cancelAnimationFrame(ped); quadro(99); }
    function tocar(acabou) {
      cancelAnimationFrame(ped); var ini = null; quadro(0);
      (function passo(a) { if (a === undefined) { ped = requestAnimationFrame(passo); return; } if (ini === null) ini = a; var t = (a - ini) / 1000 * v; quadro(t); if (t < dur) ped = requestAnimationFrame(passo); else { quadro(99); if (acabou) acabou(); } })();
    }
    quadro(0); if (lugar) lugar.appendChild(s);
    return { el: s, dur: dur / v, quadro: quadro, tocar: tocar, fim: fim };
  }
  window.MarcaoLogo = { criar: criar };
})();
