/* MASMeasure - lista de corte (LCC) no formato do sistema de otimização:
   quantidade, comprimento, largura, nome, fita comp. 1, comp. 2, larg. 1, larg. 2, material. Sem título, sem linha vazia, sem formatação.
   Dá para ver, editar, copiar tudo e baixar em Excel. O que é salvo aqui vale para o projeto todo (plano de corte, etiquetas, montagem, 3D e preço). */
(function () {
  "use strict";
  var A = window.__deskApi; if (!A) return; var f = A.f, ma = A.ma, w = A.w, D = null, suja = false, copiou = false;
  var css = document.createElement("style");
  css.textContent = ".lc-b{position:sticky;top:0;z-index:3;display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 0;background:var(--lcf,var(--ground))}.lc-b .btn{min-height:44px}.lc-s{margin-left:auto;font-size:13px;color:var(--muted)}.lc-w{overflow:auto;min-height:240px;-webkit-overflow-scrolling:touch;border:1px solid var(--line);border-radius:10px}.lc-t{border-collapse:collapse;font-size:14px;width:100%}.lc-t th{padding:7px 5px;font-size:12px;font-weight:600;text-align:left;color:var(--muted);white-space:nowrap;border-bottom:1px solid var(--line);position:sticky;top:0;z-index:1;background:var(--panel)}.lc-t td{padding:2px;border-bottom:1px solid var(--line)}.lc-t input{box-sizing:border-box;width:100%;min-height:38px;padding:0 7px;border:1px solid transparent;border-radius:6px;background:none;color:inherit;font:inherit;font-size:16px}.lc-t input:focus{border-color:var(--tape);background:var(--panel);outline:0}.lc-t .q{width:48px;min-width:48px}.lc-t .m{width:76px;min-width:76px}.lc-t .n{min-width:190px}.lc-t .k{min-width:235px}.lc-x{width:36px;height:36px;padding:0;border:1px solid var(--line);border-radius:6px;background:none;color:inherit;font:700 15px var(--body)}.lc-x[aria-pressed=true]{background:var(--tape);border-color:var(--tape);color:var(--tape-ink)}.lc-d{width:38px;height:38px;border:0;background:none;color:var(--danger,#d02835);font-size:20px}.lc-t tr.mu{box-shadow:inset 4px 0 var(--tape)}.lc-t tr.er{box-shadow:inset 4px 0 #d02835}.lc-t tr.er td{background:rgba(208,40,53,.12)}@media(max-width:760px){.lc-s{width:100%;margin:0}}";
  document.head.appendChild(css);

  function lim(x) { return String(x == null ? "" : x).replace(/[\t\r\n]+/g, " ").replace(/\s+/g, " ").trim(); }
  function matT(m) { var s = MASCalc.separar(m); return s[1] === "" ? lim(m).toUpperCase() : lim(s[0]).toUpperCase() + " " + (s[1] < 10 ? "0" : "") + String(s[1]).replace(".", ","); }
  function matI(t) { var r = /^(.*?)\s*(\d+(?:[.,]\d+)?)\s*(?:mm)?$/i.exec(lim(t)); return r && r[1] ? r[1].trim() + String(+r[2].replace(",", ".")).replace(".", ",") + "mm" : lim(t); }
  function num(x) { return Math.round(w(x) * 10) / 10; }
  function tn(x) { return String(num(x)).replace(".", ","); }
  function lamDe(b) { var c = (b[0] ? 1 : 0) + (b[1] ? 1 : 0), l = (b[2] ? 1 : 0) + (b[3] ? 1 : 0); return c || l ? "LAM" + (c ? " " + c + "C" : "") + (l ? " " + l + "L" : "") : "NÃO LAMINAR"; }
  function lados(lam) { return (MASCalc.LADOS[MASCalc.lam(lam)] || [0, 0, 0, 0]).map(function (x) { return x ? 1 : 0; }); }

  /* linhas da lista, juntas por material (as chapas mais grossas primeiro), na ordem dos módulos */
  function linhas(K) {
    var L = [], ord = [];
    function poe(u, key, letra, mi) {
      if (typeof u.qtd !== "number" || !(u.qtd > 0)) return; var m = u.matT || matT(u.mat); if (ord.indexOf(m) < 0) ord.push(m);
      var r = { key: key, id: u.id, sg: u.sg || "", mi: mi, q: u.qtd, c: num(u.comp), l: num(u.larg), n: u.nomeT || lim(MASCalc.nomePeca(u.nome, letra) + (letra ? " " + letra : "")).toUpperCase(), b: u.fl ? u.fl.slice() : lados(u.lam), m: m, mat: u.mat, lam: u.lam, u: u };
      r.o = copia(r); L.push(r);
    }
    K.mods.forEach(function (M) { M.pecas.forEach(function (u) { poe(u, M.key, M.letra); }); });
    if (K.extras) K.extras.pecas.forEach(function (u) { poe(u, null, "", /^m\d+$/.test(u.id) ? +u.id.slice(1) : null); });
    function g(m) { var x = /(\d+(?:,\d+)?)$/.exec(m); return x ? w(x[1]) : 0; }
    ord = ord.map(function (m, i) { return [m, i]; }).sort(function (a, b) { return g(b[0]) - g(a[0]) || a[1] - b[1]; }).map(function (x) { return x[0]; });
    return L.map(function (r, i) { return [r, i]; }).sort(function (a, b) { return ord.indexOf(a[0].m) - ord.indexOf(b[0].m) || a[1] - b[1]; }).map(function (x) { return x[0]; });
  }
  function copia(r) { return JSON.stringify([w(r.q), num(r.c), num(r.l), lim(r.n), r.b, lim(r.m)]); }
  function mudou(r) { return r.novo || copia(r) !== r.o; }
  function tabela(L) { return L.map(function (r) { return [w(r.q), num(r.c), num(r.l), lim(r.n), r.b[0] ? "X" : "", r.b[1] ? "X" : "", r.b[2] ? "X" : "", r.b[3] ? "X" : "", lim(r.m)]; }); }
  function texto(L) { return tabela(L).map(function (r) { return r.map(function (x) { return typeof x === "number" ? tn(x) : x; }).join("\t"); }).join("\r\n"); }
  function arquivo() { var a = A.Za(), n = [a.obra || A.aa().cliente, a.ambiente].map(lim).filter(Boolean).join(" ") || "projeto"; return "LCC- " + n.replace(/[\\\/:*?"<>|]+/g, "").replace(/\s+/g, " ").trim() + ".xlsx"; }

  /* ---------- tela ---------- */
  function carrega() { window.__ajS = []; A.zeraCalc(); var K = A.Ke(); D = { L: linhas(K), fora: [], velhas: 0 }; var aj = A.aa().pcAj || {}; Object.keys(aj).forEach(function (k) { Object.keys(aj[k] || {}).forEach(function (i) { var e = aj[k][i]; if (e && e.o && window.__ajS.indexOf(e) < 0) D.velhas++; }); }); suja = false; copiou = false; }
  function marca() { suja = !!D && (D.fora.length > 0 || D.L.some(mudou)); if (D && D.salvar) { D.salvar.hidden = !suja; D.info(); } }
  function falha() { // linha que não serve para o corte
    for (var i = 0; i < D.L.length; i++) { var r = D.L[i], e = !(w(r.q) > 0) || w(r.q) % 1 ? "a quantidade" : !(w(r.c) > 0) ? "o comprimento" : !(w(r.l) > 0) ? "a largura" : !lim(r.n) ? "o nome" : !lim(r.m) ? "o material" : ""; if (e) { if (r.tr) { r.tr.classList.add("er"); r.tr.scrollIntoView({ block: "center" }); } A.Ga("Linha " + (i + 1) + ": confira " + e + "."); return true; } }
    if (!D.L.length) { A.Ga("A lista está vazia."); return true; } return false;
  }
  function tela(b) {
    if (!D) carrega(); b.textContent = "";
    var bar = f("div", "lc-b"), inf = f("span", "lc-s"); bar.appendChild(ma("Copiar tudo", "primary", copiar)); bar.appendChild(ma("Baixar Excel", "", baixar));
    D.salvar = ma("Salvar mudanças", "", function () { salvar(true); }); bar.appendChild(D.salvar); bar.appendChild(inf); b.appendChild(bar);
    D.info = function () { var q = D.L.reduce(function (t, r) { return t + w(r.q); }, 0); inf.textContent = D.L.length + (D.L.length === 1 ? " linha" : " linhas") + " · " + q + (q === 1 ? " peça" : " peças") + (suja ? " · mudanças não salvas" : ""); };
    if (D.velhas) b.appendChild(f("p", "rm-note bad", (D.velhas === 1 ? "Uma mudança antiga não vale mais" : D.velhas + " mudanças antigas não valem mais") + ", porque o módulo mudou depois. Essas peças voltaram para a medida calculada."));
    var W = f("div", "lc-w"), T = f("table", "lc-t"), H = f("thead"), h = f("tr"), B = f("tbody"), dl = f("datalist"); dl.id = "lcMat"; var vis = {};
    ["Qtd", "Comp.", "Larg.", "Nome da peça", "C1", "C2", "L1", "L2", "Material", ""].forEach(function (t, i) { var x = f("th", "", t); if (i > 3 && i < 8) x.title = "Fita no " + (i < 6 ? "comprimento " : "lado da largura ") + (i % 2 ? 2 : 1); h.appendChild(x); }); H.appendChild(h); T.appendChild(H); T.appendChild(B);
    D.L.forEach(function (r) { if (!vis[r.m]) { vis[r.m] = 1; var o = f("option"); o.value = r.m; dl.appendChild(o); } });
    D.L.forEach(function (r) { B.appendChild(linha(r)); }); W.appendChild(T); W.appendChild(dl); b.appendChild(W);
    var p = f("div", "rm-add"); p.appendChild(ma("+ Adicionar peça", "", function () { var u = D.L[D.L.length - 1], r = { key: null, novo: true, q: 1, c: "", l: "", n: "", b: [1, 0, 0, 0], m: u ? u.m : "", o: "" }; D.L.push(r); B.appendChild(linha(r)); marca(); var i = r.tr.querySelectorAll("input")[1]; r.tr.scrollIntoView({ block: "center" }); i.focus(); }));
    if (Object.keys(A.aa().pcAj || {}).some(function (k) { return Object.keys(A.aa().pcAj[k] || {}).length; })) p.appendChild(ma("Voltar às medidas calculadas", "", function () { A.er("Voltar às medidas calculadas?", "Todas as peças que você mudou ou tirou voltam ao que o programa calculou. As peças que você adicionou continuam.", null, [["Voltar", "primary", function () { A.aa().pcAj = {}; A.Ea(); D = null; tela(b); A.Ga("Lista de volta às medidas calculadas."); }], ["Cancelar", "", function () {}]]); }));
    b.appendChild(p); b.appendChild(f("p", "rm-note", "Copiar tudo já leva as colunas nesta ordem, sem o título: é só colar no sistema de corte. O que você salvar aqui vale também para o plano de corte, as etiquetas, a montagem e o preço."));
    marca();
  }
  function linha(r) {
    var tr = f("tr"); r.tr = tr; function m2() { tr.classList.remove("er"); tr.classList.toggle("mu", mudou(r)); marca(); }
    [["q", "q", "Quantidade", 1], ["c", "m", "Comprimento", 1], ["l", "m", "Largura", 1], ["n", "n", "Nome da peça"], 0, 1, 2, 3, ["m", "k", "Material"]].forEach(function (z) {
      var td = f("td"); if (typeof z === "number") { var x = f("button", "lc-x", r.b[z] ? "X" : ""); x.type = "button"; x.setAttribute("aria-label", "Fita: " + ["comprimento 1", "comprimento 2", "largura 1", "largura 2"][z]); x.setAttribute("aria-pressed", !!r.b[z]); x.addEventListener("click", function () { r.b[z] = r.b[z] ? 0 : 1; x.textContent = r.b[z] ? "X" : ""; x.setAttribute("aria-pressed", !!r.b[z]); m2(); }); td.appendChild(x); }
      else { td.className = z[1]; var i = document.createElement("input"); i.type = "text"; i.setAttribute("aria-label", z[2]); if (z[3]) i.inputMode = "decimal"; if (z[0] === "m") i.setAttribute("list", "lcMat"); i.value = z[3] ? (r[z[0]] === "" ? "" : tn(r[z[0]])) : r[z[0]]; i.addEventListener("input", function () { r[z[0]] = i.value; m2(); }); if (!z[3]) i.addEventListener("blur", function () { r[z[0]] = i.value = lim(i.value).toUpperCase(); m2(); }); td.appendChild(i); }
      tr.appendChild(td);
    });
    var t = f("td"), x = f("button", "lc-d", "×"); x.type = "button"; x.setAttribute("aria-label", "Excluir a linha " + r.n); x.addEventListener("click", function () { D.L.splice(D.L.indexOf(r), 1); if (!r.novo) D.fora.push(r); tr.remove(); marca(); }); t.appendChild(x); tr.appendChild(t); tr.classList.toggle("mu", mudou(r)); return tr;
  }

  /* ---------- salvar no projeto ---------- */
  function salvar(aviso) {
    if (D.L.length && falha()) return false; var p = A.aa(), aj = p.pcAj || (p.pcAj = {}), ex = p.pcExtras || (p.pcExtras = []), tira = [];
    function grava(r, v) { (aj[r.key] || (aj[r.key] = {}))[r.id] = v; }
    D.fora.forEach(function (r) { if (r.key) grava(r, Object.assign({}, (aj[r.key] || {})[r.id], { qtd: 0, o: r.sg })); else if (r.mi != null) tira.push(r.mi); });
    D.L.forEach(function (r) {
      if (!mudou(r)) return; var a = JSON.parse(r.o || "[]"), v = { qtd: w(r.q), comp: num(r.c), larg: num(r.l) }, n = lim(r.n), m = lim(r.m);
      if (r.key) { var ant = (aj[r.key] || {})[r.id] || {}; ["nomeT", "mat", "matT", "lam", "fl"].forEach(function (k) { if (ant[k] != null) v[k] = ant[k]; }); if (n !== a[3]) v.nomeT = n; if (m !== a[5]) { v.matT = m; v.mat = interno(m); } if (JSON.stringify(r.b) !== JSON.stringify(a[4])) { v.lam = lamDe(r.b); v.fl = r.b.slice(); } v.o = r.sg; grava(r, v); return; }
      var e = r.mi != null ? ex[r.mi] : { papel: "caixa" }; if (!e) return; Object.assign(e, v, { nome: n.replace(/\s+/g, "_"), nomeT: n, lam: lamDe(r.b), fl: r.b.slice(), mat: r.novo || m !== a[5] ? interno(m) : e.mat, matT: m }); if (r.novo) ex.push(e);
    });
    tira.sort(function (a, b) { return b - a; }).forEach(function (i) { ex.splice(i, 1); });
    A.Ea(); var room = A.Za(); if (lim(room.obra) && lim(room.ambiente) && window.__progSalvar) window.__progSalvar(null, true);
    D = null; suja = false; copiou = false; carrega(); if (aviso) { var b = document.getElementById("pjPcBody"), y = b.scrollTop; tela(b); b.scrollTop = y; A.Ga("Lista salva no projeto."); } return true;
  }
  function interno(m) { var t = null; D.L.some(function (r) { if (r.mat && r.o && JSON.parse(r.o)[5] === m) { t = r.mat; return true; } return false; }); return t || matI(m); }

  /* ---------- copiar e baixar ---------- */
  function antes(o, faz) { // com mudança sem salvar, avisa que o que sai fica diferente do que está guardado
    if (falha()) return; if (!suja) { faz(); return; }
    A.er("A lista tem mudanças não salvas", "Se você " + o.v + " sem salvar, " + o.d + " vai ficar diferente da lista de peças salva no projeto. As etiquetas e o plano de corte continuam com a lista antiga.", null, [["Salvar e " + o.v2, "primary", function () { if (salvar(true)) faz(); }], [o.v2.replace(/^./, function (x) { return x.toUpperCase(); }) + " sem salvar", "", function () { copiou = true; faz(); }], ["Cancelar", "", function () {}]]);
  }
  function copiar() { antes({ v: "copiar", v2: "copiar", d: "o que foi copiado" }, function () { A.st(texto(D.L), "Copiado: " + D.L.length + (D.L.length === 1 ? " linha" : " linhas") + ". Cole no sistema de corte."); }); }
  function baixar() { antes({ v: "baixar", v2: "baixar", d: "o arquivo" }, function () { A.baixaP(arquivo(), new Blob([A.xlsx(tabela(D.L), "Plan1", true)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), "Salvo: " + arquivo()); }); }
  function sair(ir) { // devolve true quando já pode sair
    if (!suja) { D = null; return true; }
    A.er("Salvar as mudanças da lista?", copiou ? "Você já copiou ou baixou a lista com essas mudanças. Se sair sem salvar, ela vai ficar diferente da lista de peças do projeto." : "Se sair sem salvar, a lista volta para como estava.", null, [["Salvar", "primary", function () { if (salvar(false)) { D = null; ir(); A.Ga("Lista salva no projeto."); } }], ["Sair sem salvar", "", function () { D = null; suja = false; ir(); }], ["Continuar aqui", "", function () {}]]); return false;
  }
  window.addEventListener("beforeunload", function (e) { if (suja) { e.preventDefault(); e.returnValue = ""; } });
  window.__lcc = { tela: tela, sair: sair, arquivo: arquivo, dados: function (K) { return tabela(linhas(K)); }, texto: function () { return texto(D.L); }, abre: function () { D = null; } };
})();
