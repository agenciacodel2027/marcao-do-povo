/* Setor de Marketing do painel: calendário, artes, aprovação e robôs.
   Tudo fica no repositório PRIVADO do marketing (dados/nuvem.json, campo "marketing"). O painel escreve posts/ e midia/;
   o robô (robo.py, no GitHub) posta na hora e escreve resultados.json e estado.json. Só sai o que o Marcão aprovar. */
(function () {
  "use strict";
  var A = window.MarcaoArte, legenda = A.legenda, conferir = A.conferir;
  var DS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  var NOME = { rascunho: "Esperando você", aprovado: "Agendado", postado: "Publicado", postando: "Saindo agora", erro: "Deu erro", conferir: "Conferir na rede", barrado: "O robô barrou" };
  var REDE = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", site: "Site" };
  var TEMAS = ["Fui lá e mostrei", "Promessa cobrada", "Dinheiro público", "Cuidado (alerta)", "Vida e família", "Serviço ao povo"];
  // o que funciona no nicho (pesquisa de 19/11/2026). Os {{ }} quem preenche é o Marcão, com a verdade.
  var SEMANA = [
    { d: 1, h: "18:30", formato: "foto", tema: TEMAS[5], titulo: "Qual o problema do seu bairro?", texto: "Me conta aqui nos comentários: qual o pior problema da sua rua hoje?\n\nEscreve o nome da rua e o que está acontecendo. Eu leio e vou lá ver.", arte: { modelo: "frase", chapeu: "Fala comigo", titulo: "Qual o problema do seu bairro?", texto: "Escreve o nome da rua nos comentários." } },
    { d: 2, h: "19:00", formato: "reel", tema: TEMAS[0], titulo: "Fui lá e mostrei: {{lugar}}", texto: "Fui em {{lugar}} ver de perto. Olha como está.\n\nCobrei {{quem}} no dia {{data}}. Quando responder, eu mostro aqui.\n\nManda para quem passa por ali." },
    { d: 3, h: "12:00", formato: "story", tema: TEMAS[4], titulo: "Bastidor do dia", texto: "", arte: { modelo: "foto", chapeu: "Hoje", titulo: "{{o que você fez hoje}}", texto: "" } },
    { d: 4, h: "19:00", formato: "foto", tema: TEMAS[3], titulo: "Cuidado: {{perigo}}", texto: "Cuidado em {{lugar}}. {{o que está acontecendo}}\n\nManda para a sua família e para quem pega essa estrada.", arte: { modelo: "cuidado", chapeu: "Cuidado", titulo: "{{perigo}}", texto: "{{lugar}}" } },
    { d: 5, h: "19:00", formato: "foto", tema: TEMAS[1], titulo: "Prometeram em {{data}}. Cadê?", texto: "Prometeram {{o quê}} em {{data}}. Voltei lá em {{data de hoje}}.\n\nEstá assim.", arte: { modelo: "foto", chapeu: "Promessa", titulo: "Prometeram. Cadê?", texto: "{{o quê e onde}}" } },
    { d: 6, h: "18:00", formato: "foto", tema: TEMAS[4], titulo: "Sábado em família", texto: "{{uma frase sua, de verdade, sobre a família}}", arte: { modelo: "foto", chapeu: "", titulo: "{{frase curta}}", texto: "" } }
  ];
  function dois(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) { return d.getFullYear() + "-" + dois(d.getMonth() + 1) + "-" + dois(d.getDate()); }
  function agoraBR() { return new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 16); }
  function bonito(q) { var m = /^(\d+)-(\d+)-(\d+)T(\d+:\d+)/.exec(q || ""); return m ? DS[new Date(+m[1], m[2] - 1, +m[3]).getDay()] + " " + m[3] + "/" + m[2] + " às " + m[4] : "sem data"; }
  function copia(o) { return JSON.parse(JSON.stringify(o)); }
  function nada() {}

  window.MarcaoMarketing = function (o) {
    var el = o.el, avisar = o.avisar, gh = o.gh, posts = [], res = {}, est = {}, shas = {}, vista = "cal", mes = null, cofre = {}, carregou = false, area;

    // ---------- guardar e buscar ----------
    function carregar() {
      var q = "query($d:String!,$n:String!){repository(owner:$d,name:$n){posts:object(expression:\"main:posts\"){...on Tree{entries{name oid object{...on Blob{text}}}}} r:object(expression:\"main:resultados.json\"){...on Blob{text}} e:object(expression:\"main:estado.json\"){...on Blob{text}}}}";
      var dn = o.repo.split("/");
      return gh("POST", "/graphql", { query: q, variables: { d: dn[0], n: dn[1] } }).then(function (j) {
        var r = j.data && j.data.repository;
        if (!r) { var e = new Error("sem acesso"); e.semAcesso = true; throw e; }
        posts = []; shas = {};
        ((r.posts && r.posts.entries) || []).forEach(function (x) {
          if (!/\.json$/.test(x.name)) return;
          try { var p = JSON.parse(x.object.text); p.midias = p.midias || []; p.destinos = p.destinos || []; posts.push(p); shas[p.id] = x.oid; } catch (e) { nada(); }
        });
        res = r.r && r.r.text ? JSON.parse(r.r.text) : {};
        est = r.e && r.e.text ? JSON.parse(r.e.text) : {};
        carregou = true;
      });
    }
    function situacao(p) {
      var r = res[p.id];
      return r && p.estado === "aprovado" && +r.tentativa >= +(p.tentativa || 0) ? r.estado : p.estado || "rascunho";
    }
    function gravarPost(p) {
      var c = { message: "Marketing: " + (p.titulo || p.id).slice(0, 60), branch: "main", content: o.base64(new TextEncoder().encode(JSON.stringify(p, null, 1) + "\n").buffer) };
      if (shas[p.id]) c.sha = shas[p.id];
      return gh("PUT", "/contents/posts/" + p.id + ".json", c).then(function (j) {
        shas[p.id] = j.content.sha;
        var i = posts.findIndex(function (x) { return x.id === p.id; });
        if (i < 0) posts.push(p); else posts[i] = p;
      });
    }
    function gravarMidia(blob, ext) {
      var n = "midia/" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) + ext;
      return blob.arrayBuffer().then(function (b) { return gh("PUT", "/contents/" + n, { message: "Arquivo do marketing", branch: "main", content: o.base64(b) }); })
        .then(function () { cofre[n] = Promise.resolve(URL.createObjectURL(blob)); return n; });
    }
    function endereco(m) { // foto do site abre direto; a do marketing é privada e vem com a chave
      if (!/^midia\//.test(m)) return Promise.resolve("../" + m);
      if (!cofre[m]) {
        cofre[m] = gh("GET", "/contents/" + m + "?ref=main", null, true).then(function (b) { return URL.createObjectURL(new Blob([b], { type: /mp4$/.test(m) ? "video/mp4" : "image/jpeg" })); });
        cofre[m].catch(function () { delete cofre[m]; });
      }
      return cofre[m];
    }
    function acordarRobo() { // o robô roda no repositório do site (público, grátis): o recado vai para lá
      var gh = o.ghSite || o.gh;
      return gh("GET", "/contents/agora.txt?ref=main").then(function (j) { return j.sha; }, nada).then(function (s) {
        var c = { message: "Publicar agora", branch: "main", content: btoa(new Date().toISOString() + "\n") };
        if (s) c.sha = s;
        return gh("PUT", "/contents/agora.txt", c);
      });
    }
    function pintarArte(tela, p) {
      var a = p.arte, fmt = p.formato;
      return A.preparar().then(function () { return a.foto && a.modelo !== "frase" ? endereco(a.foto).then(A.imagem) : null; }).then(function (f) { A.desenhar(tela, a, fmt, f); });
    }
    function fecharArte(p) { // na hora de aprovar, a arte vira o arquivo que vai para as redes
      if (!p.arte) return Promise.resolve();
      var t = document.createElement("canvas");
      return pintarArte(t, p).then(function () { return A.emJpg(t); }).then(function (b) { return gravarMidia(b, ".jpg"); }).then(function (n) { p.midias = [n]; });
    }
    function aprovar(orig, ja) {
      var p = copia(orig);
      if (ja) p.quando = agoraBR();
      var f = conferir(p);
      if (f) return Promise.reject(new Error(f));
      if (!ja && p.quando <= agoraBR()) return Promise.reject(new Error("Esse horário já passou. Escolha outro."));
      return fecharArte(p).then(function () {
        p.estado = "aprovado"; p.aprovado_em = agoraBR();
        if (res[p.id]) p.tentativa = +(res[p.id].tentativa || 0) + 1;
        return gravarPost(p);
      }).then(function () { return ja ? acordarRobo() : null; });
    }
    function novo(q) {
      return { id: (q || agoraBR()).slice(0, 10) + "-" + Math.random().toString(36).slice(2, 7), estado: "rascunho", formato: "foto", destinos: ["site", "instagram", "facebook", "tiktok"], quando: q || "", tema: TEMAS[0], titulo: "", texto: "", hashtags: "", fonte: "", midias: [],
        arte: { modelo: "foto", chapeu: "", titulo: "", texto: "", numero: "", foto: "", foco: 30 } };
    }
    function bt(t, cls, f) { return el("button", { type: "button", classe: "btn " + (cls || ""), texto: t, onclick: f }); }
    function trabalhar(b, f) { // trava o botão enquanto trabalha; o erro aparece no aviso
      var t = b.textContent; b.disabled = true; b.textContent = "Um instante...";
      return Promise.resolve().then(f).then(function (v) { b.disabled = false; b.textContent = t; return v; }, function (e) { b.disabled = false; b.textContent = t; avisar(e.message); throw e; });
    }

    // ---------- telas ----------
    function desenharTudo() {
      area.textContent = "";
      var esperando = posts.filter(function (p) { return situacao(p) === "rascunho"; }).length;
      var ruins = posts.filter(function (p) { return /erro|conferir|barrado/.test(situacao(p)); }).length;
      var g = el("div", { classe: "mk-guias" });
      [["cal", "Calendário"], ["aprovar", "Para aprovar" + (esperando ? " (" + esperando + ")" : "")], ["robos", "Robôs" + (ruins ? " (" + ruins + " aviso" + (ruins > 1 ? "s" : "") + ")" : "")]].forEach(function (x) {
        g.appendChild(bt(x[1], "btn-peq" + (vista === x[0] ? " btn-azul" : ""), function () { vista = x[0]; desenharTudo(); }));
      });
      area.appendChild(el("div", { classe: "mk-topo" }, [g, bt("Montar a semana", "btn-peq", montarSemana),
        bt("Atualizar", "btn-peq", function () { trabalhar(this, carregar).then(desenharTudo, nada); }), bt("Nova postagem", "btn-azul novo", function () { editar(novo()); })]));
      if (!(est.redes && est.redes.ok) && vista !== "robos") area.appendChild(el("div", { classe: "bloco alerta-lei" }, [(est.redes && est.redes.erro) || "O robô ainda não fez a primeira ronda.", " Já dá para montar e agendar. No Instagram e no Facebook só sai depois de ligar."]));
      ({ cal: calendario, aprovar: paraAprovar, robos: robos })[vista]();
    }
    function cartaoDia(p) {
      var s = situacao(p);
      return el("button", { type: "button", classe: "mk-post mk-" + s, title: NOME[s] + ": " + p.titulo, onclick: function () { editar(p); } },
        [el("b", {}, [el("i"), (p.quando || "").slice(11) + " " + (p.formato === "foto" ? "post" : p.formato)]), el("span", { texto: p.titulo || "Sem título" })]);
    }
    function calendario() {
      var h = agoraBR();
      mes = mes || new Date(+h.slice(0, 4), h.slice(5, 7) - 1, 1);
      var muda = function (n) { return function () { mes = new Date(mes.getFullYear(), mes.getMonth() + n, 1); desenharTudo(); }; };
      area.appendChild(el("div", { classe: "mk-mes" }, [el("h2", { texto: mes.toLocaleDateString("pt-BR", { month: "long", year: "numeric" }) }),
        el("button", { type: "button", classe: "btn btn-peq", "aria-label": "Mês anterior", texto: "‹", onclick: muda(-1) }), el("button", { type: "button", classe: "btn btn-peq", "aria-label": "Próximo mês", texto: "›", onclick: muda(1) })]));
      var c = el("div", { classe: "mk-cal" }), d = new Date(mes), fim = new Date(mes.getFullYear(), mes.getMonth() + 1, 0), conta = 0;
      DS.forEach(function (x) { c.appendChild(el("div", { classe: "ds", texto: x })); });
      d.setDate(1 - d.getDay()); fim.setDate(fim.getDate() + 6 - fim.getDay());
      function dia(q, fora, n, sem) {
        var ps = posts.filter(function (p) { return (p.quando || "").slice(0, 10) === q; }).sort(function (a, b) { return a.quando < b.quando ? -1 : 1; });
        if (!fora) conta += ps.length;
        c.appendChild(el("div", { classe: "mk-dia" + (fora ? " fora" : "") + (q === h.slice(0, 10) ? " hoje" : "") + (ps.length ? "" : " vazia") },
          [el("button", { type: "button", classe: "n", title: "Nova postagem neste dia", onclick: function () { editar(novo(q + "T19:00")); } }, [el("span", { classe: "ds2", texto: DS[sem] + ", dia " }), String(n)])].concat(ps.map(cartaoDia))));
      }
      for (; d <= fim; d.setDate(d.getDate() + 1)) dia(iso(d), d.getMonth() !== mes.getMonth(), d.getDate(), d.getDay());
      area.appendChild(c);
      area.appendChild(el("div", { classe: "mk-legenda" }, [["Esperando você", "alerta"], ["Agendado", "claro"], ["Publicado", "ok"], ["Precisa olhar", "erro"]].map(function (x) { return el("span", {}, [el("i", { style: "--c:var(--" + x[1] + ")" }), x[0]]); })));
      if (!conta) area.appendChild(el("p", { classe: "vazio", texto: "Nada neste mês ainda. Toque em \"Montar a semana\" ou em \"Nova postagem\"." }));
    }
    function capa(p) {
      if (p.arte) { var t = el("canvas", { classe: "capa", role: "img", "aria-label": "Arte: " + p.titulo }); pintarArte(t, p).catch(nada); return t; }
      if (p.midias[0]) {
        var v = /mp4$/.test(p.midias[0]), m = el(v ? "video" : "img", v ? { classe: "capa", controls: "", playsinline: "" } : { classe: "capa", alt: p.titulo });
        endereco(p.midias[0]).then(function (u) { m.src = u; }, nada); return m;
      }
      return el("div", { classe: "capa", texto: p.formato === "reel" ? "Falta o vídeo" : "Sem foto" });
    }
    function paraAprovar() {
      var l = posts.filter(function (p) { return situacao(p) === "rascunho"; }).sort(function (a, b) { return (a.quando || "9") < (b.quando || "9") ? -1 : 1; });
      if (!l.length) { area.appendChild(el("div", { classe: "bloco vazio", texto: "Nada esperando você. Tudo em dia." })); return; }
      area.appendChild(el("p", { classe: "dica", texto: "O que você aprovar sai sozinho no dia e na hora marcados." }));
      area.appendChild(el("div", { classe: "mk-cartoes" }, l.map(function (p) {
        var f = conferir(p) || (p.quando <= agoraBR() ? "O horário já passou. Abra e escolha outro." : ""), t = legenda(p);
        var b = bt("Aprovar", "btn-azul btn-peq", function () { trabalhar(b, function () { return aprovar(p); }).then(function () { avisar("Aprovado. Sai " + bonito(p.quando) + "."); desenharTudo(); }, nada); });
        b.disabled = !!f;
        return el("article", { classe: "mk-cartao" }, [capa(p), el("div", { classe: "dentro" }, [el("h3", { texto: p.titulo || "Sem título" }),
          el("p", { texto: bonito(p.quando) + " · " + p.destinos.map(function (d) { return REDE[d]; }).join(", ") }), el("p", { texto: t.slice(0, 130) + (t.length > 130 ? "..." : "") }),
          f ? el("p", { classe: "mk-falta", texto: f }) : null, el("div", { classe: "acoes" }, [b, bt("Abrir", "btn-peq", function () { editar(p); })])])]);
      })));
    }
    function robos() {
      var r = est.redes || {}, ag = posts.filter(function (p) { return situacao(p) === "aprovado"; }).length;
      var sinais = [
        ["Postador", est.ronda ? "ok" : "", (est.ronda ? "Última notícia: " + bonito(est.ronda) + ". " : "Esperando a primeira ronda. ") + ag + " na fila. Passa de meia em meia hora e pode atrasar alguns minutos."],
        ["Vigia", r.ok ? "ok" : "ruim", r.ok ? "Ligado na Página " + r.pagina + (r.instagram ? " e no @" + r.instagram : ". O Instagram não está ligado na Página") + "." : (r.erro || "Falta ligar as redes.")],
        ["TikTok", (r.tiktok || {}).ok ? "ok" : "ruim", (r.tiktok || {}).ok ? "Ligado no @" + r.tiktok.arroba + " pelo Buffer." : ((r.tiktok || {}).erro || "Falta ligar o TikTok (chave do Buffer).")],
        ["Conferente", "ok", "Barra texto que fala de voto ou candidatura, número sem fonte e espaço em branco. Confere aqui e de novo na hora de postar."],
        ["Analista", est.numeros_em ? "ok" : "", est.numeros_em ? "Números de " + est.numeros_em.split("-").reverse().join("/") + "." : "Começa depois da primeira postagem nas redes."]];
      area.appendChild(el("div", { classe: "mk-robos" }, sinais.map(function (s) { return el("div", { classe: "mk-robo" }, [el("h3", {}, [el("span", { classe: "mk-luz " + s[1] }), s[0]]), el("p", { texto: s[2] })]); })));
      var feitos = posts.filter(function (p) { return res[p.id]; }).sort(function (a, b) { return res[a.id].quando < res[b.id].quando ? 1 : -1; }).slice(0, 30), soma = {};
      var bl = el("div", { classe: "bloco", style: "margin-top:16px" }, [el("h3", { texto: "O que os robôs fizeram" })]);
      area.appendChild(bl);
      if (!feitos.length) bl.appendChild(el("p", { classe: "vazio", texto: "Nada publicado ainda." }));
      feitos.forEach(function (p) {
        var x = res[p.id], n = 0, tem = false;
        var ls = Object.keys(x.destinos || {}).map(function (d) {
          var y = x.destinos[d], c = y.curtidas != null ? " (" + y.curtidas + " curtidas, " + (y.comentarios || 0) + " comentários)" : "";
          if (c) { tem = true; n += +y.curtidas + 3 * (+y.comentarios || 0); }
          return y.ok && /^https:\/\//.test(y.link || "") ? el("a", { href: y.link, target: "_blank", rel: "noopener", texto: REDE[d] + c }) : el("span", { texto: REDE[d] + (y.ok ? " ok" : " não saiu") });
        });
        if (tem) { var k = soma[p.tema] = soma[p.tema] || { n: 0, q: 0 }; k.n += n; k.q++; }
        bl.appendChild(el("div", { classe: "item" }, [el("strong", { texto: (NOME[x.estado] || x.estado) + ": " + p.titulo }), el("div", { style: "display:flex;gap:12px;flex-wrap:wrap;margin:6px 0;font-size:.88rem" }, ls),
          x.erro ? el("p", { classe: "mk-falta", style: "margin:0 0 8px", texto: x.erro }) : null, x.estado !== "postado" ? bt("Abrir e resolver", "btn-peq", function () { editar(p); }) : null]));
      });
      var rank = Object.keys(soma).filter(function (k) { return soma[k].q >= 2; }).sort(function (a, b) { return soma[b].n / soma[b].q - soma[a].n / soma[a].q; });
      if (rank.length > 1) bl.appendChild(el("p", { classe: "dica", style: "margin-top:12px", texto: "O que o povo mais respondeu: " + rank[0] + ". O que menos: " + rank[rank.length - 1] + "." }));
    }
    function montarSemana() {
      var h = agoraBR(), d = new Date(+h.slice(0, 4), h.slice(5, 7) - 1, +h.slice(8, 10)), fila = [];
      for (var i = 1; i <= 7; i++) {
        d.setDate(d.getDate() + 1);
        var q = iso(d), s = SEMANA.filter(function (x) { return x.d === d.getDay(); })[0];
        if (!s || posts.some(function (p) { return (p.quando || "").slice(0, 10) === q; })) continue;
        var p = novo(q + "T" + s.h);
        ["formato", "tema", "titulo", "texto"].forEach(function (k) { p[k] = s[k]; });
        p.arte = s.arte ? Object.assign({ numero: "", foto: "", foco: 30 }, s.arte) : null;
        if (p.formato === "story") p.destinos = ["instagram"];
        fila.push(p);
      }
      if (!fila.length) { avisar("Os próximos 7 dias já têm postagem."); return; }
      trabalhar(this, function () { return fila.reduce(function (z, p) { return z.then(function () { return gravarPost(p); }); }, Promise.resolve()); })
        .then(function () { vista = "aprovar"; avisar(fila.length + " ideias prontas. Preencha e aprove."); desenharTudo(); }, nada);
    }

    // ---------- editor ----------
    function editar(orig) {
      var p = copia(orig), s = situacao(orig), pronto = s === "postado" || s === "postando", ocupado = false, mexeu = false, vez = 0, tela, leg, bA, bJ;
      p.arte = p.arte || null;
      var arteGuardada = p.arte || novo().arte;
      var j = el("dialog", { classe: "mk-janela", "aria-label": "Postagem" }), esq = el("div"), prev = el("div", { classe: "mk-prev" }), pe = el("div", { classe: "mk-jp" }), motivo = el("span", { classe: "motivo", role: "status" });
      function sair() { if (ocupado || (mexeu && !confirm("Sair sem guardar o que você mudou?"))) return; j.close(); }
      j.addEventListener("cancel", function (e) { e.preventDefault(); sair(); });
      j.addEventListener("close", function () { j.remove(); desenharTudo(); });

      function inp(r, k, alvo, at, grande) {
        var i = el(grande ? "textarea" : "input", at || {}); i.value = alvo[k] == null ? "" : alvo[k];
        i.addEventListener("input", function () { alvo[k] = i.value; mexeu = true; conferirTela(); pintar(); });
        return el("label", {}, [r, i]);
      }
      function opcoes(r, lista, ativo, faz) {
        return el("fieldset", { classe: "mk-op" }, [el("legend", { texto: r })].concat(lista.map(function (x) {
          return el("button", { type: "button", classe: "btn btn-peq", "aria-pressed": String(ativo(x[0])), texto: x[1], onclick: function () { faz(x[0]); mexeu = true; montar(); } });
        })));
      }
      function conferirTela() {
        var f = conferir(p), r = res[p.id];
        motivo.textContent = pronto ? "Já saiu. Aqui é só para ver." : f || (s !== "rascunho" && s !== "aprovado" && r ? r.erro : "");
        if (bA) bA.disabled = !!f || ocupado;
        if (bJ) bJ.disabled = !!conferir(Object.assign({}, p, { quando: agoraBR() })) || ocupado;
      }
      function pintar() {
        leg.textContent = p.formato === "story" ? "" : legenda(p);
        if (!tela) return;
        var v = ++vez, t2 = document.createElement("canvas"), alvo = tela;
        pintarArte(t2, p).then(function () { if (v !== vez) return; alvo.width = t2.width; alvo.height = t2.height; alvo.getContext("2d").drawImage(t2, 0, 0); }).catch(nada);
      }
      function montar() {
        esq.textContent = ""; prev.textContent = ""; tela = null;
        esq.appendChild(opcoes("O que é", [["foto", "Post (foto ou carrossel)"], ["reel", "Reel (vídeo)"], ["story", "Story"]], function (x) { return p.formato === x; }, function (x) {
          p.formato = x; p.midias = [];
          if (x === "reel") { arteGuardada = p.arte || arteGuardada; p.arte = null; } else p.arte = p.arte || arteGuardada;
          if (x === "story") p.destinos = p.destinos.filter(function (d) { return d !== "facebook" && d !== "tiktok"; });
        }));
        esq.appendChild(opcoes("Onde sai", [["site", "Site"], ["instagram", "Instagram"]].concat(p.formato === "story" ? [] : [["facebook", "Facebook"], ["tiktok", "TikTok"]]), function (x) { return p.destinos.indexOf(x) >= 0; },
          function (x) { var i = p.destinos.indexOf(x); if (i < 0) p.destinos.push(x); else p.destinos.splice(i, 1); }));
        var se = el("select");
        TEMAS.forEach(function (t) { var x = el("option", { texto: t }); x.selected = t === p.tema; se.appendChild(x); });
        se.addEventListener("change", function () { p.tema = se.value; mexeu = true; });
        esq.appendChild(el("div", { classe: "grade" }, [inp("Dia e hora (Brasília)", "quando", p, { type: "datetime-local" }), el("label", {}, ["Tema", se])]));
        esq.appendChild(inp("Título (para você achar; também sai no site)", "titulo", p, { maxlength: 90 }));
        if (p.formato !== "reel") esq.appendChild(opcoes("Imagem", [["arte", "Montar a arte aqui"], ["envio", "Usar foto pronta"]], function (x) { return (x === "arte") === !!p.arte; },
          function (x) { p.midias = []; if (x === "arte") p.arte = arteGuardada; else { arteGuardada = p.arte || arteGuardada; p.arte = null; } }));
        esq.appendChild(p.arte ? quadroArte(p.arte) : quadroEnvio());
        if (p.formato !== "story") {
          esq.appendChild(inp("Texto da postagem", "texto", p, { rows: 7, maxlength: 2200 }, true));
          esq.appendChild(inp("Hashtags (poucas)", "hashtags", p, { maxlength: 200, placeholder: "#coromandel" }));
        }
        esq.appendChild(inp("De onde veio o número (obrigatório quando tem número; só você vê)", "fonte", p, { maxlength: 300 }));
        if (p.arte) { tela = el("canvas", { role: "img", "aria-label": "Como a arte vai ficar" }); prev.appendChild(tela); }
        else if (p.midias[0]) {
          var v = /mp4$/.test(p.midias[0]), m = el(v ? "video" : "img", v ? { controls: "", playsinline: "" } : { alt: "Foto da postagem" });
          endereco(p.midias[0]).then(function (u) { m.src = u; }, nada); prev.appendChild(m);
        }
        leg = el("div", { classe: "leg" }); prev.appendChild(leg);
        if (pronto) esq.querySelectorAll("input,textarea,select,button").forEach(function (x) { x.disabled = true; });
        conferirTela(); pintar();
      }
      function quadroArte(a) {
        var q = el("div", { classe: "mk-quadro" }, [opcoes("Modelo", [["foto", "Foto e frase"], ["cuidado", "Cuidado"], ["numero", "Número"], ["frase", "Só frase"]], function (x) { return a.modelo === x; }, function (x) { a.modelo = x; if (x === "cuidado" && !a.chapeu) a.chapeu = "Cuidado"; })]);
        q.appendChild(inp("Etiqueta amarela (opcional)", "chapeu", a, { maxlength: 24 }));
        if (a.modelo === "numero") q.appendChild(inp("Número grande", "numero", a, { maxlength: 12 }));
        q.appendChild(inp("Frase grande", "titulo", a, { maxlength: 90 }));
        q.appendChild(inp("Linha menor (opcional)", "texto", a, { maxlength: 140 }));
        q.appendChild(inp("Rodapé pequeno (opcional, ex.: fonte do número)", "rodape", a, { maxlength: 52 }));
        if (a.modelo === "frase") return q;
        q.appendChild(el("div", { style: "display:flex;gap:8px;align-items:center;flex-wrap:wrap" }, [el("span", { style: "font-size:.85rem;color:var(--apagado)", texto: "Foto" }),
          envio("Enviar foto nova", "image/*", false, function (fs) { return A.arrumarFoto(fs[0], "livre").then(function (b) { return gravarMidia(b, ".jpg"); }).then(function (n) { a.foto = n; }); })]));
        var g = el("div", { classe: "mk-fotos" }), lista = /^midia\//.test(a.foto || "") ? [a.foto] : [];
        o.fotos().forEach(function (f) { if (/^(img\/(vida\/|marcao|lmg)|uploads\/).*\.(jpe?g|png|webp)$/i.test(f) && !/pm-sp/.test(f)) lista.push(f); });
        lista.forEach(function (f) {
          var i = el("img", { alt: f.split("/").pop(), loading: "lazy" });
          endereco(f).then(function (u) { i.src = u; }, nada);
          g.appendChild(el("button", { type: "button", "aria-pressed": String(a.foto === f), onclick: function () { a.foto = f; mexeu = true; montar(); } }, [i]));
        });
        q.appendChild(g);
        q.appendChild(inp("Subir ou descer a foto", "foco", a, { type: "range", min: 0, max: 100 }));
        return q;
      }
      function envio(t, aceita, varios, faz) {
        var i = el("input", Object.assign({ type: "file", accept: aceita, hidden: "" }, varios ? { multiple: "" } : {})), b = bt(t, "btn-peq", function () { i.click(); });
        i.addEventListener("change", function () {
          var fs = [].slice.call(i.files); if (!fs.length) return;
          ocupado = true; conferirTela();
          trabalhar(b, function () { return faz(fs); }).then(function () { mexeu = true; }, nada).then(function () { ocupado = false; montar(); });
        });
        return el("span", {}, [i, b]);
      }
      function quadroEnvio() {
        var video = p.formato === "reel", q = el("div", { classe: "mk-quadro" });
        q.appendChild(envio(video ? "Enviar o vídeo (MP4, até 25 MB)" : p.formato === "story" ? "Enviar a foto" : "Enviar fotos (até 10)", video ? "video/mp4" : "image/*", p.formato === "foto", function (fs) {
          if (video) {
            if (!/\.mp4$/i.test(fs[0].name)) throw new Error("O vídeo precisa ser MP4.");
            if (fs[0].size > 25 * 1048576) throw new Error("O vídeo passou de 25 MB. Exporte mais leve.");
            return gravarMidia(fs[0], ".mp4").then(function (n) { p.midias = [n]; });
          }
          if (p.formato === "story") { p.midias = []; fs = fs.slice(0, 1); }
          return fs.slice(0, 10 - p.midias.length).reduce(function (z, f) {
            return z.then(function () { return A.arrumarFoto(f, p.formato); }).then(function (b) { return gravarMidia(b, ".jpg"); }).then(function (n) { p.midias.push(n); });
          }, Promise.resolve());
        }));
        var mi = el("div", { classe: "mk-mini" });
        p.midias.forEach(function (m, n) {
          var v = /mp4$/.test(m), x = el(v ? "video" : "img", v ? { muted: "" } : { alt: "Foto " + (n + 1) });
          endereco(m).then(function (u) { x.src = u; }, nada);
          mi.appendChild(el("div", {}, [x, el("button", { type: "button", "aria-label": "Tirar", texto: "×", onclick: function () { p.midias.splice(n, 1); mexeu = true; montar(); } })]));
        });
        q.appendChild(mi);
        return q;
      }
      function fazer(b, f, recado) {
        ocupado = true; pe.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
        trabalhar(b, f).then(function () { ocupado = false; mexeu = false; avisar(recado()); j.close(); },
          function () { ocupado = false; pe.querySelectorAll("button").forEach(function (x) { x.disabled = false; }); conferirTela(); });
      }
      pe.appendChild(motivo);
      if (!pronto) {
        if (shas[p.id]) pe.appendChild(bt("Apagar", "btn-peq btn-perigo", function () {
          if (confirm("Apagar esta postagem do calendário?")) fazer(this, function () {
            return gh("DELETE", "/contents/posts/" + p.id + ".json", { message: "Apagar " + p.id, sha: shas[p.id], branch: "main" }).then(function () { delete shas[p.id]; posts = posts.filter(function (x) { return x.id !== p.id; }); });
          }, function () { return "Apagada."; });
        }));
        pe.appendChild(bt(s === "aprovado" ? "Tirar da fila" : "Guardar rascunho", "btn-peq", function () {
          fazer(this, function () { p.estado = "rascunho"; if (p.arte) p.midias = []; return gravarPost(p); }, function () { return "Guardado. Não sai sem a sua aprovação."; });
        }));
        var olhou = function () { return s !== "conferir" || confirm("Você já olhou nas redes e viu que NÃO saiu?"); };
        bJ = bt("Publicar agora", "btn-peq", function () {
          if (olhou() && confirm("Publicar agora em: " + p.destinos.map(function (d) { return REDE[d]; }).join(", ") + "?")) fazer(this, function () { return aprovar(p, true); }, function () { return "Mandei o robô publicar. Leva uns minutos."; });
        });
        bA = bt("Aprovar e agendar", "btn-azul btn-peq", function () { if (olhou()) fazer(this, function () { return aprovar(p); }, function () { return "Aprovado. Sai " + bonito(p.quando) + "."; }); });
        pe.appendChild(bJ); pe.appendChild(bA);
      }
      j.appendChild(el("div", { classe: "mk-jt" }, [el("h2", { texto: shas[p.id] ? NOME[s] || "Postagem" : "Nova postagem" }), bt("Fechar", "btn-peq", sair)]));
      j.appendChild(el("div", { classe: "mk-jc" }, [esq, prev])); j.appendChild(pe);
      document.body.appendChild(j); montar(); j.showModal();
    }

    // ---------- abrir ----------
    function semAcesso(e) {
      area.textContent = "";
      area.appendChild(el("div", { classe: "bloco" }, [el("h3", { texto: e.semAcesso ? "Falta abrir a porta do marketing" : "Não consegui abrir" }),
        el("p", { texto: e.semAcesso ? "A sua chave só abre o site. Dê a ela acesso ao marketing. É uma vez só e a chave continua a mesma:" : e.message }),
        e.semAcesso ? el("ol", {}, [el("li", {}, ["Abra ", el("a", { href: "https://github.com/settings/personal-access-tokens", target: "_blank", rel: "noopener", texto: "as suas chaves no GitHub" }), " e clique na chave do painel."]),
          el("li", { texto: "Clique em Edit. Em Repository access, clique em Select repositories e marque também: " + o.repo.split("/")[1] + "." }), el("li", { texto: "Desça e clique em Update. Volte aqui e toque no botão." })]) : null,
        bt("Tentar de novo", "btn-azul", function () { abrir(area); })]));
    }
    function abrir(a) {
      area = a; area.textContent = "";
      if (carregou) desenharTudo(); else area.appendChild(el("div", { classe: "bloco vazio", texto: "Abrindo o marketing..." }));
      var minha = area, vale = function () { return area === minha && area.isConnected && area.dataset.aba === "marketing"; };
      return carregar().then(function () { if (vale() && !document.querySelector("dialog.mk-janela")) desenharTudo(); }, function (e) { if (vale()) semAcesso(e); });
    }
    return { abrir: abrir };
  };
})();
