/* MAS 3D - Sugerir: monta 3 cozinhas diferentes para o ambiente, por regras de projeto.
   1) lê o ambiente (paredes, portas, janelas, água); 2) experimenta muitas disposições e dá nota para cada uma;
   3) monta as melhores com os módulos normais do app, confere as colisões e mostra com imagem e preço.
   Nada aqui cria peça nova: o resultado é um projeto comum, todo editável. Medidas em mm. */
(function () {
  "use strict";
  var A, S, w, $ = function (i) { return document.getElementById(i); };
  function liga() { A = window.__deskApi; S = window.__desk3d && window.__desk3d._s; w = A && A.w; return !!(A && S); }
  function cl(x) { return JSON.parse(JSON.stringify(x)); }
  function lim(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- as três ideias ---------- */
  var IDEIAS = {
    eco: { n: "Econômica", d: "Menos módulos e mais portas do que gavetas.", maxB: 1000, maxA: 1000, usa: 0, forma: { linha: -900, L: 500, par: 300, abre: 400, U: 1500 } },
    com: { n: "Completa", d: "Aproveita as paredes, com gavetões e aéreos até o teto.", maxB: 900, maxA: 1000, usa: .4, forma: { linha: 300, L: -300, par: 0, abre: 0, U: -200 } },
    dif: { n: "Diferente", d: "Outra disposição, com nichos abertos e duas cores.", maxB: 1000, maxA: 1000, usa: .15, forma: { linha: 0, L: -100, par: -200, abre: -100, U: 100 } }
  };
  var CORES = [
    { n: "Tudo branco", caixa: "branco", portas: "branco", portasA: "", tampo: "cinza" },
    { n: "Carvalho claro", caixa: "branco", portas: "hanover", portasA: "", tampo: "branco" },
    { n: "Cinza e freijó", caixa: "branco", portas: "cinza", portasA: "freijo", tampo: "preto" },
    { n: "Freijó e branco", caixa: "branco", portas: "freijo", portasA: "branco", tampo: "branco" },
    { n: "Preto e nogueira", caixa: "branco", portas: "preto", portasA: "nogueira", tampo: "cinza" },
    { n: "Branco e carvalho", caixa: "branco", portas: "branco", portasA: "berlin", tampo: "preto" }
  ];
  var RESP0 = { fogao: "cook4", cuba: "1", gela: "800", forno: "n", micro: "n", lava: "n", coifa: "s", agua: "" };

  /* ---------- o ambiente ---------- */
  function limpar() {
    var p = A.aa(); p.paredes = {}; p.cuba = ""; p.cubaX = ""; p.coifa = ""; p.coifaX = ""; p.cook = ""; p.cookX = ""; p.altoA = ""; delete p.portasA; delete p.cubaN;
    p.modo = "dist"; p.dist = 650; p.fech = "nao"; p.elev = 0; p.aereoA = 700; if (p.tampoCor === "sem") p.tampoCor = "preto";
  }
  function lerAmb(r) {
    limpar(); var T = A.Te(), W = [], room = A.Za(), n = T.segs.length, bancada = 880;
    T.segs.forEach(function (s, i) {
      var res = T.res[s.w.id], H = A.Ue(s.w), hs = A.Ur(H, s.w), q = { i: i, s: s, id: s.w.id, len: s.len, H: H, hs: hs, agua: [], jan: [], porta: [], evita: [] }; bancada = hs.bancada;
      (s.w.aberturas || []).forEach(function (a) { var x0 = w(a.esquerda), o = { a: x0, b: x0 + w(a.largura), p: w(a.peitoril), t: w(a.peitoril) + w(a.altura) }; (a.tipo === "porta" ? q.porta : q.jan).push(o); });
      (s.w.pontos || []).forEach(function (p) { var k = String(p.nome || "").toLowerCase(); if (/fria|quente|esgoto/.test(k)) q.agua.push(w(p.x)); else if (/interrup|quadro|registro/.test(k)) q.evita.push(w(p.x)); });
      q.alto = semGuar(q, res.alto.segs.map(function (g) { return [g.a, g.b]; }), true); q.aereo = res.aereo.segs.map(function (g) { return [g.a, g.b]; }); q.ini = i > 0 || !!room.fechado; q.fim = i < n - 1 || !!room.fechado; W.push(q);
    });
    W.forEach(function (q, i) { // canto reto com a próxima parede?
      var j = i < n - 1 ? i + 1 : room.fechado && n > 2 ? 0 : -1; q.prox = j >= 0 && Math.abs((w(W[j].s.w.interno) || 90) - 90) < 3 ? j : -1;
    });
    var com = W.filter(function (q) { return q.agua.length; }); if (!com.length && r.agua) com = W.filter(function (q) { return q.id === r.agua; });
    var amb = { W: W, agua: com.map(function (q) { return q.i; }), bancada: bancada }; amb.Z = zonas(amb); W.forEach(function (q) { q.alto = semPorta(amb, q, q.alto, 650); }); return amb;
  }
  var GUAR = 70, GJAN = 50; // guarnição: 7 cm livres de cada lado das portas do ambiente e 5 cm das janelas
  function tira(L, a, b) { var n = []; L.forEach(function (g) { if (b <= g[0] || a >= g[1]) { n.push(g); return; } if (a - g[0] > 1) n.push([g[0], a]); if (g[1] - b > 1) n.push([b, g[1]]); }); return n; }
  function semGuar(q, L, jan) { q.porta.forEach(function (o) { L = tira(L, o.a - GUAR, o.b + GUAR); }); if (jan) q.jan.forEach(function (o) { L = tira(L, o.a - GJAN, o.b + GJAN); }); return L; }
  function zonas(amb) { // área que cada porta do ambiente varre, mais 60 cm de passagem
    var Z = []; amb.W.forEach(function (q) { (q.s.w.aberturas || []).forEach(function (a) { if (a.tipo !== "porta") return; var x = w(a.esquerda), L = w(a.largura), dir = a.lado === "dir"; Z.push({ q: q, x: x, L: L, hx: dir ? x + L : x, giro: !a.vao && a.abre !== "fora" }); }); }); return Z;
  }
  function barra(Z, q, x, prof) { // algum ponto do móvel (na posição x da parede q) cai na área de uma porta?
    return Z.some(function (z) { if (z.q === q) return false; for (var d = 20; d <= prof; d += 30) { var P = S.ponto(q.s, x, d, 0), v = [P[0] - z.q.s.a[0], P[1] - z.q.s.a[1]], u = v[0] * z.q.s.u[0] + v[1] * z.q.s.u[1], k = -(v[0] * z.q.s.n[0] + v[1] * z.q.s.n[1]); if (k < 0) continue; if (u > z.x + 15 && u < z.x + z.L - 15 && k < 620) return true; if (z.giro && u > z.x - 10 && u < z.x + z.L + 10 && Math.hypot(u - z.hx, k) < z.L + 10) return true; } return false; });
  }
  function semPorta(amb, q, L, prof) {
    var o = []; L.forEach(function (g) { var a = null, x; for (x = g[0] + 1; x <= g[1]; x += 20) { if (barra(amb.Z, q, x, prof)) { if (a != null) { o.push([a, x - 20]); a = null; } } else if (a == null) a = x === g[0] + 1 ? g[0] : x; } if (a != null) o.push([a, g[1]]); });
    return o.map(function (g) { return [Math.ceil(g[0]), Math.floor(g[1])]; }).filter(function (g) { return g[1] - g[0] >= 300; });
  }
  function trechos(amb, cantos) { // onde cabe balcão, com os cantos L já no lugar. Janela baixa não recebe balcão
    var p = A.aa(); p.paredes = {}; var T; A.Te(); cantos.forEach(function (i) { A.He({ id: amb.W[i].id }).balcao = "canto L"; }); T = A.Te();
    if (cantos.some(function (i) { return !T.res[amb.W[i].id].balcao.canto; })) { p.paredes = {}; return null; }
    var out = amb.W.map(function (q) {
      var L = semGuar(q, T.res[q.id].balcao.segs.map(function (g) { return [g.a, g.b]; }));
      q.jan.forEach(function (o) { if (o.p >= q.hs.bancada - 5) return; var n = []; L.forEach(function (g) { if (o.b <= g[0] || o.a >= g[1]) { n.push(g); return; } if (o.a - g[0] > 1) n.push([g[0], o.a]); if (g[1] - o.b > 1) n.push([o.b, g[1]]); }); L = n; });
      return semPorta(amb, q, L, 600);
    });
    if (cantos.some(function (i) { var q = amb.W[i], o = amb.W[q.prox]; if (q.porta.some(function (j) { return j.b > q.len - 1150; }) || o.porta.some(function (j) { return j.a < 1150; }) || q.jan.some(function (j) { return j.p < q.hs.bancada - 5 && j.b > q.len - 1080; }) || o.jan.some(function (j) { return j.p < o.hs.bancada - 5 && j.a < 1080; })) return true; for (var x = 30; x < 1070; x += 40) if (barra(amb.Z, q, q.len - x, 600) || barra(amb.Z, o, x, 600)) return true; return false; })) { p.paredes = {}; return null; }
    var T2 = cantos.map(function (i) { return { i: i, occ: T.res[amb.W[i].id].balcao.canto }; }); p.paredes = {}; return { t: out, c: T2 };
  }
  function formas(amb) { // quais paredes usar juntas
    var W = amb.W, F = [], n = W.length, P = w(A.aa().balcaoP) || 550, reto = trechos(amb, []); if (!reto) return F;
    function tem(i) { return reto.t[i].length > 0; }
    function add(tipo, us, cantos, corta) {
      var tr = cantos.length ? trechos(amb, cantos) : reto; if (!tr) return; var L = [];
      us.forEach(function (i) {
        tr.t[i].forEach(function (g) {
          var a = g[0], b = g[1], ca = cantos.some(function (c) { return W[c].prox === i; }) && a > 100 && a < 1500 && !W[i].porta.some(function (o) { return o.b <= a + 1 && o.b > a - 80; }), cb = cantos.indexOf(i) >= 0 && b < W[i].len - 100 && b > W[i].len - 1500 && !W[i].porta.some(function (o) { return Math.abs(o.a - b) < 80; });
          if (corta && corta.i === i) { if (corta.ini) a = Math.max(a, corta.d); else b = Math.min(b, W[i].len - corta.d); }
          if (b - a >= 300) L.push({ i: i, a: a, b: b, ca: ca, cb: cb });
        });
      });
      if (us.every(function (i) { return L.some(function (g) { return g.i === i; }) || cantos.length; }) && L.length) F.push({ tipo: tipo, us: us, cantos: cantos, L: L });
    }
    for (var i = 0; i < n; i++) if (tem(i)) add("linha", [i], []);
    for (i = 0; i < n; i++) { var j = W[i].prox; if (j < 0 || !tem(i) || !tem(j)) continue; add("L", [i, j], [i]); add("abre", [i, j], [], { i: j, ini: true, d: P + 670 }); add("abre", [i, j], [], { i: i, ini: false, d: P + 670 }); var k = W[j].prox; if (k >= 0 && k !== i && tem(k)) add("U", [i, j, k], [i, j]); }
    for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) if (tem(i) && tem(j) && W[i].s.n[0] * W[j].s.n[0] + W[i].s.n[1] * W[j].s.n[1] < -.9) add("par", [i, j], []);
    return F;
  }

  /* ---------- procura da disposição ---------- */
  var PAIN = 18, ZG = 1950; // painel da geladeira e altura do armário em cima dela
  function pl(q, x, d) { var p = S.ponto(q.s, x, d, 0); return [p[0], p[1]]; }
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  function livreNaFrente(amb, q, x, blocos) { // da frente do bloco até a parede ou o móvel do outro lado
    var P0 = pl(q, x, 600), P1 = pl(q, x, 601), v = [P1[0] - P0[0], P1[1] - P0[1]], m = 1e9;
    function corta(a, b) { var r = [b[0] - a[0], b[1] - a[1]], k = v[0] * r[1] - v[1] * r[0]; if (Math.abs(k) < 1e-6) return; var t = ((a[0] - P0[0]) * r[1] - (a[1] - P0[1]) * r[0]) / k, u = ((a[0] - P0[0]) * v[1] - (a[1] - P0[1]) * v[0]) / k; if (t > 1 && u >= 0 && u <= 1 && t < m) m = t; }
    amb.W.forEach(function (o) { if (o !== q) corta(pl(o, 0, 0), pl(o, o.len, 0)); });
    blocos.forEach(function (b) { var o = amb.W[b.i]; if (o !== q && o.s.n[0] * q.s.n[0] + o.s.n[1] * q.s.n[1] < -.5) corta(pl(o, b.a, 600), pl(o, b.b, 600)); });
    return m;
  }
  function dentroDe(L, a, b) { return L.some(function (g) { return a >= g[0] - 1 && b <= g[1] + 1; }); }
  function procurar(amb, F, ideia, r) {
    var I = IDEIAS[ideia], torre = r.temTorre[ideia], altos = [], out = [], W = amb.W;
    if (+r.gela) altos.push({ k: "G", w: +r.gela }); if (torre) altos.push({ k: "T", w: r.wTorre });
    var wP = r.wPia, wF = r.wF, piso = r.piso, maxF = r.sobForno && !torre && ideia === "eco" ? wF : piso ? wF : 1000;
    function poeAltos(L, falta, postos, fim) {
      if (!falta.length) { fim(L, postos); return; }
      falta.forEach(function (t, n) {
        L.forEach(function (g, gi) {
          [0, 1].forEach(function (lado) {
            if (lado ? g.cb : g.ca) return; var q = W[g.i], tw = t.w; if (t.k === "G" && ideia !== "eco") tw += PAIN + ((lado ? g.tb : g.ta) || (lado ? q.fim && g.b > q.len - 30 : q.ini && g.a < 30) ? 0 : PAIN);
            if (g.b - g.a < tw) return; var a = lado ? g.b - tw : g.a, b = a + tw; if (!dentroDe(q.alto, a, b)) return;
            var N = L.slice(), h = Object.assign({}, g); if (lado) { h.b = a; h.tb = 1; } else { h.a = b; h.ta = 1; } N[gi] = h;
            poeAltos(N, falta.filter(function (_, z) { return z !== n; }), postos.concat([{ k: t.k, i: g.i, a: a, b: b, ponta: a < 60 || b > q.len - 60 || q.porta.some(function (o) { return Math.abs(o.b + GUAR - a) < 5 || Math.abs(o.a - GUAR - b) < 5; }), junto: lado ? g.tb : g.ta }]), fim);
          });
        });
      });
    }
    poeAltos(F.L, altos, [], function (L, pos) {
      var s0 = I.forma[F.tipo] || 0;
      pos.forEach(function (t) {
        var q = W[t.i]; if (!t.ponta && !t.junto) s0 += 250; if (t.junto) s0 -= 200;
        q.agua.forEach(function (x) { if (x > t.a && x < t.b) s0 += 700; }); q.evita.forEach(function (x) { if (x > t.a && x < t.b) s0 += 900; });
        if (livreNaFrente(amb, q, (t.a + t.b) / 2, []) < 850) s0 += 5000;
      });
      L.forEach(function (g, gi) {
        var q = W[g.i], larg = g.b - g.a, tot = wP + (r.lava ? 600 : 0); if (larg < tot) return;
        var alvo = q.agua.length ? q.agua.reduce(function (a, b) { return a + b; }, 0) / q.agua.length : null, jan = q.jan.filter(function (o) { return o.p >= q.hs.bancada - 5; }).sort(function (a, b) { return b.b - b.a - a.b + a.a; })[0], jc = jan ? (jan.a + jan.b) / 2 : null;
        var cs = {}; [alvo, jc, alvo != null && jc != null ? (alvo + jc) / 2 : null, g.a + wP / 2, g.b - wP / 2, g.a + wP / 2 + 600, g.b - wP / 2 - 600, (g.a + g.b) / 2, g.a + wP / 2 + 400, g.b - wP / 2 - 400].forEach(function (c) { if (c != null) cs[Math.round(c)] = 1; });
        Object.keys(cs).forEach(function (c0) {
          (r.lava ? [-1, 1] : [0]).forEach(function (lado) {
            var c = +c0, lo = g.a + (lado < 0 ? 600 : 0), hi = g.b - (lado > 0 ? 600 : 0), x0 = lim(c - wP / 2, lo, hi - wP), x1 = x0 + wP, cx = lim(c, x0 + r.lCuba / 2 + 45, x1 - r.lCuba / 2 - 45);
            [0, 1].forEach(function (z) { var fo = z ? hi - x1 : x0 - lo; if (fo <= 0 || fo >= 300) return; if (x1 - x0 + fo <= 1200) { if (z) x1 += fo; else x0 -= fo; } else if (z) { x0 += fo; x1 += fo; cx += fo; } else { x0 -= fo; x1 -= fo; cx -= fo; } });
            if (x0 < lo - 1 || x1 > hi + 1) return; cx = lim((x0 + x1) / 2 + (c - (x0 + x1) / 2) * .8, x0 + r.lCuba / 2 + 45, x1 - r.lCuba / 2 - 45);
            var s1 = s0; if (amb.agua.length) { if (alvo == null) { if (amb.agua.indexOf(g.i) < 0) s1 += 2500; } else s1 += Math.min(1500, Math.abs(cx - alvo) * .5); }
            if (jc != null) s1 += Math.min(300, Math.abs(cx - jc) * .2); else if (W.some(function (u) { return u.jan.length; })) s1 += amb.agua.length ? 150 : 900;
            var la = lado ? { k: "L", i: g.i, a: lado < 0 ? x0 - 600 : x1, b: lado < 0 ? x0 : x1 + 600 } : null, R = [];
            if (la) { if (livreNaFrente(amb, q, (la.a + la.b) / 2, []) < 1100) s1 += 600; }
            L.forEach(function (h, hi2) { if (hi2 !== gi) { R.push(h); return; } var a = la && lado < 0 ? la.a : x0, b = la && lado > 0 ? la.b : x1; if (a - h.a > 1) R.push({ i: h.i, a: h.a, b: a, ca: h.ca, cb: 0, ta: h.ta, pb: 1 }); if (h.b - b > 1) R.push({ i: h.i, a: b, b: h.b, ca: 0, cb: h.cb, tb: h.tb, pa: 1 }); });
            var pc = pl(q, cx, 300);
            R.forEach(function (h, ri) {
              var o = W[h.i], lg = h.b - h.a; if (lg < wF) return; var xs = {}; for (var x = h.a; x <= h.b - wF; x += 100) xs[Math.round(x)] = 1; xs[Math.floor(h.b - wF)] = 1; xs[Math.round((h.a + h.b - wF) / 2)] = 1;
              Object.keys(xs).forEach(function (f0) {
                var f = +f0, a = f, b = f + wF, s = s1, ga = a - h.a, gb = h.b - b, nada = []; if (ga < 0) { a = h.a; b = a + wF; ga = 0; gb = h.b - b; }
                if (ga > 0 && ga < 300) { if (b - a + ga <= maxF) a = h.a; else s += 500 + ga; } if (gb > 0 && gb < 300) { if (b - a + gb <= maxF) b = h.b; else s += 500 + gb; }
                var fc = (a + b) / 2, m = r.lCoifa / 2; // a chama fica no meio do módulo, com a coifa em cima
                if (r.coifa ? !dentroDe(o.aereo, fc - m, fc + m) : !dentroDe(o.aereo, fc - 200, fc + 200)) { if (o.jan.some(function (z) { return z.b > fc - m && z.a < fc + m; })) return; s += 300; }
                var d = h.i === g.i ? Math.abs(fc - cx) - r.lCuba / 2 - m : dist(pc, pl(o, fc, 300)) - r.lCuba / 2 - m; if (d < 300) s += 2000; else if (d < 700) s += (700 - d) * 1.5; else if (d > 2300) s += (d - 2300) * .4;
                pos.forEach(function (t) { if (t.i !== h.i) { var dt = dist(pl(W[t.i], (t.a + t.b) / 2, 300), pl(o, fc, 300)); if (t.k === "G" && dt > 4500) s += (dt - 4500) * .3; return; } var e = t.a > b - 1 ? t.a - (fc + m) : t.b < a + 1 ? fc - m - t.b : 0; if (e < 250) s += 1500; else if (e < 500) s += 200; });
                o.porta.forEach(function (z) { var e = z.a > fc ? z.a - fc - m : fc - m - z.b; if (e < 300) s += 700; });
                if (fc - m < 200 || o.len - fc - m < 200) s += 700; if (h.ca && a - h.a < 200) s += 250; if (h.cb && h.b - b < 200) s += 250;
                var Q = []; R.forEach(function (k, ki) { if (ki !== ri) { Q.push(k); return; } if (a - k.a > 1) Q.push({ i: k.i, a: k.a, b: a, ca: k.ca, ta: k.ta, pa: k.pa, fb: 1 }); if (k.b - b > 1) Q.push({ i: k.i, a: b, b: k.b, cb: k.cb, tb: k.tb, pb: k.pb, fa: 1 }); });
                var util = 0; Q.forEach(function (k) { if (!(k.fa || k.fb || k.pa || k.pb || k.ta || k.tb || k.ca || k.cb) && k.b - k.a < 900) return; if (k.b - k.a >= 300) util += k.b - k.a; else s += 200 + (k.b - k.a) * 2; }); s -= Math.min(util, 4500) * I.usa; if (util < 300) s += 900; if (ideia === "eco" && util > 2200) s += (util - 2200) * .1;
                out.push({ s: s, F: F, pia: { i: g.i, a: x0, b: x1, cx: cx }, la: la, fo: { i: h.i, a: a, b: b, cx: fc }, altos: pos, sobra: Q });
              });
            });
          });
        });
      });
    });
    out.sort(function (a, b) { return a.s - b.s; }); var vis = {}, bons = [];
    for (var z = 0; z < out.length && bons.length < 40; z++) {
      var c = out[z], k = chave(c) + Math.round(c.fo.cx / 300) + "," + Math.round(c.pia.cx / 300); if (vis[k]) continue; vis[k] = 1;
      var B = c.sobra.concat([c.pia, c.fo], c.altos, c.la ? [c.la] : []), m = 1e9; B.forEach(function (b) { if (b.b - b.a >= 300) m = Math.min(m, livreNaFrente(amb, W[b.i], (b.a + b.b) / 2, B)); });
      c.passa = m; if (m < 800) continue; c.s += m < 900 ? 1800 : m < 1000 ? 500 : 0; bons.push(c);
    }
    return bons;
  }
  function chave(c) { // duas disposições são a mesma ideia quando a ordem das coisas é a mesma
    var L = c.altos.map(function (t) { return [t.i, t.a, t.k]; }); L.push([c.pia.i, c.pia.a, "P"], [c.fo.i, c.fo.a, "F"]); L.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); return c.F.tipo + c.F.us.join("") + ":" + L.map(function (x) { return x[0] + x[2]; }).join("");
  }

  /* ---------- montar com os módulos do app ---------- */
  function item(tok, l, a, larg, md) { var it = A.Pr(tok, l).items[0]; larg = Math.round(larg); it.w = larg; return { it: it, a: Math.round(a), w: larg, md: md, l: l }; }
  function partes(a, b, max, min) { var n = Math.max(1, Math.ceil((b - a) / max - .001)), W = b - a, o = [], x = a; if (W / n < min) n = Math.max(1, Math.floor(W / min)); for (var i = 0; i < n; i++) { var k = Math.round(a + W * (i + 1) / n); o.push([x, k]); x = k; } return o; }
  function portas(l) { return l < 550 ? "1 porta" : "2 portas"; }
  function juntar(l) { // duas portas simples lado a lado viram um módulo de 2 portas, até 1 metro
    l.sort(function (a, b) { return a.a - b.a; }); for (var i = 0; i < l.length - 1; i++) { var a = l[i], b = l[i + 1]; if (a.it.k === "portas" && b.it.k === "portas" && a.it.n === 1 && b.it.n === 1 && Math.abs(a.a + a.w - b.a) < 2 && a.w + b.w <= 1000 && a.w + b.w >= 550) { l.splice(i, 2, item("2 portas", a.l, a.a, a.w + b.w)); } } return l;
  }
  function balcoes(c, ideia, r) {
    var I = IDEIAS[ideia], out = {}, gav = 0, nic = 0; function poe(i, m) { (out[i] = out[i] || []).push(m); }
    poe(c.pia.i, item("2 portas", "balcao", c.pia.a, c.pia.b - c.pia.a)); if (c.la) poe(c.la.i, item("vão lava-louças 600", "balcao", c.la.a, 600));
    var torre = c.altos.some(function (t) { return t.k === "T"; });
    if (r.piso) poe(c.fo.i, item("vão fogão " + r.wF, "balcao", c.fo.a, c.fo.b - c.fo.a)); else if (r.sobForno && !torre) poe(c.fo.i, item("nicho", "balcao", c.fo.a, c.fo.b - c.fo.a, { n: 0 })); else poe(c.fo.i, item(portas(c.fo.b - c.fo.a), "balcao", c.fo.a, c.fo.b - c.fo.a));
    var S1 = c.sobra.filter(function (g) { return g.b - g.a >= (g.fa || g.fb || g.pa || g.pb || g.ta || g.tb || g.ca || g.cb ? 300 : 900); }).sort(function (a, b) { return (b.fa || b.fb ? 1 : 0) - (a.fa || a.fb ? 1 : 0) || b.b - b.a - a.b + a.a; });
    if (ideia === "eco") { var t = 0; S1.forEach(function (g) { t += g.b - g.a; }); S1.slice().reverse().forEach(function (g) { // parede muito comprida: encurta pelas pontas
      if (t <= 2600 || g.ca || g.cb || g.ta || g.tb) return; var pa = g.fa || g.pa, pb = g.fb || g.pb; if (pa && pb) return; var tira = Math.min(t - 2600, g.b - g.a - 600); if (tira < 200) return; if (pa) g.b -= tira; else g.a += tira; t -= tira; }); }
    S1.forEach(function (g) {
      var a = g.a, b = g.b, L = b - a, k, q;
      if (ideia === "eco") { // um gaveteiro só, do lado do fogão
        if (!gav && L >= 300) { gav = 1; k = L <= 650 ? L : L < 950 ? Math.round(L / 2) : 500; if (g.fb && !g.fa) { poe(g.i, item("gaveteiro 4 gavetas", "balcao", b - k, k)); b -= k; } else { poe(g.i, item("gaveteiro 4 gavetas", "balcao", a, k)); a += k; } }
      } else if (ideia === "dif" && !nic && L >= 700 && !(g.ca || g.cb)) { // nicho aberto numa ponta, longe do fogão
        nic = 1; k = L < 900 ? 300 : 400; if (g.fa) { poe(g.i, item("nicho", "balcao", b - k, k)); b -= k; } else { poe(g.i, item("nicho", "balcao", a, k)); a += k; }
      }
      if (b - a < 1) return; q = partes(a, b, I.maxB, 300);
      q.forEach(function (m, n) {
        var lg = m[1] - m[0], perto = g.fa && n === 0 || g.fb && n === q.length - 1, tok = portas(lg);
        if (ideia !== "eco" && lg >= 350 && lg <= 1000 && (perto || ideia === "com" && n % 2 === 1 || !gav)) { gav++; tok = gav % 2 ? "gaveteiro 3 gavetas" : "gaveteiro 2 gavetas"; if (ideia === "dif") tok = "gaveteiro 3 gavetas"; }
        poe(g.i, item(tok, "balcao", m[0], lg));
      });
    }); Object.keys(out).forEach(function (i) { juntar(out[i]); }); return out;
  }
  function comp(q, t, x, z, p) { var k = A.He({ id: q.id }); (k.comps || (k.comps = [])).push({ t: t, x: Math.round(x), z: Math.round(z), p: Object.assign(window.__comps.par(t), p) }); }
  /* tudo que fica no alto é AÉREO: tampo e base inteiros e puxador embaixo. Nunca caixa de balcão */
  function noAlto(q, x, z, tit, larg, alt, prof, np) { comp(q, "mod", x, z, { l: "aereo", tok: portas(larg), tit: tit, larg: Math.round(larg), alt: Math.round(alt), prof: prof, alto: 1, np: String(np) }); }
  function painel(q, x, h, prof) { comp(q, "chapa", x, 0, { nome: "Painel da geladeira", comp: Math.round(h), larg: prof, esp: PAIN, cor: "frente", pos: "ECL", dw: 0 }); }
  function gravaTudo(amb, l, porP, cantos) { // duas voltas: o fim de uma parede muda o começo da outra
    for (var v = 0; v < 2; v++) Object.keys(porP).concat(cantos.map(String)).filter(function (x, i, t) { return t.indexOf(x) === i; }).sort().forEach(function (i) { var id = amb.W[i].id, T = A.Te(); S.gravar(id, l, porP[i] || [], cantos.indexOf(+i) >= 0 ? A.Pr("canto L", l).items[0] : null, T.res[id][l].segs); });
    var T = A.Te(); return Object.keys(porP).every(function (i) { var real = S.ler(T, amb.W[i].id, l).itens, q = porP[i].slice().sort(function (a, b) { return a.a - b.a; }); return real.length === q.length && real.every(function (m, n) { return Math.abs(m.a - q[n].a) < 7 && Math.abs(m.w - q[n].w) < 7; }); });
  }
  function montar(amb, c, ideia, r, cor) {
    limpar(); A.Te(); var p = A.aa(), W = amb.W, I = IDEIAS[ideia], base = balcoes(c, ideia, r), Hm = Math.min.apply(0, c.F.us.map(function (i) { return W[i].H; })), ok, T, P = w(p.aereoP) || 350;
    pintar(p, cor); var z0 = W[0].hs.bancada + 650, fe = 60, alt = lim(ideia === "dif" ? 750 : 700, 300, Math.max(300, Hm - z0)); if (ideia === "com") { alt = Hm - fe - z0; if (alt > 1100) { fe = Math.min(200, Hm - z0 - 1100); alt = Hm - fe - z0; } if (alt > 1100) { alt = 1100; fe = 0; } else { p.fech = "sim"; p.fechA = Math.round(fe); } } else fe = 0; c.teto = fe > 0; p.aereoA = Math.round(alt); var topo = z0 + p.aereoA;
    p.altoA = Math.round(topo - w(p.rodape));
    c.F.cantos.forEach(function (i) { A.He({ id: W[i].id }).balcao = "canto L"; });
    p.cuba = W[c.pia.i].id; p.cubaX = Math.round(c.pia.cx); p.cubaL = r.lCuba; p.cubaP = 400; if (r.cuba === "2") p.cubaN = 2;
    if (r.coifa) { p.coifa = W[c.fo.i].id; p.coifaX = Math.round(c.fo.cx); p.coifaL = r.lCoifa; p.coifaH = 650; } else if (!r.piso) { p.cook = W[c.fo.i].id; p.cookX = Math.round(c.fo.cx); }
    // geladeira e torre
    var altos = {}, tampa = {}, PF = 580; c.altos.forEach(function (t) {
      var q = W[t.i], lg = t.b - t.a, fx = tampa[t.i] = tampa[t.i] || []; function viz(x) { return c.altos.some(function (o) { return o !== t && o.i === t.i && (Math.abs(o.a - x) < 3 || Math.abs(o.b - x) < 3); }); }
      if (t.k === "T") { comp(q, "torre", t.a, 0, { larg: Math.round(lg), alt: Math.round(topo), prof: PF, rod: w(p.rodape), gav: 2, hgav: 560, forno: r.forno === "s" ? 604 : 0, micro: r.micro === "s" ? 394 : 0 }); fx.push([t.a, t.b]); return; }
      var x0 = t.a, x1 = t.b, sob = ideia !== "eco" && topo - ZG >= 300;
      if (sob) { // painel até em cima em cada lado que não encosta em parede nem na torre
        if (!viz(x0) && !(x0 < 30 && q.ini)) { painel(q, x0, topo, PF + 18); x0 += PAIN; } if (!viz(x1) && !(x1 > q.len - 30 && q.fim)) { painel(q, x1 - PAIN, topo, PF + 18); x1 -= PAIN; }
        noAlto(q, x0, ZG, "Armário sobre a geladeira", x1 - x0, topo - ZG, PF, 0); fx.push([t.a, t.b]);
      }
      (altos[t.i] = altos[t.i] || []).push(item("vão geladeira " + Math.round(x1 - x0), "alto", x0, x1 - x0));
    });
    if (fe) Object.keys(tampa).forEach(function (i) { var l = tampa[i].sort(function (a, b) { return a[0] - b[0]; }), o = []; l.forEach(function (g) { var u = o[o.length - 1]; if (u && g[0] - u[1] < 3) u[1] = g[1]; else o.push(g.slice()); }); o.forEach(function (g) { comp(W[i], "chapa", g[0], topo, { nome: "Fechamento até o teto", comp: Math.round(g[1] - g[0]), larg: Math.round(W[i].H - topo), esp: w(p.espFrente) || 18, cor: "frente", pos: "CLE", dw: PF }); }); });
    ok = gravaTudo(amb, "balcao", base, c.F.cantos); ok = gravaTudo(amb, "alto", altos, []) && ok;
    // aéreos: em cima dos balcões, sem tapar janela nem encostar na coifa
    var faixa = {}; Object.keys(base).forEach(function (i) { var l = base[i].filter(function (m) { return !(m.md && m.md.h); }); if (!l.length) return; faixa[i] = [Math.min.apply(0, l.map(function (m) { return m.a; })), Math.max.apply(0, l.map(function (m) { return m.a + m.w; }))]; });
    var cA = []; c.F.cantos.forEach(function (i) {
      var j = W[i].prox, f = faixa[i] = faixa[i] || [W[i].len, W[i].len], g = faixa[j] = faixa[j] || [0, 0]; f[1] = W[i].len; g[0] = 0; if (f[0] === f[1]) f[0] = W[i].len - 1000; if (g[1] === 0) g[1] = 1000;
      T = A.Te(); var si = T.res[W[i].id].aereo.segs, sj = T.res[W[j].id].aereo.segs, u = si[si.length - 1], v = sj[0];
      if (u && v && u.b > W[i].len - 2 && u.b - Math.max(u.a, f[0]) >= 660 && v.a < 2 && Math.min(v.b, g[1]) >= 720) { A.He({ id: W[i].id }).aereo = "canto L"; if (A.Te().res[W[i].id].aereo.canto) { cA.push(i); return; } A.He({ id: W[i].id }).aereo = ""; }
      g[0] = P + 420; // sem canto L em cima: a segunda parede começa depois da porta da primeira
    });
    T = A.Te(); var aer = {}, micro = r.micro === "s" && !c.altos.some(function (t) { return t.k === "T"; }), nic = 0, vaos = [];
    Object.keys(faixa).forEach(function (i) {
      var q = W[i], alto = c.altos.filter(function (t) { return t.i === +i; }), L = semGuar(q, T.res[q.id].aereo.segs.map(function (g) { return [Math.max(g.a, faixa[i][0]), Math.min(g.b, faixa[i][1])]; }), true);
      alto.forEach(function (t) { var n = []; L.forEach(function (g) { if (t.b <= g[0] || t.a >= g[1]) { n.push(g); return; } if (t.a > g[0]) n.push([g[0], t.a]); if (t.b < g[1]) n.push([t.b, g[1]]); }); L = n; });
      L.forEach(function (g) { if (g[1] - g[0] >= 280) vaos.push({ i: +i, a: g[0], b: g[1], fo: c.fo.i === +i && Math.min(Math.abs(g[0] - c.fo.cx), Math.abs(g[1] - c.fo.cx)) < 600 }); });
    });
    if (ideia === "eco") { var usados = 0; vaos.sort(function (a, b) { return (b.i === c.pia.i) - (a.i === c.pia.i) || b.b - b.a - a.b + a.a; }); vaos = vaos.filter(function (v) { if (usados >= 2700) return false; usados += v.b - v.a; return true; }); }
    var ordem = vaos.slice().sort(function (a, b) { return (a.fo ? 1 : 0) - (b.fo ? 1 : 0) || b.b - b.a - a.b + a.a; });
    ordem.forEach(function (v) {
      var a = v.a, b = v.b, L = aer[v.i] = aer[v.i] || [], np = Math.max(1, Math.round(p.aereoA / 370) - 1);
      if (micro && b - a >= 600) { micro = false; var dir = c.altos.some(function (t) { return t.i === v.i && t.a >= b - 5; }), l = b - a < 880 ? b - a : 600; L.push(item("nicho", "aereo", dir ? b - l : a, l, { n: np })); if (dir) b -= l; else a += l; }
      if (ideia === "dif" && nic < 2 && b - a >= 280) { var k = b - a < 600 ? b - a : 300; if (k <= 600) { nic++; var fim = Math.abs(b - c.fo.cx) > Math.abs(a - c.fo.cx) && c.fo.i === v.i; L.push(item("nicho", "aereo", fim ? a : b - k, k, { n: np })); if (fim) a += k; else b -= k; } }
      if (b - a < 1) return; (b - a > 1000 && b - a < 1200 ? [[a, a + Math.round((b - a) * .62)], [a + Math.round((b - a) * .62), b]] : partes(a, b, I.maxA, 280)).forEach(function (m) { var lg = m[1] - m[0]; L.push(item(lg < 500 ? "1 porta" : "2 portas", "aereo", m[0], lg)); });
    });
    Object.keys(aer).forEach(function (i) { juntar(aer[i]); }); ok = gravaTudo(amb, "aereo", aer, cA) && ok; c.semMicro = micro; return ok;
  }
  function pintar(p, cor) { p.caixa = cor.caixa; p.portas = cor.portas; if (cor.portasA) p.portasA = cor.portasA; else delete p.portasA; p.tampoCor = cor.tampo; }
  function peso(L) { return L.reduce(function (t, c) { return t + (c.passa ? 4000 : c.o.amb ? 3000 : c.pux ? 250 : c.ang != null ? c.ang >= 75 ? 200 : 700 : c.livre >= 350 ? 200 : 900); }, 0); }

  function preparar(r) {
    var R = Object.assign({}, RESP0, r); R.piso = /piso/.test(R.fogao); var g = /5/.test(R.fogao); R.wF = R.piso ? g ? 800 : 600 : g ? 800 : 700; R.lCoifa = g ? 750 : 600; R.lCuba = R.cuba === "2" ? 800 : 500; R.wPia = R.cuba === "2" ? 1000 : 800; R.lava = R.lava === "s" || R.lava === true; R.coifa = R.coifa === "s" || R.coifa === true;
    R.wTorre = 640; R.sobForno = R.forno === "s" && !R.piso && !g; if (R.sobForno) R.wF = 640; var t = R.forno === "s" || R.micro === "s"; R.temTorre = { eco: R.forno === "s" && !R.sobForno, com: t, dif: t }; return R;
  }
  /* procura as 3. passo() é chamado entre uma e outra, para a tela não travar */
  function gerar(resp, cores, passo, fim) {
    var antes = S.estado(), r0 = preparar(resp), ops = [], usadas = {}, fila = ["eco", "com", "dif"], erro = null;
    function volta() { S.repor(antes); }
    function uma(ideia) {
      var tent = [r0], r, amb, fs, cs = [], n; if (r0.cuba !== "2") tent.push(Object.assign({}, r0, { wPia: 600, min: 1 })); var semT = Object.assign({}, r0, { temTorre: {}, semTorre: 1 }); if (r0.temTorre[ideia]) tent.push(semT, Object.assign({}, semT, r0.cuba === "2" ? {} : { wPia: 600 })); if (r0.cuba === "2") tent.push(Object.assign({}, semT, { cuba: "1", lCuba: 500, wPia: 700, cubaMenor: 1 }));
      if (r0.lava) tent = tent.concat(tent.map(function (x) { return Object.assign({}, x, { lava: false, semLava: 1 }); }));
      var melhor = null;
      for (n = 0; n < tent.length && !melhor; n++) {
        r = tent[n]; amb = lerAmb(r); fs = formas(amb); cs = []; fs.forEach(function (F) { cs = cs.concat(procurar(amb, F, ideia, r).slice(0, 14)); });
        cs.forEach(function (c) { c.k = chave(c); if (usadas[c.k]) c.s += 1800; if (ideia === "dif" && usadas["f" + c.F.tipo + c.F.us.join("")]) c.s += 450; }); cs.sort(function (a, b) { return a.s - b.s; });
        for (var k = 0, t = 0; k < cs.length && t < 14; k++) { var c = cs[k]; if (melhor && c.s >= melhor.nota) break; t++; if (!montar(amb, c, ideia, r, cores[ideia])) continue; S.montar(); var col = S.colisoes(), nota = c.s + peso(col); if (!melhor || nota < melhor.nota) melhor = { c: c, nota: nota, col: col, amb: amb, r: r }; if (!col.length) break; }
      }
      if (!melhor || melhor.nota > 4500) return null; montar(melhor.amb, melhor.c, ideia, melhor.r, cores[ideia]); S.montar(); melhor.igual = !!usadas[melhor.c.k]; usadas[melhor.c.k] = 1; usadas["f" + melhor.c.F.tipo + melhor.c.F.us.join("")] = 1; return melhor;
    }
    function anda() {
      if (!fila.length) { volta(); fim(ops, null); return; } var id = fila.shift();
      try { var m = uma(id); if (m) ops.push(fecha(id, m, cores[id])); } catch (e) { erro = e; if (window.console) console.error(e); volta(); if (!fila.length) { fim(ops, ops.length ? null : erro); return; } }
      volta(); passo(ops.length, 3 - fila.length); setTimeout(anda, 30);
    }
    setTimeout(anda, 30);
  }
  var FORMA = { linha: "Tudo em uma parede", L: "Em L, com armário de canto", abre: "Em duas paredes", par: "Uma parede de frente para a outra", U: "Em U" };
  function fecha(id, m, cor) {
    var c = m.c, W = m.amb.W, q = W[c.pia.i], t = [], av = [], T = A.Te(), n = 0, r = m.r; T.segs.forEach(function (s) { ["balcao", "aereo"].forEach(function (l) { n += T.res[s.w.id][l].mods.filter(function (x) { return x.k !== "vao" && x.k !== "cantoB"; }).length; }); n += (A.He({ id: s.w.id }).comps || []).filter(function (x) { return x.t === "mod" || x.t === "torre"; }).length; });
    t.push(FORMA[c.F.tipo] + " (" + (c.F.us.length > 1 ? "paredes " : "parede ") + c.F.us.map(function (i) { return W[i].id; }).join(", ").replace(/, ([^,]*)$/, " e $1") + ")"); if (q.jan.some(function (j) { return c.pia.cx > j.a && c.pia.cx < j.b; })) t.push("Cuba embaixo da janela"); else if (q.agua.length) t.push("Cuba perto da água");
    if (c.altos.some(function (x) { return x.k === "T"; })) t.push("Torre com " + [r.forno === "s" ? "forno" : "", r.micro === "s" ? "micro-ondas" : ""].filter(Boolean).join(" e ")); else if (r.sobForno) t.push("Forno embaixo do cooktop"); if (id === "com" && c.teto) t.push("Aéreos até o teto, com fechamento"); if (id === "dif") t.push("Nichos abertos"); t.push(n + " módulos");
    if (m.igual) av.push("Não coube outra disposição: mudam os módulos e as cores."); if (r.semTorre && (r.forno === "s" && !r.sobForno || r.micro === "s" && c.semMicro)) av.push("Não coube lugar para " + [r.forno === "s" && !r.sobForno ? "o forno" : "", r.micro === "s" && c.semMicro ? "o micro-ondas" : ""].filter(Boolean).join(" e ") + "."); else if (c.semMicro) av.push("O micro-ondas fica na bancada."); if (r.semLava) av.push("Não coube a lava-louças."); if (r.cubaMenor) av.push("A cuba dupla não coube: ficou a simples.");
    if (m.amb.agua.length && m.amb.agua.indexOf(c.pia.i) < 0) av.push("A cuba ficou em outra parede: precisa puxar a água."); var ds = c.fo.i === c.pia.i ? Math.abs(c.fo.cx - c.pia.cx) - r.lCuba / 2 - r.lCoifa / 2 : 999; if (ds < 300) av.push("O fogão ficou perto da cuba (" + Math.max(0, Math.round(ds / 10)) + " cm).");
    if (c.passa < 1000) av.push("Passagem de " + Math.round(c.passa / 10) + " cm na frente dos móveis."); m.col.slice(0, 2).forEach(function (x) { av.push(S.titCol(x) + ": " + S.txtCol(x)); });
    return { id: id, n: IDEIAS[id].n, d: IDEIAS[id].d, t: t, av: av, cor: cor, e: S.estado(), wid: q.id, k: c.k, forma: c.F.tipo, us: c.F.us.map(function (i) { return W[i].id; }) };
  }
  function preco() { var z = A.Zr(A.Ze()); return { v: z.venda, p: z.pedra ? z.pedra.v : 0, cuba: !!(z.pedra && z.pedra.cuba) }; }
  function vistas(op) { // cada vista mostra as paredes que dá para ver juntas; a de cima mostra tudo
    var u = op.us, o = []; if (op.forma === "par") u.forEach(function (i) { o.push([i]); }); else if (op.forma === "U") o.push([u[0], u[1]], [u[1], u[2]]); else o.push(u);
    return o.map(function (l) { return { n: l.length > 1 ? "Paredes " + l.join(" e ") : "Parede " + l[0], w: l }; }).concat([{ n: "De cima", w: null }]);
  }
  function retrato(op, W, H) { // imagens e preço de uma opção, sem mexer no projeto aberto
    var a = S.estado(), wid = A.Ra.wid, o = { im: [] }, p; try {
      S.repor(op.e); A.Ra.wid = op.wid || wid; o.pr = preco(); p = A.aa(); var tudo = p.paredes, c = [p.cuba, p.coifa, p.cook];
      vistas(op).forEach(function (v) { if (v.w) { p.paredes = {}; v.w.forEach(function (i) { p.paredes[i] = tudo[i]; }); ["cuba", "coifa", "cook"].forEach(function (k, n) { p[k] = v.w.indexOf(c[n]) >= 0 ? c[n] : ""; }); } o.im.push({ n: v.n, u: window.__desk3d.capa(W || 760, H || 475, v.w ? { w: v.w } : "cima") }); p.paredes = tudo; p.cuba = c[0]; p.coifa = c[1]; p.cook = c[2]; });
    } finally { S.repor(a); A.Ra.wid = wid; S.montar(); window.__desk3d.draw(); } return o;
  }
  function temMovel() { var P = A.aa().paredes || {}; return Object.keys(P).some(function (k) { var q = P[k]; return ["balcao", "aereo", "alto", "painel"].some(function (l) { return q[l]; }) || (q.comps || []).length; }); }

  /* ---------- tela ---------- */
  document.head.appendChild((function () { var s = document.createElement("style"); s.textContent = ".d3-t.sug{color:var(--tape)}.sg{position:fixed;inset:0;z-index:70;background:var(--paper,var(--panel));color:inherit;display:flex;flex-direction:column}.sg-h{display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top,0px)) 16px 10px;border-bottom:1px solid var(--line);background:var(--panel)}.sg-h h2{margin:0;font-size:19px;flex:1}.sg-b{flex:1;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:16px;background:var(--panel-2)}.sg-q{width:100%;max-width:720px;margin:0 auto;display:grid;gap:14px}.sg-q>div{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:12px}.sg-q b{display:block;font-size:14.500px;margin-bottom:8px}.sg-op{display:flex;flex-wrap:wrap;gap:8px}.sg-op button{min-height:44px;padding:8px 14px;border:1px solid var(--line);border-radius:10px;background:none;font-size:14px;font-weight:600}.sg-op button[aria-pressed=true]{background:var(--tape);border-color:var(--tape);color:var(--tape-ink)}.sg-f{padding:10px 16px calc(10px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--line);background:var(--panel);display:flex;gap:10px;justify-content:center}.sg-f .btn{min-height:46px;min-width:150px}.sg-c{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;width:100%;max-width:1320px;margin:0 auto;align-items:start}.sg-k{background:var(--panel);border:1px solid var(--line);border-radius:14px;overflow:hidden;display:flex;flex-direction:column}.sg-k figure{margin:0;position:relative;aspect-ratio:16/10;background:#edf0f2}.sg-k img{width:100%;height:100%;object-fit:cover;display:block}.sg-k figure button{position:absolute;right:8px;bottom:8px;min-height:36px;padding:4px 12px;border:0;border-radius:18px;background:#0f1720d0;color:#fff;font-size:12.500px;font-weight:600}.sg-t{padding:14px;display:flex;flex-direction:column;gap:8px}.sg-t h3{margin:0;font-size:18px}.sg-t p,.sg-t ul{margin:0;font-size:13.500px;line-height:1.4}.sg-t ul{padding-left:18px}.sg-v{font-size:21px;font-weight:700}.sg-v small{display:block;font-size:12.500px;font-weight:500;opacity:.75}.sg-av{border-left:3px solid #c2500a;padding-left:10px}.sg-t .btn{min-height:46px;width:100%}.sg-cr{display:flex;align-items:center;gap:8px;min-height:44px;border:1px solid var(--line);border-radius:10px;background:none;padding:6px 10px;font-size:13.500px;font-weight:600;text-align:left}.sg-cr i{width:22px;height:22px;border-radius:50%;border:1px solid #0003;margin-left:-10px}.sg-cr i:first-child{margin-left:0}.sg-cr span{flex:1}.sg-m{margin:auto;text-align:center;max-width:420px;font-size:15px;line-height:1.5}@media(max-width:760px){.sg-b{padding:12px}.sg-f .btn{flex:1;min-width:0}}"; return s; })());
  var tela = null;
  function f(t, c, x) { return A.f(t, c || "", x); }
  function fechar() { if (tela) { tela.remove(); tela = null; document.removeEventListener("keydown", esc, true); } }
  function esc(e) { if (e.key === "Escape") { e.stopPropagation(); fechar(); } }
  function abrirTela(tit) {
    if (!tela) { tela = f("div", "sg"); tela.setAttribute("role", "dialog"); tela.setAttribute("aria-modal", "true"); document.body.appendChild(tela); document.addEventListener("keydown", esc, true); }
    tela.textContent = ""; tela.setAttribute("aria-label", tit); var h = f("div", "sg-h"), b = f("div", "sg-b"), r = f("div", "sg-f"), x; h.appendChild(f("h2", "", tit)); x = A.ma("✕", "", fechar); x.setAttribute("aria-label", "Fechar"); h.appendChild(x); tela.appendChild(h); tela.appendChild(b); tela.appendChild(r); return { b: b, r: r };
  }
  function perguntas() {
    var p = A.aa(), r = Object.assign({}, RESP0, p.sug && p.sug.resp), t = abrirTela("Sugerir cozinha"), g = f("div", "sg-q"), room = A.Za();
    function q(k, tit, ops) { var d = f("div"), o = f("div", "sg-op"); d.appendChild(f("b", "", tit)); o.setAttribute("role", "group"); o.setAttribute("aria-label", tit); ops.forEach(function (x) { var b = f("button", "", x[1]); b.type = "button"; b.setAttribute("aria-pressed", String(r[k]) === x[0]); b.addEventListener("click", function () { r[k] = x[0]; [].forEach.call(o.children, function (y) { y.setAttribute("aria-pressed", y === b); }); }); o.appendChild(b); }); d.appendChild(o); g.appendChild(d); }
    if (!room.paredes.some(function (x) { return (x.pontos || []).some(function (y) { return /fria|quente|esgoto/i.test(y.nome || ""); }); })) q("agua", "Em qual parede fica a água da cuba?", room.paredes.map(function (x) { return [x.id, "Parede " + x.id]; }).concat([["", "Tanto faz"]]));
    q("fogao", "Fogão", [["cook4", "Cooktop 4 bocas"], ["cook5", "Cooktop 5 bocas"], ["piso4", "Fogão de piso 4 bocas"], ["piso5", "Fogão de piso 5 bocas"]]); q("cuba", "Cuba", [["1", "Simples"], ["2", "Dupla"]]); q("gela", "Geladeira (largura do vão)", [["700", "70 cm"], ["800", "80 cm"], ["1000", "100 cm"], ["0", "Sem geladeira"]]);
    q("coifa", "Coifa", [["s", "Com coifa"], ["n", "Sem coifa"]]); q("forno", "Forno embutido", [["s", "Sim"], ["n", "Não"]]); q("micro", "Micro-ondas embutido", [["s", "Sim"], ["n", "Não"]]); q("lava", "Lava-louças", [["s", "Sim"], ["n", "Não"]]);
    t.b.appendChild(g); if (p.sug && p.sug.ops) t.r.appendChild(A.ma("Voltar às opções", "", opcoes));
    t.r.appendChild(A.ma("Montar 3 opções", "primary", function () { montando(r); }));
  }
  function montando(r) {
    var t = abrirTela("Sugerir cozinha"), m = f("p", "sg-m", "Montando a opção 1 de 3…"); m.setAttribute("role", "status"); t.b.appendChild(m); t.r.hidden = true;
    gerar(r, { eco: CORES[0], com: CORES[1], dif: CORES[2] }, function (n, k) { m.textContent = k < 3 ? "Montando a opção " + (k + 1) + " de 3…" : "Preparando as imagens…"; }, function (ops, e) {
      if (!tela) return; if (!ops.length) { t = abrirTela("Sugerir cozinha"); t.b.appendChild(f("p", "sg-m", e ? "Algo deu errado ao montar as opções. O seu projeto continua como estava." : "Não achei uma disposição que caiba com esses eletros. Confira as medidas das paredes e a posição das portas, ou responda com uma geladeira ou um fogão menor.")); t.r.appendChild(A.ma("Mudar as respostas", "primary", perguntas)); return; }
      var p = A.aa(), a = p.sug && p.sug.antes; p.sug = { resp: r, ops: ops, antes: temMovel() ? S.estado() : a || null }; A.Ea(); opcoes();
    });
  }
  function hexDe(k, l) { var c = (l || A.or).filter(function (x) { return x.k === k; })[0]; return c && c.hex || "#ccc"; }
  function opcoes() {
    var p = A.aa(), G = p.sug, t = abrirTela(G.ops.length > 1 ? G.ops.length + " opções para esta cozinha" : "Sugestão para esta cozinha"), g = f("div", "sg-c");
    if (G.ops.length < 3) t.b.appendChild(f("p", "sg-m", G.ops.length > 1 ? "Neste ambiente só couberam duas opções boas." : "Neste ambiente só coube uma opção boa."));
    G.ops.forEach(function (o) {
      var k = f("div", "sg-k"), fg = f("figure"), im = document.createElement("img"), d = f("div", "sg-t"), ft = { im: [] }, vi = 0, bt = f("button", ""), val = f("div", "sg-v"), cr = f("button", "sg-cr"); bt.type = cr.type = "button"; im.alt = "Opção " + o.n;
      function mostra() { im.src = ft.im[vi].u; bt.textContent = ft.im[vi].n + " · " + (vi + 1) + "/" + ft.im.length; bt.setAttribute("aria-label", "Vista: " + ft.im[vi].n + ". Trocar de vista"); }
      function foto() { ft = retrato(o); mostra(); val.textContent = ft.pr.v > 0 ? A.pe(ft.pr.v) : "Sem preço"; if (ft.pr.p) val.appendChild(f("small", "", "Móveis. Granito" + (ft.pr.cuba ? " e cuba" : "") + " à parte: " + A.pe(ft.pr.p))); }
      function corTx() { cr.textContent = ""; [["portas"], ["portasA"], ["tampo", A.Mr]].forEach(function (x) { if (!o.cor[x[0]]) return; var i = f("i"); i.style.background = hexDe(o.cor[x[0]], x[1]); cr.appendChild(i); }); cr.appendChild(f("span", "", o.cor.n)); cr.appendChild(f("small", "", "Trocar cores")); }
      function troca() { if (!ft.im.length) return; vi = (vi + 1) % ft.im.length; mostra(); } bt.addEventListener("click", troca); im.addEventListener("click", troca);
      cr.addEventListener("click", function () { var i = CORES.map(function (c) { return c.n; }).indexOf(o.cor.n); o.cor = CORES[(i + 1) % CORES.length]; var a = S.estado(); S.repor(o.e); pintar(A.aa(), o.cor); o.e = S.estado(); S.repor(a); corTx(); foto(); A.Ea(); });
      fg.appendChild(im); fg.appendChild(bt); k.appendChild(fg); d.appendChild(f("h3", "", o.n)); d.appendChild(f("p", "", o.d)); d.appendChild(val); var u = f("ul"); o.t.forEach(function (x) { u.appendChild(f("li", "", x)); }); d.appendChild(u); o.av.forEach(function (x) { d.appendChild(f("p", "sg-av", x)); });
      corTx(); d.appendChild(cr); d.appendChild(A.ma("Usar esta", "primary", function () { usar(o.e, o.n, o.wid); })); k.appendChild(d); g.appendChild(k); setTimeout(foto, 20);
    });
    t.b.appendChild(g); t.r.appendChild(A.ma("Mudar as respostas", "", perguntas)); if (G.antes) t.r.appendChild(A.ma("Voltar ao que eu tinha", "", function () { usar(G.antes, "O projeto que você tinha"); }));
  }
  function usar(e, n, wid) {
    var p = A.aa(), G = p.sug, at = S.estado(); if (temMovel() && !G.ops.some(function (o) { return o.e.p === at.p && o.e.c === at.c; })) G.antes = at; // o que você já mexeu fica guardado
    fechar(); S.repor(cl(e)); if (wid) A.Ra.wid = wid; S.salvar(); A.Ga(n + (/tinha/.test(n) ? " voltou." : ": pronta para editar. As outras ficam guardadas em Sugerir."));
  }
  window.__sugerir = function () {
    if (!liga()) return; var amb = A.aa().amb || "cozinha"; if (!A.Za().paredes.length) { A.Ga("Crie o ambiente primeiro."); return; } if (amb !== "cozinha") { A.Ga("Por enquanto o Sugerir monta só cozinha."); return; }
    if (A.aa().sug && A.aa().sug.ops) opcoes(); else perguntas();
  };
  window.__sugerir._t = { gerar: function (r, fim) { liga(); gerar(r, { eco: CORES[0], com: CORES[1], dif: CORES[2] }, function () {}, fim); }, retrato: retrato, preco: preco, CORES: CORES };
})();
