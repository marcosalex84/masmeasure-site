/* MASMeasure - preços médios de mercado, usados quando a pessoa ainda não cadastrou o preço dela.
   Pesquisa em lojas brasileiras na internet, dezembro de 2026. Chapa inteira de 2,75 x 1,83 m, em R$/m².
   Só materiais: mão de obra, corte e instalação saem da margem. Para atualizar, basta mudar os números aqui. */
(function () {
  "use strict";
  var CH = { // R$/m² por espessura (mm)
    branco: [[6, 45], [15, 56], [18, 69], [25, 96]],
    cor: [[6, 58], [15, 86], [18, 103], [25, 143]],
    madeira: [[6, 70], [15, 86], [18, 125], [25, 182]]
  };
  var FITA = { branco: [[0.45, 0.65], [1, 3.05]], cor: [[0.45, 2.45], [1, 4.9]], madeira: [[0.45, 2.45], [1, 4.9]] };
  function entre(t, e) {
    if (e <= t[0][0]) return t[0][1];
    for (var i = 1; i < t.length; i++) if (e <= t[i][0]) { var a = t[i - 1], b = t[i]; return a[1] + (b[1] - a[1]) * (e - a[0]) / (b[0] - a[0]); }
    var u = t[t.length - 1]; return u[1] * e / u[0];
  }
  function n(x) { return parseFloat(String(x).replace(",", ".")); }
  window.__precosMedios = {
    data: "dez/2026",
    margem: 150,
    lista: { margem: 150, margemPedra: 50, margemVidro: 100, m3Branco: 1250, m3Misto: 1600, m3Cor: 2000, tampoML: 375, cuba: 670, ripBranco: 110, ripCor: 200, painelM2: 125, corrTele: 37, corrInvis: 73 },
    /* vidros (dez/2026). Espelho prata 190/m², vidro 6 mm 55/m², 8 mm 65/m² e lapidação 20 por metro: custos passados pelo Marcos.
       Porta com perfil: 80 por metro de contorno + o vidro montado por m², acertado com anúncios de portas sob medida (uns R$ 840 a R$ 1.000 por m² em portas médias).
       As outras cores e espessuras, o bisotê e o temperado são estimativa. */
    vidro: function (s) {
      var m, C = { incolor: 1, "fumê": 1.4, bronze: 1.4, reflecta: 1.8, jateado: 1.5 };
      if (/^Lapidação: /.test(s)) return /bisotado/.test(s) ? 35 : 20; if (/^Perfil e montagem: /.test(s)) return 80;
      if ((m = /^Porta de vidro ([^ ,]+)/.exec(s))) return { incolor: 300, "fumê": 350, bronze: 350, reflecta: 400, jateado: 350 }[m[1]] || 350;
      if (/^Porta de espelho/.test(s)) return /prata/.test(s) ? 400 : 450; if (/^Espelho (colado|prata)/.test(s)) return 190; if (/^Espelho/.test(s)) return 240;
      if ((m = /^Vidro ([^ ]+) (\d+) mm( temperado)?/.exec(s))) return Math.round((({ 3: 40, 4: 45, 5: 50, 6: 55, 8: 65, 10: 80 })[m[2]] || 65) * (C[m[1]] || 1) * (m[3] ? 1.8 : 1)); return null;
    },
    material: function (nome, tipo) { // tipo(cor) devolve "branco", "cor" ou "madeira"
      var s = String(nome), m; if (/\((m²|m|un)\)$/.test(s) && /^(Porta de |Vidro |Espelho |Lapidação: |Perfil e montagem: )/.test(s)) return /\(un\)$/.test(s) ? null : this.vidro(s);
      if ((m = /^Chapa (.+?)(\d+(?:[.,]\d+)?)mm$/.exec(s))) return Math.round(entre(CH[tipo(m[1])], n(m[2])));
      if ((m = /^M\. fita (.+?)(\d+(?:[.,]\d+)?)mm .* (\d+(?:[.,]\d+)?)mm$/.exec(s))) return Math.round(entre(FITA[tipo(m[1])], n(m[3])) * 100) / 100;
      if (/^trilho invis/i.test(s)) return 73;
      if (/^trilho teles/i.test(s)) return 37;
      if (/^Dobradi.*especiais/i.test(s)) return 22; // perfil de cristaleira 25 x 20: custo passado pelo Marcos
    if (/^Dobradi.*(17\d|16\d)/i.test(s)) return 19;
      if (/^Dobradi.*canto/i.test(s)) return 12;
      if (/^Dobradi/i.test(s)) return 4.5;
      if (/^Pist/i.test(s)) return 14;
      if (/^Puxador(es)?$/i.test(s)) return 12;
      // dormitório e LED (dez/2026)
      if ((m = window.__pux && window.__pux.M.filter(function (q) { return s.toLowerCase() === "puxador " + q[1].toLowerCase(); })[0])) return m[2];
      if (/^Tubo cabideiro/i.test(s)) return 20; // estimativa
      if (/^Suporte de cabideiro/i.test(s)) return 3; // estimativa
      if (/^Suporte para m.vel suspenso/i.test(s)) return 8; // estimativa
      if (/^P. para m.vel/i.test(s)) return 6; // estimativa
      if (/^Fixa..o de painel/i.test(s)) return 2; // estimativa
      if (/^Sapata/i.test(s)) return 2.25; // custo passado pelo Marcos
      if (/^Fecho-toque/i.test(s)) return 10;
      if (/^Perfil trilho porta de correr/i.test(s)) return 35;
      if (/^Kit roldanas/i.test(s)) return 20;
      if (/^Perfil puxador/i.test(s)) { // por metro: R$ 30 o de 35 mm (Marcos); Facetato e Arezzo no mesmo custo, média das lojas. Quem mudou o preço de um jeito (metro, barra de 3 ou de 6) leva o mesmo valor para os outros
        var bs = s.replace(/ \(m\)$|, barra de \d m.*$/, ""), tm = /, barra de (\d) m/.exec(s), tl = tm ? +tm[1] : 1, bm = /Facetato|Arezzo/i.test(s) ? 25 : 30;
        [[" (m)", 1], [", barra de 6 m (un)", 6], [", barra de 3 m (un)", 3]].some(function (q) { if (bs + q[0] === s) return false; var y = window.__deskApi && window.__deskApi.precoDe ? parseFloat(String(window.__deskApi.precoDe(bs + q[0]) || "").replace(",", ".")) : NaN; if (y > 0) { bm = y / q[1]; return true; } return false; });
        return Math.round(bm * tl * 100) / 100;
      }
      if (/^Ponteiras do perfil/i.test(s)) return /Facetato|Arezzo/i.test(s) ? 12 : 4; // o par, passado pelo Marcos
      if (/^Perfil LED/i.test(s)) return 80; // barra de 3 m; os três custos passados pelo Marcos
      if (/^Fita LED/i.test(s)) return 50;
      if (/^Fonte LED/i.test(s)) return 40;
      if (/^Puxador cava/i.test(s)) return 0; // é usinagem: sai da margem
      return null;
    }
  };
})();
