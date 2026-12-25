/* MAS 3D - portas de vidro e de espelho com perfil de alumínio.
   O módulo guarda md.vd = {t: tipo, pf: perfil}. As portas saem da lista de MDF e aparecem em "Ver portas de vidro", desenhadas de costas, com os furos das dobradiças.
   Furo de 35 mm a 5 mm da borda da porta. O centro fica a 70 mm ou mais de qualquer prateleira, base ou travessa: se bater, a dobradiça anda, primeiro para cima. */
window.__vidro = (function () {
  "use strict";
  var T = [["incolor", "Vidro incolor", "#cfe3e6", .25], ["fume", "Vidro fumê", "#33373a", .62], ["bronze", "Vidro bronze", "#6e5038", .58], ["reflecta", "Vidro reflecta", "#8b9297", .93], ["jateado", "Vidro jateado", "#e4eded", .8], ["espelho", "Espelho prata", "#c5d3da", 1], ["espfume", "Espelho fumê", "#5a6064", 1], ["espbronze", "Espelho bronze", "#94765a", 1]],
    P = [["natural", "Alumínio natural", "#c3c7ca"], ["preto", "Preto", "#1f2123"], ["branco", "Branco", "#f1f1ee"], ["inox", "Inox escovado", "#a3a8ab"], ["champanhe", "Champanhe", "#cdb68c"], ["bronze", "Bronze", "#5b4636"]], FURO = 35, BORDA = 5, LIVRE = 70, PONTA = 100, PERFIL = 45; // perfil largo: o furo de 35 cabe inteiro nele
  /* modelos de perfil, sem marca. fr: quanto aparece na frente; tr: quanto ocupa atrás; furo: leva a dobradiça comum de 35 mm */
  var MD = [
    { k: "largo", n: "Largo", s: "45 mm na frente", tx: "perfil largo de 45 mm", fr: 45, tr: 45, furo: 1, cx: [45, 20], al: ["M9 19H1V1H44V6H35", "M35 6V12H44", "M35 12V19H31", "M1 13H5"], vd: [37, 7, 30, 4] },
    { k: "fino", n: "Fino", s: "9 mm na frente", tx: "perfil fino, 9 mm aparentes na frente", fr: 9, tr: 45, furo: 1, cx: [45, 20], al: ["M9 19H1V1H9V6H44V9H35", "M35 9V19H31", "M1 13H5"], vd: [10, 1, 57, 4] },
    { k: "correr", n: "Porta de correr", s: "com rebaixo para a mão", tx: "perfil de porta de correr, com rebaixo para a mão", fr: 45, tr: 45, furo: 0, cx: [45, 20], al: ["M1 1H10Q14 1 15 6Q16 9 22 9Q28 9 29 6Q30 1 34 1H44V7H37", "M37 7V13H44", "M37 13V19H1V1"], vd: [39, 8, 28, 4] },
    { k: "crist", n: "Cristaleira", s: "20 × 25 mm", tx: "perfil de cristaleira 20 x 25 mm", fr: 20, tr: 20, furo: 0, cx: [20, 25], al: ["M1 1H19V7H12", "M12 7V13H19", "M12 13V24H1V1"], vd: [14, 8, 53, 4] }
  ];
  function md(v) { return MD.filter(function (x) { return x.k === (v && v.m); })[0] || MD[0]; }
  /* desenho do modelo: o corte do perfil com o vidro e, embaixo, como a porta fica de frente */
  function fig(m, v) {
    var c = cores(v || { t: "espelho", pf: "natural" }), k = 1.5, ox = 14, oy = 20, f = m.fr * .42, w = m.cx[0], h = m.cx[1], cr = m.k === "correr";
    function t(x, y, s, a) { return '<text x="' + x + '" y="' + y + '" font-size="9.500" font-weight="600" text-anchor="' + (a || "middle") + '" fill="#33424f">' + s + "</text>"; }
    function cota(a, b, y, s) { return '<path d="M' + a + " " + y + "H" + b + "M" + a + " " + (y - 3) + "v6M" + b + " " + (y - 3) + 'v6" stroke="#c2410c" fill="none"/>' + t((a + b) / 2, y - 4, s); }
    return '<svg viewBox="0 0 130 132" aria-hidden="true"><rect width="130" height="132" fill="#fff"/><g transform="translate(' + ox + " " + oy + ") scale(" + k + ')"><rect x="' + m.vd[0] + '" y="' + m.vd[1] + '" width="' + m.vd[2] + '" height="' + m.vd[3] + '" fill="#9fcbd6" stroke="#4b8896" stroke-width=".6"/><g fill="none" stroke="#3b4650" stroke-width="2" stroke-linejoin="round">' + m.al.map(function (d) { return '<path d="' + d + '"/>'; }).join("") + "</g></g>" + cota(ox, ox + m.fr * k, 14, m.fr + " mm") + (m.k === "crist" ? '<path d="M8 ' + oy + "V" + (oy + h * k) + "M5 " + oy + "h6M5 " + (oy + h * k) + 'h6" stroke="#c2410c"/>' + t(48, oy + h * k - 2, "25 mm", "start") : "") +
      '<g transform="translate(14 68)"><rect width="102" height="60" fill="' + c.pf + '" stroke="#3b4650"/><rect x="' + f + '" y="' + f + '" width="' + (102 - 2 * f) + '" height="' + (60 - 2 * f) + '" fill="#d3e4e9" stroke="#3b4650" stroke-width=".7"/><path d="M' + (f + 12) + " " + (52 - f) + "L" + (f + 34) + " " + (f + 8) + "M" + (f + 22) + " " + (52 - f) + "L" + (f + 44) + " " + (f + 8) + '" stroke="#fff" stroke-width="2"/>' + (cr ? '<g fill="rgba(0,0,0,.34)" stroke="#8a949c" stroke-width=".8"><rect x="6" width="6.500" height="60"/><rect x="89.500" width="6.500" height="60"/></g>' : "") + "</g></svg>";
  }
  /* cartões com o desenho de cada modelo. corr: porta de correr */
  function escolhe(atual, corr, v, fn) {
    var A = window.__deskApi, d = A.f("div"), g = A.f("div", "vm-g"), ja = md({ m: atual }).k; d.appendChild(A.f("span", "rm-ang-t", "Modelo do perfil")); g.setAttribute("role", "group"); g.setAttribute("aria-label", "Modelo do perfil");
    MD.filter(function (m) { return m.k === ja || (corr ? m.k !== "crist" : m.k !== "correr"); }).sort(function (a, b) { return corr ? (b.k === "correr") - (a.k === "correr") : 0; }).forEach(function (m) { var b = A.f("button", "vm-b"); b.type = "button"; b.setAttribute("aria-pressed", m.k === ja); b.innerHTML = fig(m, v); b.appendChild(A.f("b", "", m.n)); b.appendChild(A.f("small", "", m.s)); b.addEventListener("click", function () { if (m.k !== ja) fn(m.k); }); g.appendChild(b); });
    d.appendChild(g); if (ja === "crist") d.appendChild(A.f("p", "rm-note", "Usa dobradiça especial para perfil estreito, sem o furo de 35 mm.")); return d;
  }
  document.head.appendChild((function () { var s = document.createElement("style"); s.textContent = ".vm-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(116px,1fr));gap:8px;margin:6px 0 10px}.vm-b{display:block;padding:6px 6px 9px;border:2px solid var(--line);border-radius:12px;background:var(--panel);color:inherit;font:inherit;text-align:center;cursor:pointer}.vm-b[aria-pressed=true]{border-color:var(--tape)}.vm-b:focus-visible{outline:3px solid var(--tape);outline-offset:2px}.vm-b svg{display:block;width:100%;border-radius:7px}.vm-b b{display:block;font-size:14px;margin-top:7px;line-height:1.2}.vm-b small{display:block;font-size:12.500px;color:var(--muted);line-height:1.25;margin-top:2px}"; return s; })());
  function acha(L, k) { return L.filter(function (x) { return x[0] === k; })[0] || L[0]; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function t1(x) { return String(r1(x)).replace(".", ","); }
  function nome(v) { return acha(T, v.t)[1].replace(/^Vidro/, "Porta de vidro").replace(/^Espelho/, "Porta de espelho") + ", perfil " + acha(P, v.pf)[1].toLowerCase() + (md(v).k === "largo" ? "" : ", modelo " + md(v).n.toLowerCase()); }
  function cores(v) { var t = acha(T, v.t), mo = md(v); return { fr: mo.fr, md: mo.k, n: t[1], hex: t[2], a: t[3], pf: acha(P, v.pf)[2] }; }
  function quantas(h) { return h <= 900 ? 2 : h <= 1600 ? 3 : h <= 2000 ? 4 : 5; }

  /* centros das dobradiças numa porta de comprimento L; F: faixas ocupadas pelas prateleiras [de, até], na mesma medida */
  function dobradicas(L, F, n) {
    var B = F.map(function (f) { return [f[0] - LIVRE, f[1] + LIVRE]; }), out = [], ini = [], i, pt = L < 320 ? L / 4 : PONTA; n = n || quantas(L);
    function livre(z) { return !B.some(function (b) { return z > b[0] + .01 && z < b[1] - .01; }) && z >= 40 && z <= L - 40 && !out.some(function (o) { return Math.abs(o.z - z) < 90; }); }
    for (i = 0; i < n; i++) ini.push(r1(pt + (L - 2 * pt) * i / (n - 1)));
    ini.forEach(function (z) {
      if (livre(z)) { out.push({ z: z }); return; }
      var c = B.map(function (b) { return b[1]; }).filter(function (y) { return y >= z && livre(y); }).sort(function (a, b) { return a - b; })[0], d = B.map(function (b) { return b[0]; }).filter(function (y) { return y <= z && livre(y); }).sort(function (a, b) { return b - a; })[0];
      if (d != null && z - d <= 15 && (c == null || c - z > 60)) out.push({ z: r1(d), de: z }); else if (c != null && c - z <= 260) out.push({ z: r1(c), de: z }); else if (d != null) out.push({ z: r1(d), de: z }); else if (c != null) out.push({ z: r1(c), de: z }); else out.push({ z: z, bate: true });
    });
    return out.sort(function (a, b) { return a.z - b.z; });
  }
  /* todas as portas de vidro do projeto, juntando as iguais */
  function portas(K) {
    var L = [];
    K.mods.forEach(function (M) {
      if (!M.vidros || !M.vidros.length || !M.cxM && !M.vid) return; var D = (M.vid || M.cxM.filter(function (q) { return /^portas?$/.test(q[7]); })).slice().sort(function (a, b) { return a[0] - b[0] || a[2] - b[2]; }), np = D.length, frente = D.length ? D[0][4] : 0;
      var pr = (M.cx || []).filter(function (q) { return !/porta|frente|gav|tamponamento|fech|pux|led|rodape|fundo|soculo|cabideiro|calceiro|trilho/i.test(q[7] || "") && q[3] - q[2] <= 40 && q[1] - q[0] >= 100 && q[5] >= frente - 130; });
      D.forEach(function (d, k) {
        var W = r1(d[1] - d[0]), H = r1(d[3] - d[2]), basc = M.mk === "basc", corr = !!(M.vid && d[6]), pd = M.vid ? d[5] : M.cr && np === 1 ? M.cr === "e" : np === 1 ? M.ly !== "aereo" : k % 2 === 0 && k !== np - 1, x = pd ? d[0] + 30 : d[1] - 30, F = [], pt = [];
        if (!basc && !corr) pr.forEach(function (q) { if (q[0] < x + 25 && q[1] > x - 25) { var a = r1(q[2] - d[2]), b = r1(q[3] - d[2]); F.push([a, b]); if (b > 25 && a < H - 25 && /prat|maleiro|colmeia/i.test(q[7])) pt.push([a, b]); } });
        var h = corr ? [] : basc ? dobradicas(W, [], W <= 900 ? 2 : 3) : dobradicas(H, F), o = { W: W, H: H, v: M.vd, basc: basc, corr: corr, esq: pd, h: h, pt: pt, q: 1, onde: [M.letra], par: M.wall }; // esq: dobradiça na esquerda, olhando de frente
        var s = JSON.stringify([W, H, M.vd.t, M.vd.pf, md(M.vd).k, basc, corr || pd, corr, h, pt]), j = L.filter(function (y) { return y.s === s; })[0]; if (j) { j.q++; if (j.onde.indexOf(M.letra) < 0) j.onde.push(M.letra); } else { o.s = s; L.push(o); }
      });
    }); return L;
  }

  /* peças avulsas: espelho de parede, prateleira e tampo de vidro */
  var BD = { lap: "borda lapidada", bis: "borda bisotada", bru: "borda sem acabamento" };
  function nomeP(p) { return acha(T, p.vt || "espelho")[1] + " " + String(p.esp || 4) + " mm" + (!/^esp/.test(p.vt || "esp") && +p.temp ? " temperado" : "") + ", " + ({ bis: "bisotado", bru: "sem lapidar" }[p.borda] || "lapidado"); }
  function pecas(K) {
    var L = []; K.mods.forEach(function (M) {
      if (!M.vp) return; var q = M.vp, dt = /^E/.test(q.pos) || q.pos[2] === "E", a = r1(q.A), b = r1(q.B), g = q.pos === "LCE" || q.pos === "ECL" || q.pos === "LEC", W = g ? b : a, H = g ? a : b; // como ela fica no lugar: largura x altura (deitada: comprimento x profundidade)
      var o = { pc: true, W: W, H: H, v: q.v, p: q.p, nm: q.nm, pe: dt, h: [], pt: [], q: 1, onde: [], pars: [M.wall] }, s = JSON.stringify([W, H, dt, q.nm, nomeP(q.p)]), j = L.filter(function (y) { return y.s === s; })[0];
      if (j) { j.q++; if (j.pars.indexOf(M.wall) < 0) j.pars.push(M.wall); } else { o.s = s; L.push(o); }
    }); return L;
  }
  function todas(K) { return portas(K).concat(pecas(K)); }
  function conta(K) { var a = 0, b = 0; K.mods.forEach(function (q) { (q.vidros || []).forEach(function (z) { a += z.qtd; }); if (q.vp) b++; }); return { t: a + b, d: a, p: b, txt: [a ? a + (a === 1 ? " porta" : " portas") + (b ? "" : " com medida e furos das dobradiças") : "", b ? b + (b === 1 ? " peça avulsa" : " peças avulsas") : ""].filter(Boolean).join(" e ") }; }
  function material(o) { return o.pc ? nomeP(o.p) : nome(o.v); }
  function rot(o, i) { return (o.pc ? o.nm : "Porta") + " " + i; }

  /* ---------- desenho das costas da porta ---------- */
  function desenha(o, i) {
    var c = document.createElement("canvas"), g, CW = 1240, CH = 860; c.width = CW; c.height = CH; g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, CW, CH); var X0 = 170, Y0 = 125, k = Math.min(470 / o.W, 640 / o.H), w = o.W * k, h = o.H * k, x = X0 + (470 - w) / 2, y = Y0 + (640 - h) / 2, co = cores(o.v), fl = o.pc ? 0 : Math.max(4, md(o.v).tr * k), mo = o.pc ? null : md(o.v), dir = o.esq; // de costas inverte: dobradiça da esquerda aparece na direita
    function tx(t, a, b, n, al, bo, cor) { g.fillStyle = cor || "#15202b"; g.font = (bo ? "700 " : "500 ") + n + "px Arial, Helvetica, sans-serif"; g.textAlign = al || "left"; g.textBaseline = "middle"; g.fillText(t, a, b); }
    function li(a, b, d, e, cor, lw, da) { g.strokeStyle = cor || "#15202b"; g.lineWidth = lw || 1.5; g.setLineDash(da || []); g.beginPath(); g.moveTo(a, b); g.lineTo(d, e); g.stroke(); g.setLineDash([]); }
    function cota(a, b, d, e, t) { li(a, b, d, e); [[a, b], [d, e]].forEach(function (p) { li(p[0] - 5, p[1] + 5, p[0] + 5, p[1] - 5, null, 2); }); if (b === e) tx(t, (a + d) / 2, b - 16, 24, "center", true); else { g.save(); g.translate(a - 16, (b + e) / 2); g.rotate(-Math.PI / 2); tx(t, 0, 0, 24, "center", true); g.restore(); } }
    g.fillStyle = co.pf; g.fillRect(x, y, w, h); g.fillStyle = "#fff"; g.fillRect(x + fl, y + fl, w - 2 * fl, h - 2 * fl); g.globalAlpha = Math.max(.28, co.a * .6); g.fillStyle = co.hex; g.fillRect(x + fl, y + fl, w - 2 * fl, h - 2 * fl); g.globalAlpha = 1; g.strokeStyle = "#15202b"; g.lineWidth = 2; g.strokeRect(x, y, w, h); g.lineWidth = 1; g.strokeRect(x + fl, y + fl, w - 2 * fl, h - 2 * fl);
    o.pt.forEach(function (p) { var a = y + h - p[1] * k, b = y + h - p[0] * k; g.fillStyle = "rgba(14,124,134,.16)"; g.fillRect(x + fl, a, w - 2 * fl, Math.max(2, b - a)); li(x + fl, a, x + w - fl, a, "#0e7c86", 1.5, [8, 6]); li(x + fl, b, x + w - fl, b, "#0e7c86", 1.5, [8, 6]); if (w > 150) tx("prateleira", x + w / 2, a - 13, 18, "center", false, "#0e7c86"); });
    var ct = BORDA + FURO / 2, rr = Math.max(6, FURO / 2 * k);
    cota(x, y - 26, x + w, y - 26, t1(o.W)); var lx = dir ? x - 34 : x + w + 58; cota(lx, y, lx, y + h, t1(o.H));
    o.h.forEach(function (z, n) {
      if (!mo.furo) { var m2 = Math.max(5, mo.tr / 2 * k), ex = o.basc ? x + w - z.z * k : dir ? x + w - m2 : x + m2, ey = o.basc ? y + m2 : y + h - z.z * k; g.fillStyle = z.bate ? "#d02835" : "#c2410c"; o.basc ? g.fillRect(ex - 9, ey - 5, 18, 10) : g.fillRect(ex - 5, ey - 9, 10, 18); if (o.basc) { li(ex, ey + 6, ex, y + h + 22, "#c2410c", 1, [4, 4]); tx(t1(o.W - z.z), ex, y + h + 38, 22, "center", true, "#c2410c"); } else { var q2 = dir ? x + w + 14 : x - 14; li(ex, ey, q2 + (dir ? 10 : -10), ey, "#c2410c", 1.5); tx(t1(z.z), q2 + (dir ? 16 : -16), ey, 24, dir ? "left" : "right", true, "#c2410c"); } return; }
      var cx, cy; if (o.basc) { cx = x + w - z.z * k; cy = y + ct * k; } else { cx = dir ? x + w - ct * k : x + ct * k; cy = y + h - z.z * k; }
      g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fillStyle = "#fff"; g.fill(); g.lineWidth = 2.5; g.strokeStyle = z.bate ? "#d02835" : "#c2410c"; g.stroke(); li(cx - 4, cy, cx + 4, cy, "#c2410c", 1.5); li(cx, cy - 4, cx, cy + 4, "#c2410c", 1.5);
      if (o.basc) { li(cx, cy + rr, cx, y + h + 22, "#c2410c", 1, [4, 4]); tx(t1(o.W - z.z), cx, y + h + 38, 22, "center", true, "#c2410c"); } else { var q = dir ? x + w + 14 : x - 14; li(dir ? cx + rr : cx - rr, cy, q + (dir ? 10 : -10), cy, "#c2410c", 1.5); tx(t1(z.z), q + (dir ? 16 : -16), cy, 24, dir ? "left" : "right", true, "#c2410c"); }
    });
    if (o.pc) {
      tx(i + ". " + o.nm + " · " + o.q + (o.q === 1 ? " unidade" : " unidades"), 40, 36, 30, "left", true); tx(o.pe ? "Vista de frente" : "Vista de cima", X0 + 235, CH - 26, 22, "center", false, "#51606e"); var yb = 100;
      [["Medida (" + (o.pe ? "largura × altura" : "comprimento × profundidade") + ")", t1(o.W) + " × " + t1(o.H) + " mm"], ["Material", acha(T, o.v.t)[1]], ["Espessura", String(o.p.esp || 4) + " mm" + (!/^esp/.test(o.v.t) && +o.p.temp ? ", temperado" : "")], ["Acabamento", (BD[o.p.borda] || BD.lap).replace(/^b/, "B")], ["Lugar", "Parede " + o.pars.join(", ")]].forEach(function (q) { tx(q[0], 760, yb, 20, "left", false, "#51606e"); yb += 30; tx(q[1], 760, yb, 27, "left", true); yb += 46; }); return c;
    }
    tx("Porta " + i + " · " + o.q + (o.q === 1 ? " unidade" : " unidades"), 40, 36, 30, "left", true); tx("Vista de costas" + (o.corr ? ", porta de correr" : o.basc ? ", dobradiças em cima" : ", dobradiças à " + (dir ? "direita" : "esquerda")), X0 + 235, CH - 26, 22, "center", false, "#51606e");
    var a = 760, b = 100; function l(t, v, cor) { tx(t, a, b, 20, "left", false, "#51606e"); b += 30; tx(v, a, b, 27, "left", true, cor); b += 46; }
    l("Módulo", o.onde.filter(Boolean).join(", ") + " · parede " + o.par); l("Medida da porta (largura × altura)", t1(o.W) + " × " + t1(o.H) + " mm"); l("Vidro", acha(T, o.v.t)[1]); l("Perfil", acha(P, o.v.pf)[1] + " · " + mo.n.toLowerCase());
    (function () { var e = 2.4, X = 1088, Y = 158; tx("Corte do perfil", X, Y - 44, 20, "left", false, "#51606e"); g.save(); g.translate(X, Y); g.scale(e, e); g.fillStyle = "#9fcbd6"; g.fillRect(mo.vd[0], mo.vd[1], Math.min(mo.vd[2], 60 - mo.vd[0]), mo.vd[3]); g.strokeStyle = "#3b4650"; g.lineWidth = 2; g.setLineDash([]); mo.al.forEach(function (d) { g.stroke(new Path2D(d)); }); g.restore(); li(X, Y - 10, X + mo.fr * e, Y - 10, "#c2410c", 2); tx(mo.fr + (mo.k === "crist" ? " × 25 mm" : " mm"), X, Y - 22, 18, "left", true, "#c2410c"); })();
    if (o.corr) { l("Porta de correr", "Sem furo de dobradiça", "#c2410c"); return c; }
    l(o.basc ? mo.furo ? "Centro dos furos, da esquerda para a direita" : "Centro das dobradiças, da esquerda para a direita" : mo.furo ? "Centro dos furos, de baixo para cima" : "Centro das dobradiças, de baixo para cima", o.h.map(function (z) { return t1(o.basc ? o.W - z.z : z.z); }).sort(function (m, n) { return parseFloat(m.replace(",", ".")) - parseFloat(n.replace(",", ".")); }).join(" · ") + " mm", "#c2410c");
    if (o.h.some(function (z) { return z.bate; })) tx("Confira: a dobradiça bate na prateleira", a, b - 8, 22, "left", true, "#d02835");
    if (!mo.furo) { l("Dobradiça", "Especial para perfil 20 × 25"); tx("Sem furo de 35 mm", a, b - 12, 22, "left", false, "#51606e"); return c; }
    // detalhe do furo
    var dx = a, dy = 560, e = 3.6; tx("Detalhe do furo", dx, dy - 14, 20, "left", false, "#51606e"); g.fillStyle = co.pf; g.fillRect(dx + 60, dy + 14, 210, 190); g.strokeStyle = "#15202b"; g.lineWidth = 2; g.strokeRect(dx + 60, dy + 14, 210, 190); var fx = dx + 60 + ct * e, fy = dy + 109, R = FURO / 2 * e; g.beginPath(); g.arc(fx, fy, R, 0, 7); g.fillStyle = "#fff"; g.fill(); g.strokeStyle = "#c2410c"; g.lineWidth = 3; g.stroke(); tx("ø 35", fx, fy, 24, "center", true, "#c2410c"); li(dx + 60, fy, dx + 60, dy + 226, null, 1); li(fx - R, fy, fx - R, dy + 226, null, 1); li(fx, fy + 14, fx, dy + 252, null, 1); li(dx + 60, dy + 218, fx - R, dy + 218, null, 2); tx("5", dx + 48, dy + 218, 24, "right", true); li(dx + 60, dy + 246, fx, dy + 246, null, 2); tx("22,5 até o centro", fx + 12, dy + 246, 22, "left", true); tx("borda da porta", dx + 44, dy + 109, 16, "right", false, "#51606e"); return c;
  }
  function pdf(cs) { // duas portas por folha A4
    var enc = new TextEncoder(), P0 = [], pos = 0, off = [], n = 0; function w(x) { x = typeof x === "string" ? enc.encode(x) : x; P0.push(x); pos += x.length; } function obj(f) { off[++n] = pos; w(n + " 0 obj\n"); f(); w("\nendobj\n"); return n; }
    w("%PDF-1.4\n"); var im = cs.map(function (c) { var b = atob(c.toDataURL("image/jpeg", .92).split(",")[1]), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return obj(function () { w("<</Type/XObject/Subtype/Image/Width " + c.width + "/Height " + c.height + "/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length " + u.length + ">>stream\n"); w(u); w("\nendstream"); }); });
    var pgs = [], tot = Math.ceil(cs.length / 2), pai = n + tot * 2 + 1; for (var i = 0; i < tot; i++) { var s = "", rs = ""; [0, 1].forEach(function (j) { var q = im[i * 2 + j]; if (!q) return; rs += "/I" + j + " " + q + " 0 R"; s += "q 540 0 0 374.5 27.6 " + (j ? 30 : 432) + " cm /I" + j + " Do Q\n"; }); var ct = obj(function () { w("<</Length " + s.length + ">>stream\n" + s + "endstream"); }); pgs.push(obj(function () { w("<</Type/Page/Parent " + pai + " 0 R/MediaBox[0 0 595.3 841.9]/Resources<</XObject<<" + rs + ">>>>/Contents " + ct + " 0 R>>"); })); }
    obj(function () { w("<</Type/Pages/Count " + tot + "/Kids[" + pgs.map(function (p) { return p + " 0 R"; }).join(" ") + "]>>"); }); var cat = obj(function () { w("<</Type/Catalog/Pages " + pai + " 0 R>>"); }), xr = pos; w("xref\n0 " + (n + 1) + "\n0000000000 65535 f \n"); for (i = 1; i <= n; i++) w(("0000000000" + off[i]).slice(-10) + " 00000 n \n"); w("trailer<</Size " + (n + 1) + "/Root " + cat + " 0 R>>\nstartxref\n" + xr + "\n%%EOF");
    var out = new Uint8Array(pos), z = 0; P0.forEach(function (p) { out.set(p, z); z += p.length; }); return out;
  }
  function arquivo() { var so = true; try { so = !conta(window.__deskApi.Ke(null, true)).p; } catch (e) {} return (window.__lcc ? window.__lcc.arquivo().replace(/^LCC- /, "").replace(/\.xlsx$/, "") : "projeto").replace(/^/, so ? "Portas de vidro- " : "Vidros e espelhos- ") + ".pdf"; }
  /* mensagem para o vidraceiro: a lista em texto, com a mesma numeração do PDF */
  function projeto() { return arquivo().replace(/^(Portas de vidro|Vidros e espelhos)- /, "").replace(/\.pdf$/, ""); }
  function texto(L, pedido) {
    var m2 = L.reduce(function (t, o) { return t + o.q * o.W * o.H / 1e6; }, 0), n = L.reduce(function (t, o) { return t + o.q; }, 0);
    var pt = L.some(function (o) { return !o.pc; }), pc = L.some(function (o) { return o.pc; }), q0 = pc ? "destas peças" : "destas portas com perfil de alumínio"; return (pedido ? "Olá! Quero fazer o pedido " + q0 + ":" : "Olá! Pode me passar o preço e o prazo " + q0 + "?") + "\n\nReferência: " + projeto() + "\n\n" + L.map(function (o, i) {
      if (o.pc) return "*" + (i + 1) + ". " + o.nm + "* - " + o.q + " un - " + t1(o.W) + " x " + t1(o.H) + " mm (" + (o.pe ? "larg. x alt." : "comp. x prof.") + ")\n" + nomeP(o.p);
      return "*Porta " + (i + 1) + "* - " + o.q + " un - " + t1(o.W) + " x " + t1(o.H) + " mm (larg. x alt.)\n" + acha(T, o.v.t)[1] + ", perfil " + acha(P, o.v.pf)[1].toLowerCase() + " (" + md(o.v).tx + ")\n" + (o.corr ? "De correr, sem furo de dobradiça" : o.basc ? "Basculante, dobradiças em cima: " + o.h.length + (md(o.v).furo ? " furos de 35 mm" : " especiais para perfil estreito, sem furo de 35 mm") : "Dobradiças à " + (o.esq ? "direita" : "esquerda") + " olhando de costas: " + o.h.length + (md(o.v).furo ? " furos de 35 mm" : " especiais para perfil estreito, sem furo de 35 mm") + ", centro a " + o.h.map(function (z) { return t1(z.z); }).join(", ") + " mm de baixo para cima");
    }).join("\n\n") + "\n\nTotal: " + n + (pc ? n === 1 ? " peça" : " peças" : n === 1 ? " porta" : " portas") + ", " + String(Math.round(m2 * 100) / 100).replace(".", ",") + " m²" + (L.some(function (o) { return !o.pc && !o.corr && md(o.v).furo; }) ? "\nFuro a 5 mm da borda da porta." : "") + "\nOs desenhos estão no PDF.";
  }
  function whats(L, cs) {
    var A = window.__deskApi, ruim = L.some(function (o) { return o.h.some(function (z) { return z.bate; }); });
    function manda(pedido) {
      var t = texto(L, pedido), bl = new Blob([pdf(cs)], { type: "application/pdf" }), arq = null; try { arq = new File([bl], arquivo(), { type: "application/pdf" }); } catch (e) {}
      if (arq && navigator.canShare && navigator.canShare({ files: [arq] }) && matchMedia("(pointer:coarse)").matches) { A.st(t, "Mensagem copiada. Se o WhatsApp mandar só o PDF, cole a mensagem."); navigator.share({ files: [arq], text: t }).catch(function (e) { if (e && e.name !== "AbortError") abre(); }); return; } abre();
      function abre() { window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener"); A.baixaP(arquivo(), bl, "PDF baixado: anexe na conversa do WhatsApp."); }
    }
    A.er("O que você quer mandar?", (ruim ? "Atenção: tem dobradiça batendo em prateleira, confira antes. " : "") + "Vai a lista em texto e o PDF com os desenhos. Você escolhe o contato no WhatsApp.", null, [["Pedir orçamento", "primary", function () { manda(false); }], ["Fazer o pedido", "", function () { manda(true); }], ["Cancelar", "", function () {}]]);
  }
  function precos(b, L) { // o vidraceiro passa o total; o programa guarda por m²
    var A = window.__deskApi, M = {}, ord = []; L.forEach(function (o) { var n = material(o) + " (m²)"; if (!M[n]) { M[n] = 0; ord.push(n); } M[n] += o.q * o.W * o.H / 1e6; });
    b.appendChild(A.f("span", "rm-ang-t", "Preço do vidraceiro")); b.appendChild(A.f("p", "rm-note", "Quando ele responder, coloque o valor total de cada tipo. Entra no orçamento do cliente com a sua margem.")); var g = A.f("div"); g.id = "vdPreco";
    ord.forEach(function (n) { var m = M[n], v = A.precoDe(n), at = v == null || v === "" ? "" : String(Math.round(A.w(v) * m * 100) / 100).replace(".", ","), c = A.Ia(n.replace(" (m²)", "").replace(/^Porta de /, "").replace("alumínio natural", "natural").replace(", modelo ", ", ") + " · " + String(Math.round(m * 100) / 100).replace(".", ",") + " m²", at, function (x) { var y = A.w(String(x).replace(/\.(?=\d{3}(\D|$))/g, "")); A.poePreco(n, y > 0 ? Math.round(y / m * 100) / 100 : ""); nt(); }, "R$ total"), i = c.querySelector("input"), s = A.f("small", "rm-note"); function nt() { var z = A.precoDe(n); s.textContent = z ? "R$ " + String(z).replace(".", ",") + " por m². Vale para os próximos projetos." : "Sem preço: fica fora da soma."; } if (i) i.inputMode = "decimal"; nt(); var d = A.f("div"); d.style.marginBottom = "14px"; d.appendChild(c); d.appendChild(s); g.appendChild(d); }); b.appendChild(g);
  }
  function tela(b, K) {
    var A = window.__deskApi, L = todas(K); if (!L.length) { b.appendChild(A.f("p", "rm-note", "Nenhum vidro ou espelho. Peça avulsa: Biblioteca > Complementos > Vidros e espelhos. Porta: toque no módulo e escolha Vidro ou Espelho.")); return; }
    var cs = L.map(function (o, i) { return desenha(o, i + 1); }), r = A.f("div", "rm-add"); r.appendChild(A.ma("Encaminhar por WhatsApp", "primary", function () { whats(L, cs); })); r.appendChild(A.ma("Baixar em PDF", "", function () { A.baixaP(arquivo(), new Blob([pdf(cs)], { type: "application/pdf" }), "Salvo: " + arquivo()); })); b.appendChild(r);
    b.appendChild(A.f("p", "rm-note", L.some(function (o) { return !o.pc; }) ? "Portas: desenho das costas, em mm. Furo de 35 a 5 mm da borda. O centro fica a pelo menos 70 mm da prateleira. Vidro e espelho não entram na lista de corte." : "Medidas em mm. Vidro e espelho não entram na lista de corte."));
    if (L.some(function (o) { return o.h.some(function (z) { return z.bate; }); })) b.appendChild(A.f("p", "rm-note bad", "Tem dobradiça sem lugar livre: mude a quantidade de prateleiras do módulo."));
    precos(b, L);
    cs.forEach(function (c, i) { c.style.cssText = "width:100%;height:auto;display:block;border:1px solid var(--line);border-radius:10px;margin-bottom:12px;flex:none"; c.setAttribute("role", "img"); c.setAttribute("aria-label", rot(L[i], i + 1) + ", " + t1(L[i].W) + " por " + t1(L[i].H) + (L[i].h.length ? ", furos a " + L[i].h.map(function (z) { return t1(z.z); }).join(", ") : "")); b.appendChild(c); });
  }
  return { T: T, P: P, MD: MD, md: md, fig: fig, escolhe: escolhe, nome: nome, nomeP: nomeP, pecas: pecas, conta: conta, cores: cores, dobradicas: dobradicas, portas: portas, tela: tela, texto: texto, tem: function () { try { return conta(window.__deskApi.Ke(null, true)).t > 0; } catch (e) { return false; } }, zip: function (K) { var L = todas(K); return L.length ? { name: "produzir/" + arquivo(), data: pdf(L.map(function (o, i) { return desenha(o, i + 1); })) } : null; } };
})();
