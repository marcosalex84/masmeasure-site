/* Otimizador para seccionadora: cortes retos de ponta a ponta (guilhotina em 3 estágios).
   Faixas ao longo do comprimento da chapa -> colunas dentro da faixa -> peças empilhadas na coluna. */
(function (root) {
  'use strict';
  /* pecas: [{ref, nome, c, l, veio(bool: não gira), cor/mat...}] (uma por unidade)
     cfg: {C, L, serra, refilo} */
  function packOnce(units, cfg, ordem, pref) {
    var W = cfg.C - 2 * cfg.refilo, H = cfg.L - 2 * cfg.refilo, k = cfg.serra, chapas = [];
    var orient = function (u) {
      var o = [{ x: u.c, y: u.l, rot: false }];
      if (!u.veio && u.c !== u.l) o.push({ x: u.l, y: u.c, rot: true });
      return o.filter(function (d) { return d.x <= W + 1e-6 && d.y <= H + 1e-6; });
    };
    var list = units.slice().sort(ordem);
    for (var i = 0; i < list.length; i++) {
      var u = list[i], ors = orient(u);
      if (!ors.length) return null;
      if (pref === 'alto' && ors.length > 1) ors.reverse();
      var done = false;
      for (var ci = 0; ci < chapas.length && !done; ci++) done = tryChapa(chapas[ci], u, ors, W, H, k);
      if (!done) { var ch = { strips: [], usedY: 0 }; chapas.push(ch); if (!tryChapa(ch, u, ors, W, H, k)) return null; }
    }
    return chapas;
  }
  function tryChapa(ch, u, ors, W, H, k) {
    var j, s, c, o;
    /* 1) empilhar numa coluna existente */
    for (j = 0; j < ch.strips.length; j++) { s = ch.strips[j];
      for (var m = 0; m < s.cols.length; m++) { c = s.cols[m];
        for (o = 0; o < ors.length; o++) { var d = ors[o];
          if (d.x <= c.w + 1e-6 && c.usedY + k + d.y <= s.h + 1e-6) { c.items.push({ u: u, x: d.x, y: d.y, rot: d.rot, y0: c.usedY + k }); c.usedY += k + d.y; return true; } } } }
    /* 2) nova coluna no fim da faixa */
    for (j = 0; j < ch.strips.length; j++) { s = ch.strips[j];
      for (o = 0; o < ors.length; o++) { var e = ors[o], x0 = s.usedX ? s.usedX + k : 0;
        if (e.y <= s.h + 1e-6 && x0 + e.x <= W + 1e-6) { s.cols.push({ x0: x0, w: e.x, usedY: e.y, items: [{ u: u, x: e.x, y: e.y, rot: e.rot, y0: 0 }] }); s.usedX = x0 + e.x; return true; } } }
    /* 3) nova faixa */
    var best = null;
    for (o = 0; o < ors.length; o++) { var f = ors[o], y0 = ch.strips.length ? ch.usedY + k : 0;
      if (y0 + f.y <= H + 1e-6 && f.x <= W + 1e-6 && (!best || f.y < best.y)) best = f; }
    if (!best) return false;
    var ys = ch.strips.length ? ch.usedY + k : 0;
    ch.strips.push({ y0: ys, h: best.y, usedX: best.x, cols: [{ x0: 0, w: best.x, usedY: best.y, items: [{ u: u, x: best.x, y: best.y, rot: best.rot, y0: 0 }] }] });
    ch.usedY = ys + best.y; return true;
  }
  var ORD = [
    function (a, b) { return Math.min(b.c, b.l) - Math.min(a.c, a.l) || Math.max(b.c, b.l) - Math.max(a.c, a.l); },
    function (a, b) { return b.c * b.l - a.c * a.l; },
    function (a, b) { return Math.max(b.c, b.l) - Math.max(a.c, a.l) || Math.min(b.c, b.l) - Math.min(a.c, a.l); },
    function (a, b) { return b.l - a.l || b.c - a.c; },
    function (a, b) { return b.c - a.c || b.l - a.l; }
  ];
  function score(chs, cfg) {
    if (!chs) return Infinity;
    var last = chs[chs.length - 1], A = 0; last.strips.forEach(function (s) { s.cols.forEach(function (c) { c.items.forEach(function (it) { A += it.x * it.y; }); }); });
    return chs.length * 1e12 + A;           /* menos chapas; empate: a última chapa mais vazia (sobra maior) */
  }
  function otimizar(units, cfg) {
    var best = null, bs = Infinity;
    ORD.forEach(function (o) { ['baixo', 'alto'].forEach(function (pf) { var r = packOnce(units, cfg, o, pf), sc = score(r, cfg); if (sc < bs) { bs = sc; best = r; } }); });
    if (!best) return null;
    var A = cfg.C * cfg.L;
    return best.map(function (ch, n) {
      var pecas = [], cortes = [], nc = 0, R = cfg.refilo, k = cfg.serra, W = cfg.C - 2 * R, area = 0;
      ch.strips.forEach(function (s, si) {
        var yb = R + s.y0 + s.h;
        if (yb + k < cfg.L - R - 1) cortes.push({ n: ++nc, t: 'h', x0: R, x1: cfg.C - R, y: yb + k / 2 });
        s.cols.forEach(function (c, ci) {
          var xr = R + c.x0 + c.w;
          if (xr + k < cfg.C - R - 1) cortes.push({ n: ++nc, t: 'v', x: xr + k / 2, y0: R + s.y0, y1: R + s.y0 + s.h });
          c.items.forEach(function (it, ii) {
            var px = R + c.x0, py = R + s.y0 + it.y0;
            if (it.x < c.w - 1) cortes.push({ n: ++nc, t: 'v', x: px + it.x + k / 2, y0: py, y1: py + it.y });
            if (py + it.y + k < R + s.y0 + s.h - 1 && ii === c.items.length - 1) cortes.push({ n: ++nc, t: 'h', x0: px, x1: px + c.w, y: py + it.y + k / 2 });
            else if (ii < c.items.length - 1) cortes.push({ n: ++nc, t: 'h', x0: px, x1: px + c.w, y: py + it.y + k / 2 });
            pecas.push({ u: it.u, x: px, y: py, w: it.x, h: it.y, rot: it.rot }); area += it.x * it.y;
          });
        });
      });
      return { n: n + 1, pecas: pecas, cortes: cortes, aprov: area / A, area: area };
    });
  }
  /* nesting (fresa): encaixe livre MaxRects com afastamento entre peças e da borda */
  function nesting(units, cfg) {
    var g = cfg.gap, W = cfg.C - 2 * cfg.borda + g, H = cfg.L - 2 * cfg.borda + g, A = cfg.C * cfg.L;
    var run = function (ordem, regra) {
      var bins = [], list = units.slice().sort(ordem);
      for (var i = 0; i < list.length; i++) {
        var u = list[i], ors = [{ w: u.c + g, h: u.l + g, rot: false }];
        if (!u.veio && u.c !== u.l) ors.push({ w: u.l + g, h: u.c + g, rot: true });
        ors = ors.filter(function (o) { return o.w <= W + 1e-6 && o.h <= H + 1e-6; });
        if (!ors.length) return null;
        var placed = false;
        for (var b = 0; b <= bins.length && !placed; b++) {
          if (b === bins.length) bins.push({ free: [{ x: 0, y: 0, w: W, h: H }], items: [] });
          var bin = bins[b], best = null;
          bin.free.forEach(function (f) { ors.forEach(function (o) { if (o.w <= f.w + 1e-6 && o.h <= f.h + 1e-6) {
            var s1 = regra === 'bssf' ? Math.min(f.w - o.w, f.h - o.h) : regra === 'baf' ? f.w * f.h - o.w * o.h : f.y * 1e6 + f.x, s2 = Math.max(f.w - o.w, f.h - o.h);
            if (!best || s1 < best.s1 || (s1 === best.s1 && s2 < best.s2)) best = { s1: s1, s2: s2, x: f.x, y: f.y, o: o }; } }); });
          if (!best) { if (b === bins.length - 1 && !bin.items.length) return null; continue; }
          var r = { x: best.x, y: best.y, w: best.o.w, h: best.o.h };
          bin.items.push({ u: u, x: r.x, y: r.y, w: best.o.w - g, h: best.o.h - g, rot: best.o.rot });
          var nf = [];
          bin.free.forEach(function (f) {
            if (r.x >= f.x + f.w || r.x + r.w <= f.x || r.y >= f.y + f.h || r.y + r.h <= f.y) { nf.push(f); return; }
            if (r.x > f.x) nf.push({ x: f.x, y: f.y, w: r.x - f.x, h: f.h });
            if (r.x + r.w < f.x + f.w) nf.push({ x: r.x + r.w, y: f.y, w: f.x + f.w - r.x - r.w, h: f.h });
            if (r.y > f.y) nf.push({ x: f.x, y: f.y, w: f.w, h: r.y - f.y });
            if (r.y + r.h < f.y + f.h) nf.push({ x: f.x, y: r.y + r.h, w: f.w, h: f.y + f.h - r.y - r.h });
          });
          bin.free = nf.filter(function (a, i) { return !nf.some(function (b2, j) { return j !== i && a.x >= b2.x && a.y >= b2.y && a.x + a.w <= b2.x + b2.w && a.y + a.h <= b2.y + b2.h && (j < i || a.x !== b2.x || a.y !== b2.y || a.w !== b2.w || a.h !== b2.h); }); });
          placed = true;
        }
      }
      return bins;
    };
    var best = null, bs = Infinity;
    ORD.forEach(function (o) { ['bssf', 'baf', 'bl'].forEach(function (rg) { var r = run(o, rg); if (!r) return; var last = 0; r[r.length - 1].items.forEach(function (it) { last += it.w * it.h; }); var sc = r.length * 1e12 + last; if (sc < bs) { bs = sc; best = r; } }); });
    if (!best) return null;
    return best.map(function (bin, n) {
      var area = 0, pecas = bin.items.map(function (it) { area += it.w * it.h; return { u: it.u, x: cfg.borda + it.x, y: cfg.borda + it.y, w: it.w, h: it.h, rot: it.rot }; });
      return { n: n + 1, pecas: pecas, cortes: [], aprov: area / A, area: area };
    });
  }
  /* DXF (R12) de uma chapa: CHAPA (contorno da chapa), CORTE (contornos das peças), TEXTO (número e nome) */
  function dxf(ch, cfg, porCima, D) {
    var o = ['0', 'SECTION', '2', 'HEADER', '9', '$ACADVER', '1', 'AC1009', '9', '$INSUNITS', '70', '4', '0', 'ENDSEC', '0', 'SECTION', '2', 'TABLES', '0', 'TABLE', '2', 'LAYER', '70', '3'];
    [['CHAPA', 8], ['CORTE', 1], ['TEXTO', 3]].forEach(function (l) { o.push('0', 'LAYER', '2', l[0], '70', '0', '62', String(l[1]), '6', 'CONTINUOUS'); });
    o.push('0', 'ENDTAB', '0', 'ENDSEC', '0', 'SECTION', '2', 'ENTITIES');
    var f = function (v) { return (Math.round(v * 1000) / 1000).toString(); };
    var poly = function (layer, x0, y0, x1, y1) { o.push('0', 'POLYLINE', '8', layer, '66', '1', '10', '0', '20', '0', '30', '0', '70', '1'); [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].forEach(function (p) { o.push('0', 'VERTEX', '8', layer, '10', f(p[0]), '20', f(p[1]), '30', '0'); }); o.push('0', 'SEQEND', '8', layer); };
    poly('CHAPA', 0, 0, cfg.C, cfg.L);
    var e = porCima ? D / 2 : 0;
    ch.pecas.forEach(function (p) {
      var x0 = p.x, y0 = cfg.L - p.y - p.h;
      poly('CORTE', x0 - e, y0 - e, x0 + p.w + e, y0 + p.h + e);
      var hgt = Math.max(8, Math.min(40, p.h * .18));
      o.push('0', 'TEXT', '8', 'TEXTO', '10', f(x0 + p.w / 2), '20', f(y0 + p.h / 2), '30', '0', '40', f(hgt), '1', String(p.num) + ' ' + String(p.u.nome).replace(/[^\x20-\x7e]/g, function (c) { return c.normalize('NFD').replace(/[̀-ͯ]/g, '') || '?'; }), '72', '1', '11', f(x0 + p.w / 2), '21', f(y0 + p.h / 2), '31', '0');
    });
    o.push('0', 'ENDSEC', '0', 'EOF');
    return o.join('\r\n') + '\r\n';
  }
  var api = { otimizar: otimizar, nesting: nesting, dxf: dxf };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MASSec = api;
})(this);

