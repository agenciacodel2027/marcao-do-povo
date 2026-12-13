/* Trocar as cores do site e ver na hora. Só aparece para o Marcão: no computador dele ou logado no painel.
   Cada cor de fundo já traz a cor do título, do destaque e do botão (estilo.css, [data-tom]), por isso tudo combina. */
(function () {
  "use strict";
  var TONS = [["noite", "Noite", "#050e22"], ["escuro", "Azul escuro", "#0a2463"], ["azul", "Azul", "#123a8f"], ["verde", "Verde", "#066b34"], ["amarelo", "Amarelo", "#ffcc29"], ["gelo", "Gelo", "#e6edf8"], ["branco", "Branco", "#ffffff"]];
  var PARTES = [["inicio", "Abertura"], ["guia", "O que te trouxe aqui"], ["capitulos", "A caminhada"], ["lutas", "As lutas"], ["quem", "Quem é"], ["historia", "A história"], ["album", "Álbum"], ["videos", "Vídeos"], ["eusoupovo", "Eu sou povo"], ["reconhece", "Quem reconhece"], ["time", "Entre pro time"], ["canal", "Fala comigo"], ["rodape", "Rodapé"]];
  var SKINS = {
    "Aprovada": "escuro branco escuro escuro branco azul gelo escuro amarelo branco verde escuro escuro",
    "Azul e branco": "azul branco azul azul branco azul gelo escuro branco gelo azul branco escuro",
    "Branca": "branco gelo branco gelo branco azul gelo branco amarelo branco azul gelo escuro",
    "Noite": "noite escuro noite noite escuro noite escuro noite amarelo escuro verde noite noite",
    "Verde e amarela": "verde branco verde verde branco amarelo branco verde amarelo branco azul verde verde"
  };
  var cor = {}; TONS.forEach(function (t) { cor[t[0]] = t; });
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; if (t === "button") e.type = "button"; return e; }
  function doSkin(n) { var v = SKINS[n].split(" "), o = {}; PARTES.forEach(function (p, i) { o[p[0]] = v[i]; }); return o; }
  function igual(a, b) { return PARTES.every(function (p) { return a[p[0]] === b[p[0]]; }); }

  window.MarcaoCores = function (salvas, aplicar) {
    var atual = Object.assign(doSkin("Aprovada"), salvas), noSite = Object.assign({}, atual);
    try { Object.assign(atual, JSON.parse(localStorage.getItem("marcao_cores") || "{}")); } catch (e) {}
    var abre = el("button", "cores-abre", "Mudar cores"), caixa = el("aside", "cores"); caixa.hidden = true; caixa.setAttribute("aria-label", "Mudar as cores do site");
    var topo = el("div", "cores-topo"), fecha = el("button", "cores-fecha", "Fechar"); topo.appendChild(el("strong", "", "Cores do site")); topo.appendChild(fecha); caixa.appendChild(topo);
    var rola = el("div", "cores-rola"); caixa.appendChild(rola);
    rola.appendChild(el("p", "cores-dica", "Escolha uma combinação pronta ou mude parte por parte. A letra se ajusta sozinha."));
    var lista = el("div", "cores-skins"); rola.appendChild(lista);
    Object.keys(SKINS).forEach(function (n) {
      var b = el("button", "cores-skin"), f = el("span", "cores-fita"), s = doSkin(n); b.dataset.skin = n;
      PARTES.forEach(function (p) { var i = el("i"); i.style.background = cor[s[p[0]]][2]; f.appendChild(i); });
      b.appendChild(f); b.appendChild(el("span", "", n));
      b.addEventListener("click", function () { atual = doSkin(n); mudou(); }); lista.appendChild(b);
    });
    PARTES.forEach(function (p) {
      var l = el("div", "cores-parte"), nome = el("button", "cores-nome", p[1]), bs = el("div", "cores-bolas"); bs.setAttribute("role", "group"); bs.setAttribute("aria-label", "Cor de: " + p[1]);
      function vai() { var a = document.getElementById(p[0]); if (a) scrollTo({ top: a.getBoundingClientRect().top + scrollY - (p[0] === "inicio" ? 0 : 60), behavior: "smooth" }); }
      nome.addEventListener("click", vai);
      TONS.forEach(function (t) {
        var b = el("button", "cores-bola"); b.style.background = t[2]; b.title = t[1]; b.setAttribute("aria-label", t[1]); b.dataset.parte = p[0]; b.dataset.tom = ""; b.removeAttribute("data-tom"); b.dataset.cor = t[0];
        b.addEventListener("click", function () { atual[p[0]] = t[0]; mudou(); vai(); }); bs.appendChild(b);
      });
      l.appendChild(nome); l.appendChild(bs); rola.appendChild(l);
    });
    var pe = el("div", "cores-pe"), salva = el("button", "cores-salva", "Salvar no site"), volta = el("button", "cores-volta", "Desfazer"), aviso = el("p", "cores-aviso"); aviso.setAttribute("role", "status");
    pe.appendChild(salva); pe.appendChild(volta); pe.appendChild(aviso); caixa.appendChild(pe);
    document.body.appendChild(abre); document.body.appendChild(caixa);

    function pinta() {
      aplicar(atual);
      caixa.querySelectorAll(".cores-bola").forEach(function (b) { b.setAttribute("aria-pressed", String(atual[b.dataset.parte] === b.dataset.cor)); });
      caixa.querySelectorAll(".cores-skin").forEach(function (b) { b.setAttribute("aria-pressed", String(igual(atual, doSkin(b.dataset.skin)))); });
      var ig = igual(atual, noSite); salva.disabled = ig; volta.disabled = ig;
    }
    function mudou() {
      aviso.textContent = "";
      try { if (igual(atual, noSite)) localStorage.removeItem("marcao_cores"); else localStorage.setItem("marcao_cores", JSON.stringify(atual)); } catch (e) {}
      pinta(); if (!igual(atual, noSite)) aviso.textContent = "Só você está vendo. Para valer, salve.";
    }
    function mostra(v) { caixa.hidden = !v; abre.hidden = v; document.documentElement.classList.toggle("com-cores", v); (v ? fecha : abre).focus(); }
    abre.addEventListener("click", function () { mostra(true); }); fecha.addEventListener("click", function () { mostra(false); });
    caixa.addEventListener("keydown", function (e) { if (e.key === "Escape") mostra(false); });
    volta.addEventListener("click", function () { atual = Object.assign({}, noSite); mudou(); });
    salva.addEventListener("click", function () {
      salva.disabled = true; aviso.textContent = "Salvando...";
      (window.MarcaoPainel ? window.MarcaoPainel.api("GET", "api/conteudo") : fetch("dados/conteudo.json", { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.json(); })).then(function (c) {
        c.cores = Object.assign({}, atual);
        if (window.MarcaoPainel) return window.MarcaoPainel.api("POST", "api/conteudo", c); return fetch("api/conteudo", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(c) });
      }).then(function (r) {
        if (r.ok) { noSite = Object.assign({}, atual); mudou(); aviso.textContent = "Salvo! O site já mudou para todo mundo."; return; }
        salva.disabled = false;
        if (r.status === 401 || r.status === 403) { aviso.textContent = "Para salvar, entre no painel com a sua senha e volte aqui. "; var a = el("a", "", "Abrir o painel"); a.href = "painel/"; a.target = "_blank"; aviso.appendChild(a); }
        else aviso.textContent = "Não consegui salvar. Tente de novo.";
      }).catch(function () { salva.disabled = false; aviso.textContent = "Não consegui salvar. Confira se o servidor do site está aberto."; });
    });
    pinta();
  };
})();
