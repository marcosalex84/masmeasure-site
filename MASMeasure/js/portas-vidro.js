/* MASMeasure - portas de vidro e de espelho com perfil de alumínio.
   O módulo guarda md.vd = {t: tipo, pf: perfil}. As portas saem da lista de MDF e aparecem em "Ver portas de vidro", desenhadas de costas, com os furos das dobradiças.
   Furo de 35 mm a 5 mm da borda da porta. O centro fica a 70 mm ou mais de qualquer prateleira, base ou travessa: se bater, a dobradiça anda, primeiro para cima. */
window.__vidro = (function () {
  "use strict";
  var T = [["incolor", "Vidro incolor", "#cfe3e6", .25], ["fume", "Vidro fumê", "#33373a", .62], ["bronze", "Vidro bronze", "#6e5038", .58], ["reflecta", "Vidro reflecta", "#8b9297", .93], ["jateado", "Vidro jateado", "#e4eded", .8], ["espelho", "Espelho prata", "#c5d3da", 1], ["espfume", "Espelho fumê", "#5a6064", 1], ["espbronze", "Espelho bronze", "#94765a", 1]],
    P = [["natural", "Alumínio natural", "#c3c7ca"], ["preto", "Preto", "#1f2123"], ["branco", "Branco", "#f1f1ee"], ["inox", "Inox escovado", "#a3a8ab"], ["champanhe", "Champanhe", "#cdb68c"], ["bronze", "Bronze", "#5b4636"]], FURO = 35, BORDA = 5, LIVRE = 70, PONTA = 100, PERFIL = 45; // perfil largo: o furo de 35 cabe inteiro nele
  /* modelos de perfil, sem marca. fr: quanto aparece na frente; tr: quanto ocupa atrás; furo: leva a dobradiça comum de 35 mm */
  var MD = [
    { c: "MOD 01", k: "correr", n: "Porta de correr", s: "com rebaixo para a mão", tx: "perfil de porta de correr, com rebaixo para a mão", fr: 25, tr: 45, furo: 0, ct: "", vd: [20.75, 2.25, 0, 4.0], al: "M0 0L0 20.8L0.8 20.8L0.8 21.5L45.8 21.5L46 21.5L46.2 21.4L46.3 21.2L46.4 21L46.5 20.8L46.5 7.3L46.5 7.1L46.4 6.9L46.2 6.8L46 6.7L45.8 6.6L20.1 6.6L20.1 1.5L25.8 1.5L25.8 0L16.9 0L16.7 0L16.5 0.1L16.4 0.3L16.3 0.5L16.2 0.8L16.2 1.9L16.1 2.8L16 3.5L15.7 4.3L15.4 5L15 5.7L14.4 6.3L13.9 6.8L13.2 7.3L12.5 7.6L11.8 7.9L11 8.1L10.2 8.1L9.5 8.1L8.7 7.9L8 7.6L7.3 7.3L6.6 6.8L6 6.3L5.5 5.7L5.1 5L4.8 4.3L4.5 3.5L4.3 2.8L4.3 1.9L4.3 0.7L4.2 0.4L4 0.2L3.8 0L3.5 0ZM1.5 17.5L3.8 17.5L3.8 16L1.5 16L1.5 1.5L2.8 1.5L2.9 3L3 3.9L3.4 4.8L3.8 5.8L4.3 6.6L4.9 7.3L5.8 8L6.6 8.6L7.3 9L8.3 9.3L9.2 9.5L10.3 9.6L11.3 9.5L12.2 9.3L13.2 9L14 8.5L14.8 8L15.5 7.4L16.2 6.6L16.7 5.7L17.1 4.8L17.5 3.9L17.6 3L17.7 1.5L18.6 1.5L18.6 7.4L18.7 7.6L18.8 7.8L18.9 8L19.2 8.1L45 8.1L45 20L34.5 20L34.5 16.6L34.4 16.3L34.2 16.2L34 16.1L33.8 16L30.8 16L30.8 17.5L33 17.5L33 20L1.5 20Z" },
    { c: "MOD 02", k: "fora", n: "Vidro por fora", s: "só a aba aparece", tx: "perfil com o vidro por fora, só a aba aparente", fr: 2, tr: 45, furo: 1, ct: "", vd: [1.95, 1.25, 0, 4.0], al: "M0 0L0 21.5L46.5 21.5L46.5 5.4L1.5 5.4L1.5 0ZM1.5 20L1.5 16.5L3.8 16.5L3.8 15L1.5 15L1.5 12L3.8 12L3.8 10.5L1.5 10.5L1.5 6.9L45 6.9L45 10.5L42.8 10.5L42.8 12L45 12L45 15L42.8 15L42.8 16.5L45 16.5L45 20Z" },
    { c: "MOD 03", k: "fino", n: "Fino", s: "9 mm na frente", tx: "perfil fino, 9 mm aparentes na frente", fr: 9, tr: 45, furo: 1, ct: "9 mm", vd: [2.25, 2.15, 0, 4.0], al: "M0 21.5L46.5 21.5L46.5 6.6L1.5 6.6L1.5 1.5L9.8 1.5L9.8 0L0 0ZM45 14.5L42.8 14.5L42.8 16L45 16L45 20L1.5 20L1.5 16L3.8 16L3.8 14.5L1.5 14.5L1.5 8.1L45 8.1Z" },
    { c: "MOD 04", k: "largo", n: "Largo", s: "45 mm na frente", tx: "perfil largo de 45 mm", fr: 45, tr: 45, furo: 1, ct: "45 mm", vd: [38.75, 2.35, 0, 4.0], al: "M45.8 1.5L45.8 0L0 0L0 21.5L45.5 21.5L45.5 7L38 7L38 1.5ZM36.5 1.5L36.5 8.5L44 8.5L44 20L41.5 20L41.5 16.5L38.2 16.5L38.2 18L40 18L40 20L1.5 20L1.5 16.5L3.8 16.5L3.8 15L1.5 15L1.5 1.5Z" },
    { c: "MOD 05", k: "crist", n: "Cristaleira", s: "25 × 20 mm", tx: "perfil de cristaleira, 25 mm na frente x 20 mm de espessura", fr: 25, tr: 25, furo: 0, ct: "25 × 20 mm", vd: [18.75, 2.35, 0, 4.0], al: "M25.8 1.5L25.8 0L0 0L0 21.5L25.5 21.5L25.5 7L18 7L18 1.5ZM16.5 1.5L16.5 8.5L24 8.5L24 20L1.5 20L1.5 16.5L3.8 16.5L3.8 15L1.5 15L1.5 1.5Z" }
  ];
  function md(v) { return MD.filter(function (x) { return x.k === (v && v.m); })[0] || MD.filter(function (x) { return x.k === "largo"; })[0]; }
  function mod(n) { return String(n).replace(/(orta de (?:vidro|espelho) [^,]+, perfil [^,(\d]+?)(?:, modelo ([^(\d]+?))?(?= \(| \d|$)/, function (_, a, b) { return a + ", " + (MD.filter(function (x) { return x.n.toLowerCase() === (b || "largo"); })[0] || {}).c; }); } // nome para mostrar; a chave do preço não muda
  /* MOD 02 e MOD 03: o vidro cobre a frente, porta sem puxador ("nada"), com fecho-toque. Nos outros, puxador na porta de alumínio: sempre no meio do perfil. Na cristaleira, ponto (a não ser que a pessoa escolha o do projeto); concha não cabe em perfil, vira ponto */
  function pux(v, k) { var m = md(v); k = !k || window.__pfl && window.__pfl.eh(k) ? "barra" : k; if (k !== "toque" && /^(fora|fino)$/.test(m.k)) return { k: "nada", m: m.tr / 2, nome: "" }; if (k !== "toque" && k !== "slim" && (k === "concha" || m.k === "crist" && !(v && v.hx))) k = "ponto"; return { k: k === "ponto" && m.tr < 30 ? "pontop" : k, m: m.tr / 2, nome: k === "ponto" ? "Puxador ponto" : "" }; }
  /* imagens feitas para o programa, todas no mesmo ângulo, cor e escala: img/perfil-*.webp */
  function fig(m) { return '<img src="img/perfil-' + m.k + '.webp?v=3" alt="" width="480" height="420" loading="lazy" draggable="false">'; }
  /* cartões com o desenho de cada modelo. corr: porta de correr */
  function escolhe(atual, corr, v, fn) {
    var A = window.__deskApi, d = A.f("div"), g = A.f("div", "vm-g"), ja = md({ m: atual }).k; d.appendChild(A.f("span", "rm-ang-t", "Modelo do perfil")); g.setAttribute("role", "group"); g.setAttribute("aria-label", "Modelo do perfil");
    MD.filter(function (m) { return m.k === ja || (corr ? m.k !== "crist" : m.k !== "correr"); }).forEach(function (m) { var b = A.f("button", "vm-b"); b.type = "button"; b.setAttribute("aria-pressed", m.k === ja); b.innerHTML = fig(m); b.appendChild(A.f("b", "", m.c)); b.appendChild(A.f("small", "", m.n + (/mm/.test(m.s) ? ", " + m.s : ""))); b.addEventListener("click", function () { if (m.k !== ja) fn(m.k); }); g.appendChild(b); });
    d.appendChild(g); if (!corr && /^(fora|fino)$/.test(ja)) d.appendChild(A.f("p", "rm-note", "Porta sem puxador: abre com fecho-toque, um por porta.")); if (ja === "crist") d.appendChild(A.f("p", "rm-note", "Usa dobradiça especial para perfil estreito, sem o furo de 35 mm.")); return d;
  }
  document.head.appendChild((function () { var s = document.createElement("style"); s.textContent = ".vm-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(116px,1fr));gap:8px;margin:6px 0 10px}.vm-b{display:block;padding:6px 6px 9px;border:2px solid var(--line);border-radius:12px;background:var(--panel);color:inherit;font:inherit;text-align:center;cursor:pointer}.vm-b[aria-pressed=true]{border-color:var(--tape)}.vm-b:focus-visible{outline:3px solid var(--tape);outline-offset:2px}.vm-b img{display:block;width:100%;height:auto;border-radius:7px;background:#fff}.vm-b b{display:block;font-size:14px;margin-top:7px;line-height:1.2}.vm-b small{display:block;font-size:12.500px;color:var(--muted);line-height:1.25;margin-top:2px}"; return s; })());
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
        var W = r1(d[1] - d[0]), H = r1(d[3] - d[2]), basc = M.mk === "basc", corr = !!(M.vid && d[6]), pd = M.vid ? d[5] : M.mk === "mont" && d[9] ? d[9].ab === "e" : M.cr && np === 1 ? M.cr === "e" : np === 1 ? M.ly !== "aereo" : k % 2 === 0 && k !== np - 1, x = pd ? d[0] + 30 : d[1] - 30, F = [], pt = [];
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
  /* preço: enquanto o vidraceiro não responde, vale a estimativa (m² + contorno). O valor dele é gravado por medida e toma o lugar dela */
  function linhas(nm, cont, a, b, q) {
    var x = chaveP(nm, a, b), v = window.__deskApi && window.__deskApi.precoDe(x); if (v != null && String(v).trim() !== "") return [[x, q]];
    var L = [[nm + " (m²)", Math.round(q * a * b / 100) / 1e4]]; if (cont) L.push([cont + " (m)", Math.round(q * 2 * (a + b)) / 1000]); return L;
  }
  function chaveP(nm, a, b) { a = Math.round(a); b = Math.round(b); return nm + " " + Math.max(a, b) + " × " + Math.min(a, b) + " (un)"; }
  function contP(v) { return "Perfil e montagem: " + nome(v).replace(/^P/, "p"); }
  function contV(p) { return p.borda === "bru" ? "" : "Lapidação: " + nomeP(p).replace(/^./, function (x) { return x.toLowerCase(); }); }
  function linP(v, a, b, q) { return linhas(nome(v), contP(v), a, b, q); }
  function linV(p, a, b) { return linhas(nomeP(p), contV(p), a, b, 1); }
  function linE(a, b, q) { return linhas("Espelho colado", "Lapidação: espelho colado", a, b, q); }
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
    l("Módulo", o.onde.filter(Boolean).join(", ") + " · parede " + o.par); l("Medida da porta (largura × altura)", t1(o.W) + " × " + t1(o.H) + " mm"); l("Vidro", acha(T, o.v.t)[1]); l("Perfil", acha(P, o.v.pf)[1] + " · " + mo.c);
    (function () { var e = 2.4, X = 1088, Y = 158; tx("Corte " + mo.c, X, Y - 44, 20, "left", false, "#51606e"); g.save(); g.translate(X, Y); g.scale(e, e); g.fillStyle = "#9fcbd6"; g.fillRect(mo.vd[0], mo.vd[1], 62 - mo.vd[0], mo.vd[3]); g.fillStyle = "#3b4650"; g.fill(new Path2D(mo.al), "evenodd"); g.restore(); if (mo.ct) { li(X, Y - 10, X + mo.fr * e, Y - 10, "#c2410c", 2); tx(mo.ct, X, Y - 22, 18, "left", true, "#c2410c"); } })();
    if (o.corr) { l("Porta de correr", "Sem furo de dobradiça", "#c2410c"); return c; }
    l(o.basc ? mo.furo ? "Centro dos furos, da esquerda para a direita" : "Centro das dobradiças, da esquerda para a direita" : mo.furo ? "Centro dos furos, de baixo para cima" : "Centro das dobradiças, de baixo para cima", o.h.map(function (z) { return t1(o.basc ? o.W - z.z : z.z); }).sort(function (m, n) { return parseFloat(m.replace(",", ".")) - parseFloat(n.replace(",", ".")); }).join(" · ") + " mm", "#c2410c");
    if (o.h.some(function (z) { return z.bate; })) tx("Confira: a dobradiça bate na prateleira", a, b - 8, 22, "left", true, "#d02835");
    if (!mo.furo) { l("Dobradiça", "Especial para perfil 25 × 20"); tx("Sem furo de 35 mm", a, b - 12, 22, "left", false, "#51606e"); return c; }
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
      return "*Porta " + (i + 1) + "* - " + o.q + " un - " + t1(o.W) + " x " + t1(o.H) + " mm (larg. x alt.)\n" + acha(T, o.v.t)[1] + ", perfil " + acha(P, o.v.pf)[1].toLowerCase() + ", " + md(o.v).c + " (" + md(o.v).tx + ")\n" + (o.corr ? "De correr, sem furo de dobradiça" : o.basc ? "Basculante, dobradiças em cima: " + o.h.length + (md(o.v).furo ? " furos de 35 mm" : " especiais para perfil estreito, sem furo de 35 mm") : "Dobradiças à " + (o.esq ? "direita" : "esquerda") + " olhando de costas: " + o.h.length + (md(o.v).furo ? " furos de 35 mm" : " especiais para perfil estreito, sem furo de 35 mm") + ", centro a " + o.h.map(function (z) { return t1(z.z); }).join(", ") + " mm de baixo para cima");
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
  function precos(b, L) { // um valor para cada medida: o do vidraceiro, ou a estimativa
    var A = window.__deskApi, M = {}, ord = [], tot = f1(); function f1() { return A.f("p", "rm-note"); }
    L.forEach(function (o, i) { var x = chaveP(material(o), o.W, o.H); if (!M[x]) { M[x] = { x: x, o: o, q: 0, n: [] }; ord.push(M[x]); } M[x].q += o.q; M[x].n.push(i + 1); });
    function rs(v) { return "R$ " + v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
    function est(o) { var a = o.W, b = o.H, c = o.pc ? contV(o.p) : contP(o.v), p1 = A.pm(material(o) + " (m²)"), p2 = c ? A.pm(c + " (m)") : 0; return p1 == null ? null : a * b / 1e6 * p1 + 2 * (a + b) / 1000 * (p2 || 0); }
    b.appendChild(A.f("span", "rm-ang-t", "Preço de custo")); b.appendChild(A.f("p", "rm-note", "O valor que já aparece é uma estimativa. Quando o vidraceiro responder, digite o preço de cada uma. Para voltar à estimativa, apague.")); var g = A.f("div"); g.id = "vdPreco"; var T = [];
    ord.forEach(function (m) {
      var o = m.o, e0 = est(o), v = A.precoDe(m.x), tem = v != null && String(v).trim() !== "", c = A.Ia((o.pc ? o.nm : m.n.length > 1 ? "Portas" : "Porta") + " " + m.n.join(" e ").replace(/ e (?=.* e )/g, ", ") + (o.pc ? "" : " · " + md(o.v).c) + " · " + t1(o.W) + " × " + t1(o.H) + " · " + m.q + " un", tem ? String(v).replace(".", ",") : "", function (x) { var y = A.w(String(x).replace(/\.(?=\d{3}(\D|$))/g, "")); A.poePreco(m.x, y > 0 ? Math.round(y * 100) / 100 : ""); nt(); }, e0 == null ? "R$ cada" : "Estimado " + rs(e0)), i = c.querySelector("input"), s = A.f("small", "rm-note");
      function nt() { var z = A.precoDe(m.x), ok = z != null && String(z).trim() !== "", u = ok ? A.w(z) : e0; m.u = u; s.textContent = u == null ? "Sem preço: fica fora da soma." : (ok ? "Preço do vidraceiro" : "Estimativa") + ": " + rs(u) + " cada. Venda: " + rs(u * A.voV()) + " cada."; soma(); }
      T.push(m); if (i) i.inputMode = "decimal"; nt(); var d = A.f("div"); d.style.marginBottom = "14px"; d.appendChild(c); d.appendChild(s); g.appendChild(d);
    });
    function soma() { var t = T.reduce(function (y, m) { return y + (m.u || 0) * m.q; }, 0); tot.textContent = "Total: custo " + rs(t) + " · venda " + rs(t * A.voV()) + " (" + String(Math.round(A.voV() * 100) / 100).replace(".", ",") + " vezes o custo). Mude a margem em Orçamento."; }
    soma(); b.appendChild(g); b.appendChild(tot);
  }
  function tela(b, K) {
    var A = window.__deskApi, L = todas(K); if (!L.length) { b.appendChild(A.f("p", "rm-note", "Nenhum vidro ou espelho. Peça avulsa: Biblioteca > Complementos > Vidros e espelhos. Porta: toque no módulo e escolha Vidro ou Espelho.")); return; }
    var cs = L.map(function (o, i) { return desenha(o, i + 1); }), r = A.f("div", "rm-add"); r.appendChild(A.ma("Encaminhar por WhatsApp", "primary", function () { whats(L, cs); })); r.appendChild(A.ma("Baixar em PDF", "", function () { A.baixaP(arquivo(), new Blob([pdf(cs)], { type: "application/pdf" }), "Salvo: " + arquivo()); })); b.appendChild(r);
    b.appendChild(A.f("p", "rm-note", L.some(function (o) { return !o.pc; }) ? "Portas: desenho das costas, em mm. Furo de 35 a 5 mm da borda. O centro fica a pelo menos 70 mm da prateleira. Vidro e espelho não entram na lista de corte." : "Medidas em mm. Vidro e espelho não entram na lista de corte."));
    if (L.some(function (o) { return o.h.some(function (z) { return z.bate; }); })) b.appendChild(A.f("p", "rm-note bad", "Tem dobradiça sem lugar livre: mude a quantidade de prateleiras do módulo."));
    precos(b, L);
    cs.forEach(function (c, i) { c.style.cssText = "width:100%;height:auto;display:block;border:1px solid var(--line);border-radius:10px;margin-bottom:12px;flex:none"; c.setAttribute("role", "img"); c.setAttribute("aria-label", rot(L[i], i + 1) + ", " + t1(L[i].W) + " por " + t1(L[i].H) + (L[i].h.length ? ", furos a " + L[i].h.map(function (z) { return t1(z.z); }).join(", ") : "")); b.appendChild(c); });
  }
  return { mod: mod, pux: pux, linP: linP, linV: linV, linE: linE, T: T, P: P, MD: MD, md: md, fig: fig, escolhe: escolhe, nome: nome, nomeP: nomeP, pecas: pecas, conta: conta, cores: cores, dobradicas: dobradicas, portas: portas, tela: tela, texto: texto, tem: function () { try { return conta(window.__deskApi.Ke(null, true)).t > 0; } catch (e) { return false; } }, zip: function (K) { var L = todas(K); return L.length ? { name: "produzir/" + arquivo(), data: pdf(L.map(function (o, i) { return desenha(o, i + 1); })) } : null; } };
})();
