/* MASMeasure - Sugerir: monta 3 cozinhas diferentes para o ambiente, por regras de projeto.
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
    eco: { n: "Econômica", d: "Menos módulos e mais portas do que gavetas.", maxB: 1000, maxA: 1000, usa: 0, forma: { linha: -900, L: 500, reto: 350, par: 300, U: 1500 } },
    com: { n: "Completa", d: "Aproveita as paredes, com gavetões e aéreos até o teto.", maxB: 900, maxA: 1000, usa: .4, forma: { linha: 300, L: -300, reto: -100, par: 0, U: -200 } },
    dif: { n: "Diferente", d: "Outra disposição, com nichos abertos e duas cores.", maxB: 1000, maxA: 1000, usa: .15, forma: { linha: 0, L: -100, reto: -150, par: -200, U: 100 } }
  };
  var CORES = [
    { n: "Tudo branco", caixa: "branco", portas: "branco", portasA: "", tampo: "cinza" },
    { n: "Carvalho claro", caixa: "branco", portas: "hanover", portasA: "", tampo: "branco" },
    { n: "Cinza e freijó", caixa: "branco", portas: "cinza", portasA: "freijo", tampo: "preto" },
    { n: "Freijó e branco", caixa: "branco", portas: "freijo", portasA: "branco", tampo: "branco" },
    { n: "Preto e nogueira", caixa: "branco", portas: "preto", portasA: "nogueira", tampo: "cinza" },
    { n: "Branco e carvalho", caixa: "branco", portas: "branco", portasA: "berlin", tampo: "preto" }
  ];
  var RESP0 = { fogao: "cook4", cuba: "1", gela: "800", forno: "n", micro: "n", lava: "n", nicho: "n", coifa: "s", agua: "", foco: "aconchego", pedido: "" };

  /* ---------- o ambiente ---------- */
  function limpar() {
    var p = A.aa(); p.paredes = {}; p.cuba = ""; p.cubaX = ""; p.coifa = ""; p.coifaX = ""; p.cook = ""; p.cookX = ""; p.altoA = ""; delete p.portasA; delete p.cubaN;
    p.modo = "dist"; p.dist = 650; p.fech = "nao"; p.elev = 0; p.aereoA = 700; if (p.tampoCor === "sem") p.tampoCor = "preto";
  }
  function lerAmb(r, lim0) {
    (lim0 || limpar)(); var T = A.Te(), W = [], room = A.Za(), n = T.segs.length, bancada = 880;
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
  function larF() { var f = A.aa().fpar || {}; return f.modo === "nao" ? 0 : +f.L || 36; } // fechamento na parede: o móvel começa depois dele
  function emenda() { return (w(A.aa().balcaoP) || 550) + (w(A.aa().espFrente) || 18) + 50; } // canto reto: fundo do outro balcão, a frente dele e uma régua de 5 cm para as portas abrirem
  function formas(amb) { // quais paredes usar juntas
    var W = amb.W, F = [], n = W.length, EM = emenda(), LF = larF(), reto = trechos(amb, []); if (!reto) return F;
    function tem(i) { return reto.t[i].length > 0; }
    function add(tipo, us, cantos, retos) { // retos: cantos sem módulo L, com os dois balcões emendados na quina
      retos = retos || []; if (retos.some(function (i) { var a = reto.t[i], b = reto.t[W[i].prox]; return !a.length || !b.length || a[a.length - 1][1] < W[i].len - 30 || b[0][0] > 30; })) return;
      var tr = cantos.length ? trechos(amb, cantos) : reto; if (!tr) return; var L = [];
      us.forEach(function (i) {
        tr.t[i].forEach(function (g) {
          var a = g[0], b = g[1], ca = cantos.some(function (c) { return W[c].prox === i; }) && a > 100 && a < 1500 && !W[i].porta.some(function (o) { return o.b <= a + 1 && o.b > a - 80; }), cb = cantos.indexOf(i) >= 0 && b < W[i].len - 100 && b > W[i].len - 1500 && !W[i].porta.some(function (o) { return Math.abs(o.a - b) < 80; });
          if (retos.indexOf(i) >= 0 && b > W[i].len - 31) { b = Math.floor(W[i].len - EM); cb = true; } if (a < 31 && retos.some(function (c) { return W[c].prox === i; })) { a = EM; ca = true; }
          if (a < 31 && W[i].ini && !ca) a = LF; if (b > W[i].len - 31 && W[i].fim && !cb) b = Math.floor(W[i].len - LF);
          if (b - a >= 300) L.push({ i: i, a: a, b: b, ca: ca, cb: cb });
        });
      });
      if (retos.some(function (i) { return !L.some(function (g) { return g.i === i && g.cb; }) || !L.some(function (g) { return g.i === W[i].prox && g.ca; }); })) return;
      if (us.every(function (i) { return L.some(function (g) { return g.i === i; }) || cantos.length; }) && L.length) F.push({ tipo: tipo, us: us, cantos: cantos, retos: retos, L: L });
    }
    for (var i = 0; i < n; i++) if (tem(i)) add("linha", [i], []);
    for (i = 0; i < n; i++) { var j = W[i].prox; if (j < 0 || !tem(i) || !tem(j)) continue; add("L", [i, j], [i]); add("reto", [i, j], [], [i]); var k = W[j].prox; if (k >= 0 && k !== i && tem(k)) { add("U", [i, j, k], [i, j]); add("U", [i, j, k], [i], [j]); add("U", [i, j, k], [j], [i]); add("U", [i, j, k], [], [i, j]); } }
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
            if (lado ? g.cb : g.ca) return; var q = W[g.i], tw = t.w; if (t.k === "G" && ideia !== "eco") tw += 2 * PAIN; // as duas laterais da torre de geladeira
            if (g.b - g.a < tw) return; var a = lado ? g.b - tw : g.a, b = a + tw; if (!dentroDe(q.alto, a, b)) return;
            var N = L.slice(), h = Object.assign({}, g); if (lado) { h.b = a; h.tb = 1; } else { h.a = b; h.ta = 1; } N[gi] = h;
            poeAltos(N, falta.filter(function (_, z) { return z !== n; }), postos.concat([{ k: t.k, i: g.i, a: a, b: b, ponta: a < 60 + larF() || b > q.len - 60 - larF() || q.porta.some(function (o) { return Math.abs(o.b + GUAR - a) < 5 || Math.abs(o.a - GUAR - b) < 5; }), junto: lado ? g.tb : g.ta }]), fim);
          });
        });
      });
    }
    poeAltos(F.L, altos, [], function (L, pos) {
      var s0 = (I.forma[F.tipo] || 0) + (F.tipo === "U" ? 200 * F.retos.length : 0);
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
                var util = 0; Q.forEach(function (k) { if (!(k.fa || k.fb || k.pa || k.pb || k.ta || k.tb || k.ca || k.cb) && k.b - k.a < 900) return; if (k.b - k.a >= 300) util += k.b - k.a; else s += (k.ca || k.cb ? 4000 : 200) + (k.b - k.a) * 2; }); // junto do canto nunca sobra buraco
                s -= Math.min(util, 4500) * I.usa; if (util < 300) s += 900; if (ideia === "eco" && util > 2200) s += (util - 2200) * .1;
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
    var L = c.altos.map(function (t) { return [t.i, t.a, t.k]; }); L.push([c.pia.i, c.pia.a, "P"], [c.fo.i, c.fo.a, "F"]); L.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); return c.F.tipo + c.F.us.join("") + (c.F.tipo === "U" && c.F.retos.length ? "r" + c.F.retos.join("") : "") + ":" + L.map(function (x) { return x[0] + x[2]; }).join("");
  }

  /* ---------- montar com os módulos do app ---------- */
  function item(tok, l, a, larg, md) { var it = A.Pr(tok, l).items[0]; larg = Math.round(larg); it.w = larg; if (it.k === "nicho") md = Object.assign({}, md, { cor: "frente" }); return { it: it, a: Math.round(a), w: larg, md: md, l: l }; }
  function partes(a, b, max, min) { var n = Math.max(1, Math.ceil((b - a) / max - .001)), W = b - a, o = [], x = a; if (W / n < min) n = Math.max(1, Math.floor(W / min)); for (var i = 0; i < n; i++) { var k = Math.round(a + W * (i + 1) / n); o.push([x, k]); x = k; } return o; }
  function portas(l) { return l < 550 ? "1 porta" : "2 portas"; }
  function juntar(l) { // duas portas simples lado a lado viram um módulo de 2 portas, até 1 metro
    l.sort(function (a, b) { return a.a - b.a; }); for (var i = 0; i < l.length - 1; i++) { var a = l[i], b = l[i + 1]; if (a.it.k === "portas" && b.it.k === "portas" && !a.it.cr && !b.it.cr && a.it.n === 1 && b.it.n === 1 && Math.abs(a.a + a.w - b.a) < 2 && a.w + b.w <= 1000 && a.w + b.w >= 550) { l.splice(i, 2, item("2 portas", a.l, a.a, a.w + b.w)); } } return l;
  }
  function balcoes(amb, c, ideia, r) {
    var I = IDEIAS[ideia], out = {}, gav = 0, nic = 0; function poe(i, m) { (out[i] = out[i] || []).push(m); }
    poe(c.pia.i, item("2 portas", "balcao", c.pia.a, c.pia.b - c.pia.a)); if (c.la) poe(c.la.i, item("vão lava-louças 600", "balcao", c.la.a, 600));
    var torre = c.altos.some(function (t) { return t.k === "T"; });
    if (r.piso) poe(c.fo.i, item("vão fogão " + r.wF, "balcao", c.fo.a, c.fo.b - c.fo.a)); else if (r.sobForno && !torre) poe(c.fo.i, c.fo.b - c.fo.a >= 600 ? item("forno embutido", "balcao", c.fo.a, c.fo.b - c.fo.a) : item("nicho", "balcao", c.fo.a, c.fo.b - c.fo.a, { n: 0 })); else poe(c.fo.i, item(portas(c.fo.b - c.fo.a), "balcao", c.fo.a, c.fo.b - c.fo.a));
    var S1 = c.sobra.filter(function (g) { return g.b - g.a >= (g.fa || g.fb || g.pa || g.pb || g.ta || g.tb || g.ca || g.cb ? 300 : 900); }).sort(function (a, b) { return (b.fa || b.fb ? 1 : 0) - (a.fa || a.fb ? 1 : 0) || b.b - b.a - a.b + a.a; });
    if (ideia === "eco") { var t = 0; S1.forEach(function (g) { t += g.b - g.a; }); S1.slice().reverse().forEach(function (g) { // parede muito comprida: encurta pelas pontas
      if (t <= 2600 || g.ca || g.cb || g.ta || g.tb) return; var pa = g.fa || g.pa, pb = g.fb || g.pb; if (pa && pb) return; var tira = Math.min(t - 2600, g.b - g.a - 600); if (tira < 200) return; if (pa) g.b -= tira; else g.a += tira; t -= tira; }); }
    S1.forEach(function (g) {
      var a = g.a, b = g.b, L = b - a, k, q;
      if (ideia === "eco") { // um gaveteiro só, do lado do fogão
        if (!gav && L >= 300) { gav = 1; k = L <= 650 ? L : L < 950 ? Math.round(L / 2) : 500; if (g.fb && !g.fa) { poe(g.i, item("gaveteiro 4 gavetas", "balcao", b - k, k)); b -= k; } else { poe(g.i, item("gaveteiro 4 gavetas", "balcao", a, k)); a += k; } }
      } else if (r.nicho === "s" && ideia === "dif" && !nic && L >= 700 && !(g.ca || g.cb)) { // nicho aberto numa ponta, longe do fogão
        nic = 1; k = L < 900 ? 300 : 400; if (g.fa) { poe(g.i, item("nicho", "balcao", b - k, k)); b -= k; } else { poe(g.i, item("nicho", "balcao", a, k)); a += k; }
      }
      if (b - a < 1) return; q = partes(a, b, I.maxB, 300);
      q.forEach(function (m, n) {
        var lg = m[1] - m[0], perto = g.fa && n === 0 || g.fb && n === q.length - 1, tok = portas(lg);
        if (ideia !== "eco" && lg >= 350 && lg <= 1000 && (perto || ideia === "com" && n % 2 === 1 || !gav)) { gav++; tok = gav % 2 ? "gaveteiro 3 gavetas" : "gaveteiro 2 gavetas"; if (ideia === "dif") tok = "gaveteiro 3 gavetas"; }
        poe(g.i, item(tok, "balcao", m[0], lg));
      });
    }); Object.keys(out).forEach(function (i) { juntar(out[i]); });
    c.crB = {}; c.F.retos.forEach(function (i) { var q = amb.W[i], E = emenda(), j = q.prox, ef = w(A.aa().espFrente) || 18, k, L, m; // canto reto: o módulo de portas do lado da quina entra até a parede
      function serve(m) { return m.it.k === "portas" && !m.it.cr && m.l === "balcao" && !m.md && m.w >= 330 && !(c.pia.i === k && c.pia.a < m.a + m.w - 5 && c.pia.b > m.a + 5) && !(c.fo.i === k && c.fo.a < m.a + m.w - 5 && c.fo.b > m.a + 5); }
      function canto(m, lado) { var u = Math.min(m.w, m.w > 950 ? 550 : m.w), resto = m.w - u, t = "canto reto " + (lado === "e" ? "esquerda " : "direita ") + (u >= 640 ? "2 portas" : "1 porta"), W = u + E, a = lado === "e" ? 0 : q.len - W, l2 = out[k].filter(function (x) { return x !== m; }); if (resto) l2.push(item(portas(resto), "balcao", lado === "e" ? E + u : m.a, resto)); l2.push(item(t, "balcao", a, W)); out[k] = l2; c.crB[i] = lado; }
      k = i; L = out[i] || []; m = L.filter(function (x) { return Math.abs(x.a + x.w - (q.len - E)) < 4; })[0]; if (m && serve(m)) { canto(m, "d"); return; }
      k = j; L = out[j] || []; m = L.filter(function (x) { return Math.abs(x.a - E) < 4; })[0]; if (m && serve(m)) { canto(m, "e"); return; }
      poe(i, item("vão emenda " + E, "balcao", q.len - E, E)); poe(q.prox, item("vão emenda 50", "balcao", E - 50, 50)); }); return out;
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
    limpar(); A.Te(); var p = A.aa(), W = amb.W, I = IDEIAS[ideia], base = balcoes(amb, c, ideia, r), Hm = Math.min.apply(0, c.F.us.map(function (i) { return W[i].H; })), ok, T, P = w(p.aereoP) || 350;
    pintar(p, cor); var z0 = W[0].hs.bancada + 650, fe = 60, alt = lim(ideia === "dif" ? 750 : 700, 300, Math.max(300, Hm - z0)); if (ideia === "com") { alt = Hm - fe - z0; if (alt > 1100) { fe = Math.min(200, Hm - z0 - 1100); alt = Hm - fe - z0; } if (alt > 1100) { alt = 1100; fe = 0; } else { p.fech = "sim"; p.fechA = Math.round(fe); } } else fe = 0; c.teto = fe > 0; p.aereoA = Math.round(alt); var topo = z0 + p.aereoA;
    p.altoA = Math.round(topo - w(p.rodape));
    c.F.cantos.forEach(function (i) { A.He({ id: W[i].id }).balcao = "canto L"; });
    p.cuba = W[c.pia.i].id; p.cubaX = Math.round(c.pia.cx); p.cubaL = r.lCuba; p.cubaP = 400; if (r.cuba === "2") p.cubaN = 2;
    if (r.coifa) { p.coifa = W[c.fo.i].id; p.coifaX = Math.round(c.fo.cx); p.coifaL = r.lCoifa; p.coifaH = 650; } else if (!r.piso) { p.cook = W[c.fo.i].id; p.cookX = Math.round(c.fo.cx); }
    // geladeira e torre
    var altos = {}, tampa = {}, PF = 580; c.altos.forEach(function (t) {
      var q = W[t.i], lg = t.b - t.a, fx = tampa[t.i] = tampa[t.i] || []; function viz(x) { return c.altos.some(function (o) { return o !== t && o.i === t.i && (Math.abs(o.a - x) < 3 || Math.abs(o.b - x) < 3); }); }
      if (t.k === "T") { comp(q, "torre", t.a, 0, { larg: Math.round(lg), alt: Math.round(topo), prof: PF, rod: w(p.rodape), gav: 2, hgav: 560, forno: r.forno === "s" ? 604 : 0, micro: r.micro === "s" ? 394 : 0 }); fx.push([t.a, t.b]); return; }
      var x0 = t.a, x1 = t.b, sob = ideia !== "eco" && topo - 1850 >= 300;
      if (sob) { // torre de geladeira: duas laterais inteiras e o armário em cima
        var ef = w(p.espFrente) || 18, le = PAIN; comp(q, "tgel", x0, 0, { livL: Math.round(x1 - x0 - 2 * le), livA: topo - ZG >= 300 ? ZG : 1850, alt: Math.round(topo), prof: 600, esp: le, te: ef, pa: "tot", fr: ideia === "dif" ? "basc" : "p2", gela: 1, ft: Math.round(fe), fe: viz(x0) || x0 < 30 + larF() && q.ini ? 0 : 1, fd: viz(x1) || x1 > q.len - 30 - larF() && q.fim ? 0 : 1 }); return;
      }
      (altos[t.i] = altos[t.i] || []).push(item("vão geladeira " + Math.round(x1 - x0), "alto", x0, x1 - x0));
    });
    if (fe) Object.keys(tampa).forEach(function (i) { var l = tampa[i].sort(function (a, b) { return a[0] - b[0]; }), o = []; l.forEach(function (g) { var u = o[o.length - 1]; if (u && g[0] - u[1] < 3) u[1] = g[1]; else o.push(g.slice()); }); o.forEach(function (g) { var g0 = g[0] < 3 + larF() && W[i].ini ? 0 : g[0], g1 = g[1] > W[i].len - 3 - larF() && W[i].fim ? W[i].len : g[1]; comp(W[i], "chapa", g0, topo, { nome: "Fechamento até o teto", comp: Math.round(g1 - g0), larg: Math.round(W[i].H - topo), esp: w(p.espFrente) || 18, cor: "frente", pos: "CLE", dw: PF }); [0, 1].forEach(function (d) { if (d ? g[1] > W[i].len - 3 - larF() && W[i].fim : g[0] < 3 + larF() && W[i].ini) return; if (c.altos.some(function (t) { return t.k === "G" && t.i === +i && Math.abs((d ? t.a : t.b) - g[d]) < 3; })) return; var ef = w(p.espFrente) || 18; comp(W[i], "chapa", d ? g[1] - ef : g[0], topo, { nome: "Fechamento lateral até o teto", comp: PF, larg: Math.round(W[i].H - topo), esp: ef, cor: "frente", pos: "ELC", fl1: 0, fl2: 0, fc2: 0 }); }); }); });
    c.F.retos.forEach(function (i) { if (c.crB[i]) return; // réguas que fecham a quina, na frente dos dois balcões
      var q = W[i], o = W[q.prox], E = emenda(), Pb = w(p.balcaoP) || 550, rod = w(p.rodape), hb = w(p.balcaoA) || 700, rc = w(p.recuo), lr = 68 + 2 * rc; [[q, q.len - E, 50], [o, E - 50, 50]].forEach(function (z) { comp(z[0], "chapa", z[1], rod, { nome: "Régua do canto", comp: hb, larg: z[2], esp: w(p.espFrente) || 18, cor: "frente", pos: "LCE", dw: Pb }); });
      if (rod > 40) { var ru = function (i, x, fim) { return (base[i] || []).some(function (m) { return !/^vao$/.test(m.it.k) && Math.abs((fim ? m.a + m.w : m.a) - x) < 3; }) ? rc : 0; }, r1 = ru(i, q.len - E, 1), r2 = ru(q.prox, E, 0); [[q, q.len - E - r1, lr - rc + r1], [o, Pb - rc + 1, lr - 1 - rc + r2]].forEach(function (z) { comp(z[0], "chapa", z[1], 0, { nome: "Rodapé do canto", comp: z[2], larg: rod, esp: 18, cor: p.socCor === "caixa" ? "caixa" : "frente", pos: "CLE", dw: Pb - rc - 18 }); }); }
    });
    ok = gravaTudo(amb, "balcao", base, c.F.cantos); ok = gravaTudo(amb, "alto", altos, []) && ok;
    // aéreos: em cima dos balcões, sem tapar janela nem encostar na coifa
    var faixa = {}; Object.keys(base).forEach(function (i) { var l = base[i].filter(function (m) { return !(m.md && m.md.h); }); if (!l.length) return; faixa[i] = [Math.min.apply(0, l.map(function (m) { return m.a; })), Math.max.apply(0, l.map(function (m) { return m.a + m.w; }))]; });
    function q0(k, a, b) { return W[k].jan.some(function (o) { return o.a < b && o.b > a; }); }
    var cA = [], crA = []; c.F.cantos.concat(c.F.retos).sort().forEach(function (i) {
      var j = W[i].prox, f = faixa[i] = faixa[i] || [W[i].len, W[i].len], g = faixa[j] = faixa[j] || [0, 0]; f[1] = W[i].len; g[0] = 0; if (f[0] === f[1]) f[0] = W[i].len - 1000; if (g[1] === 0) g[1] = 1000;
      T = A.Te(); var si = T.res[W[i].id].aereo.segs, sj = T.res[W[j].id].aereo.segs, u = si[si.length - 1], v = sj[0];
      if (c.crB[i] && u && v && u.b > W[i].len - 2 && v.a < 2) { // canto reto também em cima, na mesma parede do de baixo quando cabe
        var EA = P + (w(p.espFrente) || 18) + 50, dd = u.b - Math.max(u.a, f[0]), ee = Math.min(v.b, g[1]), cb = function (x) { return x >= 760; }, lg = function (x) { return Math.round(x <= 1250 ? x : 950); }, lado = c.crB[i], altoN = function (k, a, b) { return c.altos.some(function (t) { return t.i === k && t.a < b && t.b > a; }); };
        if (lado === "d" ? !cb(dd) : cb(dd) && !cb(ee)) lado = lado === "d" ? "e" : "d"; var L1 = lado === "d" ? lg(dd) : lg(ee), k1 = lado === "d" ? i : j, a1 = lado === "d" ? W[i].len - L1 : 0, jl = q0(k1, a1, a1 + L1);
        if (cb(lado === "d" ? dd : ee) && !jl && !altoN(k1, a1, a1 + L1) && !(c.fo.i === k1 && r.coifa && c.fo.cx + r.lCoifa / 2 > a1 && c.fo.cx - r.lCoifa / 2 < a1 + L1)) { crA.push([k1, item("canto reto " + (lado === "d" ? "direita " : "esquerda ") + (L1 >= 1000 ? "2 portas" : "1 porta"), "aereo", a1, L1)]); if (lado === "d") { f[1] = a1; g[0] = EA; } else { f[1] = W[i].len - EA; g[0] = L1; } return; }
      }
      if (u && v && u.b > W[i].len - 2 && u.b - Math.max(u.a, f[0]) >= 660 && v.a < 2 && Math.min(v.b, g[1]) >= 720) { A.He({ id: W[i].id }).aereo = "canto L"; if (A.Te().res[W[i].id].aereo.canto) { cA.push(i); return; } A.He({ id: W[i].id }).aereo = ""; }
      if (!u || u.b < W[i].len - 2 || u.b - Math.max(u.a, f[0]) < 660) { f[1] = u && u.b > W[i].len - 2 ? Math.max(f[0], u.a) : f[1]; return; } // janela perto do canto na primeira parede: só a segunda chega na quina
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
      if (r.nicho === "s" && ideia === "dif" && nic < 2 && b - a >= 280) { var k = b - a < 600 ? b - a : 300; if (k <= 600) { nic++; var fim = Math.abs(b - c.fo.cx) > Math.abs(a - c.fo.cx) && c.fo.i === v.i; L.push(item("nicho", "aereo", fim ? a : b - k, k, { n: np })); if (fim) a += k; else b -= k; } }
      if (b - a < 1) return; (b - a > 1000 && b - a < 1200 ? [[a, a + Math.round((b - a) * .62)], [a + Math.round((b - a) * .62), b]] : partes(a, b, I.maxA, 280)).forEach(function (m) { var lg = m[1] - m[0]; L.push(item(lg < 500 ? "1 porta" : "2 portas", "aereo", m[0], lg)); });
    });
    crA.forEach(function (x) { (aer[x[0]] = aer[x[0]] || []).push(x[1]); }); Object.keys(aer).forEach(function (i) { juntar(aer[i]); }); ok = gravaTudo(amb, "aereo", aer, cA) && ok; c.semMicro = micro; return ok;
  }
  function pintar(p, cor) { if (cor.pux) p.puxador = cor.pux; if (cor.puxCor) p.puxCor = cor.puxCor; p.caixa = cor.caixa; p.portas = cor.portas; if (cor.portasA) p.portasA = cor.portasA; else delete p.portasA; p.tampoCor = cor.tampo; }
  function peso(L) { return L.reduce(function (t, c) { return t + (c.passa ? 4000 : c.o.amb ? 3000 : c.pux ? 250 : c.ang != null ? c.ang >= 75 ? 200 : 700 : c.livre >= 350 ? 200 : 900); }, 0); }

  /* ---------- os estilos: base = regra de disposição (acima); o resto é o acabamento ---------- */
  function C6(n, caixa, portas, portasA, tampo) { return { n: n, caixa: caixa, portas: portas, portasA: portasA, tampo: tampo }; }
  var ESTILOS = {
    moderna: { n: "Moderna", d: "Linhas retas, duas cores, ripado e luz embaixo dos aéreos.", base: "dif", pux: "slim", puxCor: "preto", rip: 1, ilha: 1, led: "q", pal: [C6("Cinza e freijó", "branco", "cinza", "freijo", "preto"), C6("Preto e nogueira", "branco", "preto", "nogueira", "cinza"), C6("Branco e freijó", "branco", "branco", "freijo", "preto"), C6("Preto e carvalho", "branco", "preto", "berlin", "branco")] },
    classica: { n: "Clássica", d: "Cores claras, simétrica, com armários até o teto e puxador de concha.", base: "com", pux: "concha", puxCor: "dourado", pal: [C6("Tudo branco", "branco", "branco", "", "branco"), C6("Carvalho e branco", "branco", "berlin", "branco", "branco"), C6("Nogueira e branco", "branco", "nogueira", "branco", "branco"), C6("Carvalho claro", "branco", "hanover", "", "branco")] },
    aconchego: { n: "Aconchegante", d: "Madeira em destaque, duas cores e luz amarela.", base: "dif", pux: "ponto", puxCor: "bronze", rip: 1, led: "q", pal: [C6("Freijó e branco", "branco", "freijo", "branco", "branco"), C6("Carvalho claro", "branco", "hanover", "", "branco"), C6("Branco e carvalho", "branco", "branco", "berlin", "cinza"), C6("Freijó", "branco", "freijo", "", "preto")] },
    espaco: { n: "Muito espaço", d: "Aproveita as paredes, com gavetões e aéreos até o teto.", base: "com", pux: "longa", puxCor: "inox", pal: [C6("Carvalho claro", "branco", "hanover", "", "branco"), C6("Branco e cinza", "branco", "cinza", "branco", "preto"), C6("Tudo branco", "branco", "branco", "", "cinza"), C6("Branco e carvalho", "branco", "branco", "berlin", "preto")] },
    receber: { n: "Para receber", d: "Ilha com lugar para sentar, quando cabe, e luz na bancada.", base: "com", pux: "longa", puxCor: "preto", rip: 1, ilha: 2, led: "q", pal: [C6("Branco e nogueira", "branco", "nogueira", "branco", "branco"), C6("Cinza e branco", "branco", "cinza", "branco", "branco"), C6("Freijó e branco", "branco", "freijo", "branco", "preto"), C6("Preto e branco", "branco", "preto", "branco", "cinza")] },
    economia: { n: "Econômica", d: "Menos módulos e mais portas do que gavetas.", base: "eco", pux: "barra", puxCor: "inox", pal: [C6("Tudo branco", "branco", "branco", "", "cinza"), C6("Branco e cinza", "branco", "cinza", "branco", "cinza"), C6("Carvalho claro", "branco", "hanover", "", "branco")] }
  };
  function estilo(k, ia, pediu) { // ia: o que a inteligência artificial escolheu para este estilo (tudo conferido aqui)
    var B = ESTILOS[k], E = Object.assign({ k: k }, B, { cor: B.pal[0], vis: "" }), X = window.__pux; if (!ia) return E;
    function tem(L, v) { return (L || []).some(function (x) { return x.k === v; }); }
    if (tem(A.or, ia.portas) && tem(A.or, ia.caixa) && tem(A.Mr, ia.tampo) && ia.tampo !== "sem") { var pa = tem(A.or, ia.portasA) && ia.portasA !== ia.portas ? ia.portasA : "", nm = function (v) { return A.or.filter(function (x) { return x.k === v; })[0].n; }; E.cor = C6(pa ? nm(ia.portas) + " e " + nm(pa) : nm(ia.portas), ia.caixa, ia.portas, pa, ia.tampo); E.pal = [E.cor].concat(B.pal); }
    if (X && X.M.some(function (x) { return x[0] === ia.puxador; })) E.pux = ia.puxador; if (X && X.C.some(function (x) { return x[0] === ia.puxCor; })) E.puxCor = ia.puxCor;
    if (pediu) { if (typeof ia.ripado === "boolean") E.rip = ia.ripado ? 1 : 0; if (typeof ia.ilha === "boolean") E.ilha = ia.ilha ? Math.max(1, B.ilha || 0) : 0; if (/^(quente|branca|nao)$/.test(ia.led)) E.led = { quente: "q", branca: "n", nao: "" }[ia.led]; }
    if (ia.frase) E.d = String(ia.frase).slice(0, 140); E.vis = String(ia.foto || "").slice(0, 220); E.pediuIlha = ia.ilha === true && ia.pediu === true; return E;
  }

  /* ---------- acabamento: ilha, ripado e LED, com as peças normais do app ---------- */
  function corposDe(amb) { // tudo que está no chão, em planta
    var T = A.Te(), L = []; amb.W.forEach(function (q) {
      ["balcao", "alto"].forEach(function (l) { T.res[q.id][l].mods.forEach(function (m) { if (m.k === "vao" && !(m.it && m.it.label)) return; L.push({ q: q, a: m.a, b: m.b, d: (l === "alto" ? 620 : 0) || A.mP(m, l) + 25 }); }); });
      (A.He({ id: q.id }).comps || []).forEach(function (c) { if (c.z > 900 || c.t === "led") return; var R = window.__comps.calc(c, {}); L.push({ q: q, a: c.x, b: c.x + R.tam[0], d0: w(c.p.dw), d: w(c.p.dw) + R.tam[2] }); });
    }); return L;
  }
  function plano(q, P) { var v = [P[0] - q.s.a[0], P[1] - q.s.a[1]]; return [v[0] * q.s.u[0] + v[1] * q.s.u[1], -(v[0] * q.s.n[0] + v[1] * q.s.n[1])]; }
  function naSala(amb, P) { var c = false, V = amb.W.map(function (q) { return pl(q, 0, 0); }), i, j; for (i = 0, j = V.length - 1; i < V.length; j = i++) if (V[i][1] > P[1] !== V[j][1] > P[1] && P[0] < (V[j][0] - V[i][0]) * (P[1] - V[i][1]) / (V[j][1] - V[i][1]) + V[i][0]) c = !c; return c; }
  function area(amb, B, q, x0, x1, d0, d1, porta) { // o retângulo está todo livre?
    var nx = Math.max(2, Math.ceil((x1 - x0) / 90)), nd = Math.max(2, Math.ceil((d1 - d0) / 90)); for (var i = 0; i <= nx; i++) for (var j = 0; j <= nd; j++) {
      var P = pl(q, x0 + (x1 - x0) * i / nx, d0 + (d1 - d0) * j / nd); if (!naSala(amb, P)) return false;
      if (B.some(function (b) { var r = plano(b.q, P); return r[0] > b.a + 2 && r[0] < b.b - 2 && r[1] > (b.d0 || 0) + 2 && r[1] < b.d - 2; })) return false;
      if (porta && amb.Z.some(function (z) { var r = plano(z.q, P); return r[1] > -5 && (r[0] > z.x - 20 && r[0] < z.x + z.L + 20 && r[1] < 750 || z.giro && Math.hypot(r[0] - z.hx, r[1]) < z.L + 40); })) return false;
    } return true;
  }
  function fazIlha(amb, c, E) {
    if (!A.Za().fechado) return null; var p = A.aa(), B = corposDe(amb), Hc = w(p.balcaoA) || 700, rod = w(p.rodape) || 150, F = 568, tot = rod + Hc, ordem = [c.pia.i, c.fo.i].concat(c.F.us).filter(function (x, i, t) { return t.indexOf(x) === i; }), peso0 = peso(S.colisoes()), tent = 0;
    for (var o = 0; o < ordem.length; o++) {
      var q = amb.W[ordem[o]], meus = B.filter(function (b) { return b.q === q && !b.d0; }); if (!meus.length) continue; var fr = Math.max.apply(0, meus.map(function (b) { return b.d; })), m0 = Math.min.apply(0, meus.map(function (b) { return b.a; })), m1 = Math.max.apply(0, meus.map(function (b) { return b.b; })), cx = (m0 + m1) / 2;
      for (var L = 2200; L >= 1000; L -= 200) for (var k = 0; k < 3; k++) for (var s = 0; s < 2; s++) {
        var cor = [1100, 1000, 900][k], sob = s ? 0 : 300, d0 = Math.round(fr + cor), d1 = d0 + F + 36 + sob, xs = [0, -200, 200, -400, 400, -700, 700, -1000, 1000];
        for (var y = 0; y < xs.length; y++) {
          var x0 = Math.round(cx + xs[y] - (L + 36) / 2), x1 = x0 + L + 36; if (x0 < 20 || x1 > q.len - 20) continue;
          if (!area(amb, B, q, x0, x1, d0, d1, true) || !area(amb, B, q, x0 - 800, x1 + 800, d0 - cor + 30, d1 + 800)) continue;
          var K = A.He({ id: q.id }), n0 = (K.comps || []).length, ps = partes(x0 + 18, x1 - 18, 900, 400);
          ps.forEach(function (m, n) { var lg = m[1] - m[0]; comp(q, "mod", m[0], rod, { l: "balcao", tok: n % 2 ? portas(lg) : "gaveteiro 3 gavetas", tit: "Ilha, módulo " + (n + 1), larg: lg, alt: Hc, prof: 550, ang: 180, dw: d0 }); });
          comp(q, "soc", x0 + 18, 0, { larg: L, alt: rod, prof: 500, ang: 180, dw: d0 + 68 });
          [x0, x1 - 18].forEach(function (x) { comp(q, "chapa", x, 0, { nome: "Lateral da ilha", comp: tot, larg: F, esp: 18, cor: "frente", pos: "ECL", dw: d0 }); });
          if (E.rip) comp(q, "rip", x0, 0, { larg: L + 36, alt: tot, n: Math.round((L + 36) / 50), lr: 30, er: 18, esp: 18, base: 1, cor: "frente", dw: d0 + F }); else comp(q, "chapa", x0, 0, { nome: "Costas da ilha", comp: L + 36, larg: tot, esp: 18, cor: "frente", pos: "CLE", dw: d0 + F });
          comp(q, "chapa", x0, tot, { nome: "Tampo da ilha", tipo: "dup", comp: L + 36, larg: F + 20 + (E.rip ? 36 : 18) + sob, esp: 15, cor: "frente", pos: "CEL", dw: d0 - 20 });
          S.montar(); if (peso(S.colisoes()) - peso0 < 300) return { L: L + 36, sentar: sob > 0, passa: cor, wid: q.id }; K.comps.length = n0; S.montar(); if (++tent > 10) return null;
        }
      }
    } return null;
  }
  function fazRipado(amb, c) { // sem ilha: painel ripado na ponta livre da parede dos móveis
    var B = corposDe(amb), T = A.Te(), bom = null; c.F.us.forEach(function (i) {
      var q = amb.W[i], L = semGuar(q, [[q.ini ? 5 : 0, q.len - (q.fim ? 5 : 0)]], true), M = B.filter(function (b) { return b.q === q; }); T.res[q.id].aereo.mods.forEach(function (m) { if (m.it || m.k !== "vao") M.push({ a: m.a, b: m.b }); }); if (!M.length) return; M.forEach(function (b) { L = tira(L, b.a, b.b); });
      if (A.aa().coifa === q.id) L = tira(L, w(A.aa().coifaX) - 450, w(A.aa().coifaX) + 450);
      L.forEach(function (g) { var enc = M.some(function (b) { return Math.abs(b.b - g[0]) < 5 ? 1 : 0; }), enf = M.some(function (b) { return Math.abs(b.a - g[1]) < 5; }), lg = Math.min(900, g[1] - g[0]); if (!enc && !enf || lg < 400) return; var a = enc ? g[0] : g[1] - lg; if (!area(amb, B, q, a + 5, a + lg - 5, 20, 300)) return; if (!bom || lg > bom.lg) bom = { q: q, a: Math.ceil(a), lg: Math.floor(lg - 1) }; });
    });
    if (!bom) amb.W.forEach(function (q, i) { // parede sem móveis: painel de até 1,80 m no meio do maior trecho livre
      if (c.F.us.indexOf(i) >= 0) return; var L = semGuar(q, [[q.ini ? 5 : 0, q.len - (q.fim ? 5 : 0)]], true); B.forEach(function (b) { if (b.q === q) L = tira(L, b.a - 20, b.b + 20); });
      L.forEach(function (g) { var liv = g[1] - g[0], lg = Math.min(1800, liv); if (lg < 1200) return; var a = g[0] + (liv - lg) / 2; if (!area(amb, B, q, a + 5, a + lg - 5, 20, 300)) return; if (!bom || lg > bom.lg) bom = { q: q, a: Math.ceil(a), lg: Math.floor(lg - 1) }; });
    });
    if (!bom) return null; var n0 = peso(S.colisoes()), K = A.He({ id: bom.q.id }), t = (K.comps || []).length, meio = bom.a + bom.lg / 2; // estreita até nenhuma porta bater
    for (var lg = bom.lg; lg >= 895 || lg === bom.lg; lg -= 300) { comp(bom.q, "rip", bom.lg > 900 ? Math.round(meio - lg / 2) : bom.a, 0, { larg: lg, alt: Math.min(2700, bom.q.H - 5), n: Math.round(lg / 50), lr: 30, er: 18, esp: 18, base: 1, cor: "frente" }); S.montar(); if (peso(S.colisoes()) - n0 < 300) return { wid: bom.q.id, lg: lg }; K.comps.length = t; S.montar(); }
    return null;
  }
  function fazLed(amb, luz) { // perfil embutido embaixo de cada aéreo. Uma fonte a cada 4,5 m
    var T = A.Te(), m = 0, f = 0; amb.W.forEach(function (q) { T.res[q.id].aereo.mods.forEach(function (o) { if (!A.cpOk(o)) return; var K = A.He({ id: q.id }), lg = (o.b - o.a) / 1000, F = K.fix || (K.fix = {}), l = F.aereo || (F.aereo = {}), novo = !f || m + lg > 4.5 * f; if (novo) f++; m += lg; l.cp = l.cp || {}; l.cp[o.it.i] = (l.cp[o.it.i] || []).filter(function (x) { return x.t !== "led"; }).concat([{ t: "led", p: Object.assign(window.__comps.par("led"), { onde: "baixo", perf: "emb", luz: luz, fonte: novo ? 1 : 0 }) }]); }); }); return m;
  }
  function fechaParedes(amb) { // o espaço já ficou reservado: só entra a tira
    var L = larF(); if (!L) return; window.__encostos(A.Te(), true).forEach(function (q) {
      if (q.d < L - 3) return; var h = A.He({ id: q.wid }); if (q.l === "comp") { var c = h.comps[q.i]; c.p["fl" + q.lado] = q.d; if (q.lado === "e") c.x = 0; return; }
      var F = h.fix || (h.fix = {}), l = F[q.l] || (F[q.l] = {}), cp; l.cp = l.cp || {}; cp = l.cp[q.i] = l.cp[q.i] || []; var f = cp.filter(function (x) { return x.t === "fpar"; })[0]; if (!f) { f = { t: "fpar", p: Object.assign(window.__comps.par("fpar"), { auto: 1 }) }; cp.push(f); } f.p["l" + q.lado] = q.d;
    });
  }
  function enfeitar(E, m) {
    var D = {}; if (E.ilha) D.ilha = fazIlha(m.amb, m.c, E); if (E.rip && !D.ilha) D.rip = fazRipado(m.amb, m.c); if (E.led) D.led = fazLed(m.amb, E.led); fechaParedes(m.amb); S.montar(); return D;
  }

  function preparar(r) {
    var R = Object.assign({}, RESP0, r); R.piso = /piso/.test(R.fogao); var g = /5/.test(R.fogao); R.wF = R.piso ? g ? 800 : 600 : g ? 800 : 700; R.lCoifa = g ? 750 : 600; R.lCuba = R.cuba === "2" ? 800 : 500; R.wPia = R.cuba === "2" ? 1000 : 800; R.lava = R.lava === "s" || R.lava === true; R.coifa = R.coifa === "s" || R.coifa === true;
    R.wTorre = 640; R.sobForno = R.forno === "s" && !R.piso && !g; if (R.sobForno) R.wF = 640; var t = R.forno === "s" || R.micro === "s"; R.temTorre = { eco: R.forno === "s" && !R.sobForno, com: t, dif: t }; return R;
  }
  /* procura as 3. passo() é chamado entre uma e outra, para a tela não travar */
  function gerar(resp, estilos, passo, fim) {
    var antes = S.estado(), r0 = preparar(resp), ops = [], usadas = {}, fila = estilos.slice(), erro = null;
    function volta() { S.repor(antes); }
    function uma(E) {
      var ideia = E.base, cor = Object.assign({}, E.cor, { pux: E.pux, puxCor: E.puxCor });
      var tent = [r0], r, amb, fs, cs = [], n; if (r0.cuba !== "2") tent.push(Object.assign({}, r0, { wPia: 600, min: 1 })); var semT = Object.assign({}, r0, { temTorre: {}, semTorre: 1 }); if (r0.temTorre[ideia]) tent.push(semT, Object.assign({}, semT, r0.cuba === "2" ? {} : { wPia: 600 })); if (r0.cuba === "2") tent.push(Object.assign({}, semT, { cuba: "1", lCuba: 500, wPia: 700, cubaMenor: 1 }));
      if (r0.lava) tent = tent.concat(tent.map(function (x) { return Object.assign({}, x, { lava: false, semLava: 1 }); }));
      var melhor = null;
      for (n = 0; n < tent.length && !melhor; n++) {
        r = tent[n]; amb = lerAmb(r); fs = formas(amb); cs = []; fs.forEach(function (F) { cs = cs.concat(procurar(amb, F, ideia, r).slice(0, 14)); });
        cs.forEach(function (c) { c.k = chave(c); if (usadas[c.k]) c.s += 1800; if (ideia === "dif" && usadas["f" + c.F.tipo + c.F.us.join("")]) c.s += 450; }); cs.sort(function (a, b) { return a.s - b.s; });
        for (var k = 0, t = 0; k < cs.length && t < 14; k++) { var c = cs[k]; if (melhor && c.s >= melhor.nota) break; t++; if (!montar(amb, c, ideia, r, cor)) continue; S.montar(); var col = S.colisoes(), nota = c.s + peso(col); if (!melhor || nota < melhor.nota) melhor = { c: c, nota: nota, col: col, amb: amb, r: r }; if (!col.length) break; }
      }
      if (!melhor || melhor.nota > 4500) return null; montar(melhor.amb, melhor.c, ideia, melhor.r, cor); S.montar(); melhor.D = enfeitar(E, melhor); if (melhor.D.ilha || melhor.D.rip) melhor.col = S.colisoes(); melhor.igual = !!usadas[melhor.c.k]; usadas[melhor.c.k] = 1; usadas["f" + melhor.c.F.tipo + melhor.c.F.us.join("")] = 1; return melhor;
    }
    function anda() {
      if (!fila.length) { volta(); fim(ops, null); return; } var id = fila.shift();
      try { var m = uma(id); if (m) ops.push(fecha(id.base, m, id.cor, id)); } catch (e) { erro = e; if (window.console) console.error(e); volta(); if (!fila.length) { fim(ops, ops.length ? null : erro); return; } }
      volta(); passo(ops.length, 3 - fila.length); setTimeout(anda, 30);
    }
    setTimeout(anda, 30);
  }
  var FORMA = { linha: "Tudo em uma parede", L: "Em L, com armário de canto", reto: "Em L, com canto reto", par: "Uma parede de frente para a outra", U: "Em U" };
  function fecha(id, m, cor, E) {
    var c = m.c, W = m.amb.W, q = W[c.pia.i], t = [], av = [], T = A.Te(), n = 0, r = m.r; T.segs.forEach(function (s) { ["balcao", "aereo"].forEach(function (l) { n += T.res[s.w.id][l].mods.filter(function (x) { return x.k !== "vao" && x.k !== "cantoB"; }).length; }); n += (A.He({ id: s.w.id }).comps || []).filter(function (x) { return x.t === "mod" || x.t === "torre"; }).length; });
    t.push(FORMA[c.F.tipo] + " (" + (c.F.us.length > 1 ? "paredes " : "parede ") + c.F.us.map(function (i) { return W[i].id; }).join(", ").replace(/, ([^,]*)$/, " e $1") + ")"); if (q.jan.some(function (j) { return c.pia.cx > j.a && c.pia.cx < j.b; })) t.push("Cuba embaixo da janela"); else if (q.agua.length) t.push("Cuba perto da água");
    if (c.altos.some(function (x) { return x.k === "T"; })) t.push("Torre com " + [r.forno === "s" ? "forno" : "", r.micro === "s" ? "micro-ondas" : ""].filter(Boolean).join(" e ")); else if (r.sobForno) t.push("Forno embaixo do cooktop"); if (id === "com" && c.teto) t.push("Aéreos até o teto, com fechamento"); if (id === "dif") t.push("Nichos abertos"); if (m.D.ilha) t.push("Ilha de " + String(Math.round(m.D.ilha.L / 10) / 100).replace(".", ",") + " m" + (E.rip ? ", com ripado" : "") + (m.D.ilha.sentar ? " e lugar para sentar" : "")); if (m.D.rip) t.push("Painel ripado na parede " + m.D.rip.wid); if (m.D.led) t.push("LED embaixo dos aéreos"); t.push(n + " módulos"); if (!m.D.ilha && (E.ilha === 2 || E.pediuIlha)) av.push(A.Za().fechado ? "A ilha não coube: precisa de uns 90 cm livres em volta dela." : "Para sugerir ilha, o ambiente precisa ter todas as paredes desenhadas.");
    if (m.igual) av.push("Não coube outra disposição: mudam os módulos e as cores."); if (r.semTorre && (r.forno === "s" && !r.sobForno || r.micro === "s" && c.semMicro)) av.push("Não coube lugar para " + [r.forno === "s" && !r.sobForno ? "o forno" : "", r.micro === "s" && c.semMicro ? "o micro-ondas" : ""].filter(Boolean).join(" e ") + "."); else if (c.semMicro) av.push("O micro-ondas fica na bancada."); if (r.semLava) av.push("Não coube a lava-louças."); if (r.cubaMenor) av.push("A cuba dupla não coube: ficou a simples.");
    if (m.amb.agua.length && m.amb.agua.indexOf(c.pia.i) < 0) av.push("A cuba ficou em outra parede: precisa puxar a água."); var ds = c.fo.i === c.pia.i ? Math.abs(c.fo.cx - c.pia.cx) - r.lCuba / 2 - r.lCoifa / 2 : 999; if (ds < 300) av.push("O fogão ficou perto da cuba (" + Math.max(0, Math.round(ds / 10)) + " cm).");
    if (c.passa < 1000) av.push("Passagem de " + Math.round(c.passa / 10) + " cm na frente dos móveis."); m.col.slice(0, 2).forEach(function (x) { av.push(S.titCol(x) + ": " + S.txtCol(x)); });
    return { id: id, est: E.k, n: E.n, d: E.d, pal: E.pal, vis: E.vis, led: m.D.led ? E.led : "", foco: (m.D.ilha || {}).wid || "", t: t, av: av, cor: cor, e: S.estado(), wid: q.id, k: c.k, forma: c.F.tipo, us: c.F.us.map(function (i) { return W[i].id; }) };
  }
  function preco() { var z = A.Zr(A.Ze()); return { v: z.venda, p: z.pedra ? z.pedra.v : 0, cuba: !!(z.pedra && z.pedra.cuba) }; }
  function vistas(op) { // cada vista mostra as paredes que dá para ver juntas; a de cima mostra tudo
    var u = op.us, o = []; if (op.gr) o = op.gr.slice(); else if (op.forma === "par") u.forEach(function (i) { o.push([i]); }); else o.push(u);
    if (op.foco) o.sort(function (a, b) { return (b.indexOf(op.foco) >= 0) - (a.indexOf(op.foco) >= 0); });
    return o.map(function (l) { return { n: l.length > 1 ? "Paredes " + l.join(", ").replace(/, ([^,]*)$/, " e $1") : "Parede " + l[0], w: l }; }).concat([{ n: "De cima", w: null }]);
  }
  function retrato(op, W, H) { // imagens e preço de uma opção, sem mexer no projeto aberto
    var a = S.estado(), wid = A.Ra.wid, o = { im: [] }, p; try {
      S.repor(op.e); A.Ra.wid = op.wid || wid; o.pr = preco(); p = A.aa(); var tudo = p.paredes, c = [p.cuba, p.coifa, p.cook];
      vistas(op).forEach(function (v) { if (v.w) { p.paredes = {}; v.w.forEach(function (i) { p.paredes[i] = tudo[i]; }); ["cuba", "coifa", "cook"].forEach(function (k, n) { p[k] = v.w.indexOf(c[n]) >= 0 ? c[n] : ""; }); } o.im.push({ n: v.n, u: window.__desk3d.capa(W || 760, H || 475, v.w ? { w: v.w } : "cima") }); p.paredes = tudo; p.cuba = c[0]; p.coifa = c[1]; p.cook = c[2]; });
    } finally { S.repor(a); A.Ra.wid = wid; S.montar(); window.__desk3d.draw(); } return o;
  }
  function paraFoto(op) { // a primeira vista da opção, grande, com os nomes das cores
    var a = S.estado(), wid = A.Ra.wid, o = {}; try { S.repor(op.e); A.Ra.wid = op.wid || wid; var p = A.aa(), v = vistas(op)[0], tudo = p.paredes, c = [p.cuba, p.coifa, p.cook]; o.cores = window.__fotoReal.cores(p); o.pux = p.puxCor || "inox"; p.paredes = {}; v.w.forEach(function (i) { p.paredes[i] = tudo[i]; }); ["cuba", "coifa", "cook"].forEach(function (k, n) { p[k] = v.w.indexOf(c[n]) >= 0 ? c[n] : ""; }); o.u = window.__desk3d.capa(1600, 1200, { w: v.w }); p.paredes = tudo; p.cuba = c[0]; p.coifa = c[1]; p.cook = c[2];
    } finally { S.repor(a); A.Ra.wid = wid; S.montar(); window.__desk3d.draw(); } return o;
  }
  function temIA() { return !!(window.__fotoReal && window.__fotoReal.pode() && window.__masNuvem && window.__masNuvem.fn); }
  function temMovel() { var P = A.aa().paredes || {}; return Object.keys(P).some(function (k) { var q = P[k]; return ["balcao", "aereo", "alto", "painel"].some(function (l) { return q[l]; }) || (q.comps || []).length; }); }

  /* dormitório e closet: as contas deles ficam em sugerir-quarto.js */
  function quarto() { return (A.aa().amb || "cozinha") === "dormitorio" && window.__sugQuarto ? window.__sugQuarto({ A: A, S: S, pl: pl, plano: plano, naSala: naSala, semGuar: semGuar, tira: tira, larF: larF, comp: comp, pintar: pintar, peso: peso, fechaParedes: fechaParedes, lerAmb: lerAmb, estilo: estilo }) : null; }
  function ehCloset() { return /closet/i.test(A.aa().ambT || A.Za().ambiente || ""); }
  function nomeA() { return (A.aa().amb || "cozinha") !== "dormitorio" ? "cozinha" : ehCloset() ? "closet" : "dormitório"; }

  /* ---------- tela ---------- */
  document.head.appendChild((function () { var s = document.createElement("style"); s.textContent = ".d3-t.sug{color:var(--tape)}.sg{position:fixed;inset:0;z-index:70;background:var(--paper,var(--panel));color:inherit;display:flex;flex-direction:column}.sg-h{display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top,0px)) 16px 10px;border-bottom:1px solid var(--line);background:var(--panel)}.sg-h h2{margin:0;font-size:19px;flex:1}.sg-b{flex:1;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:16px;background:var(--panel-2)}.sg-q{width:100%;max-width:720px;margin:0 auto;display:grid;gap:14px}.sg-q>div{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:12px}.sg-q b{display:block;font-size:14.500px;margin-bottom:8px}.sg-op{display:flex;flex-wrap:wrap;gap:8px}.sg-op button{min-height:44px;padding:8px 14px;border:1px solid var(--line);border-radius:10px;background:none;font-size:14px;font-weight:600}.sg-op button[aria-pressed=true]{background:var(--tape);border-color:var(--tape);color:var(--tape-ink)}.sg-f{padding:10px 16px calc(10px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--line);background:var(--panel);display:flex;gap:10px;justify-content:center}.sg-f .btn{min-height:46px;min-width:150px}.sg-c{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;width:100%;max-width:1320px;margin:0 auto;align-items:start}.sg-k{background:var(--panel);border:1px solid var(--line);border-radius:14px;overflow:hidden;display:flex;flex-direction:column}.sg-k figure{margin:0;position:relative;aspect-ratio:16/10;background:#edf0f2}.sg-k img{width:100%;height:100%;object-fit:cover;display:block}.sg-k figure button{position:absolute;right:8px;bottom:8px;min-height:36px;padding:4px 12px;border:0;border-radius:18px;background:#0f1720d0;color:#fff;font-size:12.500px;font-weight:600}.sg-t{padding:14px;display:flex;flex-direction:column;gap:8px}.sg-t h3{margin:0;font-size:18px}.sg-t p,.sg-t ul{margin:0;font-size:13.500px;line-height:1.4}.sg-t ul{padding-left:18px}.sg-v{font-size:21px;font-weight:700}.sg-v small{display:block;font-size:12.500px;font-weight:500;opacity:.75}.sg-av{border-left:3px solid #c2500a;padding-left:10px}.sg-t .btn{min-height:46px;width:100%}.sg-cr{display:flex;align-items:center;gap:8px;min-height:44px;border:1px solid var(--line);border-radius:10px;background:none;padding:6px 10px;font-size:13.500px;font-weight:600;text-align:left}.sg-cr i{width:22px;height:22px;border-radius:50%;border:1px solid #0003;margin-left:-10px}.sg-cr i:first-child{margin-left:0}.sg-cr span{flex:1}.sg-tx{width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--panel);color:inherit;font:16px/1.4 inherit;font-family:inherit;resize:vertical}.sg-q label{display:block;margin-bottom:8px;font-size:14.500px;font-weight:700}.sg-mic{margin-top:8px;min-height:44px}.sg-mic[aria-pressed=true]{background:#b3261e;border-color:#b3261e;color:#fff}.sg-ia{width:100%;max-width:1320px;margin:0 auto;box-sizing:border-box;font-size:14.500px}.sg-m{margin:auto;text-align:center;max-width:420px;font-size:15px;line-height:1.5}@media(max-width:760px){.sg-b{padding:12px}.sg-f .btn{flex:1;min-width:0}}"; return s; })());
  var tela = null, mic = null;
  function f(t, c, x) { return A.f(t, c || "", x); }
  function fechar() { if (mic) mic.abort(); if (tela) { tela.remove(); tela = null; document.removeEventListener("keydown", esc, true); } }
  function esc(e) { if (e.key === "Escape") { e.stopPropagation(); fechar(); } }
  function abrirTela(tit) {
    if (!tela) { tela = f("div", "sg"); tela.setAttribute("role", "dialog"); tela.setAttribute("aria-modal", "true"); document.body.appendChild(tela); document.addEventListener("keydown", esc, true); }
    tela.textContent = ""; tela.setAttribute("aria-label", tit); var h = f("div", "sg-h"), b = f("div", "sg-b"), r = f("div", "sg-f"), x; h.appendChild(f("h2", "", tit)); x = A.ma("✕", "", fechar); x.setAttribute("aria-label", "Fechar"); h.appendChild(x); tela.appendChild(h); tela.appendChild(b); tela.appendChild(r); return { b: b, r: r };
  }
  function perguntas() {
    var p = A.aa(), Q = quarto(), clo = !!Q && ehCloset(), r = Object.assign({}, Q ? Q.RESP : RESP0, clo ? { porta: "sem" } : null, p.sug && p.sug.resp, Q ? { closet: clo ? 1 : 0 } : null), t = abrirTela("Sugerir " + nomeA()), g = f("div", "sg-q"), room = A.Za();
    function q(k, tit, ops) { var d = f("div"), o = f("div", "sg-op"); d.appendChild(f("b", "", tit)); o.setAttribute("role", "group"); o.setAttribute("aria-label", tit); ops.forEach(function (x) { var b = f("button", "", x[1]); b.type = "button"; b.setAttribute("aria-pressed", String(r[k]) === x[0]); b.addEventListener("click", function () { r[k] = x[0]; [].forEach.call(o.children, function (y) { y.setAttribute("aria-pressed", y === b); }); }); o.appendChild(b); }); d.appendChild(o); g.appendChild(d); }
    if (Q) Q.perguntas(q, r, room, clo); else {
    if (!room.paredes.some(function (x) { return (x.pontos || []).some(function (y) { return /fria|quente|esgoto/i.test(y.nome || ""); }); })) q("agua", "Em qual parede fica a água da cuba?", room.paredes.map(function (x) { return [x.id, "Parede " + x.id]; }).concat([["", "Tanto faz"]]));
    q("fogao", "Fogão", [["cook4", "Cooktop 4 bocas"], ["cook5", "Cooktop 5 bocas"], ["piso4", "Fogão de piso 4 bocas"], ["piso5", "Fogão de piso 5 bocas"]]); q("cuba", "Cuba", [["1", "Simples"], ["2", "Dupla"]]); q("gela", "Geladeira (largura do vão)", [["700", "70 cm"], ["800", "80 cm"], ["1000", "100 cm"], ["0", "Sem geladeira"]]);
    q("coifa", "Coifa", [["s", "Com coifa"], ["n", "Sem coifa"]]); q("forno", "Forno embutido", [["s", "Sim"], ["n", "Não"]]); q("micro", "Micro-ondas embutido", [["s", "Sim"], ["n", "Não"]]); q("lava", "Lava-louças", [["s", "Sim"], ["n", "Não"]]); q("nicho", "Nichos sem porta?", [["s", "Sim, na cor das portas"], ["n", "Não"]]);
    q("foco", "Uma opção sai moderna e outra clássica. Como quer a terceira?", ["aconchego", "espaco", "receber", "economia"].map(function (k) { return [k, ESTILOS[k].n]; }));
    }
    if (temIA() && !Q) { // pedido em texto ou falado
      var pd = f("div"), tx = f("textarea", "sg-tx"), SR = window.SpeechRecognition || window.webkitSpeechRecognition, id = "sgPedido", lb = f("label", "", "Algum pedido especial?"); lb.htmlFor = tx.id = id; tx.rows = 3; tx.maxLength = 300; tx.value = r.pedido || ""; tx.placeholder = "Ex.: portas com modelo almofada, puxador dourado, sem ilha"; tx.addEventListener("input", function () { r.pedido = tx.value; }); pd.appendChild(lb); pd.appendChild(tx);
      if (SR) { var mc = A.ma("Falar o pedido", "", function () { if (mic) { mic.stop(); return; } try { mic = new SR(); } catch (e) { mic = null; return; } mic.lang = "pt-BR"; mic.interimResults = false; mic.continuous = false; mc.textContent = "Ouvindo… toque para parar"; mc.setAttribute("aria-pressed", "true"); mic.onresult = function (e) { var s = ""; for (var i = e.resultIndex; i < e.results.length; i++) s += e.results[i][0].transcript; tx.value = (tx.value.trim() + " " + s.trim()).trim().slice(0, 300); r.pedido = tx.value; }; mic.onerror = function (e) { if (e.error !== "aborted" && e.error !== "no-speech") A.Ga(e.error === "not-allowed" ? "Libere o microfone para falar o pedido." : "Não consegui ouvir. Tente de novo ou escreva."); }; mic.onend = function () { mic = null; mc.textContent = "Falar o pedido"; mc.setAttribute("aria-pressed", "false"); }; try { mic.start(); } catch (e) { mic.onend(); } }); mc.className += " sg-mic"; pd.appendChild(mc); }
      g.appendChild(pd);
    }
    t.b.appendChild(g); if (p.sug && p.sug.ops) t.r.appendChild(A.ma("Voltar às opções", "", opcoes));
    t.r.appendChild(A.ma("Montar 3 opções", "primary", function () { if (mic) mic.abort(); montando(r); }));
  }
  function montando(r) {
    var t = abrirTela("Sugerir " + nomeA()), m = f("p", "sg-m", "Montando a opção 1 de 3…"); m.setAttribute("role", "status"); t.b.appendChild(m); t.r.hidden = true;
    var ks = ["moderna", "classica", ESTILOS[r.foco] ? r.foco : "aconchego"], minha = tela, Q = quarto();
    if (Q || !temIA()) { vai(null); return; } m.textContent = "Escolhendo cores e acabamentos…";
    var fim = false, tp = setTimeout(function () { segue(null, "demorou"); }, 25000); function segue(d, e) { if (fim) return; fim = true; clearTimeout(tp); if (tela !== minha) return; if (!d && r.pedido) A.Ga("Não consegui usar o seu pedido agora. Montei com os estilos prontos."); vai(d); }
    window.__masNuvem.fn("foto-real", { acao: "estilo", estilos: ks, pedido: String(r.pedido || "").slice(0, 300), cores: A.or.slice(0, 40).map(function (c) { return [c.k, c.n]; }), tampos: A.Mr.filter(function (c) { return c.k !== "sem" && c.hex; }).map(function (c) { return [c.k, c.n]; }) }).then(function (d) { segue(d && Array.isArray(d.opcoes) ? d : null); }, function () { segue(null); });
    function vai(ia) { var es = ks.map(function (k) { return estilo(k, ia && ia.opcoes.filter(function (o) { return o && o.id === k; })[0], !!String(r.pedido || "").trim()); }), dv = es.map(function (E) { return E.vis; }).filter(Boolean)[0]; es.forEach(function (E) { E.vis = E.vis || dv || ""; }); m.textContent = "Montando a opção 1 de 3…"; (Q ? Q.gerar : gerar)(r, es, function (n, k) { m.textContent = k < 3 ? "Montando a opção " + (k + 1) + " de 3…" : "Preparando as imagens…"; }, function (ops, e) {
      if (!tela) return; if (!ops.length) { t = abrirTela("Sugerir " + nomeA()); t.b.appendChild(f("p", "sg-m", e ? "Algo deu errado ao montar as opções. O seu projeto continua como estava." : Q ? "Não achei uma disposição que caiba. Confira as medidas das paredes e a posição das portas, ou escolha uma cama menor ou outra parede." : "Não achei uma disposição que caiba com esses eletros. Confira as medidas das paredes e a posição das portas, ou responda com uma geladeira ou um fogão menor.")); t.r.appendChild(A.ma("Mudar as respostas", "primary", perguntas)); return; }
      var p = A.aa(), a = p.sug && p.sug.antes; p.sug = { amb: p.amb || "cozinha", resp: r, ops: ops, antes: temMovel() ? S.estado() : a || null, avisos: ia && Array.isArray(ia.avisos) ? ia.avisos.slice(0, 3).map(function (x) { return String(x).slice(0, 200); }) : [] }; A.Ea(); opcoes();
    }); }
  }
  function hexDe(k, l) { var c = (l || A.or).filter(function (x) { return x.k === k; })[0]; return c && c.hex || "#ccc"; }
  function opcoes() {
    var p = A.aa(), G = p.sug, t = abrirTela(G.ops.length > 1 ? G.ops.length + " opções para " + (nomeA() === "cozinha" ? "esta cozinha" : "este " + nomeA()) : "Sugestão para " + (nomeA() === "cozinha" ? "esta cozinha" : "este " + nomeA())), g = f("div", "sg-c");
    if (G.ops.length < 3) t.b.appendChild(f("p", "sg-m", G.ops.length > 1 ? "Neste ambiente só couberam duas opções boas." : "Neste ambiente só coube uma opção boa."));
    (G.avisos || []).forEach(function (x) { t.b.appendChild(f("p", "sg-av sg-ia", x)); });
    var fotos = [];
    G.ops.forEach(function (o) {
      var k = f("div", "sg-k"), fg = f("figure"), im = document.createElement("img"), d = f("div", "sg-t"), ft = { im: [] }, vi = 0, bt = f("button", ""), val = f("div", "sg-v"), cr = f("button", "sg-cr"); bt.type = cr.type = "button"; im.alt = "Opção " + o.n;
      function mostra() { im.src = ft.im[vi].u; bt.textContent = ft.im[vi].n + " · " + (vi + 1) + "/" + ft.im.length; bt.setAttribute("aria-label", "Vista: " + ft.im[vi].n + ". Trocar de vista"); }
      function foto() { ft = retrato(o); if (o.foto) ft.im.unshift({ n: "Foto realista", u: o.foto }); vi = 0; if (rot) rot(); mostra(); val.textContent = ft.pr.v > 0 ? A.pe(ft.pr.v) : "Sem preço"; if (ft.pr.p) val.appendChild(f("small", "", "Móveis. Granito" + (ft.pr.cuba ? " e cuba" : "") + " à parte: " + A.pe(ft.pr.p))); }
      function corTx() { cr.textContent = ""; [["portas"], ["portasA"], ["tampo", A.Mr]].forEach(function (x) { if (!o.cor[x[0]] || o.gr && x[0] !== "portas") return; var i = f("i"); i.style.background = hexDe(o.cor[x[0]], x[1]); cr.appendChild(i); }); cr.appendChild(f("span", "", o.cor.n)); cr.appendChild(f("small", "", "Trocar cores")); }
      function troca() { if (!ft.im.length) return; vi = (vi + 1) % ft.im.length; mostra(); } bt.addEventListener("click", troca); im.addEventListener("click", troca);
      cr.addEventListener("click", function () { var P = o.pal || CORES, i = P.map(function (c) { return c.n; }).indexOf(o.cor.n); o.cor = P[(i + 1) % P.length]; delete o.foto; var a = S.estado(); S.repor(o.e); pintar(A.aa(), o.cor); o.e = S.estado(); S.repor(a); corTx(); foto(); A.Ea(); });
      fg.appendChild(im); fg.appendChild(bt); k.appendChild(fg); d.appendChild(f("h3", "", o.n)); d.appendChild(f("p", "", o.d)); d.appendChild(val); var u = f("ul"); o.t.forEach(function (x) { u.appendChild(f("li", "", x)); }); d.appendChild(u); o.av.forEach(function (x) { d.appendChild(f("p", "sg-av", x)); });
      if (temIA()) { var bf = A.ma("", "", function () { return umaFoto(); }), er = f("p", "sg-av"); er.hidden = true; var umaFoto = function () { // uma foto por vez em cada cartão
          if (bf.disabled) return Promise.resolve(); var q; try { q = paraFoto(o); } catch (e) {} if (!q || !q.u) { A.Ga("Não consegui pegar a imagem neste aparelho."); return Promise.resolve(); } var cor0 = o.cor.n; bf.disabled = true; bf.textContent = "Fazendo a foto…"; er.hidden = true;
          return window.__fotoReal.render({ u: q.u, formato: "4:3", cores: q.cores, detalhe: o.vis, estilo: o.est, opcoes: { eletros: "sim", puxador: q.pux, piso: "projeto", led: o.led === "q" ? "quente" : o.led ? "branca" : "nao", hora: "dia" } }).then(function (u) { if (o.cor.n !== cor0) return; o.foto = u; A.Ea(); if (k.isConnected) foto(); }).catch(function (e) { er.textContent = "A foto não saiu. " + (e && e.message || "Tente de novo."); er.hidden = false; }).then(function () { bf.disabled = false; rot(); });
        }, rot = function () { bf.textContent = o.foto ? "Fazer outra foto" : "Ver em foto realista"; }; rot(); d.appendChild(er); d.appendChild(bf); fotos.push(function () { return o.foto ? null : umaFoto(); }); }
      corTx(); d.appendChild(cr); d.appendChild(A.ma("Usar esta", "primary", function () { usar(o.e, o.n, o.wid, o); })); k.appendChild(d); g.appendChild(k); setTimeout(foto, 20);
    });
    t.b.appendChild(g); t.r.appendChild(A.ma("Mudar as respostas", "", perguntas)); if (fotos.length > 1 && G.ops.some(function (o) { return !o.foto; })) { var bt3 = A.ma("Ver as " + fotos.length + " em foto", "primary", function () { bt3.disabled = true; Promise.all(fotos.map(function (x) { return x(); })).then(function () { bt3.disabled = false; if (G.ops.every(function (o) { return o.foto; })) bt3.remove(); }); }); t.r.appendChild(bt3); } if (G.antes) t.r.appendChild(A.ma("Voltar ao que eu tinha", "", function () { usar(G.antes, "O projeto que você tinha"); }));
  }
  function usar(e, n, wid, o) {
    var p = A.aa(), G = p.sug, at = S.estado(); if (temMovel() && !G.ops.some(function (o) { return o.e.p === at.p && o.e.c === at.c; })) G.antes = at; // o que você já mexeu fica guardado
    fechar(); S.repor(cl(e)); if (wid) A.Ra.wid = wid; if (o && o.foto && window.__orcFotos) { p.orcImgs = (p.orcImgs || []).filter(function (x) { return !x.sug; }); if (p.orcImgs.length < window.__orcFotos.MAX) window.__fotoReal.noQuadro(o.foto, function (u) { if (u) { p.orcImgs.push({ u: u, m: window.__orcFotos.marca(), ia: 1, sug: 1 }); A.Ea(); } }); } S.salvar(); if ((A.aa().amb || "") === "dormitorio") S.alto(); A.Ga(n + (/tinha/.test(n) ? " voltou." : ": pronta para editar. As outras ficam guardadas em Sugerir."));
  }
  window.__sugerir = function () {
    if (!liga()) return; var amb = A.aa().amb || "cozinha"; if (!A.Za().paredes.length) { A.Ga("Crie o ambiente primeiro."); return; } if (amb !== "cozinha" && amb !== "dormitorio") { A.Ga("O Sugerir monta cozinha, dormitório e closet. Para este ambiente, use a biblioteca de módulos."); return; }
    var sg = A.aa().sug; if (sg && ((sg.amb || "cozinha") !== amb || sg.resp && !!sg.resp.closet !== (amb === "dormitorio" && ehCloset()))) delete A.aa().sug;
    if (A.aa().sug && A.aa().sug.ops) opcoes(); else perguntas();
  };
  window.__sugerir._t = { gerar: function (r, fim) { liga(); var Q = quarto(); if (Q) { Q.gerar(r, null, function () {}, fim); return; } var R = Object.assign({}, RESP0, r); gerar(R, (r.estilos || ["economia", "espaco", "moderna"]).map(function (k) { return estilo(k); }), function () {}, fim); }, retrato: retrato, preco: preco, CORES: CORES };
})();
