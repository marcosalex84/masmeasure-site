/* MASMeasure - pontas do fechamento até o teto (aéreos e armários altos) e torre de geladeira.
   Ponta solta: o fechamento volta pela lateral até a parede de trás. Encostada: não precisa.
   A menos de 10 cm da parede do lado: o usuário escolhe se volta pela lateral ou se a frente segue até a parede (paredes[id].fechL). */
(function () {
  "use strict";
  var C = window.__comps, PERTO = 100; if (!C) return; var v = C.v, T = C.T;
  function api() { return window.__deskApi; }
  function r1(x) { return Math.round(x * 10) / 10; }
  /* grupos de módulos encostados que recebem fechamento, com as pontas já por fora do tamponamento */
  function grupos(A, res, w0, l) {
    var g = []; res.mods.filter(function (m) { return m.k !== "vao" && m.k !== "sobre" && m.k !== "espelho" && !m.zt && A.mPad(m); }).sort(function (a, b) { return a.a - b.a; }).forEach(function (m) {
      var k = m.it && A.cpOk(m) ? C.marg(A.cpMod(w0, l, m.it.i)) : { e: 0, d: 0 }, u = g[g.length - 1], a = m.a - k.e, b = m.b + k.d;
      if (u && a - u.b < 3) { u.b = b; u.ult = m; u.md = k.d; } else g.push({ a: a, b: b, pri: m, ult: m, me: k.e, md: k.d, cont: m.k === "cantoB" });
    }); return g;
  }
  window.__fechar = function (R) {
    var A = api(); if (!A) return R; var p = A.aa(); R.fechPerg = []; if (p.fech !== "sim" || !(A.w(p.fechA) > 0)) return R;
    var S = R.segs, n = S.length, fe = A.Za().fechado && n > 2, t = A.w(p.espFrente) || 18, G = {}, cx = {};
    S.forEach(function (s) {
      var id = s.w.id; G[id] = {}; ["aereo", "alto"].forEach(function (l) { var r = R.res[id][l]; r.lat = []; G[id][l] = r.hs && r.hs.fech > 0 ? grupos(A, r, s.w, l) : []; });
      cx[id] = (A.He(s.w).comps || []).filter(function (c) { return T[c.t] && T[c.t].mov && c.t !== "led" && !C.fino(c); }).map(function (c) { var q = C.calc(c, {}); return { a: A.w(c.x), b: A.w(c.x) + q.tam[0], z0: A.w(c.z), z1: A.w(c.z) + q.tam[1], d0: q.dw || 0, d: (q.dw || 0) + q.tam[2] }; });
    });
    S.forEach(function (s, i) {
      var id = s.w.id; ["aereo", "alto"].forEach(function (l) {
        var r = R.res[id][l], hs = r.hs; if (!G[id][l].length) return; var D = A.w(l === "aereo" ? p.aereoP : p.altoP) || (l === "aereo" ? 350 : 600), z0 = l === "aereo" ? hs.aTop : hs.altoTop, zm = (z0 + hs.H) / 2, ol = l === "aereo" ? "alto" : "aereo";
        G[id][l].forEach(function (g) {
          g.pri.fe = g.pri.fe || { e: 0, d: 0 }; g.ult.fe = g.ult.fe || { e: 0, d: 0 }; g.pri.fe.e += g.me; g.ult.fe.d += g.md;
          ["e", "d"].forEach(function (lado) {
            var esq = lado === "e", x = esq ? g.a : g.b, m = esq ? g.pri : g.ult; if (esq && g.cont) return;
            var cr = esq ? r.crE : r.crD, rx = cr ? esq ? cr.R : s.len - cr.R : 0; if (cr && Math.abs(x - rx) < 40) { m.fe[lado] += cr.R - cr.P - t - (esq ? cr.R - x : x - rx); return; } // encosta no canto reto da outra parede
            // outro móvel encostado, da mesma altura e tão fundo quanto
            if (G[id][ol].some(function (o) { return Math.abs((esq ? o.b : o.a) - x) < 3 && (A.w(ol === "aereo" ? p.aereoP : p.altoP) || 0) >= D - 20; })) return;
            if (cx[id].some(function (c) { return (esq ? c.a < x - 5 && c.b > x - 3 : c.b > x + 5 && c.a < x + 3) && c.z0 < zm && c.z1 > zm && c.d0 < 5 && c.d >= D - 20; })) return;
            var j = esq ? i > 0 ? i - 1 : fe ? n - 1 : -1 : i < n - 1 ? i + 1 : fe ? 0 : -1, dist = 1e9;
            if (j >= 0) { // existe parede do lado: desconta o móvel dela que chega no canto
              var o = S[j], fundo = 0; dist = esq ? x : s.len - x;
              ["aereo", "alto"].forEach(function (y) { if (G[o.w.id][y].some(function (q) { return esq ? q.b > o.len - 3 : q.a < 3 && !q.cont; })) fundo = Math.max(fundo, (A.w(y === "aereo" ? p.aereoP : p.altoP) || 0) + t); });
              if (dist >= fundo - 3) dist -= fundo; if (dist < 2) return;
            }
            if (dist < PERTO) {
              var k = l + "|" + lado, esc = (A.He(s.w).fechL || {})[k]; R.fechPerg.push({ wid: id, l: l, lado: lado, k: k, d: Math.round(dist), i: m.it ? m.it.i : -1, esc: esc || "" });
              if (esc !== "lat") { m.fe[lado] += dist; return; }
            }
            r.lat.push({ x: esq ? x : x - t, z: z0, h: hs.H - z0, d: D, t: t, l: l });
          });
        });
      });
    }); return R;
  };
  /* as laterais entram sozinhas no desenho, na lista de corte e no preço, como o rodapé */
  window.__fechAuto = function (R, w0, out) {
    ["aereo", "alto"].forEach(function (l) { var r = R.res[w0.id] && R.res[w0.id][l]; (r && r.lat || []).forEach(function (q, n) {
      var c = { t: "chapa", x: q.x, z: q.z, p: Object.assign(T.chapa.padrao(), { nome: "Fechamento lateral até o teto", comp: r1(q.d), larg: r1(q.h), esp: q.t, cor: l === "aereo" ? "aereo" : "frente", pos: "ELC", fc1: 1, fc2: 0, fl1: 0, fl2: 0, auto: 1 }) };
      out.push({ c: c, wid: w0.id, livre: true, auto: true, n: "fl" + l + n, x: q.x, z: q.z, ctx: {}, r: C.calc(c, {}) });
    }); });
  };

  /* ---------- fechamento na parede ----------
     O móvel nunca encosta 100% na parede. A tira faz parte do conjunto: a caixa fica do tamanho dela e o móvel ocupa caixa + tira; pedra e rodapé vão até a parede.
     15, 18 ou 25: uma tira de 80. 30 ou 36: duas de 80, laminadas só depois de duplar. Outra largura: uma peça de frente, recuada, atrás da linha das portas. */
  function tiraP(R, L, h, D, av, K, aereo) { // devolve [d0, d1, nome]
    var e = window.__cfgMov ? window.__cfgMov().eF : 18, n = h > 2720 ? [2720, h - 2720] : [h], em = n.length > 1 ? "_emenda" : "", simples = [15, 18, 25].indexOf(L) >= 0, dup = L === 30 || L === 36;
    if (simples) n.forEach(function (y) { R.pc("fechamento_parede" + em, 1, y, 80, L, K, "LAM 1C", "frente"); });
    else if (dup) { n.forEach(function (y) { R.pc("fechamento_parede" + em, 2, y, 80, L / 2, K, "NÃO LAMINAR", "frente"); }); R.ferr.push(["M. fita " + (window.__corNome ? window.__corNome(K) : K) + L + "mm — fita " + (window.__fitaEsp ? window.__fitaEsp("frente") : 1) + "mm", Math.round(h / 10) / 100]); R.notas = (R.notas || []).concat("duplar as duas tiras e laminar com fita de " + L + " mm"); }
    else n.forEach(function (y) { R.pc("fechamento_parede_recuado" + em, 1, y, L, e, K, aereo ? "LAM 1L" : "NÃO LAMINAR", "frente"); });
    return simples || dup ? [D + av - 80, D + av, "fechamento_parede" + em, dup ? L / 2 : 0] : [D - e, D, "fechamento_parede_recuado" + em, 0];
  }
  function desP(R, x0, L, z0, z1, q, K) { if (q[3]) { R.cx(x0, x0 + q[3], z0, z1, q[0], q[1], K, q[2]); R.cx(x0 + q[3], x0 + L, z0, z1, q[0], q[1], K, q[2]); } else R.cx(x0, x0 + L, z0, z1, q[0], q[1], K, q[2]); }
  function comoP(L) { return [15, 18, 25].indexOf(L) >= 0 ? "uma tira de " + L + " × 80" : L === 30 || L === 36 ? "duas tiras de " + L / 2 + " × 80, para duplar" : "peça de frente com " + L + " mm, recuada"; }
  window.__comoP = comoP;
  T.fpar = {
    n: "Fechamento na parede", em: "modulo", ic: '<path d="M3 3v18M6 5h3v15H6zM10 6h10v13H10z"/>',
    padrao: function (c) { return { le: 0, ld: 0, cor: "frente" }; },
    campos: [["le", "Do lado esquerdo (mm, 0 = sem)", 1], ["ld", "Do lado direito (mm, 0 = sem)", 1], ["cor", "Cor", [["frente", "Cor das portas"], ["caixa", "Cor da caixa"]]]],
    calc: function (p, c) {
      var R = C.novo(), K = p.cor === "caixa" ? "caixa" : c.l === "aereo" ? "aereo" : "frente", z0 = c.l === "alto" && c.z0 <= 250 ? 0 : c.z0, h = r1(c.z1 - z0), le = Math.max(0, v(p.le, 0)), ld = Math.max(0, v(p.ld, 0)), av = v(c.avanco, 25);
      if (le) desP(R, -(c.tle || 0) - le, le, z0, c.z1, tiraP(R, le, h, c.D, av, K, c.l === "aereo"), K); if (ld) desP(R, c.W + (c.tld || 0), ld, z0, c.z1, tiraP(R, ld, h, c.D, av, K, c.l === "aereo"), K);
      if (le) R.info.push("Esquerda: " + comoP(le) + "."); if (ld) R.info.push("Direita: " + comoP(ld) + ".");
      if (le || ld) R.info.push("Caixa de " + r1(c.W) + " mm. Com o fechamento, ocupa " + r1(c.W + le + ld + (c.tle || 0) + (c.tld || 0)) + " mm."); else R.avisos.push("Digite a largura de pelo menos um lado."); return R;
    }
  };
  /* torres, roupeiros e outros móveis soltos: o fechamento entra no próprio móvel (p.fle e p.fld) */
  var SOLTO = { torre: 1, tgel: 1, roup: 1 }, calcF = C.calc;
  C.temFpar = function (t) { return !!SOLTO[t]; };
  C.calc = function (c, ctx) {
    var R = calcF(c, ctx), le = SOLTO[c.t] ? Math.max(0, v(c.p.fle, 0)) : 0, ld = SOLTO[c.t] ? Math.max(0, v(c.p.fld, 0)) : 0; if (!le && !ld || !R.tam || R.rot) return R;
    var W = R.tam[0], H = R.tam[1], P = R.tam[2]; R.caixas.forEach(function (b) { b[0] += le; b[1] += le; }); (R.vaos || []).concat(R.vid || []).forEach(function (q) { q[0] += le; q[1] += le; }); R.tam = [W + le + ld, H, P]; R.larg0 = W;
    if (le) desP(R, 0, le, 0, H, tiraP(R, le, H, P, 0, "frente", false), "frente"); if (ld) desP(R, le + W, ld, 0, H, tiraP(R, ld, H, P, 0, "frente", false), "frente"); R.info.push("Com o fechamento na parede, ocupa " + r1(W + le + ld) + " mm."); return R;
  };
  /* quem encosta numa parede do lado e ainda não tem fechamento ali. Canto já ocupado pelo móvel da outra parede não conta */
  window.__encostos = function (R, todos) {
    var A = api(), p = A.aa(), S = R.segs, n = S.length, fe = A.Za().fechado && n > 2, out = [], PR = { balcao: A.w(p.balcaoP) || 550, aereo: A.w(p.aereoP) || 350, alto: A.w(p.altoP) || 600 }, VZ = { balcao: ["balcao", "alto"], aereo: ["aereo", "alto"], alto: ["alto", "balcao", "aereo"] };
    function mods(id, y) { return R.res[id][y].mods.filter(function (m) { return m.k !== "sobre" && m.k !== "espelho" && !(m.k === "vao" && !(m.it && m.it.label)); }); }
    function solt(id) { return (A.He({ id: id }).comps || []).map(function (c, i) { return { c: c, i: i }; }).filter(function (q) { return SOLTO[q.c.t] && !v(q.c.p.ang, 0) && !(v(q.c.p.dw, 0) > 0); }).map(function (q) { var t = C.calc(q.c, {}).tam; return { c: q.c, i: q.i, a: A.w(q.c.x), b: A.w(q.c.x) + t[0], d: t[2] }; }); }
    function ver(s, i, esq, a, b, l, D, faz) {
      var j = esq ? i > 0 ? i - 1 : fe ? n - 1 : -1 : i < n - 1 ? i + 1 : fe ? 0 : -1; if (j < 0) return; var o = S[j], dist = esq ? a : s.len - b; if (dist > PERTO || dist < -2) return;
      var z = D + 60; if (VZ[l].some(function (y) { return mods(o.w.id, y).some(function (g) { return esq ? g.b > o.len - z : g.a < z; }); }) || solt(o.w.id).some(function (g) { return esq ? g.b > o.len - z : g.a < z; })) return; faz(Math.max(0, Math.round(dist)));
    }
    S.forEach(function (s, i) {
      var id = s.w.id; ["balcao", "aereo", "alto"].forEach(function (l) { mods(id, l).forEach(function (m) {
        if (m.k === "vao" || !m.it || !A.cpOk(m)) return; var cp = A.cpMod(s.w, l, m.it.i), g = C.marg(cp), f = cp.filter(function (c) { return c.t === "fpar"; })[0], nao = A.He(s.w).semF || {};
        ["e", "d"].forEach(function (k) { if (m.it.cr === k) return; if (f && v(f.p["l" + k], 0) > 0 || !todos && nao[l + k]) return; ver(s, i, k === "e", m.a - g.e, m.b + g.d, l, PR[l], function (d) { out.push({ wid: id, l: l, i: m.it.i, lado: k, d: d }); }); });
      }); });
      solt(id).forEach(function (q) { var nao = A.He(s.w).semF || {}; ["e", "d"].forEach(function (k) { if (v(q.c.p["fl" + k], 0) > 0 || !todos && nao["comp" + k]) return; ver(s, i, k === "e", q.a, q.b, "alto", q.d, function (d) { out.push({ wid: id, l: "comp", i: q.i, lado: k, d: d }); }); }); });
    }); return out;
  };
  /* espelho lateral: onde a pedra termina numa parede do lado, sem a pedra da outra parede continuar no canto */
  window.__espLat = function (R, s) {
    var A = api(), S = R.segs, i = S.indexOf(s), n = S.length, out = []; if (i < 0 || !R.res[s.w.id]) return out; var fe = A.Za().fechado && n > 2, D = (A.w(A.aa().balcaoP) || 550) + 20;
    A.pedraTr(R.res[s.w.id].balcao).forEach(function (r) { [["e", r.a < 3 && !r.cont], ["d", r.b > s.len - 3]].forEach(function (q) {
      if (!q[1]) return; var esq = q[0] === "e", j = esq ? i > 0 ? i - 1 : fe ? n - 1 : -1 : i < n - 1 ? i + 1 : fe ? 0 : -1; if (j < 0) return; var o = S[j];
      if (A.pedraTr(R.res[o.w.id].balcao).some(function (z) { return esq ? z.b > o.len - D - 60 : z.a < D + 60; })) return; out.push({ x0: esq ? 0 : s.len - 20, x1: esq ? 20 : s.len, d: D });
    }); }); return out;
  };

  /* tamponamento de baixo e de cima: uma peça só por todos os módulos encostados, entre as laterais. Passou de 2720, sai com emenda na divisa dos módulos */
  window.__tampAuto = function (R, w0, out) {
    var A = api(), LIM = 2720;
    ["aereo", "alto"].forEach(function (l) {
      var r = R.res[w0.id] && R.res[w0.id][l]; if (!r || !r.mods.length) return; var hs = r.hs, L = r.mods.filter(function (m) { return m.k !== "vao" && m.k !== "sobre" && m.k !== "espelho"; }).map(function (m) {
        var t = m.it && A.cpOk(m) ? A.cpMod(w0, l, m.it.i).filter(function (c) { return c.t === "tamp"; })[0] : null, z = A.mZ(m, l, hs); var fp = m.it && A.cpOk(m) ? A.cpMod(w0, l, m.it.i).filter(function (c) { return c.t === "fpar"; })[0] : null; return { m: m, fe: fp ? Math.max(0, v(fp.p.le, 0)) : 0, fd: fp ? Math.max(0, v(fp.p.ld, 0)) : 0, a: m.a, b: m.b, z: z, D: A.mP(m, l), p: t && t.p, canto: /^canto/.test(m.k) };
      }).sort(function (a, b) { return a.a - b.a; });
      ["baixo", "cima"].forEach(function (k) {
        if (k === "baixo" && l !== "aereo" || k === "cima" && hs.fech > 0) return; var g = [], u = null;
        function igual(x, y) { return Math.abs(x.b - y.a) < 3 && Math.abs(x.D - y.D) < 1 && Math.abs(x.z[0] - y.z[0]) < 1 && Math.abs(x.z[1] - y.z[1]) < 1; }
        L.forEach(function (q, i) { // o canto L acompanha o módulo do lado
          var p = q.p; if (q.canto && !p) { var v2 = [L[i - 1], L[i + 1]].filter(function (o) { return o && o.p && +o.p[k] && (o.a < q.a ? igual(o, q) : igual(q, o)); })[0]; p = v2 && Object.assign({}, v2.p, { esq: 0, dir: 0 }); }
          if (!p || !+p[k]) { u = null; return; }
          if (u && igual(u.ult, q) && !+u.p.dir && !+p.esq && u.p.esp == p.esp && (u.p.cor || "frente") === (p.cor || "frente") && (k === "baixo" || (u.p.ct || "cheio") === (p.ct || "cheio"))) { u.b = q.b; u.cs.push(q.b); u.ult = q; u.pb = Math.max(u.pb, window.__ptB(q.m, l)); u.p = Object.assign({}, p, { esq: u.p.esq, _d: +p.dir }); }
          else { u = { a: q.a, b: q.b, cs: [q.b], ult: q, pri: q, pb: window.__ptB(q.m, l), p: Object.assign({}, p, { _d: +p.dir }) }; g.push(u); }
        });
        g.forEach(function (u, gi) {
          var p = u.p, e = v(p.esp, 18), av = k === "baixo" ? window.__recB(u.pb || 0) : v(p.avanco, 25), P = u.ult.D + av, tira = k === "cima" && String(p.ct) === "80", prof = tira ? Math.min(80, P) : P, a = u.a - (+p.esq ? 0 : u.pri.fe), b = u.b + (p._d ? 0 : u.ult.fd), z = k === "baixo" ? u.pri.z[0] - e : u.pri.z[1], n = 0, tot, cs = u.cs.slice();
          if (u.pri.m.k === "cantoB") a += av; if (r.crE && Math.abs(u.a - r.crE.R) < 4) a = r.crE.P + av; if (r.crD && r.sg && Math.abs(u.b - (r.sg.len - r.crD.R)) < 4) b = r.sg.len - r.crD.P - av; if (k === "cima" && z + e > hs.H + .5) return; // não sobra altura até o teto
          cs[cs.length - 1] = b; var cortes = [a]; while (b - cortes[cortes.length - 1] > LIM) { var x0 = cortes[cortes.length - 1]; cortes.push(cs.filter(function (c) { return c > x0 + 200 && c - x0 <= LIM && b - c > 150; }).pop() || Math.min(x0 + LIM, b - 200)); } cortes.push(b); tot = cortes.length - 1;
          for (var i = 0; i < tot; i++) {
            var pe = i === 0 && !+p.esq && !u.pri.canto && !u.pri.fe, pd = i === tot - 1 && !p._d && !u.ult.canto && !u.ult.fd, c = { t: "chapa", x: cortes[i], z: z, p: Object.assign(T.chapa.padrao(), { nome: "Tamponamento " + (k === "baixo" ? "embaixo" : "em cima") + (tira ? " 80 mm" : "") + (tot > 1 ? " parte " + (i + 1) + " de " + tot : ""), comp: r1(cortes[i + 1] - cortes[i]), larg: r1(prof), esp: e, cor: p.cor && p.cor !== "frente" ? p.cor : l === "aereo" ? "aereo" : "frente", pos: "CEL", dw: r1(P - prof), fc1: 1, fc2: 0, fl1: pe ? 1 : 0, fl2: pd ? 1 : 0, auto: 1, tampa: 1 }) };
            out.push({ c: c, wid: w0.id, livre: true, auto: true, n: "tp" + l + k + gi + "-" + i, x: c.x, z: z, ctx: {}, off: P - prof, r: C.calc(c, {}) });
          }
        });
      });
    });
  };
  /* pontas de módulo que aparecem, para o tamponamento: nem parede, nem outro móvel do mesmo tamanho encostado */
  window.__pontas = function (R, l) {
    var A = api(), p = A.aa(), S = R.segs, n = S.length, fe = A.Za().fechado && n > 2, t = A.w(p.espFrente) || 18, out = [], PR = { balcao: A.w(p.balcaoP) || 550, aereo: A.w(p.aereoP) || 350, alto: A.w(p.altoP) || 600 }, viz = { balcao: ["balcao", "alto"], aereo: ["aereo", "alto"], alto: ["alto"] }[l];
    function corpo(id, y) { return R.res[id][y].mods.filter(function (m) { return m.k !== "sobre" && m.k !== "espelho" && !(m.k === "vao" && !(m.it && m.it.label)); }); }
    function comps(id) { return (A.He({ id: id }).comps || []).filter(function (c) { return T[c.t] && T[c.t].mov && c.t !== "led" && !C.fino(c); }).map(function (c) { var q = C.calc(c, {}); return { a: A.w(c.x), b: A.w(c.x) + q.tam[0], z0: A.w(c.z), z1: A.w(c.z) + q.tam[1], d0: q.dw || 0, d: (q.dw || 0) + q.tam[2] }; }); }
    S.forEach(function (s, i) {
      var id = s.w.id, res = R.res[id][l], cs = comps(id); corpo(id, l).forEach(function (m) {
        if (m.k === "vao") return; var z = A.mZ(m, l, res.hs), D = A.mP(m, l);
        [["esq", m.a, true], ["dir", m.b, false]].forEach(function (q) {
          var x = q[1], esq = q[2]; if (m.it && m.it.cr === (esq ? "e" : "d")) return; if (esq && m.k === "cantoB" || !esq && m.k === "cantoA") return;
          if (viz.some(function (y) { return corpo(id, y).some(function (o) { return o !== m && Math.abs((esq ? o.b : o.a) - x) < 4; }); })) return;
          if (cs.some(function (c) { return (esq ? c.a < x - 5 && c.b > x - 4 : c.b > x + 5 && c.a < x + 4) && c.z0 <= z[0] + 60 && c.z1 >= z[1] - 60 && c.d0 < 5 && c.d >= D - 20; })) return;
          var j = esq ? i > 0 ? i - 1 : fe ? n - 1 : -1 : i < n - 1 ? i + 1 : fe ? 0 : -1;
          if (j >= 0) { var o = S[j], f = 0, dist = esq ? x : s.len - x; viz.forEach(function (y) { if (corpo(o.w.id, y).some(function (g) { return esq ? g.b > o.len - 4 : g.a < 4; })) f = Math.max(f, PR[y] + t); }); if (dist >= f - 4) dist -= f; if (dist < PERTO) return; }
          out.push({ wid: id, l: l, i: m.it ? m.it.i : -1, lado: q[0], ok: !!(m.it && A.cpOk(m)) });
        });
      });
    }); return out;
  };

  /* ---------- torre de geladeira ----------
     Duas laterais inteiras, do chão até em cima (já são o tamponamento dos lados), vão livre para a geladeira e um aéreo em cima. */
  function sim(x) { return x === true || +x === 1; }
  var ESP = [["15", "15"], ["18", "18"], ["25", "25"]];
  T.tgel = {
    n: "Torre de geladeira", em: "parede", mov: true, chao: true, ic: '<path d="M5 3h14v18H5zM5 7h14M8 8.500h8V21H8zM8 13h8"/>', tit: function () { return "Torre de geladeira"; },
    padrao: function () { var A = api(), p = A ? A.aa() : {}, e = window.__cfgMov ? window.__cfgMov().eF : 18; return { livL: 800, livA: 1850, alt: 2330, prof: 600, esp: e, pa: "tot", fr: "p2", tb: 0, tc: 0, te: e, gela: 1, ft: 0, fe: 1, fd: 1, ap: +(p.aereoP || 350) }; },
    campos: [["livL", "Largura livre para a geladeira (mm)", 10], ["livA", "Altura livre para a geladeira (mm)", 10], ["pa", "Profundidade do armário de cima", [["pad", "Padrão dos aéreos"], ["tot", "Toda a profundidade"]]], ["fr", "Porta de cima", [["basc", "Basculante"], ["p2", "2 portas"]]], ["tb", "Tamponamento embaixo do armário", "sim"], ["tc", "Tamponamento em cima do armário", "sim"], ["te", "Espessura desse tamponamento", ESP, function (p) { return sim(p.tb) || sim(p.tc); }],
      ["alt", "Altura total (mm)", 10], ["prof", "Profundidade das laterais (mm)", 10], ["esp", "Espessura das laterais", ESP], ["ft", "Fechamento até o teto (mm, 0 = sem)", 10], ["fe", "Fechamento na lateral esquerda", "sim", function (p) { return v(p.ft, 0) > 0; }], ["fd", "Fechamento na lateral direita", "sim", function (p) { return v(p.ft, 0) > 0; }], ["gela", "Mostrar a geladeira", "sim"]],
    calc: function (p) {
      var R = C.novo(), k = window.__cfgMov ? window.__cfgMov() : { eF: 18, e: 18 }, eF = k.eF, L = v(p.livL, 800), V = v(p.livA, 1850), H = v(p.alt, 2330), P = v(p.prof, 600), e = v(p.esp, 18), W = L + 2 * e, te = v(p.te, 18), b = sim(p.tb) ? te : 0, c = sim(p.tc) ? te : 0, ft = Math.max(0, v(p.ft, 0)), A = api();
      var pc = P - 20, z0 = V + b, h = H - c - z0; if (p.pa === "pad") pc = Math.min(pc, A ? A.w(A.aa().aereoP) || 350 : 350); var at = P - 20 - pc; // a caixa fica sempre 20 mm recuada da frente das laterais, com a porta por cima: se o armário é raso, a sobra fica atrás
      R.tam = [W, H + ft, P]; if (L < 400 || V < 800 || P < 300) { R.avisos.push("As medidas do vão ficam pequenas demais."); return R; }
      R.pc("lateral_geladeira", 2, H, P, e, "frente", "LAM 2C 2L", "frente"); R.cx(0, e, 0, H, 0, P, "frente", "lateral_geladeira"); R.cx(W - e, W, 0, H, 0, P, "frente", "lateral_geladeira"); if (H > 2730) R.avisos.push("A lateral passa do comprimento da chapa (2750 mm).");
      R.info.push("Vão livre " + L + " × " + V + " mm · por fora " + W + " mm");
      if (h < 150) R.avisos.push("Não sobra altura para o armário de cima: diminua a altura livre ou aumente a altura total."); else {
        var q = window.__modSolto && window.__modSolto({ l: "aereo", tok: p.fr === "basc" ? "basculante" : "2 portas", larg: L, alt: h, prof: pc });
        if (!q) R.avisos.push("O armário de cima não tem lista de peças com essa medida."); else {
          q.pecas.forEach(function (x) { R.pecas.push(x); }); q.ferr.forEach(function (x) { R.ferr.push(x); }); q.cx.concat(q.pux).forEach(function (x) { x = x.slice(); x[0] += e; x[1] += e; x[2] += z0; x[3] += z0; x[4] += at; x[5] += at; R.caixas.push(x); });
          R.info.push("Armário de cima " + r1(h) + " mm de altura, caixa recuada 20 mm da frente das laterais" + (at > 1 ? " · " + r1(at) + " mm livres atrás: fixe nas laterais" : "")); if (p.fr === "basc" && L > 1200) R.avisos.push("Basculante muito larga: confira o pistão ou use 2 portas.");
        }
        if (b) { R.pc("tamponamento_baixo", 1, L, pc + eF, te, "frente", "LAM 2C 2L", "frente"); R.cx(e, W - e, V, V + b, at, at + pc + eF, "frente", "tamponamento_baixo"); }
        if (c) { R.pc("tamponamento_cima", 1, L, pc + eF, te, "frente", "LAM 2C 2L", "frente"); R.cx(e, W - e, H - c, H, at, at + pc + eF, "frente", "tamponamento_cima"); }
      }
      if (ft) { R.pc("fechamento_teto", 1, W, ft, eF, "frente", "LAM 1C", "frente"); R.cx(0, W, H, H + ft, P - eF, P, "frente", "fechamento_teto"); var nl = (sim(p.fe) ? 1 : 0) + (sim(p.fd) ? 1 : 0); if (nl) R.pc("fechamento_teto_lateral", nl, P - eF, ft, eF, "frente", "LAM 1C", "frente"); if (sim(p.fe)) R.cx(0, eF, H, H + ft, 0, P - eF, "frente", "fechamento_teto_lateral"); if (sim(p.fd)) R.cx(W - eF, W, H, H + ft, 0, P - eF, "frente", "fechamento_teto_lateral"); }
      if (sim(p.gela) && !window.__semEletro) gela(R, e + 15, W - e - 15, V - 30, Math.max(400, P - 40)); return R;
    }
  };
  function gela(R, a, b, h, D) { // geladeira inox, só para ver: não entra na lista nem no preço
    var d = D + 65, m = (a + b) / 2, x = function (x0, x1, z0, z1, d0, d1, c) { R.cx(x0, x1, z0, z1, d0, d1, c, "geladeira"); };
    x(a + 6, b - 6, 25, h, 40, D, "inoxE"); x(a + 40, b - 40, 0, 25, 80, D - 40, "inoxE");
    if (b - a >= 830) { x(a, m - 2, 700, h, D, d, "inox"); x(m + 2, b, 700, h, D, d, "inox"); x(a, b, 40, 694, D, d, "inox"); x(m - 45, m - 25, 850, h - 200, d + 25, d + 40, "inoxE"); x(m + 25, m + 45, 850, h - 200, d + 25, d + 40, "inoxE"); x(a + 90, b - 90, 620, 640, d + 25, d + 40, "inoxE"); [[m - 45, m - 25], [m + 25, m + 45]].forEach(function (q) { [860, h - 230].forEach(function (z) { x(q[0], q[1], z, z + 20, d, d + 25, "inoxE"); }); }); [a + 100, b - 120].forEach(function (y) { x(y, y + 20, 620, 640, d, d + 25, "inoxE"); }); }
    else { var c = h - Math.min(620, h * .33); x(a, b, 40, c - 4, D, d, "inox"); x(a, b, c, h, D, d, "inox"); [[c - 560, c - 60], [c + 60, Math.min(h - 80, c + 400)]].forEach(function (q) { x(a + 40, a + 60, q[0], q[1], d + 25, d + 40, "inoxE"); [q[0] + 10, q[1] - 30].forEach(function (z) { x(a + 40, a + 60, z, z + 20, d, d + 25, "inoxE"); }); }); }
  }
  Object.keys(SOLTO).forEach(function (t) { T[t].campos.push(["fle", "Fechamento na parede, esquerda (mm, 0 = sem)", 1], ["fld", "Fechamento na parede, direita (mm, 0 = sem)", 1]); });
  C.LIB.tg = { t: "tgel", n: "Torre de geladeira", p: {} };
  C.G.forEach(function (g) { if (g[0] === "mod") g[2].push(["torres", "Torres", ["tg"], "Vão da geladeira com duas laterais inteiras e um armário em cima."]); });
})();
