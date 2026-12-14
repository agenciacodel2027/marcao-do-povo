/* Regras do conferente e desenho das artes do marketing. Usado pelo marketing.js.
   A letra nunca vai em cima da foto (nem do rosto): fica sempre na faixa azul de baixo. */
(function () {
  "use strict";
  // mesmas regras do conferente do robô (robo.py)
  var PROIBIDO = [[/\bvot[eo]s?\b|\bvotar\b|\bvotem\b/i, "fala de voto"],
    [/candidat[oa]s?\b|candidatura/i, "fala em candidato"],
    [/\belejam?\b|elei[çc][ãa]o|elei[çc][õo]es|\burnas?\b/i, "fala de eleição"],
    [/\bmeu n[úu]mero\b|\b(prefeito|vereador)\s+\d{2,5}\b/i, "fala de número de candidato"],
    [/\bcampanha\b|\bquando eu for prefeito\b|\bfuturo prefeito\b|\bprefeito marc[ãa]o\b|\bmarc[ãa]o prefeito\b/i, "se apresenta como candidato"]];
  function legenda(p) { return [p.texto, p.hashtags].filter(function (x) { return x && x.trim(); }).join("\n\n"); }
  function conferir(p) {
    var a = p.arte || {}, tudo = [p.titulo, legenda(p), a.chapeu, a.titulo, a.texto, a.numero, a.rodape].join("\n"), r = "";
    if (!p.destinos.length) return "Marque onde postar.";
    if (tudo.indexOf("{{") >= 0) return "Preencha os espaços {{ }}.";
    PROIBIDO.forEach(function (x) { if (x[0].test(tudo)) r = "O texto " + x[1] + ". Isso não pode agora."; });
    if (r) return r;
    if (/R\$|\d\s*(%|mil\b|mi\b|milh|km\b|dias\b)/i.test(tudo) && !(p.fonte || "").trim()) return "Tem número: diga a fonte.";
    if (p.formato === "reel" && !/\.mp4$/.test(p.midias[0] || "")) return "Falta enviar o vídeo do reel.";
    if (!p.midias.length && !p.arte && (p.formato !== "foto" || p.destinos.indexOf("instagram") >= 0)) return "Falta a arte ou a foto.";
    if (p.arte && (p.arte.modelo === "foto" || p.arte.modelo === "cuidado") && !p.arte.foto) return "Escolha a foto da arte.";
    if (legenda(p).length > 2200) return "O texto passou de 2.200 letras.";
    if (!p.quando) return "Escolha o dia e a hora.";
    var h = p.quando.slice(11);
    if (h < "06:00" || h > "22:30") return "O robô trabalha das 6h às 22h30.";
    return "";
  }

  var logo = null, letras = null;
  function imagem(src) {
    return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { no(new Error("Não abri a imagem.")); }; i.src = src; });
  }
  function preparar() {
    letras = letras || (document.fonts ? Promise.all(["800 80px Bricolage", "500 40px Figtree", "800 40px Figtree"].map(function (f) { return document.fonts.load(f); })).catch(function () {}) : Promise.resolve());
    return letras.then(function () { return logo || imagem("logo-arte.svg").then(function (i) { logo = i; }, function () {}); });
  }
  function quebrar(g, t, larg) {
    var ls = [];
    String(t || "").split("\n").forEach(function (par) {
      var l = "";
      par.split(/\s+/).forEach(function (w) { var n = l ? l + " " + w : w; if (l && g.measureText(n).width > larg) { ls.push(l); l = w; } else l = n; });
      if (l) ls.push(l);
    });
    return ls;
  }
  function caber(g, t, peso, fam, maior, menor, larg, linhas) {
    for (var s = maior; ; s -= 4) {
      g.font = peso + " " + s + "px " + fam + ", sans-serif";
      var ls = quebrar(g, t, larg);
      if (s <= menor || (ls.length <= linhas && ls.every(function (l) { return g.measureText(l).width <= larg; }))) return { ls: ls, s: s };
    }
  }
  function desenhar(tela, a, formato, foto) {
    var L = 1080, story = formato === "story", A = story ? 1920 : 1350, g = tela.getContext("2d"), m = 72, larg = L - 2 * m;
    tela.width = L; tela.height = A;
    g.fillStyle = "#0a2463"; g.fillRect(0, 0, L, A);
    var temFoto = !!foto && a.modelo !== "frase", so = !temFoto, ouro = "#ffcc29", pe = story ? 250 : 64, hl = 150, blocos = [], alt = 0;
    g.textBaseline = "alphabetic"; g.textAlign = "left";
    function bloco(t, peso, fam, maior, menor, linhas, cor, entre, antes) {
      if (!String(t || "").trim()) return;
      var c = caber(g, t, peso, fam, maior, menor, larg, linhas); antes = blocos.length ? antes : 0;
      blocos.push({ c: c, f: peso + " " + c.s + "px " + fam + ", sans-serif", cor: cor, e: entre, antes: antes });
      alt += c.ls.length * c.s * entre + antes;
    }
    if (a.modelo === "numero") bloco(a.numero, 800, "Bricolage", so ? 230 : 170, 80, 1, ouro, 1, 0);
    bloco(a.titulo, 800, "Bricolage", so ? (a.modelo === "numero" ? 84 : 132) : 84, 44, so ? 6 : 3, "#ffffff", 1.06, 24);
    bloco(a.texto, 500, "Figtree", so ? 48 : 40, 30, so ? 5 : 3, "#dbe6fb", 1.32, 22);
    var selo = String(a.chapeu || "").trim(), cima = selo ? 74 : 52, painel = Math.round(A - pe - hl - 34 - alt - cima);
    if (temFoto) {
      painel = Math.min(painel, Math.round(A * .7));
      var e = Math.max(L / foto.naturalWidth, painel / foto.naturalHeight), w = foto.naturalWidth * e, h = foto.naturalHeight * e;
      g.save(); g.beginPath(); g.rect(0, 0, L, painel); g.clip();
      g.drawImage(foto, (L - w) * (a.lado == null ? 50 : +a.lado) / 100, (painel - h) * (a.foco == null ? 30 : +a.foco) / 100, w, h); g.restore();
      g.fillStyle = a.modelo === "cuidado" ? ouro : "#07813b"; g.fillRect(0, painel, L, 14);
    } else painel = Math.round((A - pe - hl - 34 - alt - cima) / 2);
    if (selo) {
      g.font = "800 34px Figtree, sans-serif";
      var ws = g.measureText(selo).width + 48, ys = painel - 24;
      g.fillStyle = ouro; g.beginPath(); if (g.roundRect) g.roundRect(m, ys, ws, 62, 10); else g.rect(m, ys, ws, 62); g.fill();
      g.fillStyle = "#0a2463"; g.fillText(selo, m + 24, ys + 43);
    }
    var y = painel + cima;
    blocos.forEach(function (b) {
      y += b.antes; g.font = b.f; g.fillStyle = b.cor;
      b.c.ls.forEach(function (l) { g.fillText(l, m, y + b.c.s * .82); y += b.c.s * b.e; });
    });
    if (logo) { var wl = hl * logo.naturalWidth / logo.naturalHeight; g.drawImage(logo, L - m - wl, A - pe - hl, wl, hl); }
    if (a.rodape) { g.font = "500 28px Figtree, sans-serif"; g.fillStyle = "#a9bde4"; g.fillText(String(a.rodape).slice(0, 52), m, A - pe - 12); }
  }
  function emJpg(c) { return new Promise(function (ok, no) { c.toBlob(function (b) { if (b) ok(b); else no(new Error("Não consegui fazer a imagem.")); }, "image/jpeg", .9); }); }
  // foto do celular: vira JPG no tamanho e na proporção que o Instagram aceita, sem cortar ninguém
  function arrumarFoto(arq, formato) {
    var u = URL.createObjectURL(arq);
    return imagem(u).then(function (i) {
      var e = Math.min(1, 1440 / i.naturalWidth, 1920 / i.naturalHeight), w = Math.round(i.naturalWidth * e), h = Math.round(i.naturalHeight * e), L = w, A = h;
      var min = formato === "story" ? .5625 : .8, max = formato === "story" ? .5625 : 1.91;
      if (formato !== "livre") { if (w / h < min) L = Math.ceil(h * min); else if (w / h > max) A = Math.ceil(w / max); }
      var c = document.createElement("canvas"); c.width = L; c.height = A;
      var g = c.getContext("2d"); g.fillStyle = "#0a2463"; g.fillRect(0, 0, L, A); g.drawImage(i, (L - w) / 2, (A - h) / 2, w, h);
      URL.revokeObjectURL(u); return emJpg(c);
    });
  }
  window.MarcaoArte = { conferir: conferir, legenda: legenda, imagem: imagem, preparar: preparar, desenhar: desenhar, emJpg: emJpg, arrumarFoto: arrumarFoto };
})();
