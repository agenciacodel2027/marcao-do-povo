/* Marcão do Povo · site v10
   Lê /dados/conteudo.json (o que o painel edita) e monta a página.
   Todo texto entra por textContent (nunca innerHTML com dado do painel). */
(function () {
  "use strict";
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var SVGNS = "http://www.w3.org/2000/svg";
  var calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function el(tag, cls, texto) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (texto != null) e.textContent = String(texto);
    return e;
  }
  function icone(nome, cls) {
    var s = document.createElementNS(SVGNS, "svg");
    s.setAttribute("aria-hidden", "true");
    if (cls) s.setAttribute("class", cls);
    if (nome === "chapeu") s.setAttribute("viewBox", "0 0 100 60");
    var u = document.createElementNS(SVGNS, "use");
    u.setAttribute("href", "#i-" + nome);
    s.appendChild(u);
    return s;
  }
  // só aceita link http(s), mailto/tel, âncora ou caminho do próprio site
  function url(v) {
    v = String(v || "").trim();
    if (!v) return "";
    if (/^(https?:|mailto:|tel:)/i.test(v)) return v;
    if (/^[a-z][a-z0-9+.-]*:/i.test(v) || v.indexOf("//") === 0) return "";
    return v;
  }
  function externo(u) { return /^https?:/i.test(u); }
  // ponto da foto que não pode ser cortado (ex.: "50% 90%")
  function foco(im, v) { if (/^\d{1,3}% \d{1,3}%$/.test(v || "")) im.style.objectPosition = v; }
  function pega(obj, caminho) {
    return caminho.split(".").reduce(function (o, k) { return o == null ? o : o[k]; }, obj);
  }
  function link(a, destino) {
    a.href = destino;
    if (externo(destino)) { a.target = "_blank"; a.rel = "noopener"; }
  }
  function imagem(src, alt, cls) {
    var im = el("img", cls || ""); im.src = url(src); im.alt = alt || ""; im.loading = "lazy"; im.decoding = "async";
    return im;
  }

  // frase em duas cores: o que estiver entre *asteriscos* fica dourado; sem asterisco, a última frase
  function realce(n, texto) {
    texto = String(texto || ""); n.textContent = "";
    var m = texto.match(/^([^*]*)\*([^*]+)\*(.*)$/);
    if (!m) { var p = texto.match(/^(.+[.!?])\s+([^.!?]+[.!?])$/); if (p) m = [0, p[1] + " ", p[2], ""]; }
    if (!m) { n.textContent = texto; return n; }
    n.appendChild(document.createTextNode(m[1])); n.appendChild(el("em", "ouro", m[2])); n.appendChild(document.createTextNode(m[3]));
    return n;
  }
  function guarda(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} return null; }

  // ---------- som: assinatura + música ----------
  var assinatura = $("#assinatura");
  var musica = new Audio();
  musica.preload = "none"; musica.volume = 0.5;
  var musicaBtn = $("#musicaBtn");
  // lista de músicas: acaba uma, começa a outra; depois da última volta para a primeira
  var fila = [], nFila = 0, erros = 0;
  function poeMusica(i) { nFila = (i + fila.length) % fila.length; musica.src = fila[nFila]; }
  function proxima() {
    if (!fila.length) return;
    if (fundo) { fundo = false; musica.loop = false; musica.volume = VOL_NORMAL; }
    poeMusica(nFila + 1);
    var p = musica.play(); if (p && p.catch) p.catch(function () {});
  }
  musica.addEventListener("playing", function () { erros = 0; });
  musica.addEventListener("ended", proxima);
  musica.addEventListener("error", function () { if (musicaBtn.classList.contains("tocando") && ++erros < fila.length) proxima(); });
  function tocarAssinatura(botao) {
    if (!assinatura) return;
    try {
      assinatura.currentTime = 0;
      var p = assinatura.play();
      if (botao) { botao.classList.add("tocando"); setTimeout(function () { botao.classList.remove("tocando"); }, 3300); }
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }
  // trilha de fundo: a viola da marca fica rodando baixinho, sem parar, até a pessoa desligar
  var VOL_FUNDO = .14, VOL_NORMAL = .5, fundo = false;
  function botaoMusica(on) {
    musicaBtn.classList.toggle("tocando", on);
    musicaBtn.setAttribute("aria-pressed", String(on));
    if (musicaProx) musicaProx.hidden = !on || fila.length < 2;
    $(".rot-musica").textContent = on ? "Parar a música" : "Ouvir a música";
  }
  function tocarFundo() {
    if (!fila.length || !musica.paused || guarda("marcao_fundo_off")) return;
    fundo = true; poeMusica(0); musica.loop = true; musica.volume = VOL_FUNDO;
    var p = musica.play(); if (p && p.catch) p.catch(function () { fundo = false; musica.loop = false; botaoMusica(false); });
    botaoMusica(true);
  }
  function alternarMusica() {
    if (!musica.src) return;
    if (musica.paused) {
      if (assinatura) assinatura.pause();
      fundo = false; musica.loop = false; musica.volume = VOL_NORMAL;
      var p = musica.play(); if (p && p.catch) p.catch(function () {});
      botaoMusica(true);
    } else {
      if (fundo) guarda("marcao_fundo_off", "1"); // desligou o fundo: não volta sozinho nesta visita
      musica.pause(); fundo = false; musica.loop = false;
      botaoMusica(false);
    }
  }
  musicaBtn.addEventListener("click", alternarMusica);
  // identidade sonora na abertura: a assinatura toca uma vez por visita.
  // O navegador só deixa tocar som depois que a pessoa toca na página; se ele bloquear, toca no primeiro toque ou clique.
  (function () {
    if (!assinatura || guarda("marcao_abertura_som")) return;
    var feito = false;
    function sai() { feito = true; guarda("marcao_abertura_som", "1"); ["pointerdown", "keydown"].forEach(function (ev) { removeEventListener(ev, noToque, true); }); }
    function noToque(e) {
      if (feito) return;
      var t = e.target && e.target.closest ? e.target.closest("#musicaBtn, #musicaProx, #marca, #somBtn, .cena-botoes, video, audio") : null;
      if (t) { sai(); return; } // a pessoa já escolheu outro som: não embola
      sai(); tocarAssinatura();
    }
    ["pointerdown", "keydown"].forEach(function (ev) { addEventListener(ev, noToque, true); });
    assinatura.addEventListener("ended", function () { if (feito) setTimeout(tocarFundo, 600); }, { once: true });
    try {
      var p = assinatura.play();
      if (p && p.then) p.then(sai).catch(function () { assinatura.currentTime = 0; });
    } catch (e) {}
  })();
  // passar para a próxima música (só aparece enquanto toca)
  var musicaProx = $("#musicaProx");
  if (musicaProx) musicaProx.addEventListener("click", proxima);
  // vídeo com som pausa a música (não embola)
  document.addEventListener("play", function (e) {
    if (e.target.tagName === "VIDEO" && !e.target.muted && !musica.paused) alternarMusica();
  }, true);

  // ---------- acessibilidade (lembra a escolha) ----------
  var raiz = document.documentElement;
  var pref = {};
  try { pref = JSON.parse(localStorage.getItem("marcao_acess") || "{}"); } catch (e) {}
  function aplicarAcess() {
    raiz.classList.toggle("contraste", !!pref.contraste);
    raiz.style.setProperty("--escala", String(pref.escala || 1));
    $("#btContraste").setAttribute("aria-pressed", String(!!pref.contraste));
    try { localStorage.setItem("marcao_acess", JSON.stringify(pref)); } catch (e) {}
  }
  $("#btContraste").addEventListener("click", function () { pref.contraste = !pref.contraste; aplicarAcess(); });
  $("#btMais").addEventListener("click", function () { pref.escala = Math.min(1.4, (pref.escala || 1) + 0.1); aplicarAcess(); });
  $("#btMenos").addEventListener("click", function () { pref.escala = Math.max(0.9, (pref.escala || 1) - 0.1); aplicarAcess(); });
  aplicarAcess();

  // saudação: muda com a hora e reconhece quem já veio (fica só no aparelho da pessoa)
  var h = new Date().getHours(), jaVeio = false;
  try { jaVeio = !!localStorage.getItem("marcao_visita"); localStorage.setItem("marcao_visita", "1"); } catch (e) {}
  $("#saudacao").textContent = (h < 5 ? "Boa noite" : h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite") + (jaVeio ? "! Que bom te ver de novo." : "! Que bom que você veio.");

  // menu do celular
  var menu = $("#menu"), menuBtn = $("#menuBtn");
  menuBtn.addEventListener("click", function () {
    var ab = menu.classList.toggle("aberto");
    document.body.classList.toggle("menu-aberto", ab);
    menuBtn.setAttribute("aria-expanded", String(ab));
    menuBtn.setAttribute("aria-label", ab ? "Fechar o menu" : "Abrir o menu");
    menuBtn.querySelector("use").setAttribute("href", ab ? "#i-fechar" : "#i-menu");
  });
  menu.addEventListener("click", function (e) {
    if (e.target.tagName === "A" && menu.classList.contains("aberto")) menuBtn.click();
  });

  addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("aberto")) { menuBtn.click(); menuBtn.focus(); } });
  addEventListener("resize", function () { if (innerWidth > 1020 && menu.classList.contains("aberto")) menuBtn.click(); });

  // barra de leitura + item do menu da seção atual
  var prog = $("#progresso");
  var linksMenu = Array.prototype.slice.call(menu.querySelectorAll("a[href^='#']"));
  var topoEl = $(".topo"), flut = $(".flutua"), paralaxe = [], rolando = false;
  function aoRolar() {
    rolando = false;
    var y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    prog.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    topoEl.classList.toggle("preso", y > innerHeight * 0.6);
    flut.classList.toggle("na-abertura", y < innerHeight * 0.5);
    // fotos grandes andam um pouco mais devagar que o texto
    if (!calmo) paralaxe.forEach(function (im) {
      var r = im.parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      if (im.parentNode.classList.contains("inteira")) return; // foto recortada fica parada: o efeito cortava o chapéu
      var k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; // -1 a 1
      im.style.transform = "translateY(" + (-5 + Math.max(-1, Math.min(1, k)) * -5).toFixed(2) + "%)";
    });
  }
  function pedeRolar() { if (!rolando) { rolando = true; requestAnimationFrame(aoRolar); } }
  addEventListener("scroll", pedeRolar, { passive: true });
  addEventListener("resize", pedeRolar);
  if ("IntersectionObserver" in window) {
    var obsMenu = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        linksMenu.forEach(function (a) { a.classList.toggle("ativo", a.getAttribute("href") === "#" + e.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    linksMenu.forEach(function (a) { var s = document.getElementById(a.getAttribute("href").slice(1)); if (s) obsMenu.observe(s); });
    obsMenu.observe($("#inicio")); // no topo, nenhum item fica marcado
  }

  // janela da foto grande (álbum)
  var janela = $("#janela");
  $("#fechaJanela").addEventListener("click", function () { janela.close(); });
  janela.addEventListener("click", function (e) { if (e.target === janela) janela.close(); });

  // ---------- montar a página ----------
  function montar(c) {
    document.querySelectorAll("[data-t]").forEach(function (n) {
      var v = pega(c, n.getAttribute("data-t"));
      if (n.tagName === "H2") realce(n, v); else n.textContent = v == null ? "" : String(v);
    });

    // música
    logoViva(c.marca || {});
    fila = ["musica", "musica2", "musica3", "musica4", "musica5", "musica6"].map(function (k) { return c.marca && c.marca[k]; }).map(function (m) { return m && url(m); }).filter(Boolean);
    if (fila.length) poeMusica(0); else musicaBtn.hidden = true;

    montarTopo((c.banners || [])[0], c.marca || {});
    montarGuia(c); montarCapitulos(c.capitulos || []);

    // faixa de bordões
    var faixa = $("#faixa");
    var bord = (c.marca && c.marca.bordoes) || [];
    if (c.marca && c.marca.slogan) bord = [c.marca.slogan].concat(bord);
    for (var r = 0; r < 4; r++) bord.forEach(function (b) { faixa.appendChild(el("span", "", b)); });

    // lutas: a primeira grande, as outras embaixo
    var itens = (c.lutas && c.lutas.itens) || [];
    itens.forEach(function (l) {
      var destino = url(l.link);
      var art = el("article", "luta revela");
      if (l.foto) { var lf = el("div", "luta-foto"); lf.appendChild(imagem(l.foto, l.rodovia)); art.appendChild(lf); }
      var tx = el("div");
      tx.appendChild(el("span", "luta-tag", l.rodovia));
      tx.appendChild(el("h3", "", l.numero));
      tx.appendChild(el("p", "", l.texto));
      if (l.obs) tx.appendChild(el("p", "obs", l.obs));
      if (destino) { var a = el("a", "leia", "Saiba mais "); link(a, destino); a.appendChild(icone("seta")); tx.appendChild(a); }
      art.appendChild(tx);
      $("#notGrandes").appendChild(art);
    });
    if (!itens.length) $("#lutas").hidden = true;

    // números
    var nums = $("#nums");
    (c.numeros || []).forEach(function (n) {
      var box = el("div", "num revela");
      var val = el("strong", "num-valor");
      if (n.prefixo) val.appendChild(el("small", "", n.prefixo));
      var conta = el("span", "conta", n.valor);
      conta.dataset.alvo = n.valor;
      val.appendChild(conta);
      if (n.sufixo) val.appendChild(el("small", "", n.sufixo));
      box.appendChild(val);
      box.appendChild(el("span", "num-rotulo", n.rotulo));
      nums.appendChild(box);
    });
    if (!nums.children.length) nums.hidden = true;

    // quem é (a foto do item, se tiver, aparece junto)
    ((c.valores && c.valores.itens) || []).forEach(function (v) {
      var b = el("article", "quem-item revela");
      if (url(v.foto)) b.appendChild(imagem(v.foto, v.titulo));
      b.appendChild(el("h3", "", v.titulo));
      b.appendChild(el("p", "", v.texto));
      $("#quemLista").appendChild(b);
    });

    // historia
    var hi = c.historia || {};
    var hf = $("#histFoto");
    if (hi.foto) hf.src = url(hi.foto);
    var ht = $("#histTexto");
    // mostra o começo; o resto abre quando a pessoa quiser
    var paras = hi.paragrafos || [], mais = null;
    paras.forEach(function (p, i) {
      if (i === 2 && paras.length > 3) { mais = el("details", "mais"); mais.appendChild(el("summary", "", "Ler a história inteira")); ht.appendChild(mais); }
      (mais || ht).appendChild(el("p", "", p));
    });
    var marcos = $("#marcos");
    (hi.marcos || []).forEach(function (m) {
      var box = el("div", "marco revela");
      box.appendChild(el("b", "", m.titulo));
      box.appendChild(el("span", "", m.texto));
      marcos.appendChild(box);
    });

    // álbum da vida (filtro por fase, clique abre grande)
    var ag = $("#albumGrade"), af = $("#albumFiltros");
    var fotosAlb = ((c.album && c.album.fotos) || []).filter(function (f) { return f && url(f.foto); });
    var fases = [];
    fotosAlb.forEach(function (f) {
      if (f.fase && fases.indexOf(f.fase) < 0) fases.push(f.fase);
      var fig = el("button", "alb revela"); fig.type = "button"; fig.dataset.fase = f.fase || "";
      var im = el("img"); im.src = url(f.foto); im.alt = f.legenda || "Foto do Marcão"; im.loading = "lazy"; im.decoding = "async";
      fig.appendChild(im);
      if (f.legenda) fig.appendChild(el("span", "alb-leg", f.legenda));
      fig.setAttribute("aria-label", "Ver foto grande: " + (f.legenda || "foto"));
      fig.addEventListener("click", function () {
        var corpo = $("#janelaCorpo"); corpo.textContent = "";
        var g = el("img", "foto-grande"); g.src = url(f.foto); g.alt = f.legenda || ""; corpo.appendChild(g);
        if (f.legenda) corpo.appendChild(el("p", "foto-grande-leg", f.legenda));
        janela.showModal();
      });
      ag.appendChild(fig);
    });
    if (!fotosAlb.length) $("#album").hidden = true;
    else if (fases.length > 1) {
      ["Tudo"].concat(fases).forEach(function (fa, i) {
        var b = el("button", "chip", fa); b.type = "button"; b.setAttribute("aria-pressed", String(i === 0));
        b.addEventListener("click", function () {
          af.querySelectorAll(".chip").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
          ag.querySelectorAll(".alb").forEach(function (x) { x.hidden = !(i === 0 || x.dataset.fase === fa); });
        });
        af.appendChild(b);
      });
    }

    // entre pro time
    var tm = c.time || {};
    var tg = $("#timeGrupo");
    if (tg && /^https:\/\/chat\.whatsapp\.com\/[\w-]+$/.test(tm.grupo_link || "")) { tg.href = tm.grupo_link; $("#timeGrupoNome").textContent = "Entrar no grupo " + (tm.grupo_nome || ""); tg.hidden = false; }
    var to = $("#timeOpcoes");
    (tm.opcoes || []).forEach(function (o) {
      var l = el("label", "check"); var cb = el("input"); cb.type = "checkbox"; cb.name = "ajuda"; cb.value = o;
      l.appendChild(cb); l.appendChild(document.createTextNode(" " + o)); to.appendChild(l);
    });
    if (!to.children.length) to.closest("fieldset").hidden = true;
    if (tm.ativo === false) { $("#time").hidden = true; document.querySelectorAll(".nav-time").forEach(function (n) { n.hidden = true; });
    var semForm = ca.formulario_ativo === false; }

    // vídeos (um de cada vez)
    var reels = $("#reels");
    ((c.videos && c.videos.itens) || []).forEach(function (vi) {
      if (!vi.arquivo) return;
      var box = el("div", "reel revela");
      var vd = el("video");
      vd.preload = "none"; vd.playsInline = true; vd.setAttribute("playsinline", "");
      vd.src = url(vi.arquivo);
      if (vi.capa) vd.poster = url(vi.capa);
      if (vi.reserva) { // se o arquivo principal (ex.: 1080 guardado fora) não abrir neste aparelho, toca a versão leve
        vd.addEventListener("error", function troca() {
          vd.removeEventListener("error", troca);
          var tocava = vd.controls; vd.src = url(vi.reserva);
          if (tocava) { var pr = vd.play(); if (pr && pr.catch) pr.catch(function () {}); }
        });
      }
      var bt = el("button", "play"); bt.type = "button";
      bt.setAttribute("aria-label", "Assistir: " + (vi.titulo || "vídeo"));
      var bolha = el("span", "bolha"); bolha.appendChild(icone("play")); bt.appendChild(bolha);
      box.appendChild(vd); box.appendChild(bt);
      box.appendChild(el("span", "reel-titulo", vi.titulo));
      bt.addEventListener("click", function () {
        reels.querySelectorAll("video").forEach(function (o) { if (o !== vd) o.pause(); });
        vd.controls = true; var pr = vd.play(); if (pr && pr.catch) pr.catch(function () {});
      });
      vd.addEventListener("play", function () { box.classList.add("tocando"); });
      vd.addEventListener("pause", function () { box.classList.remove("tocando"); });
      vd.addEventListener("ended", function () { box.classList.remove("tocando"); vd.controls = false; });
      reels.appendChild(box);
    });
    if (!reels.children.length) reels.closest("section").hidden = true;

    // quem reconhece
    var cits = $("#cits");
    ((c.reconhece && c.reconhece.itens) || []).forEach(function (q) {
      if (q.mostrar === false) return;
      var box = el("figure", "cit revela" + (q.tipo === "mocao" ? " mocao" : ""));
      if (url(q.foto)) { box.classList.add("com-retrato"); var qi = imagem(q.foto, q.foto_alt || "Marcão com " + q.autor); foco(qi, q.foco); box.appendChild(qi); }
      if (q.tipo === "mocao") box.appendChild(el("span", "tag", "Moção de aplauso"));
      box.appendChild(el("blockquote", "", q.texto));
      var cite = el("cite");
      cite.appendChild(el("b", "", q.autor));
      if (q.cargo) cite.appendChild(document.createTextNode(q.cargo));
      box.appendChild(cite);
      cits.appendChild(box);
    });
    if (!cits.children.length) cits.closest("section").hidden = true;

    // canal
    var ca = c.canal || {};
    if (ca.foto) { $("#canalFoto").src = url(ca.foto); foco($("#canalFoto"), ca.foco); }
    var zapNum = String(ca.whatsapp || "").replace(/\D/g, "");
    if (zapNum) {
      if (zapNum.length <= 11) zapNum = "55" + zapNum;
      zapDele = zapNum;
      var zapUrl = "https://wa.me/" + zapNum + "?text=" + encodeURIComponent(ca.mensagem_whatsapp || "");
      link($("#btnZap"), zapUrl); $("#btnZap").hidden = false;
      link($("#flutuaZap"), zapUrl); $("#flutuaZap use").setAttribute("href", "#i-whatsapp");
    }
    var redes = c.redes || {};
    var insta = url(redes.instagram);
    if (insta) link($("#btnDm"), insta); else $("#btnDm").hidden = true;
    if (ca.formulario_ativo === false) $("#form").querySelectorAll("label, button[type=submit]").forEach(function (n) { n.hidden = true; });

    // redes (só as preenchidas), no rodapé
    var nomes = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", youtube: "YouTube", kwai: "Kwai", x: "X", canal_whatsapp: "Canal no WhatsApp" };
    var rod = $("#redesRodape");
    Object.keys(nomes).forEach(function (k) {
      var u = url(redes[k]);
      if (!u) return;
      var ic = k === "canal_whatsapp" ? "whatsapp" : k;
      var a = el("a"); link(a, u); a.appendChild(icone(ic)); a.appendChild(document.createTextNode(nomes[k])); rod.appendChild(a);
    });

    // cartões das redes, na parte de contato; as publicações do Instagram só carregam se a pessoa pedir
    var cart = $("#redesCartoes"), chama = { instagram: "Os vídeos do dia a dia", facebook: "Para acompanhar e comentar", tiktok: "Vídeo curto e direto", youtube: "Os vídeos completos", kwai: "Vídeo curto e direto", x: "Recado rápido", canal_whatsapp: "Receba tudo no seu zap" };
    Object.keys(nomes).forEach(function (k) {
      var u = url(redes[k]); if (!u) return;
      var a = el("a", "rede-cartao"), h = (u.match(/\.com\/@?([\w.]+)\/?$/) || [])[1], tx = el("span"); link(a, u); a.appendChild(icone(k === "canal_whatsapp" ? "whatsapp" : k));
      tx.appendChild(el("b", null, h && k !== "canal_whatsapp" ? "@" + h : nomes[k])); tx.appendChild(el("small", null, nomes[k] + ". " + chama[k])); a.appendChild(tx); cart.appendChild(a);
    });
    cart.hidden = !cart.children.length;
    var igNome = (insta.match(/instagram\.com\/([\w.]+)/) || [])[1], bPost = $("#verPosts");
    if (igNome) { bPost.hidden = false; bPost.addEventListener("click", function () { var f = el("iframe", "insta-posts"); f.title = "Últimas publicações no Instagram"; f.loading = "lazy"; f.src = "https://www.instagram.com/" + igNome + "/embed/"; bPost.replaceWith(f); }); }

    // assuntos do pedido (um toque e já diz do que se trata)
    (ca.assuntos || []).forEach(function (a) {
      var l = el("label"), r = el("input"); r.type = "radio"; r.name = "assunto"; r.value = a;
      l.appendChild(r); l.appendChild(document.createTextNode(a)); $("#assuntos").appendChild(l);
    });
    if (semForm || !$("#assuntos").children.length) $("#assuntoCaixa").hidden = true;

    // mandar para um amigo: usa o compartilhar do celular; no computador, abre o WhatsApp
    $("#btnCompartilhar").addEventListener("click", function () {
      var site = /^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname) && c.marca && c.marca.site ? "https://" + String(c.marca.site).replace(/^https?:\/\//, "") : location.origin + "/";
      var txt = "Olha a história do Marcão do Povo:";
      if (navigator.share) navigator.share({ title: document.title, text: txt, url: site }).catch(function () {});
      else window.open("https://wa.me/?text=" + encodeURIComponent(txt + " " + site), "_blank", "noopener");
    });

    ligarFormularios(); montarRetrato(c.retrato || {});
    $("#privTexto").textContent = (c.rodape && c.rodape.privacidade) || "";
    animar(); aoRolar();
  }

  // ---------- abertura: foto grande que se desmancha no fundo ----------
  function montarTopo(b, marca) {
    var sec = $("#inicio");
    if (!b) { sec.hidden = true; return; }
    var cena = el("div", "cena"), foto = el("div", "cena-foto" + (b.foto_inteira ? " inteira" : ""));
    if (b.fundo || (b.foto && !b.foto_inteira)) { var fundo = el("div", "cena-fundo"); fundo.style.backgroundImage = 'url("' + encodeURI(url(b.fundo || b.foto)).replace(/"/g, "") + '")'; cena.appendChild(fundo); } // foto recortada (foto_inteira) fica sobre o azul limpo, sem foto desfocada atrás (o Marcão achou marrom)
    if (b.video && !calmo) {
      var v = el("video"); v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true; v.setAttribute("playsinline", "");
      v.src = url(b.video); if (b.foto) v.poster = url(b.foto); v.setAttribute("aria-hidden", "true"); foto.appendChild(v);
    } else if (b.foto) {
      var im = imagem(b.foto, "Marcão do Povo sorrindo, de chapéu"); im.loading = "eager"; foto.appendChild(im); paralaxe.push(im);
    }
    cena.appendChild(foto);
    if (!calmo) { var cv = el("canvas", "poeira"); cv.setAttribute("aria-hidden", "true"); cena.appendChild(cv); poeira(cv); }
    var tx = el("div", "cena-texto wrap");
    if (b.etiqueta) tx.appendChild(el("p", "antes", b.etiqueta));
    var h1 = el("h1", "", (marca.nome || "Marcão") + " "); h1.appendChild(el("b", "", marca.sobrenome || "do Povo")); tx.appendChild(h1);
    if (b.titulo) tx.appendChild(realce(el("p", "cena-frase"), b.titulo));
    if (b.texto) tx.appendChild(el("p", "", b.texto));
    if (b.numero) {
      var nb = el("div", "banner-num"); nb.appendChild(el("strong", "", b.numero));
      if (b.numero_texto) nb.appendChild(el("span", "", b.numero_texto));
      tx.appendChild(nb);
    }
    var bts = el("div", "acoes"), destino = url(b.link);
    var t2 = el("a", "btn nav-time", "Entre pro time"); t2.href = "#time"; bts.appendChild(t2);
    if (destino) { var a = el("a", "btn btn-fio", b.botao || "Saiba mais"); link(a, destino); bts.appendChild(a); }
    tx.appendChild(bts);
    cena.appendChild(tx); sec.appendChild(cena);
  }

  // poeira da estrada no ar: poucos pontos, para quando sai da tela
  function poeira(cv) {
    var g = cv.getContext("2d"), L, A, pts = [], viva = false, dpr = Math.min(2, devicePixelRatio || 1);
    function mede() {
      L = cv.clientWidth; A = cv.clientHeight; cv.width = L * dpr; cv.height = A * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.min(70, Math.round(L * A / 16000)); pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * L, y: Math.random() * A, r: 0.6 + Math.random() * 2, v: 0.08 + Math.random() * 0.3, f: Math.random() * 6.3, a: 0.15 + Math.random() * 0.5 });
    }
    function quadro(t) {
      if (!viva) return;
      g.clearRect(0, 0, L, A);
      pts.forEach(function (p) {
        p.x += p.v; p.y -= p.v * 0.5; if (p.x > L + 4) p.x = -4; if (p.y < -4) p.y = A + 4;
        g.globalAlpha = p.a * (0.6 + 0.4 * Math.sin(t / 900 + p.f)); g.fillStyle = "#ffdf9a";
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.3); g.fill();
      });
      requestAnimationFrame(quadro);
    }
    if (!("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (es) {
      var v = es[es.length - 1].isIntersecting;
      if (v && !viva) { viva = true; mede(); requestAnimationFrame(quadro); } else if (!v) viva = false;
    }).observe(cv);
    addEventListener("resize", function () { if (viva) mede(); });
  }

  // ---------- "Eu sou povo": foto da pessoa com a marca. Tudo no aparelho dela. ----------
  // novidades: publicações que o Marcão aprovou no painel e o robô pôs no ar
  function montarNovidades(l) {
    l = (Array.isArray(l) ? l : []).filter(function (p) { return p && (p.texto || p.titulo); });
    if (!l.length) return;
    var g = $("#novGrade"), mais = $("#novMais"), n = 0;
    function leva() {
      l.slice(n, n + 3).forEach(function (p) {
        var c = el("article", "nov"), m = (p.midias || [])[0], u = m && url(m), d = /^(\d+)-(\d+)-(\d+)/.exec(p.data || "");
        if (u && /\.mp4$/.test(u)) { var v = el("video"); v.src = u; v.controls = true; v.preload = "metadata"; v.playsInline = true; c.appendChild(v); }
        else if (u) c.appendChild(imagem(u, p.titulo || "Publicação"));
        var t = el("div", "nov-texto");
        if (d) t.appendChild(el("p", "nov-data", d[3] + "/" + d[2] + "/" + d[1]));
        if (p.titulo) t.appendChild(el("h3", "", p.titulo));
        // só o começo da legenda: o resto a pessoa lê no Instagram
        var linhas = String(p.resumo || p.texto || "").split(/\n+/).filter(function (x) { return x.trim(); });
        if (linhas.length) t.appendChild(el("p", "nov-resumo", linhas.slice(0, 2).join(" ")));
        var ig = (p.links || {}).instagram, ir = /^https:\/\/(www\.)?instagram\.com\//.test(ig || "") ? ig : "https://www.instagram.com/omarcaobr/";
        var a = el("a", "nov-ig", "Ver no Instagram"); a.href = ir; a.target = "_blank"; a.rel = "noopener"; t.appendChild(a);
        c.appendChild(t); g.appendChild(c);
      });
      n += 3; mais.hidden = n >= l.length;
    }
    mais.addEventListener("click", leva); leva(); $("#novidades").hidden = false;
  }
  fetch("dados/publicacoes.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : []; }).then(montarNovidades).catch(function () {});

  function montarRetrato(r) {
    var tela = $("#retratoTela"), frases = r.frases || [];
    if (!frases.length || !tela.getContext || !window.Path2D) { $("#eusoupovo").hidden = true; return; }
    var g = tela.getContext("2d"), T = 1080, foto = null, frase = frases[0], zoom = 1, px = 0, py = 0, msg = $("#retratoMsg");
    var chapeu = [].map.call(document.querySelectorAll("#i-chapeu path"), function (p) { return new Path2D(p.getAttribute("d")); });
    function poeChapeu(x, y, larg, cor) {
      g.save(); g.translate(x, y); g.scale(larg / 100, larg / 100); g.fillStyle = cor;
      chapeu.forEach(function (p) { g.fill(p); }); g.restore();
    }
    function desenha() {
      g.fillStyle = "#0a2463"; g.fillRect(0, 0, T, T);
      if (foto) {
        var e = Math.max(T / foto.width, T / foto.height) * zoom, w = foto.width * e, a = foto.height * e;
        px = Math.max(T - w, Math.min(0, px)); py = Math.max(T - a, Math.min(0, py));
        g.drawImage(foto, px, py, w, a);
      } else {
        g.fillStyle = "#1b4db3"; g.beginPath(); g.arc(540, 480, 175, 0, 6.3); g.fill(); g.beginPath(); g.ellipse(540, 960, 360, 280, 0, 0, 6.3); g.fill();
        poeChapeu(270, 170, 540, "#ffcc29");
      }
      // moldura redonda, porque foto de perfil é cortada em círculo
      g.lineWidth = 44; g.strokeStyle = "#0a2463"; g.beginPath(); g.arc(540, 540, 518, 0, 6.3); g.stroke();
      g.lineWidth = 14; g.strokeStyle = "#ffcc29"; g.beginPath(); g.arc(540, 540, 489, 0, 6.3); g.stroke();
      // faixa com a frase
      g.save(); g.beginPath(); g.arc(540, 540, 482, 0, 6.3); g.clip();
      g.fillStyle = "#07813b"; g.fillRect(0, 806, T, 300);
      g.fillStyle = "#ffcc29"; g.fillRect(0, 798, T, 10); g.restore();
      var t = 92; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff";
      do { g.font = '800 ' + t + 'px Bricolage, "Segoe UI", sans-serif'; t -= 4; } while (g.measureText(frase).width > 610 && t > 40);
      g.fillText(frase, 540, 868);
      poeChapeu(482, 930, 116, "#ffcc29");
    }
    function botoes() {
      var caixa = $("#retratoFrases"); caixa.textContent = "";
      frases.forEach(function (f) {
        var b = el("button", "chip", f); b.type = "button"; b.setAttribute("aria-pressed", String(f === frase));
        b.addEventListener("click", function () { frase = f; caixa.querySelectorAll("button").forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); }); desenha(); });
        caixa.appendChild(b);
      });
    }
    $("#retratoArquivo").addEventListener("change", function () {
      var arq = this.files[0], im = new Image(); if (!arq) return;
      this.value = ""; msg.textContent = "";
      im.onload = function () {
        foto = im; zoom = 1; $("#retratoZoom").value = 1;
        var e = Math.max(T / im.width, T / im.height); px = (T - im.width * e) / 2; py = (T - im.height * e) / 2;
        desenha(); tela.classList.add("com-foto");
        $("#retratoRotulo").textContent = "Trocar a foto"; $("#retratoZoomCaixa").hidden = false; $("#retratoBaixar").hidden = false;
        $("#retratoMandar").hidden = !(navigator.canShare && navigator.canShare({ files: [new File([""], "a.jpg", { type: "image/jpeg" })] }));
      };
      im.onerror = function () { msg.className = "msg erro"; msg.textContent = "Não consegui abrir essa foto. Tente outra, em JPG ou PNG."; };
      im.src = URL.createObjectURL(arq);
    });
    $("#retratoZoom").addEventListener("input", function () {
      var novo = +this.value, k = novo / zoom; px = 540 - (540 - px) * k; py = 540 - (540 - py) * k; zoom = novo; desenha();
    });
    var pega = null;
    tela.addEventListener("pointerdown", function (e) { if (!foto) return; pega = [e.clientX, e.clientY]; tela.setPointerCapture(e.pointerId); });
    tela.addEventListener("pointermove", function (e) {
      if (!pega) return; var k = T / tela.clientWidth;
      px += (e.clientX - pega[0]) * k; py += (e.clientY - pega[1]) * k; pega = [e.clientX, e.clientY]; desenha();
    });
    ["pointerup", "pointercancel"].forEach(function (n) { tela.addEventListener(n, function () { pega = null; }); });
    $("#retratoBaixar").addEventListener("click", function () {
      tela.toBlob(function (b) {
        var a = el("a"); a.href = URL.createObjectURL(b); a.download = "eu-sou-povo.jpg"; document.body.appendChild(a); a.click(); a.remove();
        msg.className = "msg ok"; msg.textContent = "Pronto! A foto foi guardada. É só colocar no seu perfil.";
      }, "image/jpeg", 0.92);
    });
    $("#retratoMandar").addEventListener("click", function () {
      tela.toBlob(function (b) { navigator.share({ files: [new File([b], "eu-sou-povo.jpg", { type: "image/jpeg" })] }).catch(function () {}); }, "image/jpeg", 0.92);
    });
    botoes(); desenha();
    if (document.fonts && document.fonts.load) document.fonts.load("800 90px Bricolage").then(desenha, function () {});
  }

  // ---------- guia ----------
  function montarGuia(c) {
    var g = c.guia || {}, caixa = $("#guiaOpcoes");
    (g.opcoes || []).forEach(function (o) { var d = url(o.link); if (!d || !o.texto) return; var a = el("a"), ic = el("span", "guia-icone"); ic.appendChild(icone(o.icone || "seta")); a.appendChild(ic); a.appendChild(el("span", "", o.texto)); link(a, d); caixa.appendChild(a); });
    if (!caixa.children.length) $("#guia").hidden = true;
  }

  // ---------- capítulos com arte própria: a casa riscada, a carteira de trabalho e o mural de fotos ----------
  function svgEl(tag, at, pai) {
    var e = document.createElementNS(SVGNS, tag);
    Object.keys(at || {}).forEach(function (n) { e.setAttribute(n, at[n]); });
    if (pai) pai.appendChild(e);
    return e;
  }
  // carimbo redondo com letra em curva
  var nCarimbo = 0;
  function carimbo(volta, meio, baixo, cls) {
    var id = "volta" + (++nCarimbo), s = svgEl("svg", { viewBox: "0 0 200 200", "class": "carimbo " + (cls || ""), role: "img", "aria-label": volta + ": " + meio + " " + baixo });
    svgEl("path", { id: id, d: "M100 100m-74 0a74 74 0 1 1 148 0a74 74 0 1 1 -148 0", fill: "none" }, s);
    svgEl("circle", { cx: 100, cy: 100, r: 95, "class": "c1" }, s); svgEl("circle", { cx: 100, cy: 100, r: 64, "class": "c2" }, s);
    var t = svgEl("text", { "class": "volta" }, s), tp = svgEl("textPath", { href: "#" + id, textLength: 452, lengthAdjust: "spacing" }, t); tp.textContent = volta + " ◆ ";
    var u = svgEl("use", { href: "#i-chapeu", x: 68, y: 46, width: 64, height: 38 }, s); u.setAttribute("aria-hidden", "true");
    svgEl("text", { x: 100, y: 112, "class": "meio-c" }, s).textContent = meio;
    svgEl("text", { x: 100, y: 138, "class": "baixo-c" }, s).textContent = baixo;
    return s;
  }
  function retratinho(f, cls) {
    var b = el("figure", "antiga " + (cls || "")), im = imagem(f.foto, f.alt || f.legenda || ""); foco(im, f.foco); b.appendChild(im);
    if (f.legenda) b.appendChild(el("figcaption", "", f.legenda));
    if (f.credito) b.appendChild(el("small", "", f.credito));
    return b;
  }
  function capituloArte(k) {
    var art = el("article", "cap arte arte-" + k.arte + (k.arte === "familia" ? " arte-mural" : "")), w = el("div", "wrap"), tx = el("div", "cap-texto revela"), lado = el("div", "arte-lado revela");
    tx.appendChild(realce(el("h2"), k.titulo)); if (k.texto) tx.appendChild(el("p", "", k.texto));
    if (k.arte === "casa") {
      var d = window.MarcaoDesenhos && window.MarcaoDesenhos.casa, cena = d && window.MarcaoCena && window.MarcaoCena.criar(d);
      if (cena) {
        art.appendChild(cena.el);
        // de noite o capítulo escurece junto; no celular, a "câmera" acompanha a história
        cena.el.aoQuadro = function (noite, foco) {
          art.style.setProperty("--noite", noite.toFixed(3));
          var l = cena.el.clientWidth, v = art.clientWidth, x = l > v + 4 ? Math.max(v - l, Math.min(0, v / 2 - foco / 1200 * l)) : (v - l) / 2;
          cena.el.style.transform = "translateX(" + x.toFixed(1) + "px)";
        };
        if (calmo || !("IntersectionObserver" in window)) { cena.pular(11); window.addEventListener("load", function () { cena.pular(11); }); }
        else { requestAnimationFrame(function () { cena.pular(1); }); new IntersectionObserver(function (es) { if (es[es.length - 1].isIntersecting) cena.ligar(); else cena.desligar(); }).observe(cena.el); }
        window.MarcaoCenaViva = cena;
        var bts = el("div", "cena-botoes"), bS = el("button", "", "Ligar o som"), bP = el("button", "", "Pausar"); bS.type = bP.type = "button"; bS.setAttribute("aria-pressed", "false");
        function somCena(quer) { var on = cena.som(quer); if (on && !musica.paused) alternarMusica(); bS.textContent = on ? "Desligar o som" : "Ligar o som"; bS.setAttribute("aria-pressed", String(!!on)); }
        var mexeu = false; bS.addEventListener("click", function () { mexeu = true; somCena(!cena.comSom()); });
        musica.addEventListener("play", function () { mexeu = true; if (cena.comSom()) somCena(false); });
        // o navegador só libera som depois de um toque: o primeiro toque na página já deixa a cena sonora
        document.addEventListener("click", function primeiro(e) { document.removeEventListener("click", primeiro); if (!mexeu && !calmo && !bts.contains(e.target) && musica.paused && !e.target.closest("#musicaBtn")) { somCena(true); var r = cena.el.getBoundingClientRect(); if (r.bottom < 0 || r.top > window.innerHeight) cena.desligar(); } });
        bP.addEventListener("click", function () { bP.textContent = cena.pausar() ? "Continuar" : "Pausar"; });
        document.addEventListener("visibilitychange", function () { if (document.hidden) cena.desligar(); else if (art.getBoundingClientRect().bottom > 0 && art.getBoundingClientRect().top < window.innerHeight) cena.ligar(); });
        bts.appendChild(bS); if (!calmo) bts.appendChild(bP); if (!calmo) art.appendChild(bts);
      }
      if (url(k.foto)) lado.appendChild(retratinho(k));
      if (k.selo) lado.appendChild(carimbo(k.selo, k.selo_meio || "", k.selo_baixo || ""));
    } else if (k.arte === "carteira") {
      var c = k.carteira || {}, cad = el("div", "carteira"), p1 = el("div", "folha f1"), p2 = el("div", "folha f2");
      p1.appendChild(icone("chapeu", "folha-chapeu")); p1.appendChild(el("strong", "folha-tit", c.titulo || "Registro de quem trabalha"));
      var dl = el("dl"); (c.dados || []).forEach(function (x) { var par = String(x).split(":"), b = el("div"); b.appendChild(el("dt", "", par.shift())); b.appendChild(el("dd", "", par.join(":").trim())); dl.appendChild(b); }); p1.appendChild(dl);
      p2.appendChild(el("strong", "folha-tit", "Contratos de trabalho"));
      var ol = el("ol"); (c.registros || []).forEach(function (r) { var li = el("li"); li.appendChild(el("b", "", r.ano)); li.appendChild(el("span", "", r.texto)); ol.appendChild(li); }); p2.appendChild(ol);
      if (c.carimbo) p2.appendChild(carimbo(c.carimbo, c.carimbo_meio || "", c.carimbo_baixo || "", "verde"));
      cad.appendChild(p1); cad.appendChild(p2); lado.appendChild(cad);
      if (c.nota) lado.appendChild(el("p", "nota-arte", c.nota));
    } else (k.fotos || []).forEach(function (f) { if (url(f.foto)) lado.appendChild(retratinho(f)); });
    w.appendChild(tx); w.appendChild(lado); art.appendChild(w);
    if (k.arte === "casa" || k.arte === "familia") { w.insertBefore(lado, tx); }
    return art;
  }

  // ---------- capítulos ----------
  function montarCapitulos(lista) {
    var sec = $("#capitulos");
    lista.forEach(function (k) {
      if (k.arte === "casa" || k.arte === "carteira" || k.arte === "mural" || k.arte === "familia") { sec.appendChild(capituloArte(k)); return; }
      var antiga = k.estilo === "antiga" && url(k.foto);
      var art = el("article", "cap" + (url(k.foto) ? "" : " so-texto") + (antiga ? " retrato-antigo" : ""));
      if (url(k.foto) && !antiga) { var f = el("div", "cap-foto"), im = imagem(k.foto, k.alt || "Marcão do Povo"); foco(im, k.foco); f.appendChild(im); art.appendChild(f); paralaxe.push(im); }
      var w = el("div", "wrap"), tx = el("div", "cap-texto revela");
      tx.appendChild(realce(el("h2"), k.titulo));
      if (k.texto) tx.appendChild(el("p", "", k.texto));
      if (antiga) { var fa = el("div", "antiga revela"); fa.appendChild(imagem(k.foto, k.alt || "Foto antiga")); w.appendChild(fa); }
      w.appendChild(tx); art.appendChild(w); sec.appendChild(art);
    });
    if (!lista.length) sec.hidden = true;
  }

  // ---------- a logo viva: se risca, se pinta e escreve o nome ----------
  function logoViva(marca) {
    var ML = window.MarcaoLogo; if (!ML) return;
    var m = { nome: marca.nome, sobrenome: marca.sobrenome, slogan: marca.slogan };
    // topo: a logo inteira; se risca de novo a cada toque
    var bt = $("#marca"), topo = ML.criar(null, { nome: m.nome, sobrenome: m.sobrenome, classe: "topo-logo" });
    topo.el.setAttribute("aria-hidden", "true"); topo.el.removeAttribute("role"); bt.textContent = ""; bt.appendChild(topo.el); topo.fim();
    bt.addEventListener("click", function () { if (!calmo) topo.tocar(); });
    // rodapé: a logo inteira, quando aparece e quando toca o som
    var rod = $(".rodape-marca"), grande = ML.criar(null, m); rod.textContent = ""; rod.appendChild(grande.el); $("footer .slogan").hidden = true;
    if (calmo || !("IntersectionObserver" in window)) grande.fim();
    else { var ob = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { ob.disconnect(); grande.tocar(); } }, { threshold: .4 }); ob.observe(rod); }
    $("#somBtn").addEventListener("click", function () { if (!calmo) grande.tocar(); });
    // abertura: uma vez por visita, some sozinha ou no primeiro toque
    if (calmo || location.hash || guarda("marcao_abertura")) return;
    guarda("marcao_abertura", "1");
    var capa = el("div", "abre"); capa.setAttribute("aria-hidden", "true"); document.body.appendChild(capa);
    var ab = ML.criar(capa, { nome: m.nome, sobrenome: m.sobrenome, slogan: m.slogan, velocidade: 1.35 }), foi = false;
    function sair() { if (foi) return; foi = true; capa.classList.add("sai"); topo.tocar(); setTimeout(function () { capa.remove(); }, 650); ["pointerdown", "keydown", "wheel", "touchmove"].forEach(function (e) { window.removeEventListener(e, sair); }); }
    ["pointerdown", "keydown", "wheel", "touchmove"].forEach(function (e) { window.addEventListener(e, sair, { passive: true }); });
    ab.tocar(function () { setTimeout(sair, 350); }); setTimeout(sair, 5000);
  }

  // os atalhos do canto somem em cima do "Fala comigo", para não tampar os botões
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
    es.forEach(function (e) { $("#flutua").classList.toggle("some", e.isIntersecting); });
  }, { rootMargin: "0px 0px -35% 0px" }).observe($("#canal"));

  // contagem animada dos números (aceita "1,99")
  function contar(n) {
    var alvo = n.dataset.alvo || "";
    var num = parseFloat(alvo.replace(/\./g, "").replace(",", "."));
    if (isNaN(num) || calmo) return;
    var casas = (alvo.split(",")[1] || "").length;
    var ini = null, dur = 1400;
    function passo(t) {
      if (ini === null) ini = t;
      var k = Math.min(1, (t - ini) / dur);
      var e = 1 - Math.pow(1 - k, 3);
      n.textContent = (num * e).toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
      if (k < 1) requestAnimationFrame(passo); else n.textContent = alvo;
    }
    requestAnimationFrame(passo);
  }
  function animar() {
    var itens = document.querySelectorAll(".revela, .casa-risco");
    if (calmo || !("IntersectionObserver" in window)) { itens.forEach(function (i) { i.classList.add("on"); }); return; }
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("on");
        var cnt = e.target.querySelector(".conta");
        if (cnt) contar(cnt);
        obs.unobserve(e.target);
      });
    }, { threshold: 0.12 });
    itens.forEach(function (i) { obs.observe(i); });
  }

  // ---------- formulários espertos ----------
  // telefone se arruma sozinho; nome, bairro e zap digitados num formulário já aparecem no outro;
  // o texto não se perde se a página recarregar (fica só nesta aba e some ao enviar)
  function zapBonito(v) {
    v = v.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "").slice(0, 11);
    if (v.length <= 2) return v ? "(" + v : "";
    var m = v.length > 10 ? 7 : 6;
    return "(" + v.slice(0, 2) + ") " + (v.length > m ? v.slice(2, m) + "-" + v.slice(m) : v.slice(2));
  }
  function ligarFormularios() {
    var fs = [$("#formTime"), $("#form")];
    fs.forEach(function (f, i) {
      ["nome", "bairro", "whatsapp", "mensagem"].forEach(function (c) {
        var campo = f.querySelector("[name=" + c + "]"); if (!campo) return;
        var salvo = guarda("marcao_" + c); if (salvo) campo.value = salvo;
        campo.addEventListener("input", function () {
          campo.removeAttribute("aria-invalid");
          if (c === "whatsapp" && campo.selectionStart === campo.value.length) campo.value = zapBonito(campo.value);
          guarda("marcao_" + c, campo.value);
          var outro = fs[1 - i].querySelector("[name=" + c + "]"); if (outro) outro.value = campo.value;
        });
      });
    });
  }
  function falta(campo, aviso, texto) {
    aviso.className = "msg erro"; aviso.textContent = texto;
    if (campo) { if (campo.type !== "checkbox") campo.setAttribute("aria-invalid", "true"); campo.focus(); }
  }

  // ---------- formulário ----------
  // sem servidor (site no GitHub), a mensagem sai pelo WhatsApp da própria pessoa, já escrita
  var semServidor = /(\.github\.io|omarcaodopovo\.com\.br)$/.test(location.hostname), zapDele = "";
  function pelosZap(d, m) {
    if (!semServidor || !zapDele || d.site) return false;
    var t = (d.tipo === "time" ? "Oi Marcão! Quero entrar pro time." : "Oi Marcão! Vim pelo site.") + "\n" + [["Nome", d.nome], ["Bairro", d.bairro]].filter(function (q) { return String(q[1] || "").trim(); }).map(function (q) { return q[0] + ": " + q[1]; }).join("\n") + "\n\n" + d.mensagem.replace(/^Quer entrar pro time\.\s*/, "");
    window.open("https://wa.me/" + zapDele + "?text=" + encodeURIComponent(t), "_blank", "noopener");
    m.className = "msg ok"; m.textContent = "Abri o WhatsApp com a sua mensagem pronta. É só apertar enviar lá."; return true;
  }
  var form = $("#form"), msg = $("#formMsg");
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var d = {};
    new FormData(form).forEach(function (v, k) { d[k] = v; });
    d.aceite = form.aceite.checked;
    d.contato_ok = form.contato_ok.checked;
    msg.className = "msg";
    if (!String(d.bairro || "").trim()) return falta(form.bairro, msg, "Falta dizer o bairro ou a comunidade.");
    if (String(d.mensagem || "").trim().length < 5) return falta(form.mensagem, msg, "Conta um pouquinho do que está acontecendo.");
    if (!d.aceite) return falta(form.aceite, msg, "Falta marcar que concorda com o uso dos dados.");
    if (d.assunto) { d.mensagem = "[" + d.assunto + "] " + d.mensagem; delete d.assunto; }
    if (pelosZap(d, msg)) return;
    var bt = form.querySelector("button[type=submit]");
    bt.disabled = true; msg.textContent = "Enviando...";
    fetch("api/demanda", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (res.ok) { form.reset(); guarda("marcao_mensagem", null); msg.className = "msg ok"; msg.textContent = "Recebido! O Marcão vai ver. TMJ!"; tocarAssinatura(); }
        else { msg.className = "msg erro"; msg.textContent = (res.j && res.j.erro) || "Não deu para enviar. Tente de novo."; }
      })
      .catch(function () { msg.className = "msg erro"; msg.textContent = "Sem conexão. Tente de novo."; })
      .then(function () { bt.disabled = false; });
  });

  // entre pro time: vai para os pedidos do painel com o tipo "time"
  var ft = $("#formTime"), tmsg = $("#timeMsg");
  ft.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var ajuda = [];
    ft.querySelectorAll("input[name=ajuda]:checked").forEach(function (c) { ajuda.push(c.value); });
    var d = { tipo: "time", nome: ft.nome.value, bairro: ft.bairro.value, whatsapp: ft.whatsapp.value, site: ft.site.value,
      aceite: ft.aceite.checked, contato_ok: ft.contato_ok.checked,
      mensagem: "Quer entrar pro time." + (ajuda.length ? " " + ajuda.join(". ") + "." : "") };
    tmsg.className = "msg";
    if (!d.nome.trim()) return falta(ft.nome, tmsg, "Falta o seu nome.");
    if (!d.bairro.trim()) return falta(ft.bairro, tmsg, "Falta dizer o bairro ou a comunidade.");
    if (!d.aceite) return falta(ft.aceite, tmsg, "Falta marcar que concorda com o uso dos dados.");
    if (pelosZap(d, tmsg)) return;
    var bt = ft.querySelector("button[type=submit]");
    bt.disabled = true; tmsg.textContent = "Enviando...";
    fetch("api/demanda", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (res.ok) { ft.reset(); tmsg.className = "msg ok"; tmsg.textContent = "Bem-vindo ao time! O Marcão vai te chamar. TMJ!"; tocarAssinatura(); }
        else { tmsg.className = "msg erro"; tmsg.textContent = (res.j && res.j.erro) || "Não deu para enviar. Tente de novo."; }
      })
      .catch(function () { tmsg.className = "msg erro"; tmsg.textContent = "Sem conexão. Tente de novo."; })
      .then(function () { bt.disabled = false; });
  });

  $("#marca").addEventListener("click", function () { tocarAssinatura(this); window.scrollTo({ top: 0, behavior: calmo ? "auto" : "smooth" }); });
  $("#somBtn").addEventListener("click", function () { tocarAssinatura(this); });

  function abrirPriv(e) { e.preventDefault(); var dlg = $("#priv"); if (dlg.showModal) dlg.showModal(); else alert($("#privTexto").textContent); }
  $("#verPriv").addEventListener("click", abrirPriv);
  $("#verPriv2").addEventListener("click", abrirPriv);
  document.querySelectorAll(".verPriv").forEach(function (a) { a.addEventListener("click", abrirPriv); });

  // Botão do painel de gestão: só aparece para quem tem o selo dourado (logado no painel)
  // cores de cada parte: o que estiver salvo no painel vale para todo mundo
  var ehDele = /^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname), conteudo = null, coresAbertas = false;
  function aplicarCores(c) {
    Object.keys(c || {}).forEach(function (k) {
      if (!/^(noite|escuro|azul|verde|amarelo|gelo|branco)$/.test(c[k])) return;
      var alvo = document.getElementById(k); if (alvo) alvo.dataset.tom = c[k];
      if (k === "inicio") { $(".cima").dataset.tom = c[k]; $(".faixa").dataset.tom = c[k]; }
    });
  }
  function abrirCores() {
    if (!ehDele || !conteudo || coresAbertas) return; coresAbertas = true;
    var s = document.createElement("script"); s.src = "cores.js?v=115"; s.onload = function () { window.MarcaoCores(conteudo.cores || {}, aplicarCores); }; document.body.appendChild(s);
  }

  function logado() { var b = document.getElementById("acessoGestao"); if (b) b.hidden = false; ehDele = true; abrirCores(); }
  var temChave = false; try { temChave = !!(sessionStorage.getItem("marcao_chave_do_site") || localStorage.getItem("marcao_chave_do_site")); } catch (e) {}
  if (!semServidor) fetch("api/estado", { cache: "no-store", credentials: "same-origin" })
    .then(function (r) { if (!r.ok) { semServidor = true; return {}; } return r.json(); }).then(function (e) { if (e.logado) logado(); }).catch(function () {});
  if (temChave) { var nv = document.createElement("script"); nv.src = "nuvem.js?v=151"; nv.onload = function () { window.MarcaoNuvem.achar("").then(function (n) { if (n) { window.MarcaoPainel = n; logado(); } }); }; document.body.appendChild(nv); }

  fetch("dados/conteudo.json", { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (c) { conteudo = c; aplicarCores(c.cores); montar(c); abrirCores(); })
    .catch(function () { document.body.insertBefore(el("p", "msg erro", "Não foi possível carregar o conteúdo do site."), document.body.firstChild); });
})();
