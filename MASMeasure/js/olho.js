/* MASMeasure - o olho: esconde e mostra portas, frentes de gaveta e portas de vidro no 3D.
   É só para ver: não muda a lista de corte, o preço nem a montagem. O que está escondido fica anotado no próprio móvel (oc: {número da frente: 1}),
   por isso acompanha o móvel quando ele anda, é copiado ou o projeto é aberto de novo.
   projetar.js pergunta "mapa" antes de desenhar cada frente e avisa com "reg" onde ela fica; arrastar-3d.js cuida do toque. */
window.__olho = (function () {
  "use strict";
  var O = { on: false, L: [] }, F6 = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]];
  function casa(a, cria) { // onde fica a anotação deste móvel
    var h = window.__deskApi && window.__deskApi.He({ id: a.wid }), x, k = "oc"; if (!h) return null;
    if (a.l == null) x = (h.comps || [])[a.n];
    else { var f = h.fix && h.fix[a.l]; if (!f) return null; if (a.n != null) x = f.cp && f.cp[a.i] && f.cp[a.i][a.n]; else if (a.canto) { x = f; k = "coc"; } else { if (cria) { f.md = f.md || {}; f.md[a.i] = f.md[a.i] || {}; } x = f.md && f.md[a.i]; } }
    return x ? { x: x, k: k } : null;
  }
  function tem(m) { return !!m && Object.keys(m).length > 0; }
  O.alvo = function (wid, l, m) { return m.k === "cantoA" ? { wid: wid, l: l, canto: 1 } : { wid: wid, l: l, i: m.it ? m.it.i : -1 }; };
  O.mapa = function (a) { if (!O.on) return null; var c = casa(a), m = c && c.x[c.k]; return tem(m) ? m : null; };
  O.comeca = function (on) { O.on = on; O.L = []; };
  O.reg = function (a, k, pt, h) { if (O.on) O.L.push({ a: a, k: k, p: pt, h: !!h, id: [a.wid, a.l, a.canto ? "c" : a.i, a.n, k].join("|") }); };
  /* junta as caixas de cada porta (chapa, perfil, vidro, puxador): as que se encostam são a mesma frente. b: [x0,x1,z0,z1,d0,d1,cor,nome] */
  O.frente = function (n) { return /^(porta|frente_gav|puxador)/.test(n || ""); };
  O.grupos = function (cx, ok) {
    var q = cx.map(function (b, i) { return { b: b, i: i }; }).filter(function (o) { return ok(o.b); }), T = .6, g = [];
    q.forEach(function (o) {
      var d = g.filter(function (G) { return G.some(function (p) { var a = p.b, b = o.b; return a[0] < b[1] + T && b[0] < a[1] + T && a[2] < b[3] + T && b[2] < a[3] + T && a[4] < b[5] + T && b[4] < a[5] + T; }); });
      if (!d.length) g.push([o]); else { d[0].push(o); d.slice(1).forEach(function (G) { d[0].push.apply(d[0], G); g.splice(g.indexOf(G), 1); }); }
    });
    return g.map(function (G) { var r = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9]; G.forEach(function (p) { for (var j = 0; j < 6; j += 2) { r[j] = Math.min(r[j], p.b[j]); r[j + 1] = Math.max(r[j + 1], p.b[j + 1]); } }); return { q: r, i: G.map(function (p) { return p.i; }) }; });
  };
  O.cantos = function (P, r) { return [P(r[0], r[2], r[4]), P(r[1], r[2], r[4]), P(r[1], r[2], r[5]), P(r[0], r[2], r[5]), P(r[0], r[3], r[4]), P(r[1], r[3], r[4]), P(r[1], r[3], r[5]), P(r[0], r[3], r[5])]; };
  O.tri = function (f) { var o = []; F6.forEach(function (q) { [0, 1, 2, 0, 2, 3].forEach(function (k) { o.push.apply(o, f.p[q[k]]); }); }); return new Float32Array(o); };
  /* a frente mais perto no caminho do raio; some(wid): parede que não está à vista */
  O.acha = function (r, some) {
    var m = null, t = 1e9; O.L.forEach(function (f) {
      if (some(f.a.wid)) return; var v = O.tri(f);
      for (var i = 0; i < v.length; i += 9) {
        var a = [v[i], v[i + 1], v[i + 2]], e = [v[i + 3] - a[0], v[i + 4] - a[1], v[i + 5] - a[2]], g = [v[i + 6] - a[0], v[i + 7] - a[1], v[i + 8] - a[2]], d = r.d, h = [d[1] * g[2] - d[2] * g[1], d[2] * g[0] - d[0] * g[2], d[0] * g[1] - d[1] * g[0]], n = e[0] * h[0] + e[1] * h[1] + e[2] * h[2]; if (Math.abs(n) < 1e-9) continue;
        var s = [r.o[0] - a[0], r.o[1] - a[1], r.o[2] - a[2]], u = (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]) / n; if (u < 0 || u > 1) continue;
        var c = [s[1] * e[2] - s[2] * e[1], s[2] * e[0] - s[0] * e[2], s[0] * e[1] - s[1] * e[0]], w = (d[0] * c[0] + d[1] * c[1] + d[2] * c[2]) / n; if (w < 0 || u + w > 1) continue;
        var k = (g[0] * c[0] + g[1] * c[1] + g[2] * c[2]) / n; if (k > 0 && k < t) { t = k; m = f; }
      }
    }); return m;
  };
  O.poe = function (f, h) { var c = casa(f.a, h); if (!c) return; var m = Object.assign({}, c.x[c.k] || {}); if (h) m[f.k] = 1; else delete m[f.k]; if (tem(m)) c.x[c.k] = m; else delete c.x[c.k]; };
  O.escondidas = function () { return O.L.filter(function (f) { return f.h; }).length; };
  O.do = function (a) { return O.L.filter(function (f) { return f.a.wid === a.wid && f.a.l == a.l && f.a.n == a.n && (a.l == null || (f.a.canto ? !!a.canto : f.a.i === a.i)); }); }; // as frentes de um móvel só
  O.tudo = function () { (window.__deskApi.aa().paredes ? Object.keys(window.__deskApi.aa().paredes) : []).forEach(function (id) { var h = window.__deskApi.He({ id: id }); (h.comps || []).forEach(function (c) { delete c.oc; }); Object.keys(h.fix || {}).forEach(function (l) { var f = h.fix[l]; if (!f || typeof f !== "object") return; delete f.coc; Object.keys(f.md || {}).forEach(function (i) { if (f.md[i]) { delete f.md[i].oc; if (!Object.keys(f.md[i]).length) delete f.md[i]; } }); Object.keys(f.cp || {}).forEach(function (i) { (f.cp[i] || []).forEach(function (c) { delete c.oc; }); }); }); }); };
  return O;
})();
