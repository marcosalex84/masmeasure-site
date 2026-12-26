/* MASMeasure - puxador "Perfil" (pedido do Marcos, 26/12/2026): perfil de alumínio na ponta da porta, no lugar de um pedaço do MDF.
   Tem 35 mm (pfAlt, muda nas configurações) e o MDF sai com 35 a menos; a porta pronta continua do mesmo tamanho.
   Balcão: em cima da porta. Aéreo: embaixo. Gaveta: em cima. Armário alto: em pé. No módulo dá para trocar: pfv "h" deitado, "v" em pé.
   A peça ganha pf {a: altura do perfil, l: "t" em cima, "b" embaixo, "v" em pé}; quem posiciona (caixa.js e composto.js) chama cheia() antes e corta() depois. */
window.__pfl = (function () {
  "use strict";
  var RX = /^(portas|porta|porta_basc|frente_gav)$/, COR = { inox: "cinza", preto: "preto", branco: "branco", bronze: "champanhe", dourado: "champanhe" };
  function w(x) { x = typeof x === "number" ? x : parseFloat(String(x == null ? "" : x).replace(",", ".")); return isFinite(x) ? x : 0; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function pj() { return window.__deskApi.aa(); }
  function nm(p) { return String(p.nome).replace(/_[A-Z]+$/, ""); }
  function on() { return pj().puxador === "perfil"; }
  function alt() { var a = w(pj().pfAlt); return a >= 10 && a <= 100 ? a : 35; }
  function nome() { return "Perfil puxador " + String(alt()).replace(".", ",") + " mm, " + (COR[pj().puxCor || "inox"] || "cinza"); }
  function lado(n, l, k, v) { // em que ponta da frente ele vai
    if (n === "frente_gav") return "t"; if (n === "porta_basc" || k === "basc") return l === "balcao" ? "t" : "b";
    if (v === "v" || v !== "h" && l === "alto") return "v"; return l === "aereo" ? "b" : "t";
  }
  function mudou(p, d) { return p.ajustado && w(p[d]) !== w((p.orig || {})[d]); } // medida digitada na lista de corte: já é a do MDF
  /* compra: barra de 6 m, R$ 30 o metro (Marcos, 26/12/2026). Puxador não leva emenda: cada pedaço sai inteiro de uma barra.
     Os móveis soltam um pedaço por medida (linha); no fim do cálculo do projeto, tira() recolhe e junta() divide nas barras.
     pfCob: "barra" (barras inteiras) ou "metro" (só o usado). pfPont "s": com ponteiras, um par por puxador, e o perfil sai 3 mm menor (1,5 de cada lado). */
  var BARRA = 6000, SERRA = 5, LN = /^(Perfil puxador .+), pedaço de ([\d.]+) mm \((.+)\)$/;
  function metro() { return window.__deskApi.sv("pfCob") === "metro"; }
  function pont() { return window.__deskApi.sv("pfPont") === "s"; }
  function corte(c) { return r1(c - (pont() ? 3 : 0)); }
  function linha(c, q, t) { return [nome() + ", pedaço de " + corte(c) + " mm (" + (t || "porta") + ")", q]; }
  function tira(l, P, em) { return l.filter(function (q) { var m = LN.exec(q[0]); if (!m) return true; for (var i = Math.round(w(q[1])); i > 0; i--) P.push({ k: m[1], c: +m[2], t: m[3], em: em || "Peça avulsa" }); return false; }); }
  function junta(P) {
    var mt = 0, l = [], B = [], ks = []; P.forEach(function (p) { if (ks.indexOf(p.k) < 0) ks.push(p.k); });
    ks.forEach(function (k) {
      var b = [], m = 0, n = 0; P.filter(function (p) { return p.k === k; }).sort(function (x, y) { return y.c - x.c || (x.em < y.em ? -1 : x.em > y.em ? 1 : 0); }).forEach(function (p) { // do maior para o menor, na barra em que sobra menos
        m += p.c; n++; var g = null; b.forEach(function (x) { if (x.sobra >= p.c && (!g || x.sobra < g.sobra)) g = x; }); if (!g) b.push(g = { k: k, ps: [], sobra: BARRA }); g.ps.push(p); g.sobra = Math.max(0, r1(g.sobra - p.c - SERRA));
      });
      mt += m; B = B.concat(b); l.push(metro() ? [k + " (m)", Math.round(m) / 1000] : [k + ", barra de 6 m (un)", b.length]); if (pont()) l.push([k.replace(/^P/, "Ponteiras do p"), n]);
    });
    return B.length ? { n: B.length, m: mt / 1000, p: P.length, l: l, B: B, metro: metro(), pont: pont() } : null;
  }
  function v2(x) { return String(Math.round(x * 100) / 100).replace(".", ","); }
  function mm(x) { return String(x).replace(".", ","); }
  function pl(n, a, b) { return n + " " + (n === 1 ? a : b); }
  function aprov(o) { return Math.round(o.m * 1000 / (o.n * BARRA) * 100); }
  function texto(o) { return (o.metro ? v2(o.m) + " m usados" : pl(o.n, "barra", "barras") + " de 6 m, " + v2(o.m) + " m usados") + (o.pont ? ", " + pl(o.p, "par", "pares") + " de ponteiras" : ""); }
  function grupos(b) { // pedaços iguais do mesmo móvel, juntos
    var g = []; b.ps.forEach(function (p) { var x = g.filter(function (y) { return y.c === p.c && y.em === p.em && y.t === p.t; })[0]; if (x) x.n++; else g.push({ c: p.c, em: p.em, t: p.t, n: 1 }); }); return g;
  }
  function cor(k) { return k.replace(/^Perfil puxador /, "").replace(/^(.+ mm), (.+)$/, "$2, $1"); }
  function arq() { return window.__lcc.arquivo().replace(/^LCC- /, "Barras puxador- ").replace(/\.xlsx$/, ".pdf"); }
  function pdf(o) {
    var A = window.__deskApi, pg = [], T, y; function c1(x) { return x.toFixed(1); }
    function W(x, yy, t, s, n, c) { T.push((c || "0 0 0") + " rg BT /" + (n ? "F2" : "F1") + " " + s + " Tf " + c1(x) + " " + c1(yy) + " Td " + A.bo(t) + " Tj ET"); }
    function nova() { if (T) pg.push(T.join("\n")); T = []; y = 800; W(30, y, "PERFIL PUXADOR - APROVEITAMENTO DAS BARRAS", 13, true); W(30, y - 16, arq().replace(/^Barras puxador- |\.pdf$/g, ""), 10); W(30, y - 30, pl(o.n, "barra", "barras") + " de 6 m, " + pl(o.p, "pedaço", "pedaços") + ", " + v2(o.m) + " m usados, " + aprov(o) + "% aproveitado" + (o.pont ? ". Medidas com as ponteiras já descontadas (3 mm)" : ""), 9, false, "0.3 0.3 0.3"); W(30, 24, "Serra de " + SERRA + " mm por corte já descontada da sobra. Gerado com MASMeasure", 7.5, false, "0.4 0.4 0.4"); y -= 56; }
    nova(); o.B.forEach(function (b, i) {
      var g = grupos(b), x = 30, e = 535 / BARRA; if (y - 44 - g.length * 12 < 40) nova(); W(30, y, "Barra " + (i + 1) + ": " + cor(b.k), 10, true); var s = "Sobra de " + mm(b.sobra) + " mm"; W(565 - A.ar(s, 9), y, s, 9); y -= 26;
      T.push("0.93 0.93 0.93 rg 0.4 0.4 0.4 RG 0.6 w 30 " + c1(y) + " 535 18 re B"); b.ps.forEach(function (p) { var l = p.c * e, t = mm(p.c); T.push("0.80 0.91 0.91 rg 0.2 0.35 0.36 RG 0.6 w " + c1(x) + " " + c1(y) + " " + c1(l) + " 18 re B"); if (A.ar(t, 8) < l - 3) W(x + (l - A.ar(t, 8)) / 2, y + 6, t, 8); x += (p.c + SERRA) * e; }); y -= 13;
      g.forEach(function (q) { W(34, y, q.n + " x " + mm(q.c) + " mm", 9, true); W(120, y, q.em + " (" + q.t + ")", 9); y -= 12; }); y -= 14;
    }); pg.push(T.join("\n")); return A.pgPdf(pg);
  }
  function tela(b, K) { // Produzir > Barras do puxador perfil
    var A = window.__deskApi, f = A.f, o = K.pfl; if (!o) { b.appendChild(f("p", "rm-note", "Este projeto não usa o puxador perfil.")); return; }
    var bar = f("div", "rm-add"); bar.appendChild(A.ma("Ver e baixar em PDF", "primary", function () { A.pdfPronto("Barras do puxador", arq(), new Blob([pdf(o)], { type: "application/pdf" })); })); b.appendChild(bar);
    b.appendChild(f("p", "rm-note", "Comprar " + pl(o.n, "barra", "barras") + " de 6 m. São " + pl(o.p, "pedaço", "pedaços") + ", " + v2(o.m) + " m, com " + aprov(o) + "% aproveitado." + (o.pont ? " As ponteiras já estão descontadas: 3 mm em cada perfil." : "") + " A sobra já desconta " + SERRA + " mm de serra por corte."));
    o.B.forEach(function (x, i) {
      var c = f("div", "pf-b"), t = f("div", "pf-t"), s = f("div", "pf-s"); t.appendChild(f("b", "", "Barra " + (i + 1) + " · " + cor(x.k))); t.appendChild(f("span", "", "Sobra " + mm(x.sobra) + " mm")); c.appendChild(t);
      x.ps.forEach(function (p) { var q = f("i", "", p.c >= 550 ? mm(p.c) : ""); q.style.width = p.c / BARRA * 100 + "%"; q.style.marginRight = SERRA / BARRA * 100 + "%"; s.appendChild(q); }); s.setAttribute("aria-hidden", "true"); c.appendChild(s);
      grupos(x).forEach(function (q) { var l = f("div", "pf-l"); l.appendChild(f("b", "", q.n + " × " + mm(q.c) + " mm")); l.appendChild(f("span", "", q.em + " (" + q.t + ")")); c.appendChild(l); }); b.appendChild(c);
    });
  }
  var css = document.createElement("style"); css.textContent = ".pf-b{border:1px solid var(--line);border-radius:10px;padding:12px;margin-top:10px}.pf-t{display:flex;justify-content:space-between;gap:10px;font-size:14px}.pf-s{display:flex;height:26px;margin:8px 0;background:repeating-linear-gradient(45deg,#e6e8ea,#e6e8ea 5px,#f4f5f6 5px,#f4f5f6 10px);border:1px solid var(--line);border-radius:4px;overflow:hidden}.pf-c{display:grid;gap:8px;margin-top:8px}.pf-s i{border-right:1.5px solid #fff;flex:none;box-sizing:border-box;background:#0e7c86;color:#fff;font-style:normal;font-size:11px;line-height:24px;text-align:center;overflow:hidden}.pf-l{display:flex;gap:12px;font-size:14px;padding:3px 0}.pf-l b{min-width:112px;flex:none}"; document.head.appendChild(css);
  /* cadastro do orçamento e Ajustes: como cobrar e se usa ponteiras */
  function cadastro(b, A, depois) {
    var c = A.f("div", "pf-c"); b.appendChild(c); pinta();
    function op(t, l, at, k) { c.appendChild(A.f("span", "rm-ang-t", t)); c.appendChild(A.ee(l, at, function (v) { if (v === at) return; A.setServ(k, v); pinta(); depois(); })); }
    function pinta() {
      c.textContent = ""; op("Puxador perfil: como cobrar", [{ k: "barra", n: "Barra fechada" }, { k: "metro", n: "Metro usado" }], metro() ? "metro" : "barra", "pfCob");
      var o = A.Ke().pfl; c.appendChild(A.f("p", "rm-note", "Barra fechada: cobra todas as barras de 6 m que você precisa comprar. Metro usado: cobra só o que vai nos móveis." + (o ? " Neste projeto: " + v2(o.m) + " m, em " + pl(o.n, "barra", "barras") + "." : "")));
      op("Ponteiras do puxador perfil", [{ k: "n", n: "Sem ponteiras" }, { k: "s", n: "Com ponteiras" }], pont() ? "s" : "n", "pfPont"); c.appendChild(A.f("p", "rm-note", "Com ponteiras, cada perfil sai 3 mm menor (1,5 de cada lado) e entra um par por puxador na lista de ferragens."));
    }
  }
  /* marca de cada peça na lista de corte: se o puxador mudar, o ajuste feito para a medida antiga deixa de valer */
  function sinal(M, l) { return on() ? "pf" + alt() + (M.pr && M.pr.pfv || "") + "|" : ""; }
  /* o: {l: camada, k: tipo, v: pfv, semPux: portas que descem e não têm puxador, vidro: portas de alumínio}; refaz(): conta o material de novo */
  function modulo(F, o, refaz) {
    if (!on() || !F || !F.pecas) return; var a = alt(), n = 0, T = {}; function poe(c, q, x) { var t = /gav/.test(x) ? "gaveta" : /basc/.test(x) || o.k === "basc" ? "basculante" : "porta", k = r1(c) + "|" + t; T[k] = (T[k] || 0) + q; } F.pecas = F.pecas.map(function (p) {
      var x = nm(p), q; if (p.cp || !(w(p.qtd) > 0) || !(RX.test(x) || F.canto && /^porta/.test(x)) || o.vidro && /^portas?$/.test(x) || o.semPux && p.pb) return p;
      var s = F.canto ? "t" : lado(x, o.l, o.k, o.v), d = s === "v" ? "larg" : "comp", c = s === "v" ? "comp" : "larg"; q = Object.assign({}, p, { pf: { a: a, l: s } });
      if (!mudou(p, d)) { if (w(p[d]) < a + 40) return p; q[d] = r1(w(p[d]) - a); if (q.orig) { q.orig = Object.assign({}, q.orig); q.orig[d] = q[d]; } }
      n += w(p.qtd); poe(w(p[c]), w(p.qtd), x); return q;
    }); if (!n) return; refaz();
    F.material = F.material.map(function (q) { if (!/^Puxador(es)?$/i.test(q[0]) || !(w(q[1]) > 0)) return q; var t = Math.min(n, w(q[1])); n -= t; return [q[0], w(q[1]) - t].concat(q.slice(2)); }).filter(function (q) { return !/^Puxador(es)?$/i.test(q[0]) || w(q[1]) > 0; }).concat(Object.keys(T).map(function (k) { k = k.split("|"); return linha(+k[0], T[k.join("|")], k[1]); }));
    F.pfN = Object.keys(T).map(function (k) { return { nome: "perfil_puxador", qtd: T[k], comp: corte(parseFloat(k)), larg: a, lam: "NÃO LAMINAR", papel: "frente", mat: "" }; });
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
  function forma(b, l) {
    var pe = l === "l" || l === "r", x0 = pe ? b[0] : b[2], x1 = pe ? b[1] : b[3], inv = l === "b" || l === "l", H = x1 - x0;
    function q(a0, a1, d0, d1) { var u = inv ? x1 - a1 : x0 + a0, v = inv ? x1 - a0 : x0 + a1; return pe ? [u, v, b[2], b[3], d0, d1] : [b[0], b[1], u, v, d0, d1]; }
    var D0 = b[4], D1 = b[5] + 2; return [q(4, H - 4, D0, D0 + 4), q(H - 4, H, D0, D1), q(H - Math.min(11, H * .3), H - 4, D1 - 3, D1), q(0, 4, D0, D1)];
  }
  function altura(b, A, depois) { // campo da medida do perfil
    var i = document.createElement("input"), g = A.f("div", "d3-w"), v = alt(); b.appendChild(A.f("span", "rm-ang-t", "Altura do perfil (mm)")); i.className = "rm-in"; i.type = "text"; i.inputMode = "decimal"; i.value = String(v).replace(".", ","); i.setAttribute("aria-label", "Altura do perfil (mm)");
    function vai(x) { if (!(x >= 10 && x <= 100)) { i.value = String(v).replace(".", ","); if (x) A.Ga("O perfil vai de 10 a 100 mm."); return; } if (x === v) return; if (x === 35) delete pj().pfAlt; else pj().pfAlt = x; A.Ea(); depois(); }
    i.addEventListener("change", function () { vai(w(i.value)); }); g.appendChild(A.ma("−", "", function () { vai(v - 1); })); g.appendChild(i); g.appendChild(A.ma("+", "", function () { vai(v + 1); })); b.appendChild(g);
    b.appendChild(A.f("p", "rm-note", "O MDF da porta sai com " + String(v).replace(".", ",") + " mm a menos; a porta pronta fica do mesmo tamanho. Em cima no balcão e nas gavetas, embaixo no aéreo e em pé no armário alto. Em cada módulo dá para trocar.")); cadastro(b, A, function () {});
  }
  return { on: on, alt: alt, nome: nome, lado: lado, sinal: sinal, modulo: modulo, cheia: cheia, corta: corta, forma: forma, altura: altura, zip: function (K) { return K.pfl ? { name: "produzir/" + arq(), data: pdf(K.pfl) } : null; }, linha: linha, tira: tira, junta: junta, texto: texto, tela: tela, pdf: pdf, cadastro: cadastro, aprov: aprov, RX: RX };
})();
