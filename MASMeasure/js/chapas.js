/* MASMeasure - chapas soltas (simples, engrossada, duplada), giro das peças e módulo solto da parede (ilha).
   Chapa: medidas de corte = comprimento x largura. Girar muda só a posição (p.pos e p.ang), nunca a peça da lista. */
(function () {
  "use strict";
  var C = window.__comps; if (!C) return; var T = C.T, v = C.v;
  function sim(x) { return x === true || +x === 1; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function t1(x) { return String(r1(x)).replace(".", ","); }
  function cor(k) { return window.__corNome ? window.__corNome(k) : k; }
  var ESP = [["6", "6"], ["15", "15"], ["18", "18"], ["25", "25"]], EIXO = { C: "comprimento", L: "largura", E: "espessura" };
  /* pos: quem fica em cada eixo do ambiente. 1ª letra: ao longo da parede; 2ª: na altura; 3ª: da parede para a frente */
  var POS = [["CEL", "Deitada"], ["LEC", "Deitada, girada"], ["CLE", "Em pé, comprida"], ["LCE", "Em pé, alta"], ["ELC", "De lado, comprida"], ["ECL", "De lado, alta"]];
  function nomeDe(p) { var n = String(p.nome || "").replace(/_/g, " ").replace(/\s+/g, " ").trim(); return n || (p.tipo === "eng" ? "Chapa engrossada" : p.tipo === "dup" ? "Chapa duplada" : "Chapa"); }
  function espTxt(p) { var a = v(p.esp, 18); return p.tipo === "dup" ? t1(2 * a) + " mm (" + t1(a) + "+" + t1(a) + " duplada)" : p.tipo === "eng" ? t1(2 * a) + " mm (" + t1(a) + " + engrosso de " + t1(a) + ")" : t1(a) + " mm"; }
  /* lados: frente e trás são os comprimentos; esquerda e direita são as larguras. Onde a peça é grossa (engrosso ou duplada), a fita é larga e vai depois de colar */
  function grosso(p) { var d = p.tipo === "dup", g = eng(p); return { fc1: d || g && sim(p.ef), fc2: d || g && sim(p.et), fl1: d || g && sim(p.ee), fl2: d || g && sim(p.ed) }; }
  function lam(p) { var g = grosso(p), c = (sim(p.fc1) && !g.fc1 ? 1 : 0) + (sim(p.fc2) && !g.fc2 ? 1 : 0), l = (sim(p.fl1) && !g.fl1 ? 1 : 0) + (sim(p.fl2) && !g.fl2 ? 1 : 0); return c || l ? "LAM" + (c ? " " + c + "C" : "") + (l ? " " + l + "L" : "") : "NÃO LAMINAR"; }
  function lamOk(s) { return { "LAM 1C": 1, "LAM 2C": 1, "LAM 1C 1L": 1, "LAM 2C 1L": 1, "LAM 1C 2L": 1, "LAM 2C 2L": 1, "LAM 1L": 1, "LAM 2L": 1, "NÃO LAMINAR": 1 }[s] ? s : "LAM 2C 2L"; }
  function eng(p) { return p.tipo === "eng"; }
  T.chapa = {
    n: "Chapa", em: "parede", mov: true, solta: true, semLetra: true, chao: false, ic: '<path d="M3 9l6-4h12l-6 4zM3 9v2h12V9M15 11l6-4V5"/>',
    tit: function (p) { return nomeDe(p); }, sub: function (p) { return espTxt(p); },
    padrao: function () { return { nome: "", tipo: "sim", comp: 1000, larg: 400, esp: 18, sobra: 0, tira: 80, ef: 1, et: 1, ee: 1, ed: 1, cor: "frente", fc1: 1, fc2: 1, fl1: 1, fl2: 1, pos: "CEL", ang: 0, dw: 0 }; },
    campos: [["nome", "Nome", "texto"], ["tipo", "Tipo", [["sim", "Simples"], ["eng", "Engrossada"], ["dup", "Duplada"]]], ["comp", "Comprimento (mm)", 50], ["larg", "Largura (mm)", 50], ["esp", "Espessura de cada chapa", ESP],
      ["sobra", "Sobra para esquadrejar depois de colar (mm)", 5, function (p) { return p.tipo === "dup"; }],
      ["tira", "Largura do engrosso (mm)", 10, eng], ["ef", "Engrosso na frente", "sim", eng], ["et", "Engrosso atrás", "sim", eng], ["ee", "Engrosso na esquerda", "sim", eng], ["ed", "Engrosso na direita", "sim", eng],
      ["cor", "Cor", [["frente", "Cor das portas"], ["caixa", "Cor da caixa"]]], ["fita", "Fita nos lados", "fitas"], ["pos", "Posição", POS], ["dw", "Distância da parede (mm)", 50]],
    calc: function (p) {
      var R = C.novo(), A = v(p.comp, 1000), B = v(p.larg, 400), e = v(p.esp, 18), n = nomeDe(p), c = p.cor === "caixa" || p.cor === "aereo" || /^mdf:/.test(p.cor) ? p.cor : "frente", dup = p.tipo === "dup", en = eng(p), E = dup || en ? 2 * e : e, pos = /^(CEL|LEC|CLE|LCE|ELC|ECL)$/.test(p.pos) ? p.pos : "CEL", L = lamOk(lam(p)), pp = c === "caixa" ? "caixa" : "frente";
      if (A < 20 || B < 20) { R.avisos.push("As medidas ficam pequenas demais."); A = Math.max(20, A); B = Math.max(20, B); }
      var t = { C: A, L: B, E: E }; R.tam = [t[pos[0]], t[pos[1]], t[pos[2]]];
      function cx(c0, c1, l0, l1, e0, e1, nm) { var q = { C: [c0, c1], L: [l0, l1], E: [e0, e1] }, a = q[pos[0]], b = q[pos[1]], d = q[pos[2]]; R.cx(a[0], a[1], b[0], b[1], d[0], d[1], c, nm); }
      if (dup) {
        var s = Math.max(0, v(p.sobra, 0)); R.pc(n, 2, A + s, B + s, e, c, "NÃO LAMINAR", pp); cx(0, A, 0, B, 0, e, n); cx(0, A, 0, B, e, 2 * e, n);
        
        R.info.push("Duas peças iguais coladas: " + espTxt(p)); if (s) R.info.push("Corte com " + t1(s) + " mm de sobra. Medida final " + t1(A) + " × " + t1(B)); R.sobra = s;
      } else {
        R.pc(n, 1, A, B, e, c, L, pp); cx(0, A, 0, B, E - e, E, n);
        if (en) {
          var w = Math.max(10, v(p.tira, 80)), f = sim(p.ef), tr = sim(p.et), es = sim(p.ee), di = sim(p.ed), l0 = tr ? w : 0, l1 = B - (f ? w : 0), ns = n + " engrosso", sd = n + " engrosso lado";
          if (l1 - l0 < 0 || (es ? w : 0) + (di ? w : 0) > A) { R.avisos.push("O engrosso não cabe: diminua a largura dele."); return R; }
          R.pc(ns, (f ? 1 : 0) + (tr ? 1 : 0), A, w, e, c, "NÃO LAMINAR", pp); if (f) cx(0, A, B - w, B, 0, e, ns); if (tr) cx(0, A, 0, w, 0, e, ns);
          R.pc(sd, (es ? 1 : 0) + (di ? 1 : 0), l1 - l0, w, e, c, "NÃO LAMINAR", pp); if (es) cx(0, w, l0, l1, 0, e, sd); if (di) cx(A - w, A, l0, l1, 0, e, sd);
          R.info.push("Espessura " + espTxt(p)); if (!f && !tr && !es && !di) R.avisos.push("Escolha pelo menos um lado para o engrosso.");
        }
      }
      var g = grosso(p), m = ((sim(p.fc1) && g.fc1 ? A : 0) + (sim(p.fc2) && g.fc2 ? A : 0) + (sim(p.fl1) && g.fl1 ? B : 0) + (sim(p.fl2) && g.fl2 ? B : 0)) / 1000;
      R.notas = [espTxt(p)]; if (m) { R.ferr.push(["M. fita " + cor(c) + r1(2 * e) + "mm — fita " + (window.__fitaEsp ? window.__fitaEsp(c) : 1) + "mm", r1(m * 100) / 100]); R.notas.push("fita de " + t1(2 * e) + " mm depois de colar"); R.info.push("Fita de " + t1(2 * e) + " mm nos lados grossos, depois de colar: " + t1(m) + " m"); } if (R.sobra) R.notas.push("medida final " + t1(A) + " × " + t1(B));
      if (Math.max(A, B) > 2730 || Math.min(A, B) > 1810) R.avisos.push("Passa de uma chapa (2750 × 1830). Divida em duas peças.");
      return R;
    }
  };

  /* espelho, prateleira ou tampo de vidro: peça comprada do vidraceiro. Não entra na lista de MDF; sai em "Vidros e espelhos" (portas-vidro.js) */
  function ehEsp(p) { return /^esp/.test(p.vt); }
  T.vidro = {
    n: "Vidro ou espelho", em: "parede", mov: true, solta: true, semLetra: true, chao: false, ic: '<path d="M5 3h14v18H5z"/><path d="M9 12l5-5M9 16l7-7"/>',
    tit: function (p) { return String(p.nome || "").trim() || (ehEsp(p) ? "Espelho" : "Vidro"); }, sub: function (p) { return window.__vidro.nomeP(p); },
    padrao: function () { return { nome: "", vt: "espelho", comp: 1200, larg: 800, esp: "4", borda: "lap", temp: 0, pos: "CLE", ang: 0, dw: 0 }; },
    campos: [["nome", "Nome", "texto"], ["vt", "Tipo", function () { return window.__vidro.T.map(function (q) { return [q[0], q[1]]; }); }], ["comp", "Comprimento (mm)", 50], ["larg", "Largura (mm)", 10], ["esp", "Espessura (mm)", [["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"], ["8", "8"], ["10", "10"]]],
      ["borda", "Acabamento da borda", [["lap", "Lapidada"], ["bis", "Bisotada"], ["bru", "Sem acabamento"]]], ["temp", "Vidro temperado", "sim", function (p) { return !ehEsp(p); }], ["pos", "Posição", POS], ["dw", "Distância da parede (mm)", 50]],
    calc: function (p) {
      var R = C.novo(), A = Math.max(20, v(p.comp, 1200)), B = Math.max(20, v(p.larg, 800)), E = v(p.esp, 4), pos = /^(CEL|LEC|CLE|LCE|ELC|ECL)$/.test(p.pos) ? p.pos : "CLE", t = { C: A, L: B, E: E }; R.tam = [t[pos[0]], t[pos[1]], t[pos[2]]];
      R.cx(0, R.tam[0], 0, R.tam[1], 0, R.tam[2], "vid:" + (p.vt || "espelho"), "vidro_solto"); R.vp = { v: { t: p.vt || "espelho" }, p: p, nm: T.vidro.tit(p), A: A, B: B, pos: pos }; R.notas = [window.__vidro.nomeP(p)];
      R.ferr = R.ferr.concat(window.__vidro.linV(p, A, B)); R.info.push(t1(A) + " × " + t1(B) + " mm · " + String(Math.round(A * B / 1e4) / 100).replace(".", ",") + " m²"); return R;
    }
  };
  C.placa = function (t) { return t === "chapa" || t === "vidro"; }; // giram também em pé e tombadas

  /* sóculo: estrutura e rodapé do bloco SOCULO do SketchUp do Marcos. Duas peças compridas, travessas entre elas e a frente de acabamento por fora.
     Medida pedida = tudo montado, com o acabamento. Embaixo dos balcões ele é criado sozinho (socs, em projetar.js). */
  function esps() { var k = window.__cfgMov ? window.__cfgMov() : { e: 18, eF: 18 }; return [k.e, k.eF]; }
  T.soc = {
    n: "Sóculo", em: "parede", mov: true, solta: true, semLetra: true, chao: true, ic: '<path d="M3 10h18v6H3zM3 13h18M8 10v6M16 10v6"/>',
    tit: function () { return "Sóculo"; },
    padrao: function () { return { larg: 1200, alt: 150, prof: 500, sap: 15, nt: "", ff: 3, re: 0, rd: 0, cor: "frente", ang: 0, dw: 0 }; },
    campos: [["larg", "Largura (mm)", 50], ["alt", "Altura (mm)", 10], ["prof", "Profundidade (mm)", 10], ["nt", "Travessas no meio", [["", "Automático"], ["0", "0"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"]]], ["sap", "Altura da sapata (mm)", 5], ["ff", "Folga do rodapé até o chão (mm)", 1], ["cor", "Rodapé na frente", [["frente", "Cor das portas"], ["caixa", "Cor da caixa"], ["pedra", "Granito"]]], ["re", "Rodapé na esquerda", "sim"], ["rd", "Rodapé na direita", "sim"], ["dw", "Distância da parede (mm)", 50]],
    calc: function (p) {
      var R = C.novo(), E = esps(), e = E[0], pd = p.cor === "pedra", ef = pd ? 20 : p.cor === "caixa" ? e : E[1], W = v(p.larg, 1200), H = v(p.alt, 150), P = v(p.prof, 500), s = Math.max(0, v(p.sap, 15)), f = Math.max(0, v(p.ff, 3)), a = sim(p.re) ? ef : 0, b = sim(p.rd) ? ef : 0, L = W - a - b, D = P - ef, h = H - s, c = p.cor === "caixa" ? "caixa" : "frente", i;
      R.tam = [W, H, P]; if (h < 40 || L < 2 * e + 20 || D < 2 * e + 40) { R.avisos.push("As medidas ficam pequenas demais para o sóculo."); return R; }
      var n = p.nt === "" || p.nt == null ? Math.max(0, Math.ceil((L - 2 * e) / 600) - 1) : Math.max(0, +p.nt), vao = (L - (n + 2) * e) / (n + 1);
      R.pc("soculo_comprida", 2, L, h, e, "caixa", "NÃO LAMINAR"); R.cx(a, a + L, s, H, 0, e, "caixa", "soculo_comprida"); R.cx(a, a + L, s, H, D - e, D, "caixa", "soculo_comprida");
      R.pc("soculo_travessa", n + 2, D - 2 * e, h, e, "caixa", "NÃO LAMINAR"); for (i = 0; i < n + 2; i++) R.cx(a + i * (vao + e), a + i * (vao + e) + e, s, H, e, D - e, "caixa", "soculo_travessa");
      if (pd) { // granito: fica só a estrutura; a pedra é desenhada na frente e entra no orçamento do granito, não na lista de corte
        R.cx(0, W, f, H, D, P, "pedra", "pedra"); if (a) R.cx(0, a, f, H, 0, D, "pedra", "pedra"); if (b) R.cx(W - b, W, f, H, 0, D, "pedra", "pedra"); R.notas = ["Rodapé de granito por fora: só a estrutura é de MDF"];
      } else {
      R.pc("rodape_frente", 1, W, H - f, ef, c, "LAM 2C 2L", c); R.cx(0, W, f, H, D, P, c, "rodape_frente");
      if (a || b) R.pc("rodape_lateral", (a ? 1 : 0) + (b ? 1 : 0), D, H - f, ef, c, "LAM 2C 2L", c); if (a) R.cx(0, a, f, H, 0, D, c, "rodape_lateral"); if (b) R.cx(W - b, W, f, H, 0, D, c, "rodape_lateral"); }
      if (s) { R.ferr.push(["Sapata", 2 * (n + 2)]); for (i = 0; i < n + 2; i++) [1, D - e + 1].forEach(function (y) { var x = a + i * (vao + e) + 1; R.cx(x, x + e - 2, 0, s, y, y + e - 2, "pux", "sapata"); }); }
      if (L > 2730) R.avisos.push("O sóculo passa do comprimento da chapa (2750 mm). Divida em dois."); R.info.push(n + 2 + " travessas" + (s ? " · sapata de " + t1(s) + " mm" : "")); return R;
    }
  };

  /* módulo de cozinha solto da parede: mesmas peças do módulo normal, mas pode girar e ficar no meio do ambiente */
  T.mod = {
    n: "Módulo solto", em: "parede", mov: true, solta: true, chao: false, ic: '<path d="M4 5h16v14H4zM12 5v14"/>',
    tit: function (p) { return p.tit || "Módulo solto"; },
    padrao: function () { return { l: "balcao", tok: "2 portas", tit: "2 portas", larg: 800, alt: 700, prof: 550, ang: 0, dw: 0 }; },
    campos: [["larg", "Largura (mm)", 50], ["alt", "Altura da caixa (mm)", 50], ["prof", "Profundidade, sem a porta (mm)", 50], ["np", "Prateleiras", [["", "Padrão"], ["0", "0"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"]], function (p) { return /porta|nicho|bascul/.test(p.tok); }], ["pfv", "Perfil puxador", function (p) { if (p.pfv == null) p.pfv = ""; return [["", "Automático"], ["h", "Deitado"], ["v", "Em pé"]]; }, function (p) { return window.__pfl.on() && /porta/.test(p.tok); }], ["dw", "Distância da parede (mm)", 50]],
    calc: function (p) {
      var R = C.novo(), q = window.__modSolto && window.__modSolto(p); R.tam = [v(p.larg, 800), v(p.alt, 700), v(p.prof, 550) + 18]; if (!q) { R.avisos.push("Este módulo não tem lista de peças com essa medida."); return R; }
      R.tam = q.tam; q.pecas.forEach(function (x) { R.pecas.push(x); }); q.cx.forEach(function (b) { R.caixas.push(b); }); q.ferr.forEach(function (f) { R.ferr.push(f); }); q.pux.forEach(function (b) { R.caixas.push(b); }); return R;
    }
  };

  /* ---------- giro no piso (qualquer ângulo) ----------
     As caixas continuam nas medidas da peça; R.rot diz como girar no desenho e R.tam vira o espaço que ela ocupa. */
  var calc0 = C.calc;
  C.calc = function (c, ctx) {
    var R = calc0(c, ctx), a = ((v(c.p && c.p.ang, 0) % 360) + 360) % 360; if (!T[c.t] || !T[c.t].mov && !(c.t === "rip" && v(c.p.dw, 0) > 0) || !R.tam) return R;
    R.dw = Math.max(0, v(c.p.dw, 0)); if (!a) return R;
    var g = a * Math.PI / 180, W = R.tam[0], D = R.tam[2], co = Math.cos(g), se = Math.sin(g); if (Math.abs(co) < 1e-9) co = 0; if (Math.abs(se) < 1e-9) se = 0;
    var Wa = Math.abs(W * co) + Math.abs(D * se), Da = Math.abs(W * se) + Math.abs(D * co); R.tam0 = R.tam.slice(); R.tam = [Wa, R.tam[1], Da]; R.rot = { a: a, co: co, se: se, W: W, D: D, Wa: Wa, Da: Da };
    R.pt = function (x, d) { var u = x - W / 2, k = d - D / 2; return [Wa / 2 + u * co - k * se, Da / 2 + u * se + k * co]; }; return R;
  };
  /* gira 90 graus em volta de um eixo: "piso" (em pé, visto de cima), "frente" (visto de frente) ou "tomba" (para a frente) */
  C.gira = function (c, eixo, s) {
    var p = c.p; if (!C.placa(c.t)) { if (eixo !== "piso") return false; p.ang = ((v(p.ang, 0) + (s || 90)) % 360 + 360) % 360; return true; }
    if (eixo === "piso" && v(p.ang, 0) % 180) { p.ang = 0; return true; }
    var q = String(p.pos || "CEL"); p.pos = eixo === "piso" ? q[2] + q[1] + q[0] : eixo === "frente" ? q[1] + q[0] + q[2] : q[0] + q[2] + q[1]; return true;
  };
  C.podeGirar = function (c) { return !!T[c.t] && !!T[c.t].mov && c.t !== "led"; };
  C.nomePos = function (p) { return (POS.filter(function (q) { return q[0] === p.pos; })[0] || POS[0])[1]; };
  C.espTxt = espTxt;

  /* ---------- biblioteca ---------- */
  Object.assign(C.LIB, { ch1: { t: "chapa", n: "Chapa", p: {}, z: 700 }, ch2: { t: "chapa", n: "Chapa engrossada", p: { tipo: "eng" }, z: 700 }, ch3: { t: "chapa", n: "Chapa duplada", p: { tipo: "dup" }, z: 700 }, soc: { t: "soc", n: "Sóculo", p: {} }, vd1: { t: "vidro", n: "Espelho", p: {}, z: 1000 }, vd2: { t: "vidro", n: "Prateleira de vidro", p: { nome: "Prateleira de vidro", vt: "incolor", comp: 600, larg: 120, esp: "8", pos: "CEL" }, z: 1300 }, vd3: { t: "vidro", n: "Tampo de vidro", p: { nome: "Tampo de vidro", vt: "incolor", comp: 1000, larg: 500, esp: "8", temp: 1, pos: "CEL" }, z: 750 } });
  C.G.forEach(function (g) {
    if (g[0] === "comp") g[2].unshift(["vidros", "Vidros e espelhos", ["vd1", "vd2", "vd3"], "Peça avulsa. Depois de colocar, toque nela para mudar a medida."]);
    if (g[0] === "comp") g[2].unshift(["chapas", "Chapas", ["ch1", "ch2", "ch3", "soc"], "Vira tampo, lateral, prateleira ou rodapé. Dê o nome, a medida e gire como precisar."]);
    g[2].forEach(function (s) { if (Array.isArray(s[2])) s[2] = s[2].filter(function (x) { return x !== "engr" && x !== "m1" && x !== "m2"; }); if (s[0] === "mesas") s[1] = "Nichos e estantes"; });
  });
})();
