/* MASMeasure - puxador "Perfil" (pedido do Marcos, 26/12/2026): perfil de alumínio na ponta da porta, no lugar de um pedaço do MDF.
   Tem 35 mm (pfAlt, muda nas configurações) e o MDF sai com 35 a menos; a porta pronta continua do mesmo tamanho.
   Balcão: em cima da porta. Aéreo: embaixo. Gaveta: em cima. Armário alto: em pé. No módulo dá para trocar: pfv "h" deitado, "v" em pé.
   A peça ganha pf {a: altura do perfil, l: "t" em cima, "b" embaixo, "v" em pé}; quem posiciona (caixa.js e composto.js) chama cheia() antes e corta() depois. */
/* Modelos. perfil: encaixa no lugar de um pedaço do MDF. facetato (Rometal RM-183) e arezzo (Alternativa 1418): deitados na ponta da porta, tiram só 2 mm do MDF
   e levam sempre uma ponteira larga de cada lado, que toma o lugar do perfil: 70 mm no Facetato (desenho da PE-183) e 57,5 no Arezzo (ponteira 12).
   d: desconto no MDF; p: ponteira, cada lado; b: barra. O que a pessoa muda fica nos preços dela (pfD_, pfP_, pfB_ + modelo) e vale para os próximos projetos. */
window.__pfl = (function () {
  "use strict";
  var RX = /^(portas|porta|porta_basc|frente_gav)$/, COR = { inox: "cinza", preto: "preto", branco: "branco", bronze: "champanhe", dourado: "champanhe" };
  function w(x) { x = typeof x === "number" ? x : parseFloat(String(x == null ? "" : x).replace(",", ".")); return isFinite(x) ? x : 0; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function pj() { return window.__deskApi.aa(); }
  function nm(p) { return String(p.nome).replace(/_[A-Z]+$/, ""); }
  var MD = { perfil: { n: "Perfil 35 mm", b: 6 }, facetato: { n: "Facetato", d: 2, p: 70, b: 3 }, arezzo: { n: "Arezzo", d: 2, p: 57.5, b: 3 } };
  function eh(k) { return Object.prototype.hasOwnProperty.call(MD, k); }
  function on() { return eh(pj().puxador); }
  function mod(m) { return m || (on() ? pj().puxador : "perfil"); }
  function cad(k, m, pad) { var v = window.__deskApi.sv(k + m); return v == null || v === "" ? pad : w(v); }
  function alt(m) { m = mod(m); if (m !== "perfil") return cad("pfD_", m, MD[m].d); var a = w(pj().pfAlt); return a >= 10 && a <= 100 ? a : 35; }
  function ptm(m) { m = mod(m); return m === "perfil" ? 1.5 : cad("pfP_", m, MD[m].p); } // quanto cada ponteira toma do perfil
  function barra(m) { return cad("pfB_", m, MD[m].b) === 6 ? 6 : 3; }
  function doNome(k) { return /Facetato/.test(k) ? "facetato" : /Arezzo/.test(k) ? "arezzo" : "perfil"; }
  function nome(m) { m = mod(m); var c = pj().puxCor || "inox"; return "Perfil puxador " + (m === "perfil" ? String(alt(m)).replace(".", ",") + " mm" : MD[m].n) + ", " + (m !== "perfil" && c === "dourado" ? "dourado" : COR[c] || "cinza"); }
  function lado(n, l, k, v) { // em que ponta da frente ele vai
    if (n === "frente_gav") return "t"; if (n === "porta_basc" || k === "basc") return l === "balcao" ? "t" : "b";
    if (v === "v" || v !== "h" && l === "alto") return "v"; return l === "aereo" ? "b" : "t";
  }
  function mudou(p, d) { return p.ajustado && w(p[d]) !== w((p.orig || {})[d]); } // medida digitada na lista de corte: já é a do MDF
  /* compra do perfil 35: barra de 6 m, R$ 30 o metro (Marcos, 26/12/2026). Puxador não leva emenda: cada pedaço sai inteiro de uma barra.
     Os móveis soltam um pedaço por medida (linha); no fim do cálculo do projeto, tira() recolhe e junta() divide nas barras.
     pfCob: "barra" (barras inteiras) ou "metro" (só o usado). pfPont "s": com ponteiras, um par por puxador, e o perfil sai 3 mm menor (1,5 de cada lado). */
  var SERRA = 5, LN = /^(Perfil puxador .+), pedaço de ([\d.]+) mm \((.+)\)$/;
  function metro() { return window.__deskApi.sv("pfCob") === "metro"; }
  function pont(m) { return mod(m) !== "perfil" || window.__deskApi.sv("pfPont") === "s"; }
  function corte(c, m) { return r1(Math.max(0, c - (pont(m) ? 2 * ptm(m) : 0))); }
  function linha(c, q, t, m) { return [nome(m) + ", pedaço de " + corte(c, m) + " mm (" + (t || "porta") + ")", q]; }
  function tira(l, P, em) { return l.filter(function (q) { var m = LN.exec(q[0]); if (!m) return true; for (var i = Math.round(w(q[1])); i > 0; i--) P.push({ k: m[1], c: +m[2], t: m[3], em: em || "Peça avulsa" }); return false; }); }
  function junta(P) {
    var mt = 0, np = 0, l = [], B = [], ks = []; P.forEach(function (p) { if (ks.indexOf(p.k) < 0) ks.push(p.k); });
    ks.forEach(function (k) {
      var b = [], m = 0, n = 0, mo = doNome(k), bm = barra(mo), L = bm * 1000, pt = pont(mo); P.filter(function (p) { return p.k === k; }).sort(function (x, y) { return y.c - x.c || (x.em < y.em ? -1 : x.em > y.em ? 1 : 0); }).forEach(function (p) { // do maior para o menor, na barra em que sobra menos
        n++; if (p.c < 5) return; m += p.c; var g = null; b.forEach(function (x) { if (x.sobra >= p.c && (!g || x.sobra < g.sobra)) g = x; }); if (!g) b.push(g = { k: k, ps: [], sobra: L, L: L }); g.ps.push(p); g.sobra = Math.max(0, r1(g.sobra - p.c - SERRA));
      });
      mt += m; B = B.concat(b); l.push(metro() ? [k + " (m)", Math.round(m) / 1000] : [k + ", barra de " + bm + " m (un)", b.length]); if (pt) { np += n; l.push([k.replace(/^P/, "Ponteiras do p"), n]); }
    });
    l = l.filter(function (q) { return q[1] > 0; }); return l.length ? { n: B.length, m: mt / 1000, p: P.filter(function (p) { return p.c >= 5; }).length, l: l, B: B, metro: metro(), pont: np } : null;
  }
  function v2(x) { return String(Math.round(x * 100) / 100).replace(".", ","); }
  function mm(x) { return String(x).replace(".", ","); }
  function pl(n, a, b) { return n + " " + (n === 1 ? a : b); }
  function aprov(o) { return Math.round(o.m * 1000 / Math.max(1, o.B.reduce(function (t, b) { return t + b.L; }, 0)) * 100); }
  function comprar(o) { return [6, 3].map(function (b) { var n = o.B.filter(function (x) { return x.L === b * 1000; }).length; return n ? pl(n, "barra", "barras") + " de " + b + " m" : ""; }).filter(Boolean).join(" e ") || "nenhuma barra"; }
  function texto(o) { return (o.metro ? v2(o.m) + " m usados" : comprar(o) + ", " + v2(o.m) + " m usados") + (o.pont ? ", " + pl(o.pont, "par", "pares") + " de ponteiras" : ""); }
  function grupos(b) { // pedaços iguais do mesmo móvel, juntos
    var g = []; b.ps.forEach(function (p) { var x = g.filter(function (y) { return y.c === p.c && y.em === p.em && y.t === p.t; })[0]; if (x) x.n++; else g.push({ c: p.c, em: p.em, t: p.t, n: 1 }); }); return g;
  }
  function cor(k) { return k.replace(/^Perfil puxador /, "").replace(/^(\d.* mm), (.+)$/, "$2, $1"); }
  function arq() { return window.__lcc.arquivo().replace(/^LCC- /, "Barras puxador- ").replace(/\.xlsx$/, ".pdf"); }
  function pdf(o) {
    var A = window.__deskApi, pg = [], T, y; function c1(x) { return x.toFixed(1); }
    function W(x, yy, t, s, n, c) { T.push((c || "0 0 0") + " rg BT /" + (n ? "F2" : "F1") + " " + s + " Tf " + c1(x) + " " + c1(yy) + " Td " + A.bo(t) + " Tj ET"); }
    function nova() { if (T) pg.push(T.join("\n")); T = []; y = 800; W(30, y, "PERFIL PUXADOR - APROVEITAMENTO DAS BARRAS", 13, true); W(30, y - 16, arq().replace(/^Barras puxador- |\.pdf$/g, ""), 10); W(30, y - 30, comprar(o) + ", " + pl(o.p, "pedaço", "pedaços") + ", " + v2(o.m) + " m usados, " + aprov(o) + "% aproveitado" + (o.pont ? ". Medidas com as ponteiras já descontadas" : ""), 9, false, "0.3 0.3 0.3"); W(30, 24, "Serra de " + SERRA + " mm por corte já descontada da sobra. Gerado com MASMeasure", 7.5, false, "0.4 0.4 0.4"); y -= 56; }
    nova(); o.B.forEach(function (b, i) {
      var g = grupos(b), x = 30, e = 535 / b.L; if (y - 44 - g.length * 12 < 40) nova(); W(30, y, "Barra " + (i + 1) + ": " + cor(b.k), 10, true); var s = "Sobra de " + mm(b.sobra) + " mm"; W(565 - A.ar(s, 9), y, s, 9); y -= 26;
      T.push("0.93 0.93 0.93 rg 0.4 0.4 0.4 RG 0.6 w 30 " + c1(y) + " 535 18 re B"); b.ps.forEach(function (p) { var l = p.c * e, t = mm(p.c); T.push("0.80 0.91 0.91 rg 0.2 0.35 0.36 RG 0.6 w " + c1(x) + " " + c1(y) + " " + c1(l) + " 18 re B"); if (A.ar(t, 8) < l - 3) W(x + (l - A.ar(t, 8)) / 2, y + 6, t, 8); x += (p.c + SERRA) * e; }); y -= 13;
      g.forEach(function (q) { W(34, y, q.n + " x " + mm(q.c) + " mm", 9, true); W(120, y, q.em + " (" + q.t + ")", 9); y -= 12; }); y -= 14;
    }); pg.push(T.join("\n")); return A.pgPdf(pg);
  }
  function tela(b, K) { // Produzir > Barras do puxador perfil
    var A = window.__deskApi, f = A.f, o = K.pfl; if (!o || !o.n) { b.appendChild(f("p", "rm-note", "Este projeto não usa o puxador perfil.")); return; }
    var bar = f("div", "rm-add"); bar.appendChild(A.ma("Ver e baixar em PDF", "primary", function () { A.pdfPronto("Barras do puxador", arq(), new Blob([pdf(o)], { type: "application/pdf" })); })); b.appendChild(bar);
    b.appendChild(f("p", "rm-note", "Comprar " + comprar(o) + ". São " + pl(o.p, "pedaço", "pedaços") + ", " + v2(o.m) + " m, com " + aprov(o) + "% aproveitado." + (o.pont ? " As ponteiras já estão descontadas." : "") + " A sobra já desconta " + SERRA + " mm de serra por corte."));
    o.B.forEach(function (x, i) {
      var c = f("div", "pf-b"), t = f("div", "pf-t"), s = f("div", "pf-s"); t.appendChild(f("b", "", "Barra " + (i + 1) + " · " + cor(x.k))); t.appendChild(f("span", "", "Sobra " + mm(x.sobra) + " mm")); c.appendChild(t);
      x.ps.forEach(function (p) { var q = f("i", "", p.c >= .092 * x.L ? mm(p.c) : ""); q.style.width = p.c / x.L * 100 + "%"; q.style.marginRight = SERRA / x.L * 100 + "%"; s.appendChild(q); }); s.setAttribute("aria-hidden", "true"); c.appendChild(s);
      grupos(x).forEach(function (q) { var l = f("div", "pf-l"); l.appendChild(f("b", "", q.n + " × " + mm(q.c) + " mm")); l.appendChild(f("span", "", q.em + " (" + q.t + ")")); c.appendChild(l); }); b.appendChild(c);
    });
  }
  var css = document.createElement("style"); css.textContent = ".pf-b{border:1px solid var(--line);border-radius:10px;padding:12px;margin-top:10px}.pf-t{display:flex;justify-content:space-between;gap:10px;font-size:14px}.pf-s{display:flex;height:26px;margin:8px 0;background:repeating-linear-gradient(45deg,#e6e8ea,#e6e8ea 5px,#f4f5f6 5px,#f4f5f6 10px);border:1px solid var(--line);border-radius:4px;overflow:hidden}.pf-c{display:grid;gap:8px;margin-top:8px}.pf-s i{border-right:1.5px solid #fff;flex:none;box-sizing:border-box;background:#0e7c86;color:#fff;font-style:normal;font-size:11px;line-height:24px;text-align:center;overflow:hidden}.pf-l{display:flex;gap:12px;font-size:14px;padding:3px 0}.pf-l b{min-width:112px;flex:none}"; document.head.appendChild(css);
  /* cadastro do orçamento, Ajustes e Cores: modelo, descontos, barra, como cobrar e ponteiras */
  function campo(b, A, t, v, a, z, faz) {
    var i = document.createElement("input"), g = A.f("div", "d3-w"), x0 = mm(v); b.appendChild(A.f("span", "rm-ang-t", t)); i.className = "rm-in"; i.type = "text"; i.inputMode = "decimal"; i.value = x0; i.setAttribute("aria-label", t);
    function vai(x) { x = r1(x); if (!(x >= a && x <= z)) { i.value = x0; A.Ga("Use de " + a + " a " + z + " mm."); return; } if (x !== v) faz(x); }
    i.addEventListener("change", function () { if (String(i.value).trim() === "") i.value = x0; else vai(w(i.value)); }); g.appendChild(A.ma("−", "", function () { vai(v - 1); })); g.appendChild(i); g.appendChild(A.ma("+", "", function () { vai(v + 1); })); b.appendChild(g);
  }
  function usa(m, A) { pj().puxador = m; if (m === "perfil" && pj().puxCor === "dourado") pj().puxCor = "bronze"; A.Ea(); }
  function cadastro(b, A, depois, dentro) { // dentro: já escolheu o modelo nos desenhos de Cores
    var c = A.f("div", "pf-c"); b.appendChild(c); pinta();
    function op(t, l, at, faz) { c.appendChild(A.f("span", "rm-ang-t", t)); c.appendChild(A.ee(l, at, function (v) { if (v === at) return; faz(v); pinta(); depois(); })); }
    function nota(t) { c.appendChild(A.f("p", "rm-note", t)); }
    function grava(k) { return function (v) { A.setServ(k, v); }; } function muda(k) { return function (v) { A.setServ(k, v); pinta(); depois(); }; }
    function pinta() {
      var m = mod(), o = A.Ke().pfl; c.textContent = "";
      if (!dentro) { op("Puxador em perfil: modelo", Object.keys(MD).map(function (k) { return { k: k, n: MD[k].n }; }), on() ? m : "", function (v) { usa(v, A); }); if (!on()) { nota("Este projeto usa outro puxador. Escolha um modelo para trocar o puxador do projeto."); if (!o) return; } }
      if (m === "perfil") { campo(c, A, "Altura do perfil (mm)", alt(m), 10, 100, function (x) { if (x === 35) delete pj().pfAlt; else pj().pfAlt = x; A.Ea(); pinta(); depois(); }); nota("O MDF da porta sai com " + mm(alt(m)) + " mm a menos; a porta pronta fica do mesmo tamanho."); }
      else {
        campo(c, A, "Desconto no MDF da porta (mm)", alt(m), 0, 20, muda("pfD_" + m)); campo(c, A, "Ponteira, de cada lado (mm)", ptm(m), 5, 150, muda("pfP_" + m));
        nota("Uma ponteira na direita e uma na esquerda, sempre. Numa porta de 600, o perfil sai com " + mm(corte(600, m)) + " mm." + (m === "arezzo" ? " A medida é a da ponteira 12. Se usar a 56 Slim, confira a medida dela e mude aqui." : ""));
      }
      nota("Em cima no balcão e nas gavetas, embaixo no aéreo e em pé no armário alto. Em cada módulo dá para trocar.");
      op("Tamanho da barra", [{ k: "3", n: "3 m" }, { k: "6", n: "6 m" }], String(barra(m)), grava("pfB_" + m));
      op("Como cobrar o perfil", [{ k: "barra", n: "Barra fechada" }, { k: "metro", n: "Metro usado" }], metro() ? "metro" : "barra", grava("pfCob"));
      nota("Barra fechada: cobra todas as barras que você precisa comprar. Metro usado: cobra só o que vai nos móveis." + (o ? " Neste projeto: " + v2(o.m) + " m, em " + comprar(o) + "." : ""));
      if (m === "perfil") { op("Ponteiras", [{ k: "n", n: "Sem ponteiras" }, { k: "s", n: "Com ponteiras" }], pont(m) ? "s" : "n", grava("pfPont")); nota("Com ponteiras, cada perfil sai 3 mm menor (1,5 de cada lado) e entra um par por puxador na lista de ferragens."); }
    }
  }
  /* marca de cada peça na lista de corte: se o puxador mudar, o ajuste feito para a medida antiga deixa de valer */
  function sinal(M, l) { return on() ? "pf" + alt() + (mod() === "perfil" ? "" : "d") + (M.pr && M.pr.pfv || "") + "|" : ""; }
  /* o: {l: camada, k: tipo, v: pfv, semPux: portas que descem e não têm puxador, vidro: portas de alumínio}; refaz(): conta o material de novo */
  function modulo(F, o, refaz) {
    if (!on() || !F || !F.pecas) return; var a = alt(), n = 0, T = {}; function poe(c, q, x) { var t = /gav/.test(x) ? "gaveta" : /basc/.test(x) || o.k === "basc" ? "basculante" : "porta", k = r1(c) + "|" + t; T[k] = (T[k] || 0) + q; } F.pecas = F.pecas.map(function (p) {
      var x = nm(p), q; if (p.cp || !(w(p.qtd) > 0) || !(RX.test(x) || F.canto && /^porta/.test(x)) || o.vidro && /^portas?$/.test(x) || o.semPux && p.pb) return p;
      var s = F.canto ? "t" : lado(x, o.l, o.k, o.v), d = s === "v" ? "larg" : "comp", c = s === "v" ? "comp" : "larg"; q = Object.assign({}, p, { pf: { a: a, l: s } });
      if (!mudou(p, d)) { if (w(p[d]) < a + 40) return p; q[d] = r1(w(p[d]) - a); if (q.orig) { q.orig = Object.assign({}, q.orig); q.orig[d] = q[d]; } }
      n += w(p.qtd); poe(w(p[c]), w(p.qtd), x); return q;
    }); if (!n) return; refaz();
    F.material = F.material.map(function (q) { if (!/^Puxador(es)?$/i.test(q[0]) || !(w(q[1]) > 0)) return q; var t = Math.min(n, w(q[1])); n -= t; return [q[0], w(q[1]) - t].concat(q.slice(2)); }).filter(function (q) { return !/^Puxador(es)?$/i.test(q[0]) || w(q[1]) > 0; }).concat(Object.keys(T).map(function (k) { k = k.split("|"); return linha(+k[0], T[k.join("|")], k[1]); }));
    F.pfN = Object.keys(T).map(function (k) { return { nome: "perfil_puxador", qtd: T[k], comp: corte(parseFloat(k)), larg: mod() === "perfil" ? a : 37, lam: "NÃO LAMINAR", papel: "frente", mat: "" }; });
  }
  function cheia(p) { // a peça do tamanho da porta pronta, para posicionar
    if (!p.pf) return p; var q = Object.assign({}, p, { pfO: p }); if (p.pf.l === "v") q.larg = w(p.larg) + p.pf.a; else q.comp = w(p.comp) + p.pf.a; return q;
  }
  /* depois de posicionar: separa cada frente em MDF e perfil. O perfil entra logo depois da porta dele */
  function corta(B, o) {
    var np = B.filter(function (b) { return /^portas?$/.test(b[7]); }).length, k = 0;
    return B.reduce(function (t, b) {
      var i = /^portas?$/.test(b[7]) ? k++ : 0, p = b[8]; if (!p || !p.pfO) return t.concat([b]); var a = p.pf.a, l = p.pf.l, c = b.slice(), f = b.slice(0, 6).concat(["pux", "perfil_puxador", null]); c[8] = p.pfO;
      if (l === "v") l = (b[9] && b[9].ab ? b[9].ab === "e" : np === 1 ? (o.cr ? o.cr === "e" : o.l !== "aereo") : i % 2 === 0 && i !== np - 1) ? "r" : "l"; // do lado contrário da dobradiça
      if (l === "t") c[3] = f[2] = b[3] - a; else if (l === "b") c[2] = f[3] = b[2] + a; else if (l === "r") c[1] = f[0] = b[1] - a; else c[0] = f[1] = b[0] + a;
      f[9] = l; return t.concat([c, f]);
    }, []);
  }
  /* desenho do perfil: costas, aba de cima virada para baixo e base que encosta no MDF. b: caixa inteira; l: ponta */
  function forma(b, l, m) {
    if (mod(m) !== "perfil") return deitado(b, l, ptm(m));
    var pe = l === "l" || l === "r", x0 = pe ? b[0] : b[2], x1 = pe ? b[1] : b[3], inv = l === "b" || l === "l", H = x1 - x0;
    function q(a0, a1, d0, d1) { var u = inv ? x1 - a1 : x0 + a0, v = inv ? x1 - a0 : x0 + a1; return pe ? [u, v, b[2], b[3], d0, d1] : [b[0], b[1], u, v, d0, d1]; }
    var D0 = b[4], D1 = b[5] + 2; return [q(4, H - 4, D0, D0 + 4), q(H - 4, H, D0, D1), q(H - Math.min(11, H * .3), H - 4, D1 - 3, D1), q(0, 4, D0, D1)];
  }
  /* Facetato e Arezzo: chapa em cima da ponta da porta, 37 mm de fundo, com a aba na frente; na ponteira a aba recua em curva até a face da porta. Porta estreita no lado do perfil: só ponteiras */
  function deitado(b, l, pt) {
    var pe = l === "l" || l === "r", inv = l === "b" || l === "l", y0 = pe ? b[0] : b[2], y1 = pe ? b[1] : b[3], c0 = pe ? b[2] : b[0], c1 = pe ? b[3] : b[1], D0 = b[4] - 1.5, F = b[5], D1 = D0 + 37, o = [], t = Math.min(pt, (c1 - c0) / 2);
    function q(a0, a1, h, d0, d1) { var u = inv ? y0 : y1 - h, v = inv ? y0 + h : y1; o.push(pe ? [u, v, a0, a1, d0, d1] : [a0, a1, u, v, d0, d1]); }
    q(c0, c1, Math.max(1.5, y1 - y0), D0, F + 1.5); q(c0, c1, 15.5, D0, D0 + 1.5); if (c1 - c0 > 2 * t) q(c0 + t, c1 - t, 7.5, F + 1.5, D1);
    [[.45, .6, .12], [.6, .75, .4], [.75, .9, .78], [.9, 1, 1]].forEach(function (s) { var d = F + 1.5 + (D1 - F - 1.5) * s[2]; q(c0 + t * s[0], c0 + t * s[1], 6, F + 1.5, d); q(c1 - t * s[1], c1 - t * s[0], 6, F + 1.5, d); }); return o;
  }
  return { on: on, alt: alt, nome: nome, lado: lado, sinal: sinal, modulo: modulo, cheia: cheia, corta: corta, forma: forma, eh: eh, comprar: comprar, zip: function (K) { return K.pfl && K.pfl.n ? { name: "produzir/" + arq(), data: pdf(K.pfl) } : null; }, linha: linha, tira: tira, junta: junta, texto: texto, tela: tela, pdf: pdf, cadastro: cadastro, aprov: aprov, RX: RX };
})();
