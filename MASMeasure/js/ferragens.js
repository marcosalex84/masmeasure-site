/* MASMeasure - lista de ferragens: ver, alterar, copiar, baixar e mandar por WhatsApp.
   O programa calcula; o que a pessoa muda fica no projeto como diferença (ferAj: {nome: {d: a mais ou a menos, x: tirada, n: outro nome}}) e o que ela acrescenta fica em ferEx [{n, q}].
   Assim, se o projeto mudar depois, a conta se refaz e a diferença continua valendo. Entra no preço por __ferr.ajusta, chamado em Ke (projetar.js). */
window.__ferr = (function () {
  "use strict";
  var ORD = [/^Dobradi/i, /^Pist/i, /^trilho/i, /^(Puxador|Fecho|Perfil puxador|Ponteiras)/i, /porta de correr/i, /cabideiro|calceiro/i, /LED/i];
  function api() { return window.__deskApi; }
  function r2(x) { return Math.round(x * 100) / 100; }
  function tq(x) { return String(r2(x)).replace(".", ","); }
  function lim(x) { return String(x == null ? "" : x).replace(/\s+/g, " ").trim(); }
  function serve(n) { return !/^(Chapa |M\. fita|M\u00f3dulo: )/.test(n) && !/^Puxador cava/i.test(n) && (!/^(Porta de |Vidro |Espelho |Lapida\u00e7\u00e3o: |Perfil e montagem: )/.test(n) || /^(Espelho colado|Lapida\u00e7\u00e3o: espelho colado)/.test(n)); } // vidro e espelho avulso têm a lista deles; cava é usinagem
  function bonito(n) { return n.replace(/^Dobradiças especiais/, "Dobradiça especial").replace(/^Dobradiças/, "Dobradiça").replace(/^Puxadores/, "Puxador").replace(/^trilho telescópico/i, "Corrediça telescópica").replace(/^trilho invisível/i, "Corrediça invisível").replace(/(\d)mm$/, "$1 mm").replace(/ \((m²|m|un)\)$/, "").replace(/^Lapidação: espelho/, "Lapidação do espelho"); }
  function un(n) { return /^trilho (teles|invis)/i.test(n) ? "par" : api().un(n); }

  /* devolve o que somar ou tirar do material do projeto */
  function ajusta(o, soltas, p) {
    var C = {}, ord = [], out = []; o.mods.forEach(function (m) { m.material.forEach(poe); }); soltas.forEach(poe);
    function poe(c) { if (typeof c[1] !== "number" || !serve(c[0])) return; if (!(c[0] in C)) { C[c[0]] = 0; ord.push(c[0]); } C[c[0]] += c[1]; }
    o.ferC = C; Object.keys(p.ferAj || {}).forEach(function (n) { if (!(C[n] > 0)) return; var d = final(n, C[n], p) - C[n]; if (Math.abs(d) > 1e-9) out.push([n, d]); });
    (p.ferEx || []).forEach(function (e) { if (lim(e.n) && +e.q > 0) out.push([lim(e.n), +e.q]); }); return out;
  }
  function final(n, c, p) { var a = (p.ferAj || {})[n]; return !a ? c : a.x ? 0 : Math.max(0, r2(c + (+a.d || 0))); }
  function lista(K) {
    var p = api().aa(), C = K.ferC || {}, L = [];
    Object.keys(C).filter(function (n) { return C[n] > 1e-9; }).forEach(function (n) { var a = (p.ferAj || {})[n] || {}; L.push({ k: n, calc: r2(C[n]), q: final(n, C[n], p), n: a.n || bonito(n), un: un(n), x: !!a.x }); });
    function g(n) { for (var i = 0; i < ORD.length; i++) if (ORD[i].test(n)) return i === 3 && /porta de correr/i.test(n) ? 4 : i; return 9; }
    L.sort(function (a, b) { return g(a.k) - g(b.k) || (a.k < b.k ? -1 : 1); });
    (p.ferEx || []).forEach(function (e) { L.push({ e: e, k: lim(e.n), q: +e.q || 0, n: e.n || "", un: lim(e.n) ? un(lim(e.n)) : "un" }); }); return L;
  }
  function validas(K) { return lista(K).filter(function (r) { return !r.x && r.q > 0 && lim(r.n); }); }
  function arquivo() { return window.__lcc.arquivo().replace(/^LCC- /, "Ferragens- "); }
  function tabela(K) { return validas(K).map(function (r) { return [r2(r.q), r.un, lim(r.n)]; }); }
  function xls(K) { return api().xlsx([["Qtd", "Un", "Ferragem"]].concat(tabela(K)), "Ferragens", true); }
  function msg(K, pedido) { return (pedido ? "Olá! Quero fazer o pedido destas ferragens:" : "Olá! Pode me passar o preço e o prazo destas ferragens?") + "\n\nReferência: " + arquivo().replace(/^Ferragens- |\.xlsx$/g, "") + "\n\n" + tabela(K).map(function (r) { return "• " + tq(r[0]) + " " + (r[1] === "par" && r[0] !== 1 ? "pares" : r[1]) + " - " + r[2]; }).join("\n"); }

  var css = document.createElement("style");
  css.textContent = ".frg-l{border:1px solid var(--line);border-radius:10px;padding:10px;margin-bottom:0;display:grid;grid-template-columns:1fr 44px;gap:8px;align-items:center}.frg-l input{min-width:0;box-sizing:border-box}.frg-l>.rm-in{width:100%}.frg-q{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}.frg-n{display:flex;align-items:center;gap:6px}.frg-n .btn{min-width:44px;min-height:44px;padding:0}.frg-n input{width:62px;text-align:center}.frg-p{display:flex;align-items:center;gap:6px;font-size:13px;color:var(--muted)}.frg-p input{width:76px}.frg-c{grid-column:1/-1;font-size:13px;color:var(--muted)}.frg-l.mu{box-shadow:inset 4px 0 var(--tape)}.frg-t{display:flex;justify-content:space-between;gap:12px;padding:10px 0;font-weight:700}@media(min-width:700px){.frg-l{grid-template-columns:1fr auto 44px}.frg-q{grid-column:auto;order:0}.frg-l>.lc-d{order:1}.frg-c{order:2}}";
  document.head.appendChild(css);

  function tela(b, K) {
    var A = api(), f = A.f, ma = A.ma, w = A.w, p = A.aa(), L = lista(K), bar = f("div", "rm-add"), vai = L.filter(function (r) { return !r.x; }), fora = L.filter(function (r) { return r.x; });
    function salva(y) { A.Ea(); var t = b.scrollTop; b.textContent = ""; tela(b, A.Ke()); b.scrollTop = t; if (y) y(); }
    function aj(k) { var o = p.ferAj || (p.ferAj = {}); return o[k] || (o[k] = {}); }
    function limpa(k) { var a = p.ferAj[k]; if (!a.d && !a.x && !a.n) delete p.ferAj[k]; }
    function cheia(faz) { return function () { var k = A.Ke(); if (!validas(k).length) { A.Ga("A lista está vazia."); return; } faz(k); }; }
    bar.appendChild(ma("Enviar por WhatsApp", "primary", cheia(function (k) {
      function manda(q) { window.open("https://wa.me/?text=" + encodeURIComponent(msg(k, q)), "_blank", "noopener"); }
      A.er("O que você quer mandar?", "Vai a lista em texto, sem os preços. Você escolhe o contato no WhatsApp.", null, [["Pedir orçamento", "primary", function () { manda(false); }], ["Fazer o pedido", "", function () { manda(true); }], ["Cancelar", "", function () {}]]);
    })));
    bar.appendChild(ma("Copiar", "", cheia(function (k) { var t = tabela(k); A.st(t.map(function (r) { return tq(r[0]) + "\t" + r[1] + "\t" + r[2]; }).join("\r\n"), "Copiado: " + t.length + (t.length === 1 ? " item." : " itens.")); })));
    bar.appendChild(ma("Baixar Excel", "", cheia(function (k) { A.baixaP(arquivo(), new Blob([xls(k)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), "Salvo: " + arquivo()); })));
    b.appendChild(bar);
    b.appendChild(f("p", "rm-note", vai.length ? "O programa calcula pelas peças do projeto. O que você mudar aqui vale para este projeto e entra no orçamento." : "Nenhuma ferragem ainda. Coloque os móveis ou adicione um item."));
    var tot = 0, sem = 0;
    vai.forEach(function (r) {
      var l = f("div", "frg-l"), n = document.createElement("input"), q = f("div", "frg-q"), c = f("div", "frg-n"), i = document.createElement("input"), pr = f("label", "frg-p"), v = document.createElement("input"), pm = r.k ? A.pm(r.k) : null, x = f("button", "lc-d", "×"), dif = !r.e && Math.abs(r.q - r.calc) > .001;
      if (dif || r.e || !r.e && r.n !== bonito(r.k)) l.classList.add("mu");
      n.className = i.className = v.className = "rm-in"; n.type = i.type = v.type = "text"; n.value = r.n; n.placeholder = "Nome da ferragem"; n.setAttribute("aria-label", "Nome da ferragem"); n.maxLength = 80;
      n.addEventListener("change", function () { var t = lim(n.value); if (r.e) r.e.n = t; else { aj(r.k).n = t && t !== bonito(r.k) ? t : ""; limpa(r.k); } salva(); });
      function poe(y) { y = Math.max(0, r2(y)); if (r.un !== "m" && r.un !== "m²") y = Math.round(y); if (r.e) r.e.q = y; else { aj(r.k).d = r2(y - r.calc); limpa(r.k); } salva(); }
      i.inputMode = "decimal"; i.value = tq(r.q); i.setAttribute("aria-label", "Quantidade de " + r.n); i.addEventListener("change", function () { poe(w(i.value)); });
      c.appendChild(ma("−", "", function () { poe(r.q - 1); })); c.appendChild(i); c.appendChild(ma("+", "", function () { poe(r.q + 1); })); c.appendChild(f("span", "", r.un));
      v.inputMode = "decimal"; v.placeholder = "R$"; v.value = pm == null ? "" : String(pm).replace(".", ","); v.setAttribute("aria-label", "Preço de " + r.n + " por " + r.un); v.disabled = !r.k; v.addEventListener("change", function () { var y = lim(v.value) === "" ? "" : w(v.value); A.poePreco(r.k, y); salva(); });
      pr.appendChild(f("span", "", "R$/" + r.un)); pr.appendChild(v); q.appendChild(c); q.appendChild(pr);
      x.type = "button"; x.setAttribute("aria-label", "Tirar " + (r.n || "item")); x.addEventListener("click", function () { if (r.e) p.ferEx.splice(p.ferEx.indexOf(r.e), 1); else aj(r.k).x = 1; salva(); });
      l.appendChild(n); l.appendChild(x); l.appendChild(q); if (pm == null) sem++; else tot += pm * r.q;
      var t = [dif ? "Calculado: " + tq(r.calc) + " " + r.un : "", pm == null ? "Sem preço: fica fora da soma" : ""].filter(Boolean).join(" · "); if (t) l.appendChild(f("span", "frg-c", t)); b.appendChild(l);
    });
    if (vai.length) { var tt = f("div", "frg-t"); tt.appendChild(f("span", "", "Seu custo" + (sem ? " (falta preço em " + sem + ")" : ""))); tt.appendChild(f("span", "", tot.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }))); b.appendChild(tt); }
    var ad = f("div", "rm-add"); ad.appendChild(ma("+ Adicionar ferragem", "", function () { (p.ferEx || (p.ferEx = [])).push({ n: "", q: 1 }); salva(function () { var u = b.querySelectorAll(".frg-l input[placeholder='Nome da ferragem']"); u = u[u.length - 1]; u.scrollIntoView({ block: "center" }); u.focus(); }); }));
    if (Object.keys(p.ferAj || {}).length) ad.appendChild(ma("Voltar ao calculado", "", function () { A.er("Voltar ao calculado?", "As quantidades, os nomes e os itens que você tirou voltam ao que o programa calculou. O que você adicionou e os preços continuam.", null, [["Voltar", "primary", function () { p.ferAj = {}; salva(); }], ["Cancelar", "", function () {}]]); }));
    b.appendChild(ad);
    if (fora.length) { b.appendChild(f("span", "rm-ang-t", "Tirados da lista")); var rf = f("div", "rm-add"); fora.forEach(function (r) { rf.appendChild(ma("Pôr de volta: " + r.n, "", function () { delete p.ferAj[r.k].x; limpa(r.k); salva(); })); }); b.appendChild(rf); }
  }
  return { ajusta: ajusta, tela: tela, texto: msg, tabela: tabela, conta: function (K) { return validas(K).length; }, zip: function (K) { return validas(K).length ? { name: "produzir/" + arquivo(), data: xls(K) } : null; } };
})();
