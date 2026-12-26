/* MASMeasure - móveis de dormitório, perfis de LED, puxadores e a organização da biblioteca.
   Mesma regra do componentes.js: cada tipo devolve peças (corte e preço), caixas (desenho) e ferragens. Medidas em mm.
   mov: móvel completo (ganha letra, etiqueta e montagem). chao: fica apoiado no piso. ref: só referência, não vai para a produção.
   Regras do Marcos: no correr, a caixa avança e a divisória e as prateleiras ficam 80 mm recuadas; fundo rebaixado como no balcão.
   Portas de correr (bloco DUAS PORTAS CORRER): transpasse 35, perfil puxador 35, folga de 34 na altura. */
(function () {
  "use strict";
  var C = window.__comps; if (!C) return;
  var T = C.T, v = C.v, TRI = [250, 300, 350, 400, 450, 500, 550, 600, 650, 700];
  function r1(x) { return Math.round(x * 10) / 10; }
  function t1(x) { return String(r1(x)).replace(".", ","); }
  function sim(x) { return !!+x || x === true; }
  function cfg() { var k = window.__cfgMov ? window.__cfgMov() : { e: 18, ef: 6, eF: 18, sb: 4, fg: 4, gi: 40, cr: 70, reb: true, corr: "tele", pux: "barra" }; k.rb = k.reb ? k.ef + 1 : k.ef; return k; } // rb: rebaixo do fundo, a espessura dele + 1

  /* Recobrimento das portas (regra geral do Marcos, para todo móvel): a sobra é o que aparece da chapa.
     Sobra 4 e chapa 18: dobradiça reta recobre 14 da lateral; duas portas na mesma divisória, dobradiça curva, recobrem 7 cada e sobram 4 no meio.
     Portas todas iguais, então os vãos das pontas ficam 7 mm menores que os do meio. Ex.: portas de 500 = vãos de 983, 990 e 983. */
  function recob(W, n, dv, e, s, g) { // W largura do móvel, n portas, dv portas por vão. Devolve la (largura da porta), fo (início da 1ª porta), vs (vãos: [x0, x1])
    var la = Math.floor((W - 2 * s - g * (n - 1)) / n * 10 + 1e-6) / 10, fo = (W - n * la - g * (n - 1)) / 2, nv = Math.ceil(n / dv), vs = [], i;
    for (i = 0; i < nv; i++) vs.push([r1(i ? vs[i - 1][1] + e : e), r1(i === nv - 1 ? W - e : fo + (i + 1) * dv * (la + g) - g / 2 - e / 2)]); return { la: la, fo: fo, vs: vs };
  }
  C.recob = recob;

  /* ---------- puxadores ---------- */
  var PUX = [["barra", "Alça reta", 12], ["longa", "Alça longa", 30], ["concha", "Concha", 12], ["ponto", "Ponto", 8], ["slim", "Aba slim", 8], ["cava", "Cava 45°", 0], ["perfil", "Perfil", 0], ["facetato", "Facetato", 0], ["arezzo", "Arezzo", 0], ["toque", "Sem puxador (toque)", 10]];
  var PCOR = [["inox", "Inox", "#b9bec4"], ["preto", "Preto", "#26282b"], ["dourado", "Dourado", "#c9a24b"], ["bronze", "Champanhe", "#a58a6c"], ["branco", "Branco", "#f1f1ee"]];
  /* caixas de um puxador: centro em (x, z), encostado no plano d. vert: em pé. lim: maior comprimento que cabe. borda: x (em pé) ou z (deitado) da ponta da frente, para a aba slim */
  function pux(m, x, z, d, vert, lim, borda) {
    var o = [], L, h; function b(a0, a1, b0, b1, d0, d1) { o.push(vert ? [x + b0, x + b1, z + a0, z + a1, d + d0, d + d1] : [x + a0, x + a1, z + b0, z + b1, d + d0, d + d1]); }
    if (m === "toque" || m === "cava" || m === "nada" || window.__pfl.eh(m)) return o;
    if (m === "ponto" || m === "pontop") { h = m === "ponto" ? 14 : 10; o.push([x - 6, x + 6, z - 6, z + 6, d, d + 14], [x - h, x + h, z - h, z + h, d + 14, d + 24]); return o; } // pontop: 20 mm, para perfil estreito
    if (m === "concha") { o.push([x - 48, x + 48, z + 14, z + 18, d, d + 24], [x - 48, x + 48, z - 14, z + 14, d + 20, d + 24], [x - 48, x - 44, z - 14, z + 14, d, d + 20], [x + 44, x + 48, z - 14, z + 14, d, d + 20]); return o; }
    if (m === "slim") { L = Math.min(140, lim || 140) / 2; h = borda == null ? 0 : borda - (vert ? x : z); b(-L, L, Math.min(h, h - 2), Math.max(h, h + 2), -18, 20); b(-L, L, h - 8, h + 8, 18, 20); return o; }
    L = Math.min(m === "longa" ? 480 : 160, lim || 160) / 2; b(-L, L, -5, 5, 18, 28); b(-L + 8, -L + 18, -5, 5, 0, 18); b(L - 18, L - 8, -5, 5, 0, 18); return o;
  }
  window.__pux = { M: PUX, C: PCOR, cx: pux, nome: function (k) { return (PUX.filter(function (q) { return q[0] === k; })[0] || PUX[0])[1]; }, hex: function (k) { return (PCOR.filter(function (q) { return q[0] === k; })[0] || PCOR[0])[2]; } };

  /* ---------- LED ---------- */
  var PERF = [["emb", "Embutir com aba 24×7", 24, 7, "Perfil LED embutir 24×7"], ["mini", "Embutir fino 11 mm", 11, 9, "Perfil LED embutir fino"], ["sob", "Sobrepor 17×7", 17, 7, "Perfil LED sobrepor 17×7"], ["canto", "Canto 45° 16×16", 16, 16, "Perfil LED canto 16×16"]];
  var LUZ = [["q", "Quente 3000 K"], ["n", "Neutra 4000 K"], ["f", "Fria 6000 K"]], BARRA = 3000;
  function perf(k) { return PERF.filter(function (q) { return q[0] === k; })[0] || PERF[0]; }
  /* onde o LED pode ir: [chave, nome, [[x0, x1, z0, z1, d0, d1], ...] de cada trecho, brilho opcional] */
  function led(R, p, ondes) {
    var P = perf(p.perf), w = P[2], h = P[3], on = ondes.filter(function (o) { return o[0] === p.onde; })[0] || ondes[0], m = 0, cor = "led" + (p.luz || "q"), txt = {};
    if (!on) return;
    on[2].forEach(function (s) { // s: eixo ("x" ou "z"), início, fim, posição a, posição b, lado (para onde a luz sai)
      var ex = s[0], a = s[1], L = s[2] - s[1]; if (L < 60) return; var n = Math.ceil(L / BARRA - 1e-6), c = L / n, i; m += L; txt[r1(c)] = (txt[r1(c)] || 0) + n;
      for (i = 0; i < n; i++) {
        var u0 = a + i * c + (i ? 1 : 0), u1 = a + (i + 1) * c, q = p.perf === "sob" || p.perf === "canto" ? 1 : 0;
        if (ex === "x") { // s[3] = z da face, s[4] = distância da parede (centro), s[5]: -1 luz para baixo, 1 para cima, 0 para a frente
          if (s[5] === 0) R.cx(u0, u1, s[3] - w / 2, s[3] + w / 2, s[4], s[4] + (q ? h : 1.5), cor, "led"); else R.cx(u0, u1, s[5] < 0 ? s[3] - (q ? h : 1.5) : s[3], s[5] < 0 ? s[3] : s[3] + (q ? h : 1.5), s[4] - w / 2, s[4] + w / 2, cor, "led");
        } else if (ex === "zf") R.cx(s[3] - w / 2, s[3] + w / 2, u0, u1, s[4], s[4] + (q ? h : 1.5), cor, "led"); else R.cx(s[5] < 0 ? s[3] - (q ? h : 1.5) : s[3], s[5] < 0 ? s[3] : s[3] + (q ? h : 1.5), u0, u1, s[4] - w / 2, s[4] + w / 2, cor, "led"); // em pé: s[3] = x da face
      }
    });
    if (!m) return; (on[3] || []).forEach(function (b) { R.cx(b[0], b[1], b[2], b[3], b[4], b[5], "halo", "luz"); });
    var lista = Object.keys(txt).map(function (k) { return txt[k] + "× " + k.replace(".", ",") + " mm"; }).join(" + ");
    R.notas.push("LED " + P[1].toLowerCase() + ": " + lista); R.info.push("Perfil de LED: " + lista + " (barra de até 3 m)");
    if (p.perf === "emb" || p.perf === "mini") R.info.push("O perfil entra num rasgo na peça: confira a medida do perfil comprado antes de fresar.");
    R.ferr.push([P[4], Math.round(m) / 1000]); // em metros: __led.junta soma o projeto inteiro e troca por perfil de 3 m, fita e fonte
    return R;
  }
  /* Regra do Marcos (26/12/2026): soma o percurso de LED do projeto inteiro; cada 3 m (ou parte) leva 1 perfil, 1 fita e 1 fonte de 5 A.
     A cor do perfil acompanha o puxador; sem puxador, o perfil das portas de alumínio; sem nenhum dos dois, cinza. A pessoa pode escolher (ledCor). */
  var LCOR = [["cinza", "Cinza", "#a9aeb2"], ["preto", "Preto", "#26282b"], ["branco", "Branco", "#f1f1ee"], ["champanhe", "Champanhe", "#c4ab84"]], DEPUX = { inox: "cinza", preto: "preto", branco: "branco", bronze: "champanhe", dourado: "champanhe" }, DEALU = { natural: "cinza", inox: "cinza", preto: "preto", branco: "branco", champanhe: "champanhe", bronze: "champanhe" };
  function corAuto(p, pf) { return p.puxador !== "cava" && p.puxador !== "toque" ? DEPUX[p.puxCor || "inox"] || "cinza" : DEALU[pf] || "cinza"; }
  function corTem(k) { return LCOR.some(function (q) { return q[0] === k; }); }
  window.__led = {
    C: LCOR, auto: corAuto, cor: function (p, pf) { return corTem(p.ledCor) ? p.ledCor : corAuto(p, pf); },
    tira: function (l, M) { return l.filter(function (q) { if (!PERF.some(function (P) { return P[4] === q[0]; })) return true; M[q[0]] = (M[q[0]] || 0) + q[1]; return false; }); },
    junta: function (M, p, pf) { // M: metros por modelo de perfil
      var n = 0, m = 0, cor = this.cor(p, pf), l = PERF.filter(function (P) { return M[P[4]] > 0; }).map(function (P) { var b = Math.ceil(M[P[4]] * 1000 / BARRA - .002); m += M[P[4]]; n += b; return [P[4] + " " + cor + ", barra de 3 m (un)", b]; });
      return n ? { m: m, n: n, cor: cor, pf: pf || "", l: l.concat([["Fita LED 12 V, 3 m (un)", n], ["Fonte LED 12 V 5 A (un)", n]]) } : null;
    },
    texto: function (o) { return o.n + (o.n > 1 ? " perfis" : " perfil") + " de LED de 3 m, cor " + o.cor + ", " + o.n + (o.n > 1 ? " fitas" : " fita") + " e " + o.n + (o.n > 1 ? " fontes" : " fonte"); },
    escolhe: function (b, A, depois) { // cor do perfil: automática ou uma das quatro
      var p = A.aa(), K = A.Ke(), a = corAuto(p, K.ledPf), h = LCOR.filter(function (q) { return q[0] === a; })[0]; b.appendChild(A.f("span", "rm-ang-t", "Cor do perfil de LED"));
      b.appendChild(A.ee([{ k: "auto", n: "Automática: " + h[1].toLowerCase(), hex: h[2] }].concat(LCOR.map(function (q) { return { k: q[0], n: q[1], hex: q[2] }; })), corTem(p.ledCor) ? p.ledCor : "auto", function (k) { if (k === "auto") delete p.ledCor; else p.ledCor = k; A.Ea(); depois(); }, true));
      b.appendChild(A.f("p", "rm-note", "Automática: acompanha o puxador ou, sem puxador, o perfil das portas de alumínio. Sem nenhum dos dois, cinza." + (K.led ? " Neste projeto: " + t1(Math.round(K.led.m * 100) / 100) + " m de LED = " + this.texto(K.led) + "." : "")));
    }
  };
  function ledMod(c) { // lugares do LED num módulo comum
    var e = c.esp, W = c.W, D = c.D, a = [], dentro = ["dentro", "Por dentro, em cima", [["x", e, W - e, c.z1 - e, D - 60, -1]]], lat = ["lat", "Por dentro, em pé nas laterais", [["z", c.zi, c.z1 - e, e, D - 50, 1], ["z", c.zi, c.z1 - e, W - e, D - 50, -1]]], cima = ["cima", "Em cima, luz para o teto", [["x", 0, W, c.z1, D - 60, 1]]];
    if (c.l === "aereo") a.push(["baixo", "Embaixo, luz na bancada", [["x", 0, W, c.z0 - (c.tb || 0), D - 60, -1]], [[0, W, Math.max(0, c.z0 - 380), c.z0 - (c.tb || 0), 0, 1.5]]]);
    if (c.l !== "aereo") a.push(["rodape", "No rodapé", [["x", 0, W, c.z0, D - 40, -1]]]);
    a.push(dentro, lat); if (c.l !== "balcao") a.push(cima); return a;
  }
  T.led = {
    n: "Perfil de LED", em: "ambos", led: true, ic: '<path d="M3 9h18v4H3z"/><path d="M6 16l-1 3M12 16v3M18 16l1 3"/>',
    padrao: function (c) { return { onde: c && c.ondes && c.ondes[0] ? c.ondes[0][0] : c && c.mod ? ledMod(c)[0][0] : "x", perf: "emb", luz: "q", larg: 1000, pos: "deitado", fonte: 1 }; },
    campos: [["onde", "Onde fica", function (p, c) { return (c.ondes || (c.mod ? ledMod(c) : [])).map(function (o) { return [o[0], o[1]]; }); }, function (p, c) { return !!(c.ondes || c.mod); }], ["larg", "Comprimento (mm)", 100, function (p, c) { return !c.ondes && !c.mod; }], ["pos", "Posição", [["deitado", "Deitado"], ["pe", "Em pé"]], function (p, c) { return !c.ondes && !c.mod; }],
      ["perf", "Perfil", PERF.map(function (q) { return [q[0], q[1]]; })], ["luz", "Cor da luz", LUZ]],
    calc: function (p, c) {
      var R = C.novo(), P = perf(p.perf), L = v(p.larg, 1000), pe = p.pos === "pe"; if (c && (c.ondes || c.mod)) { led(R, p, c.ondes || ledMod(c)); R.tam = [c.W || 100, 20, 20]; return R; }
      R.tam = pe ? [P[2], L, P[3]] : [L, P[2], P[3]]; led(R, p, [["x", "", [pe ? ["z", 0, L, 0, P[2] / 2, 1] : ["x", 0, L, P[2] / 2, 0, 0]]]]); return R;
    }
  };

  /* ---------- partes comuns ---------- */
  function fundo(R, W, Hc, P, z, k, div) { // div: centros das divisórias, onde o fundo pode ser emendado
    var L = W - (k.reb ? 11 : 0), a = (W - L) / 2, H = Hc - (k.reb ? 1 : 0), c = [a], m = Math.min(L, H) > 1810 || Math.max(L, H) > 2730;
    if (m) { var l = Math.max(L, H) > 2730 && H <= 1810 ? 2725 : 1805; while (a + L - c[c.length - 1] > l) { var u = c[c.length - 1], q = (div || []).filter(function (x) { return x > u + 50 && x - u <= l; }).pop(); c.push(q || u + Math.ceil((a + L - u) / Math.ceil((a + L - u) / l))); } R.info.push("Fundo em " + c.length + " partes, para caber na chapa"); }
    c.push(a + L); for (var i = 1; i < c.length; i++) { R.pc("fundo", 1, H, c[i] - c[i - 1], k.ef, "caixa", "NÃO LAMINAR", "fundo"); R.cx(c[i - 1], c[i] - .5, z, z + H, 0, k.ef, "caixa", "fundo"); }
  }
  /* regra das gavetas (gaveta.js): corpos iguais, na mesma posição em relação à frente. L: gavetas de baixo para cima, com lo e hi (chapas de baixo e de cima) nas pontas e col (vão). p.gb e p.gu: o que a pessoa mudou */
  function gavetas(R, L, k, p, vao) {
    var G = window.__gav, gv = R.gv || (R.gv = []), i0 = gv.length, g = L.map(function (q) { return { z0: q.z0, z1: q.z1, lo: q.lo == null ? null : q.lo, hi: q.hi == null ? null : q.hi, col: q.col || 0, sf: q.sf }; }), pg = 0; function de(a) { return L.map(function (q, i) { return a ? a[i0 + i] : null; }); }
    G.resolve(g, k.corr === "invis" ? "invis" : "tele", de(p.gb), de(p.gu)); G.avisos(g, vao).forEach(function (t) { (R.gvAv || (R.gvAv = [])).push(t); R.avisos.push(t); });
    L.forEach(function (q, i) { q.g = g[i]; gv.push(g[i]); pg = gaveta(R, q, k) || pg; }); if (pg) R.gvc = pg; return pg;
  }
  function gaveta(R, q, k) { // q: xa, xb (vão por dentro), fx0, fx1, z0, z1 (frente), d (plano da frente), prof, cor, pre
    var e = k.e, pg = TRI.filter(function (t) { return t <= q.prof - 20; }).pop() || 250, fr = q.z1 - q.z0, corpo = q.g.h, fk = k.corr === "invis" ? 12 : 26, tr = 0, pre = q.pre || "", ca = q.al || 0, cb = q.ar || 0, x0 = q.xa + ca + fk / 2, x1 = q.xb - cb - fk / 2, z = q.g.b, b = q.d; tr = x1 - x0 - 2 * e; // ca/cb: calço entre a lateral e a corrediça, no lado da dobradiça (as tiras saem em calcos)
    if (q.g.ha < 50 || tr < 80) { R.ruim = 1; return; } if (corpo < 30) return;
    var pfG = window.__pfl.eh(k.pux) && q.pux !== false && fr > window.__pfl.alt() + 40; R.pc("frente_gav" + pre, 1, fr - (pfG ? window.__pfl.alt() : 0), q.fx1 - q.fx0, k.eF, q.cor, "LAM 2C 2L", "frente"); R.pc("lat_gav" + pre, 2, pg, corpo, e, "caixa"); R.pc("trav_gav" + pre, 2, tr, corpo - k.ef - 15, e, "caixa"); R.pc("fundo_gav" + pre, 1, pg, tr + 24, k.ef, "caixa", "NÃO LAMINAR", "fundo");
    R.ferr.push([(k.corr === "invis" ? "trilho invisível " : "trilho telescópico ") + pg + "mm", 1]);
    if (pfG) perfilF(R, q.cor, [q.fx0, q.fx1, q.z0, q.z1, b, b + k.eF], "frente_gav" + pre, "t"); else R.cx(q.fx0, q.fx1, q.z0, q.z1, b, b + k.eF, q.cor, "frente_gav" + pre);
    R.cx(x0, x0 + e, z, z + corpo, b - pg, b, "caixa", "lat_gav" + pre); R.cx(x1 - e, x1, z, z + corpo, b - pg, b, "caixa", "lat_gav" + pre);
    R.cx(x0 + e, x1 - e, z + 10 + k.ef, z + corpo - 5, b - pg, b - pg + e, "caixa", "trav_gav" + pre); R.cx(x0 + e, x1 - e, z + 10 + k.ef, z + corpo - 5, b - e, b, "caixa", "trav_gav" + pre); R.cx(x0 + e - 12, x1 - e + 12, z + 10, z + 10 + k.ef, b - pg, b, "caixa", "fundo_gav" + pre);
    if (q.pux !== false) puxa(R, k, (q.fx0 + q.fx1) / 2, k.pux === "ponto" || k.pux === "concha" || fr < 130 ? (q.z0 + q.z1) / 2 : q.z1 - 45, b + k.eF, false, (q.fx1 - q.fx0) * .6, q.z1); return pg;
  }
  /* Calço da gaveta interna atrás de porta de abrir (regra do Marcos): tiras de 80 em pé, na altura do gaveteiro, duas parafusadas uma na outra (36 mm; 30 na chapa de 15).
     Só no lado da dobradiça: um par na frente, 70 mm para trás da frente das gavetas, e um par atrás, no fim da corrediça. */
  var TIRA = 80;
  function tiras() { return 2; } // sempre duas: 36 mm na chapa de 18, 30 na de 15
  function calcos(R, k, xa, xb, al, ar, z, h, b, pg) {
    var nt = tiras(k), f1 = b + k.eF - k.cr, f0 = f1 - TIRA, t0 = b - pg, t1f = t0 + TIRA; if (!al && !ar) return; if (t1f > f0) R.avisos.push("Os dois calços da gaveta se encostam: a corrediça é curta para o recuo de " + t1(k.cr) + " mm.");
    R.pc("calco_gav_int", ((al ? 1 : 0) + (ar ? 1 : 0)) * 2 * nt, h, TIRA, k.e, "caixa", "LAM 1C"); [[al, xa], [ar, xb - ar]].forEach(function (q) { if (q[0]) for (var i = 0; i < nt; i++) { R.cx(q[1] + i * k.e, q[1] + (i + 1) * k.e, z, z + h, f0, f1, "caixa", "calco_gav_int"); R.cx(q[1] + i * k.e, q[1] + (i + 1) * k.e, z, z + h, t0, t1f, "caixa", "calco_gav_int"); } });
  }
  /* puxador "perfil": a frente vira MDF + perfil na ponta l ("t", "b", "l", "r"). Devolve a medida do MDF */
  function perfilF(R, a, b, nome, l) { var P = window.__pfl.alt(), c = b.slice(), f = b.slice(); if (l === "t") c[3] = f[2] = b[3] - P; else if (l === "b") c[2] = f[3] = b[2] + P; else if (l === "r") c[1] = f[0] = b[1] - P; else c[0] = f[1] = b[0] + P; R.cx(c[0], c[1], c[2], c[3], c[4], c[5], a, nome); perfilD(R, f, l, /gav/.test(nome) ? "gaveta" : "porta"); return c; }
  function perfilD(R, f, l, t) { var mo = t ? null : "perfil"; window.__pfl.forma(f, l, mo).forEach(function (q) { R.cx(q[0], q[1], q[2], q[3], q[4], q[5], "pux", "porta_perfil"); }); R.ferr.push(window.__pfl.linha(l === "l" || l === "r" ? f[3] - f[2] : f[1] - f[0], 1, t || "porta de correr", mo)); }
  function puxa(R, k, x, z, d, vert, lim, borda, nm, fe) { if (window.__pfl.eh(k.pux)) return; pux(k.pux === "cava" ? "barra" : k.pux, x, z, d, vert, lim, borda).forEach(function (b) { R.cx(b[0], b[1], b[2], b[3], b[4], b[5], "pux", nm || "puxador"); }); if (k.pux === "toque" || k.pux === "nada") R.ferr.push(["Fecho-toque", 1]); else if (k.pux !== "cava") R.ferr.push([fe || "Puxador", 1]); }
  function chapa(R, a, b, oq) { if (Math.min(a, b) > 1810 || Math.max(a, b) > 2730) R.avisos.push(oq + " passa de uma chapa (2750 × 1830)."); }
  var ESP = [["15", "15"], ["18", "18"], ["25", "25"]], CORES = [["frente", "Cor das portas"], ["caixa", "Cor da caixa"]];

  /* ---------- roupeiro, armário alto e closet ---------- */
  var CIMA = [["cab", "Cabideiro"], ["prat", "Prateleiras"], ["livre", "Livre"]], BAIXO = [["nada", "Nada"], ["gav", "Gavetas"], ["prat", "Prateleiras"], ["sapa", "Sapateira"], ["calc", "Calceiro"], ["cab", "Outro cabideiro"]];
  function vaoPad(o) { return Object.assign({ c: "cab", n: 4, b: "nada", nb: 3, hb: 600 }, o || {}); }
  T.roup = {
    n: "Roupeiro", em: "parede", mov: true, chao: true, teto: true, ic: '<path d="M4 3h16v18H4zM12 3v18"/><path d="M10 11v3M14 11v3"/>',
    tit: function (p) { return (p.porta === "sem" ? "Closet aberto" : v(p.larg, 0) < 1150 ? "Armário alto" : "Roupeiro") + (p.porta === "sem" ? "" : " " + p.np + (p.porta === "correr" ? " portas de correr" : +p.np > 1 ? " portas" : " porta")); },
    padrao: function () { return { larg: 1800, alt: 2400, prof: 600, rod: 80, porta: "correr", dv: 2, np: 2, recuo: 80, mal: 350, esp: 0, vt: "", vpf: "preto", vpm: "", nv: 2, v: [vaoPad({ b: "gav" }), vaoPad()] }; },
    campos: [["larg", "Largura (mm)", 50], ["alt", "Altura total (mm)", 50], ["prof", "Profundidade da caixa (mm)", 10], ["rod", "Altura do rodapé (mm)", 10], ["porta", "Portas", [["correr", "De correr"], ["giro", "De abrir"], ["sem", "Sem portas"]]],
      ["np", "Quantidade de portas", function (p) { return (p.porta === "correr" ? [2, 3] : [1, 2, 3, 4, 5, 6]).map(function (n) { return [String(n), String(n)]; }); }, function (p) { return p.porta !== "sem"; }],
      ["vt", "Portas de", function (p) { if (p.vt == null) p.vt = ""; return [["", "MDF"]].concat(window.__vidro ? window.__vidro.T.map(function (x) { return [x[0], x[1]]; }) : []); }, function (p) { return p.porta !== "sem"; }], ["vpm", "Modelo do perfil", "perfil", function (p) { return p.porta !== "sem" && !!p.vt && !!window.__vidro; }], ["vpf", "Cor do perfil de alumínio", function (p) { if (!p.vpf) p.vpf = "preto"; return (window.__vidro ? window.__vidro.P : []).map(function (x) { return [x[0], x[1]]; }); }, function (p) { return p.porta !== "sem" && !!p.vt; }],
      ["pfl", "Perfil puxador na porta", function (p) { if (p.pfl == null) p.pfl = "1"; return [["1", "De um lado"], ["2", "Dos dois lados"]]; }, function (p) { return p.porta === "correr" && !p.vt; }], ["esp", "Espelho colado nas portas", [["0", "Sem"], ["1", "Uma porta"], ["9", "Todas"]], function (p) { return p.porta !== "sem" && !p.vt; }], ["recuo", "Recuo da divisória e das prateleiras (mm)", 5], ["mal", "Altura do maleiro (mm, 0 = sem)", 50], ["nv", "Vãos por dentro", [["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"]], function (p) { return p.porta !== "giro"; }], ["dv", "Divisória", [["2", "A cada 2 portas"], ["1", "A cada porta"]], function (p) { return p.porta === "giro" && +p.np > 1; }], ["v", "Interior", "vaos"]],
    muda: function (p, k) { // acertos quando a pessoa troca uma opção
      if (k === "porta" && p.vpm) { if (p.porta === "correr" && p.vpm === "crist") p.vpm = "correr"; if (p.porta !== "correr" && p.vpm === "correr") p.vpm = "largo"; } if (k === "vt" && p.vt && !p.vpm) p.vpm = p.porta === "correr" ? "correr" : "largo"; if (k === "porta") { p.np = p.porta === "correr" ? Math.min(3, Math.max(2, +p.np)) : Math.max(1, Math.round(v(p.larg, 1800) / 450)); p.recuo = p.porta === "correr" ? 80 : 10; }
      if (k === "nv" || k === "np" || k === "dv" || k === "porta") while (p.v.length < Math.max(+p.nv, +p.np)) p.v.push(vaoPad());
    },
    calc: function (p) {
      var R = C.novo(), k = cfg(), e = k.e, W = v(p.larg, 1800), H = v(p.alt, 2400), P = v(p.prof, 600), rod = Math.max(0, v(p.rod, 80)), np = Math.max(1, Math.round(v(p.np, 2))), rc = v(p.recuo, 80), giro = p.porta === "giro", dv = +p.dv === 1 ? 1 : 2, nv = giro ? Math.ceil(np / dv) : Math.max(1, Math.round(v(p.nv, 2))), L = W - 2 * e, zi = rod + e, zt = H - e, Hi = zt - zi, Di = P - k.rb - rc, lv = (L - (nv - 1) * e) / nv, mal = v(p.mal, 0), rb = giro ? recob(W, np, dv, e, k.sb, k.fg) : null, la = giro ? rb.la : 0, fo = giro ? rb.fo : 0, vs = giro ? rb.vs : [], cor = p.porta === "correr", vd = p.vt && window.__vidro && p.porta !== "sem" ? { t: p.vt, pf: p.vpf || "preto", m: !p.vpm ? "largo" : cor && p.vpm === "crist" ? "correr" : !cor && p.vpm === "correr" ? "largo" : p.vpm } : null, i;
      function vidro(a, b, c, d, y, esq, corr) { // porta inteira com perfil de alumínio em volta
        var mo = window.__vidro.md(vd), f = mo.fr, y1 = y + k.eF, pf = "vpf:" + vd.pf, fr = /^(fino|fora)$/.test(mo.k); if (mo.k === "correr") [[a, 1], [b, -1]].forEach(function (z) { [[0, 3, 0], [3, 16, 8], [16, f, 0]].forEach(function (t) { var u = z[0] + z[1] * t[0], q = z[0] + z[1] * t[1]; R.cx(Math.min(u, q), Math.max(u, q), c, d, y, y1 - t[2], pf, "porta_perfil_al"); }); }); (mo.k === "correr" ? [] : [[a, a + f, c, d], [b - f, b, c, d]]).concat([ [a + f, b - f, c, c + f], [a + f, b - f, d - f, d]]).forEach(function (q) { R.cx(q[0], q[1], q[2], q[3], y, y1, pf, "porta_perfil_al"); }); R.cx(a + f, b - f, c + f, d - f, y1 - (fr ? 4 : 8), y1 - (fr ? 0 : 4), "vid:" + vd.t, "porta_vidro"); (R.vid || (R.vid = [])).push([a, b, c, d, y, esq, corr]); R.vd = vd;
      }
      R.tam = [W, H, P + (giro ? k.eF : 0)];
      // porta de abrir: a divisória fica bem atrás do encontro das portas, para as dobradiças dos dois lados prenderem nela
      function abre(j) { return dv === 2 ? j % 2 === 0 && !(j === np - 1 && np > 1) : j < np - 1 || np === 1; } // true: dobradiça na esquerda da porta
      if (!giro) for (i = 0; i < nv; i++) { var va = i ? vs[i - 1][1] + e : e; vs.push([r1(va), r1(i === nv - 1 ? W - e : va + lv)]); }
      if (nv) lv = Math.min.apply(0, vs.map(function (q) { return q[1] - q[0]; }));
      if (lv < 150 || Hi < 400 || Di < 150) { R.avisos.push("As medidas ficam pequenas demais por dentro."); if (lv < 60 || Hi < 100 || Di < 60) return R; }
      if (H > 2730) R.avisos.push("A lateral passa do comprimento da chapa (2750 mm)."); if (L > 2730) R.avisos.push("A base passa do comprimento da chapa (2750 mm): divida em dois móveis.");
      R.pc("lateral", 2, H, k.reb ? P : P - k.rb, e, "caixa"); R.cx(0, e, 0, H, k.reb ? 0 : k.rb, P, "caixa", "lateral"); R.cx(W - e, W, 0, H, k.reb ? 0 : k.rb, P, "caixa", "lateral");
      R.pc("base", 1, L, P - k.rb, e, "caixa"); R.pc("tampo_caixa", 1, L, P - k.rb, e, "caixa"); R.cx(e, W - e, rod, zi, k.rb, P, "caixa", "base"); R.cx(e, W - e, zt, H, k.rb, P, "caixa", "tampo_caixa");
      fundo(R, W, H - rod, P, rod, k, (function () { return vs.slice(1).map(function (q) { return q[0] - e / 2; }); })());
      if (rod) { R.pc("rodape", 2, L, rod, e, "caixa"); R.cx(e, W - e, 0, rod, P - 20 - e, P - 20, "caixa", "rodape"); R.cx(e, W - e, 0, rod, 30, 30 + e, "caixa", "rodape"); }
      R.pc("divisoria", nv - 1, Hi, Di, e, "caixa"); for (i = 1; i < nv; i++) R.cx(vs[i][0] - e, vs[i][0], zi, zt, k.rb, k.rb + Di, "caixa", "divisoria");
      var ztv = zt, xs = [], F = k.rb + Di; if (mal > 0) { ztv = zt - mal - e; vs.forEach(function (q) { R.pc("maleiro", 1, q[1] - q[0], Di, e, "caixa"); }); }
      for (i = 0; i < nv; i++) {
        lv = vs[i][1] - vs[i][0]; var xa = vs[i][0], xb = vs[i][1], q = vaoPad((p.v || [])[i]), z = zi, hb = Math.min(v(q.hb, 600), ztv - zi - e), nb = Math.max(1, Math.round(v(q.nb, 3))), n = Math.max(0, Math.round(v(q.n, 4))), j, s, nm = "Vão " + (i + 1); xs.push([xa, xb]);
        var al = 0, ar = 0, pj; if (giro) for (pj = i * dv; pj < Math.min(np, (i + 1) * dv); pj++) if (abre(pj)) al = tiras(k) * e; else ar = tiras(k) * e; // lados do vão que têm dobradiça
        if (mal > 0) R.cx(xa, xb, ztv, ztv + e, k.rb, F, "caixa", "maleiro");
        if (q.b !== "nada" && hb > 80) {
          if (q.b === "gav") { s = Math.floor((hb - k.fg * (nb + 1)) / nb); var pgi = 0, Lg = [], dg = Math.min(F - k.eF - 2, giro ? P - k.eF - 34 : 1e9); for (j = 0; j < nb; j++) Lg.push({ col: i, lo: j ? null : zi, hi: j === nb - 1 ? zi + hb : null, xa: xa, xb: xb, al: al, ar: ar, fx0: xa + al + k.fg, fx1: xb - ar - k.fg, z0: zi + k.fg + j * (s + k.fg), z1: zi + k.fg + j * (s + k.fg) + s, d: dg, prof: Di - (giro ? 45 : 20), cor: "caixa", pre: "_int" }); pgi = gavetas(R, Lg, k, p, nv > 1 ? function (c) { return "do vão " + (c + 1); } : null); if (pgi) calcos(R, k, xa, xb, al, ar, zi, hb, dg, pgi); if (al || ar) R.info.push(nm + ": calço de " + t1(al || ar) + " mm no lado da dobradiça, recuado " + t1(k.cr) + " mm."); }
          if (q.b === "prat" || q.b === "sapa") { s = (hb - nb * e) / (nb + 1); var ps = q.b === "sapa" ? Math.min(Di, 350) : Di; R.pc(q.b === "sapa" ? "prateleira_sapateira" : "prateleira", nb, lv, ps, e, "caixa"); for (j = 1; j <= nb; j++) R.cx(xa, xb, zi + j * s + (j - 1) * e, zi + j * (s + e), F - ps, F, "caixa", q.b === "sapa" ? "prateleira_sapateira" : "prateleira"); if (q.b === "sapa" && s < 110) R.avisos.push(nm + ": sapateira com vão de " + t1(s) + " mm. O sapato pede uns 120 mm ou mais."); }
          if (q.b === "calc") { var ce = al ? al + 4 : 20, cd = ar ? ar + 4 : 20; R.ferr.push(["Calceiro corrediço", 1]); R.cx(xa + ce, xb - cd, zi + hb - 70, zi + hb - 50, F - 460, F - 440, "metal", "calceiro"); R.cx(xa + ce, xb - cd, zi + hb - 70, zi + hb - 50, F - 40, F - 20, "metal", "calceiro"); for (j = 0; j < 8; j++) { s = xa + ce + 20 + (lv - ce - cd - 50) * j / 7; R.cx(s, s + 10, zi + hb - 66, zi + hb - 56, F - 440, F - 40, "metal", "calceiro"); } }
          if (q.b === "cab") tubo(R, xa, xb, zi + hb - 60, Di, hb, nm);
          R.pc("prateleira", 1, lv, Di, e, "caixa"); R.cx(xa, xb, zi + hb, zi + hb + e, k.rb, F, "caixa", "prateleira"); z = zi + hb + e;
        }
        if (q.c === "cab") tubo(R, xa, xb, ztv - 60, Di, ztv - z, nm);
        if (q.c === "prat" && n) { s = (ztv - z - n * e) / (n + 1); R.pc("prateleira", n, lv, Di, e, "caixa"); if (s < 80) R.avisos.push(nm + ": prateleiras demais para a altura."); for (j = 1; j <= n; j++) R.cx(xa, xb, z + j * s + (j - 1) * e, z + j * (s + e), k.rb, F, "caixa", "prateleira"); }
      }
      if (cor) { // portas entre as laterais, dentro do avanço da caixa
        var pA = window.__pfl.alt("perfil"), p2 = +p.pfl === 2, lt = Math.round((L + 35 * (np - 1)) / np), lp = lt - (p2 ? 2 : 1) * pA, hp = Hi - 34; if (rc < 70) R.avisos.push("Com menos de 70 mm de recuo, os trilhos das duas portas não cabem na frente das prateleiras."); chapa(R, hp, lp, "A porta");
        if (vd) R.info.push("Porta de " + t1(hp) + " × " + t1(lt) + " mm com o perfil · transpasse 35 mm"); else { R.info.push("Porta de " + t1(hp) + " × " + t1(lp) + " mm + perfil puxador de " + t1(pA) + " mm " + (p2 ? "dos dois lados" : "de um lado") + " · transpasse 35 mm"); R.pc("porta_correr", np, hp, lp, k.eF, "frente", "LAM 2C 2L", "frente"); }
        for (i = 0; i < np; i++) { var x0 = e + i * (lt - 35), dn = i % 2 ? P - 66 : P - 30, esq = i < np / 2; if (vd) { vidro(x0, x0 + lt, zi + 15, zi + 15 + hp, dn, esq, true); continue; } var pE = p2 || esq ? pA : 0, pD = p2 || !esq ? pA : 0; R.cx(x0 + pE, x0 + lt - pD, zi + 15, zi + 15 + hp, dn, dn + k.eF, "frente", "porta_correr"); if (pE) perfilD(R, [x0, x0 + pE, zi + 15, zi + 15 + hp, dn, dn + k.eF], "l"); if (pD) perfilD(R, [x0 + lt - pD, x0 + lt, zi + 15, zi + 15 + hp, dn, dn + k.eF], "r"); if (+p.esp === 9 || +p.esp === 1 && i === 0) R.cx(x0 + pE + 4, x0 + lt - pD - 4, zi + 19, zi + 11 + hp, dn + k.eF, dn + k.eF + 3, "espelho", "porta_espelho"); }
        R.cx(e, W - e, zi, zi + 12, P - 72, P - 8, "metal", "trilho"); R.cx(e, W - e, zt - 28, zt, P - 72, P - 8, "metal", "trilho");
        R.ferr.push(["Perfil trilho porta de correr", r1(2 * L / 100) / 10], ["Kit roldanas porta de correr", np]); if (vd) R.ferr = R.ferr.concat(window.__vidro.linP(vd, hp, lt, np));
        if (+p.esp && !vd) R.ferr = R.ferr.concat(window.__vidro.linE(hp, lp, +p.esp === 9 ? np : 1));
      }
      if (giro) {
        var pG = !vd && window.__pfl.eh(k.pux) ? window.__pfl.alt() : 0, ha = H - rod - 2 * k.sb, nr = 0, nd = ha <= 900 ? 2 : ha <= 1600 ? 3 : ha <= 2000 ? 4 : 5; if (la > 600) R.avisos.push("Porta de " + t1(la) + " mm de largura fica pesada: use mais portas."); chapa(R, ha, la, "A porta");
        R.info.push("Porta de " + t1(ha) + " × " + t1(la) + " mm · " + nd + " dobradiças cada"); R.info.push("Recobre " + t1(e - k.sb) + " mm da lateral" + (nv > 1 ? " e " + t1((e - k.fg) / 2) + " mm da divisória" : "")); if (vd) R.ferr = R.ferr.concat(window.__vidro.linP(vd, ha, la, np)); else R.pc("portas", np, ha, la - pG, k.eF, "frente", "LAM 2C 2L", "frente"); if (+p.esp && !vd) R.ferr = R.ferr.concat(window.__vidro.linE(ha, la - pG, +p.esp === 9 ? np : 1));
        for (i = 0; i < np; i++) { var xp = fo + i * (la + k.fg), dir = abre(i); if (dir ? i === 0 : i === np - 1) nr++; if (vd) vidro(xp, xp + la, rod + k.sb, rod + k.sb + ha, P, dir, false); else if (pG) perfilF(R, "frente", [xp, xp + la, rod + k.sb, rod + k.sb + ha, P, P + k.eF], "portas", dir ? "r" : "l"); else R.cx(xp, xp + la, rod + k.sb, rod + k.sb + ha, P, P + k.eF, "frente", "portas"); if (!vd && (+p.esp === 9 || +p.esp === 1 && i === 0)) R.cx(xp + 4 + (dir ? 0 : pG), xp + la - 4 - (dir ? pG : 0), rod + 8, rod + ha, P + k.eF, P + k.eF + 3, "espelho", "porta_espelho"); var pv = vd ? window.__vidro.pux(vd, k.pux) : null, mg = pv ? pv.m : 35; puxa(R, pv ? Object.assign({}, k, { pux: pv.k }) : k, dir ? xp + la - mg : xp + mg, 1050, P + k.eF, true, 900, dir ? xp + la : xp, "porta_puxador", pv && pv.nome); }
        if (vd && vd.m === "crist") R.ferr.push(["Dobradiças especiais alumínio 25 × 20", np * nd]); else R.ferr.push(["Dobradiças reta", nr * nd], ["Dobradiças curva", (np - nr) * nd]); R.ferr = R.ferr.filter(function (q) { return q[1] > 0; });
      }
      R.info.push((nv > 1 ? nv + " vãos: " : "Vão de ") + vs.map(function (q) { return t1(q[1] - q[0]); }).join(" + ") + " mm por dentro"); R.vaos = xs; if (R.ruim) R.avisos.push("As gavetas não cabem com essa medida: aumente a altura delas ou a largura do vão.");
      R.led = [["maleiro", mal > 0 ? "Embaixo do maleiro" : "Por dentro, em cima", xs.map(function (q) { return ["x", q[0], q[1], ztv, F - 30, -1]; })], ["lat", "Em pé, nas laterais e divisórias", [].concat.apply([], xs.map(function (q) { return [["z", zi, ztv, q[0], F - 30, 1], ["z", zi, ztv, q[1], F - 30, -1]]; }))], ["cima", "Em cima, luz para o teto", [["x", 0, W, H, P - 60, 1]]]];
      if (rod) R.led.push(["rodape", "No rodapé", [["x", e, W - e, rod, P - 10, -1]]]); return R;
    }
  };
  function tubo(R, xa, xb, z, Di, alt, nm) { var k = cfg(); R.ferr.push(["Tubo cabideiro oblongo", r1((xb - xa) / 100) / 10], ["Suporte de cabideiro", 2]); R.cx(xa, xb, z - 15, z + 15, k.rb + Di / 2 - 8, k.rb + Di / 2 + 8, "metal", "cabideiro"); if (alt < 850) R.avisos.push(nm + ": só " + Math.round(alt) + " mm para as roupas penduradas."); else R.info.push(nm + ": " + Math.round(alt - 60) + " mm para pendurar" + (alt - 60 >= 1400 ? " (roupa longa)" : " (roupa curta)")); if (Di < 500) R.info.push(nm + ": " + Math.round(Di) + " mm de profundidade é pouco para cabide de frente."); }

  /* ---------- criado-mudo e cômoda ---------- */
  T.gavet = {
    n: "Criado-mudo e cômoda", em: "parede", mov: true, chao: function (p) { return p.apoio !== "susp"; }, ic: '<path d="M4 6h16v12H4zM4 12h16"/><path d="M10 9h4M10 15h4M6 18v2M18 18v2"/>',
    tit: function (p) { return p.tit || (v(p.larg, 0) <= 700 ? "Criado-mudo" : "Cômoda") + " " + p.n * p.col + " gaveta" + (p.n * p.col > 1 ? "s" : ""); },
    padrao: function () { return { larg: 500, alt: 500, prof: 400, n: 2, col: 1, nicho: 0, apoio: "rodape", rod: 60, tampo: 18 }; },
    campos: [["larg", "Largura (mm)", 50], ["alt", "Altura total (mm)", 10], ["prof", "Profundidade da caixa (mm)", 10], ["n", "Gavetas na altura", [["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"]]], ["col", "Colunas de gavetas", [["1", "1"], ["2", "2"], ["3", "3"]]], ["nicho", "Nicho aberto em cima (mm, 0 = sem)", 20], ["apoio", "Apoio", [["rodape", "Rodapé"], ["pes", "Pés"], ["susp", "Suspenso"]]], ["rod", "Altura do rodapé ou dos pés (mm)", 10, function (p) { return p.apoio !== "susp"; }], ["tampo", "Tampo por cima", [["0", "Sem"], ["18", "18 mm"], ["25", "25 mm"], ["36", "36 mm"]]]],
    calc: function (p) {
      var R = C.novo(), k = cfg(), e = k.e, W = v(p.larg, 500), H = v(p.alt, 500), P = v(p.prof, 400), n = Math.max(1, +p.n), col = Math.max(1, +p.col), rod = p.apoio === "susp" ? 0 : Math.max(0, v(p.rod, 60)), tp = v(p.tampo, 0), nic = v(p.nicho, 0), Hb = H - rod - tp, L = W - 2 * e, z0 = rod, z1 = H - tp, hl = p.apoio === "rodape" ? Hb + rod : Hb, zl = p.apoio === "rodape" ? 0 : rod, i, j;
      R.tam = [W, H, P + k.eF + 2]; if (Hb < 120 || L < 150) { R.avisos.push("As medidas ficam pequenas demais."); return R; }
      R.pc("lateral", 2, hl, k.reb ? P : P - k.rb, e, "caixa"); R.cx(0, e, zl, z1, k.reb ? 0 : k.rb, P, "caixa", "lateral"); R.cx(W - e, W, zl, z1, k.reb ? 0 : k.rb, P, "caixa", "lateral");
      R.pc("base", 1, L, P - k.rb, e, "caixa"); R.cx(e, W - e, z0, z0 + e, k.rb, P, "caixa", "base"); fundo(R, W, Hb, P, z0, k);
      if (tp) { R.pc("tampo", tp === 36 ? 2 : 1, W, P + k.eF + 2, tp === 36 ? 18 : tp, "frente", "LAM 2C 2L", "frente"); R.cx(0, W, z1, H, 0, P + k.eF + 2, "frente", "tampo"); R.pc("travessa", 2, L, 80, e, "caixa"); R.cx(e, W - e, z1 - e, z1, k.rb, k.rb + 80, "caixa", "travessa"); R.cx(e, W - e, z1 - e, z1, P - 80, P, "caixa", "travessa"); }
      else { R.pc("tampo_caixa", 1, L, P - k.rb, e, "caixa"); R.cx(e, W - e, z1 - e, z1, k.rb, P, "caixa", "tampo_caixa"); }
      if (p.apoio === "rodape" && rod) { R.pc("rodape", 2, L, rod, e, "caixa"); R.cx(e, W - e, 0, rod, P - 20 - e, P - 20, "caixa", "rodape"); R.cx(e, W - e, 0, rod, 30, 30 + e, "caixa", "rodape"); }
      if (p.apoio === "pes" && rod) { R.ferr.push(["Pé para móvel", 4]); [[30, 40], [W - 65, 40], [30, P - 75], [W - 65, P - 75]].forEach(function (q) { R.cx(q[0], q[0] + 35, 0, rod, q[1], q[1] + 35, "pux", "pe"); }); }
      if (p.apoio === "susp") R.ferr.push(["Suporte para móvel suspenso", 2]);
      var zf = z1; if (nic > 0) { zf = z1 - e - nic - e; R.pc("prateleira_nicho", 1, L, P - k.rb, e, "caixa"); R.cx(e, W - e, zf, zf + e, k.rb, P, "caixa", "prateleira_nicho"); zf += e; }
      var g = k.fg, rb = recob(W, col, 1, e, k.sb, g), vs = rb.vs, hf = Math.floor((zf - z0 - 2 * k.sb - g * (n - 1)) / n), lf = rb.la; if (hf < 70) { R.avisos.push("As gavetas ficam baixas demais: aumente a altura ou use menos gavetas."); return R; } if (hf > 1810) return R;
      R.pc("divisoria", col - 1, zf - z0 - 2 * e, P - k.rb, e, "caixa"); for (j = 1; j < col; j++) R.cx(vs[j][0] - e, vs[j][0], z0 + e, zf - e, k.rb, P, "caixa", "divisoria");
      var Lg = []; for (j = 0; j < col; j++) for (i = 0; i < n; i++) Lg.push({ col: j, lo: i ? null : z0 + e, hi: i === n - 1 ? zf - e : null, xa: vs[j][0], xb: vs[j][1], fx0: rb.fo + j * (lf + g), fx1: rb.fo + j * (lf + g) + lf, z0: z0 + k.sb + i * (hf + g), z1: z0 + k.sb + i * (hf + g) + hf, d: P, prof: P - k.rb, cor: "frente" }); gavetas(R, Lg, k, p, col > 1 ? function (c) { return "da coluna " + (c + 1); } : null);
      R.info.push("Frente de " + t1(hf) + " × " + t1(lf) + " mm"); if (R.ruim) R.avisos.push("As gavetas não cabem com essa medida.");
      R.led = [["baixo", p.apoio === "susp" ? "Embaixo, luz no piso" : "No rodapé", [["x", e, W - e, z0, P - 10, -1]]], ["atras", "Atrás do tampo, luz na parede", [["x", 0, W, H, 12, 1]], [[0, W, H, H + 260, 0, 1.5]]]]; if (nic > 0) R.led.unshift(["nicho", "Dentro do nicho", [["x", e, W - e, tp ? z1 : z1 - e, P - 30, -1]]]); return R;
    }
  };

  /* ---------- torre de cozinha: um módulo só, laterais inteiras do chão até em cima ---------- */
  T.torre = {
    n: "Torre de forno", em: "parede", mov: true, chao: true, ic: '<path d="M6 3h12v18H6zM6 7h12M6 12h12M6 16h12"/>',
    tit: function (p) { var a = []; if (v(p.forno, 0) > 0) a.push("forno"); if (v(p.micro, 0) > 0) a.push("micro-ondas"); return "Torre" + (a.length ? " de " + a.join(" e ") : ""); },
    padrao: function () { return { larg: 640, alt: 2230, prof: 580, rod: 150, gav: 2, hgav: 560, forno: 604, micro: 394, np: "" }; },
    campos: [["larg", "Largura (mm)", 10], ["alt", "Altura total (mm)", 10], ["prof", "Profundidade, sem a porta (mm)", 10], ["rod", "Altura do rodapé (mm)", 10], ["gav", "Gavetas embaixo", [["0", "Sem"], ["1", "1"], ["2", "2"], ["3", "3"]]], ["hgav", "Altura da parte das gavetas (mm)", 10, function (p) { return +p.gav > 0; }], ["forno", "Vão livre do forno (mm, 0 = sem)", 5], ["micro", "Vão livre do micro-ondas (mm, 0 = sem)", 5], ["np", "Prateleiras atrás da porta de cima", [["", "Automático"], ["0", "0"], ["1", "1"], ["2", "2"], ["3", "3"]]]],
    calc: function (p) {
      var R = C.novo(), k = cfg(), e = k.e, W = v(p.larg, 640), H = v(p.alt, 2230), P = v(p.prof, 580), rod = Math.max(0, v(p.rod, 150)), n = Math.max(0, +p.gav || 0), L = W - 2 * e, z = rod, i;
      R.tam = [W, H, P + k.eF]; if (H - rod < 300 || L < 200) { R.avisos.push("As medidas ficam pequenas demais."); return R; }
      function fixa(a, nm) { R.pc(nm, 1, L, P - k.rb, e, "caixa"); R.cx(e, W - e, a, a + e, k.rb, P, "caixa", nm); }
      var LC = p.lcor || "caixa"; R.pc("lateral", 2, H, k.reb ? P : P - k.rb, e, LC, "LAM 1C", LC === "caixa" ? "caixa" : "frente"); [0, W - e].forEach(function (x) { R.cx(x, x + e, 0, H, k.reb ? 0 : k.rb, P, LC, "lateral"); }); chapa(R, H, P, "A lateral");
      fixa(rod, "base"); fixa(H - e, "tampo_caixa"); fundo(R, W, H - rod, P, rod, k);
      if (rod) { R.pc("rodape_frente", 1, L, rod - 3, k.eF, "frente", "LAM 1C", "frente"); R.cx(e, W - e, 3, rod, P - 50 - k.eF, P - 50, "frente", "rodape_frente"); R.pc("rodape", 1, L, rod, e, "caixa"); R.cx(e, W - e, 0, rod, 30, 30 + e, "caixa", "rodape"); }
      if (n) {
        var hg = v(p.hgav, 560), hf = Math.floor((hg - 2 * k.sb - k.fg * (n - 1)) / n); if (hf < 90) R.avisos.push("As gavetas ficam baixas demais: aumente a altura ou use menos gavetas."); else { var Lg = []; for (i = 0; i < n; i++) Lg.push({ lo: i ? null : rod + e, hi: i === n - 1 ? rod + hg - e : null, xa: e, xb: W - e, fx0: k.sb, fx1: W - k.sb, z0: rod + k.sb + i * (hf + k.fg), z1: rod + k.sb + i * (hf + k.fg) + hf, d: P, prof: P - k.rb, cor: "frente" }); gavetas(R, Lg, k, p); }
        z = rod + hg - e; if (z + e < H - e) fixa(z, "prateleira_fixa");
      }
      [["forno", "forno"], ["micro", "micro-ondas"]].forEach(function (q) { var h = v(p[q[0]], 0); if (h <= 0) return; z += e + h; if (z + e > H - e) { if (z < H - e - 1 || z > H - e + 1) R.avisos.push("O vão do " + q[1] + " não cabe nessa altura."); z = H - e; return; } fixa(z, "prateleira_fixa"); R.info.push("Vão do " + q[1] + ": " + t1(L) + " × " + t1(h) + " mm livres"); });
      var zd = n && !(v(p.forno, 0) > 0) && !(v(p.micro, 0) > 0) ? z + e - k.sb + k.fg : z + k.sb, hp = H - k.sb - zd; if (hp >= 150) { // portas de cima, com o puxador embaixo como nos aéreos
        var np = W < 550 ? 1 : 2, la = Math.floor((W - 2 * k.sb - k.fg * (np - 1)) / np * 10) / 10, nd = hp <= 900 ? 2 : hp <= 1600 ? 3 : 4, hi = H - e - z - e, pr = p.np === "" || p.np == null ? Math.max(0, Math.round(hi / 380) - 1) : Math.max(0, +p.np), s = (hi - pr * e) / (pr + 1);
        var pT = window.__pfl.eh(k.pux) ? window.__pfl.alt() : 0; R.pc("portas", np, hp - pT, la, k.eF, "frente", "LAM 2C 2L", "frente"); R.ferr.push(["Dobradiças reta", np * nd]);
        for (i = 0; i < np; i++) { var x0 = k.sb + i * (la + k.fg), dir = np === 1 || i === 1; if (pT) perfilF(R, "frente", [x0, x0 + la, zd, zd + hp, P, P + k.eF], "portas", "b"); else R.cx(x0, x0 + la, zd, zd + hp, P, P + k.eF, "frente", "portas"); puxa(R, k, dir ? x0 + 40 : x0 + la - 40, zd + Math.min(130, hp / 2), P + k.eF, true, hp * .6, dir ? x0 : x0 + la); }
        if (pr) { R.pc("prateleira", pr, L, P - k.rb - 10, e, "caixa"); for (i = 1; i <= pr; i++) R.cx(e, W - e, z + e + i * s + (i - 1) * e, z + e + i * (s + e), k.rb, P - 10, "caixa", "prateleira"); }
      }
      if (R.ruim) R.avisos.push("As gavetas não cabem com essa medida."); return R;
    }
  };

  /* ---------- cabeceira e painel com rebaixo ou afastado para LED ---------- */
  T.pan = {
    n: "Cabeceira e painel com LED", em: "parede", mov: true, chao: function (p) { return sim(p.piso); }, teto: true, ic: '<path d="M4 6h16v12H4z"/><path d="M4 11h16M2 6v12M22 6v12"/>',
    tit: function (p) { return sim(p.cab) ? "Cabeceira" : "Painel" + (p.reb !== "nao" ? " com rebaixo" : +p.af ? " afastado" : ""); },
    padrao: function () { return { cab: 0, larg: 1800, alt: 1200, esp: 18, col: 1, lin: 1, friso: 5, af: 18, rec: 60, tira: 80, reb: "nao", rpos: 600, rlar: 40, lc: 1, lb: 0, le: 0, ld: 0, lr: 1, perf: "sob", luz: "q", piso: 0, cor: "frente" }; },
    campos: [["larg", "Largura (mm)", 50], ["alt", "Altura (mm)", 50], ["esp", "Espessura", ESP], ["col", "Placas na largura", "qtd", 1, 12], ["lin", "Placas na altura", "qtd", 1, 6], ["friso", "Friso entre as placas (mm)", 1, function (p) { return +p.col > 1 || +p.lin > 1; }],
      ["reb", "Rebaixo na frente", [["nao", "Sem"], ["h", "Deitado"], ["v", "Em pé"]]], ["rpos", "Posição do rebaixo (mm)", 50, function (p) { return p.reb !== "nao"; }], ["rlar", "Largura do rebaixo (mm)", 5, function (p) { return p.reb !== "nao"; }], ["lr", "LED no rebaixo", "sim", function (p) { return p.reb !== "nao"; }],
      ["af", "Engrosso por trás", [["0", "Sem"], ["18", "18 mm"], ["36", "36 mm"]], function (p) { return p.reb === "nao"; }], ["rec", "Recuo do engrosso na borda (mm)", 10, function (p) { return !!+p.af || p.reb !== "nao"; }], ["tira", "Largura da tira do engrosso (mm)", 10, function (p) { return !!+p.af || p.reb !== "nao"; }],
      ["lc", "LED atrás, em cima", "sim", af], ["lb", "LED atrás, embaixo", "sim", af], ["le", "LED atrás, na esquerda", "sim", af], ["ld", "LED atrás, na direita", "sim", af], ["perf", "Perfil do LED", PERF.map(function (q) { return [q[0], q[1]]; }), temLed], ["luz", "Cor da luz", LUZ, temLed], ["piso", "Encostado no piso", "sim"], ["cor", "Cor", CORES]],
    calc: function (p) {
      var R = C.novo(), W = v(p.larg, 1800), H = v(p.alt, 1200), e = v(p.esp, 18), col = Math.max(1, +p.col), lin = Math.max(1, +p.lin), fr = v(p.friso, 0), reb = p.reb !== "nao", A = reb ? Math.max(18, +p.af) : +p.af, rec = v(p.rec, 60), t = v(p.tira, 80), cam = Math.round(A / 18), i, j, q, xs = [[0, W]], zs = [[0, H]], cr = p.cor || "frente";
      R.tam = [W, H, A + e]; if (W < 100 || H < 100) { R.avisos.push("As medidas ficam pequenas demais."); return R; }
      if (reb) { var pos = v(p.rpos, 600), rl = v(p.rlar, 40), T0 = p.reb === "h" ? H : W; if (pos < 50 || pos + rl > T0 - 50) R.avisos.push("O rebaixo fica fora do painel: mude a posição."); pos = Math.max(50, Math.min(T0 - rl - 50, pos)); if (p.reb === "h") zs = [[0, pos], [pos + rl, H]]; else xs = [[0, pos], [pos + rl, W]]; }
      function parte(l, n) { var o = []; l.forEach(function (a) { var c = (a[1] - a[0] - fr * (n - 1)) / n; for (var y = 0; y < n; y++) o.push([a[0] + y * (c + fr), a[0] + y * (c + fr) + c]); }); return o; }
      var X = parte(xs, col), Z = parte(zs, lin), por = {}; X.forEach(function (a) { Z.forEach(function (b) { var ww = r1(a[1] - a[0]), hh = r1(b[1] - b[0]), g = hh + "x" + ww; (por[g] || (por[g] = { h: hh, w: ww, n: 0, nm: "placa" + (Object.keys(por).length ? "_" + (Object.keys(por).length + 1) : "") })).n++; R.cx(a[0], a[1], b[0], b[1], A, A + e, cr, por[g].nm); }); });
      var deit = false; Object.keys(por).forEach(function (g) { q = por[g]; if (q.w > 1810) { deit = true; R.pc(q.nm, q.n, q.w, q.h, e, cr, "LAM 2C 2L", "frente"); } else R.pc(q.nm, q.n, q.h, q.w, e, cr, "LAM 2C 2L", "frente"); if (Math.min(q.h, q.w) > 1810 || Math.max(q.h, q.w) > 2730) R.avisos.push("A placa de " + t1(q.h) + " × " + t1(q.w) + " mm passa de uma chapa: divida em mais placas."); }); R.info.push(X.length * Z.length + (X.length * Z.length > 1 ? " placas de " : " placa de ") + t1(por[Object.keys(por)[0]].h) + " × " + t1(por[Object.keys(por)[0]].w) + " mm");
      if (deit) R.info.push("Placa mais larga que a chapa: o veio sai deitado. Para o veio em pé, use mais placas na largura.");
      if (cam) {
        var a0 = rec, a1 = W - rec, b0 = sim(p.piso) ? 0 : rec, b1 = H - rec, hs = b1 - b0 - 2 * t; if (a1 - a0 < 2 * t + 50 || hs < 50) { R.avisos.push("O engrosso não cabe: diminua o recuo ou a tira."); return R; }
        var ne = Math.ceil((a1 - a0) / 2730); R.pc("engrosso_deitado", 2 * cam * ne, (a1 - a0) / ne, t, 18, cr, "LAM 1C"); if (ne > 1) R.info.push("Engrosso deitado emendado em " + ne + " partes"); R.cx(a0, a1, b0, b0 + t, 0, A, cr, "engrosso_deitado"); R.cx(a0, a1, b1 - t, b1, 0, A, cr, "engrosso_deitado");
        R.pc("engrosso_em_pe", 2 * cam, hs, t, 18, cr, "LAM 1C"); R.cx(a0, a0 + t, b0 + t, b1 - t, 0, A, cr, "engrosso_em_pe"); R.cx(a1 - t, a1, b0 + t, b1 - t, 0, A, cr, "engrosso_em_pe");
        for (i = 1, j = 0; i < X.length; i++) { q = (X[i - 1][1] + X[i][0]) / 2; if (reb && p.reb === "v" && X[i][0] - X[i - 1][1] >= v(p.rlar, 40) - .1) continue; if (q - t / 2 > a0 + t && q + t / 2 < a1 - t) { j++; R.cx(q - t / 2, q + t / 2, b0 + t, b1 - t, 0, A, cr, "apoio_friso"); } } if (j) R.pc("apoio_friso", j * cam, hs, t, 18, cr, "NÃO LAMINAR");
        if (reb) { var lf = v(p.rlar, 40) + 80, c0 = pos + v(p.rlar, 40) / 2, hz = p.reb === "h"; R.pc("fundo_rebaixo", 1, hz ? a1 - a0 - 2 * t : hs, lf, 18, cr, "NÃO LAMINAR", "frente"); if (hz) R.cx(a0 + t, a1 - t, c0 - lf / 2, c0 + lf / 2, A - 18, A, cr, "fundo_rebaixo"); else R.cx(c0 - lf / 2, c0 + lf / 2, b0 + t, b1 - t, A - 18, A, cr, "fundo_rebaixo"); if (sim(p.lr)) led(R, p, [["", "", hz ? [["x", 0, W, c0, A, 0]] : [["zf", 0, H, c0, A, 0]]]]); }
        var S = [], B = [], G = 90; if (sim(p.lc)) { S.push(["x", a0, a1, b1, A / 2, 1]); B.push([a0, a1, b1, H + G, 0, 1.5]); } if (sim(p.lb) && !sim(p.piso)) { S.push(["x", a0, a1, b0, A / 2, -1]); B.push([a0, a1, -G, b0, 0, 1.5]); } if (sim(p.le)) { S.push(["z", b0, b1, a0, A / 2, -1]); B.push([-G, a0, b0, b1, 0, 1.5]); } if (sim(p.ld)) { S.push(["z", b0, b1, a1, A / 2, 1]); B.push([a1, W + G, b0, b1, 0, 1.5]); }
        if (S.length) { led(R, Object.assign({}, p, { fonte: !(reb && sim(p.lr)) }), [["", "", S, B]]); if (rec < 30) R.avisos.push("Com recuo menor que 30 mm, o LED aparece na borda do painel."); }
      }
      R.ferr.push(["Fixação de painel", Math.max(4, Math.ceil(W * H / 5e5) * 2)]); return R;
    }
  };
  function af(p) { return !!+p.af || p.reb !== "nao"; }
  function temLed(p) { return p.reb !== "nao" && sim(p.lr) || af(p) && (sim(p.lc) || sim(p.lb) || sim(p.le) || sim(p.ld)); }
  T.rip.mov = true; T.rip.tit = function () { return "Painel ripado"; }; T.engr.mov = true; T.engr.tit = function (p) { return p.pos === "pe" ? "Peça engrossada em pé" : "Prateleira engrossada"; };
  var ripCalc = T.rip.calc, engrCalc = T.engr.calc;
  T.rip.calc = function (p) { var R = ripCalc(p), t = R.tam; R.pecas.forEach(function (q) { if (q.nome === "ripado_painel" && q.larg > 1810) { var y = q.comp; q.comp = q.larg; q.larg = y; } }); R.caixas.forEach(function (c, i) { c[7] = p.base && !i ? "ripado_painel" : "ripado_ripa"; }); R.led = [["cima", "Atrás, em cima", [["x", 0, t[0], t[1], 10, 1]], [[0, t[0], t[1], t[1] + 120, 0, 1.5]]], ["lados", "Dos dois lados", [["z", 0, t[1], 0, 10, -1], ["z", 0, t[1], t[0], 10, 1]], [[-120, 0, 0, t[1], 0, 1.5], [t[0], t[0] + 120, 0, t[1], 0, 1.5]]]]; return R; };
  T.engr.calc = function (p) { var R = engrCalc(p), t = R.tam; R.caixas.forEach(function (c, i) { c[7] = R.pecas[i] ? R.pecas[i].nome : ""; }); if (p.pos !== "pe") R.led = [["baixo", "Embaixo, na frente", [["x", 0, t[0], 0, t[2] - 40, -1]], [[0, t[0], -300, 0, 0, 1.5]]], ["atras", "Em cima, atrás", [["x", 0, t[0], t[1], 12, 1]], [[0, t[0], t[1], t[1] + 260, 0, 1.5]]]]; else R.led = [["lado", "Na lateral, em pé", [["z", 0, t[1], t[0], t[2] - 40, 1]]]]; return R; };

  /* ---------- nicho e maleiro aberto ---------- */
  T.nic = {
    n: "Nicho e estante aberta", em: "parede", mov: true, chao: function (p) { return sim(p.piso); }, teto: true, ic: '<path d="M4 6h16v12H4zM12 6v12M12 12h8"/>',
    tit: function (p) { return sim(p.piso) ? "Estante aberta" : "Nicho"; },
    padrao: function () { return { larg: 900, alt: 350, prof: 250, n: 0, col: 1, fun: 1, piso: 0, cor: "frente" }; },
    campos: [["larg", "Largura (mm)", 50], ["alt", "Altura (mm)", 50], ["prof", "Profundidade (mm)", 10], ["n", "Prateleiras", "qtd", 0, 8], ["col", "Colunas", [["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"]]], ["fun", "Com fundo", "sim"], ["piso", "Encostado no piso", "sim"], ["cor", "Cor", CORES]],
    calc: function (p) {
      var R = C.novo(), k = cfg(), e = k.e, W = v(p.larg, 900), H = v(p.alt, 350), P = v(p.prof, 250), n = Math.max(0, +p.n), col = Math.max(1, +p.col), L = W - 2 * e, lv = (L - (col - 1) * e) / col, hv = (H - 2 * e - n * e) / (n + 1), c = p.cor || "frente", f = sim(p.fun) ? k.rb : 0, i, j;
      R.tam = [W, H, P]; if (lv < 60 || hv < 60) { R.avisos.push("Os vãos ficam pequenos demais."); if (lv < 10 || hv < 10) return R; } chapa(R, W, P, "A peça");
      R.pc("lateral", 2, H, f && !k.reb ? P - k.rb : P, e, c, "LAM 2C 2L"); R.cx(0, e, 0, H, f && !k.reb ? k.rb : 0, P, c, "lateral"); R.cx(W - e, W, 0, H, f && !k.reb ? k.rb : 0, P, c, "lateral"); R.pc("base", 2, L, P - f, e, c); R.cx(e, W - e, 0, e, f, P, c, "base"); R.cx(e, W - e, H - e, H, f, P, c, "base");
      if (f) { R.pc("fundo", 1, H - (k.reb ? 1 : 0), W - (k.reb ? 11 : 0), k.ef, c, "NÃO LAMINAR", "fundo"); R.cx(k.reb ? 5.5 : 0, W - (k.reb ? 5.5 : 0), k.reb ? .5 : 0, H - (k.reb ? .5 : 0), k.reb ? 1 : 0, k.reb ? 1 + k.ef : k.ef, c, "fundo"); }
      R.pc("divisoria", col - 1, H - 2 * e, P - f, e, c); for (j = 1; j < col; j++) R.cx(e + j * lv + (j - 1) * e, e + j * (lv + e), e, H - e, f, P, c, "divisoria");
      R.pc("prateleira", n * col, lv, P - f - 5, e, c); for (j = 0; j < col; j++) for (i = 1; i <= n; i++) R.cx(e + j * (lv + e), e + j * (lv + e) + lv, e + i * hv + (i - 1) * e, e + i * (hv + e), f, P - 5, c, "prateleira");
      R.info.push("Vão de " + t1(lv) + " × " + t1(hv) + " mm"); R.led = [["dentro", "Por dentro, em cima", [["x", e, W - e, H - e, P - 30, -1]]], ["prat", "Embaixo de cada prateleira", (function () { var o = []; for (var a = 0; a < col; a++) { for (var b = 1; b <= n; b++) o.push(["x", e + a * (lv + e), e + a * (lv + e) + lv, e + b * hv + (b - 1) * e, P - 35, -1]); o.push(["x", e + a * (lv + e), e + a * (lv + e) + lv, H - e, P - 35, -1]); } return o; })()], ["baixo", "Embaixo, luz na parede", [["x", 0, W, 0, 12, -1]], [[0, W, -260, 0, 0, 1.5]]]]; return R;
    }
  };

  /* ---------- escrivaninha e penteadeira ---------- */
  T.mesa = {
    n: "Escrivaninha e penteadeira", em: "parede", mov: true, chao: true, ic: '<path d="M3 7h18v3H3zM5 10v10M14 10h5v10h-5zM14 15h5"/>',
    tit: function (p) { return sim(p.gt) ? "Penteadeira" : "Escrivaninha"; },
    padrao: function () { return { larg: 1200, alt: 750, prof: 450, tampo: 25, esq: "painel", dir: "gav", n: 3, lg: 400, gt: 0, saia: 1 }; },
    campos: [["larg", "Largura (mm)", 50], ["alt", "Altura (mm)", 10], ["prof", "Profundidade (mm)", 10], ["tampo", "Espessura do tampo", [["18", "18"], ["25", "25"], ["36", "36"]]], ["esq", "Lado esquerdo", [["painel", "Painel"], ["gav", "Gaveteiro"], ["livre", "Livre"]]], ["dir", "Lado direito", [["painel", "Painel"], ["gav", "Gaveteiro"], ["livre", "Livre"]]], ["n", "Gavetas do gaveteiro", [["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"]], tg], ["lg", "Largura do gaveteiro (mm)", 50, tg], ["gt", "Gaveta embaixo do tampo", "sim"], ["saia", "Travessa atrás", "sim"]],
    calc: function (p) {
      var R = C.novo(), k = cfg(), e = k.e, W = v(p.larg, 1200), H = v(p.alt, 750), P = v(p.prof, 450), tp = v(p.tampo, 25), z = H - tp, Pc = P - 20, x = [0, W], lg = v(p.lg, 400), i;
      R.tam = [W, H, P]; chapa(R, W, P, "O tampo"); R.pc("tampo", tp === 36 ? 2 : 1, W, P, tp === 36 ? 18 : tp, "frente", "LAM 2C 2L", "frente"); R.cx(0, W, z, H, 0, P, "frente", "tampo");
      ["esq", "dir"].forEach(function (l, d) {
        if (p[l] === "painel") { R.pc("painel_lateral", 1, z, Pc, e, "frente", "LAM 2C", "frente"); R.cx(d ? W - e : 0, d ? W : e, 0, z, 0, Pc, "frente", "painel_lateral"); x[d] = d ? W - e : e; }
        if (p[l] === "gav") {
          var a = d ? W - lg : 0, b = a + lg, D = Pc - k.eF, n = Math.max(1, +p.n), hf = Math.floor((z - 60 - 2 * k.sb - k.fg * (n - 1)) / n); x[d] = d ? a : b;
          var rg = k.reb ? 0 : k.rb; R.pc("lateral_gaveteiro", 2, z, D - rg, e, "caixa"); R.cx(a, a + e, 0, z, rg, D, "caixa", "lateral_gaveteiro"); R.cx(b - e, b, 0, z, rg, D, "caixa", "lateral_gaveteiro"); R.pc("base_gaveteiro", 1, lg - 2 * e, D - k.rb, e, "caixa"); R.cx(a + e, b - e, 60, 60 + e, k.rb, D, "caixa", "base_gaveteiro"); R.pc("travessa_gaveteiro", 2, lg - 2 * e, 80, e, "caixa"); R.cx(a + e, b - e, z - e, z, k.rb, k.rb + 80, "caixa", "travessa_gaveteiro"); R.cx(a + e, b - e, z - e, z, D - 80, D, "caixa", "travessa_gaveteiro");
          R.pc("fundo_gaveteiro", 1, z - (k.reb ? 61 : 60), lg - (k.reb ? 11 : 0), k.ef, "caixa", "NÃO LAMINAR", "fundo"); R.cx(a + (rg ? 0 : 5.5), b - (rg ? 0 : 5.5), rg ? 60 : 60.5, z - (rg ? 0 : .5), 0, k.ef, "caixa", "fundo_gaveteiro"); R.pc("rodape_gaveteiro", 1, lg - 2 * e, 60, e, "caixa"); R.cx(a + e, b - e, 0, 60, D - 20 - e, D - 20, "caixa", "rodape_gaveteiro");
          var Lg = []; for (i = 0; i < n; i++) Lg.push({ col: d, lo: i ? null : 60 + e, hi: i === n - 1 ? z - e : null, xa: a + e, xb: b - e, fx0: a + k.sb, fx1: b - k.sb, z0: 60 + k.sb + i * (hf + k.fg), z1: 60 + k.sb + i * (hf + k.fg) + hf, d: D, prof: D - k.rb, cor: "frente" }); gavetas(R, Lg, k, p, p.esq === p.dir ? function (c) { return c ? "da direita" : "da esquerda"; } : null);
        }
      });
      var vl = x[1] - x[0]; if (vl < 450) R.avisos.push("Só " + Math.round(vl) + " mm para as pernas."); else R.info.push(Math.round(vl) + " mm livres para as pernas");
      if (sim(p.saia) && vl > 100) { R.pc("travessa_tras", 1, vl, 250, e, "frente", "LAM 2C", "frente"); R.cx(x[0], x[1], z - 250, z, 0, e, "frente", "travessa_tras"); }
      if (sim(p.gt) && vl > 250) { R.pc("lateral_gaveta_tampo", 2, Pc - k.eF - 20, 110, e, "caixa"); R.cx(x[0], x[0] + e, z - 110, z, 20, Pc - k.eF, "caixa", "lateral_gaveta_tampo"); R.cx(x[1] - e, x[1], z - 110, z, 20, Pc - k.eF, "caixa", "lateral_gaveta_tampo"); gavetas(R, [{ sf: 1, col: 2, lo: z - 110, hi: z, xa: x[0] + e, xb: x[1] - e, fx0: x[0] + 3, fx1: x[1] - 3, z0: z - 124, z1: z - 4, d: Pc - k.eF, prof: Pc - k.eF - 25, cor: "frente", pre: "_tampo" }], k, p); }
      if ((p.esq === "livre" || p.dir === "livre")) R.ferr.push(["Suporte para móvel suspenso", 2]); if (R.ruim) R.avisos.push("As gavetas não cabem com essa medida.");
      R.led = [["atras", "Atrás do tampo, luz na parede", [["x", 0, W, H, 12, 1]], [[0, W, H, H + 350, 0, 1.5]]], ["baixo", "Embaixo do tampo", [["x", x[0], x[1], z, 60, -1]]]]; return R;
    }
  };
  function tg(p) { return p.esq === "gav" || p.dir === "gav"; }

  /* ---------- cama, só para referência ---------- */
  var CAMA = { solteiro: [880, 1880], casal: [1380, 1880], queen: [1580, 1980], king: [1930, 2030] };
  T.cama = {
    n: "Cama (só referência)", em: "parede", mov: true, chao: true, ref: true, ic: '<path d="M3 18v-7h18v7M3 14h18M5 11V7h14v4"/>', tit: function () { return "Cama"; },
    padrao: function () { return { tam: "queen", alt: 550, afas: 40 }; }, campos: [["tam", "Tamanho", [["solteiro", "Solteiro 88×188"], ["casal", "Casal 138×188"], ["queen", "Queen 158×198"], ["king", "King 193×203"]]], ["alt", "Altura com o colchão (mm)", 10], ["afas", "Distância da parede (mm)", 10]],
    calc: function (p) { var R = C.novo(), t = CAMA[p.tam] || CAMA.queen, H = v(p.alt, 550), a = v(p.afas, 40), W = t[0], i, n = W > 1000 ? 2 : 1, l = Math.min(680, W / n - 60); R.tam = [W, H + 110, a + t[1]]; R.info.push("Não entra no corte nem no preço. Serve para acertar a cabeceira e os criados."); R.cx(0, W, 50, H - 250, a, a + t[1], "base", "cama"); R.cx(0, W, H - 250, H, a, a + t[1], "colchao", "cama"); R.cx(-10, W + 10, H - 120, H + 8, a + 600, a + t[1] + 10, "colcha", "cama"); for (i = 0; i < n; i++) { var m = W * (i + .5) / n; R.cx(m - l / 2, m + l / 2, H, H + 110, a + 60, a + 460, "colchao", "cama"); } return R; }
  };

  /* ---------- quem calcula: soma os LEDs encaixados no móvel ---------- */
  C.novo = function () { var R = { pecas: [], caixas: [], ferr: [], avisos: [], info: [], notas: [] }; R.pc = function (nome, qtd, comp, larg, esp, cor, lam, papel) { if (!(qtd > 0 && comp > 0 && larg > 0)) return; comp = r1(comp); larg = r1(larg); lam = lam || "LAM 1C"; papel = papel || (cor === "frente" ? "frente" : "caixa"); var j = R.pecas.filter(function (q) { return q.nome.replace(/_\d+$/, "") === nome && q.comp === comp && q.larg === larg && q.esp === esp && q.cor === cor && q.lam === lam; })[0]; if (j) { j.qtd += qtd; return; } R.pecas.push({ nome: nome, qtd: qtd, comp: comp, larg: larg, esp: esp, cor: cor, lam: lam, papel: papel }); }; R.cx = function (x0, x1, z0, z1, d0, d1, cor, nome) { if (x1 - x0 > .4 && z1 - z0 > .4 && d1 - d0 > .4) R.caixas.push([x0, x1, z0, z1, d0, d1, cor, nome || ""]); }; return R; };
  C.calc = function (c, ctx) {
    if (ctx && ctx.vs && C.porVao && (c.t === "gavint" || c.t === "prat")) return C.porVao(c, ctx);
    var R = T[c.t].calc(c.p, ctx || {}); if ((c.p.gb || c.p.gu) && R.gv && c.p.gn !== R.gv.length) R = T[c.t].calc(Object.assign({}, c.p, { gb: null, gu: null }), ctx || {}); R.notas = R.notas || []; // mudou o número de gavetas: volta ao automático
    (c.leds || []).forEach(function (l) { if (!R.led || !R.led.length) return; var Q = C.novo(); led(Q, l.p, R.led); Q.caixas.forEach(function (x) { R.caixas.push(x); }); Q.ferr.forEach(function (x) { R.ferr.push(x); }); Q.notas.forEach(function (x) { R.notas.push(x); }); });
    var f = {}, o = []; R.ferr.forEach(function (q) { if (f[q[0]]) f[q[0]][1] = Math.round((f[q[0]][1] + q[1]) * 100) / 100; else { f[q[0]] = [q[0], q[1]]; o.push(f[q[0]]); } }); R.ferr = o; return R;
  };
  C.chao = function (c) { if (c.p && +c.p.alto) return false; var f = T[c.t].chao; return typeof f === "function" ? f(c.p) : !!f; };
  C.fino = function (c) { return c.t === "pan" || c.t === "rip" && !(+(c.p && c.p.dw) > 0); }; // painel na parede: os outros móveis encostam na frente dele
  C.tit = function (c) { return T[c.t].tit ? T[c.t].tit(c.p) : T[c.t].n; };

  /* ---------- biblioteca ---------- */
  var g2 = [vaoPad({ b: "gav" }), vaoPad()], P3 = { c: "prat", n: 5 };
  var L = C.LIB = {
    r2: { t: "roup", n: "2 portas de correr", p: {} }, r3: { t: "roup", n: "3 portas de correr", p: { larg: 2700, np: 3, nv: 3, v: [vaoPad({ b: "cab", hb: 950 }), vaoPad({ b: "gav" }), vaoPad()] } },
    ra: { t: "roup", n: "Armário alto, correr", p: { larg: 1000, alt: 2100, prof: 450, mal: 0, nv: 1, v: [vaoPad(P3)] } }, rg2: { t: "roup", n: "2 portas de abrir", p: { larg: 900, porta: "giro", np: 2, recuo: 10, nv: 1, v: [vaoPad({ b: "gav" })] } },
    rg4: { t: "roup", n: "4 portas de abrir", p: { larg: 1800, porta: "giro", np: 4, recuo: 10, v: g2 } }, rc: { t: "roup", n: "Closet aberto", p: { larg: 1800, prof: 500, porta: "sem", recuo: 0, nv: 3, v: [vaoPad({ b: "cab", hb: 950 }), vaoPad(P3), vaoPad({ b: "gav" })] } }, rs: { t: "roup", n: "Sapateira alta", p: { larg: 800, alt: 2100, prof: 400, mal: 0, nv: 1, v: [vaoPad({ c: "livre", b: "sapa", nb: 10, hb: 1900 })] } },
    i1: { t: "int", n: "Cabideiro", v: { c: "cab", b: "nada" } }, i2: { t: "int", n: "Cabideiro duplo", v: { c: "cab", b: "cab", hb: 950 } }, i3: { t: "int", n: "Gavetas + cabideiro", v: { c: "cab", b: "gav", nb: 3, hb: 600 } }, i4: { t: "int", n: "Prateleiras", v: { c: "prat", n: 5, b: "nada" } }, i5: { t: "int", n: "Gavetas + prateleiras", v: { c: "prat", n: 3, b: "gav", nb: 4, hb: 750 } }, i6: { t: "int", n: "Sapateira + cabideiro", v: { c: "cab", b: "sapa", nb: 4, hb: 750 } }, i7: { t: "int", n: "Calceiro + cabideiro", v: { c: "cab", b: "calc", hb: 850 } },
    c2: { t: "gavet", n: "Criado 2 gavetas", p: {} }, c1: { t: "gavet", n: "Criado suspenso", p: { alt: 300, n: 1, nicho: 100, apoio: "susp" }, z: 300 }, cp: { t: "gavet", n: "Criado com pés", p: { alt: 550, apoio: "pes", rod: 150, nicho: 120, n: 1 } }, k4: { t: "gavet", n: "Cômoda 4 gavetas", p: { larg: 900, alt: 950, prof: 450, n: 4 } }, k8: { t: "gavet", n: "Cômoda 8 gavetas", p: { larg: 1500, alt: 950, prof: 450, n: 4, col: 2 } },
    h1: { t: "pan", n: "Cabeceira com LED", p: { cab: 1, larg: 2600, alt: 1200, piso: 1, lc: 1, le: 1, ld: 1 } }, h2: { t: "pan", n: "Cabeceira em placas", p: { cab: 1, larg: 2600, alt: 1200, col: 5, piso: 1 } }, h3: { t: "pan", n: "Cabeceira com rebaixo", p: { cab: 1, larg: 2600, alt: 1200, reb: "h", rpos: 850, piso: 1, lc: 0 } }, h4: { t: "rip", n: "Cabeceira ripada", p: { larg: 2600, alt: 1200, n: 52 }, z: 0 }, cm: { t: "cama", n: "Cama (referência)", p: {} },
    m1: { t: "mesa", n: "Escrivaninha", p: {} }, m2: { t: "mesa", n: "Penteadeira", p: { larg: 1000, dir: "painel", gt: 1, prof: 420 } }, n1: { t: "nic", n: "Nicho", p: {} }, n2: { t: "nic", n: "Estante aberta", p: { larg: 800, alt: 2000, prof: 300, n: 5, piso: 1 } },
    p1: { t: "pan", n: "Painel afastado com LED", p: { lb: 1, le: 1, ld: 1 } }, p2: { t: "pan", n: "Painel com rebaixo", p: { reb: "h", lc: 0 } }, p3: { t: "pan", n: "Painel liso", p: { af: 0, lc: 0 } }, rip: { t: "rip", n: "Painel ripado", p: {} }, engr: { t: "engr", n: "Prateleira engrossada", p: {} },
    l1: { t: "led", n: "Embutir com aba", p: { perf: "emb" } }, l2: { t: "led", n: "Embutir fino", p: { perf: "mini" } }, l3: { t: "led", n: "Sobrepor", p: { perf: "sob" } }, l4: { t: "led", n: "Canto 45°", p: { perf: "canto" } }
  };
  C.G = [["mod", "Modulados", [["balcao"], ["aereo"], ["alto"]]],
    ["dorm", "Dormitório", [["roupeiros", "Roupeiros", ["r2", "r3", "ra", "rg2", "rg4", "rc", "rs"]], ["interior", "Interior", ["i1", "i2", "i3", "i4", "i5", "i6", "i7"], "Solte em cima do vão do roupeiro."], ["criados", "Criados e cômodas", ["c2", "c1", "cp", "k4", "k8"]], ["cabeceiras", "Cabeceiras e cama", ["h1", "h2", "h3", "h4", "cm"]], ["mesas", "Mesas e nichos", ["m1", "m2", "n1", "n2"]]]],
    ["comp", "Complementos", [["paineis", "Painéis", ["p1", "p2", "p3", "rip", "engr"]], ["leds", "LED", ["l1", "l2", "l3", "l4"], "Solte em cima do móvel: o perfil entra nele. Cada barra tem até 3 m."], ["comp", "Componentes", ["tamp", "fpar", "gavint", "prat", "mao"], "Solte em cima de um módulo."]]]];
  C.base = function (id) { var l = L[id]; return l ? { t: l.t, l: l } : { t: id, l: { p: {}, n: T[id] && T[id].n } }; };
  C.par = function (id, ctx) { var b = C.base(id); return Object.assign(T[b.t].padrao(ctx || {}), JSON.parse(JSON.stringify(b.l.p || {}))); };
  C.vao = function (o) { return vaoPad(o); };
  /* miniatura: o próprio móvel, desenhado de frente */
  C.mini = function (id) {
    var b = C.base(id), R, w = 44, h = 34; if (b.t === "int") R = C.calc({ t: "roup", p: Object.assign(T.roup.padrao(), { larg: 900, alt: 2000, rod: 0, porta: "sem", recuo: 0, nv: 1, mal: 0, v: [vaoPad(b.l.v)] }) }); else if (b.t === "led") { var q = perf(b.l.p.perf), s = 20 / 24, a = q[2] * s, c = q[3] * s; return '<svg viewBox="0 0 44 34" aria-hidden="true"><rect x="5" y="8" width="34" height="9" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="' + (22 - a / 2) + '" y="' + (q[0] === "sob" || q[0] === "canto" ? 17 : 17 - c) + '" width="' + a + '" height="' + c + '" fill="#f7b733" stroke="currentColor" stroke-width="1"/><path d="M14 30l3-5M22 31v-5M30 30l-3-5" stroke="#f0a020" stroke-width="1.6" fill="none"/></svg>'; }
    else if (!L[id]) return '<svg viewBox="0 0 24 24" aria-hidden="true" class="cp-ic">' + T[id].ic + "</svg>"; else R = C.calc({ t: b.t, p: C.par(id) });
    var x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, cs = R.caixas.filter(function (c) { return c[6] !== "halo"; }); cs.forEach(function (c) { x0 = Math.min(x0, c[0]); x1 = Math.max(x1, c[1]); z0 = Math.min(z0, c[2]); z1 = Math.max(z1, c[3]); });
    var k = Math.min((w - 4) / (x1 - x0), (h - 2) / (z1 - z0)), ox = (w - (x1 - x0) * k) / 2, oz = (h - (z1 - z0) * k) / 2, F = { frente: "#c98f52", caixa: "#eceae4", metal: "#8e979e", pux: "#55606a", espelho: "#c9dbe3", base: "#8a8177", colchao: "#fafafa", colcha: "#9db3bd", inox: "#c3c7ca", inoxE: "#777d82" };
    return '<svg viewBox="0 0 ' + w + " " + h + '" aria-hidden="true" class="cp-mini">' + cs.sort(function (a, b) { return a[5] - b[5]; }).map(function (c) { var l = /^led/.test(c[6]), a = Math.max(l ? 1.4 : .5, (c[1] - c[0]) * k), b = Math.max(l ? 1.4 : .5, (c[3] - c[2]) * k); return '<rect x="' + (ox + (c[0] - x0) * k).toFixed(1) + '" y="' + (h - oz - (c[3] - z0) * k).toFixed(1) + '" width="' + a.toFixed(1) + '" height="' + b.toFixed(1) + '" fill="' + (l ? "#f7b733" : /^vid:/.test(c[6]) ? "#bcd6dd" : F[c[6]] || "#ddd") + '"' + (l ? "" : ' stroke="#5b5146" stroke-width=".45"') + "/>"; }).join("") + "</svg>";
  };
})();
