/* MAS - Measure: pastas de clientes. Cliente > ambientes > fotos com medidas e ambiente 3D. Tudo fica no aparelho. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function raw(e) { e.setAttribute('data-noi18n', ''); return e; }
  function btn(txt, cls, fn) { var b = el('button', 'btn' + (cls ? ' ' + cls : ''), txt); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b; }
  function nk(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim(); }
  function tidy(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function toast(m) { var t = $('toast'); t.textContent = m; t.hidden = false; t.style.bottom = ''; clearTimeout(toast.h); toast.h = setTimeout(function () { t.hidden = true; }, 2800); }
  function when(ts) { var d = new Date(ts); return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); }
  function plural(n, a, b) { return n + ' ' + (n === 1 ? a : b); }
  var SEM = 'Sem projeto', SEMA = 'Sem ambiente';

  /* ---------- banco no aparelho ---------- */
  var DB = null;
  function db(cb) {
    if (DB) { cb(DB); return; }
    try {
      var rq = indexedDB.open('mas-pastas', 1);
      rq.onupgradeneeded = function () { var d = rq.result; d.createObjectStore('foto', { keyPath: 'id' }); d.createObjectStore('pasta', { keyPath: 'id' }); d.createObjectStore('blob'); };
      rq.onsuccess = function () { DB = rq.result; cb(DB); }; rq.onerror = function () { cb(null); };
    } catch (e) { cb(null); }
  }
  function all(store, cb) { db(function (d) { if (!d) { cb([]); return; } var q = d.transaction(store).objectStore(store).getAll(); q.onsuccess = function () { cb(q.result || []); }; q.onerror = function () { cb([]); }; }); }
  function getBlob(k, cb) { db(function (d) { if (!d) { cb(null); return; } var q = d.transaction('blob').objectStore('blob').get(k); q.onsuccess = function () { cb(q.result || null); }; q.onerror = function () { cb(null); }; }); }
  function write(fn, cb) { db(function (d) { if (!d) { if (cb) cb(false); return; } var tx = d.transaction(['foto', 'pasta', 'blob'], 'readwrite'); fn(tx.objectStore('foto'), tx.objectStore('pasta'), tx.objectStore('blob')); tx.oncomplete = function () { if (cb) cb(true); }; tx.onerror = tx.onabort = function () { toast('Pouco espaço no aparelho para guardar.'); if (cb) cb(false); }; }); }
  function pastaC(cliN) { return { id: 'c|' + nk(cliN), tipo: 'c', cli: nk(cliN), cliN: cliN, data: Date.now() }; }
  function pastaA(cliN, ambN) { return { id: 'a|' + nk(cliN) + '|' + nk(ambN), tipo: 'a', cli: nk(cliN), cliN: cliN, amb: nk(ambN), ambN: ambN, data: Date.now() }; }
  function lib3d() { return window.__mas3d && window.__mas3d.lib; }

  /* tudo junto: clientes > ambientes > fotos e 3D */
  function load(cb) {
    all('foto', function (fotos) {
      all('pasta', function (pastas) {
        var L = lib3d(), go = function (rooms) {
          var C = {};
          var cOf = function (key, nome, ts) {
            var c = C[key]; if (!c) c = C[key] = { key: key, nome: nome, data: 0, ambs: {} };
            if (ts >= c.data) { c.data = ts; if (nome) c.nome = nome; } return c;
          };
          var aOf = function (c, key, nome, ts) {
            var a = c.ambs[key]; if (!a) a = c.ambs[key] = { key: key, nome: nome, data: 0, fotos: [], videos: [], rooms: [] };
            if (ts >= a.data) { a.data = ts; if (nome) a.nome = nome; } return a;
          };
          pastas.forEach(function (p) { var c = cOf(p.cli, p.cliN, p.data); if (p.tipo === 'a') aOf(c, p.amb, p.ambN, p.data); });
          fotos.forEach(function (f) { var c = cOf(f.cli, f.cliN, f.data), a = aOf(c, f.amb, f.ambN, f.data); (f.tipo === 'video' ? a.videos : a.fotos).push(f); });
          rooms.forEach(function (r) {
            var R = r.R || {}, cn = tidy(R.obra), an = tidy(R.ambiente);
            var c = cOf(nk(cn) || '~', cn || SEM, r.data); aOf(c, nk(an) || '~', an || SEMA, r.data).rooms.push(r);
          });
          var list = Object.keys(C).map(function (k) { var c = C[k]; c.lista = Object.keys(c.ambs).map(function (x) { return c.ambs[x]; }).sort(function (a, b) { return b.data - a.data; }); c.lista.forEach(function (a) { a.fotos.sort(function (p, q) { return p.criado - q.criado; }); a.videos.sort(function (p, q) { return p.criado - q.criado; }); }); return c; });
          list.sort(function (a, b) { return b.data - a.data; });
          cb(list);
        };
        if (L) L.all(go); else go([]);
      });
    });
  }

  /* ---------- salvar a foto do editor na pasta ---------- */
  var SUG = ['Parede janela', 'Parede porta', 'Parede pia', 'Parede fundo', 'Parede esquerda', 'Parede direita', 'Teto', 'Piso', 'Detalhe'];
  function modalU(t, b) { return modal(t, b, true); }
  function modal(title, build, userTitle) {
    var w = $('cfSheet'); w.textContent = ''; w.hidden = false;
    var card = el('form', 'sh-card cf-card'); card.addEventListener('submit', function (e) { e.preventDefault(); var p = card.querySelector('.btn.primary'); if (p) p.click(); });
    var h2 = el('h2', '', title); if (userTitle) raw(h2); card.appendChild(h2); build(card, close); w.appendChild(card);
    function close() { w.hidden = true; w.textContent = ''; if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }
    return close;
  }
  function field(card, label, val, ph, list) {
    var f = el('label', 'rm-f'); f.appendChild(el('span', '', label));
    var i = el('input'); i.type = 'text'; i.value = val || ''; i.placeholder = ph || ''; i.autocomplete = 'off'; i.maxLength = 40;
    if (list && list.length) { var id = 'dl' + Math.random().toString(36).slice(2, 8), dl = el('datalist'); dl.id = id; list.forEach(function (x) { var o = el('option'); o.value = x; dl.appendChild(o); }); f.appendChild(dl); i.setAttribute('list', id); }
    f.appendChild(i); card.appendChild(f); return i;
  }
  function row(card) { var r = el('div', 'cf-row'); card.appendChild(r); return r; }
  function uniqueName(fotos, cli, amb, nome, fid) {
    var used = {}; fotos.forEach(function (f) { if (f.cli === cli && f.amb === amb && f.id !== fid) used[nk(f.nome)] = 1; });
    if (!used[nk(nome)]) return nome;
    for (var n = 2; n < 99; n++) if (!used[nk(nome + ' ' + n)]) return nome + ' ' + n;
    return nome + ' ' + Date.now().toString(36);
  }
  function canvasBlob(c, q) { return new Promise(function (ok) { if (c.toBlob) c.toBlob(function (b) { ok(b); }, 'image/jpeg', q); else ok(null); }); }
  function thumbOf(c) { var k = Math.min(1, 360 / c.width), t = document.createElement('canvas'); t.width = Math.round(c.width * k); t.height = Math.round(c.height * k); var g = t.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, t.width, t.height); return t.toDataURL('image/jpeg', .78); }

  function saveSheet(done) {
    var F = window.__masFoto, S = F.S();
    all('foto', function (fotos) {
      load(function (list) {
        var clis = list.filter(function (c) { return c.key !== '~'; }).map(function (c) { return c.nome; });
        var ambsOf = function (cn) { var c = list.filter(function (x) { return x.key === nk(cn); })[0]; return c ? c.lista.filter(function (a) { return a.key !== '~'; }).map(function (a) { return a.nome; }) : []; };
        var close = modal(S.fid ? 'Salvar a foto' : 'Salvar no projeto', function (card, close) {
          card.appendChild(el('p', 'rm-note', 'A foto fica guardada no projeto, dentro do ambiente. Dá para abrir e alterar depois.'));
          var iC = field(card, 'Projeto', S.project, 'Ex.: Família Souza', clis);
          var iA = field(card, 'Ambiente', S.name, 'Ex.: Dormitório casal', ambsOf(S.project));
          iC.addEventListener('change', function () { var l = ambsOf(iC.value), dl = iA.list; if (dl) { dl.textContent = ''; l.forEach(function (x) { var o = el('option'); o.value = x; dl.appendChild(o); }); } });
          var iN = field(card, 'Nome da foto', S.pname, 'Ex.: Parede janela');
          var ch = el('div', 'chips cf-sug'); SUG.forEach(function (s) { var b = btn(s, '', function () { iN.value = s; [].forEach.call(ch.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); }); b.setAttribute('aria-pressed', nk(S.pname) === nk(s) ? 'true' : 'false'); ch.appendChild(b); });
          card.appendChild(ch);
          var go = function (asNew) {
            var cn = tidy(iC.value), an = tidy(iA.value), fn = tidy(iN.value);
            if (!cn) { iC.focus(); toast('Escreva o nome do projeto.'); return; }
            if (!an) { iA.focus(); toast('Escreva o ambiente.'); return; }
            if (!fn) fn = 'Foto ' + (fotos.filter(function (f) { return f.cli === nk(cn) && f.amb === nk(an); }).length + 1);
            var fid = asNew || !S.fid ? 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5) : S.fid;
            fn = uniqueName(fotos, nk(cn), nk(an), fn, fid);
            S.project = cn; S.name = an; S.pname = fn; S.fid = fid;
            if (window.__masRender) window.__masRender();
            close(); toast('Salvando…');
            var old = fotos.filter(function (f) { return f.id === fid; })[0], now = Date.now();
            /* hora de cada medida: a original fica, e a alteração entra embaixo */
            var strip = function (x) { return JSON.stringify(x, function (k, v) { return k === 't0' || k === 't1' ? undefined : v; }); };
            var om = {}; ((old && old.st && old.st.items) || []).forEach(function (o) { om[o.id] = o; });
            S.items.forEach(function (it) {
              var o = om[it.id];
              if (!o) { if (!it.t0) it.t0 = now; return; }
              it.t0 = o.t0 || it.t0 || old.criado;
              if (strip(o) !== strip(it)) it.t1 = now; else if (o.t1) it.t1 = o.t1;
            });
            if (old) { var mudou = strip(old.st.items) !== strip(S.items) || (old.st.info || '') !== (S.info || ''); S.alt = mudou ? now : (old.alt || null); }
            var c = F.build(), th = F.thumb ? F.thumb(420) : thumbOf(c);
            canvasBlob(c, .92).then(function (exp) {
              var rec = { id: fid, cli: nk(cn), cliN: cn, amb: nk(an), ambN: an, nome: fn, data: now, criado: old ? old.criado : now, alt: S.alt || null, thumb: th,
                st: { items: JSON.parse(JSON.stringify(S.items)), unit: S.unit, color: S.color, info: S.info, stamp: S.stamp, W: S.W, H: S.H } };
              write(function (fo, pa, bl) {
                fo.put(rec); pa.put(pastaC(cn)); pa.put(pastaA(cn, an));
                if (S.src) bl.put(S.src, fid); if (exp) bl.put(exp, fid + '/exp');
              }, function (ok) {
                if (!ok) return;
                F.saved();
                afterSave({ kind: 'foto', cliN: cn, ambN: an, nome: fn, alt: !!(old && S.alt === now), result: done });
              });
            });
          };
          var r = row(card);
          r.appendChild(btn('Cancelar', '', close));
          if (S.fid) r.appendChild(btn('Salvar como nova', '', function () { go(true); }));
          r.appendChild(btn('Salvar', 'primary', function () { go(false); }));
        });
        void close;
      });
    });
  }

  /* ---------- início: lista de projetos ---------- */
  var V = { cli: null, q: '' };
  function show() { $('lib').hidden = false; render(); }
  function hide() { $('lib').hidden = true; }
  function goHome() { hide(); $('home').hidden = false; renderHome(); if (window.__masSyncHome) window.__masSyncHome(); }
  function setHead(title, user) { var h = $('libTitle'); h.textContent = title; if (user) h.setAttribute('data-noi18n', ''); else h.removeAttribute('data-noi18n'); }
  var oldBack = $('libBack'), back = oldBack.cloneNode(true); oldBack.parentNode.replaceChild(back, oldBack);
  back.textContent = 'Projetos';
  back.addEventListener('click', goHome);

  function render() {
    load(function (list) {
      var b = $('libBody'); b.textContent = ''; b.scrollTop = 0;
      var c = list.filter(function (x) { return x.key === V.cli; })[0];
      if (!c) { goHome(); return; }
      renderCli(b, c);
    });
  }
  function cnOf(c) { return c.key === '~' ? '' : c.nome; }
  function anOf(a) { return a.key === '~' ? '' : a.nome; }
  function initials(n) { var p = tidy(n).split(' ').filter(Boolean); return ((p[0] || '?')[0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase(); }
  function countOf(c) { var f = 0, r = 0, v = 0; c.lista.forEach(function (a) { f += a.fotos.length; r += a.rooms.length; v += a.videos.length; }); return { a: c.lista.length, f: f, r: r, v: v }; }
  function resumo(c) { var n = countOf(c); return [plural(n.a, 'ambiente', 'ambientes'), plural(n.f, 'foto', 'fotos')].concat(n.v ? [plural(n.v, 'vídeo', 'vídeos')] : []).concat(n.r ? [plural(n.r, 'ambiente 3D', 'ambientes 3D')] : []).join(' · '); }
  function abrirProjeto(key) { V.cli = key; $('home').hidden = true; show(); }

  var homeBusy = false;
  function renderHome() {
    var b = $('homeList'); if (!b || homeBusy) return; homeBusy = true;
    load(function (list) {
      homeBusy = false; b.textContent = '';
      var h = el('div', 'hp-head'); h.appendChild(el('h1', '', 'Projetos')); b.appendChild(h);
      var nb = btn('+ Novo projeto', 'primary hp-new', novoProjeto); b.appendChild(nb);
      barraEspaco(b);
      linhaPlano(b);
      if (list.length > 4) {
        var q = el('input', 'cf-q'); q.type = 'search'; q.placeholder = 'Buscar projeto'; q.value = V.q; q.setAttribute('aria-label', 'Buscar projeto'); b.appendChild(q);
        q.addEventListener('input', function () { V.q = q.value; draw(); });
      }
      var box = el('div', 'cf-list'); b.appendChild(box);
      var draw = function () {
        box.textContent = '';
        var f = nk(V.q), shown = list.filter(function (c) { return !f || nk(c.nome).indexOf(f) >= 0; });
        if (!list.length) { box.appendChild(el('p', 'rm-note', 'Nenhum projeto ainda. Toque em “+ Novo projeto”, dê um nome (por exemplo, o nome do cliente) e vá acrescentando os ambientes enquanto mede.')); return; }
        if (!shown.length) { box.appendChild(el('p', 'rm-note', 'Nenhum projeto com esse nome.')); return; }
        shown.forEach(function (c) {
          var card = el('button', 'cf-cli'); card.type = 'button';
          card.appendChild(raw(el('span', 'cf-av', initials(c.nome))));
          var t = el('span', 'cf-txt'); t.appendChild(raw(el('b', '', c.nome)));
          t.appendChild(el('small', '', resumo(c)));
          t.appendChild(el('small', 'cf-dt', when(c.data))); card.appendChild(t);
          card.appendChild(el('span', 'cf-go', '›'));
          card.addEventListener('click', function () { abrirProjeto(c.key); });
          box.appendChild(card);
        });
      };
      draw();
      if (list.length) b.appendChild(el('p', 'rm-note', window.__masSync && window.__masSync.ativo() ? 'Os projetos ficam neste aparelho e na nuvem da sua conta: entrando com o mesmo e-mail em outro celular, eles aparecem lá.' : 'Os projetos ficam guardados só neste aparelho. Use “Enviar tudo” dentro do projeto para mandar uma cópia.'));
    });
  }
  new MutationObserver(function () { if (!$('home').hidden) renderHome(); }).observe($('home'), { attributes: true, attributeFilter: ['hidden'] });

  var AMBS = ['Cozinha', 'Dormitório casal', 'Dormitório solteiro', 'Banheiro', 'Sala', 'Lavanderia', 'Closet', 'Escritório'];
  function ambChips(card, inp) {
    var ch = el('div', 'chips cf-sug');
    AMBS.forEach(function (s) { ch.appendChild(btn(s, '', function () { inp.value = s; })); });
    card.appendChild(ch);
  }
  function novoProjeto() {
    modal('Novo projeto', function (card, close) {
      var iC = field(card, 'Nome do projeto', '', 'Ex.: Família Souza');
      var iA = field(card, 'Primeiro ambiente', '', 'Ex.: Cozinha'); ambChips(card, iA);
      var r = row(card); r.appendChild(btn('Cancelar', '', close));
      r.appendChild(btn('Criar', 'primary', function () {
        var cn = tidy(iC.value), an = tidy(iA.value); if (!cn) { iC.focus(); toast('Escreva o nome do projeto.'); return; }
        load(function (list) {
          if (list.some(function (c) { return c.key === nk(cn); })) { toast('Já existe um projeto com esse nome: abri ele.'); }
          write(function (fo, pa) { pa.put(pastaC(cn)); if (an) pa.put(pastaA(cn, an)); }, function () { close(); abrirProjeto(nk(cn)); if (an) setTimeout(function () { perguntaAcao(cn, an); }, 250); });
        });
      }));
      setTimeout(function () { iC.focus(); }, 60);
    });
  }

  function renderCli(b, c) {
    setHead(c.nome, true);
    b.appendChild(el('p', 'rm-note cf-sum', resumo(c)));
    barraEspaco(b);
    var acts = el('div', 'cf-acts');
    acts.appendChild(btn('+ Ambiente', 'primary', function () { novoAmb(cnOf(c)); }));
    acts.appendChild(btn('Enviar tudo (.zip)', '', function () { zipCli(c); }));
    acts.appendChild(btn('Mais', '', function () { menuCli(c); }));
    b.appendChild(acts);
    if (!c.lista.length) b.appendChild(el('p', 'rm-note', 'Toque em “+ Ambiente” para criar o primeiro, por exemplo “Cozinha”. Dentro dele você escolhe: medir com foto ou criar o ambiente 3D.'));
    c.lista.forEach(function (a) { b.appendChild(ambCard(c, a)); });
    b.appendChild(btn('Finalizar projeto', 'cf-fim', function () { finalizar(c.nome); }));
  }
  function finalizar(cn) { window.__masVolta = null; goHome(); toast('Projeto ' + cn + ' finalizado. Ele continua na lista para abrir quando quiser.'); }

  var IC_VID = 'r3,6.5,13,11|M16 10.5l5-3v9l-5-3', IC_CAM = 'M4 8h3l1.6-2.2h6.8L17 8h3v11H4z|c12,13.3,3.4', IC_GAL = 'r3.5,5,17,14|M4 17l5-4.5 3.5 3 3-2.5L20 17', IC_CUBE = 'M12 3.5l7.5 4.2v8.6L12 20.5l-7.5-4.2V7.7z|M4.5 7.7L12 12l7.5-4.3M12 12v8.5';
  function ambCard(c, a) {
    var card = el('section', 'cf-amb');
    var h = el('div', 'cf-amb-h'); var tt = el('div'); tt.appendChild(raw(el('h3', '', a.nome)));
    tt.appendChild(el('small', '', plural(a.fotos.length, 'foto', 'fotos') + (a.videos.length ? ' · ' + plural(a.videos.length, 'vídeo', 'vídeos') : '') + (a.rooms.length ? ' · ' + (a.rooms.some(function (r) { return r.paredes > 0; }) ? 'tem 3D' : '3D começado') : ''))); h.appendChild(tt);
    h.appendChild(btn('Mais', 'cf-more', function () { menuAmb(c, a); })); card.appendChild(h);
    if (a.fotos.length || a.rooms.length || a.videos.length) {
      var g = el('div', 'cf-grid');
      a.fotos.forEach(function (f) {
        var t = el('button', 'cf-ph'); t.type = 'button';
        var im = el('img'); im.src = f.thumb || ''; im.alt = f.nome; im.loading = 'lazy'; t.appendChild(im);
        t.appendChild(raw(el('span', '', f.nome)));
        t.addEventListener('click', function () { fotoMenu(c, a, f); });
        g.appendChild(t);
      });
      a.videos.forEach(function (v) {
        var t = el('button', 'cf-ph cf-vid'); t.type = 'button';
        if (v.thumb) { var im = el('img'); im.src = v.thumb; im.alt = v.nome; im.loading = 'lazy'; t.appendChild(im); } else t.appendChild(ico(svg(IC_VID)));
        var pl = el('i', 'cf-play'); pl.appendChild(svg('M9 7.5l8 4.5-8 4.5z')); t.appendChild(pl);
        if (v.dur) t.appendChild(el('em', 'cf-dur', dur(v.dur)));
        t.appendChild(raw(el('span', '', v.nome)));
        t.addEventListener('click', function () { videoMenu(c, a, v); });
        g.appendChild(t);
      });
      a.rooms.forEach(function (r) {
        var t = el('button', 'cf-ph cf-3d'); t.type = 'button';
        if (r.thumb) { var im = el('img'); im.src = r.thumb; im.alt = ''; t.appendChild(im); } else t.appendChild(ico(cube()));
        t.appendChild(el('span', '', 'Ambiente 3D · ' + plural(r.paredes || 0, 'parede', 'paredes')));
        t.addEventListener('click', function () { menu3d(c, a, r); });
        g.appendChild(t);
      });
      card.appendChild(g);
    }
    var ac = el('div', 'cf-acts2');
    var mf = btn('', 'primary', function () { medirFoto(cnOf(c), anOf(a)); }); mf.appendChild(svg(IC_CAM)); mf.appendChild(el('span', '', 'Medir com foto')); ac.appendChild(mf);
    var r0 = a.rooms[0];
    var m3 = btn('', '', function () { if (r0) abrir3d(cnOf(c), anOf(a), r0.id); else criar3d(cnOf(c), anOf(a)); }); m3.appendChild(svg(IC_CUBE)); m3.appendChild(el('span', '', r0 ? 'Abrir ambiente 3D' : 'Criar ambiente 3D')); if (!r0 && !pode('3d')) m3.classList.add('cf-lock'); ac.appendChild(m3);
    var vb = vidBtn('Anexar vídeo', function (f) { anexarVideo(cnOf(c), anOf(a), f); }); vb.className = 'btn' + (pode('video') ? '' : ' cf-lock'); ac.appendChild(vb);
    card.appendChild(ac);
    return card;
  }
  function svg(d) {
    var ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'cf-svg');
    d.split('|').forEach(function (p) {
      var e;
      if (p[0] === 'c') { var v = p.slice(1).split(','); e = document.createElementNS(ns, 'circle'); e.setAttribute('cx', v[0]); e.setAttribute('cy', v[1]); e.setAttribute('r', v[2]); }
      else if (p[0] === 'r') { var w = p.slice(1).split(','); e = document.createElementNS(ns, 'rect'); e.setAttribute('x', w[0]); e.setAttribute('y', w[1]); e.setAttribute('width', w[2]); e.setAttribute('height', w[3]); e.setAttribute('rx', 2); }
      else { e = document.createElementNS(ns, 'path'); e.setAttribute('d', p); }
      s.appendChild(e);
    });
    return s;
  }
  function ico(s) { var d = el('div', 'cf-ic'); d.appendChild(s); return d; }
  function cube() { return svg(IC_CUBE); }

  /* volta para o projeto quando sair da foto ou do 3D */
  function voltarAqui(cn, depois) { var k = nk(cn) || '~'; window.__masVolta = function () { V.cli = k; $('home').hidden = true; show(); if (depois) setTimeout(depois, 200); }; }

  /* medir com foto: câmera ou galeria */
  function fileBtn(label, icon, cam, onFile, accept) {
    var t = el('label', 'btn cf-big' + (cam ? ' primary' : '')), i = el('input'); i.type = 'file'; i.accept = accept || 'image/*'; if (cam) i.setAttribute('capture', 'environment');
    t.appendChild(i); t.appendChild(svg(icon)); t.appendChild(el('span', '', label));
    i.addEventListener('change', function () { var f = i.files[0]; i.value = ''; if (f) onFile(f); });
    return t;
  }
  function comFoto(cn, an, f) {
    var go = function () {
      window.__masFotoCtx = { cli: cn, amb: an };
      voltarAqui(cn);
      window.__masLoadPhoto(f, function () { hide(); $('home').hidden = true; });
    };
    if (window.__masFoto && !window.__masFoto.clean() && window.__masAsk) window.__masAsk('Trocar a foto do editor?', 'A foto aberta no editor tem medidas que não foram salvas. Se continuar, elas se perdem.', [['Continuar', 'primary', go]]);
    else go();
  }
  function botoesFoto(col, cn, an, close) {
    col.appendChild(fileBtn('Tirar foto', IC_CAM, true, function (f) { close(); comFoto(cn, an, f); }));
    col.appendChild(fileBtn('Escolher da galeria', IC_GAL, false, function (f) { close(); comFoto(cn, an, f); }));
  }
  function medirFoto(cn, an) {
    modal('Medir com foto', function (card, close) {
      var p = raw(el('p', 'cf-path')); p.appendChild(el('b', '', cn)); p.appendChild(document.createTextNode(' › ' + an)); card.appendChild(p);
      var col = el('div', 'cf-col'); card.appendChild(col); botoesFoto(col, cn, an, close);
      col.appendChild(btn('Cancelar', '', close));
    });
  }
  function criar3d(cn, an) { if (!pode('3d')) { bloqueado('3d'); return; } var L = lib3d(); if (!L) return; voltarAqui(cn, function () { afterSave({ kind: '3d', cliN: cn, ambN: an }); }); hide(); $('home').hidden = true; L.novo(cn, an); }
  function abrir3d(cn, an, id) { var L = lib3d(); if (!L) return; voltarAqui(cn, function () { afterSave({ kind: '3d', cliN: cn, ambN: an }); }); hide(); $('home').hidden = true; L.open(id); }


  /* ---------- planos: Free, Standard, Plus e Premium ---------- */
  var PLANOS = {
    free: { nome: 'Free', preco: 'Grátis', nuvem: 'Sem nuvem', usuarios: 1, pode: { '3d': false, video: false } },
    standard: { nome: 'Standard', preco: 'R$ 39,90/mês', nuvem: '5 GB na nuvem', usuarios: 2, pode: { '3d': true, video: true } },
    plus: { nome: 'Plus', preco: 'R$ 59,90/mês', nuvem: '10 GB na nuvem', usuarios: 5, pode: { '3d': true, video: true } },
    premium: { nome: 'Premium', preco: 'R$ 99,90/mês', nuvem: '20 GB na nuvem', usuarios: 10, pode: { '3d': true, video: true } }
  };
  /* o plano vem da conta na nuvem (js/nuvem.js); sem conta, Free */
  function planoId() { var c = window.__masConta, v = c && c.plano; if (!v) { try { v = localStorage.getItem('mas.plano'); } catch (e) {} } return PLANOS[v] ? v : 'free'; }
  document.addEventListener('mas:conta', function () { try { renderHome(); if (!$('lib').hidden) render(); } catch (e) {} });
  document.addEventListener('mas:sync', function (e) { try { if (e.detail && e.detail.mudou) { renderHome(); if (!$('lib').hidden) render(); } else { [].forEach.call(document.querySelectorAll('.cf-st'), function (x) { var p = x.parentNode, n = barraEspaco(document.createElement('div')); p.replaceChild(n, x); }); } } catch (x) {} });
  function plano() { return PLANOS[planoId()]; }
  function pode(f) { return plano().pode[f] !== false; }
  window.__masPlano = { id: planoId, pode: pode };
  function vidBtn(label, onFile, close) {
    if (pode('video')) return fileBtn(label, IC_VID, false, onFile, 'video/*');
    var b = btn('', 'cf-big cf-lock', function () { if (close) close(); bloqueado('video'); }); b.appendChild(svg(IC_VID)); b.appendChild(el('span', '', label)); return b;
  }
  function bloqueado(f) {
    modal(f === '3d' ? 'Ambiente 3D' : 'Vídeos da obra', function (card, close) {
      card.appendChild(el('p', 'rm-note', (f === '3d' ? 'Montar o ambiente 3D (também por voz) e gerar o arquivo .dae' : 'Gravar e anexar vídeos da obra em cada ambiente') + ' faz parte dos planos Standard, Plus e Premium. No ' + plano().nome + ' você continua medindo com foto à vontade.'));
      var x = el('div', 'cf-col'); card.appendChild(x);
      x.appendChild(btn('Ver os planos', 'primary', function () { close(); verPlanos(); }));
      x.appendChild(btn('Agora não', '', close));
    });
  }
  function linhaPlano(b) {
    var w = el('button', 'cf-plano'); w.type = 'button';
    var c = window.__masConta;
    w.appendChild(el('span', '', 'Seu plano')); w.appendChild(el('b', '', plano().nome)); w.appendChild(el('em', '', 'Ver planos ›'));
    if (c) { var t = c.email || ''; if (c.status === 'teste' && c.teste_ate) t += ' · teste grátis até ' + new Date(c.teste_ate).toLocaleDateString('pt-BR'); if (c.papel === 'membro') t += ' · equipe de ' + (c.nome || 'outra conta'); var sm = el('small', '', t); sm.setAttribute('data-noi18n', ''); w.appendChild(sm); }
    w.addEventListener('click', verPlanos); b.appendChild(w);
  }
  function verPlanos() {
    modal('Planos', function (card, close) {
      card.appendChild(el('p', 'rm-note', 'Plano anual: pague 11 meses e use 12. Planos pagos com 7 dias grátis, cancele quando quiser.'));
      var atual = planoId(), conta = window.__masConta;
      Object.keys(PLANOS).forEach(function (k) {
        var p = PLANOS[k], box = el('div', 'cf-pl' + (k === atual ? ' on' : ''));
        var h = el('div', 'cf-pl-h'); h.appendChild(el('b', '', p.nome)); h.appendChild(el('span', '', p.preco)); box.appendChild(h);
        box.appendChild(el('small', '', p.nuvem + ' · ' + plural(p.usuarios, 'usuário', 'usuários') + ' · ' + (p.pode['3d'] ? 'todas as funções' : 'sem 3D e sem vídeos')));
        if (k === atual) box.appendChild(el('em', '', 'Plano atual'));
        else if (conta && conta.admin) box.appendChild(btn('Usar este plano (administrador)', '', function () {
          window.__masNuvem.rpc('admin_mudar', { p_conta: conta.conta, p_plano: k, p_status: 'ativo', p_dias: 30 })
            .then(function () { return window.__masNuvem.atualizar(); })
            .then(function () { close(); toast('Plano ' + p.nome + ' ativado na sua conta.'); }, function (er) { toast(er.message); });
        }));
        card.appendChild(box);
      });
      card.appendChild(el('p', 'rm-note', conta && conta.admin ? 'Você é administrador: pode trocar o plano da sua conta para testar.' : 'A assinatura pelo app chega em breve. Por enquanto, para mudar de plano, fale com a MAS Soluções.'));
      card.appendChild(btn('Fechar', '', close));
    });
  }
  /* ---------- vídeos da obra ---------- */
  function dur(s) { s = Math.round(s || 0); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function tam(n) { var G = 1073741824; if (n >= G) return String(+(n / G).toFixed(1)).replace('.', ',') + ' GB'; if (n >= 1048576) return Math.round(n / 1048576) + ' MB'; return n > 0 ? Math.max(1, Math.round(n / 1024)) + ' KB' : '0 MB'; }
  function mb(n) { return n >= 1e9 ? (n / 1e9).toFixed(1).replace('.', ',') + ' GB' : Math.max(1, Math.round(n / 1e6)) + ' MB'; }
  function videoInfo(blob) {
    return new Promise(function (ok) {
      var v = document.createElement('video'), u = URL.createObjectURL(blob), fim = false;
      var done = function (r) { if (fim) return; fim = true; clearTimeout(t); try { v.removeAttribute('src'); v.load(); } catch (e) {} URL.revokeObjectURL(u); ok(r); };
      var t = setTimeout(function () { done({ thumb: '', dur: isFinite(v.duration) ? v.duration : 0 }); }, 9000);
      v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
      v.onloadedmetadata = function () { var d = isFinite(v.duration) ? v.duration : 2; try { v.currentTime = Math.min(1, d / 3); } catch (e) { done({ thumb: '', dur: d }); } };
      v.onseeked = function () {
        try {
          var k = Math.min(1, 360 / Math.max(v.videoWidth, v.videoHeight)), c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(v.videoWidth * k)); c.height = Math.max(1, Math.round(v.videoHeight * k));
          c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
          done({ thumb: c.toDataURL('image/jpeg', .75), dur: isFinite(v.duration) ? v.duration : 0 });
        } catch (e) { done({ thumb: '', dur: isFinite(v.duration) ? v.duration : 0 }); }
      };
      v.onerror = function () { done({ thumb: '', dur: 0 }); };
      v.src = u;
    });
  }
  function anexarVideo(cn, an, file) {
    if (!cn || !an) { toast('Escolha o projeto e o ambiente antes.'); return; }
    espaco(function (st) {
      if (st && file.size > st.livre * .9) { toast('Não cabe: o vídeo tem ' + mb(file.size) + ' e sobram ' + mb(st.livre) + ' no aparelho.'); return; }
      all('foto', function (fotos) {
        var n = fotos.filter(function (f) { return f.tipo === 'video' && f.cli === nk(cn) && f.amb === nk(an); }).length + 1;
        modal('Anexar vídeo', function (card, close) {
          var p = raw(el('p', 'cf-path')); p.appendChild(el('b', '', cn)); p.appendChild(document.createTextNode(' › ' + an)); card.appendChild(p);
          card.appendChild(el('p', 'rm-note', 'Tamanho: ' + mb(file.size) + (st ? ' · depois de salvar sobram cerca de ' + mb(Math.max(0, st.livre - file.size)) : '')));
          var iN = field(card, 'Nome do vídeo', 'Vídeo ' + n, 'Ex.: Visão geral da obra');
          var ch = el('div', 'chips cf-sug'); ['Visão geral', 'Parede hidráulica', 'Elétrica', 'Teto', 'Piso', 'Acesso e entrada'].forEach(function (s) { ch.appendChild(btn(s, '', function () { iN.value = s; })); }); card.appendChild(ch);
          var r = row(card); r.appendChild(btn('Cancelar', '', close));
          r.appendChild(btn('Salvar', 'primary', function () {
            var nome = tidy(iN.value) || 'Vídeo ' + n; close(); toast('Guardando o vídeo…');
            videoInfo(file).then(function (inf) {
              var id = 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), now = Date.now();
              nome = uniqueName(fotos, nk(cn), nk(an), nome, id);
              var rec = { id: id, tipo: 'video', cli: nk(cn), cliN: cn, amb: nk(an), ambN: an, nome: nome, data: now, criado: now, thumb: inf.thumb, dur: inf.dur, size: file.size, type: file.type || 'video/mp4', arq: file.name || '' };
              write(function (fo, pa, bl) { fo.put(rec); pa.put(pastaC(cn)); pa.put(pastaA(cn, an)); bl.put(file, id); }, function (ok) {
                if (!ok) return;
                V.cli = nk(cn); $('home').hidden = true; show();
                afterSave({ kind: 'video', cliN: cn, ambN: an, nome: nome });
              });
            });
          }));
        }, true);
      });
    });
  }
  function videoMenu(c, a, v) {
    modalU(v.nome, function (card, close) {
      card.appendChild(raw(el('p', 'rm-note', c.nome + ' › ' + a.nome + ' · ' + when(v.data) + (v.size ? ' · ' + mb(v.size) : '') + (v.dur ? ' · ' + dur(v.dur) : ''))));
      var pv = el('video', 'cf-pv'); pv.controls = true; pv.playsInline = true; pv.setAttribute('playsinline', ''); pv.preload = 'metadata'; if (v.thumb) pv.poster = v.thumb; card.appendChild(pv);
      var url = null;
      getBlob(v.id, function (b) { if (b) { url = URL.createObjectURL(b); pv.src = url; } else card.appendChild(el('p', 'rm-note', 'O arquivo do vídeo não está mais no aparelho.')); });
      var fecha = function () { try { pv.pause(); } catch (e) {} if (url) URL.revokeObjectURL(url); close(); };
      var x = el('div', 'cf-col'); card.appendChild(x);
      x.appendChild(btn('Enviar o vídeo', 'primary', function () { getBlob(v.id, function (b) { if (b) entregar(b, nomeArq(c.nome, a.nome, v.nome) + '.' + ((/\.(\w{2,4})$/.exec(v.arq || '') || [0, /quicktime/.test(v.type || '') ? 'mov' : 'mp4'])[1]), v.type || 'video/mp4', 'Vídeo salvo'); }); }));
      x.appendChild(btn('Renomear ou mudar de ambiente', '', function () { fecha(); renomearFoto(c, a, v); }));
      x.appendChild(btn('Apagar', 'cf-del', function () {
        fecha();
        window.__masAsk('Apagar “' + v.nome + '”?', 'O vídeo sai deste aparelho e libera ' + (v.size ? mb(v.size) : 'o espaço') + '. Não dá para desfazer.', [['Apagar', 'primary', function () {
          write(function (fo, pa, bl) { fo.delete(v.id); bl.delete(v.id); }, function () { render(); });
        }]]);
      }));
      x.appendChild(btn('Fechar', '', fecha));
    });
  }

  /* ---------- armazenamento: quanto ainda cabe no aparelho ---------- */
  var pediuPersist = false;
  function espaco(cb) {
    try {
      if (!pediuPersist && navigator.storage && navigator.storage.persist) { pediuPersist = true; navigator.storage.persist().catch(function () {}); }
      if (!navigator.storage || !navigator.storage.estimate) { cb(null); return; }
      navigator.storage.estimate().then(function (e) {
        var q = e.quota || 0, u = e.usage || 0; if (!q) { cb(null); return; }
        cb({ total: q, usado: u, livre: Math.max(0, q - u), pct: Math.max(0, Math.min(100, Math.round((q - u) / q * 100))) });
      }).catch(function () { cb(null); });
    } catch (e) { cb(null); }
  }
  function barraEspaco(parent) {
    var w = el('div', 'cf-st'); parent.appendChild(w);
    var top = el('div', 'cf-st-t'), b = el('div', 'cf-st-b'), f = el('i'); b.appendChild(f);
    var c = window.__masConta, S = window.__masSync, nuvem = S && S.ativo() && c && c.limite_bytes > 0;
    top.appendChild(el('span', '', nuvem ? 'Nuvem' : 'Armazenamento')); var val = el('b', '', '…'); top.appendChild(val);
    w.appendChild(top); w.appendChild(b);
    var sub = el('small', '', ''); w.appendChild(sub);
    if (nuvem) {
      var u = Number(c.uso_bytes) || 0, L = Number(c.limite_bytes), pct = Math.min(100, Math.round(u / L * 100)), y = S.status();
      val.textContent = tam(u) + ' de ' + tam(L);
      f.style.width = Math.max(u > 0 ? 2 : 0, pct) + '%';
      w.classList.toggle('pouco', pct > 85);
      var t = y.rodando ? 'Sincronizando…' : y.erro ? y.erro : y.cheio && pct >= 95 ? 'A nuvem do plano está cheia: o que é novo fica só neste aparelho. Mude de plano para ter mais espaço.' : y.cheio ? 'A nuvem recusou o envio agora. Toque em Sair e entre de novo; se continuar, fale com a MAS Soluções.' : y.quando ? 'Tudo salvo na nuvem às ' + new Date(y.quando).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + '.' : 'Seus projetos vão para a nuvem automaticamente.';
      if (y.grandes) t += ' ' + plural(y.grandes, 'arquivo grande demais ficou', 'arquivos grandes demais ficaram') + ' só neste aparelho.';
      sub.textContent = t;
      if (!y.rodando) { var bt = el('button', 'cf-st-go', 'Sincronizar agora'); bt.type = 'button'; bt.addEventListener('click', function () { S.agora(); }); w.appendChild(bt); }
      return w;
    }
    espaco(function (st) {
      if (!st) { val.textContent = 'não informado'; sub.textContent = 'Este aparelho não informa o espaço livre.'; f.style.width = '0'; return; }
      val.textContent = st.pct + '% disponível';
      f.style.width = (100 - st.pct) + '%';
      w.classList.toggle('pouco', st.pct < 15);
      sub.textContent = mb(st.livre) + ' livres neste aparelho' + (planoId() === 'free' ? ' · o plano Free não tem nuvem' : '');
    });
    return w;
  }

  /* depois de criar um ambiente: o que vai fazer nele */
  function perguntaAcao(cn, an) {
    modal('O que vai fazer em ' + an + '?', function (card, close) {
      var p = raw(el('p', 'cf-path')); p.appendChild(el('b', '', cn)); p.appendChild(document.createTextNode(' › ' + an)); card.appendChild(p);
      var col = el('div', 'cf-col'); card.appendChild(col);
      col.appendChild(el('p', 'rm-note', 'Medir com foto'));
      botoesFoto(col, cn, an, close);
      col.appendChild(vidBtn('Anexar vídeo da obra', function (f) { close(); anexarVideo(cn, an, f); }, close));
      col.appendChild(el('p', 'rm-note', 'Ou monte a planta e as paredes'));
      var b3 = btn('', 'cf-big', function () { close(); criar3d(cn, an); }); b3.appendChild(svg(IC_CUBE)); b3.appendChild(el('span', '', 'Criar ambiente 3D')); if (!pode('3d')) b3.classList.add('cf-lock'); col.appendChild(b3);
      col.appendChild(btn('Depois', '', close));
    }, true);
  }

  /* depois de salvar: mais neste ambiente, outro ambiente ou finalizar */
  function afterSave(o) {
    $('toast').hidden = true;
    window.__masVolta = null; if (o.kind === 'foto') voltarAqui(o.cliN);
    var key = nk(o.cliN) || '~';
    var sair = function () { $('home').hidden = true; };
    modal(o.kind === 'foto' ? (o.alt ? 'Alteração salva' : 'Foto salva') : o.kind === 'video' ? 'Vídeo anexado' : 'Ambiente 3D salvo', function (card, close) {
      var p = raw(el('p', 'cf-path')); p.appendChild(el('b', '', o.cliN || SEM)); p.appendChild(document.createTextNode(' › ' + (o.ambN || SEMA) + (o.nome ? ' › ' + o.nome : ''))); card.appendChild(p);
      if (o.alt) card.appendChild(el('p', 'rm-note', 'A hora da alteração fica gravada embaixo da hora original da foto.'));
      var col = el('div', 'cf-col'); card.appendChild(col);
      col.appendChild(el('p', 'rm-note', 'E agora?'));
      var mf = btn('', 'primary cf-big', function () { close(); medirFoto(o.cliN, o.ambN); }); mf.appendChild(svg(IC_CAM)); mf.appendChild(el('span', '', (o.kind === 'foto' ? 'Mais uma foto em ' : 'Medir com foto em ') + o.ambN)); col.appendChild(mf);
      col.appendChild(vidBtn('Anexar vídeo em ' + o.ambN, function (f) { close(); anexarVideo(o.cliN, o.ambN, f); }, close));
      col.appendChild(btn('Acrescentar ambiente em ' + o.cliN, 'cf-big', function () { close(); V.cli = key; sair(); show(); novoAmb(o.cliN); }));
      if (o.kind === 'foto' && o.result) col.appendChild(btn('Ver e enviar a imagem', '', function () { close(); o.result(); }));
      col.appendChild(btn('Voltar ao projeto', '', function () { close(); V.cli = key; sair(); show(); }));
      col.appendChild(btn('Finalizar projeto', '', function () { close(); finalizar(o.cliN); }));
    }, true);
  }

  function fotoMenu(c, a, f) {
    modalU(f.nome, function (card, close) {
      card.appendChild(raw(el('p', 'rm-note', c.nome + ' › ' + a.nome + ' · ' + when(f.data))));
      var pv = el('img', 'cf-pv'); pv.alt = f.nome; pv.src = f.thumb || ''; card.appendChild(pv);
      getBlob(f.id + '/exp', function (b) { if (b) pv.src = URL.createObjectURL(b); });
      var r = el('div', 'cf-col'); card.appendChild(r);
      r.appendChild(btn('Abrir e alterar', 'primary', function () { close(); abrirFoto(c, f); }));
      r.appendChild(btn('Enviar a imagem', '', function () { getBlob(f.id + '/exp', function (b) { if (!b) { toast('Abra a foto e salve de novo para gerar a imagem.'); return; } entregar(b, nomeArq(c.nome, a.nome, f.nome) + '.jpg', 'image/jpeg', 'Imagem salva'); }); }));
      r.appendChild(btn('Renomear ou mudar de ambiente', '', function () { close(); renomearFoto(c, a, f); }));
      r.appendChild(btn('Apagar', 'cf-del', function () {
        close();
        window.__masAsk('Apagar “' + f.nome + '”?', 'A foto e as medidas saem deste aparelho. Não dá para desfazer.', [['Apagar', 'primary', function () {
          write(function (fo, pa, bl) { fo.delete(f.id); bl.delete(f.id); bl.delete(f.id + '/exp'); }, function () { render(); });
        }]]);
      }));
      r.appendChild(btn('Fechar', '', close));
    });
  }
  function abrirFoto(c, f) {
    var go = function () {
      getBlob(f.id, function (blob) {
        if (!blob) { toast('A foto original não está mais no aparelho.'); return; }
        voltarAqui(cnOf(c));
        window.__masFoto.open(f, blob, function () { hide(); toast('Foto aberta. Altere e toque em Salvar.'); });
      });
    };
    var F = window.__masFoto;
    if (F && !F.clean() && F.S().fid !== f.id && window.__masAsk) window.__masAsk('Abrir outra foto?', 'A foto aberta no editor tem medidas que não foram salvas. Se continuar, elas se perdem.', [['Abrir', 'primary', go]]);
    else go();
  }
  function renomearFoto(c, a, f) {
    load(function (list) {
      var cc = list.filter(function (x) { return x.key === c.key; })[0] || c;
      modal(f.tipo === 'video' ? 'Renomear vídeo' : 'Renomear foto', function (card, close) {
        var iN = field(card, f.tipo === 'video' ? 'Nome do vídeo' : 'Nome da foto', f.nome, f.tipo === 'video' ? 'Ex.: Visão geral' : 'Ex.: Parede janela');
        var iA = field(card, 'Ambiente', a.nome, '', cc.lista.map(function (x) { return x.nome; }));
        var r = row(card); r.appendChild(btn('Cancelar', '', close));
        r.appendChild(btn('Salvar', 'primary', function () {
          var nn = tidy(iN.value), an = tidy(iA.value); if (!nn || !an) return;
          all('foto', function (fotos) {
            f.nome = uniqueName(fotos, f.cli, nk(an), nn, f.id); f.amb = nk(an); f.ambN = an; f.data = Date.now();
            write(function (fo, pa) { fo.put(f); pa.put(pastaA(f.cliN, an)); }, function () { close(); syncEditor(f); render(); });
          });
        }));
      });
    });
  }
  function syncEditor(f) { var F = window.__masFoto; if (!F) return; var S = F.S(); if (S.fid === f.id) { S.project = f.cliN; S.name = f.ambN; S.pname = f.nome; if (window.__masRender) window.__masRender(); } }

  function menu3d(c, a, r) {
    modal('Ambiente 3D', function (card, close) {
      card.appendChild(el('p', 'rm-note', c.nome + ' › ' + a.nome + ' · ' + plural(r.paredes || 0, 'parede', 'paredes') + ' · ' + when(r.data)));
      var x = el('div', 'cf-col'); card.appendChild(x);
      x.appendChild(btn('Abrir o ambiente 3D', 'primary', function () { close(); abrir3d(cnOf(c), anOf(a), r.id); }));
      x.appendChild(btn('Apagar o 3D', 'cf-del', function () {
        close(); window.__masAsk('Apagar o ambiente 3D?', 'A planta, as paredes e as fotos das paredes saem deste aparelho. As fotos com medidas continuam.', [['Apagar', 'primary', function () { lib3d().del(r.id, render); }]]);
      }));
      x.appendChild(btn('Fechar', '', close));
    });
  }

  function novoAmb(cn) {
    modal('Novo ambiente em ' + cn, function (card, close) {
      var iA = field(card, 'Ambiente', '', 'Ex.: Banheiro'); ambChips(card, iA);
      var r = row(card); r.appendChild(btn('Cancelar', '', close));
      r.appendChild(btn('Criar', 'primary', function () {
        var an = tidy(iA.value); if (!an) { iA.focus(); return; }
        write(function (fo, pa) { pa.put(pastaC(cn)); pa.put(pastaA(cn, an)); }, function () { close(); render(); setTimeout(function () { perguntaAcao(cn, an); }, 250); });
      }));
      setTimeout(function () { iA.focus(); }, 60);
    }, true);
  }

  /* renomear e apagar: cliente e ambiente (fotos, pastas e 3D juntos) */
  function mudar(filtro, novoCli, novoAmb, cb) {
    var L = lib3d();
    all('foto', function (fotos) {
      all('pasta', function (pastas) {
        write(function (fo, pa) {
          fotos.filter(filtro.foto).forEach(function (f) { if (novoCli) { f.cli = nk(novoCli); f.cliN = novoCli; } if (novoAmb) { f.amb = nk(novoAmb); f.ambN = novoAmb; } fo.put(f); syncEditor(f); });
          pastas.filter(filtro.pasta).forEach(function (p) {
            pa.delete(p.id);
            var cn = novoCli || p.cliN;
            if (p.tipo === 'c') pa.put(pastaC(cn)); else pa.put(pastaA(cn, novoAmb || p.ambN));
          });
        }, function () {
          if (!L) { cb(); return; }
          L.all(function (rooms) {
            var todo = rooms.filter(filtro.room), i = 0;
            var next = function () { if (i >= todo.length) { cb(); return; } var r = todo[i++]; L.rename(r.id, novoCli || r.R.obra, novoAmb || r.R.ambiente, next); };
            next();
          });
        });
      });
    });
  }
  function apagar(filtro, cb) {
    var L = lib3d();
    all('foto', function (fotos) {
      all('pasta', function (pastas) {
        write(function (fo, pa, bl) {
          fotos.filter(filtro.foto).forEach(function (f) { fo.delete(f.id); bl.delete(f.id); bl.delete(f.id + '/exp'); });
          pastas.filter(filtro.pasta).forEach(function (p) { pa.delete(p.id); });
        }, function () {
          if (!L) { cb(); return; }
          L.all(function (rooms) { var todo = rooms.filter(filtro.room), i = 0; var next = function () { if (i >= todo.length) { cb(); return; } L.del(todo[i++].id, next); }; next(); });
        });
      });
    });
  }
  function fCli(c) { return { foto: function (f) { return f.cli === c.key; }, pasta: function (p) { return p.cli === c.key; }, room: function (r) { return (nk(r.R && r.R.obra) || '~') === c.key; } }; }
  function fAmb(c, a) { return { foto: function (f) { return f.cli === c.key && f.amb === a.key; }, pasta: function (p) { return p.tipo === 'a' && p.cli === c.key && p.amb === a.key; }, room: function (r) { return (nk(r.R && r.R.obra) || '~') === c.key && (nk(r.R && r.R.ambiente) || '~') === a.key; } }; }

  function menuCli(c) {
    modalU(c.nome, function (card, close) {
      var x = el('div', 'cf-col'); card.appendChild(x);
      x.appendChild(btn('Renomear projeto', '', function () {
        close();
        modal('Renomear projeto', function (card2, close2) {
          var i = field(card2, 'Nome do projeto', c.key === '~' ? '' : c.nome, 'Ex.: Família Souza');
          var r = row(card2); r.appendChild(btn('Cancelar', '', close2));
          r.appendChild(btn('Salvar', 'primary', function () { var nn = tidy(i.value); if (!nn) return; close2(); mudar(fCli(c), nn, null, function () { V.cli = nk(nn); render(); toast('Projeto renomeado.'); }); }));
        });
      }));
      x.appendChild(btn('Apagar projeto', 'cf-del', function () {
        close();
        window.__masAsk('Apagar ' + c.nome + '?', 'Todos os ambientes, fotos e ambientes 3D deste projeto saem do aparelho. Não dá para desfazer. Envie o .zip antes, se quiser guardar uma cópia.', [['Apagar tudo', 'primary', function () { apagar(fCli(c), function () { goHome(); toast('Projeto apagado.'); }); }]]);
      }));
      x.appendChild(btn('Fechar', '', close));
    });
  }
  function menuAmb(c, a) {
    modalU(a.nome, function (card, close) {
      var x = el('div', 'cf-col'); card.appendChild(x);
      x.appendChild(btn('Renomear ambiente', '', function () {
        close();
        modal('Renomear ambiente', function (card2, close2) {
          var i = field(card2, 'Ambiente', a.key === '~' ? '' : a.nome, 'Ex.: Banheiro');
          var r = row(card2); r.appendChild(btn('Cancelar', '', close2));
          r.appendChild(btn('Salvar', 'primary', function () { var nn = tidy(i.value); if (!nn) return; close2(); mudar(fAmb(c, a), c.key === '~' ? null : c.nome, nn, function () { render(); toast('Ambiente renomeado.'); }); }));
        });
      }));
      x.appendChild(btn('Apagar ambiente', 'cf-del', function () {
        close();
        window.__masAsk('Apagar ' + a.nome + '?', 'As fotos e o ambiente 3D deste ambiente saem do aparelho. Não dá para desfazer.', [['Apagar', 'primary', function () { apagar(fAmb(c, a), function () { render(); toast('Ambiente apagado.'); }); }]]);
      }));
      x.appendChild(btn('Fechar', '', close));
    });
  }

  /* ---------- enviar: um .zip com as pastas do cliente ---------- */
  function nomeArq() { return [].slice.call(arguments).map(function (x) { return window.__masClean(x); }).filter(Boolean).join('-'); }
  var dlCap = null;
  if (window.claude && window.claude.use) window.claude.use('downloads').then(function (d) { dlCap = d; }).catch(function () {});
  function entregar(blob, name, type, ok) {
    if (blob.size > 8 * 1024 * 1024 && window.__masSaveBig && window.__masSaveBig(name, blob, ok)) return;
    if (window.__masNative && window.__masNative(name, blob, ok)) return;
    if (dlCap) { dlCap.save({ filename: name, data: blob }).then(function () { toast(ok + '.'); }).catch(function () {}); return; }
    var file = null; try { file = new File([blob], name, { type: type }); } catch (e) {}
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file] }).catch(function () {}); return; }
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }
  function u8(b) { return b.arrayBuffer().then(function (ab) { return new Uint8Array(ab); }); }
  function zipCli(c) {
    var M = window.__mas3d; if (!M || !M.makeZip) { toast('Não foi possível montar o arquivo.'); return; }
    toast('Montando o arquivo do projeto…');
    var root = window.__masClean(c.nome) || 'cliente', files = [], jobs = [], lista = [];
    c.lista.forEach(function (a) {
      var dir = root + '/' + (window.__masClean(a.nome) || 'ambiente') + '/';
      a.fotos.forEach(function (f) {
        var nm = window.__masClean(f.nome) || f.id; lista.push(a.nome + ' › ' + f.nome);
        jobs.push(new Promise(function (ok) { getBlob(f.id + '/exp', function (b) { if (!b) { ok(); return; } u8(b).then(function (d) { files.push({ name: dir + nm + '.jpg', data: d }); ok(); }).catch(ok); }); }));
        jobs.push(new Promise(function (ok) { getBlob(f.id, function (b) { if (!b || !b.arrayBuffer) { ok(); return; } u8(b).then(function (d) { files.push({ name: dir + 'originais/' + nm + '.jpg', data: d }); ok(); }).catch(ok); }); }));
      });
      a.videos.forEach(function (v) {
        var nm = window.__masClean(v.nome) || v.id, ext = (/\.(\w{2,4})$/.exec(v.arq || '') || [0, /quicktime/.test(v.type || '') ? 'mov' : 'mp4'])[1]; lista.push(a.nome + ' › vídeo ' + v.nome);
        jobs.push(new Promise(function (ok) { getBlob(v.id, function (b) { if (!b || !b.arrayBuffer) { ok(); return; } u8(b).then(function (d) { files.push({ name: dir + 'videos/' + nm + '.' + ext, data: d }); ok(); }).catch(ok); }); }));
      });
      a.rooms.forEach(function (r, i) {
        try { var fx = lib3d().files(r); fx.files.forEach(function (x) { files.push({ name: dir + '3D' + (i ? '-' + (i + 1) : '') + '/' + x.name, data: x.data }); }); lista.push(a.nome + ' › ambiente 3D (.dae)'); } catch (e) {}
      });
    });
    Promise.all(jobs).then(function () {
      if (!files.length) { toast('Este projeto ainda não tem fotos nem 3D.'); return; }
      files.push({ name: root + '/LEIA-ME.txt', data: new TextEncoder().encode('Projeto ' + c.nome + '\n\nUma pasta para cada ambiente:\n- as fotos com as medidas (.jpg)\n- originais/: as fotos sem marcações\n- videos/: os vídeos da obra\n- 3D/: abra o arquivo .dae no seu programa de 3D (Importar)\n\n' + lista.join('\n') + '\n\nGerado pelo MAS - Measure em ' + when(Date.now()) + '\n') });
      entregar(M.makeZip(files), root + '.zip', 'application/zip', 'Projeto salvo');
    });
  }

  /* listas de sugestão do quadro do editor */
  function fillDl() {
    load(function (list) {
      var dc = $('dlCli'), da = $('dlAmb'); if (!dc || !da) return;
      dc.textContent = ''; list.forEach(function (c) { if (c.key === '~') return; var o = el('option'); o.value = c.nome; dc.appendChild(o); });
      var c = list.filter(function (x) { return x.key === nk($('inProj').value); })[0];
      da.textContent = ''; (c ? c.lista : []).forEach(function (a) { if (a.key === '~') return; var o = el('option'); o.value = a.nome; da.appendChild(o); });
    });
  }
  $('inProj').addEventListener('focus', fillDl); $('inName').addEventListener('focus', fillDl);

  window.__masPasta = { saveSheet: saveSheet, open: function (cliKey) { if (cliKey) abrirProjeto(cliKey); else goHome(); }, load: load, home: renderHome };
  window.__openLib = function () { var L = window.__masLibSave; if (L) L(goHome); else goHome(); };
  renderHome();
})();
(function () {
  ['homeCam', 'homeGal'].forEach(function (id) { var e = document.getElementById(id); if (e) e.addEventListener('click', function () { window.__masVolta = null; }); });
  var r = document.getElementById('homeRoom'); if (r) r.addEventListener('click', function () { window.__masVolta = null; }, true);
})();
