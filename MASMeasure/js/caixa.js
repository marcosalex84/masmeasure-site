/* MASMeasure - montador dos módulos de cozinha (balcão, aéreo e armário alto).
   Recebe as peças da LISTA DE CORTE e devolve onde cada uma fica no móvel. O 3D e a explosão da montagem usam este mesmo resultado:
   se uma peça muda na lista, muda no desenho. Nada aqui inventa medida.
   Caixa devolvida: [x0, x1, z0, z1, d0, d1, cor, nome, peça]. x: da esquerda; z: de baixo do módulo; d: da parede para a frente. A porta fica para fora da profundidade pedida. */
window.__caixa = (function () {
  "use strict";
  function w(x) { x = typeof x === "number" ? x : parseFloat(String(x == null ? "" : x).replace(",", ".")); return isFinite(x) ? x : 0; }
  function esp(m) { var r = /(\d+(?:[.,]\d+)?)mm$/.exec(String(m || "")); return r ? w(r[1]) : 18; }
  function nome(p) { return String(p.nome).replace(/_[A-Z]+$/, ""); }
  /* esq: canto reto com a parte cega na esquerda (monta e espelha); vz: profundidade do móvel da outra parede; vt: basculantes um sobre o outro
     o: {l: camada, k: tipo, W: largura, P: profundidade da caixa, vs: vãos, tv: vãos sem prateleira, sb: sobra, fg: folga} */
  function montar(pecas, o) {
    var g = {}, B = [], D = o.P, W = o.W, um = function (n) { return g[n] && g[n][0]; }, qt = function (n) { return (g[n] || []).reduce(function (t, p) { return t + Math.round(w(p.qtd)); }, 0); };
    if (window.__pfl) pecas = pecas.map(window.__pfl.cheia);
    pecas.forEach(function (p) { if (!p.cp && w(p.qtd) > 0 && w(p.comp) > 0 && w(p.larg) > 0) (g[nome(p)] = g[nome(p)] || []).push(p); });
    function cx(p, x0, x1, z0, z1, d0, d1) { B.push([x0, x1, z0, z1, d0, d1, p.papel === "frente" || p.papel === "tampon" ? "frente" : p.papel === "fundo" ? "fundo" : "caixa", nome(p), p]); }
    function cada(n, f) { var i = 0; (g[n] || []).forEach(function (p) { for (var q = Math.round(w(p.qtd)); q > 0; q--) f(p, i++, w(p.comp), w(p.larg), esp(p.mat)); }); }
    var lat = um("lateral"); if (!lat) return null;
    var e = esp(lat.mat), H = w(lat.comp), rp = um("rodape"), rod = rp ? w(rp.larg) : 0, tp = um("tampon"), et = tp ? esp(tp.mat) : 0, c0 = et, bs = um("base"), Wc = bs ? w(bs.comp) + 2 * e : W - 2 * et, c1 = c0 + Wc, zi = rod + e, zt = H - e;
    var fr = um("frente_fixa"), canto = !!fr;
    var ef = um("fundo") ? esp(um("fundo").mat) : 6, F0 = w(lat.larg) >= D - .5 ? ef + 1 : D - w(lat.larg); // frente do fundo: 7 com fundo rebaixado
    cada("lateral", function (p, i, c, l) { cx(p, i ? c1 - e : c0, i ? c1 : c0 + e, 0, c, D - l, D); });
    cada("tampon", function (p, i, c, l, t) { cx(p, i ? W - t : 0, i ? W : t, c > H ? -t : 0, c > H ? c - t : c, 0, l); });
    var pb = um("porta_basc"), fg0 = um("frente_gav"), zm = pb && fg0 ? o.sb + w(fg0.comp) + o.fg / 2 : 0; // gavetão com basculante: a segunda base fica na divisa das duas frentes
    cada("base", function (p, i, c, l, t) { var z = o.l === "balcao" ? (i && zm ? zm - t / 2 : 0) : i ? H - t : rod; cx(p, c0 + e, c0 + e + c, z, z + t, D - l, D); });
    cada("travessa", function (p, i, c, l, t) { cx(p, c0 + e, c0 + e + c, H - t, H, i ? F0 : D - l, i ? F0 + l : D); });
    cada("rodape", function (p, i, c, l, t) { var d = i ? 30 : D - 20 - t; cx(p, c0 + e, c0 + e + c, 0, l, d, d + t); });
    cada("fundo", function (p, i, c, l, t) { var x = c0 + (Wc - l) / 2, z = rod + (H - rod - c) / 2; cx(p, x, x + l, z, z + c, F0 - t, F0); });
    cada("fechamento_teto", function (p, i, c, l, t) { var x = -(p.off || 0); cx(p, x, x + c, H, H + l, D, D + t); });
    /* vãos: por divisória de porta (vs), por divisória de basculante, ou um só */
    var dv = um("divisoria") || um("divis_fixa"), vs = o.vs ? o.vs.map(function (v) { return [v[0] + c0, v[1] + c0]; }) : null, nd = qt("divis_fixa");
    if (!vs && nd) { vs = []; var lv = (Wc - 2 * e - nd * e) / (nd + 1); for (var k = 0; k <= nd; k++) vs.push([c0 + e + k * (lv + e), c0 + e + k * (lv + e) + lv]); }
    if (!vs) vs = [[c0 + e, c1 - e]];
    ["divisoria", "divis_fixa"].forEach(function (n) { cada(n, function (p, i, c, l, t) { if (i + 1 < vs.length) cx(p, vs[i][1], vs[i][1] + t, zi, zi + c, D - l, D); }); });
    /* prateleiras: cada uma no vão da largura dela, dividindo a altura por igual */
    var livre = vs.map(function (v, i) { return !(o.tv && o.tv[i]); }), por = vs.map(function () { return []; });
    (g.prateleira || []).forEach(function (p) { var c = w(p.comp), q = Math.round(w(p.qtd)), s = []; vs.forEach(function (v, i) { if (livre[i] && Math.abs(v[1] - v[0] - c) < .6) s.push(i); }); if (!s.length) s = [0]; for (var j = 0; j < q; j++) por[s[j % s.length]].push(p); });
    var pf = um("prat_fixa"), zp = pf ? (H - esp(pf.mat)) / 2 : 0;
    cada("prat_fixa", function (p, i, c, l, t) { cx(p, c0 + e, c0 + e + c, zp, zp + t, D - l, D); });
    if (pf) { var tpf = esp(pf.mat), m2 = por[0], qh = Math.ceil(m2.length / 2); [m2.slice(0, qh), m2.slice(qh)].forEach(function (l, k) { var a = k ? zp + tpf : zi, b = k ? zt : zp, n = l.length, h = (b - a - n * e) / (n + 1); l.forEach(function (p, j) { var z = a + (j + 1) * h + j * e; cx(p, c0 + e, c0 + e + w(p.comp), z, z + esp(p.mat), F0, F0 + w(p.larg)); }); }); por = [[]]; }
    if (um("frente_rec") && por[0].length === 1) { var pp = por[0][0], z9 = Math.max(zi, zt - 600 - esp(pp.mat)); cx(pp, vs[0][0], vs[0][0] + w(pp.comp), z9, z9 + esp(pp.mat), F0, F0 + w(pp.larg)); por = [[]]; } // o forno apoia nela
    por.forEach(function (l, i) { var n = l.length, h = (zt - zi - n * e) / (n + 1); l.forEach(function (p, j) { var t = esp(p.mat), z = zi + (j + 1) * h + j * e; cx(p, vs[i][0], vs[i][0] + w(p.comp), z, z + t, F0, F0 + w(p.larg)); }); });
    /* portas: 4 de sobra em volta, 4 entre elas; ficam por fora da caixa */
    ["portas", "porta"].forEach(function (n) {
      var q = qt(n); if (!q) return; var p0 = um(n), l0 = w(p0.larg), tot = q * l0 + (q - 1) * o.fg, x = canto ? c0 + o.sb : c0 + (Wc - tot) / 2, k = 0;
      if (o.vt) { cada(n, function (p, i, c, l, t) { cx(p, c0 + (Wc - l) / 2, c0 + (Wc + l) / 2, i ? H - o.sb - c : o.sb - w(p.pb), i ? H - o.sb : o.sb + c - w(p.pb), D, D + t); }); return; }
      cada(n, function (p, i, c, l, t) { var g = w(p.pb), z = rod + (H - rod - c + g) / 2 - g; cx(p, x + k, x + k + l, z, z + c, D, D + t); k += l + o.fg; });
    });
    cada("frente_rec", function (p, i, c, l, t) { cx(p, c0 + (Wc - l) / 2, c0 + (Wc + l) / 2, (H - c) / 2, (H + c) / 2, D, D + t); });
    cada("porta_basc", function (p, i, c, l, t) { cx(p, c0 + (Wc - l) / 2, c0 + (Wc + l) / 2, H - o.sb - c, H - o.sb, D, D + t); });
    /* gavetas */
    var ng = qt("frente_gav");
    if (ng) {
      var fs = [], tot = 0; cada("frente_gav", function (p, i, c) { fs.push(p); tot += c; }); var gp = ng > 1 ? (H - tot - 2 * o.sb) / (ng - 1) : 0, misto = (g.lat_gav || []).length > 1, z = o.sb, zs = [];
      fs.forEach(function (p) { zs.push(z); var x = c0 + (Wc - w(p.larg)) / 2; cx(p, x, x + w(p.larg), z, z + w(p.comp), D, D + esp(p.mat)); z += w(p.comp) + gp; });
      var tg = um("trav_gav"), lg = um("lat_gav");
      if (tg && lg && o.gv && o.gv.length === ng) { // alturas e posições pela regra das gavetas (gaveta.js)
        var eg0 = esp(lg.mat), Wg0 = w(tg.comp) + 2 * eg0, xg0 = c0 + (Wc - Wg0) / 2, qg = function (p, i) { return o.gv[(p.gi || [0])[Math.min(Math.floor(i / 2), (p.gi || [0]).length - 1)]]; };
        (g.lat_gav || []).forEach(function (p) { for (var i = 0; i < Math.round(w(p.qtd)); i++) { var a = qg(p, i), t = esp(p.mat), x = i % 2 ? xg0 + Wg0 - t : xg0; cx(p, x, x + t, a.b, a.b + w(p.larg), D - w(p.comp), D); } });
        (g.trav_gav || []).forEach(function (p) { for (var i = 0; i < Math.round(w(p.qtd)); i++) { var a = qg(p, i), t = esp(p.mat), d = i % 2 ? D - t : D - w(lg.comp); cx(p, xg0 + eg0, xg0 + eg0 + w(p.comp), a.b + 10 + ef, a.b + 10 + ef + w(p.larg), d, d + t); } });
        cada("fundo_gav", function (p, i, c, l, t) { var x = xg0 + (Wg0 - l) / 2, a = o.gv[Math.min(i, ng - 1)].b + 10; cx(p, x, x + l, a, a + t, D - c, D); });
      } else if (tg && lg && misto) { // gavetas de alturas diferentes: a lateral mais alta vai com a frente mais alta
        var maior = function (a, b) { return w(b.larg) - w(a.larg); }; g.lat_gav.sort(maior); g.trav_gav.sort(maior); var ups = [], eg2 = esp(lg.mat), Wg2 = w(tg.comp) + 2 * eg2, xg2 = c0 + (Wc - Wg2) / 2;
        cada("lat_gav", function (p, i, c, l, t) { var j = Math.floor(i / 2), x = i % 2 ? xg2 + Wg2 - t : xg2; if (ups[j] == null) { var u = Math.min(15, w(fs[j].comp) - l - 1); if (!j) u = Math.max(u, zi - zs[0] + 1); if (j === ng - 1 && zs[j] + u + l > zt) u = Math.max(2, zt - zs[j] - l); ups[j] = u; } cx(p, x, x + t, zs[j] + ups[j], zs[j] + ups[j] + l, D - c, D); });
        cada("trav_gav", function (p, i, c, l, t) { var j = Math.floor(i / 2), d = i % 2 ? D - t : D - w(lg.comp), a = zs[j] + ups[j] + 10 + ef; cx(p, xg2 + eg2, xg2 + eg2 + c, a, a + l, d, d + t); });
        cada("fundo_gav", function (p, i, c, l, t) { var x = xg2 + (Wg2 - l) / 2, a = zs[i] + ups[i] + 10; cx(p, x, x + l, a, a + t, D - c, D); });
      } else if (tg && lg) {
        var eg = esp(lg.mat), Wg = w(tg.comp) + 2 * eg, xg = c0 + (Wc - Wg) / 2, hg = w(lg.larg), up = Math.min(15, w(fs[0].comp) - hg - 1); up = Math.max(up, zi - zs[0] + 1); if (zs[ng - 1] + up + hg > zt) up = Math.max(e - o.sb, zt - zs[ng - 1] - hg);
        cada("lat_gav", function (p, i, c, l, t) { var j = Math.floor(i / 2), x = i % 2 ? xg + Wg - t : xg; cx(p, x, x + t, zs[j] + up, zs[j] + up + l, D - c, D); });
        cada("trav_gav", function (p, i, c, l, t) { var j = Math.floor(i / 2), d = i % 2 ? D - t : D - w(lg.comp), a = zs[j] + up + 10 + ef; cx(p, xg + eg, xg + eg + c, a, a + l, d, d + t); });
        cada("fundo_gav", function (p, i, c, l, t) { var x = xg + (Wg - l) / 2, a = zs[i] + up + 10; cx(p, x, x + l, a, a + t, D - c, D); }); // no canal das laterais, a 10 mm da borda de baixo; as travessas sentam nele
      }
    }
    /* canto do aéreo: frente fixa na ponta da direita, com o fechamento em L que encosta no móvel da outra parede */
    if (canto) {
      cada("frente_fixa", function (p, i, c, l, t) { var g = w(p.pb), z0 = (H - c + g) / 2 - g, z1 = (H + c - g) / 2, r = p.rc; if (r && r[0] < l) { cx(p, c1 - l, c1 - r[0], z0, z1, D, D + t); cx(p, c1 - r[0], c1, z0 + r[1], z1, D, D + t); } else cx(p, c1 - l, c1, z0, z1, D, D + t); }); // pb: quanto a porta do aéreo desce abaixo da caixa
      cada("fechamento", function (p, i, c, l, t) { var xv = W - (o.vz || D), dei = g.fechamento.length > 1 && p === g.fechamento[0]; if (!dei) cx(p, xv - t, xv, -w(p.pb), c - w(p.pb), D + t, D + t + l); else cx(p, xv, xv + c, 0, t, D + t, D + t + l); });
    }
    if (o.esq) B.forEach(function (b) { var a = W - b[1]; b[1] = W - b[0]; b[0] = a; });
    if (window.__pfl) B = window.__pfl.corta(B, { l: o.l, cr: o.cr });
    return { cx: B, H: H, rod: rod, e: e, falta: Object.keys(g).filter(function (n) { return !B.some(function (b) { return b[7] === n; }); }) };
  }
  return { montar: montar, esp: esp, nome: nome };
})();
