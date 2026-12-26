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
     Os móveis soltam um pedaço por medida (linha); no fim do cálculo do projeto, tira() recolhe e junta() vira barras. */
  var BARRA = 6000, SERRA = 5, LN = /^(Perfil puxador .+), pedaço de (\d+) mm$/;
  function linha(c, q) { return [nome() + ", pedaço de " + Math.round(c) + " mm", q]; }
  function tira(l, P) { return l.filter(function (q) { var m = LN.exec(q[0]); if (!m) return true; P[m[1]] = P[m[1]] || {}; P[m[1]][m[2]] = (P[m[1]][m[2]] || 0) + w(q[1]); return false; }); }
  function junta(P) {
    var nb = 0, mt = 0, l = Object.keys(P).map(function (k) {
      var ps = [], b = []; Object.keys(P[k]).forEach(function (c) { for (var i = Math.round(P[k][c]); i > 0; i--) ps.push(+c); }); ps.sort(function (x, y) { return y - x; });
      ps.forEach(function (c) { mt += c; for (var i = 0; i < b.length; i++) if (b[i] >= c) { b[i] -= c + SERRA; return; } b.push(BARRA - c - SERRA); }); nb += b.length; return [k + ", barra de 6 m (un)", b.length];
    }).filter(function (q) { return q[1] > 0; }); return nb ? { n: nb, m: mt / 1000, l: l } : null;
  }
  function texto(o) { return o.n + (o.n > 1 ? " barras" : " barra") + " de 6 m, " + String(Math.round(o.m * 100) / 100).replace(".", ",") + " m usados"; }
  /* marca de cada peça na lista de corte: se o puxador mudar, o ajuste feito para a medida antiga deixa de valer */
  function sinal(M, l) { return on() ? "pf" + alt() + (M.pr && M.pr.pfv || "") + "|" : ""; }
  /* o: {l: camada, k: tipo, v: pfv, semPux: portas que descem e não têm puxador, vidro: portas de alumínio}; refaz(): conta o material de novo */
  function modulo(F, o, refaz) {
    if (!on() || !F || !F.pecas) return; var a = alt(), n = 0, T = {}; F.pecas = F.pecas.map(function (p) {
      var x = nm(p), q; if (p.cp || !(w(p.qtd) > 0) || !(RX.test(x) || F.canto && /^porta/.test(x)) || o.vidro && /^portas?$/.test(x) || o.semPux && p.pb) return p;
      var s = F.canto ? "t" : lado(x, o.l, o.k, o.v), d = s === "v" ? "larg" : "comp", c = s === "v" ? "comp" : "larg"; q = Object.assign({}, p, { pf: { a: a, l: s } });
      if (!mudou(p, d)) { if (w(p[d]) < a + 40) return p; q[d] = r1(w(p[d]) - a); if (q.orig) { q.orig = Object.assign({}, q.orig); q.orig[d] = q[d]; } }
      n += w(p.qtd); T[r1(w(p[c]))] = (T[r1(w(p[c]))] || 0) + w(p.qtd); return q;
    }); if (!n) return; refaz();
    F.material = F.material.map(function (q) { if (!/^Puxador(es)?$/i.test(q[0]) || !(w(q[1]) > 0)) return q; var t = Math.min(n, w(q[1])); n -= t; return [q[0], w(q[1]) - t].concat(q.slice(2)); }).filter(function (q) { return !/^Puxador(es)?$/i.test(q[0]) || w(q[1]) > 0; }).concat(Object.keys(T).map(function (k) { return linha(+k, T[k]); }));
    F.pfN = Object.keys(T).map(function (k) { return { nome: "perfil_puxador", qtd: T[k], comp: +k, larg: a, lam: "NÃO LAMINAR", papel: "frente", mat: "" }; });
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
    b.appendChild(A.f("p", "rm-note", "O MDF da porta sai com " + String(v).replace(".", ",") + " mm a menos; a porta pronta fica do mesmo tamanho. Em cima no balcão e nas gavetas, embaixo no aéreo e em pé no armário alto. Em cada módulo dá para trocar."));
  }
  return { on: on, alt: alt, nome: nome, lado: lado, sinal: sinal, modulo: modulo, cheia: cheia, corta: corta, forma: forma, altura: altura, linha: linha, tira: tira, junta: junta, texto: texto, RX: RX };
})();
