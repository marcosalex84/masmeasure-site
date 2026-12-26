/* MASMeasure - Construir ambiente dentro do 3D: puxar paredes com o dedo, tocar e mudar a medida,
   arrastar porta, janela e pontos para a parede. Grava no mesmo ambiente do app (paredes, aberturas, pontos, estr).
   Recebe o "motor" da tela 3D (E), montado em arrastar-3d.js. */
window.__construir3d = function (E) {
  "use strict";
  var A = E.A, w = A.w, LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", MINP = 100, GR = Math.PI / 180;
  var K = { on: false }, sel = null, itSel = null, arr = null, livre = false, painel = "par", pilha = [], frente = [], O = [0, 0], digito = null;
  var VERDE = [.05, .55, .56], VERM = [.78, .16, .2], LAR = "#c2500a";
  function f(t, c, x) { return A.f(t, c, x); }
  function room() { return A.Za(); }
  function mm(x) { return Math.round(x).toLocaleString("pt-BR"); }
  function cl(x) { return JSON.parse(JSON.stringify(x)); }
  function altura(q) { return w(q.altura) || w(room().altura) || 2600; }

  /* ---------- o que pode ir na parede ---------- */
  var ITENS = {
    porta: { n: "Porta", ic: '<path d="M7 3h10v18H7zM14 12h.5M4 21h16"/>', ab: { tipo: "porta", largura: 800, altura: 2100, peitoril: 0, acab: "mc", abre: "dentro", lado: "esq" } },
    janela: { n: "Janela", ic: '<path d="M3 5h18v13H3zM12 5v13M2 18h20"/>', ab: { tipo: "janela", largura: 1200, altura: 1100, peitoril: 1000, acab: "branco" } },
    vao: { n: "Vão livre", ic: '<path d="M5 21V4h14v17M3 21h2M19 21h2"/>', ab: { tipo: "porta", vao: 1, largura: 900, altura: 2100, peitoril: 0, acab: "branco", abre: "dentro", lado: "esq" } },
    tomada: { n: "Tomada", ic: '<path d="M5 5h14v14H5zM9 12h.5M14.500 12h.5"/>', pt: { nome: "Tomada", w: 80, h: 120, z: 1100 } },
    dupla: { n: "Tomada dupla", ic: '<path d="M3 6h18v12H3zM12 6v12M7 12h.5M16.500 12h.5"/>', pt: { nome: "Tomada dupla", w: 120, h: 120, z: 1100 } },
    inter: { n: "Interruptor", ic: '<path d="M6 4h12v16H6zM10 8h4v8h-4zM10 12h4"/>', pt: { nome: "Interruptor", w: 80, h: 120, z: 1100 } },
    fria: { n: "Água fria", cor: "#4cc3ff", ic: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>', pt: { nome: "A. fria", d: 25, z: 600 } },
    quente: { n: "Água quente", cor: "#ff6b6b", ic: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11zM10 14h4"/>', pt: { nome: "A. quente", d: 25, z: 600 } },
    esgoto: { n: "Esgoto", cor: "#b0b7c3", ic: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/>', pt: { nome: "Esgoto", d: 50, z: 450 } },
    gas: { n: "Gás", cor: "#ffb020", ic: '<path d="M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-6 1-10z"/>', pt: { nome: "Gás", d: 25, z: 600 } },
    registro: { n: "Registro", cor: "#4cc3ff", ic: '<circle cx="12" cy="12" r="7"/><path d="M12 7v10M7 12h10"/>', pt: { nome: "Registro", d: 72, z: 1100 } },
    quadro: { n: "Quadro de luz", cor: "#d9dcdf", ic: '<path d="M5 3h14v18H5zM8 7h8M8 11h8M8 15h8"/>', pt: { nome: "Quadro de disjuntores", w: 355, h: 379, z: 1600 } },
    ar: { n: "Ar-cond.", cor: "#eef1f3", ic: '<path d="M3 6h18v7H3zM6 10h12M8 16v2M12 16v3M16 16v2"/>', pt: { nome: "Ar-condicionado", w: 735, h: 245, d: 200, z: 2250 } },
    vaso: { n: "Vaso sanitário", cor: "#f4f4f1", ic: '<path d="M6 3h12v7H6zM5 10h14c0 4-2 6-4 7v4H9v-4c-2-1-4-3-4-7z"/>', pt: { nome: "Vaso sanitário", w: 400, h: 753, z: 376.5, chao: true } },
    coluna: { n: "Coluna", ic: '<path d="M8 3h8v18H8zM5 3h14M5 21h14"/>', es: { t: "col", larg: 300, av: 300 } },
    viga: { n: "Viga", ic: '<path d="M2 5h20v6H2zM5 11v2M19 11v2"/>', es: { t: "viga", modo: "tam", av: 250 } }
  };
  function novoItem(k) { var i = ITENS[k], o; if (i.ab) { o = cl(i.ab); return { g: "aberturas", o: o }; } if (i.pt) { o = cl(i.pt); o.w = o.w || 0; o.h = o.h || 0; o.d = o.d || 0; o.x = 0; o.cor = i.cor || "#f5c518"; return { g: "pontos", o: o }; } return { g: "estr", o: cl(i.es) }; }
  function nome(g, o) { if (g === "aberturas") return o.vao ? "Vão livre" : o.tipo === "porta" ? "Porta" : "Janela"; if (g === "estr") return o.t === "col" ? "Coluna" : o.t === "solta" ? "Coluna solta" : "Viga"; return { "A. fria": "Água fria", "A. quente": "Água quente", "Quadro de disjuntores": "Quadro de luz" }[o.nome] || o.nome; }
  /* todo item vira um retângulo na parede: x0..x1 da esquerda, z0..z1 do piso */
  function cx(q, L, g, o) {
    var H = altura(q);
    if (g === "aberturas") return { x0: w(o.esquerda), x1: w(o.esquerda) + w(o.largura), z0: w(o.peitoril), z1: w(o.peitoril) + w(o.altura) };
    if (g === "pontos") { var a = (w(o.w) || (w(o.h) ? 0 : w(o.d)) || 25) / 2, b = (w(o.h) || (w(o.w) ? 0 : w(o.d)) || 25) / 2; return { x0: w(o.x) - a, x1: w(o.x) + a, z0: w(o.z) - b, z1: w(o.z) + b }; }
    var d = o.lado === "d", x0, x1;
    if (o.t === "viga") { var c = w(o.x0), e = o.modo === "tam" ? c + (w(o.comp) || L - c) : w(o.x1) || L; x0 = d ? L - e : c; x1 = d ? L - c : e; return { x0: x0, x1: x1, z0: w(o.fundo) || H - 300, z1: H }; }
    var lg = w(o.larg) || (o.t === "solta" ? 250 : o.t === "vigaT" ? 200 : 300), x = o.x == null || o.x === "" ? (o.t === "solta" ? 1000 : 0) : w(o.x); x0 = o.pos === "esq" ? 0 : o.pos === "dir" ? L - lg : d ? L - x - lg : x;
    return { x0: x0, x1: x0 + lg, z0: o.t === "vigaT" ? w(o.fundo) || H - 300 : 0, z1: o.t === "vigaT" ? H : o.altM === "h" && w(o.alt) ? Math.min(H, w(o.alt)) : H };
  }
  function poe(q, L, g, o, x0, z0) { // leva o canto de baixo à esquerda para x0, z0
    var c = cx(q, L, g, o);
    if (g === "aberturas") { o.esquerda = Math.round(x0); if (z0 != null) o.peitoril = Math.round(z0); }
    else if (g === "pontos") { o.x = Math.round(x0 + (c.x1 - c.x0) / 2); if (z0 != null && !o.chao) o.z = Math.round(z0 + (c.z1 - c.z0) / 2); }
    else if (o.t === "viga") { o.lado = "e"; o.modo = "tam"; o.comp = Math.round(c.x1 - c.x0); o.x0 = Math.round(x0); }
    else { o.lado = "e"; delete o.pos; o.x = Math.round(x0); }
  }
  function doPiso(g, o) { return g === "estr" || o.chao || g === "aberturas" && o.tipo === "porta"; }
  function todos(q, L) { var l = []; ["aberturas", "pontos", "estr"].forEach(function (g) { (q[g] || []).forEach(function (o, i) { l.push({ g: g, i: i, o: o, c: cx(q, L, g, o) }); }); }); return l; }
  function bate(q, L, g, o) { var c = cx(q, L, g, o); return todos(q, L).filter(function (t) { return t.o !== o && !(g === "estr" && t.g === "estr") && t.c.x1 > c.x0 + 1 && t.c.x0 < c.x1 - 1 && t.c.z1 > c.z0 + 1 && t.c.z0 < c.z1 - 1; })[0]; }

  /* ---------- paredes como pontos: P[i] -> P[i+1] ---------- */
  function ler() {
    var r = room(), s = A.Fe().layout(), S = { P: [], W: [], fechado: !!(r.fechado && s.length > 2) };
    s.forEach(function (x) { S.P.push([x.a[0] + O[0], x.a[1] + O[1]]); S.W.push({ q: cl(x.w), id: x.w.id, dx: 0 }); });
    if (s.length && !S.fechado) { var u = s[s.length - 1]; S.P.push([u.b[0] + O[0], u.b[1] + O[1]]); }
    return S;
  }
  function copia(S) { return { P: S.P.map(function (p) { return p.slice(); }), W: S.W.slice(), fechado: S.fechado }; }
  function N(S) { return S.W.length; }
  function pj(S, i) { return S.fechado ? (i + S.P.length) % S.P.length : i; }
  function men(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function mais(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k]; }
  function esc(a, b) { return a[0] * b[0] + a[1] * b[1]; }
  function cr(a, b) { return a[0] * b[1] - a[1] * b[0]; }
  function tam(S, i) { var d = men(S.P[pj(S, i + 1)], S.P[i]); return Math.hypot(d[0], d[1]); }
  function dir(S, i) { var d = men(S.P[pj(S, i + 1)], S.P[i]), l = Math.hypot(d[0], d[1]) || 1; return [d[0] / l, d[1] / l]; }
  function viz(S, i, p) { var j = i + p; if (S.fechado) return (j + N(S)) % N(S); return j < 0 || j >= N(S) ? -1 : j; }
  function cruza(p, u, q, v) { var k = cr(u, v); if (Math.abs(k) < .02) return null; return mais(p, u, cr(men(q, p), v) / k); }
  function vale(S, B) { // nenhuma parede pode sumir nem virar do avesso
    for (var i = 0; i < N(S); i++) { if (tam(S, i) < MINP - .5) return false; if (B && B.W.length === S.W.length && esc(dir(S, i), dir(B, i)) < .05) return false; } return true;
  }
  /* desloca a parede i por v; as vizinhas esticam ou encolhem para acompanhar */
  function desloca(S, i, v) {
    var a = viz(S, i, -1), b = viz(S, i, 1), u = dir(S, i), ib = pj(S, i + 1), p0 = mais(S.P[i], v, 1), p1 = mais(S.P[ib], v, 1), n0 = p0, n1 = p1;
    if (a >= 0) { n0 = cruza(S.P[a], dir(S, a), p0, u); if (!n0) { if (Math.abs(cr(v, dir(S, a))) > 1) return false; n0 = p0; } }
    if (b >= 0) { n1 = cruza(S.P[ib], dir(S, b), p0, u); if (!n1) { if (Math.abs(cr(v, dir(S, b))) > 1) return false; n1 = p1; } }
    S.P[i] = n0; S.P[ib] = n1; return true;
  }
  function comprimento(S, i, L, doInicio) {
    var d = L - tam(S, i), u = dir(S, i), k = doInicio ? viz(S, i, -1) : viz(S, i, 1), v = [u[0] * d * (doInicio ? -1 : 1), u[1] * d * (doInicio ? -1 : 1)], ip = doInicio ? i : pj(S, i + 1);
    if (k < 0 || Math.abs(cr(u, dir(S, k))) < .02) { S.P[ip] = mais(S.P[ip], v, 1); return true; }
    return desloca(S, k, v);
  }
  function area(S) { var a = 0, n = S.P.length; for (var i = 0; i < n; i++) a += cr(S.P[i], S.P[(i + 1) % n]); return a / 2; }
  function espelha(q, L) { // a parede passa a ser lida do outro lado
    (q.aberturas || []).forEach(function (o) { o.esquerda = Math.round(L - w(o.esquerda) - w(o.largura)); if (o.lado) o.lado = o.lado === "dir" ? "esq" : "dir"; });
    (q.pontos || []).forEach(function (o) { o.x = Math.round(L - w(o.x)); }); (q.canos || []).forEach(function (o) { o.x0 = L - o.x0; o.x1 = L - o.x1; });
    (q.estr || []).forEach(function (o) { if (o.pos) o.pos = o.pos === "esq" ? "dir" : "esq"; else o.lado = o.lado === "d" ? "e" : "d"; });
    if (q.pedra) { q.pedra.lado = q.pedra.lado === "d" ? "e" : "d"; ["cuba", "cook"].forEach(function (k) { if (q.pedra[k]) q.pedra[k].ref = q.pedra[k].ref === "d" ? "e" : "d"; }); }
  }
  function red(x) { return Math.abs(x - Math.round(x)) < .06 ? Math.round(x) : Math.round(x * 100) / 100; }
  /* grava no ambiente. B = desenho de antes (para os itens ficarem no lugar físico), F = foto de antes */
  function gravar(S, B, F) {
    var r = room(), i, n = N(S), dx = {};
    S = copia(S); S.W = S.W.map(function (x) { return { q: cl(x.q), id: x.id }; });
    if (B) S.W.forEach(function (x, k) { // quem teve o começo empurrado: desconta, para porta e janela não andarem
      var j = -1; B.W.forEach(function (y, m) { if (y.id === x.id && x.id) j = m; }); if (j < 0) return;
      var u = dir(S, k), a = esc(men(S.P[k], B.P[j]), u), b = esc(men(S.P[pj(S, k + 1)], B.P[pj(B, j + 1)]), u); if (Math.abs(a) < .5 || Math.abs(a - b) < .5) return;
      dx[x.id] = -a; ["aberturas", "pontos"].forEach(function (g) { (x.q[g] || []).forEach(function (o) { if (g === "aberturas") o.esquerda = Math.round(w(o.esquerda) - a); else o.x = Math.round(w(o.x) - a); }); });
      (x.q.canos || []).forEach(function (o) { o.x0 -= a; o.x1 -= a; });
      (x.q.estr || []).forEach(function (o) { if (o.pos || o.lado === "d") return; if (o.t === "viga") o.x0 = Math.max(0, w(o.x0) - a); else o.x = Math.max(0, w(o.x) - a); });
    });
    if (n > 1 && area(S) > 1) { // o lado de dentro fica à direita de quem percorre as paredes
      S.W.forEach(function (x, k) { espelha(x.q, tam(S, k)); });
      S.P = S.fechado ? [S.P[0]].concat(S.P.slice(1).reverse()) : S.P.slice().reverse(); S.W.reverse(); K.virou = true;
    } else K.virou = false;
    var hd = [], mapa = {}, novas = [];
    for (i = 0; i < n; i++) { var u = dir(S, i); hd.push(Math.atan2(u[1], u[0]) / GR); }
    for (i = 0; i < n; i++) {
      var q = S.W[i].q, id = LETRAS[i] || "P" + (i + 1), L = red(tam(S, i)), an = i || S.fechado ? ((180 + hd[i] - hd[(i + n - 1) % n]) % 360 + 360) % 360 : 90;
      if (S.W[i].id) mapa[S.W[i].id] = id; q.id = id; q.largura = String(L); q.draw = L; q.interno = Math.abs(an - Math.round(an)) < .02 ? Math.round(an) || 180 : Math.round(an * 1000) / 1000; q.altura = String(altura(q)); q.ok = true; q.aberturas = q.aberturas || []; q.pontos = q.pontos || []; q.canos = q.canos || [];
      var ct = { J: 0, P: 0 };
      q.aberturas.forEach(function (o) { o.esquerda = Math.round(Math.max(0, Math.min(L - w(o.largura), w(o.esquerda)))); if (o.vao) { delete o.tag; return; } var c = o.tipo === "porta" ? "P" : "J"; o.tag = c + ++ct[c]; });
      q.pontos.forEach(function (o) { o.x = Math.round(Math.max(0, Math.min(L, w(o.x)))); }); novas.push(q);
    }
    r.paredes = novas; r.h0 = (n ? hd[0] : 90) * GR; r.fechado = S.fechado;
    var o0 = n ? S.P[0] : [0, 0]; if (E.cam() && E.cam().c) { E.cam().c[0] += O[0] - o0[0]; E.cam().c[1] += O[1] - o0[1]; } O = o0.slice();
    levaMoveis(F, mapa); return { mapa: mapa, dx: dx };
  }
  /* os móveis ficam guardados pela letra da parede: se a letra muda, eles vão junto */
  function levaMoveis(F, mapa) {
    if (!F) return; var p = A.aa(), b = JSON.parse(F), t = {}, tx = {}; Object.keys(b.mov).forEach(function (k) { if (mapa[k]) t[mapa[k]] = b.mov[k]; }); p.paredes = t;
    if (b.tex) { Object.keys(b.tex).forEach(function (k) { if (mapa[k]) tx[mapa[k]] = b.tex[k]; }); p.texP = tx; }
    ["cuba", "coifa", "cook"].forEach(function (k) { if (/^[A-Z]\d*$/.test(b[k])) p[k] = mapa[b[k]] || ""; });
    if (b.frames) { var fr = {}; Object.keys(b.frames).forEach(function (k) { if (mapa[k]) fr[mapa[k]] = b.frames[k]; }); room().frames = fr; }
  }
  function foto() { var r = room(), p = A.aa(); return JSON.stringify({ par: r.paredes, h0: r.h0, fechado: r.fechado, altura: r.altura, esp: r.espessura, frames: r.frames || {}, mov: p.paredes || {}, tex: p.texP || null, cuba: p.cuba || "", coifa: p.coifa || "", cook: p.cook || "", O: O }); }
  function volta(F) {
    var b = JSON.parse(F), r = room(), p = A.aa(); r.paredes = b.par; r.h0 = b.h0; r.fechado = b.fechado; r.altura = b.altura; r.espessura = b.esp; r.frames = b.frames; p.paredes = b.mov; if (b.tex) p.texP = b.tex; p.cuba = b.cuba; p.coifa = b.coifa; p.cook = b.cook;
    if (E.cam() && E.cam().c) { E.cam().c[0] += O[0] - b.O[0]; E.cam().c[1] += O[1] - b.O[1]; } O = b.O.slice();
  }
  function temMovel(id) { var d = (A.aa().paredes || {})[id]; return !!d && (["balcao", "aereo", "alto"].some(function (k) { return String(d[k] || "").trim(); }) || (d.comps || []).length > 0); }

  /* ---------- salvar, desfazer ---------- */
  function fixar(F, dx) { // F: foto de antes
    etiquetas(); if (F === foto()) { E.draw(); mostra(); return; }
    pilha.push(F); if (pilha.length > 80) pilha.shift(); frente = [];
    if (dx) Object.keys(dx).forEach(function (id) { if (temMovel(id)) E.empurra(id, dx[id]); });
    K.salvar();
  }
  function etiquetas() { room().paredes.forEach(function (q) { var ct = { J: 0, P: 0 }; (q.aberturas || []).forEach(function (o) { if (o.vao) { delete o.tag; return; } var c = o.tipo === "porta" ? "P" : "J"; o.tag = c + ++ct[c]; }); }); }
  function foraDaTela(fg) { // parede fora da vista ou debaixo dos botões
    var b = E.base(), W = E.cv.clientWidth, H = E.cv.clientHeight; return E.segs().some(function (s) { return [[s.a, 0], [s.b, 0], [s.a, altura(s.w) + 100], [s.b, altura(s.w) + 100]].some(function (c) { var p = E.projetar([c[0][0], c[0][1], c[1]], b); return !p || p[0] < fg || p[0] > W - fg || p[1] < 46 + fg || p[1] > H - fg; }); });
  }
  function cabeNaTela() { if (foraDaTela(2)) enquadra(); }
  K.cabe = function () { if (!arr && E.segs().length) cabeNaTela(); };
  K.salvar = function () { A.Ea(); certo(); A.io(); E.draw(); mostra(); hist(); };
  function certo() { // a letra escolhida ainda existe?
    var l = room().paredes; if (!l.some(function (q) { return q.id === A.Ra.wid; })) A.Ra.wid = l.length ? l[l.length - 1].id : null;
    if (sel && !l.some(function (q) { return q.id === sel; })) sel = null;
    if (itSel) { var q = l.filter(function (x) { return x.id === itSel.wid; })[0]; if (!q || !(q[itSel.g] || [])[itSel.i]) itSel = null; }
    if (E.cam()) E.cam().wid = A.Ra.wid;
  }
  function anda(de, para) { if (!de.length || arr) return; para.push(foto()); volta(de.pop()); sel = itSel = null; painel = "par"; K.salvar(); enquadra(); }
  K.desfazer = function () { anda(pilha, frente); }; K.refazer = function () { anda(frente, pilha); };
  function hist() { bU.disabled = !pilha.length; bR.disabled = !frente.length; }

  /* ---------- câmera ---------- */
  function enquadra(ja) {
    var c = E.cam(), s = E.segs(), cv = E.cv; if (!c) return; var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    s.forEach(function (q) { [q.a, q.b].forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }); });
    if (!s.length) { x0 = 0; x1 = 3200; y0 = -3200; y1 = 0; }
    var asp = cv.clientWidth / Math.max(1, cv.clientHeight), tan = Math.tan((asp < 1 ? .95 : .7) / 2), d = Math.max(3000, Math.hypot(x1 - x0, y1 - y0)) * (room().fechado ? 1 : 1.25), alvo = { c: [(x0 + x1) / 2, (y0 + y1) / 2, s.length ? 1000 : 0], yaw: c.yaw, pitch: Math.max(.72, c.pitch), dist: d / 2 / (tan * Math.min(1, asp)) + (s.length ? 3300 : 1500) };
    if (!s.length || ja === 2) { alvo.yaw = -Math.PI / 2 + .32; alvo.pitch = .85; }
    if (s.length) { // chega o mais perto possível sem cortar nada
      var g0 = { c: c.c, yaw: c.yaw, pitch: c.pitch, dist: c.dist }; c.yaw = alvo.yaw; c.pitch = alvo.pitch; c.dist = 2600; var tb = 46 / Math.max(120, cv.clientHeight);
      for (var k = 0; k < 40; k++) { c.c = [alvo.c[0], alvo.c[1], alvo.c[2]]; c.c[2] = 900 + c.dist * tan * tb; if (!foraDaTela(14)) break; c.dist *= 1.06; }
      alvo.c = c.c; alvo.dist = c.dist; c.c = g0.c; c.yaw = g0.yaw; c.pitch = g0.pitch; c.dist = g0.dist;
    }
    E.irPara(alvo, ja);
  }
  K.camera = function () { enquadra(2); };

  /* ---------- toque: onde o dedo bateu ---------- */
  function noPiso(ev) { var r = E.raio(ev); if (r.d[2] > -.02) return null; var t = -r.o[2] / r.d[2]; if (t > 60000) return null; return [r.o[0] + r.d[0] * t + O[0], r.o[1] + r.d[1] * t + O[1]]; }
  function local(p) { return [p[0] - O[0], p[1] - O[1], 0]; }
  function bolas() { // pontos que dá para puxar
    var S = ler(), n = N(S), l = [], i;
    if (!n) return l;
    if (!S.fechado) { l.push({ t: "novo", ini: 1, p: S.P[0] }); l.push({ t: "novo", p: S.P[n] }); }
    if (sel) for (i = 0; i < n; i++) if (S.W[i].id === sel) {
      var e = pj(S, i + 1), fI = !S.fechado && i === 0, fE = !S.fechado && i === n - 1;
      if (!fI) l.push({ t: "ponta", i: i, ini: 1, p: S.P[i] }); if (!fE) l.push({ t: "ponta", i: i, p: S.P[e] });
      if (n > 1) l.push({ t: "lado", i: i, p: [(S.P[i][0] + S.P[e][0]) / 2, (S.P[i][1] + S.P[e][1]) / 2] });
    }
    return l;
  }
  function pega(ev) {
    var q = E.cv.getBoundingClientRect(), b = E.base(), m = null; bolas().forEach(function (o) { var p = E.projetar(local(o.p), b); if (!p) return; var d = Math.hypot(p[0] + q.left - ev.clientX, p[1] + q.top - ev.clientY); if (d < (ev.pointerType === "mouse" ? 20 : 32) && (!m || d < m.d - 1)) m = { d: d, o: o }; }); return m && m.o;
  }
  function itemEm(ev) {
    var a = E.naParede(ev); if (!a) return null; var fo = ev.pointerType === "mouse" ? 25 : 70, best = null;
    todos(a.s.w, a.s.len).forEach(function (t) { var c = t.c, dx = Math.max(c.x0 - a.x, a.x - c.x1, 0), dz = Math.max(c.z0 - a.z, a.z - c.z1, 0), d = Math.hypot(dx, dz); if (d > fo) return; var pr = d * 100 + (c.x1 - c.x0) * (c.z1 - c.z0) / 1e5; if (!best || pr < best.pr) best = { pr: pr, wid: a.s.w.id, g: t.g, i: t.i, off: [a.x - c.x0, a.z - c.z0] }; });
    return best;
  }
  function paredeEm(ev) {
    var a = E.naParede(ev); if (a && a.x > -60 && a.x < a.s.len + 60 && a.z < altura(a.s.w) + 60) return a.s.w.id;
    var p = noPiso(ev), m = null; if (!p) return null; E.segs().forEach(function (s) { var v = [p[0] - O[0] - s.a[0], p[1] - O[1] - s.a[1]], x = v[0] * s.u[0] + v[1] * s.u[1], d = v[0] * s.n[0] + v[1] * s.n[1]; if (x > -100 && x < s.len + 100 && d > -250 && d < 450 && (!m || Math.abs(d) < m.d)) m = { d: Math.abs(d), id: s.w.id }; }); return m && m.id;
  }

  /* ---------- arrastar paredes ---------- */
  function passo(x) { return Math.round(x / 10) * 10; }
  K.down = function (ev, dedo) { // devolve true quando o dedo pegou alguma coisa
    if (ev.button > 0) return false; var o = pega(ev);
    if (!o && !room().paredes.length) { if (painel !== "par") return false; var p = noPiso(ev); if (!p) return false; o = { t: "primeira", p: p.map(function (v) { return Math.round(v / 100) * 100; }) }; }
    if (o) { arr = { k: "par", o: o, F: foto(), S: ler(), x: ev.clientX, y: ev.clientY, p0: noPiso(ev) }; return true; }
    var it = itemEm(ev); if (it && dedo && !(itSel && itSel.wid === it.wid && itSel.g === it.g && itSel.i === it.i)) return false; // com o dedo: toque para escolher, depois arraste
    if (it) { arr = { k: "item", de: it, F: foto(), x: ev.clientX, y: ev.clientY }; return true; }
    return false;
  };
  K.pegarNovo = function (k, ev) { arr = { k: "item", novo: k, F: foto(), on: true, x: ev.clientX, y: ev.clientY }; sel = itSel = null; K.move(ev); };
  var manual = false; // no celular o painel só abre quando a pessoa pede
  K.escolhido = function () { if (arr) return ""; var it = alvoItem(); return it ? nome(it.t.g, it.t.o) : sel ? "Parede " + sel : ""; };
  K.configurar = function () { manual = true; mostra(); };
  function tiraItem(q, g, i) { var F = foto(); q[g].splice(i, 1); itSel = null; sel = null; manual = false; painel = "itens"; fixar(F); if (E.cel()) { E.lado.hidden = true; E.marcar(); } A.Ga("Excluído. Dá para desfazer."); }
  K.excluir = function () { var it = alvoItem(); if (it) tiraItem(it.s.w, itSel.g, itSel.i); else if (sel) apagar(sel); };
  K.arrastando = function () { return !!arr; };
  var fila = 0, ult = null;
  K.move = function (ev) {
    if (!arr) return; if (!arr.on) { if (Math.hypot(ev.clientX - arr.x, ev.clientY - arr.y) < 7) return; arr.on = true; try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} }
    ult = { clientX: ev.clientX, clientY: ev.clientY, pointerType: ev.pointerType }; if (!fila) fila = requestAnimationFrame(function () { fila = 0; if (arr && ult) faz(ult); });
  };
  function faz(ev) { if (arr.k === "par") fazPar(ev); else fazItem(ev); }
  function ang(d) { return Math.atan2(d[1], d[0]) / GR; }
  function snapAng(d, ref) { // direção do dedo -> direção da parede
    var a = ang(d), k = livre ? 1 : 90, r = Math.round((a - ref) / k) * k; if (livre) [0, 45, 90, 135, 180, 225, 270, 315, -45, -90, -135, -180].forEach(function (q) { if (Math.abs(a - ref - q) < 4) r = q; }); return (ref + r) * GR;
  }
  function fazPar(ev) {
    var o = arr.o, p = noPiso(ev); if (!p) return; var S = copia(arr.S), n = N(S), txt = "", ok = true, i, fechou = false;
    if (o.t === "primeira" || o.t === "novo") {
      var P = o.p, d = men(p, P), ref = n ? ang(dir(S, o.ini ? 0 : n - 1)) : 0, h = snapAng(d, ref), u = [Math.cos(h), Math.sin(h)], L = Math.max(0, passo(esc(d, u))), fim, alvo = n ? (o.ini ? S.P[n] : S.P[0]) : null, guia = "";
      if (n) { var v = o.ini ? mais([0, 0], dir(S, 0), 1) : mais([0, 0], dir(S, n - 1), -1); if (esc(u, v) > .97) L = 0; } // não volta por cima da própria parede
      if (n > 1) { var q = esc(men(alvo, P), u), f2 = Math.abs(cr(men(alvo, P), u)); if (Math.abs(L - q) < 160 && q > MINP) { L = q; if (f2 < 60 || livre && f2 < 250) fechou = true; else guia = " · alinhou com o começo"; } if (!fechou && livre && Math.hypot(p[0] - alvo[0], p[1] - alvo[1]) < 250) fechou = true; }
      if (L < MINP && !fechou) { volta(arr.F); arr.pronto = null; E.montar(); E.pintar(); tag(ev, "Puxe para criar a parede", false); return; }
      fim = fechou ? alvo : mais(P, u, L); var nova = { q: { aberturas: [], pontos: [], canos: [] }, id: "" };
      if (!n) { S.P = [P, fim]; S.W = [nova]; } else if (fechou) { if (o.ini) { S.W.unshift(nova); S.P = [S.P[n]].concat(S.P.slice(0, n)); } else { S.W.push(nova); } S.fechado = true; }
      else if (o.ini) { S.P.unshift(fim); S.W.unshift(nova); } else { S.P.push(fim); S.W.push(nova); }
      i = o.ini ? 0 : N(S) - 1; txt = fechou ? "Solte para fechar o ambiente · " + mm(tam(S, i)) + " mm" : mm(tam(S, i)) + " mm" + guia; arr.nova = i;
    } else {
      i = o.i; var de = men(p, arr.p0 || p), uu = dir(S, i);
      if (o.t === "lado") { var nn = [-uu[1], uu[0]], k = passo(esc(de, nn)); ok = desloca(S, i, [nn[0] * k, nn[1] * k]); var j = viz(S, i, -1), j2 = viz(S, i, 1); if (ok) txt = [j, j2].filter(function (z, y) { return z >= 0 && (y === 0 || z !== j); }).map(function (z) { return S.W[z].id + " " + mm(tam(S, z)); }).join(" · ") + " mm"; }
      else if (livre) { var e = o.ini ? i : pj(S, i + 1); S.P[e] = [passo(S.P[e][0] + de[0]), passo(S.P[e][1] + de[1])]; txt = "Parede " + S.W[i].id + " · " + mm(tam(S, i)) + " mm"; }
      else { var L1 = passo(tam(arr.S, i) + esc(de, uu) * (o.ini ? -1 : 1)); ok = L1 >= MINP && comprimento(S, i, L1, o.ini); txt = "Parede " + S.W[i].id + " · " + mm(L1) + " mm"; }
      if (!vale(S, arr.S)) ok = false;
    }
    if (ok && N(S) > 3 && cruzam(S)) { ok = false; txt = "As paredes se cruzam"; }
    if (ok) { volta(arr.F); var g = gravar(S, arr.S, arr.F); arr.pronto = { dx: g.dx, mapa: g.mapa, nova: arr.nova != null ? (K.virou ? N(S) - 1 - arr.nova : arr.nova) : null, fechou: fechou }; arr.vivo = arr.pronto.nova != null ? room().paredes[arr.pronto.nova].id : g.mapa[S.W[i].id]; }
    else if (!txt || !/cruzam/.test(txt)) txt = "Não dá para encolher mais";
    E.montar(); E.pintar(); tag(ev, txt, !ok);
  }
  function cruzam(S) { // parede atravessando outra
    var n = N(S); for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) { if (viz(S, i, 1) === j || viz(S, j, 1) === i) continue; var a = S.P[i], b = S.P[pj(S, i + 1)], c = S.P[j], d = S.P[pj(S, j + 1)], e = function (p, q, r) { return cr(men(q, p), men(r, p)); }; if (e(a, b, c) * e(a, b, d) < -1 && e(c, d, a) * e(c, d, b) < -1) return true; } return false;
  }
  function tag(ev, t, ruim) { E.tag(ev, t, ruim); }

  /* ---------- arrastar porta, janela, pontos ---------- */
  function ima(x, alvos, t) { var r = x, m = t; alvos.forEach(function (a) { var d = Math.abs(a - x); if (d < m) { m = d; r = a; } }); return r; }
  function fazItem(ev) {
    var F = arr.F, b, g, o, off, a, txt, ruim = false; volta(F);
    if (arr.novo) { b = novoItem(arr.novo); g = b.g; o = b.o; } else { var q0 = parede(arr.de.wid); g = arr.de.g; o = q0[g].splice(arr.de.i, 1)[0]; if (arr.tam == null) arr.tam = 1; }
    a = E.naParede(ev); arr.pronto = null;
    if (E.noLixo(ev) && !arr.novo) { arr.pronto = { tirar: 1 }; txt = "Solte para excluir"; ruim = true; }
    else if (!a) { volta(F); txt = nome(g, o) + " · leve até uma parede"; }
    else {
      var q = parede(a.s.w.id), L = a.s.len, H = altura(q); if (g === "estr" && o.t === "viga" && arr.novo) { o.x0 = 0; o.comp = Math.round(L); o.fundo = H - 300; }
      var c = cx(q, L, g, o), lw = c.x1 - c.x0, lh = c.z1 - c.z0; off = arr.novo ? [lw / 2, lh / 2] : arr.de.off;
      if (lw > L + 1) { volta(F); txt = nome(g, o) + " não cabe na parede " + q.id; ruim = true; }
      else {
        var x = Math.max(0, Math.min(L - lw, passo(a.x - off[0]))), z = Math.max(0, Math.min(H - lh, passo(a.z - off[1]))), viz2 = todos(q, L), xs = [(L - lw) / 2, 0, L - lw], zs = [];
        viz2.forEach(function (t) { if (t.g !== g) return; xs.push((t.c.x0 + t.c.x1 - lw) / 2); zs.push((t.c.z0 + t.c.z1 - lh) / 2); if (g === "aberturas") zs.push(t.c.z1 - lh); });
        if (g === "pontos") [300, 600, 1100, 1300, 2100].forEach(function (y) { zs.push(y - lh / 2); }); else [900, 1000, 1100].forEach(function (y) { zs.push(y); });
        x = ima(x, xs, 45); z = ima(z, zs, 35); poe(q, L, g, o, x, doPiso(g, o) ? (g === "aberturas" ? w(o.peitoril) : null) : z);
        (q[g] || (q[g] = [])).push(o); var com = bate(q, L, g, o); ruim = !!com; arr.pronto = { wid: q.id, g: g, i: q[g].length - 1, com: com }; arr.vivo = null;
        txt = com ? "Em cima de: " + nome(com.g, com.o).toLowerCase() : nome(g, o) + " · parede " + q.id; if (A.Ra.wid !== q.id) { A.Ra.wid = q.id; E.cam().wid = q.id; A.io(); }
      }
    }
    E.montar(); E.pintar(); tag(ev, txt, ruim);
  }
  function parede(id) { return room().paredes.filter(function (q) { return q.id === id; })[0]; }
  K.up = function (ev, cancela) {
    if (!arr) return; if (fila) { cancelAnimationFrame(fila); fila = 0; } var a = arr;
    if (!a.on) { arr = null; E.semTag(); if (!cancela) K.tap(ev, a); return; }
    if (!cancela) faz({ clientX: ev.clientX, clientY: ev.clientY, pointerType: ev.pointerType }); var r = a.pronto; arr = null; E.semTag();
    manual = false; if (cancela || !r) { volta(a.F); E.draw(); mostra(); return; }
    if (a.k === "par") {
      if (r.nova != null) { var q = room().paredes[r.nova]; sel = null; itSel = null; A.Ra.wid = q.id; painel = "par"; digito = null; fixar(a.F, r.dx); enquadra(); if (r.fechou) A.Ga("Ambiente fechado. Toque em uma parede para acertar a medida, ou arraste portas e janelas."); }
      else { sel = sel && r.mapa[sel] || sel; fixar(a.F, r.dx); cabeNaTela(); } return;
    }
    if (r.tirar) { itSel = null; painel = "itens"; fixar(a.F); A.Ga("Excluído. Dá para desfazer."); return; }
    if (r.com) { volta(a.F); E.draw(); mostra(); A.Ga("Não coloquei: ficaria em cima de " + nome(r.com.g, r.com.o).toLowerCase() + "."); return; }
    itSel = { wid: r.wid, g: r.g, i: r.i }; sel = null; painel = "item"; fixar(a.F);
  };
  // toque na medida escrita da parede: abre o campo do comprimento para digitar
  var rots = [];
  function rotuloEm(ev) {
    var q = E.cv.getBoundingClientRect(), x = ev.clientX - q.left, y = ev.clientY - q.top, dedo = ev.pointerType !== "mouse", m = null;
    rots.forEach(function (o) { var dx = Math.abs(x - o.r[0]) - o.r[2], dy = Math.abs(y - o.r[1]) - o.r[3]; if (dx > (dedo ? 8 : 2) || dy > (dedo ? 12 : 2)) return; var d = Math.hypot(x - o.r[0], y - o.r[1]); if (!m || d < m.d) m = { d: d, id: o.id }; });
    return m && m.id;
  }
  function digitar(id) {
    itSel = null; sel = id; painel = "parede"; manual = true; A.Ra.wid = id; A.io(); if (E.oculta(id)) { E.cam().wid = id; E.vista("iso"); } E.cam().wid = id; mostra(); E.pintar();
    function foca() { var i = E.pn.querySelector('input[data-k="comp"]'); if (i && document.activeElement !== i) { i.focus(); i.select(); } }
    foca(); var fim = function () { document.removeEventListener("click", fim, true); foca(); }; document.addEventListener("click", fim, true); setTimeout(function () { document.removeEventListener("click", fim, true); }, 400); // o clique que vem depois do toque tirava o cursor do campo
  }
  K.tap = function (ev, a) {
    var et = rotuloEm(ev); if (et) { digitar(et); return; }
    if (a && a.k === "par" && a.o.t === "primeira") { A.Ga("Arraste o dedo no piso para puxar a primeira parede."); return; }
    manual = false; var it = a && a.k === "item" ? a.de : itemEm(ev);
    if (it) { itSel = { wid: it.wid, g: it.g, i: it.i }; sel = null; painel = "item"; }
    else { var id = paredeEm(ev); itSel = null; sel = id; painel = id ? "parede" : room().paredes.length ? (painel === "itens" ? "itens" : "par") : "par"; if (id) { A.Ra.wid = id; A.io(); if (E.oculta(id)) { E.cam().wid = id; E.vista("iso"); } } }
    E.cam().wid = A.Ra.wid; mostra(); E.pintar();
  };
  K.escolher = function (id) { manual = false; sel = id; itSel = null; painel = "parede"; mostra(); };

  /* ---------- pintar por cima do 3D ---------- */
  K.pintar = function (b, hid) {
    var L = [], i, c = E.cam().c, x0 = Math.round((c[0] + O[0]) / 500) * 500 - O[0], y0 = Math.round((c[1] + O[1]) / 500) * 500 - O[1];
    for (i = -14; i <= 14; i++) L.push(x0 + i * 500, y0 - 7000, -60, x0 + i * 500, y0 + 7000, -60, x0 - 7000, y0 + i * 500, -60, x0 + 7000, y0 + i * 500, -60);
    E.solto(new Float32Array(L), [.6, .67, .71], .6, E.LINES);
    E.segs().forEach(function (s) {
      var on = s.w.id === sel || arr && arr.vivo === s.w.id;
      if (hid[s.w.id]) { E.solto(E.caixaTri(s, 0, s.len, 0, 140, -(w(room().espessura) || 150), 0), on ? VERDE : [.45, .5, .55], on ? .6 : .35); return; }
      if (on) E.solto(E.caixaTri(s, 0, s.len, 0, altura(s.w), -4, 4), VERDE, .22);
    });
    var it = alvoItem(); if (it) { var k = it.t.c, av = it.t.g === "estr" ? w(it.t.o.av) || 300 : 6; E.solto(E.caixaTri(it.s, k.x0 - 12, k.x1 + 12, Math.max(0, k.z0 - 12), k.z1 + 12, -8, av + 8), arr && arr.pronto && arr.pronto.com ? VERM : VERDE, .34); }
  };
  function alvoItem() { var r = arr && arr.k === "item" ? (arr.pronto && arr.pronto.wid ? arr.pronto : null) : itSel; if (!r) return null; var s = E.segs().filter(function (q) { return q.w.id === r.wid; })[0], o = s && (s.w[r.g] || [])[r.i]; return o ? { s: s, t: { g: r.g, o: o, c: cx(s.w, s.len, r.g, o) } } : null; }
  K.legendas = function (g, b, hid, pil) {
    var P = function (s, x, d, z) { return E.projetar(E.ponto(s, x, d, z), b); };
    function cota(s, x0, z0, x1, z1) {
      var p = P(s, x0, 6, z0), q = P(s, x1, 6, z1); if (!p || !q || Math.hypot(x1 - x0, z1 - z0) < 1) return; g.strokeStyle = g.fillStyle = LAR; g.lineWidth = 2; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke();
      [p, q].forEach(function (k) { g.beginPath(); g.arc(k[0], k[1], 3.2, 0, 7); g.fill(); }); if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 13) pil(mm(Math.hypot(x1 - x0, z1 - z0)), [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - (z0 === z1 ? 13 : 0)], LAR, 12);
    }
    var it = alvoItem(), tq = E.cel() ? 14 : 12; rots = [];
    E.segs().forEach(function (s) { var on = s.w.id === sel || arr && arr.vivo === s.w.id; if (it && it.s === s && !on) return; var rt = pil(s.w.id + " · " + mm(s.len), hid[s.w.id] ? P(s, s.len / 2, 0, 70) : P(s, s.len / 2, 0, altura(s.w) + (on ? 130 : 90)), on ? "#0e7c86" : "rgba(70,80,90,.85)", on ? 15 : tq); if (rt) rots.push({ id: s.w.id, r: rt }); });
    if (it) { var c = it.t.c, s = it.s, m = (Math.max(0, c.z0) + c.z1) / 2; cota(s, 0, m, c.x0, m); cota(s, c.x1, m, s.len, m); if (c.z0 > 1) cota(s, (c.x0 + c.x1) / 2, 0, (c.x0 + c.x1) / 2, c.z0); pil(it.t.g === "pontos" && w(it.t.o.d) && !w(it.t.o.w) ? nome(it.t.g, it.t.o) : mm(c.x1 - c.x0) + " × " + mm(c.z1 - c.z0), P(s, (c.x0 + c.x1) / 2, 6, c.z1 + 110), "#0e7c86", 13); }
    if (arr && arr.k === "item") return;
    if (!arr) bolas().forEach(function (o) {
      var p = E.projetar(local(o.p), b); if (!p) return; var R = o.t === "novo" ? 13 : 11; g.beginPath(); g.arc(p[0], p[1], R, 0, 7); g.fillStyle = o.t === "novo" ? "#0e7c86" : "#fff"; g.fill(); g.lineWidth = 3; g.strokeStyle = o.t === "novo" ? "#fff" : "#0e7c86"; g.stroke();
      g.strokeStyle = o.t === "novo" ? "#fff" : "#0e7c86"; g.lineWidth = 2.4; g.beginPath();
      if (o.t === "novo") { g.moveTo(p[0] - 5.5, p[1]); g.lineTo(p[0] + 5.5, p[1]); g.moveTo(p[0], p[1] - 5.5); g.lineTo(p[0], p[1] + 5.5); g.stroke(); }
      else { // seta mostrando para onde puxar
        var S = ler(), u = dir(S, o.i), v = o.t === "lado" ? [-u[1], u[0]] : u, q1 = E.projetar(local(mais(o.p, v, 200)), b); if (livre && o.t === "ponta") { g.arc(p[0], p[1], 3, 0, 7); g.stroke(); return; } if (!q1) return; var d = [q1[0] - p[0], q1[1] - p[1]], l = Math.hypot(d[0], d[1]) || 1; d = [d[0] / l * 5.5, d[1] / l * 5.5];
        g.moveTo(p[0] - d[0], p[1] - d[1]); g.lineTo(p[0] + d[0], p[1] + d[1]); [1, -1].forEach(function (z) { var e = [p[0] + d[0] * z, p[1] + d[1] * z]; g.moveTo(e[0] - d[0] * z * .7 + d[1] * .6, e[1] - d[1] * z * .7 - d[0] * .6); g.lineTo(e[0], e[1]); g.lineTo(e[0] - d[0] * z * .7 - d[1] * .6, e[1] - d[1] * z * .7 + d[0] * .6); }); g.stroke();
      }
    });
  };

  /* ---------- barra e painel ---------- */
  var IC = { par: '<path d="M3 20V8l9-4 9 4v12M3 8l9 4 9-4M12 12v9"/>', itens: '<path d="M4 3h7v18H4zM9 12h.5M14 6h7v7h-7zM17.500 6v7"/>', aj: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', mais: '<path d="M5 12h.5M12 12h.5M19 12h.5"/><circle cx="12" cy="12" r="9"/>', undo: '<path d="M8 5L4 9l4 4"/><path d="M4 9h10a5 5 0 0 1 0 10h-3"/>', redo: '<path d="M16 5l4 4-4 4"/><path d="M20 9H10a5 5 0 0 0 0 10h3"/>' };
  var barra = f("div", "d3-tools"), bt = {}, bU, bR; barra.setAttribute("role", "toolbar"); barra.setAttribute("aria-label", "Ferramentas do ambiente"); K.barra = barra;
  function bot(k, t, fn, c) { var b = f("button", "d3-t" + (c || "")); b.type = "button"; b.dataset.t = "amb-" + k; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + "</svg>"; b.appendChild(f("span", "", t)); b.addEventListener("click", fn); barra.appendChild(b); return b; }
  [["par", "Paredes"], ["itens", "Portas e pontos"], ["aj", "Ajustes"], ["mais", "Mais"]].forEach(function (x) { bt[x[0]] = bot(x[0], x[1], function () { manual = false; if (painel === x[0] && !E.lado.hidden && E.cel()) E.lado.hidden = true; else E.lado.hidden = false; sel = itSel = null; painel = x[0]; mostra(); E.pintar(); }); });
  bU = bot("undo", "Desfazer", K.desfazer, " sep"); bR = bot("redo", "Refazer", K.refazer); bU.disabled = bR.disabled = true;
  function nota(b, t, c) { b.appendChild(f("p", "rm-note" + (c ? " " + c : ""), t)); }
  function num(b, t, v, fn, st, k) {
    b.appendChild(f("span", "rm-ang-t", t)); var row = f("div", "d3-w"), i = document.createElement("input"); i.className = "rm-in"; i.type = "text"; i.inputMode = "decimal"; i.value = String(Math.round(v * 10) / 10).replace(".", ","); i.setAttribute("aria-label", t); if (k) i.dataset.k = k;
    function vai(x) { if (Math.abs(x - v) > .04) fn(x); } i.addEventListener("focus", function () { i.select(); }); i.addEventListener("change", function () { vai(w(i.value)); }); i.addEventListener("keydown", function (e) { if (e.key === "Enter") i.blur(); });
    var m = A.ma("−", "", function () { vai(Math.round(v) - st); }), p = A.ma("+", "", function () { vai(Math.round(v) + st); }); m.setAttribute("aria-label", "Diminuir " + t); p.setAttribute("aria-label", "Aumentar " + t); row.appendChild(m); row.appendChild(i); row.appendChild(p); b.appendChild(row);
  }
  function txt(b, t, v, fn, ph) { b.appendChild(f("span", "rm-ang-t", t)); var i = document.createElement("input"); i.className = "rm-in"; i.type = "text"; i.value = v || ""; i.placeholder = ph || ""; i.setAttribute("aria-label", t); i.addEventListener("change", function () { fn(i.value.trim()); }); var l = f("div", "c3-tx"); l.appendChild(i); b.appendChild(l); }
  function esc2(b, t, l, v, fn) { b.appendChild(f("span", "rm-ang-t", t)); b.appendChild(A.ee(l.map(function (x) { return { k: x[0], n: x[1] }; }), v, fn)); }
  function linha(b) { var r = f("div", "row"); [].slice.call(arguments, 1).forEach(function (x) { if (x) r.appendChild(x); }); b.appendChild(r); }
  function mudaPar(fn, aviso) { var F = foto(), S = ler(), B = copia(S), ok = fn(S); if (ok === false || !vale(S, null) || N(S) > 3 && cruzam(S)) { volta(F); mostra(); A.Ga(aviso || "Não dá com essa medida: outra parede ficaria sem espaço."); return false; } var g = gravar(S, B, F); if (sel) sel = g.mapa[sel] || sel; fixar(F, g.dx); cabeNaTela(); return true; }
  function idx(S, id) { for (var i = 0; i < N(S); i++) if (S.W[i].id === id) return i; return -1; }
  function mostra() {
    if (!K.on) return; var b = E.pn, rol = b.scrollTop, r = room(), n = r.paredes.length, tit; b.textContent = ""; certo();
    if (painel === "parede" && !sel) painel = "par"; if (painel === "item" && !itSel) painel = "itens";
    Object.keys(bt).forEach(function (k) { bt[k].setAttribute("aria-pressed", k === painel || k === "par" && painel === "parede" || k === "itens" && painel === "item"); }); hist();
    if (painel === "par") { tit = "Paredes"; pPar(b, r, n); } else if (painel === "parede") { tit = "Parede " + sel; pParede(b, r, n); } else if (painel === "itens") { tit = "Portas e pontos"; pItens(b, n); } else if (painel === "item") { var it = alvoItem(); tit = nome(it.t.g, it.t.o); pItem(b, it); } else if (painel === "aj") { tit = "Ajustes"; pAj(b, r); } else { tit = "Mais"; pMais(b, n); }
    if (E.cel() && (painel === "item" || painel === "parede")) E.lado.hidden = !manual;
    var sq = parede(A.Ra.wid), tt = document.getElementById("dkTitle"); tt.textContent = sq ? "Parede " + sq.id + " · " + mm(w(sq.largura)) + " mm" : ""; E.titulo(tit); E.lado.classList.toggle("mods", painel === "itens" || painel === "par"); if (mostra.ant === painel + (sel || "")) b.scrollTop = rol; else b.scrollTop = 0; mostra.ant = painel + (sel || "");
  }
  K.mostra = mostra;
  function modoAng(b) { b.appendChild(A.ee([{ k: "r", n: "Reta 90°" }, { k: "l", n: "Ângulo livre" }], livre ? "l" : "r", function (k) { livre = k === "l"; mostra(); E.pintar(); })); }
  function pPar(b, r, n) {
    if (!n) {
      nota(b, "Arraste o dedo no piso para puxar a primeira parede. Ou comece por uma sala pronta e depois mude as medidas:"); linha(b, A.ma("Sala retangular", "primary", function () { pronta([[0, 0], [3500, 0], [3500, -3000], [0, -3000]]); }), A.ma("Sala em L", "", function () { pronta([[0, 0], [4500, 0], [4500, -2500], [2500, -2500], [2500, -4000], [0, -4000]]); })); return;
    }
    nota(b, "Para mudar o comprimento, toque na medida escrita no desenho.");
    if (!r.fechado) { nota(b, "Puxe a bolinha + para criar a próxima parede. Encoste no começo para fechar."); modoAng(b); linha(b, A.ma("+ Parede de 2.000", "", function () { acrescenta(2000); }), n > 1 ? A.ma("Fechar ambiente", "primary", fechar) : null); }
    else { nota(b, "Ambiente fechado. Toque em uma parede para mudar a medida."); }
    if (r.fechado) linha(b, A.ma("Portas e pontos", "", function () { painel = "itens"; mostra(); }), A.ma("Projetar móveis", "primary", K.concluir));
  }
  function pronta(P) { var F = foto(); O = [0, 0]; gravar({ P: P, W: P.map(function () { return { q: {}, id: "" }; }), fechado: true }, null, F); A.Ra.wid = "A"; fixar(F); enquadra(2); A.Ga("Toque em uma parede para acertar a medida."); }
  function acrescenta(L) { var g = mudaPar(function (S) { var n = N(S), u = dir(S, n - 1), v = [u[1], -u[0]]; S.P.push(mais(S.P[n], v, L)); S.W.push({ q: {}, id: "" }); }, "Não cabe: a parede nova cruzaria outra. Puxe a bolinha para o outro lado."); if (g) { sel = room().paredes[room().paredes.length - 1].id; painel = "parede"; A.Ra.wid = sel; mostra(); enquadra(); } }
  function fechar() {
    if (mudaPar(function (S) { var n = N(S), a = S.P[n], c = S.P[0], d = Math.hypot(a[0] - c[0], a[1] - c[1]); if (d < 60) { if (n < 3) return false; S.P.pop(); } else { S.W.push({ q: {}, id: "" }); if (d < MINP) return false; } S.fechado = true; }, "Assim as paredes se cruzariam. Crie mais uma parede antes de fechar.")) { enquadra(); A.Ga("Ambiente fechado. Se uma parede ficou torta, toque nela e acerte a medida."); }
  }
  function pParede(b, r, n) {
    var S = ler(), i = idx(S, sel), L = tam(S, i), q = parede(sel), id = sel;
    num(b, "Comprimento (mm)", L, function (x) { mudaPar(function (s) { return x >= MINP && comprimento(s, i, x); }); }, 50, "comp");
    num(b, "Altura (mm)", altura(q), function (x) { if (x < 300) { mostra(); return; } var F = foto(); parede(id).altura = String(Math.round(x)); parede(id).altAuto = false; fixar(F); }, 50);
    if (i > 0 || S.fechado) {
      if (S.fechado) nota(b, "Ângulo com a parede " + S.W[viz(S, i, -1)].id + ": " + String(Math.round(w(q.interno) * 10) / 10).replace(".", ",") + "°. Para mudar, escolha \"Ângulo livre\" e puxe a ponta.");
      else num(b, "Ângulo com a parede " + S.W[i - 1].id + " (graus)", w(q.interno) || 90, function (x) { mudaPar(function (s) { if (x < 20 || x > 340) return false; var a = -(w(q.interno) - x) * GR, c = Math.cos(a), t = Math.sin(a), o = s.P[i]; for (var k = i + 1; k < s.P.length; k++) { var d = men(s.P[k], o); s.P[k] = [o[0] + d[0] * c - d[1] * t, o[1] + d[0] * t + d[1] * c]; } }, "Com esse ângulo as paredes se cruzam."); }, 5);
    }
    b.appendChild(f("span", "rm-ang-t", "Puxar a ponta")); modoAng(b);
    var l = todos(q, L); if (l.length) { b.appendChild(f("span", "rm-ang-t", "Nesta parede")); l.forEach(function (t) { b.appendChild(A.ma(nome(t.g, t.o) + " · " + mm(t.c.x0) + " da esquerda", "", function () { itSel = { wid: id, g: t.g, i: t.i }; sel = null; painel = "item"; mostra(); E.pintar(); })); }); }
    linha(b, A.ma("Dividir ao meio", "", function () { dividir(id); }), A.ma("Apagar parede", "dk-del", function () { apagar(id); })); linha(b, A.ma("+ Porta, janela, ponto", "", function () { painel = "itens"; sel = null; mostra(); E.pintar(); }), A.ma("Pronto", "primary", function () { sel = null; painel = "par"; mostra(); E.pintar(); }));
  }
  function dividir(id) {
    if (temMovel(id)) { A.Ga("A parede " + id + " tem móveis. Tire os móveis antes de dividir."); return; }
    mudaPar(function (S) {
      var i = idx(S, id), L = tam(S, i), m = mais(S.P[i], dir(S, i), Math.round(L / 2)), h = Math.round(L / 2), x = S.W[i], q2 = cl(x.q); if (L < 400) return false;
      ["aberturas", "pontos", "estr"].forEach(function (g) { var de = [], ir = []; (x.q[g] || []).forEach(function (o) { var c = cx(x.q, L, g, o); if ((c.x0 + c.x1) / 2 < h) { poe(x.q, L, g, o, Math.min(c.x0, Math.max(0, h - (c.x1 - c.x0))), null); de.push(o); } else { poe(x.q, L, g, o, Math.max(0, c.x0 - h), null); ir.push(o); } }); x.q[g] = de; q2[g] = ir; }); q2.canos = []; delete q2.pedra;
      S.P.splice(i + 1, 0, m); S.W.splice(i + 1, 0, { q: q2, id: "" });
    }, "Parede curta demais para dividir.");
  }
  function apagar(id) {
    var S = ler(), i = idx(S, id), n = N(S); if (!S.fechado && i > 0 && i < n - 1) { A.Ga("Apague primeiro as paredes das pontas."); return; }
    function vai() { sel = null; painel = "par"; mudaPar(function (s) { if (s.fechado) { var P = [], W = []; for (var k = 1; k <= n; k++) { P.push(s.P[(i + k) % n]); if (k < n) W.push(s.W[(i + k) % n]); } s.P = P; s.W = W; s.fechado = false; } else if (i === 0) { s.P.shift(); s.W.shift(); if (n === 1) s.P = []; } else { s.P.pop(); s.W.pop(); } }); enquadra(); }
    var l = todos(parede(id), tam(S, i)).length, m = temMovel(id); if (l || m) window.__masAsk("Apagar a parede " + id + "?", "Vão junto " + [m ? "os móveis" : "", l ? "as portas, janelas e pontos" : ""].filter(Boolean).join(" e ") + " dela. Dá para desfazer.", [["Apagar", "primary", vai]]); else vai();
  }
  function pItens(b, n) {
    if (!n) { nota(b, "Crie as paredes primeiro. Depois arraste portas e janelas para elas."); return; }
    nota(b, "Arraste para a parede. Um toque coloca na parede " + A.Ra.wid + "."); var s = f("div", "dk-strip c3-strip"); Object.keys(ITENS).forEach(function (k) { var t = f("button", "dk-th"); t.type = "button"; t.dataset.it = k; t.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" class="cp-ic">' + ITENS[k].ic + "</svg>"; t.appendChild(f("span", "", ITENS[k].n)); E.puxar(t, function (ev) { K.pegarNovo(k, ev); }, function () { noMeio(k); }); s.appendChild(t); }); b.appendChild(s);
    var lst = f("div", "c3-lst"); E.segs().forEach(function (sg) { todos(sg.w, sg.len).forEach(function (t) { // o que já foi colocado: escolher ou excluir direto, mesmo quando está repetido no mesmo lugar
      var d = f("div"), n1 = nome(t.g, t.o), x = A.ma("Excluir", "dk-del", function () { tiraItem(parede(sg.w.id), t.g, t.i); }); x.setAttribute("aria-label", "Excluir " + n1.toLowerCase() + " da parede " + sg.w.id);
      d.appendChild(A.ma(n1 + " · parede " + sg.w.id + " · " + mm(t.c.x0) + " da esquerda", "", function () { A.Ra.wid = sg.w.id; sel = null; itSel = { wid: sg.w.id, g: t.g, i: t.i }; painel = "item"; A.io(); mostra(); E.pintar(); })); d.appendChild(x); lst.appendChild(d); }); });
    if (lst.children.length) { b.appendChild(f("span", "rm-ang-t", "Já colocados")); b.appendChild(lst); }
  }
  function noMeio(k) { manual = false; // toque simples: primeiro lugar livre perto do meio da parede escolhida
    var F = foto(), q = parede(A.Ra.wid), s = E.segs().filter(function (x) { return x.w === q || x.w.id === A.Ra.wid; })[0]; if (!q || !s) return; var L = s.len, H = altura(q), b = novoItem(k), g = b.g, o = b.o; if (o.t === "viga") { o.x0 = 0; o.comp = Math.round(L); o.fundo = H - 300; }
    var c = cx(q, L, g, o), lw = c.x1 - c.x0, z = Math.max(0, Math.min(H - (c.z1 - c.z0), c.z0)), m = (L - lw) / 2; if (lw > L + 1) { A.Ga(nome(g, o) + " não cabe na parede " + q.id + "."); return; } (q[g] || (q[g] = [])).push(o);
    for (var d = 0; d <= m + 50; d += 50) for (var y = 1; y >= -1; y -= 2) { var x = Math.max(0, Math.min(L - lw, m + d * y)); poe(q, L, g, o, x, doPiso(g, o) ? (g === "aberturas" ? 0 : null) : z); if (!bate(q, L, g, o)) { itSel = { wid: q.id, g: g, i: q[g].length - 1 }; sel = null; painel = "item"; fixar(F); if (E.oculta(q.id)) E.vista("iso"); return; } }
    volta(F); A.Ga("Não há lugar livre na parede " + q.id + ".");
  }
  function pItem(b, it) {
    var s = it.s, g = it.t.g, o = it.t.o, L = s.len, q = s.w, H = altura(q), c = it.t.c, lw = c.x1 - c.x0, ref = cl(itSel);
    function muda(fn) { var F = foto(); fn(o); var k = cx(q, L, g, o); if (k.x0 < -1 || k.x1 > L + 1 || k.z0 < -1 || k.z1 > H + 1 || k.x1 - k.x0 < 10) { volta(F); mostra(); A.Ga("Não cabe na parede com essa medida."); return; } var com = bate(q, L, g, o); if (com) { volta(F); mostra(); A.Ga("Ficaria em cima de " + nome(com.g, com.o).toLowerCase() + "."); return; } fixar(F); }
    nota(b, "Parede " + q.id + ". Arraste no 3D para mudar de lugar.");
    if (g === "aberturas") { num(b, "Largura (mm)", lw, function (x) { muda(function (y) { y.largura = Math.round(x); y.esquerda = Math.round(Math.max(0, Math.min(w(y.esquerda), L - x))); }); }, 50); num(b, "Altura (mm)", c.z1 - c.z0, function (x) { muda(function (y) { y.altura = Math.round(x); }); }, 50); }
    else if (g === "pontos" && w(o.w)) { num(b, "Largura (mm)", lw, function (x) { muda(function (y) { y.w = Math.round(x); }); }, 10); if (!o.chao) num(b, "Altura (mm)", c.z1 - c.z0, function (x) { muda(function (y) { y.h = Math.round(x); }); }, 10); }
    else if (g === "estr") { num(b, "Largura (mm)", lw, function (x) { muda(function (y) { if (y.t === "viga") { y.modo = "tam"; y.comp = Math.round(x); } else y.larg = Math.round(x); }); }, 50); if (o.t !== "vigaT") num(b, o.t === "solta" ? "Profundidade (mm)" : "Quanto avança da parede (mm)", w(o.t === "solta" ? o.prof : o.av) || 250, function (x) { muda(function (y) { y[y.t === "solta" ? "prof" : "av"] = Math.round(x); }); }, 50); if (/viga/.test(o.t)) num(b, "Altura do piso até a viga (mm)", c.z0, function (x) { muda(function (y) { y.fundo = Math.round(x); }); }, 50); if (o.t === "solta") num(b, "Distância da parede (mm)", w(o.dist) || 1500, function (x) { muda(function (y) { y.dist = Math.round(x); }); }, 50); }
    var pt = g === "pontos", m = pt ? lw / 2 : 0, ate = pt ? " até o centro (mm)" : " (mm)";
    num(b, "Da esquerda" + ate, c.x0 + m, function (x) { muda(function (y) { poe(q, L, g, y, x - m, null); }); }, 10, "esq"); num(b, "Da direita" + ate, L - c.x1 + m, function (x) { muda(function (y) { poe(q, L, g, y, L - x + m - lw, null); }); }, 10);
    if (g !== "estr" && !o.chao) { var hz = pt ? (c.z1 - c.z0) / 2 : 0; num(b, "Do piso" + (pt ? " até o centro (mm)" : o.tipo === "janela" ? " até a janela (mm)" : " (mm)"), c.z0 + hz, function (x) { muda(function (y) { if (pt) y.z = Math.round(x); else y.peitoril = Math.round(x); }); }, 10); }
    if (g === "aberturas" && o.tipo === "porta" && !o.vao) { esc2(b, "Abre para", [["dentro", "Dentro"], ["fora", "Fora"]], o.abre || "dentro", function (k) { muda(function (y) { y.abre = k; }); }); esc2(b, "Dobradiça (olhando de dentro)", [["esq", "Esquerda"], ["dir", "Direita"]], o.lado || "esq", function (k) { muda(function (y) { y.lado = k; }); }); }
    linha(b, A.ma("Duplicar", "", function () { var F = foto(), n = cl(o); delete n.tag; q[g].push(n); for (var x = c.x1 + 50; x + lw <= L; x += 50) { poe(q, L, g, n, x, null); if (!bate(q, L, g, n)) { itSel = { wid: ref.wid, g: g, i: q[g].length - 1 }; fixar(F); return; } } volta(F); mostra(); A.Ga("Não cabe outro à direita."); }), A.ma("Excluir", "dk-del", function () { tiraItem(q, g, ref.i); }));
    linha(b, A.ma("Pronto", "primary", function () { itSel = null; manual = false; painel = "itens"; mostra(); if (E.cel()) E.lado.hidden = true; E.pintar(); }));
  }
  function pAj(b, r) {
    num(b, "Pé-direito de todas as paredes (mm)", w(r.altura) || 2600, function (x) { if (x < 1000 || x > 9000) { mostra(); return; } var F = foto(); r.altura = String(Math.round(x)); r.paredes.forEach(function (q) { q.altura = String(Math.round(x)); }); fixar(F); }, 50);
    num(b, "Espessura das paredes (mm)", w(r.espessura) || 150, function (x) { if (x < 30 || x > 600) { mostra(); return; } var F = foto(); r.espessura = Math.round(x); fixar(F); }, 10);
    txt(b, "Projeto", r.obra, function (v) { r.obra = v; A.Ea(); }, "Ex.: Família Souza"); txt(b, "Ambiente", r.ambiente, function (v) { r.ambiente = v; A.Ea(); }, "Ex.: Cozinha"); nota(b, "As cores das paredes e do piso ficam em Projetar móveis, no botão Cores.");
  }
  function pMais(b, n) {
    nota(b, "Pedra já instalada, canos, montar por voz e exportar ficam nas telas de formulário."); var ir = function (k) { return function () { E.sair(); window.__formAmbiente(k); }; };
    linha(b, A.ma("Planta e montar por voz", "", ir("planta"))); if (n) { linha(b, A.ma("Formulário da parede " + A.Ra.wid, "", ir("w:" + A.Ra.wid)), A.ma("Acabamentos", "", ir("acab"))); linha(b, A.ma("Exportar o ambiente", "", ir("final"))); linha(b, A.ma("Apagar tudo e recomeçar", "dk-del", function () { window.__masAsk("Apagar todas as paredes?", "Vão junto portas, janelas, pontos e móveis deste ambiente. Dá para desfazer enquanto esta tela estiver aberta.", [["Apagar tudo", "primary", function () { var F = foto(); O = [0, 0]; gravar({ P: [], W: [], fechado: false }, null, F); sel = itSel = null; painel = "par"; fixar(F); enquadra(2); }]]); })); }
  }
  K.concluir = function () {
    var r = room(); if (!r.paredes.length) { A.Ga("Primeiro construa o ambiente: puxe pelo menos uma parede."); return false; }
    if (!String(r.ambiente || "").trim()) r.ambiente = "Ambiente"; A.Ea(); E.moveis(); return true;
  };

  K.entrar = function () {
    var r = room(); K.on = true; O = [0, 0]; pilha = []; frente = []; sel = itSel = arr = null; livre = false; painel = "par"; if (!w(r.altura)) r.altura = "2600"; if (!w(r.espessura)) r.espessura = 150;
    var F = null; if (r.paredes.length && r.paredes.some(function (q) { return !w(q.largura) || !w(q.altura); })) { F = foto(); gravar(ler(), null, F); A.Ea(); } // medida que só existia no desenho passa a valer
    certo(); mostra();
  };
  K.sairModo = function () { K.on = false; sel = itSel = arr = null; };
  K._t = { ler: ler, foto: foto, bolas: function () { var q = E.cv.getBoundingClientRect(), b = E.base(); return bolas().map(function (o) { var p = E.projetar(local(o.p), b); return { t: o.t, ini: o.ini, x: p[0] + q.left, y: p[1] + q.top }; }); }, piso: function (x, y) { var p = E.projetar([x - O[0], y - O[1], 0], E.base()), q = E.cv.getBoundingClientRect(); return [p[0] + q.left, p[1] + q.top]; }, O: function () { return O; }, area: function () { return area(ler()); } };
  return K;
};
