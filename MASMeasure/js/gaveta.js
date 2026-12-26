/* MASMeasure - regra das gavetas e das corrediças (aprovada pelo Marcos em 26/12/2026).
   Frentes iguais = corpos iguais, e o corpo fica sempre na mesma posição em relação à frente, em todas as gavetas do móvel.
   Quem manda são os extremos: a gaveta de baixo não encosta na base e a de cima não encosta no tampo (10 mm de folga).
   Telescópica: 13 x 45, no meio da lateral da gaveta; marca-se o CENTRO dela. Invisível: 6 x 45, desce 15 mm abaixo da lateral; marca-se EMBAIXO, e a primeira encosta na base.
   A pessoa pode mudar a altura e a posição de qualquer gaveta (gb e gu); se bater em alguma coisa, sai um aviso.
   Gaveta: {z0, z1: frente; lo, hi: chapa de baixo e de cima, só nas pontas; col: vão; b: borda de baixo do corpo; h: altura do corpo; n: número, de baixo para cima} */
window.__gav = (function () {
  "use strict";
  var FOLGA = 10, DESCE = 15, ALT = 45, MIN = 50;
  function w(x) { x = typeof x === "number" ? x : parseFloat(String(x == null ? "" : x).replace(",", ".")); return isFinite(x) ? x : 0; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function t1(x) { return String(r1(x)).replace(".", ","); }
  function tem(x) { return x != null && x !== "" && isFinite(+x); }
  function regra(L, corr) { // {u: do pé da frente ao corpo, h: [altura de cada corpo]}
    var inv = corr === "invis", u = 0, m = 0, sobra = 1e9;
    L.forEach(function (g) { if (g.lo != null) u = Math.max(u, g.lo - g.z0 + (inv ? DESCE : FOLGA)); if (g.hi != null) m = Math.max(m, g.z1 - g.hi + FOLGA); });
    var h = L.map(function (g) { var l = g.z1 - g.z0 - u - m, a = Math.floor(l / 5 + 1e-6) * 5; sobra = Math.min(sobra, l - a); return a; });
    if (!inv && sobra < 1e8) u += Math.floor(sobra / 2 + 1e-6); return { u: r1(u), h: h };
  }
  /* completa a lista com b e h. alt e pos: o que a pessoa mudou, na ordem da lista (null = automático) */
  function resolve(L, corr, alt, pos) {
    var R = regra(L, corr), n = {}; L.forEach(function (g, i) { g.ha = Math.max(35, R.h[i]); g.ua = R.u; g.h = w(alt && alt[i]) > 0 ? w(alt[i]) : g.ha; g.u = pos && tem(pos[i]) ? +pos[i] : R.u; g.b = g.z0 + g.u; g.corr = corr; g.baixa = R.h[i] < MIN; });
    L.slice().sort(function (a, b) { return (a.col || 0) - (b.col || 0) || a.z0 - b.z0; }).forEach(function (g) { var c = g.col || 0; n[c] = (n[c] || 0) + 1; g.n = n[c]; }); return L;
  }
  function corredica(g) { return g.corr === "invis" ? [g.b - DESCE, g.b - DESCE + ALT] : [g.b + g.h / 2 - ALT / 2, g.b + g.h / 2 + ALT / 2]; }
  function marca(g) { return g.corr === "invis" ? g.b - DESCE : g.b + g.h / 2; }
  function avisos(L, vao) { // vao(col): nome do vão, quando há mais de um
    var out = [], cols = {}; L.forEach(function (g) { g.bate = 0; (cols[g.col || 0] = cols[g.col || 0] || []).push(g); });
    Object.keys(cols).forEach(function (c) {
      var l = cols[c].sort(function (a, b) { return a.z0 - b.z0; }), em = vao ? vao(+c) : "", q = function (g) { return "gaveta " + g.n + (em ? " " + em : ""); };
      function diz(g, t) { g.bate = 1; out.push(t.replace(/^./, function (x) { return x.toUpperCase(); })); }
      l.forEach(function (g, i) {
        var inv = g.corr === "invis", pe = inv ? Math.min(g.b, g.b - DESCE) : g.b, topo = g.b + g.h, s = l[i + 1];
        if (g.lo != null && pe < g.lo - .05) diz(g, (inv ? "a corrediça da " : "a ") + q(g) + " bate na chapa de baixo: entra " + t1(g.lo - pe) + " mm.");
        if (g.hi != null && topo > g.hi + .05) diz(g, "a " + q(g) + " bate na chapa de cima: passa " + t1(topo - g.hi) + " mm.");
        if (s) { var ps = inv ? s.b - DESCE : s.b; if (topo > ps + .05) { s.bate = 1; diz(g, "a " + q(g) + " bate na gaveta " + s.n + ": passa " + t1(topo - ps) + " mm."); } else if (topo > g.z1 + .05) diz(g, "o corpo da " + q(g) + " passa da frente dela e bate na frente de cima ao abrir."); }
        if (i && g.b < g.z0 - .05) diz(g, "o corpo da " + q(g) + " desce mais que a frente dela e bate na frente de baixo ao abrir.");
        if (!inv && g.h < ALT) diz(g, "a " + q(g) + " é mais baixa que a corrediça (" + ALT + " mm).");
      });
    }); return out;
  }
  /* gaveteiros prontos: troca as laterais e as travessas da lista pela regra. k: {sb, fg}; md: {gb, gu}; aj: mudanças da lista de corte; refaz(): conta o material de novo */
  function modulo(F, k, md, aj, refaz) {
    function nm(p) { return String(p.nome).replace(/_[A-Z]+$/, ""); } function esp(m) { var r = /(\d+(?:[.,]\d+)?)mm$/.exec(String(m || "")); return r ? w(r[1]) : 18; }
    function pega(n) { return F.pecas.filter(function (p) { return !p.cp && nm(p) === n && w(p.qtd) > 0; }); } function abre(l) { var o = []; l.forEach(function (p) { for (var i = Math.round(w(p.qtd)); i > 0; i--) o.push(p); }); return o; }
    var fr = abre(pega("frente_gav")), lp = pega("lat_gav"), tp = pega("trav_gav"), la = pega("lateral")[0], xp = window.__pfl && window.__pfl.on() ? window.__pfl.alt() : 0; if (xp) fr = fr.map(function (p) { return p.ajustado && w(p.comp) !== w((p.orig || {}).comp) ? Object.assign({}, p, { comp: w(p.comp) + xp }) : p; }); if (!fr.length || !lp.length || !tp.length || !la) return;
    var e = esp(la.mat), H = w(la.comp), rp = pega("rodape")[0], fd = pega("fundo_gav")[0], ef = fd ? esp(fd.mat) : 6, zi = (rp ? w(rp.larg) : 0) + e, zt = H - e, ng = fr.length, bc = pega("porta_basc")[0], bs = pega("base")[0], tot = fr.reduce(function (t, p) { return t + w(p.comp); }, 0), gp = ng > 1 ? (H - tot - 2 * k.sb) / (ng - 1) : 0, z = k.sb;
    if (bc) zt = k.sb + w(fr[0].comp) + k.fg / 2 - (bs ? esp(bs.mat) : e) / 2;
    var corr = F.material.some(function (q) { return /^trilho invis/i.test(q[0]); }) ? "invis" : "tele", L = fr.map(function (p, i) { var g = { z0: z, z1: z + w(p.comp), lo: i ? null : zi, hi: i === ng - 1 ? zt : null, col: 0 }; z = g.z1 + gp; return g; }); resolve(L, corr, md && md.gb, md && md.gu);
    var ord = L.map(function (g, i) { return i; }).sort(function (a, b) { return (L[b].z1 - L[b].z0) - (L[a].z1 - L[a].z0) || a - b; }), mai = function (a, b) { return w(b.larg) - w(a.larg); }, LP = abre(lp.slice().sort(mai)), TP = abre(tp.slice().sort(mai)), grp = [];
    ord.forEach(function (j, i) { var a = LP[Math.min(2 * i, LP.length - 1)], t = TP[Math.min(2 * i, TP.length - 1)], g = L[j]; if (mexeu(a)) g.h = w(a.larg); g.b = g.z0 + g.u; var q = grp.filter(function (x) { return x.h === g.h && x.a === a && x.t === t; })[0]; if (q) q.g.push(g); else grp.push({ h: g.h, a: a, t: t, g: [g] }); });
    var us = {}, nl = [], nt = [];
    function mexeu(p) { return p.ajustado && w(p.larg) !== w((p.orig || {}).larg); }
    function nova(p, larg, n, ix) { var c = us[p.id] = (us[p.id] || 0) + 1, q = Object.assign({}, p, { qtd: p.ajustado && grp.length === 1 ? p.qtd : n, id: c > 1 ? p.id + "g" + c : p.id, gi: ix }); if (!mexeu(p)) { q.larg = r1(larg); if (q.orig) q.orig = Object.assign({}, q.orig, { larg: q.larg }); } if (c > 1) { q.sg = window.__pcSg ? window.__pcSg(q) : q.sg; var x = (aj || {})[q.id]; if (window.__ajV && window.__ajV(x, q.sg)) { q.orig = Object.assign({}, q); if (x.qtd != null) q.qtd = x.qtd; if (x.comp != null) q.comp = x.comp; if (x.larg != null) q.larg = x.larg; q.ajustado = true; } } return q; }
    grp.forEach(function (q) { var ix = q.g.map(function (g) { return L.indexOf(g); }), a = nova(q.a, q.h, 2 * q.g.length, ix), t = nova(q.t, q.h - 15 - ef, 2 * q.g.length, ix); if (w(a.larg) !== q.h) q.g.forEach(function (g) { g.h = w(a.larg); }); nl.push(a); nt.push(t); });
    var fl = 0, ft = 0; F.pecas = F.pecas.reduce(function (o, p) { if (lp.indexOf(p) >= 0) { if (fl) return o; fl = 1; return o.concat(nl); } if (tp.indexOf(p) >= 0) { if (ft) return o; ft = 1; return o.concat(nt); } return o.concat([p]); }, []).filter(function (p) { return w(p.qtd) > 0; });
    F.gv = L; F.gvc = w(lp[0].comp); F.gvAv = avisos(L); if (L.some(function (g) { return g.baixa; })) F.gvAv.push("As gavetas ficaram baixas demais."); refaz && refaz();
  }
  /* módulo composto: a lista já sai certa de lá; aqui só acompanha a altura que a pessoa mudou na lista de corte */
  function composto(L, pecas, vao) {
    var r = (L || []).map(function (g) { var p = pecas.filter(function (x) { return x.id === g.id; })[0], d = p ? w(p.larg) - g.h : 0; return Math.abs(d) < .05 ? Object.assign({}, g) : Object.assign({}, g, { h: g.h + d, b: g.b - d / 2 }); }); return { L: r, av: avisos(r, vao) };
  }
  /* ---------- tela: altura e posição de cada gaveta. A: ferramentas; b: onde vai; set(gb, gu) ---------- */
  var ABRE = false;
  function painel(b, A, L, alt, pos, set, opt) {
    opt = opt || {}; var um = L.length === 1, v = L.map(function (g, i) { return i; }).sort(function (x, y) { return (L[y].col || 0) === (L[x].col || 0) ? L[y].z0 - L[x].z0 : (L[x].col || 0) - (L[y].col || 0); }), cols = {}; L.forEach(function (g) { cols[g.col || 0] = 1; }); var varias = !opt.umvao && Object.keys(cols).length > 1;
    if (!um) { var m = A.ma((ABRE ? "▾ " : "▸ ") + "Altura do corpo das gavetas", ABRE ? "on" : "", function () { ABRE = !ABRE; opt.refaz(); }), g0 = A.f("div", "row"); m.setAttribute("aria-expanded", ABRE); g0.appendChild(m); g0.style.marginTop = "8px"; b.appendChild(g0); if (!ABRE) return; }
    function campo(t, val, fn) { b.appendChild(A.f("span", "rm-ang-t", t)); var g = A.f("div", opt.cls || "d3-w"), i = document.createElement("input"), x0 = t1(val); i.className = "rm-in"; i.type = "text"; i.inputMode = "decimal"; i.value = x0; i.setAttribute("aria-label", t); function vai(x) { if (isFinite(x) && Math.abs(x - val) > .04) fn(r1(x)); else i.value = x0; } i.addEventListener("change", function () { vai(String(i.value).trim() === "" ? NaN : parseFloat(String(i.value).replace(",", "."))); }); i.addEventListener("keydown", function (e) { if (e.key === "Enter") i.blur(); }); g.appendChild(A.ma("−", "", function () { vai(val - 5); })); g.appendChild(i); g.appendChild(A.ma("+", "", function () { vai(val + 5); })); b.appendChild(g); }
    function muda(i, ha, ua) { var a = L.map(function (g, k) { return alt && w(alt[k]) > 0 ? w(alt[k]) : 0; }), p = L.map(function (g, k) { return pos && tem(pos[k]) ? +pos[k] : null; }); if (ha != null) a[i] = Math.abs(ha - L[i].ha) < .05 ? 0 : Math.max(20, ha); if (ua != null) p[i] = Math.abs(ua - L[i].ua) < .05 ? null : ua; set(a.some(Boolean) ? a : null, p.some(tem) ? p : null); }
    v.forEach(function (i) {
      var g = L[i], n = um ? "" : " " + g.n + (varias ? ", vão " + ((g.col || 0) + 1) : ""); campo("Altura do corpo da gaveta" + n + " (mm)", g.h, function (x) { muda(i, x, null); });
      campo("Do pé da frente até o corpo" + (n ? ", gaveta" + n : "") + " (mm)", g.u, function (x) { muda(i, null, x); });
    });
    b.appendChild(A.f("p", "rm-note", (um ? "" : "A gaveta 1 é a de baixo. ") + "No automático, frentes iguais têm corpos iguais, na mesma posição. Você pode mudar qualquer uma; se bater, aparece um aviso."));
    (opt.av || []).forEach(function (t) { b.appendChild(A.f("p", "rm-note bad", t)); });
    if (alt && alt.some(function (x) { return w(x) > 0; }) || pos && pos.some(tem)) { var g2 = A.f("div", "row"); g2.appendChild(A.ma("Voltar ao automático", "", function () { set(null, null); })); b.appendChild(g2); }
  }
  /* ---------- folha de montagem: onde parafusar as corrediças ---------- */
  function vaos(md) { // vãos com gavetas; os que têm as mesmas marcas viram uma folha só
    var c = {}, o = []; (md && md.gv || []).forEach(function (g) { if (!g.sf) (c[g.col || 0] = c[g.col || 0] || []).push(g); });
    Object.keys(c).forEach(function (k) { var s = c[k].map(function (g) { return [g.z0, g.z1, g.b, g.h, g.lo, g.hi].map(r1).join(); }).join("|"), q = o.filter(function (x) { return x.s === s; })[0]; if (q) q.v.push(+k + 1); else o.push({ s: s, v: [+k + 1], L: c[k].slice().sort(function (a, b) { return a.z0 - b.z0; }) }); });
    var n = Object.keys(c).length; o.forEach(function (q) { q.tit = n > 1 ? q.v.length > 1 ? "vãos " + q.v.join(", ").replace(/, (\d+)$/, " e $1") : "vão " + q.v[0] : ""; }); return o;
  }
  function folha(md, V, D, q) {
    var L = V.L, inv = L[0].corr === "invis", pg = md.gvc || 500, cx = (md.cxM || md.cx || []), lat = cx.filter(function (b) { return /^lateral/.test(b[7]); }), TE = "0.05 0.49 0.53", IN = "0.12 0.15 0.19", CZ = "0.36 0.41 0.46", CO = "0.96 0.78 0.58", CB = "0.91 0.52 0.16", CE = "0.66 0.32 0.03", CA = "0.93 0.91 0.87", GV = "0.81 0.89 0.89"; if (!lat.length) return;
    var gx = cx.filter(function (b) { return /^lat_gav/.test(b[7]) && b[2] > L[0].b - 1 && b[2] < L[0].b + 1; })[0], xm = gx ? gx[0] + 60 : 60, P = Math.max.apply(null, lat.map(function (b) { return b[5]; })), z0 = Math.min.apply(null, lat.map(function (b) { return b[2]; })), z1 = Math.max.apply(null, lat.map(function (b) { return b[3]; })), F = gx ? gx[5] : P;
    /* em móvel alto, mostra só a parte das gavetas */
    var zb = z0, a0 = L[0].lo != null ? Math.min(L[0].lo - 40, L[0].z0) : L[0].z0 - 20, a1 = L[L.length - 1].z1 + 30, corta = z1 - z0 > (a1 - a0) * 1.7; if (corta) { z0 = Math.max(z0, a0); z1 = Math.min(z1, a1); }
    var ref = L[0].lo != null ? L[0].lo : z0, k = Math.min((q.h - 46) / (z1 - z0), 232 / (P + 30)), X0 = q.x + 60, Y1 = q.y + 14 + (z1 - z0) * k; function X(d) { return X0 + d * k; } function Z(z) { return Y1 - (z - z0) * k; }
    function ret(d0, d1, a, b, f, s, l) { a = Math.max(a, z0); b = Math.min(b, z1); if (b - a > .2) D.y(X(d0), Z(b), (d1 - d0) * k, (b - a) * k, f, s || "0.25 0.25 0.25", l || .5); }
    function tit(x, y, t) { D.T(x, y, t, 8.5, !0, IN); }
    tit(q.x + 4, q.y + 6, "Lateral do móvel, por dentro");
    ret(0, P, z0, z1, "0.97 0.96 0.93"); cx.forEach(function (b) { if (/^(base|travessa|tampo_caixa|prat_fixa|prateleira_nicho|prateleira_fixa|prateleira|base_gaveteiro|travessa_gaveteiro|tampo)$/.test(b[7]) && b[0] <= xm && b[1] >= xm && b[5] <= P + 1) ret(b[4], b[5], b[2], b[3], CA); });
    L.forEach(function (g) {
      ret(F, F + 18, g.z0, g.z1, "0.85 0.72 0.56"); var c = corredica(g), m = marca(g), ya = Z(g.b + g.h), yb = Z(g.b), xa = X(F - pg), xb = X(F);
      [[xa, ya, xb, ya], [xa, yb, xb, yb], [xa, ya, xa, yb]].forEach(function (l) { D.L(l[0], l[1], l[2], l[3], "0.5 0.55 0.58", .5, !0); }); ret(F - pg, F, c[0], c[1], CO, CB, .7); D.L(X(0) - 26, Z(m), X(0), Z(m), TE, .6); D.L(X(0), Z(m), xb, Z(m), CE, .7, !inv);
      D.T(X(0) - 5, Z(m) + (Math.abs(m - ref) < 14 ? 9 : -2.5), t1(m - ref), 9, !0, TE, "r"); if (g.h * k > (inv ? 34 : 44)) D.T((xa + xb) / 2, ya + 8.5, "gaveta " + g.n, 6.5, !1, CZ, "c");
    });
    var xs = X(0) - 30, um = marca(L[L.length - 1]); D.L(X(0) - 38, Z(ref), X(0), Z(ref), TE, .6); if (um > ref + 1) { D.L(xs, Z(ref), xs, Z(um), TE, .7); D.L(xs - 2.5, Z(um) + 5, xs, Z(um), TE, .7); D.L(xs + 2.5, Z(um) + 5, xs, Z(um), TE, .7); } if (Math.abs(marca(L[0]) - ref) > 30) D.T(X(0) - 5, Z(ref) - 2.5, "0", 9, !0, TE, "r");
    function hor(a, b, y, t, c) { D.L(a, y, b, y, c, .6); [a, b].forEach(function (x) { D.L(x, y - 3, x, y + 3, c, .6); }); D.T((a + b) / 2, y + 9.5, t, 8, !0, c, "c"); }
    hor(X(F - pg), X(F), Y1 + 9, "corrediça " + pg, CE); D.T(X(0), Y1 + 20, "fundo", 6.5, !1, CZ); D.T(X(P), Y1 + 20, "frente", 6.5, !1, CZ, "r");
    function ver(x, a, b, t, c, lado) { D.L(x, a, x, b, c, .6); [a, b].forEach(function (y) { D.L(x - 2.5, y, x + 2.5, y, c, .6); }); D.T(x + (lado ? 4 : -4), (a + b) / 2 + 2.8, t, 7.5, !0, c, lado ? "l" : "r"); }
    /* passo a passo */
    var x = q.x + Math.max(312, (P + 30) * k + 82), lg = q.x + q.w - x, y = q.y + 6, chapa = Math.abs(ref - zb) < 40 ? "da base" : "da chapa de baixo"; tit(x, y, "Marque " + (inv ? "EMBAIXO" : "o CENTRO") + " da corrediça"); y += 11; D.T(x, y, "Trena apoiada em cima " + chapa + ", por dentro:", 7.5, !1, CZ); y += 7;
    var al = Math.min(17, 112 / L.length); L.slice().reverse().forEach(function (g) { D.y(x, y, lg, al - 2, "0.93 0.96 0.96", "0.77 0.84 0.85", .5); D.T(x + 7, y + al * .62, "gaveta " + g.n, 8, !1, IN); D.T(x + lg - 7, y + al * .66, t1(marca(g) - ref) + " mm", 10, !0, TE, "r"); y += al; });
    y += 8; D.T(x, y, inv ? "Medida até a parte de baixo dela." + (Math.abs(marca(L[0]) - ref) < .6 ? " A gaveta 1 encosta " + (chapa === "da base" ? "na base." : "na chapa.") : "") : "A medida é até a linha do meio (45 ÷ 2 = 22,5 para cada lado).", 6.8, !1, CZ);
    /* lateral da gaveta e posição na frente: uma de cada tamanho */
    var tp = []; L.forEach(function (g) { var s = [g.h, g.u, r1(g.z1 - g.z0)].join(), t = tp.filter(function (o) { return o.s === s; })[0]; if (t) t.n.push(g.n); else tp.push({ s: s, g: g, n: [g.n] }); });
    y += 15; var tb = q.y + q.h - y, nl = Math.min(tp.length, Math.max(1, Math.floor(tb / 62))), hc = tb / nl, pilha = nl === 1 && tb > 160, h1 = pilha ? tb * .46 : 0;
    tit(x, y, "Lateral da gaveta"); if (pilha) tit(x, y + h1, "Frente × corpo"); else tit(x + lg * .58, y, "Frente × corpo");
    function trio(xl, l) { var ym = (l[1][0] + l[1][1]) / 2; l.forEach(function (o, i) { if (!o) return; D.L(xl, o[0], xl, o[1], o[3], .6); [o[0], o[1]].forEach(function (yy) { D.L(xl - 2.5, yy, xl + 2.5, yy, o[3], .6); }); var c = (o[0] + o[1]) / 2; c = i === 0 ? Math.min(c, ym - 8) : i === 2 ? Math.max(c, ym + 8) : ym; D.T(xl - 4, c + 2.8, o[2], 7.5, !0, o[3], "r"); }); }
    tp.slice(0, nl).forEach(function (o, i) {
      var g = o.g, FH = g.z1 - g.z0, inf = tp.length > 1 ? 8 : 0, t0 = y + 12 + i * hc + inf, c = [corredica(g)[0] - g.b, corredica(g)[1] - g.b], hu = (pilha ? h1 : hc) - 30 - inf, kl = Math.min(((pilha ? lg : lg * .58) - 58) / pg, hu / (g.h + 15), .5), lx = x + 26, cy = function (z) { return t0 + (g.h - z) * kl; };
      if (tp.length > 1) D.T(x, t0 - 3, (o.n.length > 1 ? "gavetas " : "gaveta ") + o.n.join(", "), 7, !0, TE);
      D.y(lx, cy(g.h), pg * kl, g.h * kl, GV, "0.30 0.49 0.50", .6); D.y(lx, cy(c[1]), pg * kl, ALT * kl, CO, CB, .6);
      if (inv) { D.L(lx, cy(0), lx + pg * kl, cy(0), "0.30 0.49 0.50", .6, !0); trio(lx - 6, [null, [cy(g.h), cy(0), t1(g.h), IN], [cy(0), cy(-DESCE), String(DESCE), TE]]); }
      else { D.L(lx - 3, cy(g.h / 2), lx + pg * kl + 3, cy(g.h / 2), CE, .6, !0); var me = t1(g.h / 2), sp = Math.max(g.h * kl / 4, 4.5); [[g.h, g.h / 2, -sp], [g.h / 2, 0, sp]].forEach(function (m) { D.L(lx - 6, cy(m[0]), lx - 6, cy(m[1]), TE, .6); [m[0], m[1]].forEach(function (z) { D.L(lx - 8.5, cy(z), lx - 3.5, cy(z), TE, .6); }); D.T(lx - 10, cy(g.h / 2) + m[2] + 2.8, me, 7.5, !0, TE, "r"); }); }
      ver(lx + pg * kl + 7, cy(c[1]), cy(c[0]), "45", CE, 1); D.T(lx + pg * kl / 2, cy(Math.min(0, c[0])) + 9, pg + " × " + t1(g.h) + " mm", 7, !1, IN, "c");
      /* de lado: a frente e o corpo atrás dela */
      var alt = Math.max(FH, g.u + g.h), b0 = Math.min(0, g.u, inv ? g.u - DESCE : 0), k2 = Math.min((pilha ? tb - h1 - 22 : hc - 22 - inf) / (alt - b0), .5), t2 = pilha ? y + h1 + 9 : t0, fx = pilha ? x + 46 : x + lg * .58 + 24, cw = pilha ? Math.min(lg - 90, 300 * k2) : 22, zy = function (z) { return t2 + (alt - z) * k2; };
      D.y(fx, zy(g.u + g.h), cw, g.h * k2, GV, "0.30 0.49 0.50", .6); D.y(fx, zy(g.u + c[1]), cw, ALT * k2, CO, CB, .6); D.y(fx + cw, zy(FH), 18 * k2 + 1, FH * k2, "0.85 0.72 0.56", "0.25 0.25 0.25", .5);
      var sb = FH - g.u - g.h; trio(fx - 6, [Math.abs(sb) > .05 ? [zy(FH), zy(g.u + g.h), t1(sb), TE] : null, [zy(g.u + g.h), zy(g.u), t1(g.h), IN], Math.abs(g.u) > .05 ? [zy(g.u), zy(0), t1(g.u), TE] : null]); ver(fx + cw + 18 * k2 + 7, zy(FH), zy(0), t1(FH), IN, 1);
    });
    if (md.gvAv && md.gvAv.length) D.T(q.x + 4, q.y + q.h + 1, "Atenção: " + md.gvAv[0], 7, !0, "0.70 0.15 0.12");
  }
  return { regra: regra, resolve: resolve, avisos: avisos, corredica: corredica, marca: marca, modulo: modulo, composto: composto, painel: painel, vaos: vaos, folha: folha };
})();
