/* conta na nuvem (Supabase): login por e-mail e senha, plano da conta e equipe.
   Só usa a chave pública (publishable). As regras de quem vê o quê ficam no banco. */
(function () {
  var URL = 'https://cgpwzxcmgoijatyzhrtg.supabase.co', KEY = 'sb_publishable_QNcmrAPvLbEg1-_bTmOzZA_D4KaW6Me';
  var SK = 'mas.sb', CK = 'mas.conta';
  var $ = function (id) { return document.getElementById(id); };

  function ler() { try { return JSON.parse(localStorage.getItem(SK) || sessionStorage.getItem(SK) || 'null'); } catch (e) { return null; } }
  function guardar(s, manter) {
    try {
      var keep = manter === undefined ? !!localStorage.getItem(SK) : manter;
      localStorage.removeItem(SK); sessionStorage.removeItem(SK);
      if (s) (keep ? localStorage : sessionStorage).setItem(SK, JSON.stringify(s));
    } catch (e) {}
  }
  function sessaoDe(r) { return { access_token: r.access_token, refresh_token: r.refresh_token, expires_at: r.expires_at || Math.floor(Date.now() / 1000) + (r.expires_in || 3600), user: { id: r.user && r.user.id, email: r.user && r.user.email } }; }

  function msg(j, st) {
    var m = String((j && (j.msg || j.error_description || j.message || j.error)) || ''), c = String((j && (j.error_code || j.code)) || '');
    if (/invalid login credentials|invalid_credentials/i.test(m + c)) return 'E-mail ou senha incorretos.';
    if (/not confirmed|email_not_confirmed/i.test(m + c)) return 'Falta confirmar o e-mail: abra a mensagem que enviamos e toque no link.';
    if (/already registered|user_already_exists|already been registered/i.test(m + c)) return 'Esse e-mail já tem conta. Toque em "Entrar".';
    if (/password.*(at least|characters)|weak_password/i.test(m + c)) return 'A senha precisa de pelo menos 6 caracteres.';
    if (/rate limit|over_email_send_rate_limit|too many/i.test(m + c) || st === 429) return 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.';
    if (/invalid.*email|validation_failed/i.test(m + c)) return 'Confira o e-mail digitado.';
    return m || 'Não deu certo agora. Tente de novo.';
  }
  function req(path, body, token, metodo) {
    var h = { 'apikey': KEY, 'Content-Type': 'application/json' };
    h.Authorization = 'Bearer ' + (token || KEY);
    return fetch(URL + path, { method: metodo || 'POST', headers: h, body: JSON.stringify(body || {}) }).then(function (r) {
      return r.text().then(function (t) {
        var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
        if (!r.ok) { var er = new Error(msg(j, r.status)); er.status = r.status; er.data = j; throw er; }
        return j;
      });
    }, function () { var er = new Error('Sem internet agora. Confira a conexão e tente de novo.'); er.rede = true; throw er; });
  }

  var refrescando = null;
  function token() {
    var s = ler(); if (!s) return Promise.reject(new Error('Entre na sua conta.'));
    if (s.expires_at - 60 > Date.now() / 1000) return Promise.resolve(s.access_token);
    if (!refrescando) refrescando = req('/auth/v1/token?grant_type=refresh_token', { refresh_token: s.refresh_token }).then(function (r) {
      var n = sessaoDe(r); guardar(n); return n.access_token;
    }, function (e) { if (!e.rede) sair(true); throw e; }).then(function (t) { refrescando = null; return t; }, function (e) { refrescando = null; throw e; });
    return refrescando;
  }
  function rpc(nome, args) { return token().then(function (t) { return req('/rest/v1/rpc/' + nome, args || {}, t); }); }

  /* conta e plano: guardados no aparelho para abrir sem internet */
  function aplicar(c) {
    window.__masConta = c || null;
    try {
      if (c) { localStorage.setItem(CK, JSON.stringify(c)); localStorage.setItem('mas.plano', c.plano || 'free'); }
      else { localStorage.removeItem(CK); localStorage.setItem('mas.plano', 'free'); }
    } catch (e) {}
    try { document.dispatchEvent(new CustomEvent('mas:conta', { detail: c })); } catch (e) {}
  }
  function atualizar() {
    return Promise.all([rpc('minha_conta'), rpc('e_admin').catch(function () { return false; })]).then(function (r) {
      var c = r[0]; if (c) { c.admin = r[1] === true; var s = ler(); c.email = s && s.user && s.user.email; }
      aplicar(c); return c;
    });
  }

  function sair(silencioso) {
    var s = ler(); guardar(null);
    if (s && !silencioso) fetch(URL + '/auth/v1/logout', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + s.access_token } }).catch(function () {});
    aplicar(null); mostrarLogin(silencioso ? 'A sessão terminou. Entre de novo.' : '');
  }

  /* ---------- tela de entrada ---------- */
  var modo = 'entrar', RECUP = null;
  function info(t, erro) { var p = $('lgErr'); p.textContent = t || ''; p.hidden = !t; p.classList.toggle('ok', !!t && !erro); }
  function trocar(m) {
    modo = m;
    $('lgTabIn').setAttribute('aria-selected', m === 'entrar'); $('lgTabNew').setAttribute('aria-selected', m === 'criar');
    $('lgNomeF').hidden = m !== 'criar'; $('lgPassF').hidden = m === 'esqueci';
    $('lgTitle').textContent = m === 'criar' ? 'Criar conta grátis' : m === 'esqueci' ? 'Recuperar a senha' : m === 'nova' ? 'Crie a senha nova' : 'Entrar';
    $('lgGo').textContent = m === 'criar' ? 'Criar conta' : m === 'esqueci' ? 'Enviar link' : m === 'nova' ? 'Salvar senha e entrar' : 'Entrar';
    $('lgUser').closest('label').hidden = m === 'nova'; document.querySelector('#login .lg-tabs').hidden = m === 'nova';
    $('lgForgot').hidden = m !== 'entrar'; $('lgBack').hidden = m !== 'esqueci';
    $('lgPass').autocomplete = m === 'criar' || m === 'nova' ? 'new-password' : 'current-password';
    info('');
  }
  function mostrarLogin(aviso) { var lg = $('login'); if (!lg) return; lg.hidden = false; trocar('entrar'); if (aviso) info(aviso, true); setTimeout(function () { $('lgUser').focus(); }, 50); }
  function entrou() { var lg = $('login'); $('lgPass').value = ''; info(''); lg.hidden = true; }

  function enviar(e) {
    e.preventDefault();
    var email = $('lgUser').value.trim().toLowerCase(), pw = $('lgPass').value, nome = $('lgNome').value.trim(), keep = $('lgKeep').checked, go = $('lgGo');
    if (modo !== 'nova' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { info('Digite o seu e-mail.', true); $('lgUser').focus(); return; }
    if (modo !== 'esqueci' && pw.length < 6) { info('A senha precisa de pelo menos 6 caracteres.', true); $('lgPass').focus(); return; }
    go.disabled = true; info(modo === 'esqueci' ? 'Enviando…' : 'Um momento…');
    var p;
    if (modo === 'nova') {
      p = req('/auth/v1/user', { password: pw }, RECUP.access_token, 'PUT').then(function (u) {
        guardar(sessaoDe({ access_token: RECUP.access_token, refresh_token: RECUP.refresh_token, expires_in: RECUP.expires_in, user: { id: u && u.id, email: u && u.email } }), keep);
        RECUP = null; entrou(); return atualizar().then(function () { sincronizar(); });
      });
    }
    else if (modo === 'esqueci') p = req('/auth/v1/recover?redirect_to=' + encodeURIComponent('https://masmeasure.com.br/app/'), { email: email }).then(function () { trocar('entrar'); info('Se houver conta com esse e-mail, enviamos um link para criar uma senha nova.'); });
    else if (modo === 'criar') p = req('/auth/v1/signup', { email: email, password: pw, data: { nome: nome } }).then(function (r) {
      if (r && r.access_token) { guardar(sessaoDe(r), keep); entrou(); return atualizar(); }
      trocar('entrar'); $('lgUser').value = email;
      info('Conta criada. Enviamos um e-mail para ' + email + ': toque no link dele e depois entre aqui.');
    });
    else p = req('/auth/v1/token?grant_type=password', { email: email, password: pw }).then(function (r) { guardar(sessaoDe(r), keep); entrou(); return atualizar().then(function () { sincronizar(); }); });
    p.catch(function (er) { info(er.message, true); }).then(function () { go.disabled = false; });
  }

  function iniciar() {
    var lg = $('login'); if (!lg) return;
    var hm = document.querySelector('#home img'), li = $('lgLogo'); if (hm && li) li.src = hm.src;
    $('lgForm').addEventListener('submit', enviar);
    $('lgTabIn').addEventListener('click', function () { trocar('entrar'); });
    $('lgTabNew').addEventListener('click', function () { trocar('criar'); });
    $('lgForgot').addEventListener('click', function () { trocar('esqueci'); });
    $('lgBack').addEventListener('click', function () { trocar('entrar'); });
    $('lgOut').addEventListener('click', function () { sair(false); });
    try { localStorage.removeItem('mas.sess'); sessionStorage.removeItem('mas.sess'); } catch (e) {}
    /* versão de demonstração (página na web do Claude): sem login, com tudo liberado */
    if (window.__MAS_DEMO) { lg.hidden = true; $('lgOut').hidden = true; window.__masConta = { plano: 'premium', demo: true, email: 'Demonstração: sem login' }; return; }
    /* volta do link "Esqueci a senha" do e-mail */
    var hp = new URLSearchParams(String(location.hash || '').replace(/^#/, ''));
    if (hp.get('type') === 'recovery' && hp.get('access_token')) {
      RECUP = { access_token: hp.get('access_token'), refresh_token: hp.get('refresh_token'), expires_in: +hp.get('expires_in') || 3600 };
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
      aplicar(null); lg.hidden = false; trocar('nova'); setTimeout(function () { $('lgPass').focus(); }, 50); return;
    }
    if (hp.get('error_description')) { try { history.replaceState(null, '', location.pathname); } catch (e) {} aplicar(null); mostrarLogin(hp.get('error_description').replace(/\+/g, ' ').indexOf('expired') >= 0 ? 'O link do e-mail expirou. Peça outro em "Esqueci a senha".' : 'O link do e-mail não vale mais. Peça outro em "Esqueci a senha".'); return; }
    var s = ler();
    if (!s) { aplicar(null); mostrarLogin(); return; }
    lg.hidden = true;
    var c = null; try { c = JSON.parse(localStorage.getItem(CK) || 'null'); } catch (e) {}
    if (c) aplicar(c);
    atualizar().then(function () { sincronizar(); }, function () {});
  }


  /* ---------- nuvem: sincroniza os bancos do aparelho com a pasta da conta ---------- */
  var BANCOS = {
    'mas-pastas': { v: 1, stores: { foto: 'id', pasta: 'id', blob: null } },
    'mas-lib': { v: 1, stores: { proj: 'id', blob: null } }
  };
  function abrir(nome, cb) {
    var B = BANCOS[nome];
    try {
      var rq = indexedDB.open(nome, B.v);
      rq.onupgradeneeded = function () { var d = rq.result; Object.keys(B.stores).forEach(function (s) { if (!d.objectStoreNames.contains(s)) { if (B.stores[s]) d.createObjectStore(s, { keyPath: B.stores[s] }); else d.createObjectStore(s); } }); };
      rq.onsuccess = function () { cb(rq.result); }; rq.onerror = function () { cb(null); };
    } catch (e) { cb(null); }
  }
  function lerStore(d, s, cb) {
    var out = [], tx; try { tx = d.transaction(s); } catch (e) { cb(out); return; }
    var c = tx.objectStore(s).openCursor();
    c.onsuccess = function () { var r = c.result; if (!r) return; out.push({ k: r.primaryKey, v: r.value }); r.continue(); };
    tx.oncomplete = function () { cb(out); }; tx.onerror = function () { cb(out); };
  }
  /* valor qualquer (com fotos e vídeos dentro) <-> um arquivo só */
  function andar(v, partes) {
    if (typeof Blob !== 'undefined' && v instanceof Blob) { partes.push(v); return { __b: partes.length - 1, t: v.type || '', n: v.name || null, s: v.size }; }
    if (v instanceof Date) return { __d: v.toISOString() };
    if (Array.isArray(v)) return v.map(function (x) { return andar(x, partes); });
    if (v && typeof v === 'object') { var o = {}; Object.keys(v).forEach(function (k) { o[k] = andar(v[k], partes); }); return o; }
    return v;
  }
  function assinatura(v) { var s = JSON.stringify(andar(v, [])) || ''; var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + '.' + s.length; }
  function empacotar(v) {
    var partes = [], cab = JSON.stringify({ v: andar(v, partes), s: partes.map(function (b) { return b.size; }) });
    var cb = new TextEncoder().encode(cab), n = new Uint8Array(4); new DataView(n.buffer).setUint32(0, cb.length);
    return new Blob([n, cb].concat(partes), { type: 'application/octet-stream' });
  }
  function desempacotar(blob) {
    return blob.arrayBuffer().then(function (ab) {
      var n = new DataView(ab).getUint32(0), cab = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n))), pos = 4 + n, partes = [];
      cab.s.forEach(function (sz) { partes.push(ab.slice(pos, pos + sz)); pos += sz; });
      var volta = function (x) {
        if (Array.isArray(x)) return x.map(volta);
        if (x && typeof x === 'object') {
          if (typeof x.__b === 'number') { var b = new Blob([partes[x.__b]], { type: x.t || '' }); if (x.n) { try { b = new File([b], x.n, { type: x.t || '' }); } catch (e) {} } return b; }
          if (x.__d) return new Date(x.__d);
          var o = {}; Object.keys(x).forEach(function (k) { o[k] = volta(x[k]); }); return o;
        }
        return x;
      };
      return volta(cab.v);
    });
  }
  function b64(k) { var u = new TextEncoder().encode(JSON.stringify(k)), s = ''; u.forEach(function (c) { s += String.fromCharCode(c); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function deB64(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return JSON.parse(new TextDecoder().decode(u)); }

  function st(path, opt) {
    return token().then(function (t) {
      opt = opt || {}; opt.headers = opt.headers || {}; opt.headers.apikey = KEY; opt.headers.Authorization = 'Bearer ' + t;
      return fetch(URL + '/storage/v1/' + path, opt).then(function (r) {
        if (r.ok) return r;
        return r.text().then(function (tx) { var j = null; try { j = JSON.parse(tx); } catch (e) {} var er = new Error((j && (j.message || j.error)) || ('Erro ' + r.status)); er.status = r.status; er.code = j && (j.statusCode || j.error); throw er; });
      }, function () { var er = new Error('Sem internet.'); er.rede = true; throw er; });
    });
  }
  function listar(prefixo) {
    var todos = [];
    var pag = function (off) {
      return st('object/list/obras', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prefix: prefixo, limit: 1000, offset: off, sortBy: { column: 'name', order: 'asc' } }) })
        .then(function (r) { return r.json(); }).then(function (l) { l = (l || []).filter(function (x) { return x.id; }); todos = todos.concat(l); return l.length === 1000 ? pag(off + 1000) : todos; });
    };
    return pag(0);
  }
  var SY = { rodando: false, quando: 0, erro: '', grandes: 0, cheio: false, pend: null, timer: null };
  function estado(c) { try { return JSON.parse(localStorage.getItem('mas.sync.' + c) || '{}') || {}; } catch (e) { return {}; } }
  function gravarEstado(c, e) { try { localStorage.setItem('mas.sync.' + c, JSON.stringify(e)); } catch (x) {} }
  function avisar(mudou) { try { document.dispatchEvent(new CustomEvent('mas:sync', { detail: { mudou: !!mudou } })); } catch (e) {} }
  function temNuvem() { var c = window.__masConta; return !!(c && !c.demo && c.conta && c.limites && Number(c.limites.gb) > 0); }

  function sincronizar() {
    if (!temNuvem()) return Promise.resolve(false);
    if (SY.rodando) { SY.denovo = true; return SY.pend; }
    var conta = window.__masConta.conta, E = estado(conta), mudou = false, grandes = 0, cheio = false;
    SY.rodando = true; SY.erro = ''; avisar();
    var tarefas = [];
    var porBanco = Object.keys(BANCOS).map(function (nome) {
      return new Promise(function (ok) { abrir(nome, ok); }).then(function (d) {
        if (!d) return;
        return Promise.all(Object.keys(BANCOS[nome].stores).map(function (s) {
          var pre = conta + '/' + nome + '.' + s + '/';
          return Promise.all([new Promise(function (ok) { lerStore(d, s, ok); }), listar(pre)]).then(function (r) {
            var L = {}, R = {};
            r[0].forEach(function (x) { L[pre + b64(x.k)] = x; });
            r[1].forEach(function (x) { R[pre + x.name] = (x.metadata && x.metadata.eTag) || x.updated_at || ''; });
            Object.keys(L).concat(Object.keys(R).filter(function (p) { return !L[p]; })).forEach(function (p) {
              var l = L[p], re = p in R ? R[p] : null, e = E[p];
              if (l) {
                var h = assinatura(l.v);
                if (re !== null) {
                  var lm = !e || e.h !== h, rm = !e || e.e !== re;
                  if (lm) tarefas.push({ op: 'up', p: p, l: l, h: h });
                  else if (rm) tarefas.push({ op: 'down', p: p, d: d, s: s, e: re });
                } else if (e && e.e) tarefas.push({ op: 'delL', p: p, d: d, s: s, k: l.k });
                else if (!(e && e.grande === h)) tarefas.push({ op: 'up', p: p, l: l, h: h });
              } else if (e) tarefas.push({ op: 'delR', p: p });
              else tarefas.push({ op: 'down', p: p, d: d, s: s, e: re });
            });
          });
        }));
      });
    });
    var fazer = function (t) {
      if (t.op === 'up') {
        if (cheio) return Promise.resolve();
        return st('object/obras/' + t.p, { method: 'POST', headers: { 'x-upsert': 'true', 'Content-Type': 'application/octet-stream' }, body: empacotar(t.l.v) })
          .then(function () { E[t.p] = { h: t.h, e: '?' }; }, function (er) {
            if (er.status === 413 || /maximum allowed size|too large/i.test(er.message)) { grandes++; E[t.p] = { grande: t.h }; return; }
            if (er.status === 403 || /row-level security|policy/i.test(er.message)) { cheio = true; return; }
            throw er;
          });
      }
      if (t.op === 'down') {
        return st('object/authenticated/obras/' + t.p).then(function (r) { return r.blob(); }).then(desempacotar).then(function (v) {
          var k = deB64(t.p.slice(t.p.lastIndexOf('/') + 1));
          return new Promise(function (ok, no) {
            var tx = t.d.transaction(t.s, 'readwrite'), os = tx.objectStore(t.s);
            if (os.keyPath) os.put(v); else os.put(v, k);
            tx.oncomplete = function () { E[t.p] = { h: assinatura(v), e: t.e }; mudou = true; ok(); };
            tx.onerror = tx.onabort = function () { no(new Error('Pouco espaço no aparelho para baixar da nuvem.')); };
          });
        });
      }
      if (t.op === 'delR') return st('object/obras', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prefixes: [t.p] }) }).then(function () { delete E[t.p]; });
      if (t.op === 'delL') return new Promise(function (ok) { var tx = t.d.transaction(t.s, 'readwrite'); tx.objectStore(t.s).delete(t.k); tx.oncomplete = function () { delete E[t.p]; mudou = true; ok(); }; tx.onerror = function () { ok(); }; });
      return Promise.resolve();
    };
    var fila = function () {
      var i = 0, n = Math.min(3, tarefas.length) || 0, falha = null;
      return new Promise(function (ok, no) {
        if (!tarefas.length) { ok(); return; }
        var vivos = n;
        var prox = function () {
          if (falha || i >= tarefas.length) { if (--vivos === 0) { if (falha) no(falha); else ok(); } return; }
          var t = tarefas[i++];
          fazer(t).then(prox, function (er) { falha = er; prox(); });
        };
        for (var j = 0; j < n; j++) prox();
      });
    };
    /* etiqueta da nuvem de cada arquivo enviado, para saber depois se outro aparelho mudou */
    var etiquetar = function () {
      var pres = {}; Object.keys(E).forEach(function (p) { if (E[p].e === '?') pres[p.slice(0, p.lastIndexOf('/') + 1)] = 1; });
      return Promise.all(Object.keys(pres).map(function (pre) { return listar(pre).then(function (l) { l.forEach(function (x) { var p = pre + x.name; if (E[p] && E[p].e === '?') E[p].e = (x.metadata && x.metadata.eTag) || x.updated_at || ''; }); }); }));
    };
    SY.pend = Promise.all(porBanco).then(fila).then(etiquetar).then(function () {
      gravarEstado(conta, E); SY.quando = Date.now(); SY.grandes = grandes; SY.cheio = cheio;
      return atualizar().catch(function () {});
    }).catch(function (er) {
      gravarEstado(conta, E);
      SY.erro = er.rede ? 'Sem internet: sincroniza quando a conexão voltar.' : ('Não sincronizou: ' + er.message);
    }).then(function () {
      SY.rodando = false; avisar(mudou);
      if (SY.denovo) { SY.denovo = false; setTimeout(sincronizar, 500); }
      return mudou;
    });
    return SY.pend;
  }
  /* qualquer gravação nos bancos do app agenda uma sincronização */
  try {
    var txOrig = IDBDatabase.prototype.transaction;
    IDBDatabase.prototype.transaction = function (lojas, modo) {
      var tx = txOrig.apply(this, arguments);
      if (modo === 'readwrite' && BANCOS[this.name] && !SY.rodando) { try { tx.addEventListener('complete', function () { if (temNuvem()) logo(); }); } catch (e) {} }
      return tx;
    };
  } catch (e) {}
  function logo() { clearTimeout(SY.timer); SY.timer = setTimeout(sincronizar, 6000); }
  setInterval(function () { if (document.visibilityState === 'visible') sincronizar(); }, 180000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') logo(); });
  window.__masSync = { agora: sincronizar, logo: logo, ativo: temNuvem, status: function () { return { rodando: SY.rodando, quando: SY.quando, erro: SY.erro, grandes: SY.grandes, cheio: SY.cheio }; } };

  window.__masNuvem = { url: URL, key: KEY, token: token, rpc: rpc, atualizar: atualizar, sair: sair, conta: function () { return window.__masConta || null; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
