/* MASMeasure - módulo composto (balcão e aéreo): a pessoa divide em vãos e escolhe o que vai em cada um.
   Guarda só o desenho no módulo (md.mt). As peças, as ferragens e o 3D saem todos de calc(), com as mesmas regras dos módulos prontos.
   mt: { m: "vao" | "frente" | "livre", fu: 1 com fundo / 0 sem, v: [ { w: largura do vão (0 = automática), p: [partes de cima para baixo] } ] }
   parte: { t: "porta" | "gav" | "basc" | "aberto", h: altura (0 = automática), fl: folhas, ab: lado da dobradiça "e"/"d", pr: prateleiras, g: [pesos], gh: [alturas das frentes], gb: [alturas do corpo de cada gaveta; 0 = automática], gu: [do pé da frente ao corpo; null = automático] }
   Medidas: x da esquerda, z de baixo do módulo, d da parede para a frente. */
window.__mont = (function () {
  "use strict";
  var TRI = [250, 300, 350, 400, 450, 500, 550, 600, 650, 700], MINV = 100, MINP = 70, MAXV = 8;
  function w(x) { x = typeof x === "number" ? x : parseFloat(String(x == null ? "" : x).replace(",", ".")); return isFinite(x) ? x : 0; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function meio(x) { return Math.floor(x * 2 + 1e-6) / 2; } // frentes de meio em meio milímetro; a sobra vai para os frisos
  function cl(o) { return JSON.parse(JSON.stringify(o)); }
  function nv(p) { return { w: 0, p: p }; }
  function porta(fl, pr, h) { return { t: "porta", fl: fl, ab: "", pr: pr, h: h || 0 }; }
  function gav(g, h) { return { t: "gav", g: g.slice(), gh: g.map(function () { return 0; }), h: h || 0 }; }
  function padrao(l) {
    return l === "aereo" ? { m: "vao", fu: 1, v: [nv([porta(1, 1)]), nv([porta(1, 1)])] } : { m: "vao", fu: 1, v: [nv([porta(1, 2)]), nv([gav([1, 1, 1])])] };
  }
  function norma(mt, l) { // nunca deixa um desenho quebrado passar
    mt = mt && mt.v && mt.v.length ? cl(mt) : padrao(l);
    if (["vao", "frente", "livre"].indexOf(mt.m) < 0) mt.m = "vao";
    mt.fu = mt.fu === 0 ? 0 : 1; if (mt.co !== "tele" && mt.co !== "invis") delete mt.co;
    mt.v = mt.v.slice(0, MAXV);
    mt.v.forEach(function (v) {
      v.w = Math.max(0, w(v.w)); if (!v.p || !v.p.length) v.p = [porta(1, 1)];
      v.p.forEach(function (p) {
        p.h = Math.max(0, w(p.h)); p.pr = Math.max(0, Math.min(8, Math.round(w(p.pr))));
        if (p.t === "gav") { if (!p.g || !p.g.length) p.g = [1]; p.g = p.g.slice(0, 6); p.gh = p.g.map(function (x, i) { return Math.max(0, w(p.gh && p.gh[i])); }); var gb = p.g.map(function (x, i) { var y = w(p.gb && p.gb[i] || !i && p.gc); return y > 0 ? Math.max(20, y) : 0; }), gu = p.g.map(function (x, i) { var y = p.gu && p.gu[i]; return y != null && y !== "" && isFinite(+y) ? +y : null; }); if (gu.some(function (y) { return y != null; })) p.gu = gu; else delete p.gu; delete p.gc; if (gb.some(Boolean)) p.gb = gb; else delete p.gb; }
        else if (p.t === "porta") p.fl = p.fl === 2 ? 2 : 1;
        else if (p.t !== "basc" && p.t !== "aberto") p.t = "aberto";
      });
    });
    return mt;
  }
  /* reparte um total entre itens fixos (f > 0) e automáticos (peso). Se os fixos não fecham a conta, ajusta para fechar sempre */
  function reparte(total, l, min) {
    var fx = 0, ps = 0, n = 0; l.forEach(function (q) { if (q.f > 0) fx += q.f; else { ps += q.p; n++; } });
    var res = total - fx, piso = n * min;
    if (n && res >= piso) return l.map(function (q) { return q.f > 0 ? q.f : res * q.p / ps; });
    if (n) { var k = Math.max(0, total - piso) / fx; return l.map(function (q) { return q.f > 0 ? q.f * k : min; }); }
    return l.map(function (q) { return q.f * total / fx; });
  }
  function dob(h) { return h <= 900 ? 2 : h <= 1600 ? 3 : h <= 2000 ? 4 : 5; }

  /* gavetas em duas voltas: a primeira acha as frentes, a regra (gaveta.js) dá a altura e a posição dos corpos, a segunda monta as peças */
  function calc(o) {
    var R = calc1(o, null); if (!R.gv.length) return R; var L = R.gv, em = R.vaos.length > 1 ? function (k) { return "do vão " + (k + 1); } : null;
    window.__gav.resolve(L, R.corr, L.map(function (g) { return g.alt; }), L.map(function (g) { return g.pos; })); R = calc1(o, L); R.gvAv = window.__gav.avisos(L, em); R.avisos = R.avisos.concat(R.gvAv); return R;
  }
  /* o: W H P l e ef eF reb sb fg corr cava fr fd mt */
  function calc1(o, GV) {
    var gvl = [], gi = 0, mt = norma(o.mt, o.l), corr = mt.co || o.corr, W = o.W, H = o.H, P = o.P, e = o.e, sb = o.sb, fg = o.fg, N = mt.v.length, bal = o.l === "balcao", cf = mt.fu === 1, so = cf && !o.reb,
      f7 = cf ? o.ef + 1 : 0, Pd = P - f7, cx = [], lin = [], ix = {}, fe = [], frs = [], vaos = [], dv = [], i, av = [];
    function pc(nome, comp, larg, lam, papel, mat, bx, ax, m) { // uma linha por medida; cada caixa sabe de qual linha veio
      comp = r1(comp); larg = r1(larg); if (comp <= 0 || larg <= 0) return;
      var k = [nome, comp, larg, lam, mat || ""].join("|"), p = ix[k];
      if (!p) { p = ix[k] = { id: "c" + lin.length, nome: nome, qtd: 0, comp: comp, larg: larg, lam: lam, papel: papel || "caixa", mat: mat || null }; lin.push(p); }
      p.qtd++; cx.push({ b: bx, id: p.id, n: nome, c: p.papel === "frente" ? "frente" : p.papel === "fundo" ? "fundo" : "caixa", ax: ax, comp: comp, larg: larg, m: m || null });
    }
    function fer(n, q) { if (!q) return; var a = fe.filter(function (x) { return x[0] === n; })[0]; if (a) a[1] += q; else fe.push([n, q]); }
    /* 1) larguras dos vãos */
    var util = W - 2 * e - (N - 1) * e, vs;
    if (mt.m === "frente") {
      var u = mt.v.map(function (v) { return Math.max.apply(null, v.p.map(function (p) { return p.t === "porta" ? p.fl : 1; })); }), U = u.reduce(function (a, b) { return a + b; }, 0), lf = (W - 2 * sb - (U - 1) * fg) / U, ac = 0, x0 = e;
      vs = u.map(function (q, k) { ac += q; var c = k === N - 1 ? W - e : sb + ac * (lf + fg) - fg / 2 - e / 2, r = c - x0; x0 = c + e; return r; });
    } else vs = reparte(util, mt.v.map(function (v) { return { f: mt.m === "livre" ? v.w : 0, p: 1 }; }), MINV);
    var x = e; vs.forEach(function (a, k) { vaos.push([x, x + a]); x += a; if (k < N - 1) dv.push(x + e / 2); x += e; });
    /* 2) caixa */
    var dl = cf && !o.reb ? Pd : P, lb = bal ? Pd : cf && !o.reb ? Pd : P;
    [0, W - e].forEach(function (a) { pc("lateral", H, dl, bal ? "LAM 1C" : "LAM 1C 1L", "", null, [a, a + e, 0, H, P - dl, P], ["z", "d"]); });
    pc("base", W - 2 * e, lb, "LAM 1C", "", null, [e, W - e, 0, e, P - lb, P], ["x", "d"]);
    if (bal) [[P - 80, P], [so ? o.ef : f7, (so ? o.ef : f7) + 80]].forEach(function (d) { pc("travessa", W - 2 * e, 80, "LAM 1C", "", null, [e, W - e, H - e, H, d[0], d[1]], ["x", "d"]); });
    else pc("base", W - 2 * e, lb, "LAM 1C", "", null, [e, W - e, H - e, H, P - lb, P], ["x", "d"]);
    dv.forEach(function (c) { pc("divisoria", H - 2 * e, Pd, "LAM 1C", "", null, [c - e / 2, c + e / 2, e, H - e, P - Pd, P], ["z", "d"]); });
    if (cf) { var fh = H - (bal || !o.reb ? 1 : 11), fw = W - (o.reb ? 11 : 1), y1 = o.reb ? f7 : f7 - 1; pc("fundo", fh, fw, "NÃO LAMINAR", "fundo", o.fd, [(W - fw) / 2, (W + fw) / 2, (H - fh) / 2, (H + fh) / 2, y1 - o.ef, y1], ["z", "x"]); }
    /* 3) o que vai em cada vão */
    var pg = TRI.filter(function (q) { return q <= P - 50; }).pop() || 250;
    mt.v.forEach(function (v, k) {
      var a = vaos[k][0], b = vaos[k][1], L = b - a, X0 = k ? dv[k - 1] + fg / 2 : sb, X1 = k < N - 1 ? dv[k] - fg / 2 : W - sb, n = v.p.length,
        hs = reparte(H - 2 * sb - (n - 1) * fg, v.p.map(function (p) { return { f: p.h, p: 1 }; }), MINP), z1 = H - sb, partes = [];
      v.p.forEach(function (p, j) { partes.push({ p: p, z1: z1, z0: z1 - hs[j] }); z1 -= hs[j] + fg; });
      partes.forEach(function (q, j) { // divisão entre duas partes: chapa inteira no meio do friso, menos entre gavetas
        var ab = partes[j + 1]; if (!ab) return; var c = (q.z0 + ab.z1) / 2; q.div = ab.p.t === "gav" && q.p.t === "gav" ? null : c;
        if (q.div != null) pc("prat_fixa", L, Pd + (so ? 1 : 0), "LAM 1C", "", null, [a, b, c - e / 2, c + e / 2, P - Pd - (so ? 1 : 0), P], ["x", "d"]);
      });
      partes.forEach(function (q, j) {
        var p = q.p, lo = !partes[j + 1] ? e : q.div != null ? q.div + e / 2 : q.z0, hi = !j ? H - e : partes[j - 1].div != null ? partes[j - 1].div - e / 2 : q.z1, h = q.z1 - q.z0, A = { v: k, p: j, t: p.t, a: a, b: b, lo: lo, hi: hi, z0: q.z0, z1: q.z1, x0: X0, x1: X1, h: h, prat: [], cx: [], fr: [] };
        function frente(nm, t, x0, x1, z0, z1, m) {
          var lx = meio(x1 - x0), hz = meio(z1 - z0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, f = Object.assign({ v: k, p: j, t: t, x0: mx - lx / 2, x1: mx + lx / 2, z0: mz - hz / 2, z1: mz + hz / 2 }, m || {});
          pc(nm, hz, lx, "LAM 2C 2L", "frente", o.fr, [f.x0, f.x1, f.z0, f.z1, P, P + o.eF], ["z", "x"], { t: t, ab: f.ab || "" }); frs.push(f); A.fr.push(f); return f;
        }
        if (p.t !== "gav" && p.pr) {
          var vh = (hi - lo - p.pr * e) / (p.pr + 1), Pp = P - (bal || so ? f7 + 10 : cf ? f7 + 3 : 10);
          if (vh < 40) av.push("As prateleiras do vão " + (k + 1) + " ficaram muito juntas (" + Math.round(vh) + " mm). Tire uma.");
          for (var s = 1; s <= p.pr; s++) { var zs = lo + s * vh + (s - 1) * e; pc("prateleira", L, Pp, "LAM 1C", "", null, [a, b, zs, zs + e, f7, f7 + Pp], ["x", "d"]); A.prat.push([zs, zs + e]); }
          A.vh = vh;
        }
        if (p.t === "porta") {
          if (h < 150) av.push("A porta do vão " + (k + 1) + " ficou com só " + Math.round(h) + " mm de altura.");
          for (var g = 0; g < p.fl; g++) {
            var lx = (X1 - X0 - (p.fl - 1) * fg) / p.fl, xa = X0 + g * (lx + fg), ld = p.fl === 2 ? g ? "d" : "e" : p.ab || (k === N - 1 && N > 1 ? "d" : "e"), f = frente("porta", "porta", xa, xa + lx, q.z0, q.z1, { ab: ld }), nd = dob(f.z1 - f.z0);
            fer(ld === "e" ? k ? "Dobradiças curva" : "Dobradiças reta" : k < N - 1 ? "Dobradiças curva" : "Dobradiças reta", nd); if (!o.cava) fer("Puxador", 1); // na divisória a porta cobre metade da chapa: dobradiça curva
            if (f.x1 - f.x0 > 600) av.push("A porta do vão " + (k + 1) + " ficou com " + Math.round(f.x1 - f.x0) + " mm de largura. Use 2 portas ou mais uma divisória.");
          }
        } else if (p.t === "basc") { frente("porta_basc", "basc", X0, X1, q.z0, q.z1); fer("Dobradiças reta", X1 - X0 > 900 ? 3 : 2); fer(bal ? "Pistão Inverso" : "Pistão", 2); if (!o.cava) fer("Puxador", 1); }
        else if (p.t === "gav") {
          var m = p.g.length, tp = p.g.map(function (x, y) { return { f: p.gh[y], p: x }; }), S = 0, liv = h - (m - 1) * fg, ex = 0;
          tp.forEach(function (x) { if (!x.f) { S += x.p; ex += (x.p - 1) * fg; } }); // gavetão = 2 gavetas + o friso delas
          var ga = reparte(liv - ex, tp, 60).map(function (x, y) { return tp[y].f ? x : x + (tp[y].p - 1) * fg; }), zt = q.z1;
          if (ga.some(function (x) { return x < 0; })) ga = tp.map(function () { return liv / m; });
          ga.forEach(function (gh, y) {
            var f = frente("frente_gav", "gav", X0, X1, zt - gh, zt, { g: y }), FH = f.z1 - f.z0, bw = L - (corr === "invis" ? 12 : 26), ti = bw - 2 * e, mx = (a + b) / 2, G, la, zl; zt -= gh + fg;
            if (!GV) { gvl.push({ z0: f.z0, z1: f.z1, lo: y === m - 1 && (!partes[j + 1] || q.div != null) ? lo : null, hi: !y && (!j || partes[j - 1].div != null) ? hi : null, col: k, p: j, y: y, alt: p.gb ? p.gb[y] : 0, pos: p.gu ? p.gu[y] : null }); return; }
            G = GV[gi++]; la = G.h; zl = G.b;
            if (G.baixa || ti < 60) { av.push(G.baixa ? "Uma gaveta do vão " + (k + 1) + " ficou baixa demais (" + Math.round(FH) + " mm de frente)." : "O vão " + (k + 1) + " é estreito demais para gaveta."); if (la < 20 || ti <= 20) return; }
            [mx - bw / 2, mx + bw / 2 - e].forEach(function (c) { pc("lat_gav", pg, la, "LAM 1C", "", null, [c, c + e, zl, zl + la, P - pg, P], ["d", "z"]); });
            [P - pg, P - e].forEach(function (d) { pc("trav_gav", ti, la - 15 - o.ef, "LAM 1C", "", null, [mx - ti / 2, mx + ti / 2, zl + 10 + o.ef, zl + la - 5, d, d + e], ["x", "z"]); });
            pc("fundo_gav", pg, ti + 24, "NÃO LAMINAR", "fundo", o.fd, [mx - ti / 2 - 12, mx + ti / 2 + 12, zl + 10, zl + 10 + o.ef, P - pg, P], ["d", "x"]);
            f.la = la; f.gv = G; G.id = ix[["lat_gav", r1(pg), r1(la), "LAM 1C", ""].join("|")].id; fer((corr === "invis" ? "trilho invisível " : "trilho telescópico ") + pg + "mm", 1); if (!o.cava) fer("Puxador", 1); A.cx.push([mx - bw / 2, mx + bw / 2, zl, zl + la, G]);
          });
        }
        vaos[k].p = vaos[k].p || []; vaos[k].p.push(A);
      });
      if (L < 150) av.push("O vão " + (k + 1) + " ficou com só " + Math.round(L) + " mm.");
    });
    return { gv: GV || gvl, mt: mt, W: W, H: H, P: P, e: e, l: o.l, vaos: vaos, dv: dv, pecas: lin, ferr: fe, cx: cx, frs: frs, avisos: av, curso: pg, atras: P - pg - f7, corr: corr, titulo: (bal ? "Balcão" : "Aéreo") + " composto, " + N + (N > 1 ? " vãos" : " vão") };
  }

  /* onde cada peça fica, já com o que a pessoa mudou na lista de corte. Devolve no mesmo formato do __caixa */
  function monta(pecas, cxs) {
    var por = {}, B = [], H = 0; pecas.forEach(function (p) { if (!p.cp) por[p.id] = window.__pfl ? window.__pfl.cheia(p) : p; });
    cxs.forEach(function (c) {
      var p = por[c.id]; if (!p || w(p.qtd) <= 0) return; var b = c.b.slice();
      [[c.ax[0], w(p.comp) - c.comp], [c.ax[1], w(p.larg) - c.larg]].forEach(function (q) { if (Math.abs(q[1]) < .05) return; if (q[0] === "d") b[4] -= q[1]; else { var i = q[0] === "x" ? 0 : 2; b[i] -= q[1] / 2; b[i + 1] += q[1] / 2; } });
      if (p.pb) { b[2] -= w(p.pb) / 2; b[3] -= w(p.pb) / 2; } if (c.n === "lateral") H = Math.max(H, b[3]); B.push([b[0], b[1], b[2], b[3], b[4], b[5], c.c, c.n, p, c.m]);
    });
    return { cx: window.__pfl ? window.__pfl.corta(B, {}) : B, H: H, rod: 0, falta: [] };
  }

  /* pontos da parede (tomada, água, cuba...) contra o que está na frente deles. pts: x e z já contados a partir do módulo */
  function confere(R, pts) {
    var out = [];
    (pts || []).forEach(function (q) {
      var a = q.x - q.w / 2, b = q.x + q.w / 2, c = q.z - q.h / 2, d = q.z + q.h / 2, r = null, molha = /[aá]gua|a\. ?(fria|quente)|esgoto|registro|g[aá]s|sif[aã]o|cuba/i.test(q.nome);
      if (b <= 0 || a >= R.W || d <= 0 || c >= R.H) return;
      function bate(x0, x1, z0, z1) { return b > x0 && a < x1 && d > z0 && c < z1; }
      if (bate(0, R.e, 0, R.H) || bate(R.W - R.e, R.W, 0, R.H)) r = ["bad", "na lateral do módulo"];
      R.dv.forEach(function (x, i) { if (!r && bate(x - R.e / 2, x + R.e / 2, R.e, R.H - R.e)) r = ["bad", "atrás da divisória entre os vãos " + (i + 1) + " e " + (i + 2)]; });
      R.vaos.forEach(function (v, i) {
        if (r) return;
        v.p.forEach(function (p, j) {
          if (r) return; var s = v.p[j + 1];
          if (s && s.t + p.t !== "gavgav" && bate(v[0], v[1], (p.z0 + s.z1) / 2 - R.e / 2, (p.z0 + s.z1) / 2 + R.e / 2)) r = ["bad", "na chapa que divide o vão " + (i + 1)];
          else if (p.t === "gav" && p.cx.some(function (g) { return bate(g[0], g[1], g[2], g[3]); })) r = q.pedra ? [molha ? "bad" : "med", (molha ? "em cima da gaveta do vão " : "perto da gaveta do vão ") + (i + 1)] : [molha ? "bad" : "med", "atrás da gaveta do vão " + (i + 1) + ": sobram " + Math.round(R.atras) + " mm"];
          else if (p.prat.some(function (g) { return bate(v[0], v[1], g[0], g[1]); })) r = ["med", "na altura da prateleira do vão " + (i + 1)];
        });
        if (!r && a < v[1] && b > v[0]) r = ["ok", "livre, no vão " + (i + 1)];
      });
      out.push({ q: q, s: r ? r[0] : "ok", t: r ? r[1] : "livre" });
    });
    return out;
  }

  /* ---------- tela de montar ---------- */
  var COR = { ok: "#1f8a5b", med: "#c77700", bad: "#c62828" };
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function desenho(R, res, sel, larg, alt) {
    var mL = 46, mT = 40, mB = 46, mR = 14, k = Math.min((larg - mL - mR) / R.W, (alt - mT - mB) / R.H), w0 = R.W * k + mL + mR, h0 = R.H * k + mT + mB, s = [];
    function X(x) { return +(mL + x * k).toFixed(1); } function Z(z) { return +(mT + (R.H - z) * k).toFixed(1); }
    function ret(x0, x1, z0, z1, a) { s.push('<rect x="' + X(x0) + '" y="' + Z(z1) + '" width="' + Math.max(.5, (x1 - x0) * k).toFixed(1) + '" height="' + Math.max(.5, (z1 - z0) * k).toFixed(1) + '" ' + a + "/>"); }
    function txt(x, y, t, a) { s.push('<text x="' + x + '" y="' + y + '" ' + (a || "") + ">" + String(t).replace(/(\d)\.(\d)/, "$1,$2") + "</text>"); }
    ret(0, R.W, 0, R.H, 'class="mt-fd"');
    R.vaos.forEach(function (v) { v.p.forEach(function (p) { p.cx.forEach(function (g) { ret(g[0], g[1], g[2], g[3], 'class="mt-gv' + (g[4] && g[4].bate ? " bad" : "") + '"'); }); }); });
    R.cx.forEach(function (c) { if (/^(lateral|base|divisoria|prat_fixa|prateleira)$/.test(c.n) || c.n === "travessa" && c.b[5] === R.P) ret(c.b[0], c.b[1], c.b[2], c.b[3], 'class="mt-cx"'); });
    res.forEach(function (q) { var p = q.q; ret(Math.max(-30, p.x - p.w / 2), Math.min(R.W + 30, p.x + p.w / 2), Math.max(0, p.z - p.h / 2), Math.min(R.H, p.z + p.h / 2), 'fill="' + COR[q.s] + '" fill-opacity=".85" rx="2" class="mt-pt"'); });
    R.frs.forEach(function (f) {
      ret(f.x0, f.x1, f.z0, f.z1, 'class="mt-fr"'); var mx = X((f.x0 + f.x1) / 2), y0 = Z(f.z1), y1 = Z(f.z0), lw = (f.x1 - f.x0) * k;
      if (f.t === "porta") { var h = X(f.ab === "e" ? f.x0 : f.x1), o = X(f.ab === "e" ? f.x1 : f.x0); s.push('<path class="mt-ab" d="M' + o + " " + y0 + "L" + h + " " + (y0 + y1) / 2 + "L" + o + " " + y1 + '"/>'); }
      else if (f.t === "basc") s.push('<path class="mt-ab" d="M' + X(f.x0) + " " + y1 + "L" + mx + " " + y0 + "L" + X(f.x1) + " " + y1 + '"/>');
      else s.push('<path class="mt-px" d="M' + (mx - Math.min(18, lw / 4)) + " " + (y0 + Math.min(9, (y1 - y0) / 3)) + "h" + 2 * Math.min(18, lw / 4) + '"/>');
      if (f.t === "gav" && y1 - y0 > 24) txt(mx, y1 - 5, r1(f.z1 - f.z0), 'class="mt-t2"');
      if (f.t === "gav" && y1 - y0 > 46 && f.la) txt(mx, (y0 + y1) / 2 + 3, "corpo " + r1(f.la), 'class="mt-t2"');
    });
    R.vaos.forEach(function (v, i) {
      v.p.forEach(function (p, j) {
        var on = sel.v === i && sel.p === j; if (p.t === "aberto") txt(X((p.a + p.b) / 2), Z((p.lo + p.hi) / 2) + 3, "aberto", 'class="mt-t2"');
        s.push('<rect data-v="' + i + '" data-p="' + j + '" class="mt-h' + (on ? " on" : "") + '" x="' + X(v[0]) + '" y="' + Z(p.hi) + '" width="' + ((v[1] - v[0]) * k).toFixed(1) + '" height="' + ((p.hi - p.lo) * k).toFixed(1) + '"/>');
      });
      var yb = mT + R.H * k + 14, c = X((v[0] + v[1]) / 2); s.push('<path class="mt-ct" d="M' + X(v[0]) + " " + (yb - 7) + "v8M" + X(v[1]) + " " + (yb - 7) + "v8M" + X(v[0]) + " " + (yb - 3) + "H" + X(v[1]) + '"/>');
      txt(c, yb + 11, r1(v[1] - v[0]), 'class="mt-t' + (sel.v === i ? " on" : "") + '"'); if ((v[1] - v[0]) * k > 34) txt(c, yb + 24, "vão " + (i + 1), 'class="mt-t2"');
      var f = R.frs.filter(function (q) { return q.v === i; }); if (f.length) { var z = Math.max.apply(null, f.map(function (q) { return q.z1; })); f.filter(function (q) { return q.z1 === z; }).forEach(function (q) { if ((q.x1 - q.x0) * k > 24) txt(X((q.x0 + q.x1) / 2), mT - 8, r1(q.x1 - q.x0), 'class="mt-t3"'); }); }
    });
    txt(mL, 14, "largura das frentes", 'class="mt-t3" style="text-anchor:start"'); txt(18, mT + R.H * k / 2, Math.round(R.H), 'class="mt-t" transform="rotate(-90 18 ' + (mT + R.H * k / 2) + ')"');
    return '<svg width="' + w0.toFixed(0) + '" height="' + h0.toFixed(0) + '" viewBox="0 0 ' + w0.toFixed(1) + " " + h0.toFixed(1) + '" role="img" aria-label="Módulo visto de frente, com as frentes transparentes">' + s.join("") + "</svg>";
  }
  var CSS = "#mtUI{position:fixed;inset:0;z-index:9000;background:var(--bg,#f3f5f7);color:var(--ink,#1b2733);display:flex;flex-direction:column;font-size:14px}#mtUI .mt-top{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#101a27;color:#fff}#mtUI .mt-top b{font-size:17px;flex:1}#mtUI .mt-top small{opacity:.75}" +
    "#toast{z-index:9100!important}#mtUI .mt-m{flex:1;min-height:0;display:flex}#mtUI .mt-d{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;background:#fff;overflow:hidden;padding:6px}#mtUI .mt-c{width:380px;overflow:auto;padding:12px 14px 20px;border-left:1px solid rgba(0,0,0,.12);background:var(--panel,#f3f5f7)}#mtUI .mt-f{display:flex;gap:10px;padding:10px 14px calc(10px + env(safe-area-inset-bottom));border-top:1px solid rgba(0,0,0,.12);background:var(--panel,#fff)}#mtUI .mt-f .btn{flex:1;min-height:46px}" +
    "#mtUI .mt-c .rm-ang-t{display:block;margin:12px 0 5px}#mtUI .mt-g{display:flex;flex-wrap:wrap;gap:6px}#mtUI .mt-g .btn{min-height:40px;padding:6px 11px}#mtUI .mt-g .btn.on{background:var(--tape,#0f7b83);color:#fff}#mtUI h3{margin:16px 0 2px;font-size:15px;border-top:1px solid rgba(0,0,0,.12);padding-top:12px}#mtUI h3:first-child{border:0;padding-top:0;margin-top:0}#mtUI .mt-n{display:flex;gap:6px;align-items:center}#mtUI .mt-n input{width:92px;text-align:center;min-height:40px}#mtUI .mt-n .btn{min-width:42px;min-height:40px}" +
    "#mtUI .mt-pl{margin:4px 0;display:flex;gap:7px;align-items:flex-start;line-height:1.35}#mtUI .mt-pl i{flex:none;width:11px;height:11px;border-radius:3px;margin-top:4px}" +
    "#mtUI svg{max-width:100%;max-height:100%;touch-action:manipulation}.mt-fd{fill:#faf8f4}.mt-cx{fill:#e6dfd2;stroke:#7b6f5d;stroke-width:.8}.mt-gv{fill:#cfd8dc;fill-opacity:.35;stroke:#7d8b92;stroke-width:.7;stroke-dasharray:3 2}.mt-gv.bad{fill:#e53935;fill-opacity:.45;stroke:#c62828;stroke-dasharray:none}.mt-fr{fill:#b9834a;fill-opacity:.2;stroke:#8a5a28;stroke-width:1.3}.mt-pt{stroke:#fff;stroke-width:.8}.mt-ab{fill:none;stroke:#8a5a28;stroke-width:.8;stroke-dasharray:4 3}.mt-px{stroke:#55606a;stroke-width:2.4;stroke-linecap:round}.mt-h{fill:transparent;cursor:pointer}.mt-h.on{fill:#0fa3ad;fill-opacity:.16;stroke:#0f7b83;stroke-width:2.2}.mt-ct{stroke:#5b6770;fill:none;stroke-width:.8}#mtUI text{text-anchor:middle;font:600 12px sans-serif;fill:#26323c;pointer-events:none}#mtUI .mt-t.on{fill:#0f7b83}#mtUI .mt-t2{font:500 10.5px sans-serif;fill:#5b6770}#mtUI .mt-t3{font:600 11px sans-serif;fill:#8a5a28}" +
    "@media(max-width:820px){#mtUI .mt-m{flex-direction:column}#mtUI .mt-d{flex:none;height:43vh}#mtUI .mt-f{gap:8px;padding-left:10px;padding-right:10px}#mtUI .mt-f button{padding-left:8px;padding-right:8px}#mtUI .mt-f .mt-ok,#mtUI .mt-f button:last-child{flex:2 0 auto}#mtUI .mt-c{width:auto;flex:1;border-left:0;border-top:1px solid rgba(0,0,0,.12)}}";

  /* c: l W H P z0, calc(mt, W), pts(W) e larg(W) -> largura que cabe; ok(mt, W), cancela() */
  function abrir(c) {
    var A = window.__deskApi, el = A.f, mt = norma(c.mt, c.l), W = c.W, sel = { v: 0, p: 0 }, hist = [], ant = document.activeElement;
    if (!document.getElementById("mtCss")) { var st = document.createElement("style"); st.id = "mtCss"; st.textContent = CSS; document.head.appendChild(st); }
    var u = el("section"); u.id = "mtUI"; u.setAttribute("role", "dialog"); u.setAttribute("aria-modal", "true"); u.setAttribute("aria-label", "Montar módulo composto");
    var top = el("div", "mt-top"), tt = el("b", "", "Módulo composto"), md = el("small"), m = el("div", "mt-m"), d = el("div", "mt-d"), b = el("div", "mt-c"), ft = el("div", "mt-f");
    top.appendChild(tt); top.appendChild(md); m.appendChild(d); m.appendChild(b); u.appendChild(top); u.appendChild(m); u.appendChild(ft); document.body.appendChild(u);
    var bv = A.ma("Desfazer", "", function () { var h = hist.pop(); if (!h) return; mt = h.mt; W = h.W; sel = h.sel; pinta(); });
    ft.appendChild(A.ma("Cancelar", "", function () { fecha(); c.cancela(); })); ft.appendChild(bv); ft.appendChild(A.ma("OK, colocar no projeto", "primary", function () { fecha(); c.ok(norma(mt, c.l), W); }));
    function fecha() { u.remove(); removeEventListener("resize", traco); document.removeEventListener("keydown", tecla, true); if (ant && ant.focus) try { ant.focus(); } catch (x) {} }
    function tecla(e) { e.stopPropagation(); if (e.key === "Escape") { e.preventDefault(); fecha(); c.cancela(); } } document.addEventListener("keydown", tecla, true); addEventListener("resize", traco);
    function muda(fn) { hist.push({ mt: cl(mt), W: W, sel: cl(sel) }); if (hist.length > 60) hist.shift(); fn(); mt = norma(mt, c.l); sel.v = Math.max(0, Math.min(sel.v, mt.v.length - 1)); sel.p = Math.max(0, Math.min(sel.p, mt.v[sel.v].p.length - 1)); pinta(); }
    function rot(t) { b.appendChild(el("span", "rm-ang-t", t)); }
    function nota(t, r) { b.appendChild(el("p", "rm-note" + (r ? " bad" : ""), t)); }
    function esc2(ops, at, fn) { var g = el("div", "mt-g"); ops.forEach(function (o) { var x = A.ma(o[1], o[0] === at ? "on" : "", function () { fn(o[0]); }); x.setAttribute("aria-pressed", o[0] === at); g.appendChild(x); }); b.appendChild(g); return g; }
    function num(t, v, passo, fn) {
      rot(t); var g = el("div", "mt-n"), i = el("input", "rm-in"); i.type = "text"; i.inputMode = "decimal"; i.value = String(r1(v)).replace(".", ","); i.setAttribute("aria-label", t);
      function vai(x) { if (x > 0 && Math.abs(x - v) > .04) fn(x); else i.value = String(r1(v)).replace(".", ","); }
      i.addEventListener("change", function () { vai(w(i.value)); }); i.addEventListener("keydown", function (e) { if (e.key === "Enter") i.blur(); }); g.appendChild(A.ma("−", "", function () { vai(v - passo); })); g.appendChild(i); g.appendChild(A.ma("+", "", function () { vai(v + passo); })); b.appendChild(g); return g;
    }
    function traco() { var R = c.calc(mt, W); d.innerHTML = desenho(R, confere(R, c.pts(W)), sel, Math.max(240, d.clientWidth - 12), Math.max(170, d.clientHeight - 12)); }
    d.addEventListener("click", function (e) { var h = e.target.closest && e.target.closest(".mt-h"); if (!h) return; sel = { v: +h.dataset.v, p: +h.dataset.p }; pinta(true); });
    function chave(v) { return v.p.map(function (p) { return p.t === "gav" ? "g" + p.g.join("") : p.t === "porta" ? "p" + p.fl : p.t[0]; }).join("+"); }
    var PR = c.l === "balcao" ? 2 : 1, PRONTOS = [["p1", "1 porta", function () { return [porta(1, PR)]; }], ["p2", "2 portas", function () { return [porta(2, PR)]; }], ["g1", "1 gaveta", function () { return [gav([1])]; }], ["g11", "2 gavetas", function () { return [gav([1, 1])]; }], ["g111", "3 gavetas", function () { return [gav([1, 1, 1])]; }], ["g1111", "4 gavetas", function () { return [gav([1, 1, 1, 1])]; }], ["g11111", "5 gavetas", function () { return [gav([1, 1, 1, 1, 1])]; }],
      ["g112", "2 gavetas + gavetão", function () { return [gav([1, 1, 2])]; }], ["g12", "1 gaveta + gavetão", function () { return [gav([1, 2])]; }], ["g1+p1", "Gaveta + porta", function () { return [gav([1], 170), porta(1, 1)]; }], ["g1+p2", "Gaveta + 2 portas", function () { return [gav([1], 170), porta(2, 1)]; }], ["b", "Basculante", function () { return [{ t: "basc", pr: 0, h: 0 }]; }], ["a", "Aberto", function () { return [{ t: "aberto", pr: 1, h: 0 }]; }]];
    if (c.l === "aereo") PRONTOS = PRONTOS.filter(function (x) { return ["p1", "p2", "b", "a", "g1", "g11", "g111"].indexOf(x[0]) >= 0; });
    function pinta(soSel) {
      var R = c.calc(mt, W), v = mt.v[sel.v], pt = v.p[sel.p], VR = R.vaos[sel.v], PA = VR.p[sel.p], st0 = b.scrollTop, res = confere(R, c.pts(W)); md.textContent = Math.round(W) + " × " + Math.round(R.H) + " × " + Math.round(R.P) + " mm"; bv.disabled = !hist.length; traco(); b.textContent = "";
      var ruim = res.filter(function (q) { return q.s !== "ok"; }); R.avisos.forEach(function (t) { nota(t, true); });
      if (res.length) { rot("Pontos atrás do módulo"); res.sort(function (x, y) { return "bmo".indexOf(x.s[0]) - "bmo".indexOf(y.s[0]); }).forEach(function (q) { var l = el("div", "mt-pl"), i = el("i"); i.style.background = COR[q.s]; l.appendChild(i); l.appendChild(el("span", "", q.q.nome + ": " + q.t + ".")); b.appendChild(l); }); }
      rot("Divisórias"); var g = el("div", "mt-g");
      if (mt.v.length < MAXV) g.appendChild(A.ma("+ Colocar divisória", "", function () { if ((W - 2 * R.e - mt.v.length * R.e) / (mt.v.length + 1) < 150) { A.Ga("Não cabe mais uma divisória nesta largura."); return; } muda(function () { var n = cl(v); n.w = 0; mt.v.splice(sel.v + 1, 0, n); if (mt.m === "livre") v.w = 0; sel = { v: sel.v + 1, p: 0 }; }); }));
      if (mt.v.length > 1) g.appendChild(A.ma("Tirar este vão", "dk-del", function () { muda(function () { mt.v.splice(sel.v, 1); }); })); b.appendChild(g);
      if (mt.v.length > 1) {
        rot("Como dividir a largura"); esc2([["vao", "Vãos iguais"], ["frente", "Frentes iguais"], ["livre", "Eu escolho"]], mt.m, function (k) { muda(function () { if (k === "livre" && mt.m !== "livre") mt.v.forEach(function (q) { q.w = 0; }); mt.m = k; }); });
        nota(mt.m === "vao" ? "Todos os vãos têm a mesma medida por dentro. As frentes das pontas ficam um pouco maiores." : mt.m === "frente" ? "Todas as portas têm a mesma largura por fora. Os vãos das pontas ficam um pouco menores. Vão de 2 portas conta como dois." : "Escolha um vão e digite a largura dele.");
      }
      var hv; b.appendChild(hv = el("h3", "", "Vão " + (sel.v + 1) + " de " + mt.v.length)); nota("Toque num vão do desenho para escolher.");
      var gvs = R.gv.filter(function (g) { return g.col === sel.v; });
      if (gvs.length) window.__gav.painel(b, { f: el, ma: A.ma }, gvs, gvs.map(function (g) { return g.alt; }), gvs.map(function (g) { return g.pos; }), function (gb, gu) {
        muda(function () { v.p.forEach(function (q, ip) { if (q.t !== "gav") return; function pega(l, z) { return q.g.map(function (x, y) { var r = z; gvs.forEach(function (g, n) { if (g.p === ip && g.y === y && l && l[n] != null) r = l[n]; }); return r; }); } q.gb = pega(gb, 0); q.gu = pega(gu, null); }); });
        var n = c.calc(mt, W).gvAv.filter(function (t) { return (R.gvAv || []).indexOf(t) < 0; }); if (n.length) A.Ga("Atenção: " + n[0]);
      }, { umvao: true, cls: "mt-n", refaz: function () { pinta(true); }, av: gvs.some(function (g) { return g.bate; }) ? R.gvAv : [] });
      rot("O que vai neste vão"); esc2(PRONTOS, chave(v), function (k) { muda(function () { v.p = PRONTOS.filter(function (x) { return x[0] === k; })[0][2](); sel.p = 0; }); pinta(true); });
      num("Largura do vão, por dentro (mm)", VR[1] - VR[0], 10, function (x) { muda(function () { if (mt.m !== "livre") { mt.m = "livre"; mt.v.forEach(function (q) { q.w = 0; }); } if (mt.v.length > 1) { v.w = Math.max(MINV, x); if (mt.v.every(function (q) { return q.w > 0; })) mt.v[sel.v === mt.v.length - 1 ? sel.v - 1 : mt.v.length - 1].w = 0; } }); });
      if (mt.m === "livre" && mt.v.length > 1) nota(v.w ? "Medida fixa. Os vãos sem medida dividem o que sobra." : "Automático: divide o que sobra dos outros.");
      var mv = el("div", "mt-g"); mv.style.marginTop = "8px";
      if (mt.m === "livre" && v.w) mv.appendChild(A.ma("Largura automática", "", function () { muda(function () { v.w = 0; }); }));
      if (sel.v) mv.appendChild(A.ma("← Trocar de lugar", "", function () { muda(function () { mt.v.splice(sel.v - 1, 0, mt.v.splice(sel.v, 1)[0]); sel.v--; }); })); if (sel.v < mt.v.length - 1) mv.appendChild(A.ma("Trocar de lugar →", "", function () { muda(function () { mt.v.splice(sel.v + 1, 0, mt.v.splice(sel.v, 1)[0]); sel.v++; }); }));
      if (mt.v.length > 1) mv.appendChild(A.ma("Igual em todos os vãos", "", function () { muda(function () { mt.v.forEach(function (q) { if (q !== v) q.p = cl(v.p); }); }); }));
      if (mv.children.length) b.appendChild(mv);
      if (v.p.length > 1) { rot("Parte escolhida, de cima para baixo"); esc2(v.p.map(function (p, i) { return [i, i + 1 + ". " + nomeP(p)]; }), sel.p, function (i) { sel.p = i; pinta(); }); }
      if (pt.t === "porta") {
        if (pt.fl === 1) { rot("Dobradiça da porta"); esc2([["e", "Na esquerda"], ["d", "Na direita"]], PA.fr[0].ab, function (k) { muda(function () { pt.ab = k; }); }); }
      }
      if (pt.t !== "gav") { rot("Prateleiras"); esc2([0, 1, 2, 3, 4, 5].map(function (n) { return [n, String(n)]; }), pt.pr, function (n) { muda(function () { pt.pr = n; }); }); if (pt.pr) nota("Espaços iguais de " + String(r1(PA.vh)).replace(".", ",") + " mm."); }
      else if (pt.g.length > 1) {
        PA.fr.forEach(function (f, i) { num("Altura da " + (i + 1) + "ª frente, de cima para baixo (mm)", f.z1 - f.z0, 10, function (x) { muda(function () { pt.gh[i] = Math.max(80, x); if (pt.gh.every(function (h) { return h > 0; })) pt.gh[i === pt.gh.length - 1 ? i - 1 : pt.gh.length - 1] = 0; }); }); });
        if (pt.gh.some(function (h) { return h > 0; })) { var g0 = el("div", "mt-g"); g0.style.marginTop = "8px"; g0.appendChild(A.ma("Voltar às alturas automáticas", "", function () { muda(function () { pt.gh = pt.gh.map(function () { return 0; }); }); })); b.appendChild(g0); }
      }
      if (v.p.length > 1) num("Altura desta parte (mm)", PA.h, 10, function (x) { muda(function () { pt.h = Math.max(80, x); if (v.p.every(function (q) { return q.h > 0; })) v.p[sel.p === v.p.length - 1 ? sel.p - 1 : v.p.length - 1].h = 0; }); });
      rot("Dividir o vão em cima e embaixo"); var dg = el("div", "mt-g"); [["porta", "+ Porta"], ["gav", "+ Gaveta"], ["basc", "+ Basculante"], ["aberto", "+ Aberto"]].forEach(function (q) { if (v.p.length < 5) dg.appendChild(A.ma(q[1], "", function () { muda(function () { v.p.splice(sel.p + 1, 0, q[0] === "gav" ? gav([1]) : q[0] === "porta" ? porta(1, 0) : { t: q[0], pr: 0, h: 0 }); sel.p++; }); })); }); if (v.p.length > 1) dg.appendChild(A.ma("Tirar esta parte", "dk-del", function () { muda(function () { v.p.splice(sel.p, 1); }); })); b.appendChild(dg);
      b.appendChild(el("h3", "", "Módulo inteiro"));
      num("Largura total do módulo (mm)", W, 10, function (x) { var y = c.larg(Math.max(250, Math.round(x))); if (y < x - .5) A.Ga("Só cabe até " + Math.round(y) + " mm neste lugar."); if (Math.abs(y - W) > .5) muda(function () { W = y; }); else pinta(); });
      if (mt.v.some(function (q) { return q.p.some(function (x) { return x.t === "gav"; }); })) { rot("Corrediça das gavetas"); esc2([["tele", "Telescópica"], ["invis", "Invisível"]], R.corr, function (k) { muda(function () { mt.co = k; }); }); nota(R.corr === "invis" ? "Corpo da gaveta 12 mm mais estreito que o vão." : "Corpo da gaveta 26 mm mais estreito que o vão."); }
      rot("Fundo"); esc2([[1, "Com fundo"], [0, "Sem fundo"]], mt.fu, function (k) { muda(function () { mt.fu = k; }); });
      b.scrollTop = soSel ? b.clientHeight < 420 ? hv.offsetTop - b.offsetTop - 4 : 0 : st0; tt.textContent = "Módulo composto" + (ruim.length ? " · " + ruim.length + (ruim.length > 1 ? " avisos" : " aviso") : "");
    }
    pinta(); b.tabIndex = -1; b.focus({ preventScroll: true });
  }
  /* folha de montagem: a caixa de frente, sem portas, com as medidas entre as chapas. D: {T, L, y} do PDF; q: quadro */
  function temCotas(md) { return !!md && !!md.cxM && (!!md.mtB || md.cxM.some(function (b) { return /^(divisoria|divis_fixa)$/.test(b[7]) && b[1] - b[0] < 40; })); }
  function cotas(md, D, q, hex) {
    var B = md.cxM.filter(function (b) { return /^(lateral|base|travessa|divisoria|divis_fixa|prat_fixa|prateleira|rodape)$/.test(b[7]); }), n = function (x) { return String(r1(x)).replace(".", ","); };
    var x0 = Math.min.apply(null, B.map(function (b) { return b[0]; })), x1 = Math.max.apply(null, B.map(function (b) { return b[1]; })), z0 = Math.min.apply(null, B.map(function (b) { return b[2]; })), z1 = Math.max.apply(null, B.map(function (b) { return b[3]; }));
    var V = B.filter(function (b) { return b[1] - b[0] < 40 && b[3] - b[2] > 100; }).sort(function (a, b) { return a[0] - b[0]; }), dvs = V.filter(function (b) { return b[7] !== "lateral"; }), mB = dvs.length ? 62 : 44;
    var k = Math.min((q.w - 74) / (x1 - x0), (q.h - mB - 26) / (z1 - z0)), ox = q.x + 46 + (q.w - 74 - (x1 - x0) * k) / 2, oy = q.y + 16, C = "0.05 0.49 0.53", P = "0.12 0.15 0.19";
    function X(x) { return ox + (x - x0) * k; } function Z(z) { return oy + (z1 - z) * k; }
    function hor(a, b, y, t, c, f) { if (b - a < .5) return; D.L(X(a), y, X(b), y, c, .6); [a, b].forEach(function (x) { D.L(X(x), y - 3, X(x), y + 3, c, .6); }); D.T((X(a) + X(b)) / 2, y + f + 1.5, t, f, !0, c, "c"); }
    function ret(b, cor) { D.y(X(b[0]), Z(b[3]), (b[1] - b[0]) * k, (b[3] - b[2]) * k, cor, "0.25 0.25 0.25", .5); }
    B.filter(function (b) { return b[7] === "travessa"; }).concat(B.filter(function (b) { return b[7] !== "travessa"; })).forEach(function (b) { ret(b, /^(divisoria|divis_fixa|prat_fixa)$/.test(b[7]) ? "0.80 0.88 0.89" : "0.93 0.92 0.89"); });
    /* gavetas: o corpo, tracejado, com a altura da lateral e quanto ele fica acima da chapa de baixo */
    var lt = md.cxM.filter(function (b) { return b[7] === "lat_gav"; }).sort(function (a, b) { return a[2] - b[2] || a[0] - b[0]; }), gs = [];
    lt.forEach(function (b) { var g = gs.filter(function (o) { return !o.f && Math.abs(o.z0 - b[2]) < .5 && Math.abs(o.z1 - b[3]) < .5 && b[0] > o.x0 && !V.some(function (v) { return v[0] > o.x0 && v[1] < b[1] && v[2] < b[3] && v[3] > b[2]; }); })[0]; if (g) { g.x1 = b[1]; g.f = 1; } else gs.push({ x0: b[0], x1: b[1], z0: b[2], z1: b[3] }); });
    /* vãos */
    var cols = [], hz = B.filter(function (b) { return b[3] - b[2] < 40 && b[1] - b[0] > 60; });
    function cheia(b) { return b[3] - b[2] > (z1 - z0) * .6; }
    var VF = V.filter(cheia); VF.forEach(function (b, i) { var c = VF[i + 1]; if (c && c[0] - b[1] > 20) cols.push([b[1], c[0]]); });
    var yb = Z(z0) + 11;
    cols.forEach(function (c) {
      hor(c[0], c[1], yb, n(c[1] - c[0]), C, Math.max(5.5, Math.min(9, (c[1] - c[0]) * k / 3.2)));
      var m = (c[0] + c[1]) / 2, hs = hz.filter(function (b) { return b[0] < m && b[1] > m && b[7] !== "travessa" || b[7] === "travessa" && b[0] < m && b[1] > m; }).map(function (b) { return [b[2], b[3]]; }).sort(function (a, b) { return a[0] - b[0]; }), u = [];
      hs.forEach(function (h) { var l = u[u.length - 1]; if (l && h[0] <= l[1] + .5) l[1] = Math.max(l[1], h[1]); else u.push(h.slice()); });
      var lar = (c[1] - c[0]) * k, xc = X(c[0]) + Math.min(9, lar * .14);
      gs.forEach(function (g) {
        if (g.x0 < c[0] - 1 || g.x1 > c[1] + 1) return; var ch = hs.filter(function (h) { return h[1] <= g.z0 + 1; }).pop(), y0 = Z(g.z1), y1 = Z(g.z0), xa = X(g.x0), xb = X(g.x1), f = Math.max(5, Math.min(7.5, lar / 12, (y1 - y0) / 2.6)); [[xa, y0, xb, y0], [xb, y0, xb, y1], [xb, y1, xa, y1], [xa, y1, xa, y0]].forEach(function (l) { D.L(l[0], l[1], l[2], l[3], "0.45 0.45 0.45", .5, !0); });
        var tx = xc + 4 + 24, mx = lar > 95 ? (Math.max(tx, xa) + xb) / 2 : (xa + xb) / 2 + 6; D.T(mx, (y0 + y1) / 2 - .5, "gaveta " + n(g.z1 - g.z0), f, !1, P, "c"); if (ch) D.T(mx, (y0 + y1) / 2 + f + .5, "a " + n(g.z0 - ch[1]) + " da chapa", f, !1, P, "c");
      });
      u.forEach(function (h, i) { var s = u[i + 1]; if (!s || s[0] - h[1] < 15) return; var a = Z(h[1]), b = Z(s[0]), f = Math.max(5.5, Math.min(8.5, (a - b) * .7, lar / 5)); D.L(xc, a, xc, b, C, .6); [a, b].forEach(function (y) { D.L(xc - 2.5, y, xc + 2.5, y, C, .6); }); var t = n(s[0] - h[1]); if (gs.length) D.y(xc + 3, (a + b) / 2 - f * .5, t.length * f * .56 + 2, f, "1 1 1"); D.T(xc + 4, (a + b) / 2 + f * .35, t, f, !0, C); });
    });
    var yt = yb;
    if (dvs.filter(cheia).length) { yt += 18; var at = X(x0); D.L(at, yt, X(dvs.filter(cheia).pop()[0]), yt, P, .5); D.L(at, yt - 3, at, yt + 3, P, .5); dvs.filter(cheia).forEach(function (b) { D.L(X(b[0]), yt - 3, X(b[0]), yt + 3, P, .5); D.T(X(b[0]) - 2, yt + 8.5, n(b[0] - x0), 7, !1, P, "r"); }); D.T(q.x + 4, yt + 2.5, "da ponta até", 5.5, !1, "0.35 0.4 0.45"); D.T(q.x + 4, yt + 9, "a divisória", 5.5, !1, "0.35 0.4 0.45"); }
    hor(x0, x1, yt + 18, n(x1 - x0), P, 8.5);
    if (gs.length) D.T(q.x + 4, q.y + q.h - 2, "Tracejado: o corpo da gaveta, com a altura da lateral e a distância até a chapa de baixo.", 6.5, !1, "0.35 0.4 0.45");
    var xl = X(x0) - 9; D.L(xl, Z(z0), xl, Z(z1), P, .6); [z0, z1].forEach(function (z) { D.L(xl - 3, Z(z), xl + 3, Z(z), P, .6); }); D.T(xl - 5, (Z(z0) + Z(z1)) / 2 + 3, n(z1 - z0), 8.5, !0, P, "r");
  }
  function nomeP(p) { return p.t === "gav" ? p.g.length === 1 ? "gaveta" : p.g.length + " gavetas" : p.t === "porta" ? p.fl === 2 ? "2 portas" : "porta" : p.t === "basc" ? "basculante" : "aberto"; }
  function resumo(mt, l) { return norma(mt, l).v.map(function (v, i) { return "Vão " + (i + 1) + ": " + v.p.map(nomeP).join(" + "); }).join(" · "); }
  return { padrao: padrao, norma: norma, calc: calc, monta: monta, confere: confere, abrir: abrir, resumo: resumo, cotas: cotas, temCotas: temCotas };
})();
