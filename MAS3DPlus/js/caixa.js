/* MAS 3D - montador dos módulos de cozinha (balcão, aéreo e armário alto).
   Recebe as peças da LISTA DE CORTE e devolve onde cada uma fica no móvel. O 3D e a explosão da montagem usam este mesmo resultado:
   se uma peça muda na lista, muda no desenho. Nada aqui inventa medida.
   Caixa devolvida: [x0, x1, z0, z1, d0, d1, cor, nome, peça]. x: da esquerda; z: de baixo do módulo; d: da parede para a frente. A porta fica para fora da profundidade pedida. */
window.__caixa = (function () {
  "use strict";
  function w(x) { x = typeof x === "number" ? x : parseFloat(String(x == null ? "" : x).replace(",", ".")); return isFinite(x) ? x : 0; }
  function esp(m) { var r = /(\d+(?:[.,]\d+)?)mm$/.exec(String(m || "")); return r ? w(r[1]) : 18; }
  function nome(p) { return String(p.nome).replace(/_[A-Z]+$/, ""); }
  /* o: {l: camada, k: tipo, W: largura, P: profundidade da caixa, vs: vãos, tv: vãos sem prateleira, sb: sobra, fg: folga} */
  function montar(pecas, o) {
    var g = {}, B = [], D = o.P, W = o.W, um = function (n) { return g[n] && g[n][0]; }, qt = function (n) { return (g[n] || []).reduce(function (t, p) { return t + Math.round(w(p.qtd)); }, 0); };
    pecas.forEach(function (p) { if (!p.cp && w(p.qtd) > 0 && w(p.comp) > 0 && w(p.larg) > 0) (g[nome(p)] = g[nome(p)] || []).push(p); });
    function cx(p, x0, x1, z0, z1, d0, d1) { B.push([x0, x1, z0, z1, d0, d1, p.papel === "frente" || p.papel === "tampon" ? "frente" : p.papel === "fundo" ? "fundo" : "caixa", nome(p), p]); }
    function cada(n, f) { var i = 0; (g[n] || []).forEach(function (p) { for (var q = Math.round(w(p.qtd)); q > 0; q--) f(p, i++, w(p.comp), w(p.larg), esp(p.mat)); }); }
    var lat = um("lateral"); if (!lat) return null;
    var e = esp(lat.mat), H = w(lat.comp), rp = um("rodape"), rod = rp ? w(rp.larg) : 0, tp = um("tampon"), et = tp ? esp(tp.mat) : 0, c0 = et, bs = um("base"), Wc = bs ? w(bs.comp) + 2 * e : W - 2 * et, c1 = c0 + Wc, zi = rod + e, zt = H - e;
    var fr = um("frente_fixa"), canto = !!fr;
    var ef = um("fundo") ? esp(um("fundo").mat) : 6, F0 = w(lat.larg) >= D - .5 ? ef + 1 : D - w(lat.larg); // frente do fundo: 7 com fundo rebaixado
    cada("lateral", function (p, i, c, l) { cx(p, i ? c1 - e : c0, i ? c1 : c0 + e, 0, c, D - l, D); });
    cada("tampon", function (p, i, c, l, t) { cx(p, i ? W - t : 0, i ? W : t, c > H ? -t : 0, c > H ? c - t : c, 0, l); });
    cada("base", function (p, i, c, l, t) { var z = o.l === "balcao" ? 0 : i ? H - t : rod; cx(p, c0 + e, c0 + e + c, z, z + t, D - l, D); });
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
    por.forEach(function (l, i) { var n = l.length, h = (zt - zi - n * e) / (n + 1); l.forEach(function (p, j) { var t = esp(p.mat), z = zi + (j + 1) * h + j * e; cx(p, vs[i][0], vs[i][0] + w(p.comp), z, z + t, F0, F0 + w(p.larg)); }); });
    /* portas: 4 de sobra em volta, 4 entre elas; ficam por fora da caixa */
    ["portas", "porta"].forEach(function (n) {
      var q = qt(n); if (!q) return; var p0 = um(n), l0 = w(p0.larg), tot = q * l0 + (q - 1) * o.fg, x = canto ? c0 + o.sb : c0 + (Wc - tot) / 2, k = 0;
      cada(n, function (p, i, c, l, t) { var z = rod + (H - rod - c) / 2; cx(p, x + k, x + k + l, z, z + c, D, D + t); k += l + o.fg; });
    });
    /* gavetas */
    var ng = qt("frente_gav");
    if (ng) {
      var fs = [], tot = 0; cada("frente_gav", function (p, i, c) { fs.push(p); tot += c; }); var gp = ng > 1 ? (H - tot - 2 * o.sb) / (ng - 1) : 0, z = o.sb, zs = [];
      fs.forEach(function (p) { zs.push(z); var x = c0 + (Wc - w(p.larg)) / 2; cx(p, x, x + w(p.larg), z, z + w(p.comp), D, D + esp(p.mat)); z += w(p.comp) + gp; });
      var tg = um("trav_gav"), lg = um("lat_gav");
      if (tg && lg) {
        var eg = esp(lg.mat), Wg = w(tg.comp) + 2 * eg, xg = c0 + (Wc - Wg) / 2, hg = w(lg.larg), up = Math.min(15, w(fs[0].comp) - hg - 1); up = Math.max(up, zi - zs[0] + 1); if (zs[ng - 1] + up + hg > zt) up = Math.max(e - o.sb, zt - zs[ng - 1] - hg);
        cada("lat_gav", function (p, i, c, l, t) { var j = Math.floor(i / 2), x = i % 2 ? xg + Wg - t : xg; cx(p, x, x + t, zs[j] + up, zs[j] + up + l, D - c, D); });
        cada("trav_gav", function (p, i, c, l, t) { var j = Math.floor(i / 2), d = i % 2 ? D - t : D - w(lg.comp), a = zs[j] + up + 10 + ef; cx(p, xg + eg, xg + eg + c, a, a + l, d, d + t); });
        cada("fundo_gav", function (p, i, c, l, t) { var x = xg + (Wg - l) / 2, a = zs[i] + up + 10; cx(p, x, x + l, a, a + t, D - c, D); }); // no canal das laterais, a 10 mm da borda de baixo; as travessas sentam nele
      }
    }
    /* canto do aéreo: frente fixa na ponta da direita, com o fechamento em L que encosta no móvel da outra parede */
    if (canto) {
      cada("frente_fixa", function (p, i, c, l, t) { cx(p, c1 - l, c1, (H - c) / 2, (H + c) / 2, D, D + t); });
      cada("fechamento", function (p, i, c, l, t) { var xv = W - D; if (c > H - 1) cx(p, xv - t, xv, 0, c, D + t, D + t + l); else cx(p, xv, xv + c, 0, t, D + t, D + t + l); });
    }
    return { cx: B, H: H, rod: rod, e: e, falta: Object.keys(g).filter(function (n) { return !B.some(function (b) { return b[7] === n; }); }) };
  }
  return { montar: montar, esp: esp, nome: nome };
})();
