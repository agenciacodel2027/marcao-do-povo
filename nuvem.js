/* Painel pela internet, sem servidor: quando o site está no GitHub Pages, o painel salva direto no repositório do site.
   A chave de acesso é criada pelo dono da conta no GitHub, vale só para este repositório e fica só no navegador dele.
   dados/nuvem.json diz qual é o repositório: {"repo":"dono/nome","ramo":"main"}. No computador (servidor.py) nada disto é usado. */
(function () {
  "use strict";
  var API = "https://api.github.com", CHAVE = "marcao_chave_do_site", CONTEUDO = "dados/conteudo.json";
  var EXT = /\.(jpe?g|png|webp|gif|svg|mp4|webm|mp3|wav|m4a|pdf)$/;
  function lembrada() { try { return sessionStorage.getItem(CHAVE) || localStorage.getItem(CHAVE) || ""; } catch (e) { return ""; } }
  function esquecer() { try { sessionStorage.removeItem(CHAVE); localStorage.removeItem(CHAVE); } catch (e) {} }
  function erro(t) { return Promise.reject(new Error(t)); }
  function base64(buf) { var b = new Uint8Array(buf), s = ""; for (var i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768)); return btoa(s); }
  function textoDe(b64) { var s = atob(b64.replace(/\s/g, "")), b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return new TextDecoder().decode(b); }
  function dois(n) { return (n < 10 ? "0" : "") + n; }

  function criar(cfg) {
    var raiz = API + "/repos/" + cfg.repo, ramo = cfg.ramo || "main", copias = {};
    function gh(metodo, caminho, corpo, chave) {
      var op = { method: metodo, cache: "no-store", headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + (chave || lembrada()), "X-GitHub-Api-Version": "2022-11-28" } };
      if (corpo) op.body = JSON.stringify(corpo);
      return fetch(raiz + caminho, op).catch(function () { throw new Error("Sem internet ou o GitHub não respondeu."); }).then(function (r) {
        if (r.status === 401) { esquecer(); throw new Error("A chave não vale mais. Entre de novo com uma chave nova."); }
        if (r.status === 403 || r.status === 404) throw new Error("Esta chave não tem permissão para mexer neste site.");
        if (r.status === 409 || r.status === 422) throw new Error("O site mudou em outro aparelho. Atualize a página e tente de novo.");
        if (!r.ok) throw new Error("O GitHub respondeu erro " + r.status + ".");
        return r.json();
      });
    }
    function ler(ref) { return gh("GET", "/contents/" + CONTEUDO + "?ref=" + encodeURIComponent(ref || ramo)).then(function (j) { return { sha: j.sha, dados: JSON.parse(textoDe(j.content)) }; }); }
    var versao = null; // a versão que está aberta no painel; se outro aparelho salvar antes, o GitHub recusa e nada se perde
    function gravar(dados, recado) {
      var b = base64(new TextEncoder().encode(JSON.stringify(dados, null, 2) + "\n").buffer);
      return (versao ? Promise.resolve(versao) : ler().then(function (j) { return j.sha; })).then(function (sha) {
        return gh("PUT", "/contents/" + CONTEUDO, { message: recado, content: b, sha: sha, branch: ramo });
      }).then(function (j) { versao = j.content.sha; return { ok: true }; });
    }
    function entrar(chave, lembrar) {
      chave = String(chave || "").trim();
      if (!/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/.test(chave)) return erro("Isso não parece uma chave do GitHub. Ela começa com github_pat_");
      return gh("GET", "", null, chave).then(function (r) {
        if (!r.permissions || !r.permissions.push) throw new Error("Esta chave só lê. Crie com Contents: Read and write.");
        try { (lembrar ? localStorage : sessionStorage).setItem(CHAVE, chave); } catch (e) { throw new Error("O navegador não deixou guardar a chave."); }
        return { ok: true };
      });
    }
    function api(metodo, caminho, corpo, cab) {
      var c = caminho.replace(/^.*?api\//, "");
      if (c === "estado") return Promise.resolve({ tem_senha: true, logado: !!lembrada(), nuvem: true });
      if (c === "sair") { esquecer(); return Promise.resolve({ ok: true }); }
      if (!lembrada()) return erro("Entre primeiro.");
      if (c === "demandas") return Promise.resolve(metodo === "GET" ? [] : { ok: true });
      if (c === "conteudo") return metodo === "GET" ? ler().then(function (j) { versao = j.sha; return j.dados; }) : gravar(corpo, "Site atualizado pelo painel");
      if (c === "arquivos") return gh("GET", "/git/trees/" + encodeURIComponent(ramo) + "?recursive=1").then(function (j) {
        return j.tree.filter(function (a) { return a.type === "blob" && /^(img|video|som|uploads)\//.test(a.path); }).map(function (a) { return a.path; });
      });
      if (c === "backups") return gh("GET", "/commits?path=" + CONTEUDO + "&sha=" + encodeURIComponent(ramo) + "&per_page=50").then(function (l) {
        copias = {};
        return l.slice(1).map(function (k) { var d = new Date(k.commit.committer.date), n = "conteudo-" + d.getFullYear() + dois(d.getMonth() + 1) + dois(d.getDate()) + "-" + dois(d.getHours()) + dois(d.getMinutes()) + dois(d.getSeconds()) + ".json"; copias[n] = k.sha; return n; });
      });
      if (c === "restaurar") { if (!copias[corpo.arquivo]) return erro("Cópia não encontrada."); return ler(copias[corpo.arquivo]).then(function (j) { return gravar(j.dados, "Voltou para uma cópia anterior"); }); }
      if (c === "upload") {
        var nome = decodeURIComponent((cab || {})["X-Nome-Arquivo"] || "arquivo").normalize("NFKD").replace(/[^a-zA-Z0-9._-]/g, "-").replace(/-+/g, "-").toLowerCase();
        if (!EXT.test(nome)) return erro("Tipo de arquivo não aceito.");
        if (corpo.size > 25 * 1024 * 1024) return erro("Pela internet, cada arquivo pode ter até 25 MB.");
        var ext = nome.match(EXT)[0], final = "uploads/" + (nome.slice(0, -ext.length).replace(/^[-.]+|[-.]+$/g, "").slice(0, 50) || "arquivo") + "-" + Math.random().toString(16).slice(2, 8) + ext;
        return corpo.arrayBuffer().then(function (b) { return gh("PUT", "/contents/" + final, { message: "Arquivo enviado pelo painel", content: base64(b), branch: ramo }); }).then(function () { return { caminho: final }; });
      }
      return erro("Não encontrado.");
    }
    // setor de marketing: outro repositório (privado) do mesmo dono, com a mesma chave
    function outro(repo) {
      return function (metodo, caminho, corpo, cru) {
        var op = { method: metodo, cache: "no-store", headers: { Accept: cru ? "application/vnd.github.raw+json" : "application/vnd.github+json", Authorization: "Bearer " + lembrada(), "X-GitHub-Api-Version": "2022-11-28" } };
        if (corpo) op.body = JSON.stringify(corpo);
        return fetch(caminho === "/graphql" ? API + caminho : API + "/repos/" + repo + caminho, op).catch(function () { throw new Error("Sem internet ou o GitHub não respondeu."); }).then(function (r) {
          if (r.status === 401) { esquecer(); throw new Error("A chave não vale mais. Saia e entre com uma chave nova."); }
          if (r.status === 409 || r.status === 422) throw new Error("Mudou em outro aparelho. Toque em Atualizar e tente de novo.");
          if (!r.ok) throw new Error(r.status === 403 || r.status === 404 ? "A chave não tem permissão no marketing." : "O GitHub respondeu erro " + r.status + ".");
          return cru ? r.arrayBuffer() : r.json();
        });
      };
    }
    return { api: api, entrar: entrar, repo: cfg.repo, marketing: /^[\w.-]+\/[\w.-]+$/.test(cfg.marketing || "") ? cfg.marketing : "", outro: outro, base64: base64 };
  }
  // raiz = caminho até a raiz do site ("" no site, "../" no painel)
  function achar(raiz) {
    return fetch(raiz + "dados/nuvem.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (c) { return c && /^[\w.-]+\/[\w.-]+$/.test(c.repo || "") ? criar(c) : null; }).catch(function () { return null; });
  }
  window.MarcaoNuvem = { achar: achar, criar: criar, temChave: function () { return !!lembrada(); } };
})();
