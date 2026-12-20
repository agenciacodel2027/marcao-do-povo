/* Contador do jogo: quantas pessoas abrem o jogo e quantas jogam.
   Só soma números (nada de nome, telefone ou localização). O total fica no Abacus, serviço grátis e sem cadastro.
   O jogo soma; o painel só lê. "Pessoa" = um aparelho/navegador, contado uma vez só. */
(function () {
  "use strict";
  var API = "https://abacus.jasoncameron.dev/", ESPACO = "cj-6fcd1a69f66b", MARCA = "marcaoJogoContador";
  function dia(atras) { // dia de Brasília, AAAA-MM-DD
    return new Date(Date.now() - (atras || 0) * 864e5).toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
  }
  function pedir(oque, chave) {
    return fetch(API + oque + "/" + ESPACO + "/" + chave, { cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", keepalive: oque === "hit" });
  }
  function marcas() { try { return JSON.parse(localStorage.getItem(MARCA) || "{}") || {}; } catch (e) { return {}; } }
  function marcar(nome, valor) { try { var m = marcas(); m[nome] = valor; localStorage.setItem(MARCA, JSON.stringify(m)); } catch (e) {} }
  function somar(chave, nome, valor) { // só marca como contado se o serviço confirmou
    pedir("hit", chave).then(function (r) { if (r.ok && nome) marcar(nome, valor); }).catch(function () {});
  }
  // no computador de teste e nos robôs não conta
  var vale = /(^|\.)omarcaodopovo\.com\.br$/.test(location.hostname) && !navigator.webdriver;
  function registrar(tipo) { // "abriu" ou "jogou": total, pessoas e pessoas do dia
    if (!vale) return;
    var m = marcas(), h = dia();
    somar(tipo + "-total");
    if (!m[tipo]) somar(tipo + "-pessoas", tipo, 1);
    if (m[tipo + "Dia"] !== h) somar(tipo + "-dia-" + h, tipo + "Dia", h);
  }
  var jogou = false;
  window.MarcaoContador = {
    dia: dia,
    abriu: function () { registrar("abriu"); },
    fase: function () { if (!jogou) { jogou = true; registrar("jogou"); } if (vale) somar("fases-total"); },
    zerou: function () { if (vale) somar("zerou-total"); },
    ler: function (chave) { // chave que ainda não existe = zero
      return pedir("get", chave).then(function (r) {
        if (r.status === 404) return 0;
        if (!r.ok) throw new Error("Erro " + r.status);
        return r.json().then(function (j) { return Number(j.value) || 0; });
      });
    }
  };
})();
