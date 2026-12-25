/* MASMeasure - componentes paramétricos. A lógica vem dos componentes dinâmicos do SketchUp do Marcos:
   uma medida mestre, descontos de espessura e folga, e cópias calculadas pela quantidade.
   Cada componente devolve as peças (para corte e preço) e as caixas (para o desenho). Medidas em mm.
   Coordenadas: x ao longo da parede, d da parede para dentro do ambiente, z do piso para cima.
   Para criar outro componente, basta acrescentar um item em TIPOS. */
(function () {
  "use strict";
  function v(x, p) { if (x === "" || x == null) return p; var n = parseFloat(String(x).replace(",", ".")); return isNaN(n) ? p : n; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function t1(x) { return String(r1(x)).replace(".", ","); }
  var TRILHOS = [250, 300, 350, 400, 450, 500, 550, 600, 650, 700];
  function novo() {
    var R = { pecas: [], caixas: [], ferr: [], avisos: [], info: [] };
    R.pc = function (nome, qtd, comp, larg, esp, cor, lam, papel) { if (qtd > 0 && comp > 0 && larg > 0) R.pecas.push({ nome: nome, qtd: qtd, comp: r1(comp), larg: r1(larg), esp: esp, cor: cor, lam: lam || "LAM 1C", papel: papel || (cor === "frente" ? "frente" : "caixa") }); };
    R.cx = function (x0, x1, z0, z1, d0, d1, cor, nome) { if (x1 - x0 > .4 && z1 - z0 > .4 && d1 - d0 > .4) R.caixas.push([x0, x1, z0, z1, d0, d1, cor, nome]); };
    return R;
  }
  var ESPS = [["15", "15"], ["18", "18"], ["25", "25"]];
  function espP(k) { return window.__cfgMov ? window.__cfgMov()[k] : 18; } // espessura escolhida: "e" caixas, "eF" portas
  function folga() { return window.__cfgMov ? window.__cfgMov().fg : 4; } // a mesma folga em cima, embaixo, nas laterais e entre as frentes
  function afas() { return window.__cfgMov ? window.__cfgMov().gi : 40; } // distância da gaveta interna até a lateral, quando há porta de abrir
  function vaosOp(c) { return (c.vs || []).map(function (q, i) { return [String(i + 1), "Vão " + (i + 1)]; }); }
  function quais(c, ctx) { var k = ctx.vs ? Math.min(ctx.vs.length, Math.max(0, Math.round(v(c.p.vao, 0)))) : 0; return c.t === "gavint" ? [Math.max(0, k - 1)] : k ? [k - 1] : ctx.vs.map(function (q, i) { return i; }); }
  function porVao(c, ctx) { // módulo com divisória: o componente entra no vão, e não de lado a lado
    var R = novo(), vi = {}; R.vao = quais(c, ctx);
    R.vao.forEach(function (i) {
      var q = ctx.vs[i], r = TIPOS[c.t].calc(c.p, Object.assign({}, ctx, { L: r1(q[1] - q[0]) })), dx = q[0] - ctx.esp;
      r.pecas.forEach(function (p) { var o = R.pecas.filter(function (y) { return y.nome === p.nome && y.comp === p.comp && y.larg === p.larg && y.esp === p.esp; })[0]; if (o) o.qtd += p.qtd; else R.pecas.push(p); });
      r.caixas.forEach(function (b) { b[0] += dx; b[1] += dx; R.caixas.push(b); }); R.ferr = R.ferr.concat(r.ferr);
      ["info", "avisos"].forEach(function (k) { r[k].forEach(function (x) { if (!vi[x]) { vi[x] = 1; R[k].push(x); } }); });
    }); return R;
  }
  var TIPOS = {
    tamp: {
      n: "Tamponamento", em: "modulo", ic: '<path d="M5 5h3v15H5zM8 6h9v13H8z"/><path d="M17 5h3v15h-3z" stroke-dasharray="2 2"/>',
      padrao: function (c) { return { esq: 1, dir: 1, cima: 0, baixo: 0, ct: "cheio", esp: espP("eF"), avanco: v(c.avanco, 25), piso: 0 }; },
      campos: [["esq", "Lateral esquerda", "sim"], ["dir", "Lateral direita", "sim"], ["cima", "Em cima", "sim", function (p, c) { return c.l !== "balcao" && !c.fech; }], ["ct", "Em cima, como", [["80", "Só 80 mm na frente"], ["cheio", "Cheio"]], function (p, c) { return c.l !== "balcao" && !c.fech && +p.cima; }], ["baixo", "Embaixo", "sim", function (p, c) { return c.l === "aereo"; }],
        ["piso", "Vai até o piso", "sim", function (p, c) { return c.l === "balcao" && (p.esq || p.dir); }], ["esp", "Espessura", ESPS], ["avanco", "Avanço para cobrir a porta (mm)", 5]],
      /* a lateral vai por fora de tudo e esconde a ponta das peças de baixo e de cima. Estas são contínuas por todos os módulos encostados e saem em __tampAuto (fechamento.js) */
      calc: function (p, c) {
        var K = p.cor && p.cor !== "frente" ? p.cor : c.l === "aereo" ? "aereo" : "frente", R = novo(), e = v(p.esp, 18), P = c.D + v(p.avanco, 25), eb = c.l === "aereo" && +p.baixo ? e : 0, et = c.l !== "balcao" && !c.fech && +p.cima ? e : 0;
        var z0 = c.l === "balcao" && +p.piso ? 0 : c.z0 - eb, z1 = c.z1 + et, h = z1 - z0, n = (p.esq ? 1 : 0) + (p.dir ? 1 : 0), zs = h > 2720 ? [z0, z0 + 2720, z1] : [z0, z1];
        for (var i = 1; i < zs.length; i++) { if (p.esq) R.cx(-e, 0, zs[i - 1], zs[i], 0, P, K, "tamponamento_lateral"); if (p.dir) R.cx(c.W, c.W + e, zs[i - 1], zs[i], 0, P, K, "tamponamento_lateral"); R.pc("tamponamento_lateral" + (zs.length > 2 ? "_emenda" : ""), n, zs[i] - zs[i - 1], P, e, K, "LAM 2C 2L", "frente"); }
        if (n && zs.length > 2) R.info.push("Lateral de " + t1(h) + " mm: sai com emenda, a primeira parte com 2720 mm.");
        if (eb || et) R.info.push("As peças de " + (eb && et ? "baixo e de cima" : eb ? "baixo" : "cima") + " passam por todos os módulos encostados e entram separadas na lista.");
        if (!n && !eb && !et) R.avisos.push("Escolha pelo menos um lado.");
        return R;
      }
    },
    gavint: {
      n: "Gaveteiro interno", em: "modulo", dentro: true, ic: '<path d="M4 4h16v16H4z"/><path d="M7 7h10v3H7zM7 11.500h10v3H7zM7 16h10v2H7z"/>',
      padrao: function (c) { return { n: c.H < 450 ? 2 : c.H < 600 ? 3 : 4, alt: Math.round(Math.min(700, c.H)), base: 0, folga: c.k === "portas" ? 2 * Math.max(1, afas() - folga()) : 2, ff: 35, dif: 30, corr: c.corr || "tele", folgaCorr: (c.corr || "tele") === "invis" ? 12 : 26, prof: Math.min(470, c.D - 35), trav: 70, avf: 12, cor: "caixa", tirar: 1 }; },
      campos: [["vao", "Em qual vão", function (p, c) { return vaosOp(c); }, function (p, c) { return !!c.vs; }], ["n", "Gavetas", [["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"]]], ["alt", "Altura do gaveteiro (mm)", 10], ["base", "Distância do fundo do módulo (mm)", 10], ["prof", "Profundidade da caixa (mm)", 10], ["corr", "Corrediça", [["tele", "Telescópica"], ["invis", "Invisível"]]],
        ["folgaCorr", "Folga total das corrediças (mm)", 1], ["ff", "Vão entre as frentes (mm)", 5], ["dif", "Gaveta mais baixa que a frente (mm)", 5], ["folga", "Folga do gaveteiro no módulo (mm)", 1], ["cor", "Cor das frentes", [["caixa", "Cor da caixa"], ["frente", "Cor das portas"]]], ["tirar", "Tirar as prateleiras do módulo", "sim"]],
      calc: function (p, c) {
        var R = novo(), e = c.esp, ef = c.espFundo, n = Math.round(v(p.n, 4)), L = c.L - v(p.folga, 2), H = v(p.alt, 700), P = v(p.prof, 470), t = v(p.trav, 70), g = folga(), ff = v(p.ff, 35), z = c.zi + v(p.base, 0), x = e + v(p.folga, 2) / 2, D0 = ef + 1;
        var fr = (H - 2 * g - ff * n) / n, corpo = fr - v(p.dif, 30), pg = TRILHOS.filter(function (q) { return q <= P - ef - 10; }).pop() || 250, Lg = L - 2 * e, fk = v(p.folgaCorr, 26), tr = Lg - 2 * e - fk;
        R.info.push("Frente " + t1(fr) + " mm · gaveta " + t1(corpo) + " mm · corrediça " + pg + " mm");
        if (corpo < 60) R.avisos.push("As gavetas ficam baixas demais. Aumente a altura ou use menos gavetas.");
        if (tr < 100) R.avisos.push("O módulo é estreito demais para o gaveteiro.");
        if (H + v(p.base, 0) > c.H + 1) R.avisos.push("Passa da altura livre do módulo (" + Math.round(c.H) + " mm).");
        if (P + 18 + D0 > c.D) R.avisos.push("A frente da gaveta passa da profundidade do módulo.");
        if (c.k === "portas") { var af = x + g - e, gi = afas(); // medido por dentro da lateral
          if (af < gi - .5) R.avisos.push("A gaveta fica a " + t1(af) + " mm da lateral e bate na dobradiça. O certo é " + t1(gi) + " mm: ponha " + t1(2 * (gi - g)) + " em \"Folga do gaveteiro no módulo\"."); else R.info.push("Gaveta a " + t1(af) + " mm da lateral, para passar pela dobradiça."); }
        if (fr <= 0 || corpo <= 21 || tr <= 0) return R;
        R.pc("gavint_lateral", 2, H - 2 * e, P - ef, e, "caixa"); R.pc("gavint_travessa", 4, L, t, e, "caixa"); R.pc("gavint_fundo", 1, H - 1, L - 1, ef, "caixa", "NÃO LAMINAR", "fundo");
        var eg = window.__cfgMov ? (p.cor === "frente" ? window.__cfgMov().eF : e) : 18; R.pc("gavint_frente", n, fr, L - 2 * g, eg, p.cor === "frente" ? "frente" : "caixa", "LAM 2C 2L", "frente");
        R.pc("gavint_lat_gav", 2 * n, pg, corpo, e, "caixa"); R.pc("gavint_trav_gav", 2 * n, tr, corpo - ef - 15, e, "caixa"); R.pc("gavint_fundo_gav", n, pg, tr + 2 * v(p.avf, 12), ef, "caixa", "NÃO LAMINAR", "fundo");
        R.ferr.push([(p.corr === "invis" ? "trilho invisível " : "trilho telescópico ") + pg + "mm", n]);
        var a = D0 + ef, b = D0 + P;
        R.cx(x, x + e, z + e, z + H - e, a, b, "caixa", "gavint_lateral"); R.cx(x + L - e, x + L, z + e, z + H - e, a, b, "caixa", "gavint_lateral"); R.cx(x + .5, x + L - .5, z + .5, z + H - .5, D0, a, "caixa", "gavint_fundo");
        [[z, a], [z, b - t], [z + H - e, a], [z + H - e, b - t]].forEach(function (q) { R.cx(x, x + L, q[0], q[0] + e, q[1], q[1] + t, "caixa", "gavint_travessa"); });
        for (var i = 0; i < n; i++) {
          var zf = z + g + i * (fr + ff), zc = zf + fr - corpo, xa = x + e + fk / 2, xb = x + L - e - fk / 2;
          var af2 = v(p.avf, 12), zt = zc + 10 + ef;
          R.cx(x + g, x + L - g, zf, zf + fr, b, b + eg, p.cor === "frente" ? "frente" : "caixa", "gavint_frente"); R.cx(xa, xa + e, zc, zc + corpo, b - pg, b, "caixa", "gavint_lat_gav"); R.cx(xb - e, xb, zc, zc + corpo, b - pg, b, "caixa", "gavint_lat_gav");
          R.cx(xa + e, xb - e, zt, zt + corpo - ef - 15, b - pg, b - pg + e, "caixa", "gavint_trav_gav"); R.cx(xa + e, xb - e, zt, zt + corpo - ef - 15, b - e, b, "caixa", "gavint_trav_gav"); R.cx(xa + e - af2, xb - e + af2, zc + 10, zc + 10 + ef, b - pg, b, "caixa", "gavint_fundo_gav");
        }
        return R;
      }
    },
    prat: {
      n: "Colmeia ou prateleiras avulsas", em: "modulo", dentro: true, ic: '<path d="M4 4h16v16H4zM4 9.500h16M4 14.500h16M12 4v16"/>',
      padrao: function (c) { return { n: c.H < 500 ? 1 : c.H < 1000 ? 2 : 4, col: 1, alt: Math.round(c.H - (c.usado || 0)), base: Math.round(c.usado || 0), recuo: 5, esp: espP("e"), tirar: 1 }; },
      campos: [["vao", "Em qual vão", function (p, c) { return [["0", "Todos"]].concat(vaosOp(c)); }, function (p, c) { return !!c.vs; }], ["n", "Prateleiras", "qtd", 0, 12], ["col", "Colmeia", [["1", "Sem"], ["2", "2 colunas"], ["3", "3 colunas"], ["4", "4 colunas"], ["5", "5 colunas"]]], ["alt", "Altura ocupada (mm)", 10], ["base", "Distância do fundo do módulo (mm)", 10], ["recuo", "Recuo da colmeia (mm)", 5, function (p) { return +p.col > 1; }], ["esp", "Espessura", ESPS], ["tirar", "Tirar as prateleiras do módulo", "sim"]],
      calc: function (p, c) {
        var R = novo(), e = v(p.esp, 18), n = Math.max(0, Math.round(v(p.n, 3))), k = Math.max(1, Math.round(v(p.col, 1))), H = v(p.alt, c.H), z = c.zi + v(p.base, 0), F0 = c.espFundo + 1, P = c.D - 10 - F0, vao = (H - n * e) / (n + 1), lv = (c.L - (k - 1) * e) / k, i, j, rc = k > 1 ? v(p.recuo, 5) : 0;
        R.info.push("Vão entre prateleiras " + t1(vao) + " mm" + (k > 1 ? " · nicho com " + t1(lv) + " mm de largura" : ""));
        if (vao < 60 || lv < 60) R.avisos.push("Os vãos ficam pequenos demais."); if (H + v(p.base, 0) > c.H + 1) R.avisos.push("Passa da altura livre do módulo (" + Math.round(c.H) + " mm).");
        if (vao <= 0 || lv <= 0) return R;
        R.pc("prateleira_int", n, c.L, P, e, "caixa"); R.pc("colmeia", (n + 1) * (k - 1), vao, P - rc, e, "caixa");
        for (i = 0; i <= n; i++) {
          var za = z + i * (vao + e); if (i < n) R.cx(c.esp, c.esp + c.L, za + vao, za + vao + e, F0, F0 + P, "caixa", "prateleira_int");
          for (j = 1; j < k; j++) { var xx = c.esp + j * lv + (j - 1) * e; R.cx(xx, xx + e, za, za + vao, F0, F0 + P - rc, "caixa", "colmeia"); }
        }
        return R;
      }
    },
    rip: {
      n: "Painel ripado", em: "parede", ic: '<path d="M4 4h16v16H4z"/><path d="M7 4v16M10 4v16M14 4v16M17 4v16"/>',
      padrao: function () { return { larg: 1200, alt: 1200, n: 20, lr: 30, er: 18, esp: 18, base: 1, cor: "frente" }; },
      campos: [["larg", "Largura (mm)", 50], ["alt", "Altura (mm)", 50], ["n", "Quantidade de ripas", "qtd", 2, 200], ["lr", "Largura da ripa (mm)", 5], ["er", "Espessura da ripa", ESPS], ["base", "Painel atrás das ripas", "sim"], ["esp", "Espessura do painel", [["6", "6"], ["15", "15"], ["18", "18"]], function (p) { return !!p.base; }], ["cor", "Cor", [["frente", "Cor das portas"], ["caixa", "Cor da caixa"]]], ["dw", "Distância da parede (mm)", 50, function (p) { return v(p.dw, 0) > 0; }]],
      calc: function (p) {
        var R = novo(), L = v(p.larg, 1200), H = v(p.alt, 1200), n = Math.max(2, Math.round(v(p.n, 20))), r = v(p.lr, 30), ep = p.base ? v(p.esp, 18) : 0, er = v(p.er, 18), vao = (L - n * r) / (n - 1);
        R.tam = [L, H, ep + er]; R.info.push("Vão entre ripas " + t1(vao) + " mm");
        if (vao < 3) R.avisos.push("Ripas demais para essa largura: diminua a quantidade ou a largura da ripa."); if (ep && (Math.min(L, H) > 1830 || Math.max(L, H) > 2750)) R.avisos.push("O painel passa de uma chapa (2750 × 1830). Divida em dois painéis.");
        else if (H > 2750) R.avisos.push("A ripa passa do comprimento da chapa (2750 mm).");
        if (ep) { R.cx(0, L, 0, H, 0, ep, p.cor, "ripado_painel"); R.pc("ripado_painel", 1, H, L, ep, p.cor, "LAM 2C 2L", "frente"); }
        if (vao <= 0) return R; R.pc("ripado_ripa", n, H, r, er, p.cor, "LAM 2C", "frente");
        for (var i = 0; i < n; i++) R.cx(i * (vao + r), i * (vao + r) + r, 0, H, ep, ep + er, p.cor, "ripado_ripa");
        return R;
      }
    },
    mao: {
      n: "Mão amiga", em: "ambos", dentro: true, ic: '<path d="M4 5h16v6H4zM4 13h16v6H4z"/><path d="M4 11l3 2M20 11l-3 2"/>',
      padrao: function (c) { return { tipo: "36", larg: c.L ? Math.round(Math.max(100, c.L - 60)) : 400, alt: 100, esp: espP("e") }; },
      campos: [["tipo", "Modelo", [["36", "Dupla, 36 mm"], ["meia", "Meia-madeira, 18 mm"]]], ["larg", "Largura (mm)", 50], ["alt", "Altura de cada peça (mm)", 10], ["esp", "Espessura", ESPS]],
      calc: function (p, c) {
        var R = novo(), L = v(p.larg, 400), H = v(p.alt, 100), e = v(p.esp, 18), T = p.tipo === "meia" ? 2 * H - 30 : 2.5 * H + 10, x = 0, z = 0, y0 = c.mod ? (c.espFundo || 6) + 1 : 0; // dentro do módulo: na frente do fundo
        if (c.mod) { x = (c.W - L) / 2; z = c.z1 - c.esp - T - 5; if (L > c.L + 1) R.avisos.push("Mais larga que o módulo por dentro (" + Math.round(c.L) + " mm)."); }
        R.tam = [L, T, p.tipo === "meia" ? e : 2 * e];
        if (p.tipo === "meia") {
          R.info.push("2 peças com rebaixe de 30 mm na metade da espessura · altura montada " + t1(T) + " mm"); R.pc("mao_amiga_meia_madeira", 2, L, H, e, "caixa", "NÃO LAMINAR");
          R.cx(x, x + L, z, z + H - 30, y0, y0 + e, "caixa", "mao_amiga_meia_madeira"); R.cx(x, x + L, z + H, z + T, y0, y0 + e, "caixa", "mao_amiga_meia_madeira"); R.cx(x, x + L, z + H - 30, z + H - 1, y0, y0 + e / 2, "caixa", "mao_amiga_meia_madeira"); R.cx(x, x + L, z + H - 29, z + H, y0 + e / 2, y0 + e, "caixa", "mao_amiga_meia_madeira");
        } else {
          R.info.push("4 peças, 2 delas para desquinar · altura montada " + t1(T) + " mm"); R.pc("mao_amiga", 2, L, H, e, "caixa", "NÃO LAMINAR"); R.pc("mao_amiga_desquinar", 2, L, H, e, "caixa", "NÃO LAMINAR");
          [[0, H / 2], [0, 1.5 * H + 10], [e, 0], [e, H + 10]].forEach(function (q, i) { R.cx(x, x + L, z + q[1], z + q[1] + H, y0 + q[0], y0 + q[0] + e, "caixa", i < 2 ? "mao_amiga" : "mao_amiga_desquinar"); });
        }
        return R;
      }
    },
    engr: {
      n: "Peça engrossada", em: "parede", ic: '<path d="M3 8h18v3H3zM3 11h4v3H3zM17 11h4v3h-4z"/>',
      padrao: function () { return { pos: "deitada", comp: 1000, larg: 350, fr: 80, tr: 80, es: 80, di: 80, esp: 18, cor: "frente" }; },
      campos: [["pos", "Posição", [["deitada", "Deitada"], ["pe", "Em pé"]]], ["comp", "Comprimento (mm)", 50], ["larg", "Largura (mm)", 50], ["fr", "Engrosso da frente (mm)", 10], ["tr", "Engrosso de trás (mm)", 10], ["es", "Engrosso da esquerda (mm)", 10], ["di", "Engrosso da direita (mm)", 10], ["esp", "Espessura da chapa", ESPS], ["cor", "Cor", [["frente", "Cor das portas"], ["caixa", "Cor da caixa"]]]],
      calc: function (p) {
        var R = novo(), C = v(p.comp, 1000), L = v(p.larg, 350), a = v(p.fr, 0), b = v(p.tr, 0), es = v(p.es, 0), di = v(p.di, 0), e = v(p.esp, 18), pe = p.pos === "pe", m = L - a - b;
        R.tam = pe ? [2 * e, C, L] : [C, 2 * e, L]; R.info.push("Espessura final " + 2 * e + " mm");
        if (m < 0 || es + di > C) { R.avisos.push("Os engrossos passam do tamanho da peça."); return R; } if (Math.min(C, L) > 1830 || Math.max(C, L) > 2750) R.avisos.push("Passa de uma chapa (2750 × 1830).");
        R.pc("engrossada_peca", 1, C, L, e, p.cor, "LAM 2C 2L", "frente"); R.pc("engrosso_frente", a > 0 ? 1 : 0, C, a, e, p.cor, "LAM 1C", "frente"); R.pc("engrosso_tras", b > 0 ? 1 : 0, C, b, e, p.cor, "LAM 1C", "frente");
        R.pc("engrosso_esquerdo", es > 0 ? 1 : 0, m, es, e, p.cor, "LAM 1C", "frente"); R.pc("engrosso_direito", di > 0 ? 1 : 0, m, di, e, p.cor, "LAM 1C", "frente");
        function q(c0, c1, t0, t1, d0, d1) { if (pe) R.cx(t0, t1, c0, c1, d0, d1, p.cor); else R.cx(c0, c1, t0, t1, d0, d1, p.cor); }
        q(0, C, e, 2 * e, 0, L); if (a) q(0, C, 0, e, L - a, L); if (b) q(0, C, 0, e, 0, b); if (es) q(0, es, 0, e, b, L - a); if (di) q(C - di, C, 0, e, b, L - a);
        return R;
      }
    }
  };
  window.__comps = {
    T: TIPOS, v: v,
    porVao: porVao, calc: function (c, ctx) { return TIPOS[c.t].calc(c.p, ctx || {}); },
    marg: function (l) { var e = 0, d = 0; (l || []).forEach(function (c) { if (c.t === "tamp") { if (c.p.esq) e += v(c.p.esp, 18); if (c.p.dir) d += v(c.p.esp, 18); } else if (c.t === "fpar") { e += Math.max(0, v(c.p.le, 0)); d += Math.max(0, v(c.p.ld, 0)); } }); return { e: e, d: d }; }
  };
})();
