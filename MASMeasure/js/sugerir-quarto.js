/* MASMeasure - Sugerir para dormitório e closet. Usa os móveis que já existem (roupeiro, criado, cabeceira, painel, mesa, cômoda e a cama de referência).
   Regras: 600 mm para passar em volta da cama, 700 mm na frente do roupeiro de correr e 900 mm no de abrir. X traz as contas de ambiente de sugerir.js. Medidas em mm. */
window.__sugQuarto = function (X) {
  "use strict";
  var A = X.A, S = X.S, w = A.w, C = window.__comps;
  var CAMA = { solteiro: [880, 1880, 1], duas: [2360, 1880, 1], casal: [1380, 1880, 2], queen: [1580, 1980, 2], king: [1930, 2030, 2] }, PASSA = 600, D0 = 50;
  var I = {
    eco: { n: "Econômica", d: "Criados simples e cabeceira lisa.", est: "economia", max: 1800, alt: 2200, usa: .1 },
    med: { n: "Intermediária", d: "Cabeceira atrás da cama e dos criados, com roupeiro mais alto.", est: "aconchego", max: 2400, alt: 2400, usa: .4 },
    com: { n: "Completa", d: "Roupeiro até o teto e cabeceira de parede inteira, em placas.", est: "espaco", max: 2680, alt: 9999, usa: .7 }
  };
  var RESP = { cama: "queen", parede: "", porta: "correr", esp: "s", tv: "s", mesa: "n", comoda: "n", led: "s" };
  function perguntas(q, r, room, closet) {
    if (closet) { q("porta", "Portas do closet", [["sem", "Aberto, sem portas"], ["correr", "De correr"], ["giro", "De abrir"]]); q("led", "Luz de LED por dentro", [["s", "Sim"], ["n", "Não"]]); return; }
    q("cama", "Cama", [["solteiro", "Solteiro"], ["duas", "Duas de solteiro"], ["casal", "Casal"], ["queen", "Queen"], ["king", "King"]]);
    q("parede", "Em qual parede fica a cama?", [["", "Tanto faz"]].concat(room.paredes.map(function (x) { return [x.id, "Parede " + x.id]; })));
    q("porta", "Roupeiro", [["correr", "Portas de correr"], ["giro", "Portas de abrir"]]); q("esp", "Espelho no roupeiro", [["s", "Em uma porta"], ["n", "Sem espelho"]]);
    q("tv", "Painel de TV", [["s", "Sim"], ["n", "Não"]]); q("mesa", "Mesa", [["n", "Sem mesa"], ["esc", "Escrivaninha"], ["pen", "Penteadeira"]]); q("comoda", "Cômoda", [["s", "Sim"], ["n", "Não"]]); q("led", "Luz de LED", [["s", "Sim"], ["n", "Não"]]);
  }

  /* ---------- o ambiente ---------- */
  function limpar() { var p = A.aa(); p.paredes = {}; p.cuba = p.coifa = p.cook = ""; delete p.portasA; p.fech = "nao"; }
  function dentro(amb, P) { if (A.Za().fechado) return X.naSala(amb, P); return amb.W.every(function (q) { var r = X.plano(q, P); return r[0] < -5 || r[0] > q.len + 5 || r[1] > -5; }); }
  function livre(amb, B, q, x0, x1, d0, d1, porta) {
    var nx = Math.max(2, Math.ceil((x1 - x0) / 110)), nd = Math.max(2, Math.ceil((d1 - d0) / 110)); for (var i = 0; i <= nx; i++) for (var j = 0; j <= nd; j++) {
      var P = X.pl(q, x0 + 2 + (x1 - x0 - 4) * i / nx, d0 + 2 + (d1 - d0 - 4) * j / nd); if (!dentro(amb, P)) return false;
      if (B.some(function (b) { var r = X.plano(b.q, P); return r[0] > b.a + 1 && r[0] < b.b - 1 && r[1] > (b.d0 || 0) + 1 && r[1] < b.d - 1; })) return false;
      if (porta && amb.Z.some(function (z) { var r = X.plano(z.q, P); return r[1] > -5 && (r[0] > z.x - 20 && r[0] < z.x + z.L + 20 && r[1] < 700 || z.giro && r[0] > z.x - 20 && r[0] < z.x + z.L + 20 && Math.hypot(r[0] - z.hx, r[1]) < z.L + 30); })) return false;
    } return true;
  }
  function trechos(q, alt, B) { // pedaços da parede sem porta, sem janela mais baixa que o móvel e sem outro móvel
    var L = X.semGuar(q, [[0, q.len]], false); q.jan.forEach(function (o) { if (o.p < alt) L = X.tira(L, o.a - 50, o.b + 50); }); (B || []).forEach(function (b) { if (b.q === q) L = X.tira(L, b.a, b.b); });
    var F = X.larF(); return L.map(function (g) { return [g[0] < 31 && q.ini ? F : Math.ceil(g[0]), g[1] > q.len - 31 && q.fim ? Math.floor(q.len - F) : Math.floor(g[1])]; }).filter(function (g) { return g[1] - g[0] >= 300; });
  }

  /* ---------- roupeiro ---------- */
  function altR(q, id) { var H = Math.min(q.H - 40, I[id].alt); if (id === "com") H = q.H > 2800 ? 2700 : q.H - 60; return Math.round(H); }
  function parR(W, H, porta, r) {
    var np = porta === "giro" ? Math.max(1, Math.min(6, Math.ceil(W / 520))) : W <= 2200 ? 2 : 3, nv = W < 1150 ? 1 : W <= 2200 ? 2 : 3, V = [{ c: "cab", b: "gav", nb: 3, hb: 600 }, { c: "cab", b: "nada" }, { c: "prat", n: 4, b: "sapa", nb: 3, hb: 600 }, { c: "cab", b: "cab", hb: 950 }, { c: "prat", n: 4, b: "gav", nb: 3, hb: 600 }, { c: "cab", b: "nada" }];
    if (H >= 2350 && nv > 1) V[1] = { c: "cab", b: "cab", hb: 950 }; if (porta === "giro" && Math.ceil(np / 2) > 2) V[2] = { c: "prat", n: 5, b: "gav", nb: 3, hb: 600 };
    var p = Object.assign(C.par("r2"), { larg: Math.round(W), alt: H, porta: porta, np: np, nv: nv, recuo: porta === "correr" ? 80 : 10, mal: H >= 2100 ? 350 : 0, esp: r.esp === "s" && porta !== "sem" ? 1 : 0, vt: "", v: V.map(function (v) { return C.vao(v); }) });
    if (C.calc({ t: "roup", p: p }).avisos.length) p.v = V.map(function (v, i) { return C.vao(i % 2 ? { c: "cab", b: "nada" } : { c: "cab", b: "gav", nb: 3, hb: 600 }); }); return p;
  }
  function cabeR(amb, B, q, a, b, porta) { return livre(amb, B, q, a, b, 0, 625, true) && livre(amb, B, q, a + 30, b - 30, 640, 620 + (porta === "giro" ? 900 : porta === "sem" ? 700 : 700), false); }
  function roupeiros(amb, id, r) { // lugares possíveis, do melhor para o pior
    var O = [], porta = r.porta;
    [porta, "giro"].forEach(function (pt, vez) {
      if (O.length) return; var min = pt === "correr" ? 1150 : vez ? 450 : 800;
      amb.W.forEach(function (q) { var H = altR(q, id); trechos(q, H).forEach(function (g) {
        var L = g[1] - g[0], m = Math.min(L, I[id].max), Ws = {}; if (L < min) return; if (L - m > 0 && L - m < 300 && L <= 2680) m = L; for (var W = m; W >= min; W -= 200) Ws[Math.round(W)] = 1;
        Object.keys(Ws).forEach(function (W) { W = +W; [0, 1].forEach(function (d) { var a = d ? g[1] - W : g[0], canto = d ? g[1] > q.len - 60 : g[0] < 60; if (d && L - W < 5) return; if (!cabeR(amb, [], q, a, a + W, pt)) return; O.push({ q: q, a: a, b: a + W, W: W, H: H, porta: pt, mudou: vez, s: (I[id].max - W) * (I[id].usa + .35) + (canto || L - W < 5 ? 0 : 250) }); }); });
      }); });
    });
    return O.sort(function (x, y) { return x.s - y.s; }).slice(0, 44);
  }

  /* ---------- cama ---------- */
  function camas(amb, r) {
    var c = CAMA[r.cama], O = []; amb.W.forEach(function (q) {
      if (r.parede && q.id !== r.parede) return; var F = X.larF(), xs = {}, W = c[0]; if (q.len < W + 20) return;
      for (var x = 20; x <= q.len - W - 20; x += 100) xs[Math.round(x)] = 1; xs[Math.round((q.len - W) / 2)] = 1; xs[Math.round(q.len - W - 20)] = 1;
      Object.keys(xs).forEach(function (x) {
        x = +x; var b = { q: q, a: x, b: x + W, D: D0 + c[1], s: 0 }; if (X.semGuar(q, [[0, q.len]], false).every(function (g) { return x < g[0] - 1 || x + W > g[1] + 1; })) return;
        if (q.jan.some(function (o) { if (o.a > x + W || o.b < x) return false; b.s += o.p < 1050 ? 900 : 350; return o.p < 550; })) return; if (!livre(amb, [], q, x, x + W, 0, b.D, true)) return; if (!lados(amb, [], b, c[2])) return; O.push(b);
      });
    }); return O;
  }
  function lados(amb, B, b, n) { // passagem dos lados e no pé; devolve a nota (ou null) e as medidas
    function vai(f) { return [900, 750, 600, 500].filter(f)[0] || 0; } var e = vai(function (p) { return livre(amb, B, b.q, b.a - p, b.a, 480, b.D, false); }), d = vai(function (p) { return livre(amb, B, b.q, b.b, b.b + p, 480, b.D, false); }), pe = vai(function (p) { return livre(amb, B, b.q, b.a, b.b, b.D, b.D + p, false); });
    if (!pe || (n > 1 ? !e || !d : !e && !d)) return null; function nota(p) { return p >= 750 ? 0 : p >= 600 ? 120 : p ? 1100 : 0; } var s = nota(pe) * 1.2 + nota(e) + nota(d); if (n > 1) s += Math.abs(e - d) * .5; else if (!e || !d) s -= 150; return { s: s, e: e, d: d, pe: pe };
  }
  function meio(amb, b) { return Math.abs((b.a + b.b) / 2 - b.q.len / 2); }

  /* ---------- o que acompanha ---------- */
  function criados(amb, B, c, id) {
    var o = []; if (c.cama === "duas") { o.push({ a: c.b.a + 880 + 50, b: c.b.a + 880 + 550 }); return o; }
    [[c.l.e, -1], [c.l.d, 1]].forEach(function (z) { if (!z[0]) return; [500, 450, 400, 350].some(function (L) { var a = z[1] < 0 ? c.b.a - 25 - L : c.b.b + 25; if (a < 5 || a + L > c.b.q.len - 5 || c.b.q.jan.some(function (j) { return j.p < 520 && j.a < a + L && j.b > a; }) || c.b.q.porta.some(function (j) { return j.a - 70 < a + L && j.b + 70 > a; }) || !livre(amb, B, c.b.q, a, a + L, 0, 440, true)) return false; o.push({ a: a, b: a + L }); return true; }); }); return o;
  }
  function tvDe(amb, B, c) { // na parede de frente para o pé da cama, no meio dela
    var bom = null, q = c.b.q, P = X.pl(q, (c.b.a + c.b.b) / 2, c.b.D); amb.W.forEach(function (o) {
      if (q.s.n[0] * o.s.n[0] + q.s.n[1] * o.s.n[1] > -.9) return; var m = X.plano(o, P); trechos(o, 1800, B).forEach(function (g) {
        for (var L = 1800; L >= 1000; L -= 200) { if (g[1] - g[0] < L) continue; var a = Math.max(g[0], Math.min(g[1] - L, m[0] - L / 2)), f = Math.abs(a + L / 2 - m[0]); if (f > 600 || !livre(amb, B, o, a, a + L, 0, 60, true)) continue; bom = { q: o, a: Math.round(a), L: L, rack: livre(amb, B, o, a, a + L, 40, 410, true) && m[1] - 410 >= PASSA, f: f }; break; }
      });
    }); return bom;
  }
  function solto(amb, B, larg, prof, alt, frente, evita) { // primeiro trecho livre com espaço na frente
    var bom = null; amb.W.forEach(function (q) { trechos(q, alt, B).forEach(function (g) { larg.forEach(function (L, n) { if (g[1] - g[0] < L) return; for (var k = 0; k <= 4; k++) { var a = g[0] + (g[1] - g[0] - L) * k / 4, s = n * 300 + (k % 4 ? 60 : 0) + (evita && q === evita ? 150 : 0) - (alt < 900 && q.jan.some(function (j) { return j.a < a + L && j.b > a; }) ? 120 : 0); if (bom && s >= bom.s) continue; if (livre(amb, B, q, a, a + L, 0, prof, true) && livre(amb, B, q, a, a + L, prof, prof + frente, false)) bom = { q: q, a: Math.round(a), L: L, s: s }; } }); }); }); return bom;
  }
  function plano(amb, c, id, r) { // completa a disposição e diz o que faltou
    var B = c.R.map(function (z) { return { q: z.q, a: z.a, b: z.b, d: 625 }; }).concat([{ q: c.b.q, a: c.b.a, b: c.b.b, d: c.b.D }]), falta = [], o = { falta: falta }; o.cr = criados(amb, B, c, id); o.cr.forEach(function (z) { B.push({ q: c.b.q, a: z.a, b: z.b, d: 440 }); }); var pd = c.R[0] && c.R[0].porta === "giro" ? 1100 : 900; c.R.forEach(function (z, i) { B[i].d = pd; }); // espaço da porta e das gavetas do roupeiro
    if (r.tv === "s") { o.tv = tvDe(amb, B, c); if (o.tv) B.push({ q: o.tv.q, a: o.tv.a, b: o.tv.a + o.tv.L, d: o.tv.rack ? 760 : 60 }); else falta.push("o painel de TV"); }
    if (r.mesa !== "n") { o.mesa = solto(amb, B, r.mesa === "pen" ? [1000, 900, 800] : [1200, 1000, 900], 460, 760, 700, c.b.q); if (o.mesa) B.push({ q: o.mesa.q, a: o.mesa.a, b: o.mesa.a + o.mesa.L, d: 460 }); else falta.push(r.mesa === "pen" ? "a penteadeira" : "a escrivaninha"); }
    if (r.comoda === "s") { o.com = solto(amb, B, [1000, 900, 800], 490, 950, 750, c.b.q); if (o.com) B.push({ q: o.com.q, a: o.com.a, b: o.com.a + o.com.L, d: 490 }); else falta.push("a cômoda"); }
    if (CAMA[r.cama][2] > 1 && o.cr.length < 2) o.menos = 1; o.B = B; return o;
  }

  /* ---------- montar ---------- */
  function poeR(q, a, W, H, porta, r, id, tampa) {
    var p = parR(W, H, porta, r); if (tampa) for (var n = 0; n < p.nv; n++) if (tampa(a + W * n / p.nv, a + W * (n + 1) / p.nv)) p.v[n] = C.vao({ c: "cab", b: "nada" }); X.comp(q, "roup", a, 0, p); var k = A.He({ id: q.id }).comps, c = k[k.length - 1]; if (r.led === "s" && (id !== "eco" || porta === "sem")) c.leds = [{ t: "led", p: Object.assign(C.par("l1"), { onde: porta === "sem" ? "lat" : "maleiro", luz: "q" }) }];
    if (id === "com" && q.H - H > 25 && q.H - H < 400) { var e = w(A.aa().espFrente) || 18, F = X.larF(), x0 = a <= F + 3 && q.ini ? 0 : a, x1 = a + W >= q.len - F - 3 && q.fim ? q.len : a + W; X.comp(q, "chapa", x0, H, { nome: "Fechamento até o teto", comp: Math.round(x1 - x0), larg: Math.round(q.H - H), esp: e, cor: porta === "sem" ? "caixa" : "frente", pos: "CLE", dw: porta === "giro" ? 600 : 600 - e }); return true; } return false;
  }
  function montar(amb, c, o, id, r, cor) {
    limpar(); X.pintar(A.aa(), cor); A.Te(); c.teto = c.R.map(function (z) { return poeR(z.q, z.a, z.W, z.H, z.porta, r, id, z.tampa); })[0]; if (!c.b) return;
    var q = c.b.q, led = r.led === "s" && id !== "eco", x0 = c.b.a - 20, x1 = c.b.b + 20, alt = id === "com" ? 1300 : 1100, col = 1; if (id !== "eco") o.cr.forEach(function (z) { x0 = Math.min(x0, z.a); x1 = Math.max(x1, z.b); });
    var baixa = q.jan.filter(function (j) { return j.a < x1 && j.b > x0; }).reduce(function (m, j) { return Math.min(m, j.p - 40); }, 9999); alt = Math.min(alt, baixa); x0 = Math.max(x0, 2); x1 = Math.min(x1, q.len - 2);
    if (id === "com") { var g = trechos(q, alt, c.R.map(function (z) { return { q: z.q, a: z.a - 5, b: z.b + 5 }; })).filter(function (g) { return g[0] <= x0 + 40 && g[1] >= x1 - 40; })[0]; if (g) { x0 = Math.min(x0, g[0] < 60 && q.ini ? 2 : g[0]); x1 = Math.max(x1, g[1] > q.len - 60 && q.fim ? q.len - 2 : g[1]); amb.W.forEach(function (z) { c.R.forEach(function (R) { if (R.q !== z || z === q) return; var P0 = X.plano(q, X.pl(z, R.a, 0)), P1 = X.plano(q, X.pl(z, R.b, 630)), a = Math.min(P0[0], P1[0]), b = Math.max(P0[0], P1[0]), n = Math.min(P0[1], P1[1]); if (n < 60) { if (b < c.b.a) x0 = Math.max(x0, Math.ceil(b + 5)); else if (a > c.b.b) x1 = Math.min(x1, Math.floor(a - 5)); } }); }); } }
    if (alt >= 500) { col = id === "com" ? Math.max(2, Math.ceil((x1 - x0) / 700)) : x1 - x0 > 2700 ? 2 : 1; X.comp(q, "pan", x0, 0, Object.assign(C.par(id === "eco" || !led ? "p3" : "h1"), { cab: 1, larg: Math.round(x1 - x0), alt: Math.round(alt), col: col, piso: 1, lc: led ? 1 : 0, le: 0, ld: 0, af: led ? 18 : 0 })); }
    (c.cama === "duas" ? [c.b.a, c.b.a + 1480] : [c.b.a]).forEach(function (x) { X.comp(q, "cama", x, 0, { tam: c.cama === "duas" ? "solteiro" : c.cama, afas: alt >= 500 ? 10 : 40 }); });
    o.cr.forEach(function (z) { var L = z.b - z.a; if (id === "eco") X.comp(q, "gavet", z.a, 0, Object.assign(C.par("c2"), { larg: L })); else X.comp(q, "gavet", z.a, 300, Object.assign(C.par("c1"), { larg: L })); });
    if (o.tv) { var t = o.tv; X.comp(t.q, "pan", t.a, 300, Object.assign(C.par(led ? "p1" : "p3"), { larg: t.L, alt: id === "eco" ? 1200 : 1500, lb: 0, lc: 0, le: led ? 1 : 0, ld: led ? 1 : 0, af: led ? 18 : 0 })); if (t.rack && id !== "eco") X.comp(t.q, "gavet", t.a, 330, { larg: t.L, alt: 260, prof: 330, n: 1, col: t.L > 1300 ? 2 : 1, nicho: 0, apoio: "susp", tampo: 18, tit: "Rack suspenso" }); }
    if (o.mesa) X.comp(o.mesa.q, "mesa", o.mesa.a, 0, Object.assign(C.par(r.mesa === "pen" ? "m2" : "m1"), { larg: o.mesa.L }));
    if (o.com) X.comp(o.com.q, "gavet", o.com.a, 0, Object.assign(C.par("k4"), { larg: o.com.L, alt: 900 }));
  }

  /* ---------- procura ---------- */
  function quarto(amb, id, r, cor, usadas) {
    var c0 = CAMA[r.cama], Bs = camas(amb, r), Rs = roupeiros(amb, id, r), L = []; Bs.forEach(function (b) { b.s += meio(amb, b) * .25; }); Bs.sort(function (a, b) { return a.s - b.s; });
    function junta(R) { Bs.forEach(function (b) {
      if (R) { var fr = R.porta === "giro" ? 900 : 700, bb = [{ q: b.q, a: b.a, b: b.b, d: b.D }]; if (!cabeR(amb, bb, R.q, R.a, R.b, R.porta)) return; } var l = lados(amb, R ? [{ q: R.q, a: R.a, b: R.b, d: 625 }] : [], b, c0[2]); if (!l) return;
      var ini = b.a, fim = b.q.len - b.b; if (R && R.q === b.q) { if (R.b <= b.a) ini = b.a - R.b; else fim = R.a - b.b; } L.push({ b: b, l: l, R: R ? [R] : [], cama: r.cama, s: b.s + l.s + (R ? R.s : 4000) + (c0[2] > 1 ? Math.abs(ini - fim) * .15 : 0) + (R && R.q === b.q ? 120 : 0) });
    }); }
    Rs.forEach(junta); if (!L.length) junta(null); L.forEach(function (c) { c.k = c.b.q.i + ":" + Math.round(c.b.a / 500) + (c.R[0] ? "|" + c.R[0].q.i + ":" + (c.R[0].a > c.R[0].q.len / 2 ? 1 : 0) : ""); if (usadas[c.k]) c.s += 1100; }); L.sort(function (a, b) { return a.s - b.s; });
    var T = [], vis = {}; L.some(function (c) { var k = c.k + Math.round(c.b.a / 200) + (c.R[0] ? c.R[0].W : ""); if (vis[k]) return false; vis[k] = 1; c.o = plano(amb, c, id, r); c.s += c.o.falta.length * 1500 + (c.o.menos ? 900 : 0) + (c.o.tv ? c.o.tv.f * .4 : 0); T.push(c); return T.length >= 60; }); T.sort(function (a, b) { return a.s - b.s; });
    var bom = null; T.slice(0, 8).some(function (c) { if (bom && c.s >= bom.nota) return true; montar(amb, c, c.o, id, r, cor); X.fechaParedes(amb); S.montar(); var col = S.colisoes(), n = c.s + X.peso(col); if (!bom || n < bom.nota) bom = { c: c, nota: n, col: col }; return !col.length; });
    if (!bom) return null; montar(amb, bom.c, bom.c.o, id, r, cor); X.fechaParedes(amb); S.montar(); usadas[bom.c.k] = 1; return bom;
  }
  function closet(amb, id, r, cor) { // enche as paredes livres; quantas, depende da opção
    var B = [], R = [], G = [], max = { eco: 1, med: 2, com: 9 }[id]; amb.W.forEach(function (q) { trechos(q, altR(q, id)).forEach(function (g) { G.push({ q: q, a: g[0], b: g[1] }); }); }); G.sort(function (a, b) { return b.b - b.a - a.b + a.a; });
    G.forEach(function (g) {
      if (R.length && max <= R.filter(function (z, i, t) { return !i || t[i - 1].q !== z.q; }).length) return; var a = g.a, b = g.b, min = r.porta === "correr" ? 1150 : 600; [0, 1].forEach(function (z) { while (b - a >= min && !cabeR(amb, B, g.q, z ? b - 200 : a, z ? b : a + 200, r.porta)) z ? b -= 50 : a += 50; }); if (b - a < min) return; if (!cabeR(amb, B, g.q, a, b, r.porta)) return;
      if (id === "eco") b = Math.min(b, a + 2400); R.push({ q: g.q, a: a, b: b }); B.push({ q: g.q, a: a, b: b, d: 625 });
    });
    var N = [], canto = 0; R.forEach(function (g) { // quina: o outro móvel tampa a frente. Com portas, encurta; aberto, o vão da quina fica sem gavetas
      var o = B.filter(function (z) { return z.q !== g.q; }), a = g.a, b = g.b; function tampa(x, y) { return !livre({ W: amb.W, Z: [] }, o, g.q, x, y, 630, 760, false); }
      if (r.porta !== "sem") { while (b - a > 300 && tampa(a, a + 100)) a += 25; while (b - a > 300 && tampa(b - 100, b)) b -= 25; if (a !== g.a || b !== g.b) canto = 1; if (b - a < (r.porta === "correr" ? 1000 : 450)) return; }
      var n = Math.ceil((b - a) / 2640); for (var i = 0; i < n; i++) { var x = Math.round(a + (b - a) * i / n), y = Math.round(a + (b - a) * (i + 1) / n), z = { q: g.q, a: x, b: y, W: y - x, H: altR(g.q, id), porta: r.porta }; if (r.porta === "sem") z.tampa = function (u, v) { return tampa(u, v); }; N.push(z); }
    }); R = N;
    if (!R.length) return null; var c = { R: R, k: "c" + id, canto: canto }; montar(amb, c, {}, id, r, cor); X.fechaParedes(amb); S.montar(); return { c: c, col: S.colisoes(), o: {} };
  }
  function m1(x) { return String(Math.round(x / 10) / 100).replace(".", ","); }
  function fecha(m, id, r, cor, E) {
    var c = m.c, t = [], av = [], us = [], gr = null, r0 = c.R[0], np = r0 && r0.porta !== "sem" ? (r0.porta === "correr" ? " com portas de correr" : " com portas de abrir") : "";
    if (c.b) {
      var n = c.o.cr.length; t.push("Cama na parede " + c.b.q.id + (n === 2 ? ", com 2 criados" : n ? ", com 1 criado" : "")); if (r0) t.push("Roupeiro de " + m1(r0.W) + " m na parede " + r0.q.id + np + (c.teto ? ", até o teto" : "")); else av.push("Não coube um roupeiro com espaço para abrir.");
      if (c.o.tv) t.push("Painel de TV" + (c.o.tv.rack && id !== "eco" ? " com gavetas" : "") + " na parede " + c.o.tv.q.id); if (c.o.mesa) t.push((r.mesa === "pen" ? "Penteadeira" : "Escrivaninha") + " na parede " + c.o.mesa.q.id); if (c.o.com) t.push("Cômoda na parede " + c.o.com.q.id); if (r.led === "s" && id !== "eco") t.push("LED na cabeceira" + (c.o.tv ? ", no painel" : "") + (r0 ? " e no roupeiro" : ""));
      var p = Math.min(c.l.pe, c.l.e || 9999, c.l.d || 9999); t.push("Passagem de " + (p >= 900 ? "90 cm ou mais" : "pelo menos " + p / 10 + " cm") + (c.l.e && c.l.d ? " em volta da cama" : " ao lado e no pé da cama")); if (p < PASSA) av.push("A passagem ficou menor que 60 cm em algum lado da cama.");
      if (c.o.falta.length) av.push("Não coube " + c.o.falta.join(" nem ") + "."); if (r0 && r0.mudou && r.porta !== "giro") av.push("O roupeiro de correr não coube: ficou de abrir."); us = [c.b.q.id]; c.R.forEach(function (z) { us.push(z.q.id); }); ["tv", "mesa", "com"].forEach(function (k) { if (c.o[k]) us.push(c.o[k].q.id); });
    } else { var tot = c.R.reduce(function (s, z) { return s + z.W; }, 0); us = c.R.map(function (z) { return z.q.id; }); t.push(m1(tot) + " m de closet" + (r.porta === "sem" ? " aberto" : np)); t.push(c.R.length + (c.R.length > 1 ? " móveis" : " móvel")); if (c.teto) t.push("Até o teto, com fechamento"); if (r.led === "s") t.push("LED por dentro"); if (c.canto) av.push("O canto entre os dois móveis fica vazio, para as portas abrirem."); }
    us = us.filter(function (x, i, l) { return l.indexOf(x) === i; }); var W = {}, i0 = us[0]; X.amb.W.forEach(function (q) { W[q.id] = q; }); // juntas só as paredes que não ficam uma de frente para a outra
    gr = []; us.forEach(function (u) { var g = gr.filter(function (l) { return l.length < 2 && l.every(function (o) { var a = W[o].s.n, b = W[u].s.n; return Math.abs(a[0] * b[0] + a[1] * b[1]) < .5; }); })[0]; if (g) g.push(u); else gr.push([u]); });
    m.col.slice(0, 2).forEach(function (x) { av.push(S.titCol(x) + ": " + S.txtCol(x)); }); return { id: id, est: E.k, n: I[id].n, d: c.b ? I[id].d : { eco: "Uma parede de closet.", med: "Duas paredes de closet, quando cabe.", com: "Todas as paredes livres, até o teto." }[id], pal: E.pal, vis: "", led: r.led === "s" && id !== "eco" ? "q" : "", foco: "", t: t, av: av, cor: cor, e: S.estado(), wid: i0, k: c.k, forma: "quarto", us: us, gr: gr };
  }
  function gerar(resp, _e, passo, fim) {
    var r = Object.assign({}, RESP, resp), antes = S.estado(), ops = [], usadas = {}, fila = ["eco", "med", "com"], erro = null; if (r.closet) r.mesa = r.tv = r.comoda = "n"; else if (r.porta === "sem") r.porta = "correr";
    function anda() {
      if (!fila.length) { S.repor(antes); fim(ops, ops.length ? null : erro); return; } var id = fila.shift();
      try { limpar(); var amb = X.amb = X.lerAmb(r, limpar), E = X.estilo(I[id].est), cor = Object.assign({}, E.cor, { pux: E.pux, puxCor: E.puxCor }), m = r.closet ? closet(amb, id, r, cor) : quarto(amb, id, r, cor, usadas); if (m) ops.push(fecha(m, id, r, E.cor, E)); } catch (e) { erro = e; if (window.console) console.error(e); }
      S.repor(antes); passo(ops.length, 3 - fila.length); setTimeout(anda, 30);
    } setTimeout(anda, 30);
  }
  return { RESP: RESP, perguntas: perguntas, gerar: gerar };
};
