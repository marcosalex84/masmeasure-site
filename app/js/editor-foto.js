(function () {
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('cv'), ctx = cv.getContext('2d'), stage = $('stage');
  var COLORS = [
    { c: '#f5c518', t: '#1b1a10', n: 'Amarelo' },
    { c: '#e5383b', t: '#ffffff', n: 'Vermelho' },
    { c: '#1f6feb', t: '#ffffff', n: 'Azul' },
    { c: '#12875a', t: '#ffffff', n: 'Verde' },
    { c: '#ffffff', t: '#16191c', n: 'Branco' }
  ];
  function tone(hex) { for (var i = 0; i < COLORS.length; i++) if (COLORS[i].c === hex) return COLORS[i].t; return '#fff'; }

  var S = { img: null, W: 1, H: 1, items: [], isSample: true, sel: null, project: '', name: '', info: '', src: null, stamp: null, tool: 'move', unit: 'cm', color: COLORS[0].c, fid: null, pname: '', alt: null };
  var undo = [], view = { k: 1, x: 0, y: 0 }, drag = null, sheetCtx = null, nextId = 1, resultBlob = null, downloads = null;
  window.__masS = function () { return S; };
  window.__masBuildExport = function () { return buildExport(); };
  window.__masLoadPhoto = function (f, after) { loadFile(f, after); };
  window.__masRender = function () { render(); persist(); };

  function U() { return Math.max(S.W, S.H) / 600; }

  /* ---------- exemplo inicial ---------- */
  function sampleImage() {
    var c = document.createElement('canvas'); c.width = 1200; c.height = 1500;
    var g = c.getContext('2d');
    var wall = g.createLinearGradient(0, 0, 1200, 0); wall.addColorStop(0, '#cfd3cc'); wall.addColorStop(1, '#e3e4dd');
    g.fillStyle = wall; g.fillRect(0, 0, 1200, 1140);
    var floor = g.createLinearGradient(0, 1140, 0, 1500); floor.addColorStop(0, '#a98a68'); floor.addColorStop(1, '#7f6348');
    g.fillStyle = floor; g.fillRect(0, 1140, 1200, 360);
    g.strokeStyle = 'rgba(60,40,20,.28)'; g.lineWidth = 3;
    for (var i = -6; i < 14; i++) { g.beginPath(); g.moveTo(600 + i * 60, 1140); g.lineTo(600 + i * 190, 1500); g.stroke(); }
    g.fillStyle = '#f4f4f0'; g.fillRect(0, 1104, 1200, 36);
    /* janela */
    g.fillStyle = '#f7f7f4'; g.fillRect(380, 150, 440, 400);
    var sky = g.createLinearGradient(0, 170, 0, 530); sky.addColorStop(0, '#a9d0ea'); sky.addColorStop(1, '#e2eff5');
    g.fillStyle = sky; g.fillRect(402, 172, 396, 356);
    g.fillStyle = '#f7f7f4'; g.fillRect(592, 172, 16, 356);
    /* bancada */
    g.fillStyle = '#6f4e37'; g.fillRect(150, 760, 900, 344);
    g.fillStyle = '#3f2c20'; g.fillRect(150, 722, 900, 38);
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 4;
    for (var x = 150; x <= 1050; x += 225) { g.beginPath(); g.moveTo(x, 760); g.lineTo(x, 1104); g.stroke(); }
    /* tomada */
    g.fillStyle = '#fafafa'; g.fillRect(1085, 640, 60, 86);
    g.strokeStyle = '#888'; g.lineWidth = 2; g.strokeRect(1085, 640, 60, 86);
    g.fillStyle = '#555'; g.beginPath(); g.arc(1115, 683, 12, 0, 7); g.fill();
    return c;
  }
  function loadSample() {
    S.img = sampleImage(); S.W = S.img.width; S.H = S.img.height; S.isSample = true;
    S.items = [
      { id: nextId++, type: 'arrow', x1: 150, y1: 1270, x2: 1050, y2: 1270, text: '240 cm', color: '#f5c518' },
      { id: nextId++, type: 'arrow', x1: 90, y1: 722, x2: 90, y2: 1140, text: '90 cm', color: '#f5c518' },
      { id: nextId++, type: 'box', x: 800, y: 590, text: 'Tomada 220 V', color: '#e5383b', s: 1 },
      { id: nextId++, type: 'point', x: 1115, y: 683, color: '#6fd3ff', name: 'Tomada', hRef: 'E', hSide: 'R', hVal: '450', vRef: 'E', vSide: 'B', vVal: '1100' },
      { id: nextId++, type: 'point', x: 270, y: 660, color: '#ff9d6f', name: 'Água', hRef: 'C', hSide: 'L', hVal: '900', vRef: 'C', vSide: 'B', vVal: '800' },
      { id: nextId++, type: 'box', x: 110, y: 90, text: 'Rever prumo\nda parede', color: '#1f6feb', s: 1 },
      { id: nextId++, type: 'draw', color: 'hsl(150, 88%, 68%)', hue: 150, text: 'Trocar a esquadria', pts: (function () {
        var a = []; for (var t = 0; t <= 64; t++) { var r = t / 64 * Math.PI * 2.1; a.push([600 + Math.cos(r) * 270, 350 + Math.sin(r) * 235]); } return a; })() }
    ];
    S.info = 'Exemplo: medidas conferidas com trena a laser.';
  }

  /* ---------- desenho ---------- */
  function drawArrow(g, it, u) {
    var dx = it.x2 - it.x1, dy = it.y2 - it.y1, L = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx);
    var head = 12 * u, w = 3 * u;
    function strokeLine(col, lw) { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(it.x1, it.y1); g.lineTo(it.x2, it.y2); g.stroke(); }
    function headAt(x, y, ang, col, grow) {
      g.fillStyle = col; g.beginPath();
      g.moveTo(x + Math.cos(ang) * grow, y + Math.sin(ang) * grow);
      g.lineTo(x - Math.cos(ang - .45) * (head + grow), y - Math.sin(ang - .45) * (head + grow));
      g.lineTo(x - Math.cos(ang + .45) * (head + grow), y - Math.sin(ang + .45) * (head + grow));
      g.closePath(); g.fill();
    }
    strokeLine('rgba(0,0,0,.55)', w + 2.4 * u);
    headAt(it.x2, it.y2, a, 'rgba(0,0,0,.55)', 1.5 * u); headAt(it.x1, it.y1, a + Math.PI, 'rgba(0,0,0,.55)', 1.5 * u);
    strokeLine(it.color, w);
    headAt(it.x2, it.y2, a, it.color, 0); headAt(it.x1, it.y1, a + Math.PI, it.color, 0);
    if (it.text) {
      var fs = 17 * u;
      g.save(); g.translate((it.x1 + it.x2) / 2, (it.y1 + it.y2) / 2);
      var r = a; if (r > Math.PI / 2) r -= Math.PI; if (r <= -Math.PI / 2) r += Math.PI;
      g.rotate(r);
      g.font = '700 ' + fs + 'px "Barlow Condensed","Arial Narrow",sans-serif';
      var lab = (it.tag ? it.tag + ' · ' : '') + it.text, tw = g.measureText(lab).width, pw = tw + 12 * u, ph = fs + 7 * u;
      g.fillStyle = 'rgba(0,0,0,.45)'; rr(g, -pw / 2 - u, -ph / 2 - u, pw + 2 * u, ph + 2 * u, 4 * u); g.fill();
      g.fillStyle = it.color; rr(g, -pw / 2, -ph / 2, pw, ph, 3.5 * u); g.fill();
      g.fillStyle = tone(it.color); g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(lab, 0, u * .6);
      g.restore();
    }
    void L;
  }
  function rr(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function boxLines(g, it, u) {
    var fs = 16 * u * it.s, maxW = 230 * u * it.s;
    g.font = '600 ' + fs + 'px "Barlow","Helvetica Neue",sans-serif';
    var out = [];
    String(it.text).split('\n').forEach(function (par) {
      var line = '';
      par.split(' ').forEach(function (w) {
        var t = line ? line + ' ' + w : w;
        if (g.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
      });
      out.push(line);
    });
    var tw = 0; out.forEach(function (l) { tw = Math.max(tw, g.measureText(l).width); });
    var pad = 9 * u * it.s, lh = fs * 1.22;
    return { lines: out, fs: fs, lh: lh, pad: pad, w: tw + pad * 2, h: lh * out.length + pad * 1.5 };
  }
  function drawBox(g, it, u) {
    var m = boxLines(g, it, u), r = 4 * u * it.s;
    var cx0 = it.x + m.w / 2, cy0 = it.y + m.h / 2;
    g.save(); g.translate(cx0, cy0); g.rotate(it.rot || 0); g.translate(-cx0, -cy0);
    g.fillStyle = 'rgba(0,0,0,.4)'; rr(g, it.x + u, it.y + 1.6 * u, m.w, m.h, r); g.fill();
    g.fillStyle = it.color; rr(g, it.x, it.y, m.w, m.h, r); g.fill();
    g.fillStyle = tone(it.color); g.textAlign = 'left'; g.textBaseline = 'middle';
    m.lines.forEach(function (l, i) { g.fillText(l, it.x + m.pad, it.y + m.pad * .75 + m.lh * (i + .5)); });
    g.restore();
  }
  function drawPoint(g, it, u) {
    g.beginPath(); g.arc(it.x, it.y, 6 * u, 0, 7); g.fillStyle = it.color; g.fill();
    g.lineWidth = 1.4 * u; g.strokeStyle = 'rgba(0,0,0,.7)'; g.stroke();
  }
  function drawFree(g, it, u) {
    var p = it.pts; if (!p || p.length < 2) return;
    g.lineCap = 'round'; g.lineJoin = 'round';
    [['rgba(0,0,0,.5)', 5.2 * u], [it.color, 2.8 * u]].forEach(function (o) {
      g.strokeStyle = o[0]; g.lineWidth = o[1]; g.beginPath(); g.moveTo(p[0][0], p[0][1]);
      for (var i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]);
      g.stroke();
    });
  }
  function bounds(it) {
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    it.pts.forEach(function (q) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); });
    return { x0: x0, y0: y0, x1: x1, y1: y1 };
  }
  function axisH(p) { return p.hRef && p.hSide && p.hVal ? (p.hRef === 'C' ? 'centro' : 'ext') + ' ' + (p.hSide === 'R' ? 'dir' : 'esq') + ' ' + p.hVal : ''; }
  function axisV(p) { return p.vRef && p.vSide && p.vVal ? (p.vRef === 'C' ? 'centro' : 'ext') + ' ' + (p.vSide === 'T' ? 'sup' : 'inf') + ' ' + p.vVal : ''; }
  function legendOf(p) { return [p.name || '…', axisH(p), axisV(p)].filter(Boolean).join(', '); }
  function drawPipe(g, it, u) {
    /* cano: 2x a espessura da seta de medida, com o nome escrito no meio, como a medida */
    var w = 6 * u;
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = w + 2.4 * u; g.beginPath(); g.moveTo(it.x1, it.y1); g.lineTo(it.x2, it.y2); g.stroke();
    g.strokeStyle = it.color; g.lineWidth = w; g.beginPath(); g.moveTo(it.x1, it.y1); g.lineTo(it.x2, it.y2); g.stroke();
    if (!it.name) return;
    var a = Math.atan2(it.y2 - it.y1, it.x2 - it.x1), fs = 15 * u;
    if (a > Math.PI / 2) a -= Math.PI; if (a <= -Math.PI / 2) a += Math.PI;
    g.save(); g.translate((it.x1 + it.x2) / 2, (it.y1 + it.y2) / 2); g.rotate(a);
    g.font = '700 ' + fs + 'px "Barlow Condensed","Arial Narrow",sans-serif';
    var pw = g.measureText(it.name).width + 12 * u, ph = fs + 6 * u;
    g.fillStyle = 'rgba(0,0,0,.45)'; rr(g, -pw / 2 - u, -ph / 2 - u, pw + 2 * u, ph + 2 * u, 4 * u); g.fill();
    g.fillStyle = it.color; rr(g, -pw / 2, -ph / 2, pw, ph, 3.5 * u); g.fill();
    g.fillStyle = '#14202e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(it.name, 0, u * .6);
    g.restore();
  }

  function drawItems(g) {
    var u = U();
    S.items.forEach(function (it) { if (it.type === 'arrow') drawArrow(g, it, u); else if (it.type === 'pipe') drawPipe(g, it, u); else if (it.type === 'point') drawPoint(g, it, u); else if (it.type === 'draw') drawFree(g, it, u); else drawBox(g, it, u); });
    if (window.__masFrameDraw) window.__masFrameDraw(g, u, S);
  }
  function fit() {
    var r = stage.getBoundingClientRect(), pad = 6;
    var k = Math.min((r.width - pad * 2) / S.W, (r.height - pad * 2) / S.H);
    view = { k: k, x: (r.width - S.W * k) / 2, y: (r.height - S.H * k) / 2, cw: r.width, ch: r.height, k0: k };
    var d = window.devicePixelRatio || 1;
    cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
    render();
  }
  function handles(it) {
    if (it.type === 'point' || it.type === 'draw') return [];
    if (it.type === 'arrow' || it.type === 'pipe') return [{ k: 'a', x: it.x1, y: it.y1 }, { k: 'b', x: it.x2, y: it.y2 }];
    var m = boxLines(ctx, it, U()), cx = it.x + m.w / 2, cy = it.y + m.h / 2, a = it.rot || 0;
    var w = function (lx, ly) { return { x: cx + lx * Math.cos(a) - ly * Math.sin(a), y: cy + lx * Math.sin(a) + ly * Math.cos(a) }; };
    var br = w(m.w / 2, m.h / 2), top = w(0, -m.h / 2 - 34 / view.k), edge = w(0, -m.h / 2);
    return [{ k: 'r', x: br.x, y: br.y }, { k: 'rot', x: top.x, y: top.y, ex: edge.x, ey: edge.y }];
  }
  function render() {
    var d = cv.width / view.cw;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(d * view.k, 0, 0, d * view.k, d * view.x, d * view.y);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(S.img, 0, 0, S.W, S.H);
    drawItems(ctx);
    var it = cur();
    if (it) {
      if (it.type === 'box') {
        var m = boxLines(ctx, it, U()), p = 3 / view.k;
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2 / view.k; ctx.setLineDash([6 / view.k, 4 / view.k]);
        var mx = it.x + m.w / 2, my = it.y + m.h / 2;
        ctx.save(); ctx.translate(mx, my); ctx.rotate(it.rot || 0); ctx.translate(-mx, -my);
        ctx.strokeRect(it.x - p, it.y - p, m.w + p * 2, m.h + p * 2); ctx.restore(); ctx.setLineDash([]);
      }
      if (it.type === 'draw') {
        var bb = bounds(it), pd = 8 / view.k;
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2 / view.k; ctx.setLineDash([6 / view.k, 4 / view.k]);
        ctx.strokeRect(bb.x0 - pd, bb.y0 - pd, bb.x1 - bb.x0 + pd * 2, bb.y1 - bb.y0 + pd * 2); ctx.setLineDash([]);
      }
      if (it.type === 'point') {
        ctx.beginPath(); ctx.arc(it.x, it.y, 6 * U() + 6 / view.k, 0, 7);
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2 / view.k; ctx.stroke();
      }
      handles(it).forEach(function (h) {
        if (h.k === 'rot') {
          ctx.beginPath(); ctx.moveTo(h.ex, h.ey); ctx.lineTo(h.x, h.y); ctx.lineWidth = 2 / view.k; ctx.strokeStyle = '#fff'; ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(h.x, h.y, (h.k === 'rot' ? 11 : 9) / view.k, 0, 7);
        ctx.fillStyle = h.k === 'rot' ? '#22d8d0' : '#fff'; ctx.fill(); ctx.lineWidth = 3 / view.k; ctx.strokeStyle = '#1b2638'; ctx.stroke();
        if (h.k === 'rot') {
          ctx.beginPath(); ctx.arc(h.x, h.y, 5 / view.k, -2.4, 1.6); ctx.lineWidth = 2 / view.k; ctx.stroke();
        }
      });
    }
    syncUI();
  }
  var legendSig = '';
  function syncLegend() {
    var drs = S.items.filter(function (i) { return i.type === 'draw' && i.text; });
    /* só entra na legenda depois de salvo: assim a foto não muda de tamanho embaixo do dedo */
    var pts = S.items.filter(function (i) { return i.type === 'point' && i.name; });
    var pps = S.items.filter(function (i) { return i.type === 'pipe' && i.name; });
    var rows = [];
    infoList().forEach(function (t, n) { rows.push({ cls: 'info', text: t, color: '', id: 'info' + n }); });
    drs.forEach(function (d) { rows.push({ cls: 'draw', text: d.text, color: d.color, id: d.id }); });
    pps.forEach(function (p) { rows.push({ cls: 'pipe', text: legendOf(p), color: p.color, id: p.id }); });
    pts.forEach(function (p) { rows.push({ cls: '', text: legendOf(p), color: p.color, id: p.id }); });
    var sig = JSON.stringify(rows) + S.sel;
    if (sig === legendSig) return;
    legendSig = sig;
    var L = $('legend'); L.textContent = ''; L.hidden = !rows.length;
    rows.forEach(function (r) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = r.text; b.className = r.cls; if (r.color) b.style.color = r.color;
      b.setAttribute('aria-current', r.id === S.sel ? 'true' : 'false');
      b.addEventListener('click', function () {
        if (String(r.id).indexOf('info') === 0) { openInfo(); return; }
        S.tool = 'move'; S.sel = r.id; render();
      });
      L.appendChild(b);
    });
  }
  function cur() { for (var i = 0; i < S.items.length; i++) if (S.items[i].id === S.sel) return S.items[i]; return null; }

  function syncUI() {
    $('ctx').hidden = !cur() || !!drag;
    $('btnSnap').hidden = !cur() || cur().type !== 'arrow';
    var ci = cur(), ct = $('ctxTime');
    if (ci && ci.t0) { var fm = function (t) { var d = new Date(t); return p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes()); }; ct.textContent = 'Feita em ' + fm(ci.t0) + (ci.t1 ? ' · alterada em ' + fm(ci.t1) : ''); ct.hidden = false; } else ct.hidden = true;
    $('btnUndo').disabled = !undo.length;
    if ($('inName').value !== S.name) $('inName').value = S.name;
    if ($('inProj').value !== S.project) $('inProj').value = S.project;
    $('btnInfo').classList.toggle('has', !!S.info.trim());
    var st = S.stamp;
    $('photoTimeText').innerHTML = st ? '<span>' + p2(st.d) + '/' + p2(st.mo) + '/' + String(st.y).slice(2) + '</span><span>' + p2(st.h) + ':' + p2(st.mi) + '</span>' : '<span>Vem da</span><span>foto</span>';
    var msg = '';
    if (S.isSample) msg = '<b>Exemplo.</b> Toque em Foto para usar o seu ambiente.';
    else if (S.tool === 'arrow') msg = 'Arraste de uma ponta à outra da parede.';
    else if (S.tool === 'box') msg = 'Toque onde a caixa deve ficar.';
    else if (S.tool === 'pipe') msg = 'Arraste de uma ponta à outra do cano.';
    else if (S.tool === 'point') msg = 'Toque no ponto da foto. Abra dois dedos para dar zoom.';
    else if (S.tool === 'draw') msg = 'Desenhe com o dedo. Ao soltar, escreva a legenda.';
    var chip = $('chip');
    if (drag) msg = '';
    syncLegend();
    chip.hidden = !msg; chip.innerHTML = msg;
    document.querySelectorAll('[data-tool]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.tool === S.tool ? 'true' : 'false'); });
  }

  /* ---------- janela de zoom: acompanha a ponta que está sendo movida ---------- */
  function drawLoupe(px, py, sx, sy) {
    var L = $('loupe'), g = L.getContext('2d'), sz = L.width, css = 150;
    var kl = view.k * 4 * (sz / css);
    L.hidden = false;
    var left = sx - css / 2, top = sy - css / 2 - 100;
    if (top < 4) { top = Math.max(4, sy - css / 2); left = sx > view.cw / 2 ? sx - css - 50 : sx + 50; }
    L.style.left = Math.max(4, Math.min(view.cw - css - 4, left)) + 'px';
    L.style.top = Math.min(view.ch - css - 4, top) + 'px';
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, sz, sz);
    g.setTransform(kl, 0, 0, kl, sz / 2 - px * kl, sz / 2 - py * kl);
    g.imageSmoothingQuality = 'high';
    g.drawImage(S.img, 0, 0, S.W, S.H);
    drawItems(g);
    g.setTransform(1, 0, 0, 1, 0, 0);
    [['#000', 5], ['#22d8d0', 2]].forEach(function (o) {
      g.strokeStyle = o[0]; g.lineWidth = o[1]; g.beginPath();
      g.moveTo(sz / 2, sz / 2 - 34); g.lineTo(sz / 2, sz / 2 + 34); g.moveTo(sz / 2 - 34, sz / 2); g.lineTo(sz / 2 + 34, sz / 2); g.stroke();
    });
  }

  /* ---------- detecção de bordas ao longo da seta ---------- */
  var grayCache = new WeakMap();
  function grayOf(img) {
    var c = grayCache.get(img); if (c) return c;
    var q = Math.min(1, 1200 / Math.max(S.W, S.H)), w = Math.round(S.W * q), h = Math.round(S.H * q);
    var t = document.createElement('canvas'); t.width = w; t.height = h;
    var g = t.getContext('2d'); g.drawImage(img, 0, 0, w, h);
    var d = g.getImageData(0, 0, w, h).data, a = new Float32Array(w * h);
    for (var i = 0; i < a.length; i++) a[i] = .3 * d[i * 4] + .59 * d[i * 4 + 1] + .11 * d[i * 4 + 2];
    c = { a: a, w: w, h: h, q: q }; grayCache.set(img, c); return c;
  }
  function edgeNear(G, x, y, dx, dy, win) {
    /* percorre a linha perto da ponta e mede o salto de claridade, em uma faixa perpendicular */
    var get = function (X, Y) {
      X = Math.round(X); Y = Math.round(Y);
      return (X < 0 || Y < 0 || X >= G.w || Y >= G.h) ? null : G.a[Y * G.w + X];
    };
    var scores = [], best = null;
    for (var t = -win; t <= win; t++) {
      var sum = 0, n = 0;
      for (var o = -8; o <= 8; o += 2) {
        var ax = 0, bx = 0, ok = true;
        for (var r = 1; r <= 3; r++) {
          var A = get(x + dx * (t + r) - dy * o, y + dy * (t + r) + dx * o);
          var B = get(x + dx * (t - r) - dy * o, y + dy * (t - r) + dx * o);
          if (A === null || B === null) { ok = false; break; }
          ax += A; bx += B;
        }
        if (ok) { sum += (ax - bx) / 3; n++; }
      }
      if (n < 5) continue;
      var v = Math.abs(sum / n);
      scores.push(v);
      var sc = v * (1 - .3 * Math.abs(t) / win);
      if (!best || sc > best.sc) best = { sc: sc, v: v, t: t };
    }
    if (!best || scores.length < 6) return null;
    var sorted = scores.slice().sort(function (p, q) { return p - q; }), med = sorted[sorted.length >> 1];
    return (best.v >= 12 && best.v >= med * 2.5) ? best.t : null;
  }
  function snapArrow(it) {
    var G = grayOf(S.img), q = G.q;
    var x1 = it.x1 * q, y1 = it.y1 * q, x2 = it.x2 * q, y2 = it.y2 * q, L = Math.hypot(x2 - x1, y2 - y1);
    if (L < 8) return 0;
    var dx = (x2 - x1) / L, dy = (y2 - y1) / L;
    var win = Math.round(Math.min(L * .45, Math.max(L * .15, 45 / view.k * q)));
    var t1 = edgeNear(G, x1, y1, dx, dy, win), t2 = edgeNear(G, x2, y2, dx, dy, win), n = 0;
    if (t1 !== null) { it.x1 = (x1 + dx * t1) / q; it.y1 = (y1 + dy * t1) / q; n++; }
    if (t2 !== null) { it.x2 = (x2 + dx * t2) / q; it.y2 = (y2 + dy * t2) / q; n++; }
    return n;
  }
  function snapMsg(n) {
    toast(n === 2 ? 'Pontas encostadas nas bordas. Confira no zoom.' : n === 1 ? 'Achei só uma borda. Ajuste a outra ponta.' : 'Não achei borda nítida. Ajuste as pontas à mão.');
  }

  /* ---------- toque ---------- */
  function toImg(e) {
    var r = stage.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top;
    return { x: (sx - view.x) / view.k, y: (sy - view.y) / view.k, sx: sx, sy: sy };
  }
  function clamp(p) { return { x: Math.max(0, Math.min(S.W, p.x)), y: Math.max(0, Math.min(S.H, p.y)) }; }
  function hitHandle(p) {
    var it = cur(); if (!it) return null;
    var R = 26 / view.k, hs = handles(it);
    for (var i = 0; i < hs.length; i++) if (Math.hypot(hs[i].x - p.x, hs[i].y - p.y) < R) return hs[i].k;
    return null;
  }
  function hitItem(p) {
    var R = 18 / view.k;
    for (var i = S.items.length - 1; i >= 0; i--) {
      var it = S.items[i];
      if (it.type === 'draw') {
        for (var j = 1; j < it.pts.length; j++) {
          var ax = it.pts[j - 1][0], ay = it.pts[j - 1][1], bx = it.pts[j][0] - ax, by = it.pts[j][1] - ay, ll = bx * bx + by * by || 1;
          var tt = Math.max(0, Math.min(1, ((p.x - ax) * bx + (p.y - ay) * by) / ll));
          if (Math.hypot(ax + tt * bx - p.x, ay + tt * by - p.y) < R) return it;
        }
      } else if (it.type === 'point') {
        if (Math.hypot(it.x - p.x, it.y - p.y) < 24 / view.k) return it;
      } else if (it.type === 'box') {
        var m = boxLines(ctx, it, U()), cx = it.x + m.w / 2, cy = it.y + m.h / 2, a = -(it.rot || 0);
        var lx = (p.x - cx) * Math.cos(a) - (p.y - cy) * Math.sin(a), ly = (p.x - cx) * Math.sin(a) + (p.y - cy) * Math.cos(a), g4 = 4 / view.k;
        if (Math.abs(lx) <= m.w / 2 + g4 && Math.abs(ly) <= m.h / 2 + g4) return it;
      } else {
        var dx = it.x2 - it.x1, dy = it.y2 - it.y1, l2 = dx * dx + dy * dy || 1;
        var t = Math.max(0, Math.min(1, ((p.x - it.x1) * dx + (p.y - it.y1) * dy) / l2));
        if (Math.hypot(it.x1 + t * dx - p.x, it.y1 + t * dy - p.y) < R) return it;
      }
    }
    return null;
  }
  function snapshot() {
    undo.push({ img: S.img, src: S.src, W: S.W, H: S.H, isSample: S.isSample, name: S.name, project: S.project, info: S.info, stamp: S.stamp, items: JSON.parse(JSON.stringify(S.items)) });
    if (undo.length > 40) undo.shift();
  }

  /* ---------- zoom com dois dedos e arrastar a foto ---------- */
  var fingers = {}, pinch = null, lastTap = 0;
  function nF() { return Object.keys(fingers).length; }
  function abortDrag() {
    if (!drag) return;
    var d = drag; drag = null; $('loupe').hidden = true;
    if (d.mode === 'new' || d.mode === 'pt' || d.mode === 'fd') { S.items = S.items.filter(function (i) { return i !== d.it; }); undo.pop(); S.sel = null; }
    else if (d.mode === 'move' || d.mode === 'handle') { var u = undo.pop(); if (u && d.moved !== false) S.items = u.items; }
  }
  function clampView() {
    /* a foto sempre cobre pelo menos o meio da tela */
    var w = S.W * view.k, h = S.H * view.k;
    view.x = Math.min(view.cw / 2, Math.max(view.cw / 2 - w, view.x));
    view.y = Math.min(view.ch / 2, Math.max(view.ch / 2 - h, view.y));
  }
  function zoomAt(sx, sy, k) {
    var k0 = view.k0 || view.k; k = Math.max(k0, Math.min(k0 * 12, k));
    var ix = (sx - view.x) / view.k, iy = (sy - view.y) / view.k;
    view.k = k; view.x = sx - ix * k; view.y = sy - iy * k; clampView();
  }
  function midDist() {
    var ids = Object.keys(fingers), a = fingers[ids[0]], b = fingers[ids[1]], r = stage.getBoundingClientRect();
    return { x: (a[0] + b[0]) / 2 - r.left, y: (a[1] + b[1]) / 2 - r.top, d: Math.max(10, Math.hypot(a[0] - b[0], a[1] - b[1])) };
  }
  cv.addEventListener('pointerdown', function (e) {
    fingers[e.pointerId] = [e.clientX, e.clientY];
    if (nF() >= 2 || pinch) {
      e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (err) {}
      if (nF() === 2) { abortDrag(); var m = midDist(); pinch = { d: m.d, k: view.k, x: m.x, y: m.y, ix: (m.x - view.x) / view.k, iy: (m.y - view.y) / view.k }; render(); }
      return;
    }
  }, true);
  cv.addEventListener('pointermove', function (e) {
    if (!fingers[e.pointerId]) return;
    fingers[e.pointerId] = [e.clientX, e.clientY];
    if (!pinch) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (nF() < 2) return;
    var m = midDist(), k = Math.max(view.k0 || view.k, Math.min((view.k0 || view.k) * 12, pinch.k * m.d / pinch.d));
    view.k = k; view.x = m.x - pinch.ix * k; view.y = m.y - pinch.iy * k; clampView(); render();
  }, true);
  function fingerUp(e) {
    delete fingers[e.pointerId];
    if (pinch) { e.stopImmediatePropagation(); if (!nF()) { pinch = null; render(); } }
  }
  cv.addEventListener('pointerup', fingerUp, true);
  cv.addEventListener('pointercancel', fingerUp, true);
  cv.addEventListener('wheel', function (e) {
    e.preventDefault(); var r = stage.getBoundingClientRect();
    zoomAt(e.clientX - r.left, e.clientY - r.top, view.k * (1 - e.deltaY * .0015)); render();
  }, { passive: false });

  cv.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    if (pinch || nF() > 1) return;
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    var p = toImg(e);
    if (S.tool === 'arrow') {
      var a = clamp(p); S.sel = null;
      var it = { id: nextId++, type: 'arrow', x1: a.x, y1: a.y, x2: a.x, y2: a.y, text: '', color: S.color };
      snapshot(); S.items.push(it);
      drag = { mode: 'new', it: it, ox: 0, oy: 0 }; render(); drawLoupe(a.x, a.y, p.sx, p.sy); return;
    }
    if (S.tool === 'pipe') {
      var a2 = clamp(p); S.sel = null;
      var pp = { id: nextId++, type: 'pipe', x1: a2.x, y1: a2.y, x2: a2.x, y2: a2.y, color: randomColor(), hue: randomColor.last, name: '', hRef: null, hSide: null, hVal: '', vRef: null, vSide: null, vVal: '' };
      snapshot(); S.items.push(pp);
      drag = { mode: 'new', it: pp, ox: 0, oy: 0 }; render(); drawLoupe(a2.x, a2.y, p.sx, p.sy); return;
    }
    if (S.tool === 'point') {
      var q = clamp(p); S.sel = null; snapshot();
      var pt = { id: nextId++, type: 'point', x: q.x, y: q.y, color: randomColor(), hue: randomColor.last, name: '', hRef: null, hSide: null, hVal: '', vRef: null, vSide: null, vVal: '' };
      S.items.push(pt); drag = { mode: 'pt', it: pt };
      unlockSpeech(); render(); drawLoupe(q.x, q.y, p.sx, p.sy); return;
    }
    if (S.tool === 'draw') {
      var f0 = clamp(p); S.sel = null; snapshot();
      var fd = { id: nextId++, type: 'draw', color: randomColor(), hue: randomColor.last, text: '', pts: [[f0.x, f0.y]] };
      S.items.push(fd); drag = { mode: 'fd', it: fd }; render(); return;
    }
    if (S.tool === 'box') {
      var b = clamp(p);
      S.tool = 'move'; render();
      openSheet({ kind: 'box', isNew: true, x: b.x, y: b.y, color: S.color, text: '' });
      return;
    }
    var h = hitHandle(p);
    if (h) {
      var c = cur(); snapshot();
      drag = { mode: 'handle', k: h, it: c, s0: c.s, d0: 0, moved: false };
      if (c.type === 'box') { var m0 = boxLines(ctx, c, U()); drag.cx = c.x + m0.w / 2; drag.cy = c.y + m0.h / 2; drag.d0 = Math.hypot(p.x - drag.cx, p.y - drag.cy); }
      if (c.type === 'arrow' || c.type === 'pipe') { var tip = h === 'a' ? { x: c.x1, y: c.y1 } : { x: c.x2, y: c.y2 }; drag.ox = tip.x - p.x; drag.oy = tip.y - p.y; render(); drawLoupe(tip.x, tip.y, p.sx, p.sy); return; }
      render(); return;
    }
    var hit = hitItem(p);
    S.sel = hit ? hit.id : null;
    if (hit) { snapshot(); drag = { mode: 'move', it: hit, last: p, moved: false }; }
    else {
      var now = Date.now();
      if (now - lastTap < 320 && view.k0 && view.k > view.k0 * 1.01) { lastTap = 0; fit(); return; }
      lastTap = now;
      drag = { mode: 'pan', sx: p.sx, sy: p.sy, vx: view.x, vy: view.y };
    }
    render();
  });
  cv.addEventListener('pointermove', function (e) {
    if (!drag) return;
    e.preventDefault();
    if (drag.mode === 'pan') { var q0 = toImg(e); view.x = drag.vx + q0.sx - drag.sx; view.y = drag.vy + q0.sy - drag.sy; if (Math.abs(q0.sx - drag.sx) + Math.abs(q0.sy - drag.sy) > 8) lastTap = 0; clampView(); render(); return; }
    var p = toImg(e), c = clamp({ x: p.x + (drag.ox || 0), y: p.y + (drag.oy || 0) }), it = drag.it;
    if (drag.mode === 'pt') { it.x = c.x; it.y = c.y; render(); drawLoupe(c.x, c.y, p.sx, p.sy); return; }
    if (drag.mode === 'fd') {
      var last = it.pts[it.pts.length - 1];
      if (Math.hypot(c.x - last[0], c.y - last[1]) * view.k > 2) { it.pts.push([c.x, c.y]); render(); }
      return;
    }
    if (drag.mode === 'new') { it.x2 = c.x; it.y2 = c.y; }
    else if (drag.mode === 'handle') {
      drag.moved = true;
      if (drag.k === 'a') { it.x1 = c.x; it.y1 = c.y; }
      else if (drag.k === 'b') { it.x2 = c.x; it.y2 = c.y; }
      else if (drag.k === 'rot') {
        var ang = Math.atan2(p.y - drag.cy, p.x - drag.cx) + Math.PI / 2, q90 = Math.round(ang / (Math.PI / 2)) * (Math.PI / 2);
        it.rot = Math.abs(ang - q90) < .07 ? q90 : ang; /* encaixa em 0, 90, 180 e 270 graus */
      } else {
        var dd = Math.hypot(p.x - drag.cx, p.y - drag.cy);
        it.s = Math.max(.5, Math.min(3, drag.s0 * dd / (drag.d0 || 1)));
        var m1 = boxLines(ctx, it, U()); it.x = drag.cx - m1.w / 2; it.y = drag.cy - m1.h / 2;
      }
    } else {
      var dx = p.x - drag.last.x, dy = p.y - drag.last.y;
      if (Math.abs(dx) + Math.abs(dy) > 0) drag.moved = true;
      if (it.type === 'arrow' || it.type === 'pipe') { it.x1 += dx; it.y1 += dy; it.x2 += dx; it.y2 += dy; } else if (it.type === 'draw') { it.pts.forEach(function (q) { q[0] += dx; q[1] += dy; }); } else { it.x += dx; it.y += dy; }
      drag.last = p;
    }
    render();
    if (drag.mode === 'new' || (drag.mode === 'handle' && (it.type === 'arrow' || it.type === 'pipe'))) drawLoupe(c.x, c.y, p.sx, p.sy);
  });
  function endDrag(e) {
    if (!drag) return;
    var d = drag; drag = null;
    $('loupe').hidden = true;
    if (d.mode === 'pan') { render(); return; }
    if (d.mode === 'fd') {
      var tot = 0; for (var k = 1; k < d.it.pts.length; k++) tot += Math.hypot(d.it.pts[k][0] - d.it.pts[k - 1][0], d.it.pts[k][1] - d.it.pts[k - 1][1]);
      if ((e && e.type === 'pointercancel') || tot * view.k < 14) {
        S.items.pop(); undo.pop(); render();
        if (!(e && e.type === 'pointercancel')) toast('Arraste o dedo para desenhar.');
        return;
      }
      S.tool = 'move'; S.sel = d.it.id; render(); openDraw(d.it, true); return;
    }
    if (d.mode === 'pt') {
      if (e && e.type === 'pointercancel') { S.items.pop(); undo.pop(); render(); return; }
      S.tool = 'move'; S.sel = d.it.id; render(); openPoint(d.it, true); return;
    }
    if (e && e.type === 'pointercancel' && d.mode === 'new') { S.items.pop(); undo.pop(); render(); return; }
    if (d.mode === 'new') {
      var len = Math.hypot(d.it.x2 - d.it.x1, d.it.y2 - d.it.y1) * view.k;
      if (len < 18) { S.items.pop(); undo.pop(); toast(d.it.type === 'pipe' ? 'Arraste o dedo para traçar o cano.' : 'Arraste o dedo para traçar a medida.'); render(); return; }
      S.tool = 'move';
      if (d.it.type === 'pipe') { S.sel = d.it.id; render(); openPoint(d.it, true); return; }
      snapMsg(snapArrow(d.it));
      S.sel = d.it.id; render();
      openSheet({ kind: 'arrow', isNew: true, it: d.it, color: d.it.color, text: '' });
      return;
    }
    if (!d.moved) undo.pop(); else { S.isSample = S.isSample; persist(); }
    render();
  }
  cv.addEventListener('pointerup', endDrag);
  cv.addEventListener('pointercancel', endDrag);

  /* ---------- formulário ---------- */
  function setColor(c) {
    sheetCtx.color = c;
    document.querySelectorAll('.swatch').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.c === c ? 'true' : 'false'); });
  }
  COLORS.forEach(function (o) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'swatch'; b.dataset.c = o.c; b.style.background = o.c; b.setAttribute('aria-label', o.n); b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () { setColor(o.c); });
    $('swatches').appendChild(b);
  });
  function setUnit(u) {
    S.unit = u;
    document.querySelectorAll('#units button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.u === u ? 'true' : 'false'); });
  }
  document.querySelectorAll('#units button').forEach(function (b) { b.addEventListener('click', function () { setUnit(b.dataset.u); }); });

  /* cotas para o 3D: no modo parede, cada cota diz o que é e ganha a cor do papel */
  var VAOS = [['J1', 'Janela 1'], ['J2', 'Janela 2'], ['J3', 'Janela 3'], ['P1', 'Porta 1'], ['P2', 'Porta 2']], lastTag = 'J1';
  function roleUI(o) {
    var wm = window.__masWallMode && window.__masWallMode(), RL = window.__masRoles;
    $('roleBox').hidden = !(wm && o.kind === 'arrow');
    if ($('roleBox').hidden) { $('swatches').hidden = false; return; }
    var rc = $('roleChips'), vc = $('vaoChips'); rc.textContent = ''; vc.textContent = '';
    var mk = function (box, label, on, pressed, col) { var b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.setAttribute('aria-pressed', pressed ? 'true' : 'false'); if (col) b.style.borderLeftColor = col; b.addEventListener('click', on); box.appendChild(b); };
    Object.keys(RL.names).concat(['']).forEach(function (k) {
      mk(rc, k ? RL.names[k] : 'Outra (não vai para o 3D)', function () { o.role = k; if (k) setColor(RL.colors[k]); if (k && k !== 'L' && k !== 'H' && !o.tag) o.tag = lastTag; roleUI(o); }, (o.role || '') === k, k ? RL.colors[k] : null);
    });
    var vao = o.role && o.role !== 'L' && o.role !== 'H';
    $('vaoRow').hidden = !vao; $('swatches').hidden = !!o.role;
    if (vao) VAOS.forEach(function (v) { mk(vc, v[1], function () { o.tag = v[0]; roleUI(o); }, o.tag === v[0]); });
  }
  function suggestRole(it) {
    var has = function (k) { return S.items.some(function (i) { return i !== it && i.type === 'arrow' && i.role === k; }); };
    var hz = Math.abs(it.x2 - it.x1) >= Math.abs(it.y2 - it.y1);
    if (hz && !has('L')) return 'L';
    if (!hz && !has('H')) return 'H';
    return '';
  }
  function openSheet(o) {
    sheetCtx = o;
    if (o.kind === 'arrow') { o.role = o.it.role || (o.isNew && window.__masWallMode && window.__masWallMode() ? suggestRole(o.it) : ''); o.tag = o.it.tag || ''; }
    var isArrow = o.kind === 'arrow';
    $('fMeasure').hidden = !isArrow; $('fText').hidden = isArrow;
    $('shTitle').textContent = isArrow ? 'Qual é a medida?' : 'O que escrever na caixa?';
    if (isArrow) {
      var m = /^(.*?)\s*(mm|cm|m)$/.exec(o.text || '');
      $('inValue').value = m ? m[1] : (o.text || '');
      setUnit(m ? m[2] : S.unit);
    } else { $('inText').value = o.text || ''; }
    setColor(o.role && window.__masRoles ? window.__masRoles.colors[o.role] : o.color);
    roleUI(o);
    $('sheetWrap').hidden = false;
    (isArrow ? $('inValue') : $('inText')).focus();
  }
  function closeSheet() { $('sheetWrap').hidden = true; sheetCtx = null; if (document.activeElement) document.activeElement.blur(); }
  $('shCancel').addEventListener('click', function () {
    var o = sheetCtx;
    if (o && o.isNew && o.kind === 'arrow') { S.items = S.items.filter(function (i) { return i.id !== o.it.id; }); undo.pop(); S.sel = null; }
    closeSheet(); render();
  });
  $('sheet').addEventListener('submit', function (e) {
    e.preventDefault();
    var o = sheetCtx; if (!o) return;
    var wmode = o.kind === 'arrow' && window.__masWallMode && window.__masWallMode() && window.__masRoles;
    if (!(wmode && o.role)) S.color = o.color;
    if (o.kind === 'arrow') {
      var v = $('inValue').value.trim();
      if (!o.isNew) snapshot();
      o.it.text = v ? v + ' ' + S.unit : '';
      o.it.color = o.color;
      if (wmode) {
        if (o.role) { o.it.role = o.role; o.it.color = window.__masRoles.colors[o.role]; } else delete o.it.role;
        if (o.role && o.role !== 'L' && o.role !== 'H') { o.it.tag = o.tag || 'J1'; lastTag = o.it.tag; } else delete o.it.tag;
      }
      S.sel = o.it.id;
    } else {
      var t = $('inText').value.trim();
      if (!t) { toast('Escreva o texto da caixa.'); $('inText').focus(); return; }
      snapshot();
      if (o.isNew) {
        var it = { id: nextId++, type: 'box', x: o.x, y: o.y, text: t, color: o.color, s: 1 };
        var m = boxLines(ctx, it, U());
        it.x = Math.max(0, Math.min(S.W - m.w, it.x - m.w / 2));
        it.y = Math.max(0, Math.min(S.H - m.h, it.y - m.h / 2));
        S.items.push(it); S.sel = it.id;
      } else { o.it.text = t; o.it.color = o.color; }
    }
    closeSheet();
    S.tool = 'move';
    render(); persist();
  });

  $('btnSnap').addEventListener('click', function () {
    var it = cur(); if (!it) return;
    snapshot(); var n = snapArrow(it); if (!n) undo.pop();
    snapMsg(n); render(); persist();
  });
  $('btnEdit').addEventListener('click', function () {
    var it = cur(); if (!it) return;
    if (it.type === 'point' || it.type === 'pipe') { openPoint(it, false); return; }
    if (it.type === 'draw') { openDraw(it, false); return; }
    openSheet({ kind: it.type, isNew: false, it: it, color: it.color, text: it.text });
  });
  $('btnDel').addEventListener('click', function () {
    var it = cur(); if (!it) return;
    snapshot(); S.items = S.items.filter(function (i) { return i !== it; }); S.sel = null; render(); persist();
  });
  $('btnUndo').addEventListener('click', function () {
    var u = undo.pop(); if (!u) return;
    var sameImg = u.img === S.img;
    S.img = u.img; S.W = u.W; S.H = u.H; S.src = u.src; S.isSample = u.isSample; S.name = u.name; S.project = u.project; S.info = u.info; S.stamp = u.stamp; S.items = u.items; S.sel = null;
    if (sameImg) render(); else { fit(); persistPhoto(); }
    persist();
  });
  document.querySelectorAll('[data-tool]').forEach(function (b) {
    b.addEventListener('click', function () { S.tool = b.dataset.tool; S.sel = null; render(); });
  });

  /* ---------- legenda do traço ---------- */
  var drCtx = null;
  function openDraw(it, isNew) {
    drCtx = { it: it, isNew: isNew };
    $('drDot').style.background = it.color; $('inDraw').style.color = it.color;
    $('inDraw').value = it.text || '';
    $('drWrap').hidden = false; $('inDraw').focus();
  }
  function closeDraw() { $('drWrap').hidden = true; drCtx = null; if (document.activeElement) document.activeElement.blur(); }
  $('drCancel').addEventListener('click', function () {
    var o = drCtx;
    if (o && o.isNew) { S.items = S.items.filter(function (i) { return i !== o.it; }); undo.pop(); }
    S.sel = null; closeDraw(); render();
  });
  $('drForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var o = drCtx; if (!o) return;
    var t = $('inDraw').value.trim();
    if (!t) { toast('Escreva o que o traço indica.'); $('inDraw').focus(); return; }
    if (!o.isNew) snapshot();
    o.it.text = t; S.sel = null; closeDraw(); render(); persist();
  });

  /* ---------- informações livres ---------- */
  function renderInfoList() {
    var L = $('infoList'); L.textContent = '';
    infoList().forEach(function (t, i) {
      var row = document.createElement('div'), sp = document.createElement('span'), b = document.createElement('button');
      sp.textContent = t; b.type = 'button'; b.className = 'btn'; b.textContent = 'Excluir'; b.setAttribute('aria-label', 'Excluir: ' + t);
      b.addEventListener('click', function () {
        snapshot(); var a = infoList(); a.splice(i, 1); S.info = a.join('\n'); renderInfoList(); render(); persist();
      });
      row.appendChild(sp); row.appendChild(b); L.appendChild(row);
    });
    if (!L.childNodes.length) { var p = document.createElement('p'); p.className = 'hint'; p.textContent = 'Nenhuma informação ainda.'; L.appendChild(p); }
  }
  function openInfo() { renderInfoList(); $('inInfo').value = ''; $('infoWrap').hidden = false; $('inInfo').focus(); }
  function closeInfo() { $('infoWrap').hidden = true; if (document.activeElement) document.activeElement.blur(); }
  $('btnInfo').addEventListener('click', openInfo);
  $('infoCancel').addEventListener('click', function () {
    var t = $('inInfo').value.trim();
    if (t) { snapshot(); S.info = infoList().concat([t]).join('\n'); persist(); }
    closeInfo(); render();
  });
  $('infoForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var t = $('inInfo').value.trim(); if (!t) { $('inInfo').focus(); return; }
    snapshot(); S.info = infoList().concat([t]).join('\n');
    $('inInfo').value = ''; renderInfoList(); render(); persist(); $('inInfo').focus();
  });

  /* ---------- pontos ---------- */
  function randomColor() {
    /* cor aleatória, clara o bastante para ler sobre o fundo escuro e longe das já usadas */
    var used = S.items.filter(function (i) { return i.hue != null; }).map(function (i) { return i.hue; });
    var h = 0, best = -1;
    for (var t = 0; t < 24; t++) {
      var c = Math.random() * 360, d = 360;
      used.forEach(function (u) { var x = Math.abs(u - c); d = Math.min(d, Math.min(x, 360 - x)); });
      if (d > best) { best = d; h = c; }
    }
    randomColor.last = Math.round(h);
    return 'hsl(' + Math.round(h) + ', 88%, ' + (h > 205 && h < 295 ? 80 : 68) + '%)';
  }
  var NAMES_PT = ['Esgoto', 'Água', 'Gás', 'Tomada', 'Tomada dupla', 'Registro', 'Interruptor'], NAMES_PIPE = ['A. fria', 'A. quente', 'Esgoto', 'T. elétrica'], NAMES = NAMES_PT;
  function buildNames(list) {
    NAMES = list; var box = $('ptNames'); box.textContent = '';
    list.concat(['Digitar']).forEach(function (n) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = n; b.dataset.n = n;
      b.addEventListener('click', function () {
        if (n === 'Digitar') { if (NAMES.indexOf(P.name) >= 0) P.name = ''; syncPoint(); $('inPtName').focus(); return; }
        P.name = n; syncPoint();
      });
      box.appendChild(b);
    });
  }
  buildNames(NAMES_PT);
  var P = null, ptTarget = null, ptIsNew = false, lastSpoken = '', voiceT = null;
  function missing(p) {
    /* nome obrigatório; pelo menos uma referência completa; a que foi começada precisa ser terminada */
    var m = [];
    if (!p.name) m.push('nome');
    var hAny = p.hRef || p.hSide || p.hVal, vAny = p.vRef || p.vSide || p.vVal;
    if (!hAny && !vAny) { m.push('uma referência, lateral ou de altura'); return m; }
    if (hAny) {
      if (!p.hRef) m.push('centro ou extremidade na lateral');
      if (!p.hSide) m.push('esquerda ou direita');
      if (!p.hVal) m.push('medida lateral');
    }
    if (vAny) {
      if (!p.vRef) m.push('centro ou extremidade na altura');
      if (!p.vSide) m.push('chão ou teto');
      if (!p.vVal) m.push('medida de altura');
    }
    return m;
  }
  function syncPoint() {
    if (!P) return;
    document.querySelectorAll('#ptNames button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.n === P.name ? 'true' : 'false'); });
    if (document.activeElement !== $('inPtName')) $('inPtName').value = NAMES.indexOf(P.name) < 0 ? P.name : '';
    document.querySelectorAll('#ptForm .units').forEach(function (u) {
      u.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', P[u.dataset.k] === b.dataset.v ? 'true' : 'false'); });
    });
    if (document.activeElement !== $('inH')) $('inH').value = P.hVal;
    if (document.activeElement !== $('inV')) $('inV').value = P.vVal;
    $('ptPreview').textContent = legendOf(P);
    var m = missing(P);
    $('ptMissing').textContent = m.length ? 'Falta: ' + m.join(', ') + '.' : 'Tudo certo. Diga ok ou toque em OK, salvar.';
  }
  document.querySelectorAll('#ptForm .units').forEach(function (u) {
    u.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        if (P[u.dataset.k] === b.dataset.v && b.getAttribute('aria-pressed') === 'true') P[u.dataset.k] = null;
        else P[u.dataset.k] = b.dataset.v;
        syncPoint();
      });
    });
  });
  $('inPtName').addEventListener('input', function () { P.name = this.value.trim(); syncPoint(); });
  $('inH').addEventListener('input', function () { P.hVal = this.value.replace(/\D/g, ''); syncPoint(); });
  $('inV').addEventListener('input', function () { P.vVal = this.value.replace(/\D/g, ''); syncPoint(); });
  function openPoint(it, isNew) {
    ptTarget = it; ptIsNew = isNew;
    var isPipe = it.type === 'pipe';
    buildNames(isPipe ? NAMES_PIPE : NAMES_PT);
    $('ptTitle').textContent = isPipe ? 'Qual é este cano?' : 'Qual é este ponto?';
    $('inVoice').placeholder = isPipe ? 'Água fria extremidade esquerda 900...' : 'Água extremidade esquerda 900...';
    P = { name: it.name, hRef: it.hRef, hSide: it.hSide, hVal: it.hVal, vRef: it.vRef, vSide: it.vSide, vVal: it.vVal };
    var LP = isNew && window.__masLast.get(isPipe ? 'pipe' : 'pt');
    if (LP) ['hRef', 'hSide', 'hVal', 'vRef', 'vSide', 'vVal'].forEach(function (k) { if (!P[k] && LP[k] != null) P[k] = LP[k]; });
    $('inVoice').value = ''; lastSpoken = '';
    $('ptDot').style.background = it.color; $('ptPreview').style.color = it.color;
    $('ptWrap').hidden = false;
    $('ptWrap').querySelector('.sheet').scrollTop = 0;
    syncPoint();
  }
  function closePoint() {
    stopListening(); clearTimeout(voiceT);
    try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {}
    $('ptWrap').hidden = true; P = null; ptTarget = null;
    if (document.activeElement) document.activeElement.blur();
  }
  function savePoint() {
    var m = missing(P);
    if (m.length) { toast('Falta: ' + m[0] + '.'); return false; }
    if (!ptIsNew) snapshot();
    var it = ptTarget; Object.keys(P).forEach(function (k) { it[k] = P[k]; });
    window.__masLast.set(it.type === 'pipe' ? 'pipe' : 'pt', { hRef: P.hRef, hSide: P.hSide, hVal: P.hVal, vRef: P.vRef, vSide: P.vSide, vVal: P.vVal });
    closePoint(); legendSig = ''; S.sel = null; render(); persist();
    toast(it.type === 'pipe' ? 'Cano salvo.' : 'Ponto salvo.');
    return true;
  }
  $('ptForm').addEventListener('submit', function (e) { e.preventDefault(); savePoint(); });
  $('ptCancel').addEventListener('click', function () {
    if (ptIsNew) { var id = ptTarget.id; S.items = S.items.filter(function (i) { return i.id !== id; }); undo.pop(); S.sel = null; }
    closePoint(); render();
  });

  /* ---------- entender a frase ---------- */
  function norm(t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  var NUM = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, catorze: 14, quatorze: 14, quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, cem: 100, cento: 100, duzentos: 200, duzentas: 200, trezentos: 300, trezentas: 300, quatrocentos: 400, quatrocentas: 400, quinhentos: 500, quinhentas: 500, seiscentos: 600, seiscentas: 600, setecentos: 700, setecentas: 700, oitocentos: 800, oitocentas: 800, novecentos: 900, novecentas: 900 };
  var DIRS = { direita: ['h', 'R'], direito: ['h', 'R'], dir: ['h', 'R'], esquerda: ['h', 'L'], esquerdo: ['h', 'L'], esq: ['h', 'L'], cima: ['v', 'T'], superior: ['v', 'T'], sup: ['v', 'T'], teto: ['v', 'T'], topo: ['v', 'T'], alto: ['v', 'T'], forro: ['v', 'T'], baixo: ['v', 'B'], inferior: ['v', 'B'], inf: ['v', 'B'], piso: ['v', 'B'], chao: ['v', 'B'], solo: ['v', 'B'] };
  var REFS = { centro: 'C', cento: 'C', censo: 'C', senso: 'C', sentro: 'C', central: 'C', meio: 'C', extremidade: 'E', extremidades: 'E', extremo: 'E', extrema: 'E', ext: 'E', ponta: 'E', borda: 'E' };
  var UNITS = { mm: 1, milimetro: 1, milimetros: 1, cm: 10, centimetro: 10, centimetros: 10, m: 1000, metro: 1000, metros: 1000 };
  var STOP = { de: 1, do: 1, da: 1, dos: 1, das: 1, a: 1, o: 1, ate: 1, e: 1, ao: 1, na: 1, no: 1, ponto: 1, lado: 1, para: 1 };
  var KNOWN = { agua: 'Água', gas: 'Gás', gaz: 'Gás', esgoto: 'Esgoto', tomada: 'Tomada', registro: 'Registro', interruptor: 'Interruptor' };
  function parsePoint(raw) {
    var text = String(raw).replace(/(\d)(mm|cm|m)\b/gi, '$1 $2');
    var toks = text.split(/\s+/).map(function (o) { return { o: o.replace(/^[^\wÀ-ÿ]+|[^\wÀ-ÿ]+$/g, '') }; }).filter(function (t) { return t.o; });
    toks.forEach(function (t) { t.n = norm(t.o); });
    var isW = function (i) {
      var t = toks[i]; if (!t) return false;
      if (t.n === 'mil') return true;
      if (t.n === 'cento') return !!(toks[i + 1] && toks[i + 1].n === 'e' && toks[i + 2] && (NUM[toks[i + 2].n] !== undefined));
      return NUM[t.n] !== undefined;
    };
    var seq = [], i = 0;
    while (i < toks.length) {
      var t = toks[i];
      if (/^\d{1,3}(\.\d{3})+$/.test(t.n)) { seq.push({ num: +t.n.replace(/\./g, '') }); i++; }
      else if (/^\d+([.,]\d+)?$/.test(t.n)) { seq.push({ num: parseFloat(t.n.replace(',', '.')) }); i++; }
      else if (isW(i)) {
        var total = 0, c = 0;
        while (isW(i)) {
          if (toks[i].n === 'mil') { total += (c || 1) * 1000; c = 0; } else c += NUM[toks[i].n];
          i++;
          if (toks[i] && toks[i].n === 'e' && isW(i + 1)) i++; else if (!isW(i)) break;
        }
        seq.push({ num: total + c });
      } else { seq.push(t); i++; }
    }
    var out = [];
    seq.forEach(function (t) {
      if (t.n !== undefined && UNITS[t.n] !== undefined && out.length && out[out.length - 1].num !== undefined) { out[out.length - 1].num *= UNITS[t.n]; return; }
      out.push(t);
    });
    var marks = [];
    out.forEach(function (t, k) {
      if (t.num !== undefined) marks.push({ k: k, type: 'num' });
      else if (DIRS[t.n]) marks.push({ k: k, type: 'dir', axis: DIRS[t.n][0], side: DIRS[t.n][1] });
      else if (REFS[t.n]) marks.push({ k: k, type: 'ref', ref: REFS[t.n] });
    });
    var r = {};
    var nameEnd = marks.length ? marks[0].k : out.length;
    var nm = out.slice(0, nameEnd).filter(function (t) { return t.o; });
    while (nm.length && STOP[nm[nm.length - 1].n]) nm.pop();
    while (nm.length && STOP[nm[0].n]) nm.shift();
    if (nm.length) {
      var joined = nm.map(function (t) { return t.o; }).join(' ');
      var MULTI = { 'agua fria': 'A. fria', 'a fria': 'A. fria', 'fria': 'A. fria', 'agua quente': 'A. quente', 'a quente': 'A. quente', 'quente': 'A. quente', 'tubulacao eletrica': 'T. elétrica', 't eletrica': 'T. elétrica', 'eletrica': 'T. elétrica', 'eletroduto': 'T. elétrica', 'conduite': 'T. elétrica' };
      var jn = nm.map(function (t) { return t.n.replace(/\./g, ''); }).join(' ');
      r.name = MULTI[jn] || (nm.length === 1 && KNOWN[nm[0].n]) || (joined.charAt(0).toUpperCase() + joined.slice(1).toLowerCase());
      r.name = r.name.slice(0, 24);
    }
    var firstNum = -1, firstDir = -1;
    marks.forEach(function (m, x) { if (m.type === 'num' && firstNum < 0) firstNum = x; if (m.type === 'dir' && firstDir < 0) firstDir = x; });
    var numFirst = firstNum >= 0 && firstDir >= 0 && firstNum < firstDir;
    var seen = {};
    marks.forEach(function (m, x) {
      if (m.type !== 'dir' || seen[m.axis]) return;
      seen[m.axis] = 1;
      var pre = m.axis === 'h' ? 'h' : 'v';
      r[pre + 'Side'] = m.side;
      var y, ref = null, val = null;
      for (y = x - 1; y >= 0 && marks[y].type !== 'dir' && (marks[y].type !== 'num' || numFirst); y--) {
        if (marks[y].type === 'ref' && !ref) ref = marks[y].ref;
        if (marks[y].type === 'num' && numFirst && val === null) val = out[marks[y].k].num;
      }
      for (y = x + 1; y < marks.length && marks[y].type !== 'dir'; y++) {
        if (marks[y].type === 'num') { if (!numFirst && val === null) val = out[marks[y].k].num; break; }
        if (marks[y].type === 'ref' && !ref && (!numFirst)) {
          /* "direita extremidade 900": a referência vem depois; "... e extremidade inferior" pertence à próxima */
          var nextIsDir = marks[y + 1] && marks[y + 1].type === 'dir';
          if (!nextIsDir) ref = marks[y].ref;
        }
      }
      if (ref) r[pre + 'Ref'] = ref;
      if (val !== null) r[pre + 'Val'] = String(Math.round(val));
    });
    if (r.hRef && !r.vRef && r.vSide) r.vRef = r.hRef;
    if (r.vRef && !r.hRef && r.hSide) r.hRef = r.vRef;
    return r;
  }
  window.__trenaParse = parsePoint;
  var OK_RE = /(^|\s)(ok|okay|oquei|salvar|salva|confirmar|confirma|confirmo)[.!]?\s*$/;
  function applyVoice(text) {
    var n = norm(text.trim()), isOk = OK_RE.test(n);
    var body = isOk ? text.trim().replace(/\s*\S+[.!]?\s*$/, '') : text;
    var r = parsePoint(body);
    Object.keys(r).forEach(function (k) { P[k] = r[k]; });
    syncPoint();
    return isOk;
  }

  /* ---------- falar e ouvir ---------- */
  function unlockSpeech() {
    try { if (window.speechSynthesis) { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch (e) {}
  }
  function spoken(p) {
    var h = axisH(p) ? (p.hRef === 'C' ? 'centro' : 'extremidade') + (p.hSide === 'R' ? ' direita ' : ' esquerda ') + p.hVal : '';
    var v = axisV(p) ? (p.vRef === 'C' ? 'centro' : 'extremidade') + (p.vSide === 'T' ? ' superior ' : ' inferior ') + p.vVal : '';
    return [p.name.replace(/^A\. /, 'água ').replace(/^T\. /, 'tubulação '), h, v].filter(Boolean).join(', ') + '. Está certo?';
  }
  function speak(t, done) {
    try {
      if (!window.speechSynthesis) { if (done) done(); return; }
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(t); u.lang = 'pt-BR'; u.rate = 1.05;
      u.onend = u.onerror = function () { if (done) done(); };
      speechSynthesis.speak(u);
    } catch (e) { if (done) done(); }
  }
  function repeatBack(done) {
    if (!P || missing(P).length) return false;
    var line = legendOf(P);
    if (line === lastSpoken) return false;
    lastSpoken = line;
    speak(spoken(P), done);
    return true;
  }
  $('inVoice').addEventListener('input', function () {
    var isOk = applyVoice(this.value);
    clearTimeout(voiceT);
    if (isOk) {
      if (!missing(P).length) { savePoint(); }
      return;
    }
    voiceT = setTimeout(function () { repeatBack(); }, 1300);
  });
  $('inVoice').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); this.blur(); } });

  /* Reconhecimento direto: usado onde o navegador permite; senão fica o microfone do teclado */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, srBlocked = false, awaitingOk = false;
  if (SR) $('btnMic').hidden = false;
  function stopListening() { awaitingOk = false; if (rec) { try { rec.abort(); } catch (e) {} rec = null; } $('btnMic').classList.remove('on'); }
  function listen() {
    if (!SR || srBlocked || !P) return;
    try {
      rec = new SR(); rec.lang = 'pt-BR'; rec.interimResults = false; rec.maxAlternatives = 1;
      $('btnMic').classList.add('on');
      rec.onresult = function (ev) {
        var t = ev.results[0][0].transcript, n = norm(t.trim());
        if (awaitingOk) {
          awaitingOk = false;
          if (OK_RE.test(n) || /^(sim|certo|isso)\b/.test(n)) { savePoint(); return; }
          if (/^(nao|errado|corrigir)\b/.test(n)) { lastSpoken = ''; speak('Pode repetir.', listen); return; }
        }
        $('inVoice').value = t;
        var isOk = applyVoice(t);
        if (isOk && !missing(P).length) { savePoint(); return; }
        if (!missing(P).length) { awaitingOk = true; lastSpoken = ''; repeatBack(listen); }
        else speak('Faltou ' + missing(P)[0] + '.', listen);
      };
      rec.onerror = function (ev) {
        $('btnMic').classList.remove('on');
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed' || ev.error === 'audio-capture') {
          srBlocked = true; $('btnMic').hidden = true;
          toast('Use o microfone do teclado para falar.');
          $('inVoice').focus();
        }
      };
      rec.onend = function () { $('btnMic').classList.remove('on'); };
      rec.start();
    } catch (e) { srBlocked = true; $('btnMic').hidden = true; toast('Use o microfone do teclado para falar.'); $('inVoice').focus(); }
  }
  $('btnMic').addEventListener('click', function () { if (rec && $('btnMic').classList.contains('on')) stopListening(); else { awaitingOk = false; unlockSpeech(); listen(); } });

  /* ---------- foto ---------- */
  function p2(n) { return String(n).padStart(2, '0'); }
  function stampText(t) { return p2(t.d) + '/' + p2(t.mo) + '/' + t.y + ' ' + p2(t.h) + ':' + p2(t.mi); }
  function exifDate(buf) {
    /* lê a data original gravada pela câmera dentro do JPEG */
    try {
      var v = new DataView(buf), n = v.byteLength, i = 2;
      if (v.getUint16(0) !== 0xFFD8) return null;
      while (i + 4 < n) {
        var mk = v.getUint16(i), sz = v.getUint16(i + 2);
        if (mk === 0xFFE1 && v.getUint32(i + 4) === 0x45786966) {
          var T = i + 10, le = v.getUint16(T) === 0x4949;
          var u16 = function (o) { return v.getUint16(T + o, le); }, u32 = function (o) { return v.getUint32(T + o, le); };
          var scan = function (ifd, tag) {
            var c = u16(ifd);
            for (var e = 0; e < c; e++) { var o = ifd + 2 + e * 12; if (u16(o) === tag) return o; }
            return null;
          };
          var str = function (o) {
            var at = u32(o + 8), out = '';
            for (var k = 0; k < 19; k++) out += String.fromCharCode(v.getUint8(T + at + k));
            var m = /^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2})/.exec(out);
            return m && +m[1] > 1990 && +m[2] > 0 ? { y: +m[1], mo: +m[2], d: +m[3], h: +m[4], mi: +m[5] } : null;
          };
          var ifd0 = u32(4), ptr = scan(ifd0, 0x8769), r = null;
          if (ptr !== null) { var ex = scan(u32(ptr + 8), 0x9003); if (ex !== null) r = str(ex); }
          if (!r) { var dt = scan(ifd0, 0x0132); if (dt !== null) r = str(dt); }
          return r;
        }
        if ((mk & 0xFF00) !== 0xFF00) return null;
        i += 2 + sz;
      }
    } catch (e) {}
    return null;
  }
  function photoStamp(file) {
    var fallback = function () {
      var d = new Date(file.lastModified || Date.now());
      return { y: d.getFullYear(), mo: d.getMonth() + 1, d: d.getDate(), h: d.getHours(), mi: d.getMinutes() };
    };
    return file.slice(0, 262144).arrayBuffer().then(function (b) { return exifDate(b) || fallback(); }).catch(fallback);
  }
  /* Mantém a resolução da câmera. Só reduz fotos acima de ~12,5 megapixels, o limite seguro do Safari para a imagem final. */
  var MAX_AREA = 12.6e6;
  function decode(blob, done, fail) {
    var url = URL.createObjectURL(blob), im = new Image();
    im.onload = function () {
      var w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, Math.sqrt(MAX_AREA / (w * h)));
      var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
      var g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); done(c);
    };
    im.onerror = function () { URL.revokeObjectURL(url); fail(); };
    im.src = url;
  }
  function loadFile(file, after) {
    if (!file) return;
    decode(file, function (c) {
      photoStamp(file).then(function (st) {
        snapshot();
        S.img = c; S.src = file; S.W = c.width; S.H = c.height; S.items = []; S.sel = null; S.isSample = false; S.tool = 'arrow';
        S.name = ''; S.info = ''; S.stamp = st; S.fid = null; S.pname = ''; S.alt = null; $('quadro').classList.remove('erro');
        var cx = window.__masFotoCtx; window.__masFotoCtx = null;
        if (cx) { S.project = cx.cli || ''; S.name = cx.amb || ''; }
        $('home').hidden = true;
        fit(); persistPhoto(); persist();
        toast('Foto carregada. Trace a primeira medida.');
        if (after) after();
      });
    }, function () { toast('Não consegui abrir essa imagem. Tente outra foto.'); });
  }
  ['inCam', 'inGal', 'homeCam', 'homeGal'].forEach(function (id) {
    $(id).addEventListener('change', function (e) { loadFile(e.target.files[0]); e.target.value = ''; });
  });

  /* ---------- salvar ---------- */
  function fitText(g, t, max) {
    if (g.measureText(t).width <= max) return t;
    while (t.length > 1 && g.measureText(t + '…').width > max) t = t.slice(0, -1);
    return t + '…';
  }
  function legendBlock(g, entries, maxRows, baseFs, pad, u) {
    /* até maxRows linhas; se passar, abre colunas lado a lado e reduz a letra para caber */
    var n = entries.length; if (!n) return null;
    var rows = Math.min(maxRows, n), cols = Math.ceil(n / rows), gap = 14 * u, mark = 16 * u;
    var colW = (S.W - pad * 2 - gap * (cols - 1)) / cols, fs = baseFs;
    g.font = '300 ' + fs + 'px "Barlow","Helvetica Neue",sans-serif';
    var longest = 0; entries.forEach(function (e) { longest = Math.max(longest, g.measureText(e.text).width); });
    if (longest + mark > colW) fs = Math.max(baseFs * .62, baseFs * (colW - mark) / longest);
    var lh = fs * 1.42;
    return {
      h: rows * lh,
      draw: function (g, top) {
        g.font = '300 ' + fs + 'px "Barlow","Helvetica Neue",sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
        entries.forEach(function (e, i) {
          var x = pad + Math.floor(i / rows) * (colW + gap), y = top + lh * (i % rows + .5);
          g.fillStyle = e.color; g.strokeStyle = e.color;
          if (e.kind === 'draw') {
            g.lineWidth = 1.6 * u; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y);
            g.bezierCurveTo(x + 4 * u, y - 5 * u, x + 7 * u, y + 5 * u, x + 11 * u, y); g.stroke();
          } else { g.beginPath(); g.arc(x + 5 * u, y, 3 * u, 0, 7); g.fill(); }
          g.fillText(fitText(g, e.text, colW - mark), x + mark, y);
        });
      }
    };
  }
  function wrapText(g, text, maxW) {
    var out = [];
    String(text).split('\n').forEach(function (par) {
      var line = '';
      par.split(/\s+/).forEach(function (w) {
        var t = line ? line + ' ' + w : w;
        if (g.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
      });
      out.push(line);
    });
    return out;
  }
  function infoList() { return S.info.split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  function buildExport() {
    /* Letras medidas pela LARGURA da foto: com a imagem na largura da tela do celular, o texto fica com cerca de 11 a 12 px.
       Em cima: nome, ambiente, data e hora. Embaixo: informações, traços e pontos. A foto nunca é coberta. */
    var W = S.W, k = W / 100, pad = 3 * k, u = U();
    var BODY = '"Barlow","Helvetica Neue",sans-serif', COND = '"Barlow Condensed","Arial Narrow",sans-serif';
    var meas = document.createElement('canvas').getContext('2d');

    /* faixa de cima */
    var nameF = 4.4 * k, ambF = 3.5 * k, topH = Math.ceil(pad * .7 * 2 + nameF * 1.12 + ambF * 1.22), altF = 2.8 * k;
    if (S.alt) topH += Math.ceil(altF * 1.35);

    /* faixa de baixo: informações em linhas inteiras, depois traços e pontos em colunas */
    var fs = 3.0 * k, lh = fs * 1.36, mark = 3.4 * k;
    meas.font = '400 ' + fs + 'px ' + BODY;
    var infoLines = [];
    infoList().forEach(function (t) { wrapText(meas, t, W - pad * 2 - mark).forEach(function (l, i) { infoLines.push({ text: l, first: i === 0 }); }); });
    var ents = S.items.filter(function (i) { return i.type === 'draw' && i.text; }).map(function (d) { return { text: d.text, color: d.color, kind: 'draw' }; })
      .concat(S.items.filter(function (i) { return i.type === 'pipe'; }).map(function (p) { return { text: legendOf(p), color: p.color, kind: 'pipe' }; }))
      .concat(S.items.filter(function (i) { return i.type === 'point'; }).map(function (p) { return { text: legendOf(p), color: p.color, kind: 'point' }; }));
    meas.font = '300 ' + fs + 'px ' + BODY;
    var longest = 0; ents.forEach(function (e) { longest = Math.max(longest, meas.measureText(e.text).width); });
    var cols = 1, efs = fs;
    for (var c = 3; c >= 2; c--) {
      var colW = (W - pad * 2 - pad * (c - 1)) / c;
      if (ents.length >= c && longest + mark <= colW / .88) { cols = c; efs = Math.min(fs, fs * (colW - mark) / longest); break; }
    }
    var rows = Math.ceil(ents.length / cols), elh = efs * 1.36, colW1 = (W - pad * 2 - pad * (cols - 1)) / cols;
    var botH = (infoLines.length || ents.length) ? Math.ceil(pad * .7 + infoLines.length * lh + (infoLines.length && ents.length ? lh * .35 : 0) + rows * elh + pad * .7) : 0;

    var total = W * (topH + S.H + botH), ex = Math.min(1, Math.sqrt(16.2e6 / total));
    var cv = document.createElement('canvas');
    cv.width = Math.round(W * ex); cv.height = Math.round((topH + S.H + botH) * ex);
    var g = cv.getContext('2d'); g.scale(ex, ex); g.imageSmoothingQuality = 'high';
    g.fillStyle = '#1b2638'; g.fillRect(0, 0, W, topH + S.H + botH);

    var st = S.stamp || {}, date = p2(st.d) + '/' + p2(st.mo) + '/' + st.y, time = p2(st.h) + ':' + p2(st.mi);
    var y1 = pad * .7 + nameF * .56, y2 = pad * .7 + nameF * 1.12 + ambF * .61;
    g.textBaseline = 'middle'; g.textAlign = 'right';
    g.font = '700 ' + 3.6 * k + 'px ' + COND; g.fillStyle = '#eef2f4'; g.fillText(date, W - pad, y1);
    var dW = g.measureText(date).width;
    g.font = '600 ' + 3.3 * k + 'px ' + COND; g.fillStyle = '#aab8cc'; g.fillText(time, W - pad, y2);
    if (S.alt) { var ad = new Date(S.alt); g.font = '600 ' + altF + 'px ' + COND; g.fillStyle = '#f5c518'; g.fillText('Alterada em ' + p2(ad.getDate()) + '/' + p2(ad.getMonth() + 1) + '/' + ad.getFullYear() + ' ' + p2(ad.getHours()) + ':' + p2(ad.getMinutes()), W - pad, y2 + ambF * .61 + altF * .78); }
    g.textAlign = 'left';
    g.font = '700 ' + nameF + 'px ' + COND; g.fillStyle = '#22d8d0'; g.fillText(fitText(g, S.project.trim(), W - pad * 3 - dW), pad, y1);
    g.font = '500 ' + ambF + 'px ' + BODY; g.fillStyle = '#eef2f4'; g.fillText(fitText(g, S.name.trim() + (S.pname && S.pname.trim() ? ' · ' + S.pname.trim() : ''), W - pad * 3 - dW), pad, y2);

    g.save(); g.translate(0, topH); g.drawImage(S.img, 0, 0, S.W, S.H); drawItems(g); g.restore();

    if (botH) {
      var y = topH + S.H + pad * .7;
      g.font = '400 ' + fs + 'px ' + BODY; g.fillStyle = '#eef2f4';
      infoLines.forEach(function (l) {
        if (l.first) { g.beginPath(); g.arc(pad + 1 * k, y + lh / 2, .55 * k, 0, 7); g.fill(); }
        g.fillText(l.text, pad + mark, y + lh / 2); y += lh;
      });
      if (infoLines.length && ents.length) y += lh * .35;
      g.font = '300 ' + efs + 'px ' + BODY;
      ents.forEach(function (e, i) {
        var x = pad + Math.floor(i / rows) * (colW1 + pad), yy = y + elh * (i % rows + .5);
        g.fillStyle = e.color; g.strokeStyle = e.color;
        if (e.kind === 'pipe') {
          g.lineWidth = 1.1 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + .4 * k, yy); g.lineTo(x + 2.4 * k, yy); g.stroke();
        } else if (e.kind === 'draw') {
          g.lineWidth = .45 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, yy);
          g.bezierCurveTo(x + .8 * k, yy - 1.1 * k, x + 1.6 * k, yy + 1.1 * k, x + 2.4 * k, yy); g.stroke();
        } else { g.beginPath(); g.arc(x + 1.1 * k, yy, .75 * k, 0, 7); g.fill(); }
        g.fillText(fitText(g, e.text, colW1 - mark), x + mark, yy);
      });
    }
    void u;
    return cv;
  }
  $('inProj').addEventListener('input', function () {
    S.project = this.value;
    if (S.project.trim()) $('quadro').classList.remove('erro');
    persist();
  });
  $('inProj').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); $('inName').focus(); } });
  $('inName').addEventListener('input', function () { S.name = this.value; if (S.name.trim()) $('quadro').classList.remove('erro-amb'); persist(); });
  $('inName').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); this.blur(); } });
  $('btnSave').addEventListener('click', function () {
    if (S.isSample) { toast('Tire ou escolha uma foto para salvar.'); return; }
    if (!S.project.trim()) {
      $('quadro').classList.add('erro');
      toast('Preencha o nome do projeto para salvar.');
      $('inProj').focus();
      return;
    }
    if (!S.name.trim()) {
      $('quadro').classList.add('erro-amb');
      toast('Preencha o ambiente para salvar.');
      $('inName').focus();
      return;
    }
    if (window.__masWallMode && window.__masWallMode() && window.__mas3dSave) { window.__mas3dSave(showResult); return; }
    if (window.__masPasta) { window.__masPasta.saveSheet(showResult); return; }
    showResult();
  });
  function showResult() {
    fotoSalva = sigOf();
    var c = buildExport();
    S.sel = null; render();
    $('resImg').src = c.toDataURL('image/jpeg', .95);
    $('toast').hidden = true; $('result').hidden = false;
    resultBlob = null;
    if (c.toBlob) c.toBlob(function (b) { resultBlob = b; }, 'image/jpeg', .95);
  }
  $('resBack').addEventListener('click', function () { $('result').hidden = true; $('resImg').removeAttribute('src'); if (window.__mas3dAfterBack) window.__mas3dAfterBack(); });
  $('resDown').addEventListener('click', function () {
    if (!resultBlob) return;
    var name = window.__masClean(S.project) + '-' + window.__masClean(S.name) + '.jpg';
    if (window.__masNative(name, resultBlob, 'Imagem salva')) return;
    if (!downloads) {
      var file = new File([resultBlob], name, { type: 'image/jpeg' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file] }).catch(function () {});
      } else {
        var a = document.createElement('a'); a.href = URL.createObjectURL(resultBlob); a.download = name;
        document.body.appendChild(a); a.click(); a.remove();
      }
      return;
    }
    downloads.save({ filename: name, data: resultBlob }).then(function () { toast('Imagem salva.'); }).catch(function (err) {
      if (err && err.code === 'declined') return;
      toast('Use o toque longo na imagem para salvar.');
    });
  });
  if (window.claude && window.claude.use) {
    window.claude.use('downloads').then(function (d) { downloads = d; $('resDown').hidden = !d; }).catch(function () {});
  } else {
    $('resDown').hidden = false; $('resDown').textContent = 'Compartilhar ou baixar';
  }

  /* ---------- atalhos falados: "largura total da parede 2550", "pé direito 2600" ---------- */
  function vzNum(raw, unit) {
    var t = raw.replace(/\s/g, '');
    var thou = /^\d{1,3}(\.\d{3})+$/.test(t) && unit !== 'm';
    var n = parseFloat(thou ? t.replace(/\./g, '') : t.replace(',', '.'));
    return isFinite(n) ? n : NaN;
  }
  function vzParse(text) {
    var n = norm(String(text || '')).replace(/[“”"]/g, ' ').replace(/\s+/g, ' ');
    var out = [], KW = [
      { k: 'L', re: /\b(largura|comprimento)\b/g },
      { k: 'H', re: /\b(pe\s*-?\s*direito|pe-direito|altura)\b/g }
    ];
    KW.forEach(function (o) {
      var m; o.re.lastIndex = 0;
      while ((m = o.re.exec(n))) {
        var rest = n.slice(m.index + m[0].length, m.index + m[0].length + 60);
        var mm = /^(?:\s*(?:total|da|de|do|parede|teto|ambiente|e|igual|a|com|ate|o|:|-))*\s*(\d[\d.,]*(?:\s\d{3})*)\s*(milimetros?|mm|centimetros?|cm|metros?|m)?\b(?:\s*e\s*(\d{1,2})\b)?/.exec(rest);
        if (!mm) continue;
        var u = mm[2] ? (/^mi|^mm/.test(mm[2]) ? 'mm' : /^c/.test(mm[2]) ? 'cm' : 'm') : '';
        var v = vzNum(mm[1].replace(/[.,]$/, ''), u);
        if (mm[3] && u === 'm') v = parseFloat(Math.floor(v) + '.' + (mm[3].length === 1 ? '0' + mm[3] : mm[3]));
        if (!isFinite(v) || v <= 0) continue;
        if (!u) u = v >= 300 ? 'mm' : v <= 10 ? 'm' : 'cm';
        out = out.filter(function (x) { return x.k !== o.k; });
        out.push({ k: o.k, v: v, u: u });
      }
    });
    return out;
  }
  function vzText(c) { return (c.u === 'm' ? String(Math.round(c.v * 1000) / 1000).replace('.', ',') : String(Math.round(c.v * 10) / 10).replace('.', ',')) + ' ' + c.u; }
  function vzApply(text) {
    if (S.isSample) { toast('Tire ou escolha uma foto primeiro.'); return 0; }
    var cmds = vzParse(text); if (!cmds.length) return 0;
    snapshot();
    var wm = window.__masWallMode && window.__masWallMode() && window.__masRoles;
    cmds.forEach(function (c) {
      var it = null;
      S.items.forEach(function (i) { if (i.type === 'arrow' && i.vz === c.k) it = i; });
      if (!it) {
        var mx = S.W * .015, my = S.H * .015;
        it = c.k === 'L' ? { id: nextId++, type: 'arrow', x1: mx, y1: S.H * .1, x2: S.W - mx, y2: S.H * .1 }
                         : { id: nextId++, type: 'arrow', x1: S.W * .94, y1: my, x2: S.W * .94, y2: S.H - my };
        it.vz = c.k; S.items.push(it);
      }
      it.text = vzText(c); it.color = COLORS[0].c;
      if (wm) { it.role = c.k; it.color = window.__masRoles.colors[c.k] || it.color; delete it.tag; }
      S.sel = it.id;
    });
    S.tool = 'move'; render(); persist();
    toast(cmds.map(function (c) { return (c.k === 'L' ? 'Largura ' : 'Pé-direito ') + vzText(c); }).join(' · ') + '. Arraste as pontas para ajustar.');
    return cmds.length;
  }
  window.__masVoz = vzApply;
  var vzRec = null;
  function vzStop() { if (vzRec) { try { vzRec.abort(); } catch (e) {} vzRec = null; } $('btnVzMic').classList.remove('on'); }
  function vzListen() {
    var SR2 = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR2) { $('btnVzMic').hidden = true; $('inVz').focus(); return; }
    try {
      vzStop(); vzRec = new SR2(); vzRec.lang = 'pt-BR'; vzRec.interimResults = false; vzRec.maxAlternatives = 1;
      $('btnVzMic').classList.add('on');
      vzRec.onresult = function (ev) { var t = ev.results[ev.resultIndex || 0][0].transcript; $('inVz').value = t; vzGo(); };
      vzRec.onerror = function (ev) { $('btnVzMic').classList.remove('on'); if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed' || ev.error === 'audio-capture') { $('btnVzMic').hidden = true; toast('Use o microfone do teclado para falar.'); $('inVz').focus(); } };
      vzRec.onend = function () { $('btnVzMic').classList.remove('on'); };
      vzRec.start();
    } catch (e) { $('btnVzMic').hidden = true; $('inVz').focus(); }
  }
  function vzClose() { vzStop(); $('vzWrap').hidden = true; if (document.activeElement) document.activeElement.blur(); }
  function vzGo() {
    var t = $('inVz').value.trim(); if (!t) { $('inVz').focus(); return; }
    if (vzApply(t)) { vzClose(); return; }
    $('vzErr').hidden = false;
  }
  $('btnVoz').addEventListener('click', function () {
    if (S.isSample) { toast('Tire ou escolha uma foto primeiro.'); return; }
    S.sel = null; render();
    $('inVz').value = ''; $('vzErr').hidden = true; $('vzWrap').hidden = false; vzListen();
  });
  $('btnVzMic').addEventListener('click', function () { if ($('btnVzMic').classList.contains('on')) vzStop(); else vzListen(); });
  $('vzCancel').addEventListener('click', vzClose);
  $('vzForm').addEventListener('submit', function (e) { e.preventDefault(); vzStop(); vzGo(); });
  [].forEach.call(document.querySelectorAll('#vzEx button'), function (b) { b.addEventListener('click', function () { $('inVz').value = b.textContent; vzStop(); vzGo(); }); });

  /* ---------- rascunho no aparelho ---------- */
  function idb() {
    return new Promise(function (ok, no) {
      try {
        var r = indexedDB.open('trena', 1);
        r.onupgradeneeded = function () { r.result.createObjectStore('s'); };
        r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); };
      } catch (e) { no(e); }
    });
  }
  var pT = null;
  function persistPhoto() {
    if (!S.src) return;
    var blob = S.src;
    idb().then(function (db) { db.transaction('s', 'readwrite').objectStore('s').put(blob, 'photo'); }).catch(function () {});
  }
  function persist() {
    clearTimeout(pT);
    pT = setTimeout(function () {
      if (S.isSample) return;
      var data = { v: 2, items: S.items, unit: S.unit, color: S.color, name: S.name, project: S.project, info: S.info, stamp: S.stamp, fid: S.fid, pname: S.pname, alt: S.alt };
      idb().then(function (db) { db.transaction('s', 'readwrite').objectStore('s').put(data, 'draft'); }).catch(function () {});
    }, 500);
  }
  function restore() {
    idb().then(function (db) {
      var st = db.transaction('s').objectStore('s'), qd = st.get('draft'), qp = st.get('photo');
      qp.onsuccess = function () {
        var d = qd.result; if (!d) return;
        var blob = d.v === 2 ? qp.result : null;
        var apply = function (c) {
          S.img = c; S.src = blob; S.W = c.width; S.H = c.height; S.items = d.items || []; S.unit = d.unit || 'cm'; S.color = d.color || S.color;
          S.name = d.name || ''; S.project = d.project || ''; S.info = d.info || ''; S.stamp = d.stamp || null; S.fid = d.fid || null; S.pname = d.pname || ''; S.alt = d.alt || null; S.isSample = false; S.sel = null; syncHome();
          S.items.forEach(function (i) { if (i.id >= nextId) nextId = i.id + 1; });
          fit();
        };
        if (blob) { decode(blob, apply, function () {}); return; }
        if (!d.photo) return;
        var im = new Image();
        im.onload = function () {
          var c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
          c.getContext('2d').drawImage(im, 0, 0); apply(c);
          if (c.toBlob) c.toBlob(function (b) { if (b && S.img === c) { S.src = b; persistPhoto(); persist(); } }, 'image/jpeg', .95);
        };
        im.src = d.photo;
      };
    }).catch(function () {});
  }

  var tT = null;
  function toast(m) { var t = $('toast'); t.textContent = m; t.hidden = false; t.style.bottom = ($('ptWrap').hidden && $('drWrap').hidden && $('infoWrap').hidden) ? '' : '12px'; clearTimeout(tT); tT = setTimeout(function () { t.hidden = true; }, 2600); }

  function syncHome() {
    $('homeContinue').hidden = S.isSample || !!(S.fid && sigOf() === fotoSalva);
    $('homeSample').hidden = !S.isSample;
  }
  $('homeContinue').addEventListener('click', function () { $('home').hidden = true; fit(); });
  $('homeSample').addEventListener('click', function () { $('home').hidden = true; fit(); });
  var fotoSalva = null;
  function sigOf() { return JSON.stringify([S.items, S.name, S.project, S.pname, S.info]); }
  /* ---------- fotos guardadas na pasta do cliente ---------- */
  window.__masFoto = {
    S: function () { return S; },
    build: function () { return buildExport(); },
    thumb: function (max) { var k = Math.min(1, (max || 420) / Math.max(S.W, S.H)), c = document.createElement('canvas'); c.width = Math.round(S.W * k); c.height = Math.round(S.H * k); var g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.scale(k, k); g.drawImage(S.img, 0, 0, S.W, S.H); var sel = S.sel; S.sel = null; drawItems(g); S.sel = sel; return c.toDataURL('image/jpeg', .8); },
    saved: function () { fotoSalva = sigOf(); },
    clean: function () { return S.isSample || !S.items.length || sigOf() === fotoSalva; },
    open: function (rec, blob, ok) {
      decode(blob, function (c) {
        var st = rec.st || {};
        S.img = c; S.src = blob; S.W = c.width; S.H = c.height; S.items = JSON.parse(JSON.stringify(st.items || [])); S.unit = st.unit || 'cm'; S.color = st.color || S.color;
        S.info = st.info || ''; S.stamp = st.stamp || null; S.project = rec.cliN || ''; S.name = rec.ambN || ''; S.pname = rec.nome || ''; S.fid = rec.id; S.alt = rec.alt || null;
        S.isSample = false; S.sel = null; S.tool = 'move'; undo = [];
        S.items.forEach(function (i) { if (i.id >= nextId) nextId = i.id + 1; });
        $('quadro').classList.remove('erro', 'erro-amb');
        fotoSalva = sigOf(); syncHome(); $('home').hidden = true; fit(); persistPhoto(); persist();
        if (ok) ok();
      }, function () { toast('Não consegui abrir essa foto.'); });
    }
  };
  window.__masSyncHome = function () { syncHome(); };
  document.querySelector('.brand').addEventListener('click', function () {
    var sair = function () { S.sel = null; syncHome(); render(); $('home').hidden = false; var vt = window.__masVolta; window.__masVolta = null; if (vt) vt(); };
    var sig = sigOf();
    if (S.isSample || !S.items.length || sig === fotoSalva || !window.__masAsk) { sair(); return; }
    window.__masAsk('Salvar a foto antes de sair?', 'A foto tem medidas que ainda não foram salvas. Quer salvar agora? (Ela também fica em "Continuar último trabalho".)', [
      ['Salvar a foto', 'primary', function () { $('btnSave').click(); }],
      ['Sair sem salvar', '', function () { fotoSalva = sig; sair(); }]]);
  });
  $('btnHome').addEventListener('click', function () { document.querySelector('.brand').click(); });
  document.querySelector('.brand').style.cursor = 'pointer';
  loadSample();
  fit();
  syncHome();
  restore();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);
  if (window.ResizeObserver) new ResizeObserver(fit).observe(stage); else window.addEventListener('resize', fit);
})();
