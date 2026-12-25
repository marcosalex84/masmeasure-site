/* MASMeasure - ferramentas de medir dentro do ambiente: trena, linha guia (verde, paralela a uma linha do projeto) e entre módulos.
   As linhas guia ficam salvas no projeto (proj.guias) e os módulos encostam nelas. Trena e "entre módulos" são só para olhar. */
window.__medir = function (E) {
  "use strict";
  var A = E.A, modo = null, meds = [], pares = [], pA = null, pB = null, par1 = null, src = null, prev = null, sel = null, cob = null, dn = null, arr = false, dedo = false, VERDE = "#0f9d4f", AZUL = "#0b6bcb";
  var IC = { trena: '<path d="M3 15L15 3l6 6L9 21z"/><path d="M7 11l2 2M10 8l3 3M13 5l2 2"/>', guia: '<path d="M5 3v18"/><path d="M15 3v18" stroke-dasharray="3 2"/><path d="M8 12h4M10.500 10.500L12 12l-1.500 1.500"/>', entre: '<path d="M3 5h5v14H3zM16 5h5v14h-5z"/><path d="M9.500 12h5"/>' };
  var DICA = { trena: "Toque no primeiro ponto e depois no segundo. Ela gruda nas pontas e nas linhas.", guia: "Pegue uma linha (canto da parede, piso, móvel) e arraste até o lugar.", entre: "Toque em um módulo e depois no outro." };
  var css = document.createElement("style");
  css.textContent = ".md-p{display:flex;flex-direction:column;gap:10px;flex:none}.md-m{display:flex;flex-wrap:wrap;gap:6px}.md-m button{flex:1 1 auto;display:flex;align-items:center;justify-content:center;gap:5px;min-height:44px;padding:0 6px;border:0;border-radius:9px;background:var(--panel-2);font-size:13px;font-weight:600;white-space:nowrap}.md-m button[aria-pressed=true]{background:var(--tape);color:var(--tape-ink)}.md-m svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.md-d{margin:0;font-size:14px;line-height:1.35}.md-d{min-height:38px}.md-e{display:flex;gap:6px;align-items:center;font-size:13px;min-height:44px}.md-e input{flex:1 1 40px;width:40px;min-width:0;max-width:90px;padding:0 4px;text-align:center}.md-e .btn{white-space:nowrap}.md-e .btn{min-height:36px;padding:0 10px;font-size:13px}";
  document.head.appendChild(css);
  var P = A.f("div", "md-p"), lin = A.f("div", "md-m"), dica = A.f("p", "md-d"), ed = A.f("div", "md-e"), bts = {}; dica.setAttribute("role", "status");
  [["trena", "Trena"], ["guia", "Linha guia"], ["entre", "Entre módulos"]].forEach(function (m) { var b = A.f("button"); b.type = "button"; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[m[0]] + "</svg>"; b.appendChild(A.f("span", "", m[1])); b.addEventListener("click", function () { liga(m[0]); }); bts[m[0]] = b; lin.appendChild(b); });
  P.appendChild(lin); P.appendChild(dica); P.appendChild(ed);

  function guias() { return (A.aa().guias || []).filter(function (g) { return E.walls()[g.w]; }); }
  function zera() { pA = pB = par1 = src = prev = cob = dn = null; arr = false; }
  function liga(m) { zera(); sel = null; modo = m; E.botao.setAttribute("aria-pressed", !!m); Object.keys(bts).forEach(function (k) { bts[k].setAttribute("aria-pressed", k === m); }); E.cv.style.cursor = m ? "crosshair" : "grab"; mostra(); E.pedir(); }
  function sair() { meds = []; pares = []; liga(null); }
  function mostra(t) {
    if (!modo) return; dica.textContent = t || (modo === "guia" && src ? "Agora toque no lugar para onde a linha vai." : modo === "trena" && pA ? "Agora toque no segundo ponto." : modo === "entre" && par1 ? par1.nome + ". Agora toque no outro módulo." : DICA[modo]);
    ed.textContent = ""; var tem = modo === "guia" ? guias().length : modo === "trena" ? meds.length : pares.length;
    if (sel && modo === "guia") {
      ed.appendChild(A.f("span", "", "Distância")); var i = document.createElement("input"); i.className = "rm-in"; i.type = "text"; i.inputMode = "decimal"; i.value = Math.abs(sel.v - sel.o); i.setAttribute("aria-label", "Distância da linha em milímetros");
      i.addEventListener("change", function () { var n = Math.round(A.w(i.value)), sg = sel.v < sel.o ? -1 : 1; if (!(n >= 0)) return; sel.v = Math.max(0, Math.min(maxi(sel), sel.o + sg * n)); A.Ea(); mostra(); E.pedir(); }); i.addEventListener("keydown", function (e) { if (e.key === "Enter") i.blur(); });
      ed.appendChild(i); ed.appendChild(A.ma("Apagar", "", apaga));
    }
    if (tem) ed.appendChild(A.ma(modo === "guia" ? "Apagar todas" : "Limpar", "", function () { if (modo === "guia") { A.aa().guias = []; sel = src = null; A.Ea(); } else if (modo === "trena") { meds = []; pA = pB = null; } else { pares = []; par1 = null; } mostra(); E.pedir(); }));
  }
  function apaga() { if (!sel) return false; var g = A.aa().guias; g.splice(g.indexOf(sel), 1); sel = src = null; A.Ea(); mostra(); E.pedir(); return true; }
  function alt(s) { return A.Ue(s.w); }
  function maxi(g) { var s = E.walls()[g.w]; return g.t === "v" ? Math.round(s.len) : g.t === "h" ? Math.round(alt(s)) : 20000; }

  /* ---------- linhas do projeto ---------- */
  function piso(s, d) { // linha no piso, paralela à parede s, de lado a lado do ambiente
    var p = E.ponto(s, 0, d, 0), lo = -1e9, hi = 1e9, m = s.len / 2;
    E.segs().forEach(function (q) { if (q === s) return; var det = s.u[0] * q.u[1] - s.u[1] * q.u[0]; if (Math.abs(det) < 1e-4) return; var dx = q.a[0] - p[0], dy = q.a[1] - p[1], x = (dx * q.u[1] - dy * q.u[0]) / det, y = (dx * s.u[1] - dy * s.u[0]) / det; if (y < -2 || y > q.len + 2) return; if (x < m) lo = Math.max(lo, x); else hi = Math.min(hi, x); });
    if (lo < -1e8) lo = 0; if (hi > 1e8) hi = s.len; return [E.ponto(s, lo, d, 0), E.ponto(s, hi, d, 0)];
  }
  function pontas(g) { var s = E.walls()[g.w]; return g.t === "v" ? [E.ponto(s, g.v, 0, 0), E.ponto(s, g.v, 0, alt(s))] : g.t === "h" ? [E.ponto(s, 0, 0, g.v), E.ponto(s, s.len, 0, g.v)] : piso(s, g.v); }
  function linhas() {
    var e = E.base().e, o = [], vis = {};
    function L(s, t, v, a, b, k, g) { o.push({ s: s, w: s.w.id, t: t, v: v, a: a, b: b, k: k, g: g }); }
    function ret(s, x0, x1, z0, z1, d, k) { L(s, "v", x0, E.ponto(s, x0, d, z0), E.ponto(s, x0, d, z1), k); L(s, "v", x1, E.ponto(s, x1, d, z0), E.ponto(s, x1, d, z1), k); L(s, "h", z0, E.ponto(s, x0, d, z0), E.ponto(s, x1, d, z0), k); L(s, "h", z1, E.ponto(s, x0, d, z1), E.ponto(s, x1, d, z1), k); }
    E.segs().forEach(function (s) {
      if (E.escondida(s, e)) return; vis[s.w.id] = 1; ret(s, 0, s.len, 0, alt(s), 0, "parede");
      (s.w.aberturas || []).forEach(function (q) { var a = A.w(q.esquerda), z = q.tipo === "porta" ? 0 : A.w(q.peitoril); if (A.w(q.largura) && A.w(q.altura)) ret(s, a, a + A.w(q.largura), z, z + A.w(q.altura), 0, "abertura"); });
    });
    E.corpos().forEach(function (c) { if (!vis[c.wid]) return; ret(c.s, c.x0, c.x1, c.z0, c.z1, c.d, "movel"); ret(c.s, c.x0, c.x1, c.z0, c.z1, 0, "movel"); [[c.x0, c.z0], [c.x1, c.z0], [c.x0, c.z1], [c.x1, c.z1]].forEach(function (q) { L(c.s, null, 0, E.ponto(c.s, q[0], 0, q[1]), E.ponto(c.s, q[0], c.d, q[1]), "movel"); }); });
    guias().forEach(function (g) { if (!vis[g.w]) return; var p = pontas(g); L(E.walls()[g.w], g.t, g.v, p[0], p[1], "guia", g); }); return o;
  }
  /* primeira superfície no caminho do raio: móvel, parede ou piso */
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function sup(r, cs) {
    var m = null; E.segs().forEach(function (s) { if (E.escondida(s, r.o)) return; var n = r.d[0] * s.n[0] + r.d[1] * s.n[1]; if (n < 1e-4) return; var t = ((s.a[0] - r.o[0]) * s.n[0] + (s.a[1] - r.o[1]) * s.n[1]) / n, x = (r.o[0] + r.d[0] * t - s.a[0]) * s.u[0] + (r.o[1] + r.d[1] * t - s.a[1]) * s.u[1], z = r.o[2] + r.d[2] * t; if (t > 0 && x > -1 && x < s.len + 1 && z > -1 && z < alt(s) + 1 && (!m || t < m.t)) m = { t: t, s: s, k: "parede" }; });
    if (r.d[2] < -1e-4) { var tp = -r.o[2] / r.d[2]; if (tp > 0 && (!m || tp < m.t)) m = { t: tp, k: "piso", s: null }; }
    cs.forEach(function (c) { if (E.escondida(c.s, r.o)) return; var t = E.noRaio(r, c.s, [c.x0, 0, c.z0], [c.x1, c.d, c.z1]); if (t != null && t > 0 && (!m || t < m.t)) m = { t: t, s: c.s, k: "movel", c: c }; }); return m;
  }
  function mais(o, d, t) { return [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t]; }
  function visivel(p, cs, o) { var d = [p[0] - o[0], p[1] - o[1], p[2] - o[2]], l = Math.sqrt(dot(d, d)), h = sup({ o: o, d: [d[0] / l, d[1] / l, d[2] / l] }, cs); return !h || h.t > l - 25; }
  function pegaPonto(ev, soLinha) {
    var r = E.raio(ev), b = E.base(), cs = E.corpos(), h = sup(r, cs), q = E.cv.getBoundingClientRect(), mx = ev.clientX - q.left, my = ev.clientY - q.top, rp = dedo ? 22 : 11, rl = dedo ? 18 : 8, pts = [], ls = [];
    linhas().forEach(function (l) {
      if (soLinha && !l.t) return; var s = corta(l.a, l.b, b); if (!s) return; var a = E.projetar(s[0], b), c = E.projetar(s[1], b); if (!a || !c) return;
      if (!soLinha) [[l.a, a], [l.b, c]].forEach(function (v) { var pr = E.projetar(v[0], b), d = pr ? Math.hypot(pr[0] - mx, pr[1] - my) : 1e9; if (d < rp) pts.push({ d: d, P: v[0], l: l }); });
      var vx = c[0] - a[0], vy = c[1] - a[1], L2 = vx * vx + vy * vy, k = L2 ? Math.max(0, Math.min(1, ((mx - a[0]) * vx + (my - a[1]) * vy) / L2)) : 0, d = Math.hypot(a[0] + vx * k - mx, a[1] + vy * k - my); if (d >= rl) return;
      ls.push({ d: d - (l.k === "guia" ? 2 : 0), P: perto(r, s[0], s[1]), l: l });
    });
    function esc(v) { v.sort(function (x, y) { return x.d - y.d; }); for (var i = 0; i < v.length && i < 12; i++) if (v[i].l.k === "guia" || visivel(v[i].P, cs, r.o)) return v[i]; return null; }
    var p = esc(pts) || esc(ls); if (p) return { P: p.P, ponta: pts.indexOf(p) >= 0, l: p.l, h: h };
    return h ? { P: mais(r.o, r.d, h.t), l: null, h: h } : null;
  }
  function perto(r, a, b) { // ponto da linha a-b mais perto do raio
    var u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w0 = [a[0] - r.o[0], a[1] - r.o[1], a[2] - r.o[2]], A1 = dot(u, u), B1 = dot(u, r.d), D1 = dot(u, w0), E1 = dot(r.d, w0), k = A1 - B1 * B1; k = Math.abs(k) < 1e-6 ? 0 : (B1 * E1 - D1) / k; return mais(a, u, Math.max(0, Math.min(1, k)));
  }
  function corta(a, b, B) { // tira o pedaço que fica atrás da câmera
    var za = (a[0] - B.e[0]) * B.f[0] + (a[1] - B.e[1]) * B.f[1] + (a[2] - B.e[2]) * B.f[2], zb = (b[0] - B.e[0]) * B.f[0] + (b[1] - B.e[1]) * B.f[1] + (b[2] - B.e[2]) * B.f[2], N = 62; if (za < N && zb < N) return null;
    function m(k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; } if (za < N) return [m((N - za) / (zb - za)), b]; if (zb < N) return [a, m((N - za) / (zb - za))]; return [a, b];
  }

  /* ---------- linha guia ---------- */
  function destino(ev, l) { // para onde vai a cópia da linha l
    var r = E.raio(ev), h = sup(r, []), s = l.s, t = l.t, o = l.v, v, x, z, W = E.walls();
    if (h && h.k === "piso" && (t === "p" || t === "h" && l.v === 0 && l.k === "parede")) { var g = mais(r.o, r.d, h.t); v = -((g[0] - s.a[0]) * s.n[0] + (g[1] - s.a[1]) * s.n[1]); return fecha("p", s, v, t === "p" ? o : 0); }
    if (t === "p") return null;
    if (h && h.k === "parede" && h.s !== s && l.k === "parede") { // linha do canto ou do piso: vale para a parede apontada
      if (t === "h") { if (Math.abs(l.v) < 1 || Math.abs(alt(h.s) - l.v) < 1) s = h.s; }
      else [[0, 0], [1, h.s.len]].forEach(function (k) { var c = E.ponto(h.s, k[1], 0, 0); if (Math.hypot(c[0] - l.a[0], c[1] - l.a[1]) < 5) { s = h.s; o = k[1]; } });
    }
    var n = r.d[0] * s.n[0] + r.d[1] * s.n[1]; if (Math.abs(n) < 1e-4) return null; var k = ((s.a[0] - r.o[0]) * s.n[0] + (s.a[1] - r.o[1]) * s.n[1]) / n; if (k <= 0) return null;
    x = (r.o[0] + r.d[0] * k - s.a[0]) * s.u[0] + (r.o[1] + r.d[1] * k - s.a[1]) * s.u[1]; z = r.o[2] + r.d[2] * k; return fecha(t, s, t === "v" ? x : z, o, k);
  }
  function fecha(t, s, v, o, dist) {
    var g = { w: s.w.id, t: t, v: v, o: Math.round(o) }, mx = maxi(g), im = 9 * 2 * (dist || E.cam().dist) * E.base().tan / Math.max(1, E.cv.clientHeight), m = null; v = Math.max(0, Math.min(mx, v));
    var c = linhas().filter(function (q) { return q.w === g.w && q.t === t; }).map(function (q) { return q.v; }); if (t !== "p") c.push(mx / 2);
    c.forEach(function (y) { var d = Math.abs(y - v); if (d < im && Math.abs(y - o) > 1 && (m == null || d < Math.abs(m - v))) m = y; }); g.v = Math.round(m == null ? v : m); return g;
  }

  /* ---------- toque ---------- */
  function quadro(s, p) { var v = [p[0] - s.a[0], p[1] - s.a[1]]; return [v[0] * s.u[0] + v[1] * s.u[1], -(v[0] * s.n[0] + v[1] * s.n[1]), p[2]]; }
  function reto(a, p) { // quase na horizontal ou na vertical: endireita
    var s = a.s || p.h && p.h.s || E.segs()[0]; if (!s || p.ponta) return p.P; var x = quadro(s, a.P), y = quadro(s, p.P), d = Math.hypot(y[0] - x[0], y[1] - x[1], y[2] - x[2]), lim = Math.min(60, d * .03); if (p.l && p.l.t) lim = Math.min(lim, 25);
    for (var i = 0; i < 3; i++) if (Math.abs(y[i] - x[i]) < lim) y[i] = x[i]; return E.ponto(s, y[0], y[1], y[2]);
  }
  function qual(ev) { var h = sup(E.raio(ev), E.corpos()); return h && h.k === "movel" ? h.c : null; }
  function down(ev) {
    dedo = ev.pointerType === "touch"; dn = { x: ev.clientX, y: ev.clientY, mov: false }; arr = false; var p;
    if (modo === "entre") { if (!qual(ev)) return false; arr = true; return true; }
    if (modo === "trena") { p = pegaPonto(ev); if (!p) return false; arr = true; if (!pA) { pA = { P: p.P, s: p.l ? p.l.s : p.h && p.h.s }; dn.novo = true; pB = null; } else pB = reto(pA, p); mostra(); E.pedir(); return true; }
    if (src) { prev = destino(ev, src); dn.vai = true; arr = true; E.pedir(); return true; }
    p = pegaPonto(ev, true); if (!p || !p.l) { if (sel) { sel = null; mostra(); } return false; } src = p.l; sel = p.l.g || null; arr = true; dn.novo = true; mostra(); E.pedir(); return true;
  }
  function move(ev) {
    if (!dn) return; if (!dn.mov && Math.hypot(ev.clientX - dn.x, ev.clientY - dn.y) < (dedo ? 10 : 5)) return; dn.mov = true; var p;
    if (modo === "trena") { p = pegaPonto(ev); if (p) { pB = reto(pA, p); cob = p; } } else if (modo === "guia") prev = destino(ev, src) || prev; E.pedir();
  }
  function up(ev, cancela) {
    if (!arr) return; var d = dn; arr = false; dn = null; if (cancela) { if (d && d.novo) zera(); pB = prev = null; mostra(); E.pedir(); return; }
    if (modo === "entre") { if (!d.mov) { var c = qual(ev); if (c) { if (!par1) par1 = c; else { if (id(par1) !== id(c)) pares.push([id(par1), id(c)]); par1 = null; } } } }
    else if (modo === "trena") { if (d.mov || !d.novo) { var p = pegaPonto(ev), q = p ? reto(pA, p) : pB; if (q && Math.hypot(q[0] - pA.P[0], q[1] - pA.P[1], q[2] - pA.P[2]) > 1) { meds.push({ a: pA.P, b: q, s: pA.s || p && p.h && p.h.s }); pA = pB = null; } } }
    else if (d.mov || d.vai) {
      prev = destino(ev, src) || prev; if (prev && Math.abs(prev.v - prev.o) >= 1) { var a = A.aa(), ja = guias().filter(function (g) { return g.w === prev.w && g.t === prev.t && g.v === prev.v; })[0]; if (ja) sel = ja; else { (a.guias || (a.guias = [])).push(prev); sel = prev; A.Ea(); } } src = prev = null;
    }
    cob = null; mostra(); E.pedir();
  }
  function passa(ev) { // mouse sem apertar: mostra onde vai grudar
    dedo = false; if (modo === "entre") { cob = qual(ev); } else if (modo === "guia" && src) prev = destino(ev, src); else { cob = pegaPonto(ev, modo === "guia"); if (modo === "guia" && cob && !cob.l) cob = null; if (modo === "trena" && pA && cob) pB = reto(pA, cob); } E.pedir();
  }

  /* ---------- entre módulos ---------- */
  function id(c) { return c.wid + "|" + c.l + "|" + c.i + "|" + c.k; }
  function planta(c) { return [[c.x0, 0], [c.x1, 0], [c.x1, c.d], [c.x0, c.d]].map(function (q) { return E.ponto(c.s, q[0], q[1], 0); }); }
  function noSeg(p, a, b) { var u = [b[0] - a[0], b[1] - a[1]], k = Math.max(0, Math.min(1, ((p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]) / ((u[0] * u[0] + u[1] * u[1]) || 1))); return [a[0] + u[0] * k, a[1] + u[1] * k]; }
  function entre(a, b) { // devolve [{a, b, t}] em 3D
    var o = [], z0 = Math.max(a.z0, b.z0), z1 = Math.min(a.z1, b.z1), gz = z0 - z1, baixo = a.z1 <= b.z0 ? a : b, alto = baixo === a ? b : a, s = a.s, zm = gz < 0 ? (z0 + z1) / 2 : baixo.z1;
    function r(d) { return d < .5 ? "Encostados" : mm(d); }
    if (a.wid === b.wid) {
      var x0 = Math.max(a.x0, b.x0), x1 = Math.min(a.x1, b.x1), gx = x0 - x1, d = Math.min(a.d, b.d) + 2;
      if (gx < -.5 && gz < -.5) return [{ a: E.ponto(s, (x0 + x1) / 2, d, zm), b: E.ponto(s, (x0 + x1) / 2, d, zm), t: "Um está dentro do outro" }];
      if (gx >= -.5) o.push({ a: E.ponto(s, x1, d, zm), b: E.ponto(s, x0, d, zm), t: r(gx) });
      if (gz >= -.5) { var xm = gx >= 0 ? (alto.x0 >= x0 - 1 ? x0 : x1) : (x0 + x1) / 2; o.push({ a: E.ponto(s, xm, d, baixo.z1), b: E.ponto(s, xm, d, alto.z0), t: r(gz) }); }
      return o;
    }
    var p = planta(a), q = planta(b), m = null; [[p, q, 0], [q, p, 1]].forEach(function (v) { v[0].forEach(function (c) { for (var i = 0; i < 4; i++) { var n = noSeg(c, v[1][i], v[1][(i + 1) % 4]), D = Math.hypot(n[0] - c[0], n[1] - c[1]); if (!m || D < m.D) m = { D: D, a: v[2] ? n : c, b: v[2] ? c : n }; } }); });
    o.push({ a: [m.a[0], m.a[1], zm], b: [m.b[0], m.b[1], zm], t: r(m.D) }); if (gz > .5) o.push({ a: [m.b[0], m.b[1], baixo.z1], b: [m.b[0], m.b[1], alto.z0], t: mm(gz) }); return o;
  }
  function mm(v) { return String(Math.round(v)) + " mm"; }

  /* ---------- desenho por cima do 3D ---------- */
  function pinta(b, g) {
    var gs = guias(); if (!modo && !gs.length) return; var W = E.cv.clientWidth, H = E.cv.clientHeight; g.save(); g.lineCap = "round"; g.textAlign = "center"; g.textBaseline = "middle";
    function lin(a, c, cor, l, tr) { var s = corta(a, c, b); if (!s) return null; var p = E.projetar(s[0], b), q = E.projetar(s[1], b); if (!p || !q) return null; g.setLineDash(tr || []); g.strokeStyle = cor; g.lineWidth = l; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); g.setLineDash([]); return [p, q]; }
    function pil(t, x, y, cor, t2) { g.font = "700 14px system-ui,sans-serif"; var l = g.measureText(t).width, h = 24; if (t2) { g.font = "600 11px system-ui,sans-serif"; l = Math.max(l, g.measureText(t2).width); h = 38; } l += 16; x = Math.max(l / 2 + 4, Math.min(W - l / 2 - 4, x)); y = Math.max(h / 2 + 4, Math.min(H - h / 2 - 4, y)); g.fillStyle = cor; g.beginPath(); if (g.roundRect) g.roundRect(x - l / 2, y - h / 2, l, h, 8); else g.rect(x - l / 2, y - h / 2, l, h); g.fill(); g.fillStyle = "#fff"; g.font = "700 14px system-ui,sans-serif"; g.fillText(t, x, y - (t2 ? 7 : 0)); if (t2) { g.font = "600 11px system-ui,sans-serif"; g.fillText(t2, x, y + 10); } }
    function bola(p, cor, r) { var q = E.projetar(p, b); if (!q) return; g.fillStyle = "#fff"; g.strokeStyle = cor; g.lineWidth = 2; g.beginPath(); g.arc(q[0], q[1], r || 4, 0, 7); g.fill(); g.stroke(); }
    function meio(s) { return [(s[0][0] + s[1][0]) / 2, (s[0][1] + s[1][1]) / 2]; }
    function cota(a, c, t, cor, t2) { var s = lin(a, c, "#fff", 5); s = lin(a, c, cor, 2.4) || s; bola(a, cor); bola(c, cor); if (!s) return; var m = meio(s), curto = Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1]) < 80; pil(t, m[0], m[1] - (curto ? 26 : 0), cor, t2); }
    function dist(q) { // cota da guia até a linha de onde ela saiu
      var s = E.walls()[q.w], k = Math.abs(q.v - q.o); if (k < 1) return; var x = s.len / 2, z = alt(s) * .62, a = q.t === "v" ? E.ponto(s, q.o, 0, z) : q.t === "h" ? E.ponto(s, x, 0, q.o) : E.ponto(s, x, q.o, 0), c = q.t === "v" ? E.ponto(s, q.v, 0, z) : q.t === "h" ? E.ponto(s, x, 0, q.v) : E.ponto(s, x, q.v, 0), l = lin(a, c, VERDE, 1.5, [5, 5]); if (l) { var m = meio(l); pil(mm(k), m[0], m[1], VERDE); }
    }
    gs.forEach(function (q) { var s = E.walls()[q.w]; if (E.escondida(s, b.e)) return; var p = pontas(q); lin(p[0], p[1], VERDE, q === sel && modo ? 3.4 : 2); });
    if (modo === "guia") {
      if (cob && cob.l && !src) lin(cob.l.a, cob.l.b, AZUL, 4); if (src) lin(src.a, src.b, AZUL, 4);
      if (prev) { var p = pontas(prev); lin(p[0], p[1], VERDE, 3); dist(prev); } else if (sel) dist(sel);
    }
    if (modo === "trena") {
      var ms = meds.slice(); if (pA && pB) ms.push({ a: pA.P, b: pB, s: pA.s });
      ms.forEach(function (m) { var D = Math.hypot(m.a[0] - m.b[0], m.a[1] - m.b[1], m.a[2] - m.b[2]), t2 = null; if (m.s) { var x = quadro(m.s, m.a), y = quadro(m.s, m.b), c = [Math.abs(x[0] - y[0]), Math.abs(x[2] - y[2]), Math.abs(x[1] - y[1])], n = ["larg. ", "alt. ", "prof. "], v = []; c.forEach(function (k, i) { if (k >= 1) v.push(n[i] + Math.round(k)); }); if (v.length > 1) t2 = v.join(" · "); } cota(m.a, m.b, mm(D), AZUL, t2); });
      if (pA && !pB) bola(pA.P, AZUL, 6); if (cob && cob.P) bola(cob.P, cob.l ? VERDE : AZUL, cob.ponta ? 7 : 5);
    }
    if (modo === "entre") {
      var cs = E.corpos(), ach = function (k) { return cs.filter(function (c) { return id(c) === k; })[0]; }; [cob, par1].forEach(function (c, i) { if (c) caixa(c, i ? 3.4 : 2); });
      pares = pares.filter(function (v) { return ach(v[0]) && ach(v[1]); }); pares.forEach(function (v) { var x = ach(v[0]), y = ach(v[1]); if (E.escondida(x.s, b.e) || E.escondida(y.s, b.e)) return; caixa(x, 2); caixa(y, 2); entre(x, y).forEach(function (m) { cota(m.a, m.b, m.t, AZUL); }); });
    }
    function caixa(c, l) { var q = [[c.x0, c.z0], [c.x1, c.z0], [c.x1, c.z1], [c.x0, c.z1]].map(function (v) { return E.ponto(c.s, v[0], c.d, v[1]); }); for (var i = 0; i < 4; i++) lin(q[i], q[(i + 1) % 4], AZUL, l); }
    g.restore();
  }
  /* os módulos encostam nas linhas em pé (e os móveis soltos, também nas deitadas) */
  function ima(wid, t, a, tam) { var m = null; guias().forEach(function (g) { if (g.w !== wid || g.t !== t) return; [g.v, g.v - tam].forEach(function (x) { if (Math.abs(x - a) < 45 && (m == null || Math.abs(x - a) < Math.abs(m - a))) m = x; }); }); return m == null ? a : m; }
  return { on: function () { return !!modo; }, painel: P, liga: function () { liga("trena"); }, sair: function () { if (modo) sair(); }, arrasta: function () { return arr; }, down: down, move: move, up: up, passa: passa, pinta: pinta, ima: ima, apaga: function () { return modo === "guia" && apaga(); }, volta: function () { if (pA || src || par1) { zera(); mostra(); E.pedir(); } else E.fecha(); }, refaz: function () { sel = src = prev = null; mostra(); }, _t: { modo: function (m) { liga(m); }, meds: function () { return meds; }, dica: function () { return dica.textContent; }, entre: entre, pares: function () { var cs = E.corpos(); return pares.map(function (v) { var f = function (k) { return cs.filter(function (c) { return id(c) === k; })[0]; }; return entre(f(v[0]), f(v[1])).map(function (m) { return m.t; }); }); } } };
};
