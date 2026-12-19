/* Motor de cálculo da planilha Cozinhas 2.7 (porte fiel do motor_planilha.py + cozinhas_calc.py do MAS Orçamentos). */
(function (root) {
  'use strict';
  function XLError(code) { this.code = code; }
  XLError.prototype.toString = function () { return this.code; };
  var VALUE = new XLError('#VALUE!'), NA = new XLError('#N/A'), DIV0 = new XLError('#DIV/0!'), REF = new XLError('#REF!');
  function isErr(v) { return v instanceof XLError; }
  function isNum(v) { return typeof v === 'number'; }
  function col2num(c) { var n = 0; for (var i = 0; i < c.length; i++) n = n * 26 + c.charCodeAt(i) - 64; return n; }
  function num2col(n) { var s = ''; while (n) { var r = (n - 1) % 26; n = (n - 1 - r) / 26; s = String.fromCharCode(65 + r) + s; } return s; }
  function splitCoord(c) { var m = /^([A-Z]+)(\d+)$/.exec(c); return [m[1], +m[2]]; }
  function Rng(sheet, c1, r1, c2, r2) { this.sheet = sheet; this.c1 = c1; this.r1 = r1; this.c2 = c2; this.r2 = r2; }
  function fmtNum(v) {
    if (typeof v === 'boolean') return v ? 'VERDADEIRO' : 'FALSO';
    if (Number.isInteger(v) && Math.abs(v) < 1e15) return String(v);
    var s = v.toPrecision(15);
    if (s.indexOf('e') >= 0) { var p = s.split('e'); var m = p[0].indexOf('.') >= 0 ? p[0].replace(/0+$/, '').replace(/\.$/, '') : p[0]; var ex = +p[1]; return m + 'E' + (ex < 0 ? '-' : '+') + (Math.abs(ex) < 10 ? '0' : '') + Math.abs(ex); }
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s;
  }
  function toNum(v) {
    if (isErr(v)) throw v;
    if (v == null) return 0;
    if (typeof v === 'boolean') return v ? 1 : 0;
    if (isNum(v)) return v;
    if (typeof v === 'string') {
      var t = v.trim(); if (t === '') throw VALUE;
      t = t.replace(',', '.');
      if (/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t)) return parseFloat(t);
      throw VALUE;
    }
    throw VALUE;
  }
  function toStr(v) {
    if (isErr(v)) throw v;
    if (v == null) return '';
    if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
    if (isNum(v)) return fmtNum(v);
    return String(v);
  }
  function toBool(v) {
    if (isErr(v)) throw v;
    if (v == null) return false;
    if (typeof v === 'boolean') return v;
    if (isNum(v)) return v !== 0;
    if (typeof v === 'string') { var u = v.toUpperCase(); if (u === 'TRUE' || u === 'VERDADEIRO') return true; if (u === 'FALSE' || u === 'FALSO') return false; }
    throw VALUE;
  }
  function rank(v) { return typeof v === 'boolean' ? 2 : typeof v === 'string' ? 1 : 0; }
  function compare(a, b, op) {
    if (isErr(a)) throw a; if (isErr(b)) throw b;
    if (a == null) a = typeof b === 'string' ? '' : typeof b === 'boolean' ? false : 0;
    if (b == null) b = typeof a === 'string' ? '' : typeof a === 'boolean' ? false : 0;
    var ra = rank(a), rb = rank(b), x, y;
    if (ra !== rb) { x = ra; y = rb; } else if (ra === 1) { x = a.toLowerCase(); y = b.toLowerCase(); } else { x = a; y = b; }
    switch (op) { case '=': return x === y; case '<>': return x !== y; case '<': return x < y; case '>': return x > y; case '<=': return x <= y; case '>=': return x >= y; }
    throw VALUE;
  }
  var TOK = /(\s+)|("(?:[^"]|"")*")|(#REF!|#N\/A|#VALUE!|#DIV\/0!|#NAME\?|#NUM!)|((?:(?:'(?:[^']|'')+'|[A-Za-z_][\w.]*)!)?\$?[A-Z]{1,3}\$?\d+(?::\$?[A-Z]{1,3}\$?\d+)?)|(\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|([A-Z][A-Z0-9.]*(?=\())|(TRUE|FALSE)|(<>|<=|>=|[-+*/^&=<>%])|(\()|(\))|([,;])/y;
  var KINDS = [null, 'ws', 'str', 'err', 'ref', 'num', 'func', 'bool', 'op', 'lp', 'rp', 'sep'];
  function tokenize(s) {
    var pos = 0, out = [];
    while (pos < s.length) {
      TOK.lastIndex = pos; var m = TOK.exec(s);
      if (!m) throw new SyntaxError('não entendi a fórmula perto de: ' + s.slice(pos, pos + 20));
      pos = TOK.lastIndex;
      for (var k = 1; k < KINDS.length; k++) if (m[k] !== undefined) { if (k !== 1) out.push([KINDS[k], m[k]]); break; }
    }
    out.push(['end', null]); return out;
  }
  function div(a, b) { if (b === 0) throw DIV0; return a / b; }
  function scalar(v, c) {
    if (v instanceof Rng) {
      var e = c[0], sc = splitCoord(c[2]), cn = col2num(sc[0]), row = sc[1];
      if (v.r1 === v.r2 && v.c1 <= cn && cn <= v.c2) return e.value(v.sheet, sc[0] + v.r1);
      if (v.c1 === v.c2 && v.r1 <= row && row <= v.r2) return e.value(v.sheet, num2col(v.c1) + row);
      if (v.r1 === v.r2 && v.c1 === v.c2) return e.value(v.sheet, num2col(v.c1) + v.r1);
      throw VALUE;
    }
    return v;
  }
  function r9(x) { return Math.round(x * 1e9) / 1e9; }
  function Parser(engine, sheet, text) { this.e = engine; this.sheet = sheet; this.t = tokenize(text); this.i = 0; }
  Parser.prototype = {
    peek: function () { return this.t[this.i]; },
    take: function () { return this.t[this.i++]; },
    expect: function (k) { var t = this.take(); if (t[0] !== k) throw new SyntaxError('esperava ' + k); return t; },
    parse: function () { var n = this.comparison(); if (this.peek()[0] !== 'end') throw new SyntaxError('sobrou'); return n; },
    comparison: function () {
      var left = this.concat(), self = this;
      while (true) { var p = this.peek(); if (!(p[0] === 'op' && ['=', '<>', '<', '>', '<=', '>='].indexOf(p[1]) >= 0)) break;
        var op = this.take()[1], right = this.concat();
        left = (function (l, r, op) { return function (c) { return compare(scalar(l(c), c), scalar(r(c), c), op); }; })(left, right, op); }
      return left;
    },
    concat: function () {
      var left = this.additive();
      while (this.peek()[0] === 'op' && this.peek()[1] === '&') { this.take(); var right = this.additive();
        left = (function (l, r) { return function (c) { return toStr(scalar(l(c), c)) + toStr(scalar(r(c), c)); }; })(left, right); }
      return left;
    },
    additive: function () {
      var left = this.mult();
      while (this.peek()[0] === 'op' && (this.peek()[1] === '+' || this.peek()[1] === '-')) { var op = this.take()[1], right = this.mult();
        left = op === '+' ? (function (l, r) { return function (c) { return toNum(scalar(l(c), c)) + toNum(scalar(r(c), c)); }; })(left, right)
          : (function (l, r) { return function (c) { return toNum(scalar(l(c), c)) - toNum(scalar(r(c), c)); }; })(left, right); }
      return left;
    },
    mult: function () {
      var left = this.power();
      while (this.peek()[0] === 'op' && (this.peek()[1] === '*' || this.peek()[1] === '/')) { var op = this.take()[1], right = this.power();
        left = op === '*' ? (function (l, r) { return function (c) { return toNum(scalar(l(c), c)) * toNum(scalar(r(c), c)); }; })(left, right)
          : (function (l, r) { return function (c) { return div(toNum(scalar(l(c), c)), toNum(scalar(r(c), c))); }; })(left, right); }
      return left;
    },
    power: function () {
      var left = this.unary();
      while (this.peek()[0] === 'op' && this.peek()[1] === '^') { this.take(); var right = this.unary();
        left = (function (l, r) { return function (c) { return Math.pow(toNum(scalar(l(c), c)), toNum(scalar(r(c), c))); }; })(left, right); }
      return left;
    },
    unary: function () {
      var p = this.peek();
      if (p[0] === 'op' && (p[1] === '+' || p[1] === '-')) { var op = this.take()[1], inner = this.unary(); if (op === '-') return function (c) { return -toNum(scalar(inner(c), c)); }; return inner; }
      return this.postfix();
    },
    postfix: function () {
      var n = this.primary();
      while (this.peek()[0] === 'op' && this.peek()[1] === '%') { this.take(); n = (function (x) { return function (c) { return toNum(scalar(x(c), c)) / 100; }; })(n); }
      return n;
    },
    primary: function () {
      var t = this.take(), k = t[0], v = t[1];
      if (k === 'num') { var val = parseFloat(v); return function () { return val; }; }
      if (k === 'str') { var sv = v.slice(1, -1).replace(/""/g, '"'); return function () { return sv; }; }
      if (k === 'err') { var er = new XLError(v); return function () { throw er; }; }
      if (k === 'bool') { var bv = v === 'TRUE'; return function () { return bv; }; }
      if (k === 'lp') { var n = this.comparison(); this.expect('rp'); return n; }
      if (k === 'ref') return this.makeRef(v);
      if (k === 'func') {
        this.expect('lp'); var args = [];
        if (this.peek()[0] !== 'rp') {
          while (true) {
            if (this.peek()[0] === 'sep' || this.peek()[0] === 'rp') args.push(null); else args.push(this.comparison());
            if (this.peek()[0] === 'sep') { this.take(); continue; }
            break;
          }
        }
        this.expect('rp'); return this.makeFunc(v, args);
      }
      throw new SyntaxError('token inesperado ' + k + ' ' + v);
    },
    makeRef: function (text) {
      var sh, ref, i = text.lastIndexOf('!');
      if (i >= 0) { sh = text.slice(0, i); ref = text.slice(i + 1); if (sh[0] === "'") sh = sh.slice(1, -1).replace(/''/g, "'"); }
      else { sh = this.sheet; ref = text; }
      ref = ref.replace(/\$/g, ''); var e = this.e;
      if (ref.indexOf(':') >= 0) {
        var ab = ref.split(':'), a = splitCoord(ab[0]), b = splitCoord(ab[1]);
        var rg = new Rng(sh, Math.min(col2num(a[0]), col2num(b[0])), Math.min(a[1], b[1]), Math.max(col2num(a[0]), col2num(b[0])), Math.max(a[1], b[1]));
        return function () { return rg; };
      }
      return function () { return e.value(sh, ref); };
    },
    makeFunc: function (name, args) {
      name = name.toUpperCase(); var e = this.e;
      if (name === 'IF') {
        var cond = args[0], a = args.length > 1 && args[1] != null ? args[1] : (args.length > 1 ? function () { return 0; } : function () { return false; }), b = args.length > 2 ? args[2] : null;
        return function (c) { if (toBool(scalar(cond(c), c))) return a(c); if (b == null) return false; return b(c); };
      }
      if (name === 'IFERROR') {
        var x = args[0], y = args[1];
        return function (c) { try { var v = scalar(x(c), c); if (isErr(v)) return y(c); return v; } catch (er) { if (isErr(er)) return y(c); throw er; } };
      }
      if (name === 'SUM') return function (c) {
        var t = 0; args.forEach(function (a) { var v = a(c);
          if (v instanceof Rng) e.rangeValues(v).forEach(function (q) { if (isErr(q)) throw q; if (isNum(q)) t += q; });
          else t += toNum(v); });
        return t;
      };
      if (name === 'VLOOKUP') return function (c) {
        var look = scalar(args[0](c), c); if (isErr(look)) throw look;
        var rg = args[1](c); if (!(rg instanceof Rng)) throw NA;
        var col = Math.trunc(toNum(scalar(args[2](c), c))), approx = true;
        if (args.length > 3 && args[3] != null) approx = toBool(scalar(args[3](c), c));
        if (col < 1 || col > rg.c2 - rg.c1 + 1) throw REF;
        var fc = num2col(rg.c1), r, k;
        if (!approx) {
          for (r = rg.r1; r <= rg.r2; r++) { k = e.value(rg.sheet, fc + r); if (k == null) continue;
            try { if (compare(look, k, '=')) return e.value(rg.sheet, num2col(rg.c1 + col - 1) + r); } catch (er) { if (!isErr(er)) throw er; } }
          throw NA;
        }
        var found = null;
        for (r = rg.r1; r <= rg.r2; r++) { k = e.value(rg.sheet, fc + r); if (k == null || rank(k) !== rank(look)) continue;
          if (compare(k, look, '<=')) found = r; else break; }
        if (found == null) throw NA;
        return e.value(rg.sheet, num2col(rg.c1 + col - 1) + found);
      };
      if (name === 'ROUNDDOWN' || name === 'ROUNDUP' || name === 'ROUND') return function (c) {
        var x = toNum(scalar(args[0](c), c)), n = args.length > 1 ? Math.trunc(toNum(scalar(args[1](c), c))) : 0, m = Math.pow(10, n), y;
        if (name === 'ROUNDDOWN') return n ? Math.trunc(r9(x * m)) / m : Math.trunc(r9(x));
        if (name === 'ROUNDUP') { y = Math.ceil(r9(Math.abs(x) * m)); return x < 0 ? -(y / m) : y / m; }
        y = Math.floor(Math.abs(x) * m + 0.5 + 1e-9); return x < 0 ? -(y / m) : y / m;
      };
      if (name === 'MAX' || name === 'MIN') return function (c) {
        var vals = []; args.forEach(function (a) { var v = a(c); if (v instanceof Rng) e.rangeValues(v).forEach(function (q) { if (isNum(q)) vals.push(q); }); else vals.push(toNum(v)); });
        if (!vals.length) return 0; return name === 'MAX' ? Math.max.apply(null, vals) : Math.min.apply(null, vals);
      };
      if (name === 'AND' || name === 'OR') return function (c) {
        var vals = args.map(function (a) { return toBool(scalar(a(c), c)); });
        return name === 'AND' ? vals.every(Boolean) : vals.some(Boolean);
      };
      throw new SyntaxError('função não suportada: ' + name);
    }
  };
  function Motor(cells) { this.cells = cells; this.over = {}; this.cache = {}; this.compiled = {}; this.stack = {}; }
  Motor.prototype = {
    set: function (sh, c, v) { this.over[sh + '!' + c] = v; this.cache = {}; },
    reset: function (sh, c) { delete this.over[sh + '!' + c]; this.cache = {}; },
    clearInputs: function () { this.over = {}; this.cache = {}; },
    raw: function (sh, c) { var k = sh + '!' + c; if (k in this.over) return this.over[k]; var s = this.cells[sh]; return s ? s[c] : undefined; },
    value: function (sh, c) {
      var key = sh + '!' + c;
      if (key in this.cache) return this.cache[key];
      var raw = this.raw(sh, c), v;
      if (typeof raw === 'string' && raw[0] === '=') {
        if (this.stack[key]) throw new XLError('#CIRC!');
        this.stack[key] = 1;
        try {
          var ck = sh + '\u0001' + raw, fn = this.compiled[ck];
          if (!fn) { fn = new Parser(this, sh, raw.slice(1)).parse(); this.compiled[ck] = fn; }
          var ctx = [this, sh, c];
          try { v = scalar(fn(ctx), ctx); if (v == null) v = 0; } catch (er) { if (isErr(er)) v = er; else throw er; }
        } finally { delete this.stack[key]; }
      } else v = raw === undefined ? null : raw;
      this.cache[key] = v; return v;
    },
    rangeValues: function (rg) { var out = []; for (var r = rg.r1; r <= rg.r2; r++) for (var c = rg.c1; c <= rg.c2; c++) out.push(this.value(rg.sheet, num2col(c) + r)); return out; },
    get: function (sh, c) { var v = this.value(sh, c); return isErr(v) ? v.code : v; }
  };

  /* ------------------------------------------------------------------ cálculo dos móveis */
  var LADOS = { 'LAM 1C': [1, 0, 0, 0], 'LAM 2C': [1, 1, 0, 0], 'LAM 1C 1L': [1, 0, 1, 0], 'LAM 2C 1L': [1, 1, 1, 0], 'LAM 1C 2L': [1, 0, 1, 1], 'LAM 2C 2L': [1, 1, 1, 1], 'LAM 1L': [0, 0, 1, 0], 'LAM 2L': [0, 0, 1, 1], 'NÃO LAMINAR': [0, 0, 0, 0] };
  var VARS = { EC: 'C3', EF: 'C4', EFR: 'C5', ET: 'C6', SOBRA: 'C12', AVANCO: 'C13', FOLGA: 'C14', HPUX: 'C16' };
  function fmt(v, dec) {
    if (v == null) return ''; if (typeof v === 'boolean') return v ? 'Sim' : 'Não';
    if (isNum(v)) { if (Number.isInteger(v)) return String(v); return v.toFixed(dec == null ? 2 : dec).replace(/0+$/, '').replace(/\.$/, '').replace('.', ','); }
    return String(v);
  }
  function lam(l) { var s = String(l).trim().toLowerCase(); for (var k in LADOS) if (k.toLowerCase() === s) return k; return l; }
  function fitaMM(l, comp, larg) { var x = LADOS[l] || [0, 0, 0, 0]; return (x[0] + x[1]) * comp + (x[2] + x[3]) * larg; }
  function separar(mat) { var m = /^(.*?)\s*(\d+(?:[.,]\d+)?)\s*mm\s*$/.exec(String(mat || '')); if (!m) return [String(mat || ''), '']; var e = parseFloat(m[2].replace(',', '.')); return [m[1].trim(), e]; }
  function nomeMaterial(nome, mats) {
    var n = nome.trim(); if (n.toLowerCase() === 'puxador convencional') return 'Puxador';
    var pres = ['Chapa ', 'M. fita '];
    for (var i = 0; i < pres.length; i++) { var pre = pres[i];
      if (n.indexOf(pre.trim()) === 0) { var resto = nome.slice(pre.length).trim();
        if (resto && !/mm$/.test(resto)) { if (/\d$/.test(resto)) return pre + resto + 'mm'; return pre + (mats.Fundo || resto); }
        return pre + resto; } }
    return n;
  }
  var COORD = /^[A-Z]{1,3}\d+$/;
  function Calc(modelo) { this.m = modelo; this.e = new Motor(modelo.cells); this.papeis = {}; this.cacheItens = {}; }
  Calc.prototype = {
    mod: function (sheet) { for (var i = 0; i < this.m.modulos.length; i++) if (this.m.modulos[i].sheet === sheet) return this.m.modulos[i]; return null; },
    qtdOk: function (b) { try { return compare(b, 0, '>'); } catch (er) { if (isErr(er)) return false; throw er; } },
    preparar: function (padroes, sheet, entradas) {
      var e = this.e; e.clearInputs();
      for (var c in (padroes || {})) if (COORD.test(c)) e.set('Padroes', c, padroes[c]);
      if (sheet) for (var c2 in (entradas || {})) e.set(sheet, c2, entradas[c2]);
    },
    valoresPadroes: function (padroes) {
      this.preparar(padroes); var e = this.e, v = {};
      for (var k in VARS) { var x = e.get('Padroes', VARS[k]); v[k] = isNum(x) ? x : 0; }
      v.cor_caixa = e.get('Padroes', 'C7'); v.cor_fundo = e.get('Padroes', 'C8'); v.cor_frente = e.get('Padroes', 'C9'); v.cor_tampon = e.get('Padroes', 'C10');
      return v;
    },
    papelPeca: function (sh, r) {
      var key = sh + '|' + r; if (key in this.papeis) return this.papeis[key];
      var cells = this.m.cells[sh], inp = this.mod(sh).blocos[0].head + 1;
      var seg = function (cell, prof) {
        var raw = cells[cell]; if (typeof raw !== 'string' || raw[0] !== '=' || prof > 6) return 'caixa';
        if (/Padroes!\$?C\$?10/.test(raw)) return 'tampon';
        var mm = /^=\$?([A-Z]+)\$?(\d+)\s*(&|$)/.exec(raw);
        if (mm) { var col = mm[1], row = +mm[2]; if (row === inp && 'FGH'.indexOf(col) >= 0 && col.length === 1) return { F: 'caixa', G: 'frente', H: 'fundo' }[col]; return seg(col + row, prof + 1); }
        return 'caixa';
      };
      return (this.papeis[key] = seg('F' + r, 0));
    },
    qtdCell: function (sheet) { return this.mod(sheet).blocos[0].inputs[0].cell; },
    letraItem: function (item) { var b = this.mod(item.sheet).blocos[0]; for (var i = 0; i < b.inputs.length; i++) if (b.inputs[i].label === 'Identificação (letra)') return item.entradas[b.inputs[i].cell] || ''; return ''; },
    pecasBase: function (padroes, item) {
      var sh = item.sheet, pv = this.valoresPadroes(padroes), tampon = pv.cor_tampon + fmt(pv.ET) + 'mm';
      this.preparar(padroes, sh, item.entradas);
      var e = this.e, pecas = [], mod = this.mod(sh), b = mod.blocos[0], self = this;
      b.pieces.forEach(function (r) {
        var vals = 'ABCDEF'.split('').map(function (c) { return e.value(sh, c + r); });
        if (self.qtdOk(vals[1])) pecas.push({ id: 'r' + r, nome: vals[0], qtd: vals[1], comp: vals[2], larg: vals[3], lam: vals[4], mat: vals[5], papel: self.papelPeca(sh, r) });
      });
      var cor = {}; b.inputs.forEach(function (i) { if (i.label.indexOf('Cor ') === 0) cor[i.label] = e.get(sh, i.cell); });
      var mats = { Caixa: cor['Cor da Caixa'] + fmt(pv.EC) + 'mm', Frente: cor['Cor das Frentes'] + fmt(pv.EFR) + 'mm', Fundo: cor['Cor dos Fundos'] + fmt(pv.EF) + 'mm', Tamponamento: tampon };
      pecas.forEach(function (p) { ['nome', 'qtd', 'comp', 'larg', 'lam', 'mat'].forEach(function (k) { if (isErr(p[k])) p[k] = p[k].code; }); });
      var material = [], idx = {};
      pecas.forEach(function (p) {
        if (isNum(p.qtd) && isNum(p.comp) && isNum(p.larg)) { var k = 'Chapa ' + p.mat, a = p.qtd * p.comp * p.larg / 1e6;
          if (k in idx) material[idx[k]][1] += a; else { idx[k] = material.length; material.push([k, a]); } }
      });
      b.resumo.forEach(function (par) {
        var nome = e.get(sh, par.label), q = e.get(sh, par.value);
        if (!isNum(q)) { if (typeof q === 'string' && q[0] === '#') material.push([String(nome), q]); return; }
        if (!q) return;
        nome = nomeMaterial(String(nome), mats);
        if (nome.indexOf('Chapa') === 0) return;
        if (nome in idx) material[idx[nome]][1] += q; else { idx[nome] = material.length; material.push([nome, q]); }
      });
      return { pecas: pecas, material: material, mats: mats };
    },
    /* item = {sheet, modelo, entradas, ajustes:{id:{comp,larg,qtd}}} */
    pecasItem: function (padroes, item) {
      var chave = JSON.stringify([padroes, item]);
      if (this.cacheItens[chave]) return JSON.parse(this.cacheItens[chave]);
      var pux = String(padroes.C15 || ''), cava = pux.toLowerCase().indexOf('cava') === 0, pad = Object.assign({}, padroes);
      if (cava) { pad.C15 = 'Convencional'; pad.C16 = 0; }
      var base = this.pecasBase(pad, item), pecas = base.pecas, material = base.material.filter(function (m) { return String(m[0]).indexOf('M. fita') !== 0; });
      if (cava) {
        var perf = this.pecasBase(Object.assign({}, padroes, { C15: 'Perfil Linear' }), item), metros = 0;
        perf.material.forEach(function (m) { if (m[0] === 'Puxador Perfil Linear' && isNum(m[1])) metros += m[1]; });
        material = material.filter(function (m) { return m[0] !== 'Puxador' && m[0] !== 'Puxador Perfil Linear'; });
        if (metros) material.push(['Puxador ' + pux.toLowerCase(), metros]);
      }
      var quatro = String(padroes.LAM_CAIXA || '').toLowerCase().indexOf('4') === 0, espF = padroes.FITA_ESP != null ? padroes.FITA_ESP : 1, espC = padroes.FITA_ESP_CAIXA != null ? padroes.FITA_ESP_CAIXA : espF;
      var aj = item.ajustes || {}, midx = {};
      material.forEach(function (m, i) { midx[m[0]] = i; });
      var soma = function (nome, q) { if (nome in midx) { var v = material[midx[nome]][1]; if (isNum(v)) material[midx[nome]][1] = v + q; } else { midx[nome] = material.length; material.push([nome, q]); } };
      var rules = padroes.LAM_RULES || {}, letraI = this.letraItem(item);
      pecas.forEach(function (p) {
        p.ajustado = false;
        if (quatro && p.papel === 'caixa') p.lam = 'LAM 2C 2L';
        var rn = rules[nomePeca(p.nome, letraI)]; if (rn) { p.lamPadrao = p.lam; p.lam = rn; p.regra = true; }
        var a = aj[p.id]; if (!a) return;
        if (a.lam && a.lam !== p.lam) { p.lamOrig = p.lam; p.lam = a.lam; p.ajustado = true; p.orig = { qtd: p.qtd, comp: p.comp, larg: p.larg }; }
        var q0 = p.qtd, c0 = p.comp, l0 = p.larg; if (!isNum(q0) || !isNum(c0) || !isNum(l0)) return;
        var q1 = a.qtd != null ? a.qtd : q0, c1 = a.comp != null ? a.comp : c0, l1 = a.larg != null ? a.larg : l0;
        if (q1 === q0 && c1 === c0 && l1 === l0) return;
        p.orig = { qtd: q0, comp: c0, larg: l0 }; p.qtd = q1; p.comp = c1; p.larg = l1; p.ajustado = true;
        soma('Chapa ' + p.mat, (q1 * c1 * l1 - q0 * c0 * l0) / 1e6);
      });
      pecas = pecas.filter(function (p) { return !(isNum(p.qtd) && p.qtd <= 0); });
      pecas.forEach(function (p) {
        if (!isNum(p.qtd) || !isNum(p.comp) || !isNum(p.larg)) return;
        var f = fitaMM(lam(p.lam), p.comp, p.larg);
        if (f) soma('M. fita ' + p.mat + ' — fita ' + fmt(p.papel === 'caixa' ? espC : espF) + 'mm', p.qtd * f / 1000);
      });
      this.cacheItens[chave] = JSON.stringify({ pecas: pecas, material: material, mats: base.mats });
      return { pecas: pecas, material: material, mats: base.mats };
    },
    lamFlags: function () {
      this.preparar({}); var e = this.e, lamc = {}, cl = this.m.corte_cloud_lam;
      for (var k in cl) lamc[k] = cl[k].map(function (c) { return e.value('Lista funcional', c); });
      return function (l) { return 'KLMN'.split('').map(function (k) { return lamc[k].some(function (ref) { try { return compare(l, ref, '='); } catch (er) { return false; } }); }); };
    }
  };
  function nomePeca(nome, letra) { var n = String(nome || ''); if (letra && n.slice(-(letra.length + 1)) === '_' + letra) n = n.slice(0, -(letra.length + 1)); return n.replace(/_+$/, '').replace(/_/g, ' ').toUpperCase().trim(); }
  function numTxt(v) { if (isNum(v)) { if (Number.isInteger(v)) return String(v); return v.toFixed(1).replace(/0+$/, '').replace(/\.$/, ''); } return String(v); }
  var CAB = ['Numero Projeto', 'Nome Cliente', 'Quantidade', 'Comprimento', 'Largura', 'Espessura', 'Veio', 'Material', 'Nome peca', 'ID de Montagem', 'Nome Projeto', 'Codigo Peca', 'Borda Esquerda', 'Borda Direita', 'Borda Frontal', 'Borda Traseira', 'Codigo Peca 2', 'Observacao'];
  /* unidades: [{orcamento, descricao, letra, pecas:[[nome,qtd,comp,larg,lam,mat]]}] -> texto CSV de corte */
  function csvCorte(unidades, numProj, cliente, flags, veio) {
    var out = [CAB.join(',')], cod = 0, idm = 0, vset = (veio || []).map(function (c) { return String(c).toLowerCase(); });
    var limpo = function (t) { return String(t).replace(/,/g, ' ').replace(/[\r\n]/g, ' ').replace(/"/g, ''); };
    unidades.forEach(function (u) {
      idm++;
      u.pecas.forEach(function (pc) {
        var n = Math.round(parseFloat(pc[1])) || 0, sp = separar(pc[5]), cor = sp[0], esp = sp[1], material = (cor.toUpperCase() + ' ' + esp).trim();
        var f = flags(pc[4]), lados = f.filter(Boolean).length, obs = lados ? lados + ' LADO' + (lados > 1 ? 'S' : '') + ' ' + cor.toUpperCase() : 'SEM FITA';
        if (u.descricao) obs += ' - ' + u.descricao.toUpperCase();
        for (var k = 0; k < n; k++) {
          cod++; var c = ('0000000' + cod).slice(-7);
          var row = [numProj, cliente, 1, numTxt(pc[2]), numTxt(pc[3]), numTxt(esp), vset.indexOf(cor.toLowerCase()) >= 0 ? 1 : 0, material, nomePeca(pc[0], u.letra), idm, u.orcamento, c,
            f[2] ? cor : '', f[3] ? cor : '', f[0] ? cor : '', f[1] ? cor : '', c, obs];
          out.push(row.map(limpo).join(','));
        }
      });
    });
    return { csv: out.join('\r\n') + '\r\n', pecas: cod };
  }
  var api = { XLError: XLError, Motor: Motor, Calc: Calc, compare: compare, fmt: fmt, fitaMM: fitaMM, lam: lam, separar: separar, LADOS: LADOS, csvCorte: csvCorte, nomePeca: nomePeca };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MASCalc = api;
})(this);

