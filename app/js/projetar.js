/* ===================== PROJETAR: módulos visuais sobre as paredes ===================== */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var X3 = function () { return window.__mas3d; }, RM = function () { return window.__masRoom(); };
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(n) ? n : 0; }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function btn(txt, cls, on) { var b = el('button', 'btn' + (cls ? ' ' + cls : ''), txt); b.type = 'button'; b.addEventListener('click', on); return b; }
  function toast(m) { var t = $('toast'); t.textContent = m; t.hidden = false; t.style.bottom = '12px'; clearTimeout(toast.t); toast.t = setTimeout(function () { t.hidden = true; }, 3600); }
  function save() { X3().save(); try { saveUser(); } catch (e) {} }
  function lang() { return window.__i18n ? window.__i18n.lang() : 'pt'; }

  /* ---------- cores (padrões Duratex, tons aproximados) ---------- */
  var CORES = [
    { k: 'branco', n: 'Branco Diamante', hex: '#f1f1ee' },
    { k: 'cinza', n: 'Cinza Sagrado', hex: '#8f918f' },
    { k: 'preto', n: 'Preto', hex: '#232323' },
    { k: 'berlin', n: 'Carvalho Berlin', hex: '#d2b68e', wood: [214, 186, 146], seed: 2 },
    { k: 'hanover', n: 'Carvalho Hanover', hex: '#bba487', wood: [190, 168, 138], seed: 5 },
    { k: 'freijo', n: 'Freijó Puro', hex: '#c09060', wood: [196, 146, 96], seed: 3 },
    { k: 'nogueira', n: 'Nogueira Caiena', hex: '#7a5236', wood: [124, 84, 56], seed: 8 },
    { k: 'pauferro', n: 'Pau Ferro Natural', hex: '#5e3f2c', wood: [96, 64, 46], seed: 11 }
  ];
  var TAMPOS = [{ k: 'preto', n: 'Granito preto', hex: '#1c1c1e' }, { k: 'branco', n: 'Pedra branca', hex: '#ecebe6' }, { k: 'cinza', n: 'Pedra cinza', hex: '#9c9b97' }, { k: 'mdf', n: 'MDF (cor das frentes)', hex: '#b9915f' }, { k: 'sem', n: 'Sem tampo', hex: '' }];
  /* ---------- catálogo de cores por fornecedor + texturas reais (foto da chapa) ---------- */
  var CAT_FORN = {"Duratex":[["Absoluto","282f31",0],["Amêndola Rústica","b98659",1],["Arenito","b9b4a8",0],["Aurora","c9c2b3",0],["Azul Astral","315378",0],["Azul Profundo","2a5270",0],["Azul Secreto","394c69",0],["Bétula","e2c0b4",1],["Blush","d7aba9",0],["Branco Ártico","f1f3e6",0],["Branco Diamante","fbedf9",0],["Branco Ultra","e9f4e6",0],["Brise","b08d5e",1],["Carvalho Avelã","b08667",1],["Carvalho Batur","a7825a",1],["Carvalho Berlin","b69864",1],["Carvalho Dian","b27f6b",1],["Carvalho Hanover","9f8453",1],["Carvalho Lir","b08f67",1],["Carvalho Malva","dbc9c1",1],["Carvalho Munique","9f7b60",1],["Cinza Fóssil","a18f8e",0],["Cinza Sagrado","90908f",0],["Cristal","bac9cd",0],["Cru","cdc6a7",0],["Cumaru Raiz","cf8b66",1],["Downtown","939e9f",0],["Freijó Imperial","b68f66",1],["Freijó Puro","bf8861",1],["Fusion","909f9c",0],["Gianduia","84624b",0],["Gianduia Natural","796156",0],["Grafite","273226",0],["Itapuã","9a8660",1],["Jequitibá Rosa","d3afa3",0],["Lana","b28f65",1],["Larnaca","9a7955",1],["Linho Belga","ddd1b4",0],["Mint","6a725b",0],["Moss","566f5c",0],["Nazca","232736",0],["Noce Amêndoa","b99c68",1],["Noce Mare","9c864a",1],["Nogueira Asti","694541",1],["Nogueira Bourbon","6e3c43",1],["Nogueira Cadiz","6b5736",1],["Nogueira Caiena","605531",1],["Nogueira Flórida","63472d",1],["Nogueira Thar","6b4a34",1],["Oásis","b2936b",1],["Ocre Solar","a36537",0],["Off White","f3e6cf",0],["Off White Suave","f1dbda",0],["Opala","c3c4bd",0],["Ovo","eadacf",0],["Palha","d3c1a6",0],["Pau Ferro Natural","d5a754",1],["Pérola Urbana","f5e8e1",0],["Pinole","b58f53",1],["Portoro","bbc2ba",0],["Prata","c5c5c9",0],["Preto","2a3228",0],["Quartzo Bienna","94949d",0],["Riviera","bb935b",1],["Rosa Infinito","ccae9f",0],["Rovere Braga","9a7d6b",1],["Tartufo","8b6448",0],["Teka Soho","b77762",1],["Thassos","bebec1",0],["Titânio","91969f",0],["Verde Floresta","5c7f63",0],["Zinco","9e9d95",0]],"Arauco":[["Alpaca","d8bfb4",0],["Ameixa Negra","70503a",1],["Ateliê","c6b9a8",0],["Áureo","b7c4a8",0],["Autentic","b2934f",1],["Azul Sereno","2e5271",0],["Beige","d1d1a9",0],["Beton","969495",0],["Branco Supremo","ededf5",0],["Búfalo","8b6d44",0],["Cafelatte","dbcab1",0],["Camelo","825b50",0],["Canela","7b6856",0],["Canelato","a38460",1],["Carvalho","ae794c",1],["Carvalho Americano","b78f55",1],["Carvalho Dakar","aa7f57",1],["Carvalho Mel","bda36a",1],["Castanha Branca","dbd6bd",1],["Castanheira Natural","d58875",1],["Castanho","63523c",1],["Ciliegio","9f8d53",1],["Cinza Puro","9a9b8d",0],["Connect","8c9a8a",0],["Cumaru","c8a164",1],["Damasco","a85335",0],["Deva","c6bbb0",0],["Elmo Suíço","9f8a51",1],["Escarlate","a35e47",0],["Flor de Algodão","f3dbe1",0],["Frapê","cfd1a9",0],["Gaia","b8baad",0],["Galês","9c745e",1],["Grafito","382f29",0],["Gris","949e98",0],["Ipê Amarelo","bfa36f",1],["Jatobá Brasileiro","a1774c",1],["Jequitibá","c19664",1],["Kashmir","d1bfa2",0],["Linho","d1cfa2",0],["Lino","d4c8ae",0],["Lino Piombo","d0c7ad",0],["Lord","9a9f92",0],["Louro Freijó","c4a561",1],["Mezzo Bianco","ebd2ab",1],["Noce Naturale","d59e73",1],["Nogal Terracota","a59369",1],["Nogueira","7f4136",1],["Nogueira Pecan","674343",1],["Nogueira Persa","744e31",1],["Nordic","d3cbad",1],["Nova Imbuia","674c3f",1],["Nude","cfc1b1",0],["Pau-Ferro","604141",1],["Rícori Nativo","b58851",1],["Sal Rosa","d0a09b",0],["Sálvia","67835c",0],["Sucupira","bb8f57",1],["Tabaco","67522d",1],["Taj","b5c0b4",0],["Teka Ártico","e0ddc3",1],["Tinto","605231",1],["Titan","8f908a",0],["Tokai","a3914c",1],["Verde Jade","617158",0],["Vesúvio","c0b0ad",0],["Western","ac725c",1]],"Guararapes":[["Alabama","ae8a5a",1],["Alecrim","597259",0],["Amana","9f7b4f",1],["Antiqua","bcc4ad",0],["Antuérpia","a58a5c",1],["Araucária","a17d55",1],["Areia","debca5",0],["Azul Petróleo","2a486a",0],["Baviera","a3914a",1],["Berinjela","672a38",0],["Bilbao","b9794c",1],["Branco Iceland","f7f0f1",0],["Bronze","aa633c",0],["Canovas","aa844f",1],["Capuccino","7c6950",0],["Caribe","9c7d53",1],["Carvalho Natural","c6935f",1],["Cinza Urban","9e9a8f",0],["Cipres","9a7b6b",1],["Cobre","aa5040",0],["Corten","b55a3e",0],["Cosmos","9a9e96",0],["Curupixá","b77d62",1],["Dual Black","322625",0],["Elmo Dubai","9f726b",1],["Fendi","c5bba9",0],["Fog","bdc5bb",0],["Fontana","c3b3ac",0],["Freijó","bb9e5b",1],["Fulgê","b8b6b0",0],["Grafite","273226",0],["Imbuia","675924",1],["Ipê","b98f5b",1],["Lisboa","ac7f55",1],["Marmo","c5cdc5",0],["Marsala","6e2d35",0],["Maxi Branco","edf5ed",0],["Milano","9c935c",1],["Nero","363834",0],["Nevada","a5745c",1],["New Cherry","b9844c",1],["Níquel","c4c7be",0],["Nogal Champagne","b08462",1],["Nogal Sevilha","9c8257",1],["Ônix","28312d",0],["Paris","aa9169",1],["Pau-Ferro","604141",1],["Petra","9d8d92",0],["Pixel","bcbaa8",0],["Preto Silk","312e25",0],["Pretória","2a2838",0],["Quartzo","949199",0],["Rosa Milkshake","ddaaa5",0],["Santorini","a1935e",1],["Savana","9f8f57",1],["Sibéria","c9bdbd",0],["Tauari","d58861",1],["Tecido","c2bbba",0],["Teka Bianco","e5e4dd",0],["Tela","bbafb3",0],["Tijolo","a05745",0],["Tricotê","bec0af",0],["Vesúvio","c0b0ad",0]],"Berneck":[["Amantea","b9825e",1],["Argento","bbd0c6",0],["Azul","385d6b",0],["Branco","f8eaeb",0],["Branco Ultra","e9f4e6",0],["Cacau","7f6f50",0],["Carvalho Treviso","ae886b",1],["Chiaro","d9d4b6",1],["Chumbo","2a342f",0],["Cinamomo","a37753",1],["Cinza Cobalto","8d8d8f",0],["Cinza Cristal","cfcdbd",0],["Cru","cdc6a7",0],["Frassino Almendra","a5884a",1],["Italian Noce","aa7b55",1],["Linen Grigio","cfceb4",0],["Louro Freijó","c4a561",1],["Metalic Suede","c0b3a9",0],["Nogal Málaga","b78a62",1],["Nogal Sevilha","9c8257",1],["Nude","cfc1b1",0],["Opera","aa845e",1],["Roble Catedral","9f8f5e",1],["Roble Catedral Gran","a3724f",1],["Tabasco","a1724a",1],["Verti","a1724a",1]],"Fibraplac":[["Amêndoa Suave","cc8854",1],["Bariloche","9a884c",1],["Carrara","c6c2c2",0],["Duna","dbc6b3",0],["Moscatel","a37751",1],["Nogueira Nativa","654724",1],["Órion","bcb9b6",0],["Preto","2a3228",0],["Saara","dbbdb0",0]],"Eucatex":[["Areia Noronha","cfc3a2",0],["Arenas","b5bbb7",0],["Branco Lacca","f5fcf5",0],["Cacau Natural","876c57",0],["Carvalho Tropical","a18a51",1],["Cinnamon","806b52",0],["Cinza Itália","a18d94",0],["Cinza Supremo","eefaf8",0],["Cinza Urbano","90938e",0],["Cumaru Nativo","d58d6c",1],["Freijó Ambar","b4a76f",1],["Freijó Brasil","c88d56",1],["Fumê Clássico","262f3a",0],["Italian Noce","aa7b55",1],["Lâmina Dourada","9c8862",1],["Louro Freijó","c4a561",1],["Natural Oak","c89368",1],["Noce Oro","b97b5e",1],["Nogueira Terracota","6b3c41",1],["Nude","cfc1b1",0],["Peroba Rosa","d3aa9e",0],["Preto Ônix","2a2f36",0],["Verde Mar","636e60",0]],"Sudati":[["Alessi","ae935c",1],["Amazônia","ae8f53",1],["Argel","ae8a4a",1],["Asti","7b4e3c",1],["Basalto Português","2e2426",0],["Bege","cfbda6",0],["Bellini","b9774a",1],["Bianco Ravena","ebe9d0",0],["Branco","f8eaeb",0],["Cabernet","b09362",1],["Cambiasi","ac8d53",1],["Cancún","b0724f",1],["Carvalho Castelli","ac8d4c",1],["Carvalho Lino","e2d2a9",1],["Carvalho Milenar","b58d57",1],["Carvalho Natural","c6935f",1],["Cinza Cristal","cfcdbd",0],["Corazzi","a1866b",1],["Cumaru","c8a164",1],["Floripa","bb8d53",1],["Glamour","b7b4b9",0],["Havana","a57760",1],["Imbuia","675924",1],["Ipê","b98f5b",1],["Itaúba","b78862",1],["Jaspe","b8c4ad",0],["Jequitibá","c19664",1],["Leon","b27953",1],["Lina","b98f53",1],["Louro Freijó","c4a561",1],["Manhattan","b9884a",1],["Mineral","979b8f",0],["Moscato","9c8a69",1],["Nogueira Americana","744e3a",1],["Pau-Ferro","604141",1],["Pipa","b27d4a",1],["Pisano","aa795c",1],["Preto","2a3228",0],["Rosselli","b27467",1],["Sampa","b07f5c",1],["Santiago","ac7251",1],["Taipa","909e8a",0],["Tauari","d58861",1],["Tempranillo","b27f65",1],["Trebbiano Blanc","c7b4a9",0],["Versati","a3864a",1],["Vulcano","31232d",0]],"Placas do Brasil":[["Acácia","a18251",1],["Alva","dec5b6",1],["Branco","f8eaeb",0],["Café Torrado","846d52",0],["Carvalho Aicanã","9f7b6b",1],["Carvalho Arandu","9c8667",1],["Castanha de Caju","9f7f6b",1],["Cinza Cristal","cfcdbd",0],["Cinza Real","9f8c99",0],["Congo Capixaba","a57257",1],["Cru","cdc6a7",0],["Cupuaçu","b5745e",1],["Elmo Aracruz","b78d4a",1],["Elmo Palmares","ae7257",1],["Freijó Poro Natural","ca9e5d",1],["Hortênsia","ae744c",1],["Jacarandá","7b3a36",1],["Jequitibá Rei","d1a559",1],["Luar","b07465",1],["Manteiga de Cacau","d1caa2",0],["Nogal Terena","b29165",1],["Nogueira Caiapó","654545",1],["Peroba do Brasil","b2745a",1],["Pimenta do Reino","283530",0],["Pitanga","9c7f53",1],["Poente","a57d55",1],["Preto","2a3228",0],["Selva","b27f5a",1],["Terra Bronze","b25f47",0],["Vitória Régia","9a8f60",1]]}, CATIDX = {}, TX0 = { k: 'branco_tx', n: 'Branco Ártico TX', hex: '#f3f4f2', forn: '' };
  function slugK(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''); }
  function hashN(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; }
  function mkCor(forn, nm, hex, wood, k) {
    var o = { k: k || 'c_' + slugK(forn) + '__' + slugK(nm), n: nm, forn: forn, hex: '#' + String(hex).replace('#', '') };
    if (wood) { var h = o.hex; o.wood = [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; o.seed = hashN(nm) % 13 + 1; }
    return o;
  }
  Object.keys(CAT_FORN).forEach(function (f) { CAT_FORN[f] = CAT_FORN[f].map(function (r) { var o = mkCor(f, r[0], r[1], r[2]); CATIDX[o.k] = o; return o; }); });
  CATIDX[TX0.k] = TX0;
  function libCores() { return (USER.cores = USER.cores || []); }
  function projCores() { var p = P(); return (p.coresProj = p.coresProj || []); }
  function texReal(k) { var p = P(); return (p.texProj && p.texProj[k]) || (USER.texReal && USER.texReal[k]) || null; }
  function corOf(k) {
    var o = null, i;
    for (i = 0; i < CORES.length; i++) if (CORES[i].k === k) { o = CORES[i]; break; }
    if (!o) o = CATIDX[k] || null;
    if (!o) { var L = libCores().concat(projCores()); for (i = 0; i < L.length; i++) if (L[i].k === k) { o = L[i]; break; } }
    if (!o) return CORES[0];
    var im = o.img || texReal(o.k);
    if (im && o.img !== im) { o = Object.assign({}, o, { img: im }); }
    if (o.veio != null && !o.wood && o.veio) { var h = o.hex || '#b08a60'; o = Object.assign({}, o, { wood: [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)], seed: o.seed || hashN(o.n) % 13 + 1 }); }
    return o;
  }
  /* nomes de todas as cores com veio (para o plano de corte e as etiquetas) */
  function woodNames() {
    var o = [];
    CORES.forEach(function (c) { if (c.wood) o.push(c.n.toLowerCase()); });
    Object.keys(CATIDX).forEach(function (k) { if (CATIDX[k].wood) o.push(CATIDX[k].n.toLowerCase()); });
    libCores().concat(projCores()).forEach(function (c) { if (c.veio || c.wood) o.push(c.n.toLowerCase()); });
    return o;
  }
  /* imagem da foto: recorta, endireita o veio (sempre vertical) e reduz para 512 px */
  function texImport(cb) {
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.setAttribute('capture', 'environment');
    inp.addEventListener('change', function () {
      var f = inp.files && inp.files[0]; if (!f) return;
      var rd = new FileReader(); rd.onload = function () { var im = new Image(); im.onload = function () { texCrop(im, cb); }; im.src = rd.result; }; rd.readAsDataURL(f);
    });
    inp.click();
  }
  function texCrop(im, cb) {
    var st = { cx: .5, cy: .5, s: .8, veio: 'v' };
    pjSheet('Recortar a textura', function (b) {
      b.appendChild(el('p', 'rm-note', 'Arraste o quadrado para a parte boa da chapa. Use o controle para aumentar ou diminuir.'));
      var cv = document.createElement('canvas'), W = 320, H = Math.round(320 * im.height / im.width); cv.width = W; cv.height = H; cv.style.cssText = 'width:100%;max-width:320px;display:block;margin:0 auto;touch-action:none;border-radius:8px';
      b.appendChild(cv);
      var sz = document.createElement('input'); sz.type = 'range'; sz.min = '20'; sz.max = '100'; sz.value = '80'; sz.style.width = '100%'; sz.setAttribute('aria-label', 'Tamanho do recorte'); b.appendChild(sz);
      b.appendChild(el('span', 'rm-ang-t', 'O veio da madeira na foto corre'));
      var vch = el('div', 'chips'); [['v', 'Na vertical'], ['h', 'Na horizontal'], ['n', 'Sem veio']].forEach(function (o) { var bt = el('button', '', o[1]); bt.type = 'button'; bt.setAttribute('aria-pressed', st.veio === o[0] ? 'true' : 'false'); bt.addEventListener('click', function () { st.veio = o[0]; [].forEach.call(vch.children, function (x) { x.setAttribute('aria-pressed', x === bt ? 'true' : 'false'); }); }); vch.appendChild(bt); }); b.appendChild(vch);
      var g = cv.getContext('2d'), side = function () { return Math.min(W, H) * st.s; };
      var draw = function () { g.drawImage(im, 0, 0, W, H); var s = side(), x = st.cx * W - s / 2, y = st.cy * H - s / 2; g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, W, y); g.fillRect(0, y + s, W, H - y - s); g.fillRect(0, y, x, s); g.fillRect(x + s, y, W - x - s, s); g.strokeStyle = '#22d3c5'; g.lineWidth = 2; g.strokeRect(x, y, s, s); };
      var clampC = function () { var s = side(); st.cx = Math.max(s / 2 / W, Math.min(1 - s / 2 / W, st.cx)); st.cy = Math.max(s / 2 / H, Math.min(1 - s / 2 / H, st.cy)); };
      var drag = null; cv.addEventListener('pointerdown', function (e) { drag = [e.clientX, e.clientY, st.cx, st.cy]; cv.setPointerCapture(e.pointerId); });
      cv.addEventListener('pointermove', function (e) { if (!drag) return; var r = cv.getBoundingClientRect(); st.cx = drag[2] + (e.clientX - drag[0]) / r.width; st.cy = drag[3] + (e.clientY - drag[1]) / r.height; clampC(); draw(); });
      cv.addEventListener('pointerup', function () { drag = null; });
      sz.addEventListener('input', function () { st.s = num(sz.value) / 100; clampC(); draw(); });
      clampC(); draw();
      var r = el('div', 'row'); r.appendChild(btn('Usar este recorte', 'primary', function () {
        var s = side() * im.width / W, sx = st.cx * im.width - s / 2, sy = st.cy * im.height - s / 2, out = document.createElement('canvas'); out.width = 512; out.height = 512; var o2 = out.getContext('2d');
        if (st.veio === 'h') { o2.translate(256, 256); o2.rotate(Math.PI / 2); o2.translate(-256, -256); }
        o2.drawImage(im, sx, sy, s, s, 0, 0, 512, 512);
        var d = o2.getImageData(0, 0, 512, 512).data, rr = 0, gg = 0, bb = 0, n = 0; for (var i = 0; i < d.length; i += 4 * 97) { rr += d[i]; gg += d[i + 1]; bb += d[i + 2]; n++; }
        var hex = '#' + [rr, gg, bb].map(function (v) { return ('0' + Math.round(v / n).toString(16)).slice(-2); }).join('');
        cb({ img: out.toDataURL('image/jpeg', .8), hex: hex, veio: st.veio !== 'n' });
      })); b.appendChild(r);
    });
  }
  /* "Onde guardar?": só neste projeto ou na biblioteca */
  function texOnde(cb) {
    pjSheet('Onde guardar esta textura?', function (b) {
      b.appendChild(el('p', 'rm-note', 'Só neste projeto: a foto fica dentro do arquivo do projeto e não pesa nos outros. Na biblioteca: aparece em todos os projetos.'));
      var r = el('div', 'ask-b');
      r.appendChild(btn('Só neste projeto', 'primary', function () { cb('proj'); }));
      r.appendChild(btn('Salvar na biblioteca', '', function () { cb('lib'); }));
      b.appendChild(r);
    });
  }
  function texSalvar(c, t, onde) {
    if (onde === 'lib') { USER.texReal = USER.texReal || {}; USER.texReal[c.k] = t.img; pcSaveUser(); }
    else { var p = P(); p.texProj = p.texProj || {}; p.texProj[c.k] = t.img; save(); }
    texClear();
  }
  function texClear() { Object.keys(texCache).forEach(function (k) { if (/^mdf-/.test(k)) delete texCache[k]; }); }
  function novaCor(onDone, f0) {
    var f = f0 || { forn: '', nome: '', veio: 'sim', hex: '#b08a60', img: null };
    pjSheet('Cadastrar nova cor', function (b) {
      var forns = Object.keys(CAT_FORN).sort(), sel = document.createElement('select'); sel.className = 'rm-in';
      [''].concat(forns).concat(['__outro']).forEach(function (x) { var o = document.createElement('option'); o.value = x; o.textContent = x === '' ? 'Escolha o fornecedor' : x === '__outro' ? 'Outro fornecedor…' : x; sel.appendChild(o); });
      var lf = el('label', 'rm-f'); lf.appendChild(el('span', '', 'Fornecedor')); lf.appendChild(sel); b.appendChild(lf);
      var tf = function (l) { l.querySelector('input').inputMode = 'text'; return l; }, outro = tf(field('Nome do fornecedor', '', function (v) { f.fornOutro = v; }, 'Ex.: Sudati')); outro.hidden = true; b.appendChild(outro);
      sel.addEventListener('change', function () { f.forn = sel.value; outro.hidden = sel.value !== '__outro'; });
      sel.value = f.forn || ''; outro.hidden = f.forn !== '__outro'; if (f.fornOutro) outro.querySelector('input').value = f.fornOutro;
      b.appendChild(tf(field('Nome da cor', f.nome || '', function (v) { f.nome = v; }, 'Ex.: Ciliegio')));
      b.appendChild(el('span', 'rm-ang-t', 'A chapa tem veio?'));
      b.appendChild(chips([{ k: 'sim', n: 'Com veio' }, { k: 'nao', n: 'Sem veio' }], f.veio, function (k) { f.veio = k; }));
      var lc = el('label', 'rm-f'); lc.appendChild(el('span', '', 'Cor aproximada (se ainda não tiver foto)')); var ic = document.createElement('input'); ic.type = 'color'; ic.value = f.hex; ic.addEventListener('input', function () { f.hex = ic.value; }); lc.appendChild(ic); b.appendChild(lc);
      var ft = el('p', 'rm-note', f.img ? '✓ Foto da chapa pronta.' : 'Sem foto: o app desenha a textura com essa cor. A foto pode ser inserida depois.');
      if (f.img) { var pv = el('i', 'cor-sw'); pv.style.background = 'center/cover url(' + f.img + ')'; b.appendChild(pv); }
      var bf = btn(f.img ? 'Trocar a foto' : 'Tirar foto ou escolher imagem', '', function () { texImport(function (t) { f.img = t.img; f.hex = t.hex; f.veio = t.veio ? 'sim' : 'nao'; novaCor(onDone, f); }); });
      b.appendChild(bf); b.appendChild(ft);
      var r = el('div', 'row'); r.appendChild(btn('Salvar a cor', 'primary', fim)); b.appendChild(r);
      function fim() {
        var forn = f.forn === '__outro' ? String(f.fornOutro || '').trim() : f.forn, nome = String(f.nome || '').trim();
        if (!forn || !nome) { toast('Escolha o fornecedor e escreva o nome da cor.'); return; }
        var c = mkCor(forn, nome, f.hex.replace('#', ''), f.veio === 'sim', 'u_' + slugK(forn) + '__' + slugK(nome) + '_' + Date.now().toString(36)); c.veio = f.veio === 'sim'; if (f.img) c.img = f.img;
        texOnde(function (onde) { if (onde === 'lib') { libCores().push(c); pcSaveUser(); } else { projCores().push(c); save(); } texClear(); onDone(c.k); });
      }
    });
  }
  function minhasTex(onDone) {
    pjSheet('Minhas texturas e cores', function (b) {
      var L = [], kb = function (s) { return Math.round((s || '').length * .75 / 1024); }, tot = 0;
      Object.keys(USER.texReal || {}).forEach(function (k) { var c = corOf(k); L.push({ t: 'Textura real · ' + (c.forn ? c.forn + ' · ' : '') + c.n, kb: kb(USER.texReal[k]), del: function () { delete USER.texReal[k]; } }); });
      libCores().forEach(function (c, i) { L.push({ t: 'Cor cadastrada · ' + c.forn + ' · ' + c.n, kb: kb(c.img), del: function () { libCores().splice(libCores().indexOf(c), 1); } }); });
      L.forEach(function (x) { tot += x.kb; });
      b.appendChild(el('p', 'rm-note', L.length ? L.length + ' itens na biblioteca · ' + tot + ' KB no total. Projetos que já usaram uma textura guardam a cópia deles.' : 'A biblioteca está vazia.'));
      L.forEach(function (x) { var r = el('div', 'rm-line'); r.appendChild(el('span', 'pj-nm', x.t + ' (' + x.kb + ' KB)')); r.appendChild(btn('Apagar', '', function () { x.del(); pcSaveUser(); texClear(); minhasTex(onDone); })); b.appendChild(r); });
    }, function () { if (onDone) onDone(); });
  }
  /* seletor: fornecedor → cor (ordem alfabética, Branco Ártico TX no topo) */
  function corPicker(cur, on) {
    var box = el('div', 'cor-pk'), c0 = corOf(cur), forn0 = c0.k === TX0.k ? (corPicker.last || 'Duratex') : c0.forn || (CORES.some(function (x) { return x.k === cur; }) ? '__dest' : 'Duratex');
    var mine = projCores().length || libCores().length;
    var s1 = document.createElement('select'), s2 = document.createElement('select'); s1.className = s2.className = 'rm-in';
    s1.setAttribute('aria-label', 'Fornecedor'); s2.setAttribute('aria-label', 'Cor');
    var forns = Object.keys(CAT_FORN).sort(function (a, b) { return a.localeCompare(b, 'pt'); });
    [['__dest', 'Destaques']].concat(forns.map(function (f) { return [f, f]; })).concat(mine ? [['__minhas', 'Minhas cores']] : []).forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; s1.appendChild(op); });
    s1.value = forn0;
    var sw = el('i', 'cor-sw'), nm = el('span', 'cor-nm');
    var lista = function (f) {
      var L = f === '__dest' ? CORES.slice() : f === '__minhas' ? libCores().concat(projCores()) : (CAT_FORN[f] || []).concat(libCores().concat(projCores()).filter(function (c) { return c.forn === f; }));
      L = L.slice().sort(function (a, b) { return a.n.localeCompare(b.n, 'pt'); });
      return [TX0].concat(L.filter(function (c) { return c.k !== TX0.k; }));
    };
    var fill = function () {
      s2.textContent = ''; lista(s1.value).forEach(function (c) { var op = document.createElement('option'); op.value = c.k; op.textContent = c.n + (texReal(c.k) || c.img ? ' ✓ textura real' : '') + (c.forn && s1.value === '__minhas' ? ' · ' + c.forn : ''); s2.appendChild(op); });
      if (lista(s1.value).some(function (c) { return c.k === cur; })) s2.value = cur;
    };
    var paint = function () { var c = corOf(cur), im = c.img; sw.style.background = im ? 'center/cover url(' + im + ')' : c.wood ? 'linear-gradient(90deg,' + c.hex + ',' + shade(c.hex, .82) + ' 40%,' + c.hex + ' 70%,' + shade(c.hex, .88) + ')' : c.hex; nm.textContent = (c.forn ? c.forn + ' · ' : '') + c.n + (im ? ' (textura real)' : c.wood ? ' (textura desenhada)' : ''); };
    fill(); paint();
    s1.addEventListener('change', function () { corPicker.last = s1.value; fill(); });
    s2.addEventListener('change', function () { cur = s2.value; on(cur); paint(); });
    var r1 = el('div', 'cor-row'); r1.appendChild(s1); r1.appendChild(s2); box.appendChild(r1);
    var r2 = el('div', 'cor-row'); r2.appendChild(sw); r2.appendChild(nm); box.appendChild(r2);
    var r3 = el('div', 'rm-add');
    r3.appendChild(btn('Inserir textura real', '', function () { var c = corOf(cur); texImport(function (t) { texOnde(function (onde) { texSalvar(c, t, onde); closePjSheet(); on(cur); render(); toast('Textura real aplicada em ' + c.n + '.'); }); }); }));
    r3.appendChild(btn('Cadastrar nova cor', '', function () { novaCor(function (k) { closePjSheet(); cur = k; on(k); render(); }); }));
    r3.appendChild(btn('Minhas texturas', '', function () { minhasTex(function () { render(); }); }));
    box.appendChild(r3);
    return box;
  }

  function tampoOf(k) { for (var i = 0; i < TAMPOS.length; i++) if (TAMPOS[i].k === k) return TAMPOS[i]; return TAMPOS[0]; }
  var texCache = {};
  function woodCanvas(c0) {
    var c = document.createElement('canvas'); c.width = 512; c.height = 512; var g = c.getContext('2d'), im = g.createImageData(512, 512), d = im.data, base = c0.wood, seed = c0.seed;
    var rnd = function (k) { var x = Math.sin(k * 12.9898 + seed * 78.233) * 43758.5453; return x - Math.floor(x); }, dark = base[0] < 140;
    for (var x = 0; x < 512; x++) {
      var band = Math.sin(x / (7 + seed % 4) + Math.sin(x / 41) * 3) * .5 + Math.sin(x / 2.9 + rnd(x >> 4) * 6) * .2;
      for (var y = 0; y < 512; y++) {
        var w = band + Math.sin((y + x * .25) / 70) * .08 + (rnd(x * 7 + y * 13) - .5) * .1, f = 1 + w * (dark ? .2 : .13), k = (y * 512 + x) * 4;
        d[k] = Math.min(255, base[0] * f); d[k + 1] = Math.min(255, base[1] * f); d[k + 2] = Math.min(255, base[2] * f); d[k + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0); return c;
  }
  var TEXN = {};
  function texName(c0) { var nm = 'mdf-' + slugK(c0.k) + (c0.img ? '-r' + c0.img.length : '') + '.jpg'; TEXN[nm] = c0; return nm; }
  function texURL(name) {
    if (texCache[name]) return texCache[name];
    var m = /^mdf-([\w-]+)\.jpg$/.exec(name), url = null, mw = /^parede-(\w+)\.jpg$/.exec(name);
    if (mw) { var tp0 = P().texP && P().texP[mw[1]]; return tp0 ? tp0.img : null; }
    if (m) { var cm = TEXN[name] || corOf(m[1]); url = cm.img || (cm.wood ? woodCanvas(cm).toDataURL('image/jpeg', .86) : null); }
    else if (name === 'piso.jpg') url = RM().piso.img;
    else if (name === 'madeira-clara.jpg' || name === 'madeira-escura.jpg') { var u8 = X3().woodJpg(name === 'madeira-escura.jpg'), s = ''; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); url = 'data:image/jpeg;base64,' + btoa(s); }
    texCache[name] = url; return url;
  }
  function texBytes(name) {
    if (!/^(mdf|parede)-/.test(name) || !texURL(name)) return null;
    var bin = atob(texURL(name).split(',')[1]), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u;
  }

  /* ---------- ambientes ---------- */
  var AMB = {
    cozinha: { n: 'Cozinha', L: { balcao: 'Balcão', aereo: 'Aéreo', alto: 'Armários altos', painel: 'Painéis' }, ex: { balcao: 'Ex.: 2 portas, gaveteiro 4 gavetas, vão fogão 760, canto L', aereo: 'Ex.: 2 portas, basculante 600, nicho, canto L', alto: 'Ex.: vão 2000, torre 2 portas 600, paneleiro prateleiras 600', painel: 'Ex.: vão 1200, ripado 700 ripa 30 espaço 20' },
      pad: { rodape: 150, elev: 0, balcaoA: 700, balcaoP: 550, tampo: 30, tampoCor: 'preto', aereoP: 350, dist: 650, aereoA: 700, altoP: 600 } },
    banheiro: { n: 'Banheiro', L: { balcao: 'Gabinete', aereo: 'Espelheira / espelho', alto: 'Torre', painel: 'Painéis' }, ex: { balcao: 'Ex.: gaveteiro 2 gavetas, 2 portas', aereo: 'Ex.: espelho 900 (ou: 2 portas 900 para espelheira)', alto: 'Ex.: vão 1500, torre 1 porta 400', painel: 'Ex.: ripado 600 altura 2100' },
      pad: { rodape: 0, elev: 330, balcaoA: 500, balcaoP: 450, tampo: 20, tampoCor: 'branco', aereoP: 150, dist: 300, aereoA: 800, altoP: 350 } },
    dormitorio: { n: 'Dormitório', L: { balcao: 'Baixos (criado-mudo, cômoda)', aereo: 'Aéreo / maleiro', alto: 'Guarda-roupa', painel: 'Cabeceira e painéis' }, ex: { balcao: 'Ex.: criado-mudo 1 gaveta 500, vão 1800, criado-mudo 1 gaveta 500', aereo: 'Ex.: vão 500, nicho 1800, vão 500', alto: 'Ex.: 3 portas de correr 2400, gaveteiro 4 gavetas 500', painel: 'Ex.: vão 400, cabeceira 2000 altura 1200' },
      pad: { rodape: 100, elev: 0, balcaoA: 450, balcaoP: 400, tampo: 18, tampoCor: 'mdf', aereoP: 350, dist: 900, aereoA: 400, altoP: 600 } },
    sala: { n: 'Sala / Home', L: { balcao: 'Rack', aereo: 'Nichos / aéreos', alto: 'Estante alta', painel: 'Painel da TV' }, ex: { balcao: 'Ex.: vão 500, gaveteiro 2 gavetas, nicho 800, gaveteiro 2 gavetas', aereo: 'Ex.: vão 600, nicho 1600', alto: 'Ex.: prateleiras 800, vão 2400, prateleiras 800', painel: 'Ex.: vão 800, ripado 2000, vão 800' },
      pad: { rodape: 0, elev: 300, balcaoA: 400, balcaoP: 450, tampo: 18, tampoCor: 'mdf', aereoP: 300, dist: 1000, aereoA: 350, altoP: 400 } },
    escritorio: { n: 'Escritório', L: { balcao: 'Mesa e gaveteiros', aereo: 'Aéreos / nichos', alto: 'Estante alta', painel: 'Painéis' }, ex: { balcao: 'Ex.: gaveteiro 3 gavetas 450, mesa, gaveteiro 3 gavetas 450', aereo: 'Ex.: nicho, 2 portas, nicho', alto: 'Ex.: vão 2200, prateleiras 800', painel: 'Ex.: ripado 1200' },
      pad: { rodape: 0, elev: 0, balcaoA: 720, balcaoP: 600, tampo: 25, tampoCor: 'mdf', aereoP: 350, dist: 650, aereoA: 400, altoP: 400 } }
  };
  function ambOf() { return AMB[P().amb] || AMB.cozinha; }
  function setAmb(k) { var p = P(), a = AMB[k]; if (!a) return; p.amb = k; for (var x in a.pad) p[x] = a.pad[x]; if (k !== 'cozinha') { p.coifa = ''; p.cook = ''; } if (k !== 'cozinha' && k !== 'banheiro') p.cuba = ''; }
  function wallTex(id) { var t = P().texP && P().texP[id]; return t && t.on && t.img ? { tex: 'parede-' + id + '.jpg', mm: num(t.mm) || 1000 } : null; }
  /* ---------- dados ---------- */
  var UKEY = 'mas.user', USER = (function () { try { return JSON.parse(localStorage.getItem(UKEY) || '{}') || {}; } catch (e) { return {}; } })();
  var UPAD = ['espCaixa', 'espFrente', 'espFundo', 'corrPad'];
  function saveUser() { var p = P(); if (p.precos) USER.precos = JSON.parse(JSON.stringify(p.precos)); UPAD.forEach(function (k) { USER[k] = p[k]; }); try { localStorage.setItem(UKEY, JSON.stringify(USER)); } catch (e) {} }
  function P() {
    var R = RM();
    if (!R.proj) R.proj = {};
    var p = R.proj, d = { rodape: 150, recuo: 50, balcaoA: 700, balcaoP: 550, tampo: 30, tampoCor: 'preto', aereoP: 350, modo: 'dist', dist: 650, aereoA: 700, fech: 'nao', fechA: 100, caixa: 'branco', portas: 'freijo', cuba: '', cubaX: '', cubaL: 500, cubaP: 400, coifa: '', coifaX: '', coifaL: 750, coifaH: 650, cook: '', cookX: '', amb: 'cozinha', elev: 0, altoP: 600, altoA: '', texP: {}, paredes: {} };
    for (var k in d) if (p[k] == null) p[k] = d[k];
    if (p.espCaixa == null) { p.espCaixa = USER.espCaixa || 18; p.espFrente = USER.espFrente || 18; p.espFundo = USER.espFundo || 6; p.corrPad = USER.corrPad || 'tele'; }
    if (!p.precos && USER.precos) p.precos = JSON.parse(JSON.stringify(USER.precos));
    return p;
  }
  function wallH(w) { var R = RM(); return num(w.altura) || num(R.altura) || 2600; }
  function pw(w) { var p = P(); if (!p.paredes[w.id]) p.paredes[w.id] = { balcao: '', aereo: '', alto: '', painel: '', fix: {} }; var q = p.paredes[w.id]; if (!q.fix) q.fix = {}; return q; }
  function pedraW(w) { return w && window.__pedraGeo ? window.__pedraGeo(w) : null; }
  function estrW(w) { return w && window.__estrGeo ? window.__estrGeo(w) : []; }
  /* trechos de [a, b] que não ficam sob a pedra existente */
  function semPedra(a, b, pg) { if (!pg || pg.b <= a || pg.a >= b) return [[a, b]]; var o = []; if (pg.a - a > 1) o.push([a, pg.a]); if (b - pg.b > 1) o.push([pg.b, b]); return o; }
  function heights(H, w) {
    var p = P(), elev = num(p.elev), rodH = elev > 0 ? 0 : num(p.rodape), rod = elev + rodH, top = rod + num(p.balcaoA), tampo = p.tampoCor === 'sem' ? 0 : num(p.tampo), bancada = top + tampo, fech = p.fech === 'sim' ? num(p.fechA) : 0, base, tp;
    var pg = pedraW(w); if (pg) { top = pg.z0; tampo = pg.esp; bancada = pg.top; }
    if (p.modo === 'dist') { base = bancada + num(p.dist); tp = fech ? H - fech : base + num(p.aereoA); }
    else { tp = H - fech; base = tp - num(p.aereoA); }
    tp = Math.min(tp, H); var altoTop = num(p.altoA) > 0 ? Math.min(H - fech, rodH + num(p.altoA)) : H - fech; return { elev: elev, rodH: rodH, altoZ: elev > 0 ? 0 : rodH, altoTop: altoTop, rod: rod, top: top, bancada: bancada, base: base, aTop: tp, aH: tp - base, fech: fech, H: H, dist: base - bancada, pedra: pg };
  }

  /* ---------- leitura do texto ---------- */
  var NW = { um: 1, uma: 1, dois: 2, duas: 2, 'três': 3, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8 };
  function mm(v, txt) { if (/\d\s*(m|metros?)\b/.test(txt) && v < 10) return Math.round(v * 1000); return v < 100 ? v * 10 : v; }
  function parseItems(txt, layer) {
    var out = [], bad = [];
    String(txt || '').toLowerCase().replace(/(\d),(\d)/g, '$1.$2').split(/[,;\n+]|\s+e\s+(?=\d|um|uma|dois|duas|tr|quat|cinc|seis|balc|gav|port|cant|v[ãa]o|esp|bascul|ripad|painel|nicho|torre|gela|fog|m[áa]q|lava|livre|corr|prat|estant|mesa|espelh|cabec)/).forEach(function (raw) {
      var s = raw.trim().replace(/^(balc[ãa]o|a[ée]reo|arm[áa]rio|guarda[- ]?roupas?|roupeiro|rack|gabinete|c[ôo]moda|criado[- ]?mudo|sapateira|paneleiro|espelheira|maleiro)\s*(com|de)?\s*/, '').replace(/\s+/g, ' ');
      if (!s) return;
      s = s.replace(/\b(um|uma|dois|duas|três|tres|quatro|cinco|seis|sete|oito)\b/g, function (w) { return String(NW[w]); });
      var it = { raw: raw.trim(), w: 0 }, cnt = 0, m;
      var take = function (re) { var r = re.exec(s); if (r) { s = s.replace(r[0], ' '); return num(r[1]); } return 0; };
      it.h = take(/altura\s*(?:de\s*)?(\d+(?:\.\d+)?)/); if (it.h && it.h < 100) it.h *= 10;
      if (/canto/.test(s)) { it.k = 'canto'; s = s.replace(/canto\s*(em\s*)?l?/, ' '); }
      else if (/correr/.test(s)) { it.k = 'correr'; cnt = take(/(\d+)\s*portas?/); it.n = Math.min(4, cnt || 2); s = s.replace(/portas?|de correr|correr/g, ' '); }
      else if (/espelho/.test(s)) { it.k = 'espelho'; s = s.replace(/espelhos?/, ' '); }
      else if (/cabeceira/.test(s)) { it.k = 'painel'; it.label = 'Cabeceira'; if (!it.h) it.h = 1200; s = s.replace(/cabeceira/, ' '); }
      else if (/mesa|escrivaninha|bancada/.test(s)) { it.k = 'mesa'; s = s.replace(/mesa|escrivaninha|bancada/, ' '); }
      else if (/prateleira|estante|aberto/.test(s)) { it.k = 'prat'; cnt = take(/(\d+)\s*prateleiras?/); it.n = cnt || 0; s = s.replace(/prateleiras?|estantes?|abert[oa]s?/g, ' '); }
      else if (/ripad/.test(s)) { it.k = 'ripado'; it.ripa = take(/ripas?\s*(?:de\s*)?(\d+(?:\.\d+)?)/) || 30; it.gap = take(/(?:espa[çc]o|afastad[ao]s?|v[ãa]o|dist[âa]ncia)\s*(?:de\s*)?(\d+(?:\.\d+)?)/) || 20; if (it.ripa <= 10) it.ripa *= 10; if (it.gap <= 6) it.gap *= 10; s = s.replace(/ripad\w*/, ' '); }
      else if (/painel/.test(s)) { it.k = 'painel'; s = s.replace(/painel\s*(liso)?/, ' '); }
      else if (/gavet/.test(s)) { it.k = 'gavetas'; cnt = take(/(\d+)\s*gavetas?/); it.n = cnt || 3; if (/invis|ocult/.test(s)) it.corr = 'invis'; else if (/telesc/.test(s)) it.corr = 'tele'; s = s.replace(/gavete\w*|gavetas?|corredi\w*|invis\w*|ocult\w*|telesc\w*/g, ' '); }
      else if (/bascul/.test(s)) { it.k = 'basc'; cnt = take(/(\d+)\s*basculantes?/); it.n = cnt || 1; s = s.replace(/basculantes?/g, ' '); }
      else if (/nicho/.test(s)) { it.k = 'nicho'; s = s.replace(/nichos?/, ' '); }
      else if (/v[ãa]o|espa[çc]o|livre|gela|refriger|fog[ãa]o|m[áa]quina|lava|torre/.test(s)) {
        it.k = 'vao'; m = /(geladeira|refrigerador|fog[ãa]o|m[áa]quina[^\d]*|lava[- ]lou[çc]as|torre)/.exec(s); it.label = m ? m[1].trim() : '';
        s = s.replace(/v[ãa]o|espa[çc]o|livre|para|pra|geladeira|refrigerador|fog[ãa]o|m[áa]quina( de lavar)?|lava[- ]lou[çc]as|torre|quente/g, ' ');
      }
      else if (/porta/.test(s)) { it.k = 'portas'; cnt = take(/(\d+)\s*portas?/); it.n = cnt || (/portas/.test(s) ? 2 : 1); s = s.replace(/portas?/g, ' '); }
      else { bad.push(raw.trim()); return; }
      m = /(\d+(?:\.\d+)?)/.exec(s); if (m) it.w = mm(num(m[1]), raw.toLowerCase());
      if (it.k === 'portas' && it.n > 4) it.n = 4;
      if ((it.k === 'ripado' || it.k === 'painel') && layer !== 'painel') { bad.push(raw.trim()); return; }
      if (it.k === 'mesa' && layer !== 'balcao') { bad.push(raw.trim()); return; }
      if (it.k === 'espelho' && layer !== 'aereo') { bad.push(raw.trim()); return; }
      if (layer === 'painel' && !/ripado|painel|vao/.test(it.k)) { bad.push(raw.trim()); return; }
      out.push(it);
    });
    return { items: out, bad: bad };
  }
  var NAMES = { portas: function (it) { return it.n + (it.n > 1 ? ' portas' : ' porta'); }, gavetas: function (it) { return 'Gaveteiro ' + it.n + ' gavetas'; }, basc: function (it) { return it.n > 1 ? it.n + ' basculantes' : 'Basculante'; }, nicho: function () { return 'Nicho'; }, vao: function (it) { return it.label ? 'Vão ' + it.label : 'Vão livre'; }, canto: function () { return 'Canto L'; }, ripado: function (it) { return 'Ripado ' + it.ripa + '/' + it.gap; }, painel: function (it) { return it.label || 'Painel liso'; }, correr: function (it) { return it.n + ' portas de correr'; }, espelho: function () { return 'Espelho'; }, mesa: function () { return 'Mesa (tampo)'; }, prat: function (it) { return it.n ? it.n + ' prateleiras' : 'Prateleiras'; } };
  function nameOf(it) { return NAMES[it.k](it); }

  /* ---------- distribuição dos módulos (sempre da esquerda para a direita) ---------- */
  function obstacles(w, layer, hs) {
    var out = [], notes = [];
    (w.aberturas || []).forEach(function (a) {
      var z0 = num(a.peitoril), z1 = z0 + num(a.altura), A = num(a.esquerda), B = A + num(a.largura), nm = a.tag ? (a.tag.charAt(0) === 'P' ? 'porta ' : 'janela ') + a.tag.slice(1) : a.tipo;
      if (B - A < 10) return;
      if (layer === 'painel' || layer === 'alto') { out.push({ a: A, b: B }); return; }
      if (layer === 'balcao') {
        if (a.tipo === 'porta') out.push({ a: A, b: B });
        else if (z0 < hs.bancada - 5) notes.push('A ' + nm + ' começa abaixo do tampo (peitoril ' + Math.round(z0) + ').');
        return;
      }
      if (z1 <= hs.base + 5) return;
      if (a.tipo === 'porta') { out.push({ a: A, b: B }); return; }
      out.push({ a: A, b: B, win: { tag: a.tag || ('J' + (out.length + 1)), nm: nm, top: z1, free: hs.aTop - z1 } });
    });
    var zb0 = layer === 'balcao' ? hs.rod : layer === 'aereo' ? hs.base : layer === 'alto' ? hs.altoZ : 0, zb1 = layer === 'balcao' ? hs.bancada : layer === 'aereo' ? hs.aTop : layer === 'alto' ? hs.altoTop : hs.H;
    (w.pontos || []).forEach(function (pt) {
      var nq = String(pt.nome || '').toLowerCase(), qd = nq.indexOf('quadro') >= 0, vs = nq.indexOf('vaso') >= 0, acd = /ar.?cond/.test(nq); if (!qd && !vs && !acd) return;
      var hw = (num(pt.w) || (qd ? 355 : acd ? 735 : 400)) / 2, hh = (num(pt.h) || (qd ? 379 : acd ? 245 : 753)) / 2, z0 = vs ? 0 : num(pt.z) - hh, z1 = vs ? 753 : num(pt.z) + hh;
      if (acd) { if (z1 <= zb0 + 1 || z0 - 100 >= zb1 - 1) return; out.push({ a: num(pt.x) - hw - 50, b: num(pt.x) + hw + 50 }); notes.push('Ar-condicionado de ' + Math.round(num(pt.x) - hw) + ' a ' + Math.round(num(pt.x) + hw) + ': os móveis deixam o aparelho livre (50 mm de folga dos lados e 100 mm embaixo).'); return; }
      if (z1 <= zb0 + 1 || z0 >= zb1 - 1) return;
      out.push({ a: num(pt.x) - hw - (qd ? 30 : 100), b: num(pt.x) + hw + (qd ? 30 : 100) });
      notes.push((qd ? 'Quadro de disjuntores' : 'Vaso sanitário') + ' de ' + Math.round(num(pt.x) - hw) + ' a ' + Math.round(num(pt.x) + hw) + ': os móveis ' + (qd ? 'deixam o quadro livre (30 mm de folga).' : 'deixam o espaço do vaso livre (100 mm de folga de cada lado).'));
    });
    var q0 = pw(w), topL = layer === 'aereo' ? hs.aTop : layer === 'alto' ? hs.altoTop : 0;
    estrW(w).forEach(function (e) {
      if (e.t === 'col' && e.z1 != null && e.z1 <= zb0 + 1) { notes.push((e.nm === 'Pilar na parede' ? 'Pilar' : e.nm) + ' com ' + Math.round(e.z1) + ' mm de altura: fica abaixo, os móveis passam por cima.'); return; }
      if (e.t === 'col') { out.push({ a: e.x0, b: e.x1 }); notes.push((e.nm === 'Pilar na parede' ? 'Pilar' : e.nm) + ' de ' + Math.round(e.x0) + ' a ' + Math.round(e.x1) + ': os móveis encostam nele.'); return; }
      if (e.t !== 'vigaT' || !topL || e.fundo >= topL - 1) return;
      var opt = (q0.vigaT || {})[e.i];
      if (opt === 'div') { out.push({ a: e.x0, b: e.x1 }); notes.push('Dividido na viga (' + Math.round(e.x0) + ' → ' + Math.round(e.x1) + ').'); }
      else if (opt === 'rec') notes.push('Viga ignorada, encaixe no móvel: recorte de ' + Math.round(e.x1 - e.x0) + ' × ' + Math.round(topL - e.fundo) + ' mm, na profundidade toda (' + Math.round(e.x0) + ' → ' + Math.round(e.x1) + ').');
    });
    var cf = layer === 'aereo' ? coifaPos(P()) : null;
    if (cf && cf.w === w.id) { out.push({ a: cf.x - cf.L / 2, b: cf.x + cf.L / 2, coifa: true }); notes.push('Espaço da coifa: ' + Math.round(cf.L) + ' de largura (' + Math.round(cf.x - cf.L / 2) + ' → ' + Math.round(cf.x + cf.L / 2) + '). Os aéreos encostam nela.'); }
    return { list: out, notes: notes };
  }
  function runLayer(w, L, layer, carry, endCut, hs, depth) {
    var q = pw(w), pr = parseItems(q[layer], layer), items = pr.items, warn = pr.bad.map(function (b) { return 'Não entendi: "' + b + '".'; }), mods = [];
    var sig = items.map(function (it) { return it.k + (it.n || ''); }).join('|'), fx = q.fix[layer];
    if (!fx || fx.sig !== sig) { fx = q.fix[layer] = { sig: sig, w: {} }; }
    items.forEach(function (it, i) { it.i = i; var f = num(fx.w[i]); it.fixed = f > 0 ? f : it.w; it.byText = !(f > 0) && it.w > 0; if (layer === 'painel' && fx.h && num(fx.h[i]) > 0) it.h = num(fx.h[i]); });
    var start = 0, end = L - (endCut || 0);
    if (carry && carry.canto) { mods.push({ k: 'cantoB', a: carry.depth, b: carry.canto, z: null, layer: layer, cL: carry.cL || null }); start = carry.canto; }
    else if (carry && carry.reach) start = carry.depth;
    var ob = obstacles(w, layer, hs), notes = ob.notes;
    var segs = [{ a: start, b: end }];
    ob.list.forEach(function (o) {
      var nx = []; segs.forEach(function (s) { if (o.b <= s.a || o.a >= s.b) { nx.push(s); return; } if (o.low) { nx.push(s); return; } if (o.a - s.a > 1) nx.push({ a: s.a, b: o.a }); if (s.b - o.b > 1) nx.push({ a: o.b, b: s.b }); }); segs = nx;
    });
    var lows = [], sob = [];
    var canto = 0, cL = null;
    if (items.length && items[items.length - 1].k === 'canto') {
      var ct = items.pop(); cL = layer === 'balcao' ? cantoCfg(q.cantoL, ct.fixed, depth) : null; canto = cL ? cL.occA : ct.fixed || (layer === 'aereo' ? 650 : layer === 'alto' ? 1000 : 900);
      var last = segs[segs.length - 1];
      if (!last || last.b < end - 1 || last.b - last.a < canto) { warn.push('O canto L precisa ficar no fim da parede, sem porta no caminho.'); canto = 0; cL = null; }
      else { last.b -= canto; mods.push({ k: 'cantoA', a: end - canto, b: end, it: ct, layer: layer, depth: depth, cL: cL }); ct.calc = cL ? cL.TL : canto; }
    }
    var gp = fx.gap || {};
    segs.forEach(function (sg) { sg.ra = sg.a; sg.rb = sg.b; sg.ka = 'a' + Math.round(sg.a); sg.kb = 'b' + Math.round(sg.b); var ga = num(gp[sg.ka]), gb = num(gp[sg.kb]); if (ga > 0 && ga < sg.b - sg.a - 150) { sg.a += ga; notes.push('Folga de ' + Math.round(ga) + ' mm (' + Math.round(sg.ra) + ' → ' + Math.round(sg.a) + ') para livrar um ponto.'); } if (gb > 0 && gb < sg.b - sg.a - 150) { sg.b -= gb; notes.push('Folga de ' + Math.round(gb) + ' mm (' + Math.round(sg.b) + ' → ' + Math.round(sg.rb) + ') para livrar um ponto.'); } });
    items.forEach(function (it) { if (it.k === 'canto') warn.push('Canto L só no fim da parede (o próximo segue a partir dele).'); });
    items = items.filter(function (it) { return it.k !== 'canto'; });
    var total = segs.reduce(function (s, g) { return s + Math.max(0, g.b - g.a); }, 0);
    if (items.length) {
      var F = 0, n = 0; items.forEach(function (it) { if (it.fixed) F += it.fixed; else n++; });
      var pwid = n ? (total - F) / n : 0, pos = 0, segAt = function (x) { var acc = 0; for (var i = 0; i < segs.length; i++) { var ln = segs[i].b - segs[i].a; if (x < acc + ln || i === segs.length - 1) return i; acc += ln; } return 0; };
      items.forEach(function (it) { var wd = it.fixed || pwid; it.seg = segAt(pos + wd / 2); pos += wd; });
      for (var i = 1; i < items.length; i++) if (items[i].seg < items[i - 1].seg) items[i].seg = items[i - 1].seg;
      segs.forEach(function (sg, si) {
        var mine = items.filter(function (it) { return it.seg === si; }); if (!mine.length) { if (sg.b - sg.a > 150 && layer !== 'painel' && layer !== 'alto') sob.push({ a: sg.a, b: sg.b, t: 'Sobra ' + Math.round(sg.b - sg.a) + ' mm sem móvel (' + Math.round(sg.a) + ' → ' + Math.round(sg.b) + ').' }); return; }
        var Fs = 0, ns = 0; mine.forEach(function (it) { if (it.fixed) Fs += it.fixed; else ns++; });
        var ln = sg.b - sg.a, pw2 = ns ? (ln - Fs) / ns : 0, x = sg.a;
        if (ns && pw2 < 150) warn.push('Não cabe: faltam ' + Math.round(150 * ns - (ln - Fs)) + ' mm neste trecho. Diminua uma medida fixa.');
        if (!ns && ln - Fs > 5 && layer !== 'painel' && layer !== 'alto') sob.push({ a: x + Fs, b: sg.b, t: 'Sobra ' + Math.round(ln - Fs) + ' mm (' + Math.round(x + Fs) + ' → ' + Math.round(sg.b) + '). Deixe uma medida em branco para dividir.' });
        if (!ns && Fs - ln > 5) warn.push('Passa ' + Math.round(Fs - ln) + ' mm do espaço livre (' + Math.round(ln) + ' mm).');
        mine.forEach(function (it) {
          var wd = it.fixed || Math.max(pw2, 0); it.calc = wd;
          var m = { k: it.k, a: x, b: Math.min(x + wd, sg.b + (ns ? 0 : 0)), it: it, layer: layer, depth: depth, si: si };
          lows.forEach(function (o) { if (m.a < o.b && m.b > o.a) m.low = Math.max(m.low || 0, o.low); });
          if (m.b - m.a > 1) mods.push(m); x += wd;
        });
      });
    }
    mods.sort(function (a, b) { return a.a - b.a; });
    if (layer === 'aereo' && fx.dz) mods.forEach(function (m) { if (m.it && num(fx.dz[m.it.i])) m.zb = hs.base + num(fx.dz[m.it.i]); });
    var EG = estrW(w), vigas = [];
    if (layer === 'aereo' || layer === 'alto') {
      var tL = layer === 'aereo' ? hs.aTop : hs.altoTop;
      EG.forEach(function (e) {
        if (e.t !== 'viga' || e.fundo >= tL - 1) return; var ign = (q.vigaOpt || {})[layer + e.i] === 'ign', hit = false;
        mods.forEach(function (m) { if (m.k === 'vao' || m.a >= e.x1 - 1 || m.b <= e.x0 + 1) return; hit = true; if (ign) notes.push('Encaixe da viga no ' + (m.it ? nameOf(m.it).toLowerCase() : 'móvel') + ': recorte de ' + Math.round(Math.min(m.b, e.x1) - Math.max(m.a, e.x0)) + ' × ' + Math.round(tL - e.fundo) + ' × ' + Math.round(e.av) + ' mm em cima, na parte de trás do móvel.'); else m.zt = Math.min(m.zt || tL, e.fundo); });
        if (hit) { vigas.push(e); if (!ign) notes.push('Embaixo da viga (' + Math.round(e.x0) + ' → ' + Math.round(e.x1) + '): o móvel termina no fundo dela, a ' + Math.round(e.fundo) + ' do chão.'); }
      });
      EG.forEach(function (e) { if (e.t !== 'vigaT' || e.fundo >= tL - 1 || (q.vigaT && q.vigaT[e.i])) return; if (mods.some(function (m) { return m.k !== 'vao' && m.a < e.x1 - 1 && m.b > e.x0 + 1; })) vigas.push(e); });
    }
    var pgL = layer === 'balcao' ? hs.pedra : null;
    if (pgL) {
      [['cuba', 'cuba'], ['cook', 'cooktop']].forEach(function (o) {
        var f = pgL[o[0]]; if (!f) return;
        var under = mods.filter(function (m) { return m.k !== 'vao' && m.a < f.b && m.b > f.a; });
        if (!under.length) warn.push('Atenção: a ' + o[1] + ' (' + Math.round(f.a) + ' → ' + Math.round(f.b) + ') ficou sem balcão embaixo.');
        under.forEach(function (m) { if (m.k !== 'gavetas') return; if (o[0] === 'cuba') warn.push('Atenção: gaveteiro embaixo da cuba. Troque por um módulo de portas.'); else notes.push('Gaveteiro embaixo do cooktop: a 1ª gaveta precisa ser rebaixada (o cooktop entra uns 60 mm na caixa).'); });
      });
    }
    if (layer === 'balcao' || layer === 'alto') EG.forEach(function (e) {
      if (e.t !== 'solta') return; var fr = e.dist - depth;
      if (fr < 600 && mods.some(function (m) { return m.k !== 'vao' && m.a < e.x1 && m.b > e.x0; })) warn.push('Atenção: a coluna solta fica a ' + Math.max(0, Math.round(fr)) + ' mm da frente do móvel. Porta e gaveta precisam de uns 600 mm para abrir e passar.');
    });
    var wins = [];
    if (layer === 'aereo' && pr.items.length) {
      if (!q.janela) q.janela = {};
      ob.list.forEach(function (o) {
        if (!o.win || o.a >= end || o.b <= start) return;
        var wi = o.win, opt = q.janela[wi.tag] || (wi.free >= 200 ? 'basc' : wi.free >= 80 ? 'prat' : 'nada');
        var left = start, right = end;
        mods.forEach(function (m) { if (m.b <= o.a + 1) left = Math.max(left, m.b); if (m.a >= o.b - 1) right = Math.min(right, m.a); });
        var wn = { tag: wi.tag, nm: wi.nm, free: wi.free, opt: opt, a: left, b: right, top: wi.top };
        wins.push(wn);
        if (opt === 'basc' && wi.free < 200) { warn.push('Sobre a ' + wi.nm + ' não cabe basculante (só ' + Math.max(0, Math.round(wi.free)) + ' mm). Escolha prateleira ou nada.'); wn.opt = 'nada'; }
        else if (opt === 'prat' && wi.free < 60) { warn.push('Sobre a ' + wi.nm + ' não cabe prateleira (só ' + Math.max(0, Math.round(wi.free)) + ' mm).'); wn.opt = 'nada'; }
        if (wn.opt !== 'nada') { mods.push({ k: 'sobre', opt: wn.opt, a: left, b: right, low: wi.top, layer: layer, depth: depth, wn: wn }); notes.push('Sobre a ' + wi.nm + ': ' + (wn.opt === 'basc' ? 'basculante' : 'prateleira') + ' de ' + Math.round(right - left) + ' × ' + Math.round(wn.opt === 'basc' ? wi.free : 25) + ', encostado nos aéreos dos lados.'); }
      });
      mods.sort(function (a, b) { return a.a - b.a; });
    }
    sob.forEach(function (o) { if (!mods.some(function (m) { return m.k === 'sobre' && m.a <= o.a + 1 && m.b >= o.b - 1; })) warn.push(o.t); });
    var lastM = mods[mods.length - 1], reach = !!lastM && lastM.b >= L - 2 && lastM.k !== 'vao' && layer !== 'painel';
    return { segs: segs, wins: wins, items: items, mods: mods, warn: warn, notes: notes, canto: canto && layer !== 'painel' ? canto : 0, cL: canto ? cL : null, reach: reach, total: total, all: pr.items, vigas: vigas };
  }
  function solve() {
    var R = RM(), segs = X3().layout(), p = P(), res = {};
    ['balcao', 'aereo', 'alto', 'painel'].forEach(function (layer) {
      var depth = layer === 'balcao' ? num(p.balcaoP) : layer === 'aereo' ? num(p.aereoP) : layer === 'alto' ? num(p.altoP) : 35, carry = null, first = null;
      segs.forEach(function (sg, i) {
        var w = sg.w, H = wallH(w), hs = heights(H, w), endCut = 0;
        var nextAng = i < segs.length - 1 ? num(segs[i + 1].w.interno) || 90 : (R.fechado ? num(segs[0].w.interno) || 90 : 0);
        if (R.fechado && i === segs.length - 1 && first && first.startsAtCorner && Math.abs(nextAng - 90) < 3) endCut = depth;
        var ang = num(w.interno) || 90, c = i > 0 && Math.abs(ang - 90) < 3 && layer !== 'painel' ? carry : null;
        var r = runLayer(w, sg.len, layer, c, endCut, hs, depth);
        if (i === 0) first = { startsAtCorner: r.mods.length && r.mods[0].a < 2 && r.mods[0].k !== 'vao' };
        r.hs = hs; r.sg = sg;
        res[w.id] = res[w.id] || {}; res[w.id][layer] = r;
        carry = (i < segs.length - 1 && Math.abs(nextAng - 90) < 3) ? (r.cL ? { canto: r.cL.TR, reach: r.reach, depth: r.cL.DL, cL: r.cL } : { canto: r.canto, reach: r.reach, depth: depth }) : null;
      });
    });
    return { segs: segs, res: res };
  }

  /* ---------- cálculo por peças: o mesmo motor da planilha Cozinhas 2.7 (MAS Orçamentos) ---------- */
  var PCALC = null, PC_LAMS = ['LAM 1C', 'LAM 2C', 'LAM 1C 1L', 'LAM 2C 1L', 'LAM 1C 2L', 'LAM 2C 2L', 'LAM 1L', 'LAM 2L', 'NÃO LAMINAR'];
  var PC_LAMN = { 'LAM 1C': 'Fita em 1 comprimento', 'LAM 2C': 'Fita nos 2 comprimentos', 'LAM 1C 1L': '1 comprimento + 1 largura', 'LAM 2C 1L': '2 comprimentos + 1 largura', 'LAM 1C 2L': '1 comprimento + 2 larguras', 'LAM 2C 2L': 'Fita nos 4 lados', 'LAM 1L': '1 largura', 'LAM 2L': '2 larguras', 'NÃO LAMINAR': 'Sem fita' };
  function pcModelo() {
    try { var t = localStorage.getItem('mas.modelo'); if (t) return JSON.parse(t); } catch (e) {}
    if (window.__masModeloObj) return JSON.parse(JSON.stringify(window.__masModeloObj));
    return JSON.parse(document.getElementById('masModelo').textContent);
  }
  function pcCalc() { if (!PCALC) PCALC = new MASCalc.Calc(pcModelo()); return PCALC; }
  function pcOn() { var p = P(); return p.calcModo === 'pecas'; }
  function dv(v, d) { return v === '' || v == null || isNaN(num(v)) ? d : num(v); }
  function pcCfg() { var p = P(); if (!p.pcCfg) p.pcCfg = JSON.parse(JSON.stringify(USER.pcCfg || {})); return p.pcCfg; }
  function pcPad() {
    var p = P(), c = pcCfg(), cx = corOf(p.caixa).n, fr = corOf(p.portas).n, fF = dv(c.fitaF, 1);
    return { C3: dv(p.espCaixa, 18), C4: dv(p.espFundo, 6), C5: dv(p.espFrente, 18), C6: dv(p.espCaixa, 18), C7: cx, C8: cx, C9: fr, C10: fr,
      C11: c.fundo || 'Sobreposto', C12: dv(c.sobra, 4), C13: dv(c.avanco, 25), C14: dv(c.folga, 4), C15: p.puxador === 'cava' ? 'Cava 45' : 'Convencional', C16: dv(c.hpux, 35),
      LAM_CAIXA: c.fita4 ? '4 lados' : 'Só na frente', FITA_ESP: fF, FITA_ESP_CAIXA: dv(c.fitaC, fF), LAM_RULES: c.lamRules || {} };
  }
  function pcLetra(n) { var s = ''; n++; while (n) { var r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = (n - 1 - r) / 26; } return s; }
  var PC_GAV = [250, 300, 350, 400, 450, 500, 550, 600, 650, 700];
  /* ---------- canto L do balcão: padrão do marceneiro (desenho balcao_L.dae) ----------
     x: ao longo da parede da esquerda (onde o canto termina), indo para a parede da direita; y: ao longo da parede da direita,
     y = 0 na ponta da lateral direita e y = TR na parede da esquerda; z: do pé do móvel (sem rodapé) para cima. */
  var CL = { recuo: 20, reb: 7, recF: 5 };
  function cantoCfg(c, TLt, D) {
    var p = P(), eb = num(p.espFundo) || 6; c = c || {};
    var reb = c.fundo === 'reb', DL = num(c.dl) > 0 ? num(c.dl) : Math.round(D - 1), DR = num(c.dr) > 0 ? num(c.dr) : Math.round(D - eb - 1);
    var TL = TLt > 0 ? TLt : DR + 518, TR = num(c.tr) > 0 ? num(c.tr) : DL + 518;
    return { TL: TL, TR: TR, DL: DL, DR: DR, reb: reb, eb: eb, occA: TL + (reb ? CL.reb : eb) };
  }
  function cantoGeo(cf, H) {
    var p = P(), e = num(p.espCaixa) || 18, ef = num(p.espFrente) || 18, eb = cf.eb, TL = cf.TL, TR = cf.TR, DL = cf.DL, DR = cf.DR, rb = cf.reb ? CL.reb : 0;
    var cx = TL - DR, cy = TR - DL, xe = TL - rb, yf = TR - CL.recuo - e, zp = Math.round((H - 3 * e) / 2), out = [];
    var add = function (id, ax, x0, x1, y0, y1, z0, z1, lam, papel) { out.push({ id: id, ax: ax, x0: x0, x1: x1, y0: y0, y1: y1, z0: z0, z1: z1, lam: lam, papel: papel }); };
    add('lateral_esquerda', 'z', 0, e, cy, TR, 0, H, 'LAM 2C', 'caixa');
    add('lateral_direita', 'z', cx, TL + rb, 0, e, 0, H, 'LAM 2C', 'caixa');
    add('base_esquerda', 'x', e, cx, cy, yf, 0, e, 'LAM 1C', 'caixa');
    add('base_direita', 'y', cx, xe, e, yf, 0, e, 'LAM 1C', 'caixa');
    add('fundo_18', 'z', e, xe, yf, yf + e, 0, H, 'NÃO LAMINAR', 'caixa');
    if (cf.reb) add('fundo_direito', 'z', TL + rb - CL.recF - eb, TL + rb - CL.recF, 0, yf + e - 1, 0, H - 1, 'NÃO LAMINAR', 'fundo');
    else add('fundo_direito', 'z', TL, TL + eb, 0, yf + e - 1, 0, H - 1, 'NÃO LAMINAR', 'fundo');
    add('travessa_traseira', 'y', xe - 80, xe, e, yf, H - e, H, 'NÃO LAMINAR', 'caixa');
    add('travessa_frente_direita', 'y', cx, cx + 80, e, yf, H - e, H, 'LAM 1C', 'caixa');
    add('travessa_frente_esquerda', 'x', e, cx, cy, cy + 80, H - e, H, 'LAM 1C', 'caixa');
    add('travessa_atravessada', 'x', e, xe, cy, cy + 80, H - 2 * e, H - e, 'LAM 1C', 'caixa');
    add('prateleira_esquerda', 'x', e, xe, cy + 20, yf, zp, zp + e, 'LAM 1C', 'caixa');
    add('prateleira_direita', 'y', cx + 20, xe, e, yf, zp + e, zp + 2 * e, 'LAM 1C', 'caixa');
    add('porta_esquerda', 'z', 3, cx - 4, cy - ef, cy, 3, H - 3, 'LAM 2C 2L', 'frente');
    add('porta_direita', 'z', cx - ef, cx, 3, cy - 3 - ef, 3, H - 3, 'LAM 2C 2L', 'frente');
    add('uniao_bases', 'y', cx - 100, cx + 100, cy, yf - 50, -e, 0, 'NÃO LAMINAR', 'caixa');
    return out;
  }
  function cantoPecas(cf, H) {
    var pd = pcPad(), F = MASCalc.fmt, mc = pd.C7 + F(pd.C3) + 'mm', mf = pd.C7 + F(pd.C4) + 'mm', mfr = pd.C9 + F(pd.C5) + 'mm', q4 = pd.LAM_CAIXA === '4 lados';
    var geo = cantoGeo(cf, H), pecas = geo.map(function (g) {
      var d = { x: g.x1 - g.x0, y: g.y1 - g.y0, z: g.z1 - g.z0 }, th = Math.min(d.x, d.y, d.z), comp = d[g.ax], larg = ['x', 'y', 'z'].filter(function (k) { return k !== g.ax; }).map(function (k) { return d[k]; }).filter(function (v) { return v !== th; })[0] || th;
      var lam = g.lam; if (q4 && g.papel === 'caixa' && lam !== 'NÃO LAMINAR') lam = 'LAM 2C 2L';
      return { id: g.id, nome: g.id, qtd: 1, comp: Math.round(comp * 10) / 10, larg: Math.round(larg * 10) / 10, lam: lam, papel: g.papel, mat: g.papel === 'frente' ? mfr : g.papel === 'fundo' ? mf : mc };
    });
    var ferr = [['Dobradiças 175°', 4]]; if (P().puxador !== 'cava') ferr.push(['Puxador', 1]);
    return { pecas: pecas, geo: geo, ferr: ferr };
  }
  /* vista explodida: o L girado para a câmera ver as duas frentes */
  var CL_EXP = { lateral_esquerda: [-200, 0, 0], lateral_direita: [0, -200, 0], base_esquerda: [0, 0, -180], base_direita: [0, 0, -180], uniao_bases: [0, 0, -330], fundo_18: [0, 220, 0], fundo_direito: [220, 0, 0],
    travessa_traseira: [0, 0, 380], travessa_frente_direita: [0, 0, 380], travessa_frente_esquerda: [0, 0, 380], travessa_atravessada: [0, 0, 230], prateleira_direita: [0, 0, 90], porta_esquerda: [-520, -520, -40], porta_direita: [-520, -520, -40] };
  function cantoDet(md, dm) {
    var out = [], grp = [], TR = md.cL.TR;
    md.geo.forEach(function (g, i) {
      var pc = md.pecas.filter(function (x) { return x.id === g.id; })[0]; if (!pc) return;
      var G = { n: grp.length + 1, nome: g.id, q: 1, pc: [pc] }; grp.push(G);
      var o = CL_EXP[g.id] || [0, 0, 0], x0 = g.x0 + o[0], x1 = g.x1 + o[0], y0 = g.y0 + o[1], y1 = g.y1 + o[1];
      out.push({ g: G, o: [-o[1], o[0], o[2]], x0: TR - y1, x1: TR - y0, y0: x0, y1: x1, z0: g.z0 + o[2], z1: g.z1 + o[2], kind: g.papel === 'frente' ? 'frente' : g.papel === 'fundo' ? 'fundo' : 'caixa' });
    });
    return { boxes: out, grp: grp, W: md.cL.TR, H: dm.z1 - dm.z0, D: md.cL.TL, az: .78, el: .72 };
  }
  function pcMap(m, layer, hs, qw) {
    var p = P(), L = Math.round(m.b - m.a), k = m.k, it = m.it || {}, n = it.n || 0;
    if (L < 50) return null;
    if (layer === 'balcao') {
      var A = Math.round(hs.top - hs.rod), D = Math.round(num(p.balcaoP)), e = { B5: L, C5: A, D5: D };
      if (k === 'portas') return { sheet: n === 1 ? 'Blc1P' : 'Blc2P', ent: e, aprox: n > 2 };
      if (k === 'gavetas') { var ct = corrOf(qw, layer, it.i, it), pg = PC_GAV.filter(function (v) { return v <= D - 50; }).pop() || 250; return { sheet: 'Gaveteiro', ent: Object.assign(e, { E5: n || 3, G6: ct === 'invis' ? 'trilho invisível' : 'trilho telescópico', F7: pg }) }; }
      if (k === 'nicho' || k === 'prat') return { sheet: 'BlcSP', ent: e };
      if (k === 'basc') return { sheet: 'Blc1P', ent: e, aprox: true };
      if (k === 'cantoA' && m.cL) { var cpz = cantoPecas(m.cL, A); return { pecas: cpz.pecas, geo: cpz.geo, ferr: cpz.ferr, cL: m.cL, titulo: 'Balcão canto L' }; }
      if (k === 'cantoA') return { sheet: L >= 900 ? 'BlcCanto2P' : 'BlcCanto1P', ent: Object.assign(e, { G7: D }) };
      return null;
    }
    if (layer === 'aereo') {
      var z0 = m.zb != null ? m.zb : m.low ? Math.max(hs.base, m.low) : hs.base, Aa = Math.round((m.zt || hs.aTop) - z0), Da = Math.round(num(p.aereoP)), ea = { B5: L, C5: Aa, D5: Da };
      if (Aa < 100) return null;
      if (k === 'portas') return { sheet: n === 1 ? 'Aer1P' : 'Aer2P', ent: ea, aprox: n > 2 };
      if (k === 'basc') return n > 1 ? { sheet: 'AerBascMultipPtas (horiz)', ent: Object.assign(ea, { E2: n }) } : { sheet: 'AerBasc1p', ent: ea };
      if (k === 'cantoA') return { sheet: L >= 800 ? 'AerCanto2P' : 'AerCanto1P', ent: ea };
      if (k === 'sobre' && m.opt === 'basc') return { sheet: 'AerBasc1p', ent: ea };
      if (k === 'sobre' && m.opt === 'prat') return { pecas: [{ id: 'p1', nome: 'Prateleira_sobre_janela', qtd: 1, comp: L, larg: Da, lam: 'LAM 1C', papel: 'caixa' }] };
      return null;
    }
    return null;
  }
  function pcAj() { var p = P(); if (!p.pcAj) p.pcAj = {}; return p.pcAj; }
  function pcExtras() { var p = P(); if (!p.pcExtras) p.pcExtras = []; return p.pcExtras; }
  function pcMatCaixa() { var pd = pcPad(); return pd.C7 + MASCalc.fmt(pd.C3) + 'mm'; }
  /* peças e material de peças soltas (prateleira sobre a janela, peças manuais) */
  function pcSoltas(list, pad) {
    var material = [], idx = {}, F = MASCalc.fmt, soma = function (nm, q) { if (nm in idx) material[idx[nm]][1] += q; else { idx[nm] = material.length; material.push([nm, q]); } };
    list.forEach(function (x) {
      var q = num(x.qtd), c = num(x.comp), l = num(x.larg); if (!(q > 0 && c > 0 && l > 0)) return;
      soma('Chapa ' + x.mat, q * c * l / 1e6);
      var f = MASCalc.fitaMM(MASCalc.lam(x.lam), c, l); if (f) soma('M. fita ' + x.mat + ' — fita ' + F(x.papel === 'caixa' ? pad.FITA_ESP_CAIXA : pad.FITA_ESP) + 'mm', q * f / 1000);
    });
    return material;
  }
  function pcUn(nome) { var n = String(nome).toLowerCase(); if (n.indexOf('chapa') === 0) return 'm²'; if (n.indexOf('m. fita') === 0 || n.indexOf('perfil') >= 0 || n.indexOf('cava') >= 0) return 'm'; return 'un'; }
  function pcPreco(nome) {
    var pp = USER.pp || {}, v = pp[nome];
    if ((v === '' || v == null) && String(nome).indexOf('M. fita ') === 0) v = pp['*fita'];
    return v === '' || v == null || isNaN(num(v)) ? null : num(v);
  }
  function pcQuebra(nome) { var c = pcCfg(), n = String(nome); if (n.indexOf('Chapa ') === 0) return dv(c.qChapa, 0); if (n.indexOf('M. fita ') === 0) return dv(c.qFita, 0); return 0; }
  function pcCusto(material, fac) {
    var t = 0, sem = []; material.forEach(function (m) { if (typeof m[1] !== 'number') return; var pr0 = pcPreco(m[0]); if (pr0 == null) { if (!/^Módulo: /.test(m[0])) sem.push(m[0]); return; } var f0 = fac && fac[m[0]]; t += f0 ? m[1] * f0 * pr0 : m[1] * (1 + pcQuebra(m[0]) / 100) * pr0; });
    return { v: t, sem: sem };
  }
  /* todos os módulos do projeto calculados peça por peça */
  function pcAll(S) {
    S = S || solve();
    var calc = pcCalc(), pad = pcPad(), out = { mods: [], byKey: {}, byMod: {}, fora: [], material: [], tot: 0, sem: [], pecas: 0, m2: 0 }, n = 0, aj = pcAj();
    S.segs.forEach(function (sg) {
      var w = sg.w, rr = S.res[w.id], qw = pw(w);
      ['balcao', 'aereo'].forEach(function (ly) {
        rr[ly].mods.forEach(function (m) {
          if (m.k === 'vao' || m.k === 'cantoB' || m.k === 'espelho' || (m.k === 'sobre' && m.opt === 'nada')) return;
          var mp = pcMap(m, ly, rr[ly].hs, qw), nm = m.k === 'sobre' ? (m.opt === 'basc' ? 'Basculante sobre a janela' : 'Prateleira sobre a janela') : m.it ? nameOf(m.it) : 'Módulo';
          if (!mp) { out.fora.push('Parede ' + w.id + ': ' + nm + ' (' + (ly === 'balcao' ? ambOf().L.balcao : 'aéreo').toLowerCase() + ')'); return; }
          var key = w.id + '|' + ly + '|' + (m.it ? m.it.i : m.k + Math.round(m.a)) + '|' + (mp.sheet || 'pecas'), letra = pcLetra(n++), r, titulo;
          if (mp.sheet) {
            titulo = calc.mod(mp.sheet).titulo;
            try { r = calc.pecasItem(pad, { sheet: mp.sheet, modelo: titulo, entradas: Object.assign({ A5: 1, C7: letra }, mp.ent), ajustes: aj[key] || {} }); }
            catch (er) { out.fora.push('Parede ' + w.id + ': ' + nm + ' (erro no cálculo)'); return; }
            r.material.push(['Módulo: ' + titulo, 1]);
          } else {
            titulo = nm;
            var mat = pcMatCaixa(), ps = mp.pecas.map(function (x) { var y = Object.assign({}, x, { mat: x.mat || mat, nome: x.nome + '_' + letra }), a = (aj[key] || {})[x.id]; if (a) { if (a.qtd != null) y.qtd = a.qtd; if (a.comp != null) y.comp = a.comp; if (a.larg != null) y.larg = a.larg; y.ajustado = true; y.orig = x; } return y; }).filter(function (x) { return x.qtd > 0; });
            r = { pecas: ps, material: pcSoltas(ps, pad).concat(mp.ferr || []).concat(mp.titulo ? [['Módulo: ' + mp.titulo, 1]] : []) };
          }
          var cu = pcCusto(r.material), md = { key: key, wall: w.id, layer: ly, nm: nm, letra: letra, sheet: mp.sheet || '', titulo: titulo, ent: mp.ent || {}, aprox: !!mp.aprox, pecas: r.pecas, material: r.material, custo: cu.v, geo: mp.geo || null, cL: mp.cL || null };
          out.mods.push(md); out.byKey[key] = md; out.byMod[w.id + '|' + ly + '|' + (m.it ? m.it.i : m.k + Math.round(m.a))] = md; out.tot += cu.v; cu.sem.forEach(function (s2) { if (out.sem.indexOf(s2) < 0) out.sem.push(s2); });
        });
      });
    });
    var ex = pcExtras().map(function (x, i) { return Object.assign({ id: 'm' + i, papel: x.papel || 'caixa' }, x, { qtd: num(x.qtd), comp: num(x.comp), larg: num(x.larg) }); });
    if (ex.length) { var mx = pcSoltas(ex, pad), cx = pcCusto(mx); out.extras = { pecas: ex, material: mx, custo: cx.v }; out.tot += cx.v; cx.sem.forEach(function (s2) { if (out.sem.indexOf(s2) < 0) out.sem.push(s2); }); }
    out.plano = pcPlano(out);
    if (pcCfg().orcChapa !== 'm2') {
      var fac = {}; out.plano.mats.forEach(function (m) { if (!m.erro && m.m2pecas) fac['Chapa ' + m.mat] = m.m2chapas / m.m2pecas; }); out.fac = fac; out.tot = 0; out.sem = [];
      out.mods.concat(out.extras ? [out.extras] : []).forEach(function (md) { var cu = pcCusto(md.material, fac); md.custo = cu.v; out.tot += cu.v; cu.sem.forEach(function (s2) { if (out.sem.indexOf(s2) < 0) out.sem.push(s2); }); });
    }
    var agg = {}, ordem = [];
    out.mods.concat(out.extras ? [out.extras] : []).forEach(function (md) {
      md.material.forEach(function (m) { if (typeof m[1] !== 'number') return; if (!(m[0] in agg)) { agg[m[0]] = 0; ordem.push(m[0]); } agg[m[0]] += m[1]; });
      md.pecas.forEach(function (pc) { if (typeof pc.qtd === 'number') { out.pecas += pc.qtd; if (typeof pc.comp === 'number' && typeof pc.larg === 'number') out.m2 += pc.qtd * pc.comp * pc.larg / 1e6; } });
    });
    var cat = function (nm) { return /^Chapa/.test(nm) ? 0 : /^M\. fita/.test(nm) ? 1 : /^Módulo: /.test(nm) ? 3 : 2; };
    ordem.sort(function (a, b) { return cat(a) - cat(b) || (a < b ? -1 : a > b ? 1 : 0); });
    out.material = ordem.filter(function (nm) { return Math.abs(agg[nm]) > 1e-9; }).map(function (nm) { var q = agg[nm], f0 = out.fac && out.fac[nm], pr0 = pcPreco(nm), qb = f0 ? 0 : pcQuebra(nm); if (f0) q *= f0; return { nome: nm, q: q, un: pcUn(nm), preco: pr0, quebra: qb, total: pr0 == null ? 0 : q * (1 + qb / 100) * pr0 }; });
    return out;
  }
  function pcSaveUser() { try { localStorage.setItem('mas.user', JSON.stringify(USER)); } catch (e) {} }

  /* ---------- produzir: plano da seccionadora, lista de peças para a revenda (.xlsx) e PDF do plano ---------- */
  function secCfg() {
    var c = USER.secCfg || {}, D = Math.max(1, dv(c.D, 6)), cima = c.fresa === 'cima';
    return { proc: c.proc === 'nest' ? 'nest' : 'sec', C: dv(c.C, 2750), L: dv(c.L, 1830), serra: dv(c.serra, 4.4), refilo: dv(c.refilo, 10), D: D, cima: cima, gap: Math.max(D, dv(c.gap, D)), borda: Math.max(0, dv(c.borda, 10)) };
  }
  /* cadastro da chapa (junto do preço): com/sem veio e tamanho */
  function chapaCad(b, mat, cfg) {
    USER.chapas = USER.chapas || {}; var c = USER.chapas[mat] = USER.chapas[mat] || {}, up = function () { pcSaveUser(); pcLater(); };
    var w = el('div', 'pc-chcad');
    w.appendChild(chips([{ k: 's', n: 'Com veio' }, { k: 'n', n: 'Sem veio' }], chapaVeio(mat) ? 's' : 'n', function (k) { c.veio = k === 's'; pcSaveUser(); pcRender(); curRefresh && curRefresh(); }));
    var sz = el('div', 'rm-grid2 pj-prices');
    [['C', 'Chapa: comp. (mm)', cfg ? cfg.C : 2750], ['L', 'Chapa: larg. (mm)', cfg ? cfg.L : 1830]].forEach(function (f) { var fl = field(f[1], c[f[0]], function (v) { c[f[0]] = v; up(); }, String(f[2])); fl.querySelector('input').inputMode = 'decimal'; sz.appendChild(fl); });
    w.appendChild(sz); b.appendChild(w);
  }
  /* chapa com veio: o que o usuário cadastrou em Material e preços; sem cadastro, madeirados = com veio */
  function chapaVeio(mat, wood) {
    var c = (USER.chapas || {})[mat];
    if (c && typeof c.veio === 'boolean') return c.veio;
    wood = wood || woodNames();
    return wood.indexOf(String(MASCalc.separar(mat)[0]).toLowerCase()) >= 0;
  }
  function pcPlano(A) {
    var cfg = secCfg(), wood = woodNames(), grupos = {}, ordem = [], num0 = 0, erros = [];
    var push = function (pc, md) {
      if (typeof pc.qtd !== 'number' || typeof pc.comp !== 'number' || typeof pc.larg !== 'number') return;
      var veio = chapaVeio(pc.mat, wood);
      if (!grupos[pc.mat]) { grupos[pc.mat] = []; ordem.push(pc.mat); }
      for (var k = 0; k < pc.qtd; k++) grupos[pc.mat].push({ nome: MASCalc.nomePeca(pc.nome, md ? md.letra : '') || pc.nome, mod: md ? md.letra + ' · ' + md.titulo : 'Peça manual', c: pc.comp, l: pc.larg, lam: pc.lam, mat: pc.mat, veio: veio });
    };
    A.mods.forEach(function (md) { md.pecas.forEach(function (pc) { push(pc, md); }); });
    if (A.extras) A.extras.pecas.forEach(function (pc) { push(pc, null); });
    var mats = ordem.map(function (m) {
      /* nesting: o afastamento vale entre as LINHAS DE CORTE do DXF; por cima da linha, cada contorno já tem meia fresa a mais */
      var cc = (USER.chapas || {})[m] || {}, mc = Object.assign({}, cfg, { C: dv(cc.C, cfg.C), L: dv(cc.L, cfg.L) });
      var ch = mc.proc === 'nest' ? MASSec.nesting(grupos[m], Object.assign({}, mc, { gap: mc.gap + (mc.cima ? mc.D : 0), borda: mc.borda + (mc.cima ? mc.D / 2 : 0) })) : MASSec.otimizar(grupos[m], mc);
      if (!ch) { erros.push(m); return { mat: m, cfg: mc, chapas: [], erro: true, pecas: grupos[m].length }; }
      var ap = 0; ch.forEach(function (c) { ap += c.area; });
      return { mat: m, cfg: mc, chapas: ch, n: ch.length, pecas: grupos[m].length, m2pecas: ap / 1e6, m2chapas: ch.length * mc.C * mc.L / 1e6, aprov: ap / (ch.length * mc.C * mc.L) };
    });
    /* ID de cada peça: letra da chapa + nº de lados com fita + nº da peça na chapa (ex.: B101) */
    var gi = 0; mats.forEach(function (m) { (m.chapas || []).forEach(function (ch) { ch.letra = pcLetra(gi++); ch.idx = gi; ch.pecas.forEach(function (p, i) { var L = MASCalc.LADOS[MASCalc.lam(p.u.lam)] || [0, 0, 0, 0], nl = L[0] + L[1] + L[2] + L[3]; p.k = ++num0; p.id = p.num = ch.letra + nl + (i + 1 < 10 ? '0' : '') + (i + 1); }); }); });
    return { cfg: cfg, mats: mats, erros: erros };
  }
  function prodBase() { var R = RM(); return (String(R.obra || P().cliente || '').trim() ? window.__masClean(R.obra || P().cliente) + '-' : '') + window.__masClean(R.ambiente || 'projeto'); }
  /* lista para a revenda: mesmas colunas da exportação da planilha (Qtd, Comp, Larg, Nome, Comp1, Comp2, Larg1, Larg2, Material) */
  function pcListaRevRows(A) {
    var fl = pcCalc().lamFlags(), rows = [['Qtd', 'Comp', 'Larg', 'Nome', 'Comp1', 'Comp2', 'Larg1', 'Larg2', 'Material']];
    var add = function (pc) { if (typeof pc.qtd !== 'number') return; var f = fl(pc.lam); rows.push([pc.qtd, pc.comp, pc.larg, pc.nome, f[0] ? 'x' : '', f[1] ? 'x' : '', f[2] ? 'x' : '', f[3] ? 'x' : '', pc.mat]); };
    A.mods.forEach(function (md) { md.pecas.forEach(add); });
    if (A.extras) A.extras.pecas.forEach(add);
    return rows;
  }
  function xlsxBytes(rows, sheetName) {
    var esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
    var col = function (i) { var s = ''; i++; while (i) { var r = (i - 1) % 26; s = String.fromCharCode(65 + r) + s; i = (i - 1 - r) / 26; } return s; };
    var sd = rows.map(function (r, ri) { return '<row r="' + (ri + 1) + '">' + r.map(function (v, ci) { var ref = col(ci) + (ri + 1); if (typeof v === 'number') return '<c r="' + ref + '"><v>' + v + '</v></c>'; if (v === '' || v == null) return ''; return '<c r="' + ref + '" t="inlineStr"' + (ri === 0 ? ' s="1"' : '') + '><is><t>' + esc(v) + '</t></is></c>'; }).join('') + '</row>'; }).join('');
    var X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', enc = new TextEncoder();
    var files = [
      ['[Content_Types].xml', X + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
      ['_rels/.rels', X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', X + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="' + esc(sheetName) + '" sheetId="1" r:id="rId1"/></sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
      ['xl/styles.xml', X + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf/><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>'],
      ['xl/worksheets/sheet1.xml', X + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="3" width="9" customWidth="1"/><col min="4" max="4" width="28" customWidth="1"/><col min="5" max="8" width="8" customWidth="1"/><col min="9" max="9" width="26" customWidth="1"/></cols><sheetData>' + sd + '</sheetData></worksheet>']
    ];
    return window.__mas3d.makeZip(files.map(function (f) { return { name: f[0], data: enc.encode(f[1]) }; }), true);
  }
  /* PDF do plano: uma página por chapa (desenho com os cortes numerados) e as peças listadas abaixo */
  function pcPdf(PL) {
    var R = RM(), cfg = PL.cfg, pages = [], tot = 0, F = MASCalc.fmt, s = function (t) { return pdfStr(t); };
    PL.mats.forEach(function (m) { tot += m.chapas.length; });
    var idx = 0;
    PL.mats.forEach(function (m) {
      var cfg = m.cfg || PL.cfg;
      m.chapas.forEach(function (ch, ci) {
        idx++;
        var o = [], W = 535, x0 = 30, top = 800, k = W / cfg.C, hh = cfg.L * k, y0 = top - 70 - hh;
        var T = function (x, y, t, sz, b, rgb) { o.push((rgb || '0 0 0') + ' rg BT /' + (b ? 'F2' : 'F1') + ' ' + sz + ' Tf ' + x.toFixed(1) + ' ' + y.toFixed(1) + ' Td ' + s(t) + ' Tj ET'); };
        T(x0, top, cfg.proc === 'nest' ? 'PLANO DE CORTE - NESTING' : 'PLANO DE CORTE - SECCIONADORA', 13, true);
        T(x0, top - 16, (String(R.obra || P().cliente || '').trim() ? (R.obra || P().cliente) + ' · ' : '') + (R.ambiente || 'Projeto'), 10, false);
        T(x0, top - 32, 'Chapa ' + ch.letra + ' · ' + m.mat + ' · ' + (ci + 1) + ' de ' + m.chapas.length + ' (folha ' + idx + '/' + tot + ') · ' + cfg.C + ' x ' + cfg.L + ' mm · ' + (cfg.proc === 'nest' ? 'fresa Ø' + F(cfg.D, 1) + ' ' + (cfg.cima ? 'por cima da linha' : 'por fora da linha') + ' · entre peças ' + F(cfg.gap, 1) + ' · borda ' + F(cfg.borda, 1) : 'serra ' + F(cfg.serra, 1) + ' · refilo ' + F(cfg.refilo, 1)), 9, false);
        T(x0, top - 46, 'Aproveitamento ' + Math.round(ch.aprov * 100) + '% · ' + ch.pecas.length + ' peças', 9, true);
        var X = function (x) { return x0 + x * k; }, Y = function (y) { return y0 + hh - y * k; };
        o.push('0.93 0.92 0.88 rg ' + x0 + ' ' + y0.toFixed(1) + ' ' + W + ' ' + hh.toFixed(1) + ' re f');
        o.push('0.4 0.4 0.4 RG 0.8 w ' + x0 + ' ' + y0.toFixed(1) + ' ' + W + ' ' + hh.toFixed(1) + ' re S');
        ch.pecas.forEach(function (p) {
          o.push('0.82 0.93 0.82 rg 0.3 0.3 0.3 RG 0.5 w ' + X(p.x).toFixed(1) + ' ' + Y(p.y + p.h).toFixed(1) + ' ' + (p.w * k).toFixed(1) + ' ' + (p.h * k).toFixed(1) + ' re B');
          var cx = X(p.x + p.w / 2), cy = Y(p.y + p.h / 2), sz = Math.max(4, Math.min(8, p.h * k * .35, p.w * k * .18));
          T(cx - tw(String(p.num), sz + 1, true) / 2, cy + 1, String(p.num), sz + 1, true);
          if (p.w * k > 34 && p.h * k > 16) { var dm = F(p.w, 1) + ' x ' + F(p.h, 1); T(cx - tw(dm, sz - 1) / 2, cy - sz, dm, sz - 1, false, '0.2 0.2 0.2'); }
        });
        ch.cortes.forEach(function (c) {
          if (c.t === 'h') { o.push('0.85 0.1 0.1 RG 0.7 w ' + X(c.x0).toFixed(1) + ' ' + Y(c.y).toFixed(1) + ' m ' + X(c.x1).toFixed(1) + ' ' + Y(c.y).toFixed(1) + ' l S'); T((X(c.x0) + X(c.x1)) / 2 - 4, Y(c.y) + 1.5, c.n + 'º', 5.5, true, '0.85 0.1 0.1'); }
          else { o.push('0.1 0.3 0.85 RG 0.7 w ' + X(c.x).toFixed(1) + ' ' + Y(c.y0).toFixed(1) + ' m ' + X(c.x).toFixed(1) + ' ' + Y(c.y1).toFixed(1) + ' l S'); T(X(c.x) + 1.5, (Y(c.y0) + Y(c.y1)) / 2, c.n + 'º', 5.5, true, '0.1 0.3 0.85'); }
        });
        /* lista das peças */
        var y = y0 - 22, cols = [x0, x0 + 34, x0 + 200, x0 + 340, x0 + 420], hdr = ['ID', 'Peça', 'Módulo', 'Comp x Larg', 'Fita'];
        var header = function () { hdr.forEach(function (h, i) { T(cols[i], y, h, 8, true); }); y -= 4; o.push('0.6 0.6 0.6 RG 0.5 w ' + x0 + ' ' + y.toFixed(1) + ' m ' + (x0 + W) + ' ' + y.toFixed(1) + ' l S'); y -= 11; };
        header();
        ch.pecas.slice().sort(function (a, b) { return a.k - b.k; }).forEach(function (p) {
          if (y < 40) { pages.push(o.join('\n')); o = []; y = 800; header(); }
          var lamn = PC_LAMN[MASCalc.lam(p.u.lam)] || p.u.lam, mod = String(p.u.mod);
          while (tw(mod, 8) > 135 && mod.length > 4) mod = mod.slice(0, -2);
          T(cols[0], y, String(p.num), 8, true); T(cols[1], y, p.u.nome, 8); T(cols[2], y, mod, 8); T(cols[3], y, F(p.u.c, 1) + ' x ' + F(p.u.l, 1) + (p.rot ? ' (girada)' : ''), 8); T(cols[4], y, lamn, 8);
          y -= 12;
        });
        T(x0, 24, cfg.proc === 'nest' ? 'Nesting: o contorno de cada peça está no DXF da mesma chapa · Gerado com MAS - Measure' : 'Cortes em vermelho: ao longo da chapa · em azul: na largura · numerados na ordem · Gerado com MAS - Measure', 7, false, '0.4 0.4 0.4');
        pages.push(o.join('\n'));
      });
    });
    if (!pages.length) pages.push('BT /F1 12 Tf 40 780 Td ' + s('Sem peças para cortar.') + ' Tj ET');
    var objs = [], add = function (t) { objs.push(t); return objs.length; };
    add('<< /Type /Catalog /Pages 2 0 R >>'); add('');
    add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'); add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    var kids = [];
    pages.forEach(function (c) { var ci = add('<< /Length ' + c.length + ' >>\nstream\n' + c + '\nendstream'); kids.push(add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' + ci + ' 0 R >>')); });
    objs[1] = '<< /Type /Pages /Kids [' + kids.map(function (k2) { return k2 + ' 0 R'; }).join(' ') + '] /Count ' + kids.length + ' >>';
    var out = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n', offs = [];
    objs.forEach(function (ob, i) { offs.push(out.length); out += (i + 1) + ' 0 obj\n' + ob + '\nendobj\n'; });
    var xr = out.length; out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n' + offs.map(function (v) { return ('000000000' + v).slice(-10) + ' 00000 n \n'; }).join('') + 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xr + '\n%%EOF';
    var u8 = new Uint8Array(out.length); for (var i = 0; i < out.length; i++) u8[i] = out.charCodeAt(i) & 255;
    return u8;
  }
  /* ---------- etiquetas: uma por peça, em BMP preto e branco, com ID (letra da chapa + lados com fita + nº da peça) ---------- */
  function etqCfg() { var c = USER.etq || {}; return { w: dv(c.w, 100), h: dv(c.h, 50), dpi: dv(c.dpi, 203) }; }
  function lados(lam) { var x = MASCalc.LADOS[MASCalc.lam(lam)] || [0, 0, 0, 0]; return x; }
  function etqCanvas(p, info) {
    var E = etqCfg(), W = Math.round(E.w / 25.4 * E.dpi), H = Math.round(E.h / 25.4 * E.dpi), k = H / 400, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var g = cv.getContext('2d'), u = p.u, F = MASCalc.fmt, R = RM();
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#000'; g.strokeStyle = '#000'; g.textBaseline = 'alphabetic';
    var font = function (sz, b) { g.font = (b ? '700 ' : '500 ') + Math.round(sz * k) + 'px Arial, Helvetica, sans-serif'; };
    var cut = function (t, sz, b, maxw) { font(sz, b); var s0 = String(t), s1 = s0; while (g.measureText(s1).width > maxw && s1.length > 3) s1 = s1.slice(0, -2); return s1 === s0 ? s0 : s1.replace(/.$/, '…'); };
    var fit = function (t, x, y, sz, b, maxw) { var s1 = cut(t, sz, b, maxw); font(sz, b); g.fillText(s1, x, y); return g.measureText(s1).width; };
    var m = Math.round(14 * k), bw0 = Math.max(2, 3 * k);
    g.lineWidth = bw0; g.strokeRect(bw0 / 2, bw0 / 2, W - bw0, H - bw0);
    /* logo MAS colorido em dois cantos opostos */
    var logo = document.querySelector('#home img'), ls = Math.round(78 * k), ls2 = Math.round(62 * k);
    if (logo && logo.complete) { try { g.drawImage(logo, m, m, ls, ls); g.drawImage(logo, W - m - ls2, H - m - ls2, ls2, ls2); } catch (e) {} }
    var wid = fit(p.id, m + ls + 14 * k, m + 66 * k, 72, true, W * .42);
    font(22, true); var ct = 'Chapa ' + info.letra + ' · ' + info.n + '/' + info.tot; g.fillText(ct, W - m - g.measureText(ct).width, m + 26 * k);
    font(18, false); var pr = info.proc, wpr = g.measureText(pr).width; g.fillText(pr, W - m - wpr, m + 50 * k); font(22, true); wpr = Math.max(wpr, g.measureText(ct).width);
    var y = m + ls + 44 * k, wText = W * .62, cli = [String(R.obra || P().cliente || '').trim(), String(R.ambiente || '').trim()].filter(Boolean).join(' · ');
    /* ao lado do código da peça: cliente · ambiente */
    var cx = m + ls + 14 * k + wid + 14 * k;
    if (cli) fit(cli, cx, m + 62 * k, 24, true, W - m - wpr - 14 * k - cx);
    fit(u.nome, m, y, 34, true, wText);
    y += 42 * k;
    fit(u.mod, m, y, 21, false, wText); y += 60 * k;
    fit(F(u.c, 1) + ' × ' + F(u.l, 1) + ' mm', m, y, 42, true, wText); y += 44 * k;
    fit('Fita: ' + String(PC_LAMN[MASCalc.lam(u.lam)] || u.lam).replace(/^Fita (em |nos )?/, '').toLowerCase(), m, y, 22, false, wText); y += 38 * k;
    var dt = new Date(); fit('Peça ' + p.k + ' de ' + info.np + ' · ' + ('0' + dt.getDate()).slice(-2) + '/' + ('0' + (dt.getMonth() + 1)).slice(-2) + '/' + dt.getFullYear(), m, y, 18, false, wText);
    /* última linha, junto do rodapé: a chapa com a espessura */
    var sp = MASCalc.separar(u.mat);
    fit(sp[0] + (sp[1] ? ' ' + F(sp[1], 1) + ' mm' : '') + (u.veio ? ' · com veio' : ''), m, H - m - 2 * k, 26, true, W - 2 * m - ls2 - 12 * k);
    /* miniatura proporcional da peça: traço grosso nos lados com fita (comprimento na horizontal = sentido do veio) */
    var bx = W * .66, by = m + ls + 4 * k, bw = W - bx - m, bh = H - by - m - ls2 - 30 * k, ar = u.c / u.l, rw = bw, rh = bw / ar;
    if (rh > bh) { rh = bh; rw = bh * ar; }
    var rx = bx + (bw - rw) / 2, ry = by + (bh - rh) / 2, L = lados(u.lam);
    g.lineWidth = Math.max(1, 2 * k); g.strokeRect(rx, ry, rw, rh);
    var t = Math.max(4, 9 * k); g.fillStyle = '#000';
    if (L[0]) g.fillRect(rx, ry + rh - t, rw, t); if (L[1]) g.fillRect(rx, ry, rw, t); if (L[2]) g.fillRect(rx, ry, t, rh); if (L[3]) g.fillRect(rx + rw - t, ry, t, rh);
    if (u.veio) {
      /* textura suave de veio de madeira, no sentido do comprimento (C = horizontal na miniatura) */
      var sd = 0; String(p.id).split('').forEach(function (ch) { sd = (sd * 31 + ch.charCodeAt(0)) % 9973; });
      var rnd = function () { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
      g.save(); g.beginPath(); g.rect(rx + 1, ry + 1, rw - 2, rh - 2); g.clip();
      g.strokeStyle = '#d9d9d9'; g.lineWidth = Math.max(1, 1.3 * k);
      var gap = 7 * k, n = Math.ceil(rh / gap) + 2;
      for (var gi = 0; gi < n; gi++) {
        var y0 = ry + (gi - .5) * gap + rnd() * gap * .5, amp = (1 + rnd() * 2.5) * k, wl = (60 + rnd() * 90) * k, ph = rnd() * 6.28;
        g.beginPath(); for (var gx = rx; gx <= rx + rw + 4; gx += 3) { var gy = y0 + amp * Math.sin(ph + (gx - rx) / wl * 6.28); if (gx === rx) g.moveTo(gx, gy); else g.lineTo(gx, gy); } g.stroke();
      }
      g.restore(); g.strokeStyle = '#000'; g.fillStyle = '#000';
      g.lineWidth = Math.max(1, 2 * k); g.strokeRect(rx, ry, rw, rh);
      if (L[0]) g.fillRect(rx, ry + rh - t, rw, t); if (L[1]) g.fillRect(rx, ry, rw, t); if (L[2]) g.fillRect(rx, ry, t, rh); if (L[3]) g.fillRect(rx + rw - t, ry, t, rh);
    }
    font(17, false); var cl = 'C ' + F(u.c, 1); g.fillText(cl, rx + rw / 2 - g.measureText(cl).width / 2, ry + rh + 19 * k);
    g.save(); g.translate(rx - 6 * k, ry + rh / 2); g.rotate(-Math.PI / 2); var ll = 'L ' + F(u.l, 1); g.fillText(ll, -g.measureText(ll).width / 2, 0); g.restore();
    return cv;
  }
  /* BMP de 8 bits (256 cores): textos em preto e branco nítidos, logo colorido; ~1/3 do tamanho de um BMP colorido comum */
  function bmp1(cv) {
    var W = cv.width, H = cv.height, d = cv.getContext('2d').getImageData(0, 0, W, H).data, row = Math.ceil(W / 4) * 4, off = 54 + 1024, size = off + row * H, b = new Uint8Array(size), v = new DataView(b.buffer), pi, i, r, g2, bl;
    b[0] = 66; b[1] = 77; v.setUint32(2, size, true); v.setUint32(10, off, true); v.setUint32(14, 40, true); v.setInt32(18, W, true); v.setInt32(22, H, true); v.setUint16(26, 1, true); v.setUint16(28, 8, true);
    v.setUint32(34, row * H, true); var ppm = Math.round(etqCfg().dpi / 0.0254); v.setInt32(38, ppm, true); v.setInt32(42, ppm, true); v.setUint32(46, 256, true); v.setUint32(50, 2, true);
    var pal = function (n, R0, G0, B0) { b[54 + n * 4] = B0; b[55 + n * 4] = G0; b[56 + n * 4] = R0; b[57 + n * 4] = 0; };
    pal(0, 0, 0, 0); pal(1, 255, 255, 255);
    for (i = 0; i < 38; i++) { var gv = Math.round(40 + i * 208 / 37); pal(2 + i, gv, gv, gv); }
    for (r = 0; r < 6; r++) for (g2 = 0; g2 < 6; g2++) for (bl = 0; bl < 6; bl++) pal(40 + r * 36 + g2 * 6 + bl, r * 51, g2 * 51, bl * 51);
    for (var yy = 0; yy < H; yy++) { var o = off + (H - 1 - yy) * row;
      for (var xx = 0; xx < W; xx++) { i = (yy * W + xx) * 4; r = d[i]; g2 = d[i + 1]; bl = d[i + 2];
        if (Math.max(r, g2, bl) - Math.min(r, g2, bl) < 28) { var lum = r * .3 + g2 * .59 + bl * .11; pi = lum < 40 ? 0 : lum > 250 ? 1 : 2 + Math.round((Math.min(lum, 248) - 40) / 208 * 37); }
        else pi = 40 + Math.round(r / 51) * 36 + Math.round(g2 / 51) * 6 + Math.round(bl / 51);
        b[o + xx] = pi; } }
    return b;
  }
  function etqLista(PL) {
    var out = [], tot = 0, np = 0; PL.mats.forEach(function (m) { tot += (m.chapas || []).length; (m.chapas || []).forEach(function (ch) { np += ch.pecas.length; }); });
    PL.mats.forEach(function (m) { (m.chapas || []).forEach(function (ch, ci) { ch.pecas.forEach(function (p) { out.push({ p: p, info: { np: np, letra: ch.letra, n: ch.idx, tot: tot, proc: PL.cfg.proc === 'nest' ? 'Nesting' : 'Seccionadora' } }); }); }); });
    return out;
  }
  function etqFiles(PL) {
    return etqLista(PL).map(function (e) { var nm = window.__masClean(MASCalc.nomePeca(e.p.u.nome, '') || 'PECA').replace(/[^A-Za-z0-9À-ÿ_-]/g, ''); return { name: 'produzir/etiquetas/' + e.p.id + '-' + nm + '.bmp', data: bmp1(etqCanvas(e.p, e.info)) }; });
  }
  function pcProdFiles(A) {
    A = A || pcAll(); if (!A.mods.length && !A.extras) return [];
    var base = prodBase(), PL = A.plano || pcPlano(A), xb = xlsxBytes(pcListaRevRows(A), 'Pecas');
    var out = [];
    if (P().conf && confOk()) out.push({ name: 'produzir/' + base + '-conferencia.txt', data: new TextEncoder().encode(confTexto()) });
    out = out.concat([{ name: 'produzir/' + base + '-lista-pecas-revenda.xlsx', data: xb }, { name: 'produzir/' + base + (PL.cfg.proc === 'nest' ? '-nesting' : '-plano-de-corte') + '.pdf', data: pcPdf(PL) }]);
    out = out.concat(etqFiles(PL));
    try { out.push({ name: 'produzir/' + base + '-detalhamento-montagem.pdf', data: detPdf(null) }); } catch (e) {}
    if (PL.cfg.proc === 'nest') { var enc = new TextEncoder(), k = 0; PL.mats.forEach(function (m) { (m.chapas || []).forEach(function (ch, ci) { k++; out.push({ name: 'produzir/nesting/' + base + '-' + window.__masClean(m.mat) + '-chapa-' + ('0' + (ci + 1)).slice(-2) + '.dxf', data: enc.encode(MASSec.dxf(ch, m.cfg || PL.cfg, PL.cfg.cima, PL.cfg.D)) }); }); }); }
    return out;
  }
  /* ---------- detalhamento de montagem (PDF): resumo, elevação de cada parede e módulos explodidos ---------- */
  function hexRgb(h, k) { h = String(h || '#cccccc'); k = k == null ? 1 : k; return [1, 3, 5].map(function (i) { return Math.min(1, parseInt(h.substr(i, 2), 16) / 255 * k).toFixed(3); }).join(' '); }
  function detLogo() {
    var im = document.querySelector('#home img'), c = document.createElement('canvas'); c.width = 240; c.height = 240;
    var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 240, 240);
    try { if (im && im.complete) g.drawImage(im, 0, 0, 240, 240); } catch (e) {}
    return { b64: c.toDataURL('image/jpeg', .9).split(',')[1], w: 240, h: 240 };
  }
  function detMods(S, A) {
    var p = P(), out = [], extra = A.mods.length;
    S.segs.forEach(function (sg) {
      var w = sg.w, rr = S.res[w.id];
      ['balcao', 'aereo', 'alto', 'painel'].forEach(function (ly) {
        var r = rr[ly], hs = r.hs;
        r.mods.forEach(function (m) {
          if (m.k === 'vao' || m.k === 'espelho' || (m.k === 'sobre' && m.opt === 'nada')) return;
          var key = w.id + '|' + ly + '|' + (m.it ? m.it.i : m.k + Math.round(m.a)), md = A.byMod[key];
          var z = ly === 'balcao' ? [hs.rod, hs.top] : modZ(m, ly, r), D = ly === 'balcao' ? num(p.balcaoP) : ly === 'aereo' ? num(p.aereoP) : ly === 'alto' ? num(p.altoP) : 35;
          if (m.k === 'sobre' && m.opt === 'prat') z = [z[0] + Math.max(0, (z[1] - z[0] - 25) / 2), z[0] + Math.max(0, (z[1] - z[0] - 25) / 2) + 25];
          var nome = md ? md.nm : m.k === 'cantoB' ? 'Continuação do canto L' : m.k === 'sobre' ? (m.opt === 'basc' ? 'Basculante sobre a janela' : 'Prateleira sobre a janela') : m.it ? nameOf(m.it) : 'Módulo';
          out.push({ w: w, sg: sg, ly: ly, m: m, md: md, letra: md ? md.letra : m.k === 'cantoB' ? '' : pcLetra(extra++), a: m.a, b: m.b, z0: z[0], z1: z[1], D: D, nome: nome, hs: hs });
        });
      });
    });
    return out;
  }
  /* peças de um módulo montadas em 3D e afastadas (vista explodida) */
  function detPecas(dm) {
    var p = P(), md = dm.md; if (!md || !md.pecas || !md.pecas.length) return null;
    if (md.geo && md.cL) return cantoDet(md, dm);
    var W = dm.b - dm.a, H = dm.z1 - dm.z0, D = dm.D, e = num(p.espCaixa) || 18, ef = num(p.espFrente) || 18, eb = num(p.espFundo) || 6, E = Math.max(W, H) * .2, out = [], grp = {}, gid = 0, aereo = dm.ly === 'aereo';
    var Dc = D - ef; md.pecas.forEach(function (pc) { if (/^lateral/.test(pc.nome)) Dc = num(pc.larg) || Dc; });
    var nGav = 0; md.pecas.forEach(function (pc) { if (/^frente_gav/.test(pc.nome)) nGav = num(pc.qtd); });
    var tag = function (nm) { var b = nm.replace(/_[A-Z]+$/, ''); if (!grp[b]) grp[b] = { n: ++gid, nome: b, q: 0, pc: [] }; return grp[b]; };
    var box = function (g, x0, x1, y0, y1, z0, z1, kind, dx, dy, dz) { out.push({ g: g, x0: x0 + (dx || 0), x1: x1 + (dx || 0), y0: y0 + (dy || 0), y1: y1 + (dy || 0), z0: z0 + (dz || 0), z1: z1 + (dz || 0), kind: kind, o: [dx || 0, dy || 0, dz || 0] }); };
    md.pecas.forEach(function (pc) {
      var g = tag(pc.nome), q = Math.max(0, Math.round(num(pc.qtd))), c = num(pc.comp), l = num(pc.larg), b = g.nome, k;
      g.q += q; g.pc.push(pc); if (!q || !c || !l) return;
      if (b === 'lateral') for (k = 0; k < q; k++) box(g, k ? W - e : 0, k ? W : e, 0, l, 0, c, 'caixa', k ? E : -E, 0, 0);
      else if (b === 'base') for (k = 0; k < q; k++) { var top = aereo && k === 1; box(g, e, e + c, 0, l, top ? H - e : 0, top ? H : e, 'caixa', 0, 0, top ? E : -E); }
      else if (b === 'travessa') for (k = 0; k < q; k++) box(g, e, e + c, k ? Dc - l : 0, k ? Dc : l, H - e, H, 'caixa', 0, 0, E);
      else if (b === 'prateleira') for (k = 0; k < q; k++) { var zp = H * (k + 1) / (q + 1); box(g, e, e + c, 10, 10 + l, zp - e / 2, zp + e / 2, 'caixa', 0, 0, 0); }
      else if (b === 'fundo') box(g, (W - l) / 2, (W + l) / 2, Dc, Dc + eb, (H - c) / 2, (H + c) / 2, 'fundo', 0, E * 1.1, 0);
      else if (b === 'portas' || b === 'porta') { var x = 0; for (k = 0; k < q; k++) { box(g, x, x + l, -ef, 0, (H - c) / 2, (H + c) / 2, 'frente', 0, -E * 3.4, 0); x += l + 3; } }
      else if (b === 'frente_gav') for (k = 0; k < q; k++) box(g, (W - l) / 2, (W + l) / 2, -ef, 0, k * (c + 3), k * (c + 3) + c, 'frente', 0, -E * 3.4, 0);
      else if (b === 'lat_gav' && nGav) { var hf = H / nGav; for (k = 0; k < nGav; k++) box(g, e + 13, W - e - 13, 12, 12 + c, k * hf + 25, k * hf + 25 + l, 'gaveta', 0, -E * 1.6, 0); }
      else if (b === 'frente_fixa') box(g, W - l, W, -ef, 0, 0, c, 'frente', 0, -E * 3.4, 0);
      else if (b === 'fechamento') box(g, W, W + l, -ef, 0, 0, c, 'frente', E * .6, -E * 3.4, 0);
    });
    return { boxes: out, grp: Object.keys(grp).map(function (k2) { return grp[k2]; }).sort(function (a, b) { return a.n - b.n; }), W: W, H: H, D: D };
  }
  var DET_NOMES = { base: 'Base', travessa: 'Travessa', lateral: 'Lateral', prateleira: 'Prateleira', fundo: 'Fundo', portas: 'Porta', porta: 'Porta', frente_gav: 'Frente de gaveta', lat_gav: 'Lateral da gaveta', trav_gav: 'Travessa da gaveta', fundo_gav: 'Fundo da gaveta', frente_fixa: 'Frente fixa', fechamento: 'Fechamento', fundo_18: 'Fundo 18 (esquerda)', fundo_direito: 'Fundo direito', travessa_frente_direita: 'Travessa frente dir.', travessa_frente_esquerda: 'Travessa frente esq.', uniao_bases: 'União das bases' };
  function detNome(b) { return DET_NOMES[b] || b.replace(/_/g, ' ').replace(/^./, function (c) { return c.toUpperCase(); }); }
  function detPdf(shot) {
    var R = RM(), p = P(), S = solve(), A = pcAll(S), DM = detMods(S, A), F = MASCalc.fmt, s = function (t) { return pdfStr(t); };
    var cx = corOf(p.caixa), cp = corOf(p.portas), tp = tampoOf(p.tampoCor), PW = 595, PH = 842, M = 34, pages = [], o = [];
    var cli = String(R.obra || p.cliente || '').trim() || 'Cliente', amb = String(R.ambiente || '').trim() || 'Ambiente', hoje = new Date().toLocaleDateString('pt-BR');
    /* primitivas (y medido de cima para baixo) */
    var Y = function (y) { return (PH - y).toFixed(1); };
    var T = function (x, y, t, sz, b, rgb, al) { var wd = al ? tw(t, sz, b) : 0; o.push((rgb || '0.12 0.15 0.19') + ' rg BT /' + (b ? 'F2' : 'F1') + ' ' + sz + ' Tf ' + (al === 'c' ? x - wd / 2 : al === 'r' ? x - wd : x).toFixed(1) + ' ' + Y(y) + ' Td ' + s(t) + ' Tj ET'); };
    var RECT = function (x, y, w, h, fill, stroke, lw) { o.push((fill ? fill + ' rg ' : '') + (stroke ? stroke + ' RG ' + (lw || .6) + ' w ' : '') + x.toFixed(1) + ' ' + (PH - y - h).toFixed(1) + ' ' + w.toFixed(1) + ' ' + h.toFixed(1) + ' re ' + (fill && stroke ? 'B' : fill ? 'f' : 'S')); };
    var LINE = function (x0, y0, x1, y1, rgb, lw, dash) { o.push((dash ? '[3 2] 0 d ' : '') + (rgb || '0.3 0.3 0.3') + ' RG ' + (lw || .6) + ' w ' + x0.toFixed(1) + ' ' + Y(y0) + ' m ' + x1.toFixed(1) + ' ' + Y(y1) + ' l S' + (dash ? ' [] 0 d' : '')); };
    var POLY = function (pts, fill, stroke, lw) { o.push((fill ? fill + ' rg ' : '') + (stroke ? stroke + ' RG ' + (lw || .5) + ' w ' : '') + pts.map(function (q, i) { return q[0].toFixed(1) + ' ' + Y(q[1]) + (i ? ' l' : ' m'); }).join(' ') + ' h ' + (fill && stroke ? 'B' : fill ? 'f' : 'S')); };
    var CIRC = function (x, y, r, fill, stroke) { var k = .5523 * r, yy = PH - y; o.push((fill ? fill + ' rg ' : '') + (stroke ? stroke + ' RG 0.8 w ' : '') + (x + r).toFixed(1) + ' ' + yy.toFixed(1) + ' m ' + [[x + r, yy + k, x + k, yy + r, x, yy + r], [x - k, yy + r, x - r, yy + k, x - r, yy], [x - r, yy - k, x - k, yy - r, x, yy - r], [x + k, yy - r, x + r, yy - k, x + r, yy]].map(function (c) { return c.map(function (v) { return v.toFixed(1); }).join(' ') + ' c'; }).join(' ') + ' h ' + (fill && stroke ? 'B' : fill ? 'f' : 'S')); };
    var texOf = function (c) { if (!(c.wood || c.img)) return null; var u = texURL(texName(c)); return u ? u.split(',')[1] : null; };
    var TXI = { caixa: texOf(cx), frente: texOf(cp) }, TXN = { caixa: TXI.caixa ? 'TxC' : null, frente: TXI.frente ? 'TxF' : null };
    if (TXI.caixa && TXI.caixa === TXI.frente) TXN.frente = 'TxC';
    var TEXFILL = function (path, bb, kind, tile, dark) {
      var nm = TXN[kind]; if (!nm) return false;
      o.push('q ' + path + ' W n'); var n = 0;
      for (var tx = bb[0]; tx < bb[2] && n < 600; tx += tile) for (var ty = bb[1]; ty < bb[3] && n < 600; ty += tile, n++) o.push('q ' + tile.toFixed(2) + ' 0 0 ' + tile.toFixed(2) + ' ' + tx.toFixed(1) + ' ' + (PH - ty - tile).toFixed(1) + ' cm /' + nm + ' Do Q');
      if (dark) o.push('/GSd' + dark + ' gs 0 0 0 rg ' + bb[0].toFixed(1) + ' ' + (PH - bb[3]).toFixed(1) + ' ' + (bb[2] - bb[0]).toFixed(1) + ' ' + (bb[3] - bb[1]).toFixed(1) + ' re f');
      o.push('Q'); return true;
    };
    var RECTT = function (x, y, w, h, kind, tile, stroke, lw) { if (!TEXFILL(x.toFixed(1) + ' ' + (PH - y - h).toFixed(1) + ' ' + w.toFixed(1) + ' ' + h.toFixed(1) + ' re', [x, y, x + w, y + h], kind, tile)) { RECT(x, y, w, h, hexRgb(kind === 'caixa' ? cx.hex : cp.hex), stroke, lw); return; } RECT(x, y, w, h, null, stroke, lw); };
    var POLYT = function (pts, kind, tile, dark, stroke, lw, fallback) {
      var bb = [1e9, 1e9, -1e9, -1e9]; pts.forEach(function (q) { bb[0] = Math.min(bb[0], q[0]); bb[1] = Math.min(bb[1], q[1]); bb[2] = Math.max(bb[2], q[0]); bb[3] = Math.max(bb[3], q[1]); });
      var path = pts.map(function (q, i) { return q[0].toFixed(1) + ' ' + Y(q[1]) + (i ? ' l' : ' m'); }).join(' ') + ' h';
      if (!TEXFILL(path, bb, kind, tile, dark)) { POLY(pts, fallback, stroke, lw); return; } POLY(pts, null, stroke, lw);
    };
    var TAG = function (x, y, t, r) { r = r || 8; CIRC(x, y, r, '0.05 0.49 0.53', '1 1 1'); T(x, y + r * .38, t, r * 1.05, true, '1 1 1', 'c'); };
    var COTA = function (x0, y0, x1, y1, t, side) {
      var hz = Math.abs(y1 - y0) < .5; LINE(x0, y0, x1, y1, '0.35 0.35 0.35', .5);
      if (hz) { LINE(x0, y0 - 3, x0, y0 + 3, '0.35 0.35 0.35', .5); LINE(x1, y1 - 3, x1, y1 + 3, '0.35 0.35 0.35', .5); if (Math.abs(x1 - x0) > tw(t, 6.5) + 2) T((x0 + x1) / 2, y0 + (side < 0 ? -2.5 : 7.5), t, 6.5, false, '0.25 0.25 0.25', 'c'); }
      else { LINE(x0 - 3, y0, x0 + 3, y0, '0.35 0.35 0.35', .5); LINE(x1 - 3, y1, x1 + 3, y1, '0.35 0.35 0.35', .5); if (Math.abs(y1 - y0) > 8) T(x0 + 4, (y0 + y1) / 2 + 2.3, t, 6.5, false, '0.25 0.25 0.25'); }
    };
    function head(titulo, sub) {
      o.push('q 40 0 0 40 ' + M + ' ' + (PH - 26 - 40) + ' cm /Logo Do Q');
      T(M + 50, 40, 'MAS - Measure', 9, true, '0.05 0.49 0.53'); T(M + 50, 56, titulo, 15, true); T(M + 50, 70, sub || 'Detalhamento de montagem', 8.5, false, '0.4 0.45 0.5');
      T(PW - M, 40, 'Cliente: ' + cli, 9.5, true, null, 'r'); T(PW - M, 54, 'Ambiente: ' + amb, 9.5, false, null, 'r'); T(PW - M, 68, hoje, 8, false, '0.4 0.45 0.5', 'r');
      LINE(M, 80, PW - M, 80, '0.05 0.49 0.53', 1.4);
    }
    function foot() { LINE(M, PH - 32, PW - M, PH - 32, '0.75 0.78 0.8', .5); T(M, PH - 20, cli + ' · ' + amb + ' · Detalhamento de montagem', 7.5, false, '0.4 0.45 0.5'); T(PW - M, PH - 20, 'Página ' + (pages.length + 1) + ' de §§', 7.5, false, '0.4 0.45 0.5', 'r'); }
    function fim() { foot(); pages.push(o.join('\n')); o = []; }
    function swatch(x, y, hex, nome, rot, kind) { if (kind) RECTT(x, y, 22, 14, kind, 22, '0.5 0.5 0.5', .5); else RECT(x, y, 22, 14, hexRgb(hex), '0.5 0.5 0.5', .5); T(x + 28, y + 6, rot, 7, false, '0.4 0.45 0.5'); T(x + 28, y + 15, nome, 8.5, true); }
    /* ---------------- página 1: resumo ---------------- */
    head('Detalhamento de montagem', 'Resumo do projeto: cores, alturas e módulos');
    var y = 100;
    if (shot) { var iw = 260, ih = iw * shot.h / shot.w; o.push('q ' + iw + ' 0 0 ' + ih.toFixed(1) + ' ' + (PW - M - iw) + ' ' + (PH - y - ih).toFixed(1) + ' cm /Img3D Do Q'); RECT(PW - M - iw, y, iw, ih, null, '0.8 0.82 0.85', .5); }
    T(M, y + 6, 'Cores e acabamentos', 11, true, '0.05 0.49 0.53'); y += 16;
    var pdW = R.paredes.map(function (w) { return window.__pedraGeo ? window.__pedraGeo(w) : null; }).filter(Boolean)[0];
    swatch(M, y, cx.hex, (cx.forn ? cx.forn + ' · ' : '') + cx.n + (cx.img ? ' (textura real)' : ''), 'Caixas (MDF ' + F(num(p.espCaixa) || 18) + ' mm)', 'caixa'); y += 24;
    swatch(M, y, cp.hex, (cp.forn ? cp.forn + ' · ' : '') + cp.n + (cp.img ? ' (textura real)' : ''), 'Portas e frentes (MDF ' + F(num(p.espFrente) || 18) + ' mm)', 'frente'); y += 24;
    if (tp.hex) { swatch(M, y, tp.hex, tp.n, 'Tampo novo (' + F(num(p.tampo)) + ' mm)'); y += 24; }
    if (pdW) { swatch(M, y, pdW.cor.hex, pdW.nome, 'Tampo de pedra existente'); y += 24; }
    T(M, y + 6, 'Puxador: ' + (p.puxador === 'cava' ? 'cava 45° (balcão em cima, aéreo embaixo)' : 'puxador barra'), 8.5); y += 12;
    T(M, y + 6, 'Corrediças das gavetas: ' + ((p.corrPad || 'tele') === 'invis' ? 'invisível' : 'telescópica') + ' (padrão)', 8.5); y += 12;
    T(M, y + 6, 'Fundos: MDF ' + F(num(p.espFundo) || 6) + ' mm · Rodapé com recuo de ' + F(num(p.recuo)) + ' mm', 8.5); y += 22;
    /* corte com as alturas padrão */
    var w0 = R.paredes[0], hs0 = heights(wallH(w0), w0), sy0 = Math.max(y, shot ? 100 + 260 * shot.h / shot.w + 14 : y), scl = 210 / hs0.H, bx = M + 40;
    T(M, sy0 + 6, 'Alturas (do chão) · parede ' + w0.id, 11, true, '0.05 0.49 0.53');
    var base0 = sy0 + 20 + hs0.H * scl, Z = function (z) { return base0 - z * scl; };
    LINE(bx - 20, base0, bx + 150, base0, '0.2 0.2 0.2', 1.2); LINE(bx - 20, Z(hs0.H), bx + 150, Z(hs0.H), '0.2 0.2 0.2', 1.2);
    if (hs0.rodH) RECT(bx + 8, Z(hs0.rodH), 46, hs0.rodH * scl, '0.75 0.75 0.75', '0.4 0.4 0.4', .4);
    RECTT(bx, Z(hs0.top), 60, (hs0.top - hs0.rod) * scl, 'frente', 30, '0.3 0.3 0.3', .5);
    if (hs0.bancada > hs0.top) RECT(bx - 4, Z(hs0.bancada), 68, (hs0.bancada - hs0.top) * scl, '0.12 0.12 0.12');
    RECTT(bx + 25, Z(hs0.aTop), 35, hs0.aH * scl, 'frente', 30, '0.3 0.3 0.3', .5);
    if (hs0.fech) RECT(bx + 25, Z(hs0.H), 35, hs0.fech * scl, hexRgb(cp.hex, .85), '0.3 0.3 0.3', .4);
    var cxx = bx + 100;
    [[0, hs0.rod, 'rodapé ' + F(hs0.rodH)], [hs0.rod, hs0.top, 'caixa ' + F(hs0.top - hs0.rod)], [hs0.top, hs0.bancada, 'tampo ' + F(hs0.bancada - hs0.top)], [hs0.bancada, hs0.base, 'vão ' + F(hs0.base - hs0.bancada)], [hs0.base, hs0.aTop, 'aéreo ' + F(hs0.aH)], [hs0.aTop, hs0.H, (hs0.fech ? 'fechamento ' : 'até o teto ') + F(hs0.H - hs0.aTop)]].forEach(function (c) { if (c[1] - c[0] > .5) COTA(cxx, Z(c[0]), cxx, Z(c[1]), c[2]); });
    T(cxx + 60, Z(hs0.bancada) + 3, 'bancada a ' + F(hs0.bancada) + ' do chão (tampo ' + F(hs0.bancada - hs0.top) + ')', 7, true); T(cxx + 60, Z(hs0.base) + 3, 'aéreo de ' + F(hs0.base) + ' a ' + F(hs0.aTop), 7, true); T(cxx + 60, Z(hs0.H) + 3, 'pé-direito ' + F(hs0.H), 7, true);
    /* lista dos módulos */
    y = base0 + 24; T(M, y, 'Módulos (a letra é a mesma no desenho de cada parede e na vista explodida)', 11, true, '0.05 0.49 0.53'); y += 14;
    var cols = [M, M + 34, M + 80, M + 140, M + 330, M + 430], hdr = ['Letra', 'Parede', 'Camada', 'Módulo', 'L × A × P (mm)', 'Da esquerda'];
    var hdrRow = function () { hdr.forEach(function (h, i) { T(cols[i], y, h, 7.5, true); }); y += 4; LINE(M, y, PW - M, y, '0.7 0.7 0.7', .5); y += 10; };
    hdrRow();
    DM.forEach(function (d) {
      if (y > PH - 50) { fim(); head('Detalhamento de montagem', 'Módulos (continuação)'); y = 100; hdrRow(); }
      if (d.letra) TAG(cols[0] + 6, y - 2.5, d.letra, 5.5); else T(cols[0], y, '–', 8);
      T(cols[1], y, d.w.id, 8); T(cols[2], y, ambOf().L[d.ly], 8); T(cols[3], y, d.nome, 8); T(cols[4], y, F(Math.round(d.b - d.a)) + ' × ' + F(Math.round(d.z1 - d.z0)) + ' × ' + F(d.D), 8); T(cols[5], y, F(Math.round(d.a)), 8);
      y += 13;
    });
    fim();
    /* ---------------- planta baixa: paredes A, B, C… e a posição de cada móvel ---------------- */
    (function () {
      var segs = X3().layout(); if (!segs.length) return;
      head('Planta baixa', 'Vista de cima: letra de cada parede e posição de cada móvel');
      var t = Math.max(num(R.espessura) || 150, 60), pts = [];
      var WP = function (sg, x, d) { return [sg.a[0] + sg.u[0] * x + sg.n[0] * d, sg.a[1] + sg.u[1] * x + sg.n[1] * d]; };
      segs.forEach(function (sg) { pts.push(WP(sg, 0, 0), WP(sg, sg.len, 0), WP(sg, 0, t + 700), WP(sg, sg.len, t + 700)); });
      var bb = [1e9, 1e9, -1e9, -1e9]; pts.forEach(function (q) { bb[0] = Math.min(bb[0], q[0]); bb[1] = Math.min(bb[1], q[1]); bb[2] = Math.max(bb[2], q[0]); bb[3] = Math.max(bb[3], q[1]); });
      var AW = PW - 2 * M, AH = PH - 100 - 120, k = Math.min(AW / (bb[2] - bb[0]), AH / (bb[3] - bb[1])), ox = M + (AW - (bb[2] - bb[0]) * k) / 2, oy = 100 + (AH - (bb[3] - bb[1]) * k) / 2;
      var Q = function (q) { return [ox + (q[0] - bb[0]) * k, oy + (bb[3] - q[1]) * k]; };
      if (R.fechado) POLY(segs.map(function (sg) { return Q(sg.a); }), '0.97 0.96 0.94', null);
      segs.forEach(function (sg) {
        var w = sg.w;
        POLY([Q(WP(sg, 0, 0)), Q(WP(sg, sg.len, 0)), Q(WP(sg, sg.len, t)), Q(WP(sg, 0, t))], '0.35 0.37 0.4', '0.2 0.2 0.2', .5);
        (w.aberturas || []).forEach(function (a) { var a0 = num(a.esquerda), a1 = a0 + num(a.largura); POLY([Q(WP(sg, a0, -1)), Q(WP(sg, a1, -1)), Q(WP(sg, a1, t + 1)), Q(WP(sg, a0, t + 1))], a.tipo === 'porta' ? '1 1 1' : '0.8 0.9 0.97', '0.4 0.45 0.5', .4); if (a.tipo !== 'porta') { var m1 = Q(WP(sg, a0, t / 2)), m2 = Q(WP(sg, a1, t / 2)); LINE(m1[0], m1[1], m2[0], m2[1], '0.3 0.5 0.7', .6); } });
        var pg = window.__pedraGeo ? window.__pedraGeo(w) : null;
        if (pg) POLY([Q(WP(sg, pg.a, 0)), Q(WP(sg, pg.b, 0)), Q(WP(sg, pg.b, -pg.prof)), Q(WP(sg, pg.a, -pg.prof))], hexRgb(pg.cor.hex), '0.2 0.2 0.2', .4);
        (window.__estrGeo ? window.__estrGeo(w) : []).forEach(function (e) {
          if (e.t === 'col') POLY([Q(WP(sg, e.x0, 0)), Q(WP(sg, e.x1, 0)), Q(WP(sg, e.x1, -e.av)), Q(WP(sg, e.x0, -e.av))], '0.55 0.55 0.55', '0.3 0.3 0.3', .4);
          else if (e.t === 'solta') POLY([Q(WP(sg, e.x0, -e.dist)), Q(WP(sg, e.x1, -e.dist)), Q(WP(sg, e.x1, -e.dist - e.prof)), Q(WP(sg, e.x0, -e.dist - e.prof))], '0.55 0.55 0.55', '0.3 0.3 0.3', .4);
        });
        var mid = Q(WP(sg, sg.len / 2, t + 330)); TAG(mid[0], mid[1], w.id, 11);
        var lab = Q(WP(sg, sg.len / 2, t + 600)); T(lab[0], lab[1] + 3, F(Math.round(sg.len)) + ' mm', 7.5, true, '0.3 0.35 0.4', 'c');
      });
      var Dap = num(p.aereoP) || 350;
      DM.forEach(function (d) {
        var sg = d.sg, P4 = function (dd) { return [Q(WP(sg, d.a, 0)), Q(WP(sg, d.b, 0)), Q(WP(sg, d.b, -dd)), Q(WP(sg, d.a, -dd))]; };
        if (d.m.cL && d.ly === 'balcao') {
          if (d.m.k !== 'cantoA') return;
          var cf = d.m.cL, ccx = d.a + cf.TL - cf.DR;
          POLYT([[d.a, 0], [d.b, 0], [d.b, cf.TR], [ccx, cf.TR], [ccx, cf.DL], [d.a, cf.DL]].map(function (q) { return Q(WP(sg, q[0], -q[1])); }), 'caixa', 600 * k, 0, '0.15 0.15 0.15', .6, hexRgb(cx.hex));
          return;
        }
        if (d.ly === 'balcao' || d.ly === 'alto') POLYT(P4(d.D), d.ly === 'alto' ? 'frente' : 'caixa', 600 * k, d.ly === 'alto' ? 1 : 0, '0.15 0.15 0.15', .6, hexRgb(d.ly === 'alto' ? cp.hex : cx.hex));
        else if (d.ly === 'aereo') { var q4 = P4(d.D); o.push('[3 2] 0 d'); POLY(q4, null, '0.05 0.49 0.53', .8); o.push('[] 0 d'); }
        else POLY(P4(d.D), hexRgb(cp.hex), '0.2 0.2 0.2', .4);
      });
      DM.forEach(function (d) { if (!d.letra) return; var dd = d.ly === 'aereo' ? Math.min(d.D, Dap) * .45 : d.ly === 'balcao' ? Math.max(d.D * .72, Dap + 120) : d.D / 2, c = Q(WP(d.sg, (d.a + d.b) / 2, -dd)); TAG(c[0], c[1], d.letra, 6.5); });
      var ly = PH - 112; T(M, ly, 'Legenda', 9, true, '0.05 0.49 0.53'); ly += 14;
      RECT(M, ly - 8, 18, 10, hexRgb(cx.hex), '0.15 0.15 0.15', .6); T(M + 24, ly, 'Balcão (área ocupada no piso)', 8);
      o.push('[3 2] 0 d'); RECT(M + 200, ly - 8, 18, 10, null, '0.05 0.49 0.53', .8); o.push('[] 0 d'); T(M + 224, ly, 'Aéreo (projeção, fica no alto)', 8);
      RECT(M + 380, ly - 8, 18, 10, hexRgb(cp.hex), '0.15 0.15 0.15', .6); T(M + 404, ly, 'Armário alto', 8); ly += 16;
      TAG(M + 9, ly - 3, 'A', 6.5); T(M + 24, ly, 'Letra da parede (círculo grande) e letra do módulo (círculo pequeno). Os detalhes de cada parede vêm nas próximas páginas.', 8);
      fim();
    })();
    /* ---------------- uma página por parede: elevação com letras, cores e cotas ---------------- */
    S.segs.forEach(function (sg) {
      var w = sg.w, L = sg.len, H = wallH(w), dms = DM.filter(function (d) { return d.w === w; }); if (!dms.length) return;
      head('Parede ' + w.id + ' · vista de frente', 'Posição, alturas e cores de cada módulo (medidas em mm, da esquerda para a direita)');
      var aw = PW - 2 * M - 70, ah = 380, k = Math.min(aw / L, ah / H), ox = M + 30, oy = 120 + (ah - H * k) / 2, X = function (x) { return ox + x * k; }, Zz = function (z) { return oy + (H - z) * k; };
      RECT(X(0), Zz(H), L * k, H * k, '0.96 0.95 0.93', '0.45 0.45 0.45', .8);
      (w.aberturas || []).forEach(function (a) { var z0 = num(a.peitoril); RECT(X(num(a.esquerda)), Zz(z0 + num(a.altura)), num(a.largura) * k, num(a.altura) * k, a.tipo === 'porta' ? '0.86 0.8 0.68' : '0.83 0.91 0.96', '0.55 0.6 0.65', .5); T(X(num(a.esquerda) + num(a.largura) / 2), Zz(z0 + num(a.altura) / 2), a.tipo === 'porta' ? 'porta' : 'janela', 6.5, false, '0.4 0.45 0.5', 'c'); });
      var pgw = window.__pedraGeo ? window.__pedraGeo(w) : null;
      (window.__estrGeo ? window.__estrGeo(w) : []).forEach(function (e) { if (e.t === 'viga' || e.t === 'vigaT') RECT(X(e.x0), Zz(H), (e.x1 - e.x0) * k, (H - e.fundo) * k, '0.78 0.76 0.72', '0.5 0.5 0.5', .4); else if (e.t === 'col') RECT(X(e.x0), Zz(e.z1 || H), (e.x1 - e.x0) * k, (e.z1 || H) * k, '0.78 0.76 0.72', '0.5 0.5 0.5', .4); });
      var hsw = dms[0].hs;
      dms.forEach(function (d) {
        RECTT(X(d.a), Zz(d.z1), (d.b - d.a) * k, (d.z1 - d.z0) * k, d.m.k === 'nicho' || d.m.k === 'prat' ? 'caixa' : 'frente', 600 * k, '0.15 0.15 0.15', .7);
        if (d.letra) TAG(X((d.a + d.b) / 2), Zz((d.z0 + d.z1) / 2), d.letra, Math.max(6, Math.min(10, (d.b - d.a) * k / 5)));
        if (d.ly === 'balcao' && hsw.rodH > 0 && d.m.k !== 'mesa') RECT(X(d.a + 0), Zz(d.z0), (d.b - d.a) * k, d.z0 * k, '0.72 0.72 0.72', '0.45 0.45 0.45', .3);
      });
      var bal = dms.filter(function (d) { return d.ly === 'balcao'; });
      if (bal.length) {
        var tz0 = pgw ? pgw.z0 : hsw.top, tz1 = pgw ? pgw.top : hsw.bancada, ta = Math.min.apply(null, bal.map(function (d) { return d.a; })), tb = Math.max.apply(null, bal.map(function (d) { return d.b; }));
        if (pgw) { ta = pgw.a; tb = pgw.b; }
        if (tz1 > tz0) RECT(X(ta), Zz(tz1), (tb - ta) * k, (tz1 - tz0) * k, pgw ? hexRgb(pgw.cor.hex) : tp.hex ? hexRgb(tp.hex) : hexRgb(cp.hex), '0.1 0.1 0.1', .4);
        var furo = function (x0, x1, nm) { RECT(X(x0), Zz(tz1) - 5, (x1 - x0) * k, 5, '0.75 0.8 0.85', '0.3 0.3 0.3', .4); T(X((x0 + x1) / 2), Zz(tz1) - 8, nm, 6.5, true, '0.2 0.25 0.3', 'c'); };
        if (pgw && pgw.cuba) furo(pgw.cuba.a, pgw.cuba.b, 'cuba'); else if (!pgw && p.cuba === w.id) { var cc0 = num(p.cubaX) || L / 2, cl0 = num(p.cubaL) || 500; furo(cc0 - cl0 / 2, cc0 + cl0 / 2, 'cuba'); }
        if (pgw && pgw.cook) furo(pgw.cook.a, pgw.cook.b, 'cooktop'); else { var ck0 = cookPos(p); if (ck0 && ck0.w === w.id) furo(ck0.x - 295, ck0.x + 295, 'cooktop'); }
      }
      /* cotas: posições embaixo (balcão) e em cima (aéreo); alturas à direita */
      [['balcao', Zz(0) + 14, 1], ['aereo', Zz(H) - 8, -1], ['alto', Zz(0) + 28, 1]].forEach(function (cc) {
        var ds = dms.filter(function (d) { return d.ly === cc[0]; }); if (!ds.length) return;
        var xs = [0, L]; ds.forEach(function (d) { xs.push(d.a, d.b); }); xs = xs.sort(function (a, b) { return a - b; }).filter(function (v, i, arr) { return !i || v - arr[i - 1] > .5; });
        for (var i = 0; i < xs.length - 1; i++) COTA(X(xs[i]), cc[1], X(xs[i + 1]), cc[1], F(Math.round(xs[i + 1] - xs[i])), cc[2]);
      });
      var vx = X(L) + 12, zs = [0, H]; dms.forEach(function (d) { zs.push(d.z0, d.z1); }); if (bal.length) zs.push(pgw ? pgw.top : hsw.bancada);
      zs = zs.sort(function (a, b) { return a - b; }).filter(function (v, i, arr) { return !i || v - arr[i - 1] > .5; });
      for (var j = 0; j < zs.length - 1; j++) COTA(vx, Zz(zs[j]), vx, Zz(zs[j + 1]), F(Math.round(zs[j + 1] - zs[j])));
      T(vx + 2, Zz(H) - 4, 'teto ' + F(H), 6.5, true);
      /* tabela */
      var ty = oy + H * k + 40, c2 = [M, M + 34, M + 90, M + 250, M + 350, M + 420, M + 480];
      ['Letra', 'Camada', 'Módulo', 'L × A × P', 'Da esquerda', 'Do chão', 'Cor da frente'].forEach(function (h, i) { T(c2[i], ty, h, 7.5, true); }); ty += 4; LINE(M, ty, PW - M, ty, '0.7 0.7 0.7', .5); ty += 10;
      dms.forEach(function (d) {
        if (ty > PH - 46) return;
        if (d.letra) TAG(c2[0] + 6, ty - 2.5, d.letra, 5.5); else T(c2[0], ty, '–', 8);
        T(c2[1], ty, ambOf().L[d.ly], 7.5); T(c2[2], ty, d.nome, 7.5); T(c2[3], ty, F(Math.round(d.b - d.a)) + ' × ' + F(Math.round(d.z1 - d.z0)) + ' × ' + F(d.D), 7.5); T(c2[4], ty, F(Math.round(d.a)), 7.5); T(c2[5], ty, F(Math.round(d.z0)), 7.5); T(c2[6], ty, d.m.k === 'nicho' || d.m.k === 'prat' ? cx.n + ' (aberto)' : cp.n, 7.5);
        ty += 12;
      });
      T(M, PH - 42, 'Caixas: ' + cx.n + ' · Frentes: ' + cp.n + (pgw ? ' · Tampo de pedra existente: ' + pgw.nome : tp.hex ? ' · Tampo: ' + tp.n : '') + ' · Puxador: ' + (p.puxador === 'cava' ? 'cava 45°' : 'barra'), 7.5, false, '0.35 0.4 0.45');
      fim();
    });
    /* ---------------- módulos explodidos, 2 por folha ---------------- */
    var EX = DM.filter(function (d) { return d.letra && d.md && d.md.pecas && d.md.pecas.length; });
    EX.forEach(function (d, idx) {
      if (idx % 2 === 0) head('Montagem dos módulos', 'Cada caixa explodida (as peças afastadas mostram como encaixam) e montada');
      var top = idx % 2 === 0 ? 92 : 92 + (PH - 92 - 40) / 2, bh = (PH - 92 - 40) / 2 - 8, ex = detPecas(d);
      RECT(M, top, PW - 2 * M, bh, null, '0.82 0.85 0.88', .6);
      TAG(M + 16, top + 16, d.letra, 10);
      T(M + 32, top + 14, d.nome, 12, true); T(M + 32, top + 27, 'Parede ' + d.w.id + ' · ' + ambOf().L[d.ly] + ' · ' + (d.md && d.md.cL ? F(Math.round(d.md.cL.TL)) + ' × ' + F(Math.round(d.md.cL.TR)) + ' · prof. ' + F(Math.round(d.md.cL.DL)) + '/' + F(Math.round(d.md.cL.DR)) + ' · alt. ' + F(Math.round(d.z1 - d.z0)) : F(Math.round(d.b - d.a)) + ' × ' + F(Math.round(d.z1 - d.z0)) + ' × ' + F(d.D)) + ' mm · a ' + F(Math.round(d.a)) + ' da esquerda, ' + F(Math.round(d.z0)) + ' do chão', 8, false, '0.35 0.4 0.45');
      if (!ex) { T(M + 16, top + 60, 'Sem lista de peças para este módulo.', 9); }
      else {
        /* vista em perspectiva: câmera à frente, à direita e acima do módulo, olhando para o centro (montado ou explodido) */
        var vista = function (bxs, area, comTags) {
        var B0 = [1e9, 1e9, 1e9], B1 = [-1e9, -1e9, -1e9];
        bxs.forEach(function (bq) { [[bq.x0, bq.y0, bq.z0], [bq.x1, bq.y1, bq.z1]].forEach(function (q) { for (var i = 0; i < 3; i++) { B0[i] = Math.min(B0[i], q[i]); B1[i] = Math.max(B1[i], q[i]); } }); });
        var ce = [(B0[0] + B1[0]) / 2, (B0[1] + B1[1]) / 2, (B0[2] + B1[2]) / 2], dist = Math.hypot(B1[0] - B0[0], B1[1] - B0[1], B1[2] - B0[2]) * 1.4, az = ex.az || .6, el = ex.el || .38;
        var cam = [ce[0] + Math.sin(az) * Math.cos(el) * dist, ce[1] - Math.cos(az) * Math.cos(el) * dist, ce[2] + Math.sin(el) * dist];
        var nrm = function (v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, crs = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }, dot = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; };
        var fw = nrm([ce[0] - cam[0], ce[1] - cam[1], ce[2] - cam[2]]), rt = nrm(crs(fw, [0, 0, 1])), up = crs(rt, fw);
        var pr = function (x, y2, z) { var d3 = [x - cam[0], y2 - cam[1], z - cam[2]], zz = Math.max(1, dot(d3, fw)); return [dot(d3, rt) / zz, dot(d3, up) / zz]; }, mn = [1e9, 1e9], mx = [-1e9, -1e9];
        bxs.forEach(function (bq) { [bq.x0, bq.x1].forEach(function (xx) { [bq.y0, bq.y1].forEach(function (yy) { [bq.z0, bq.z1].forEach(function (zz) { var q = pr(xx, yy, zz); mn[0] = Math.min(mn[0], q[0]); mn[1] = Math.min(mn[1], q[1]); mx[0] = Math.max(mx[0], q[0]); mx[1] = Math.max(mx[1], q[1]); }); }); }); });
        var sc = Math.min(area.w / (mx[0] - mn[0] || 1), area.h / (mx[1] - mn[1] || 1)), offx = area.x + (area.w - (mx[0] - mn[0]) * sc) / 2, offy = area.y + area.h - (area.h - (mx[1] - mn[1]) * sc) / 2;
        var SP = function (x, y2, z) { var q = pr(x, y2, z); return [offx + (q[0] - mn[0]) * sc, offy - (q[1] - mn[1]) * sc]; };
        var col = { caixa: cx.hex, frente: cp.hex, fundo: '#d9d4c7', gaveta: cx.hex };
        var dc = function (bq) { return Math.hypot((bq.x0 + bq.x1) / 2 - cam[0], (bq.y0 + bq.y1) / 2 - cam[1], (bq.z0 + bq.z1) / 2 - cam[2]); };
        /* ordem de pintura: para cada par de peças, o plano que separa as duas diz qual fica atrás (vista da câmera) */
        var nB = bxs.length, LO = function (bq) { return [bq.x0, bq.y0, bq.z0]; }, HI = function (bq) { return [bq.x1, bq.y1, bq.z1]; }, aft = [], indeg = [];
        for (var i0 = 0; i0 < nB; i0++) { aft.push([]); indeg.push(0); }
        for (var i1 = 0; i1 < nB; i1++) for (var j1 = i1 + 1; j1 < nB; j1++) {
          var A1 = bxs[i1], B1 = bxs[j1], la = LO(A1), ha = HI(A1), lb = LO(B1), hb = HI(B1), first = -1;
          for (var k1 = 0; k1 < 3 && first < 0; k1++) {
            if (ha[k1] <= lb[k1] + .5) first = cam[k1] >= lb[k1] ? i1 : j1;
            else if (hb[k1] <= la[k1] + .5) first = cam[k1] >= la[k1] ? j1 : i1;
          }
          if (first < 0) continue;
          var second = first === i1 ? j1 : i1; aft[first].push(second); indeg[second]++;
        }
        var ordem = [], livres = [], usado = [];
        for (var i2 = 0; i2 < nB; i2++) if (!indeg[i2]) livres.push(i2);
        while (ordem.length < nB) {
          if (!livres.length) { var resto = []; for (var i3 = 0; i3 < nB; i3++) if (!usado[i3]) resto.push(i3); resto.sort(function (a, b) { return dc(bxs[b]) - dc(bxs[a]); }); livres.push(resto[0]); indeg[resto[0]] = 0; }
          livres.sort(function (a, b) { return dc(bxs[b]) - dc(bxs[a]); });
          var cur = livres.shift(); if (usado[cur]) continue; usado[cur] = 1; ordem.push(bxs[cur]);
          aft[cur].forEach(function (nx) { if (usado[nx]) return; indeg[nx]--; if (indeg[nx] <= 0 && livres.indexOf(nx) < 0) livres.push(nx); });
        }
        ordem.forEach(function (bq) {
          var hx = col[bq.kind] || '#cccccc', tk = bq.kind === 'frente' ? 'frente' : bq.kind === 'fundo' ? 'x' : 'caixa', tl = 500 / dist * sc;
          var xs = cam[0] > bq.x1 ? bq.x1 : cam[0] < bq.x0 ? bq.x0 : null, zs = cam[2] > bq.z1 ? bq.z1 : cam[2] < bq.z0 ? bq.z0 : null, ys = cam[1] < bq.y0 ? bq.y0 : cam[1] > bq.y1 ? bq.y1 : null;
          if (xs != null) POLYT([SP(xs, bq.y0, bq.z0), SP(xs, bq.y1, bq.z0), SP(xs, bq.y1, bq.z1), SP(xs, bq.y0, bq.z1)], tk, tl, 2, '0.25 0.25 0.25', .35, hexRgb(hx, .72));
          if (zs != null) POLYT([SP(bq.x0, bq.y0, zs), SP(bq.x1, bq.y0, zs), SP(bq.x1, bq.y1, zs), SP(bq.x0, bq.y1, zs)], tk, tl, zs === bq.z1 ? 1 : 2, '0.25 0.25 0.25', .35, hexRgb(hx, zs === bq.z1 ? .9 : .65));
          if (ys != null) POLYT([SP(bq.x0, ys, bq.z0), SP(bq.x1, ys, bq.z0), SP(bq.x1, ys, bq.z1), SP(bq.x0, ys, bq.z1)], tk, tl, 0, '0.2 0.2 0.2', .45, hexRgb(hx, 1));
        });
        if (!comTags) return;
        var done = {}, anc = [];
        var best = {}; bxs.forEach(function (bq) { var o2 = best[bq.g.n]; if (!o2 || bq.x1 + bq.z1 * .3 > o2.x1 + o2.z1 * .3) best[bq.g.n] = bq; });
        Object.keys(best).map(function (k3) { return best[k3]; }).forEach(function (bq) {
          if (done[bq.g.n]) return; done[bq.g.n] = 1;
          var dx = bq.x1 - bq.x0, dy = bq.y1 - bq.y0, dz = bq.z1 - bq.z0, xc = (bq.x0 + bq.x1) / 2, yc = (bq.y0 + bq.y1) / 2, zc = (bq.z0 + bq.z1) / 2;
          var c = dz <= Math.min(dx, dy) ? SP(xc, yc, bq.z1) : dx <= Math.min(dy, dz) ? SP(bq.x1, yc, zc) : bq.kind === 'fundo' ? SP(bq.x0 + dx * .8, bq.y0, bq.z1 - dz * .08) : SP(xc, bq.y0, zc);
          anc.push({ n: bq.g.n, c: c });
        });
        anc.sort(function (a, b) { return a.c[1] - b.c[1]; });
        var lx = area.x + area.w + 16, step = Math.min(18, (area.h - 10) / Math.max(1, anc.length)), ly0 = area.y + 8 + Math.max(0, (area.h - step * anc.length) / 2);
        anc.forEach(function (a, i) { var ly = ly0 + i * step; LINE(a.c[0], a.c[1], lx - 7, ly, '0.05 0.49 0.53', .5); CIRC(a.c[0], a.c[1], 1.6, '0.05 0.49 0.53'); TAG(lx, ly, String(a.n), 6.5); });
        };
        vista(ex.boxes, { x: M + 8, y: top + 40, w: 262, h: bh - 50 }, true);
        /* tabela de peças */
        var tx = M + 300, ty2 = top + 50, cw = [tx, tx + 15, tx + 100, tx + 120, tx + 180];
        ['Nº', 'Peça', 'Qtd', 'C × L', 'Fita (lados)'].forEach(function (h, i) { T(cw[i], ty2, h, 7.5, true); }); ty2 += 4; LINE(tx, ty2, PW - M - 6, ty2, '0.7 0.7 0.7', .5); ty2 += 10;
        ex.grp.forEach(function (g) {
          g.pc.forEach(function (pc, ii) {
            if (ty2 > top + bh - 10) return;
            if (!ii) TAG(cw[0] + 5, ty2 - 2.5, String(g.n), 5.2);
            var lamn = /n[ãa]o laminar/i.test(pc.lam || '') ? 'sem fita' : String(pc.lam || '').replace(/^LAM\s*/i, '').replace(/(\d)C/g, '$1 comp.').replace(/(\d)L/g, '$1 larg.');
            T(cw[1], ty2, detNome(g.nome), 7.5); T(cw[2], ty2, F(num(pc.qtd)), 7.5); T(cw[3], ty2, F(num(pc.comp), 1) + ' × ' + F(num(pc.larg), 1), 7.5);
            T(cw[4], ty2, lamn, 7, false, '0.25 0.3 0.35');
            ty2 += 11;
          });
        });
        var ay = ty2 + 2, ah = top + bh - 18 - ay;
        if (ah > 55) {
          var mont = ex.boxes.map(function (bq) { var o3 = bq.o || [0, 0, 0]; return Object.assign({}, bq, { x0: bq.x0 - o3[0], x1: bq.x1 - o3[0], y0: bq.y0 - o3[1], y1: bq.y1 - o3[1], z0: bq.z0 - o3[2], z1: bq.z1 - o3[2] }); });
          T(tx, ay + 6, 'Montado', 7.5, true, '0.05 0.49 0.53'); vista(mont, { x: tx, y: ay + 10, w: PW - M - 10 - tx, h: ah - 12 }, false);
        }
        T(tx, top + bh - 8, 'Caixa: ' + cx.n + ' · Frentes: ' + cp.n + ' · Fundo: ' + F(num(p.espFundo) || 6) + ' mm', 6.8, false, '0.35 0.4 0.45');
      }
      if (idx % 2 === 1 || idx === EX.length - 1) fim();
    });
    /* ---------------- monta o arquivo ---------------- */
    var total = pages.length; pages = pages.map(function (c) { return c.replace(/§§/g, String(total)); });
    var logo = detLogo(), objs = [], add = function (t) { objs.push(t); return objs.length; };
    add('<< /Type /Catalog /Pages 2 0 R >>'); add('');
    add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'); add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    var lb = atob(logo.b64), li = add({ head: '<< /Type /XObject /Subtype /Image /Width ' + logo.w + ' /Height ' + logo.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + lb.length + ' >>', data: lb }), si = 0;
    if (shot) { var sb = atob(shot.b64); si = add({ head: '<< /Type /XObject /Subtype /Image /Width ' + shot.w + ' /Height ' + shot.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + sb.length + ' >>', data: sb }); }
    var tci = 0, tfi = 0, gsi = add('<< /Type /ExtGState /ca 0.22 >>'), gsi2 = add('<< /Type /ExtGState /ca 0.1 >>');
    var imgObj = function (b64) { var bin = atob(b64), im2 = new Image(); return add({ head: '<< /Type /XObject /Subtype /Image /Width 512 /Height 512 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + bin.length + ' >>', data: bin }); };
    var jpgSize = function (b64) { var bin = atob(b64), i2 = 2; while (i2 < bin.length) { var mk = bin.charCodeAt(i2 + 1), ln = bin.charCodeAt(i2 + 2) * 256 + bin.charCodeAt(i2 + 3); if (mk >= 0xC0 && mk <= 0xC2) return [bin.charCodeAt(i2 + 7) * 256 + bin.charCodeAt(i2 + 8), bin.charCodeAt(i2 + 5) * 256 + bin.charCodeAt(i2 + 6)]; i2 += 2 + ln; } return [512, 512]; };
    var imgObj2 = function (b64) { var bin = atob(b64), wh = jpgSize(b64); return add({ head: '<< /Type /XObject /Subtype /Image /Width ' + wh[0] + ' /Height ' + wh[1] + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + bin.length + ' >>', data: bin }); };
    if (TXI.caixa) tci = imgObj2(TXI.caixa); if (TXI.frente && TXN.frente === 'TxF') tfi = imgObj2(TXI.frente);
    var xres = (tci ? ' /TxC ' + tci + ' 0 R' : '') + (tfi ? ' /TxF ' + tfi + ' 0 R' : '');
    var kids = [];
    pages.forEach(function (c) { var ci = add({ head: '<< /Length ' + c.length + ' >>', data: c }); kids.push(add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + PW + ' ' + PH + '] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << /Logo ' + li + ' 0 R' + (si ? ' /Img3D ' + si + ' 0 R' : '') + xres + ' >> /ExtGState << /GSd1 ' + gsi2 + ' 0 R /GSd2 ' + gsi + ' 0 R >> >> /Contents ' + ci + ' 0 R >>')); });
    objs[1] = '<< /Type /Pages /Kids [' + kids.map(function (k2) { return k2 + ' 0 R'; }).join(' ') + '] /Count ' + kids.length + ' >>';
    var out = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n', offs = [];
    objs.forEach(function (ob, i) { offs.push(out.length); out += (i + 1) + ' 0 obj\n' + (typeof ob === 'string' ? ob : ob.head + '\nstream\n' + ob.data + '\nendstream') + '\nendobj\n'; });
    var xr = out.length; out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n' + offs.map(function (v) { return ('000000000' + v).slice(-10) + ' 00000 n \n'; }).join('') + 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xr + '\n%%EOF';
    var u8 = new Uint8Array(out.length); for (var i = 0; i < out.length; i++) u8[i] = out.charCodeAt(i) & 255;
    return u8;
  }
  function detBaixar() {
    var feito = false, go2 = function (shot) {
      if (feito) return; feito = true;
      var bytes; try { bytes = detPdf(shot); } catch (e) { toast('Não consegui gerar o detalhamento: ' + e.message); return; }
      var blob = new Blob([bytes], { type: 'application/pdf' }), name = prodBase() + '-detalhamento-montagem.pdf';
      if (window.__masNative(name, blob, 'Detalhamento salvo')) return;
      if (dl) { dl.save({ filename: name, data: blob }).then(function () { toast('Detalhamento de montagem salvo.'); }).catch(function () {}); return; }
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); toast('Detalhamento de montagem salvo.');
    };
    toast('Gerando o detalhamento…');
    setTimeout(function () { go2(null); }, 5000);
    try { shotFor(function (b64, w, h) { go2({ b64: b64, w: w, h: h }); }); } catch (e) { go2(null); }
  }
  /* ---------- feriados (nacionais + do estado do usuário + os da cidade que ele cadastrar) ---------- */
  function pascoa(y) { var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), dd = ((h + l - 7 * m + 114) % 31) + 1; return new Date(y, mo - 1, dd); }
  var FER_UF = { AC: '20/01 Dia do Católico;23/01 Dia do Evangélico;08/03 Dia Internacional da Mulher;15/06 Aniversário do Acre;05/09 Dia da Amazônia;17/11 Tratado de Petrópolis', AL: '24/06 São João;29/06 São Pedro;16/09 Emancipação de Alagoas;30/11 Dia do Evangélico', AM: '05/09 Elevação do Amazonas a província', AP: '19/03 São José;15/05 Dia de Cabralzinho;13/09 Criação do Território do Amapá', BA: '02/07 Independência da Bahia', CE: '19/03 São José;25/03 Data Magna do Ceará', DF: '21/04 Aniversário de Brasília;30/11 Dia do Evangélico', ES: '', GO: '', MA: '28/07 Adesão do Maranhão à Independência', MG: '21/04 Data Magna de Minas', MS: '11/10 Criação de Mato Grosso do Sul', MT: '', PA: '15/08 Adesão do Pará à Independência', PB: '05/08 Fundação da Paraíba', PE: '06/03 Data Magna de Pernambuco', PI: '19/10 Dia do Piauí', PR: '', RJ: '23/04 São Jorge', RN: '03/10 Mártires de Cunhaú e Uruaçu', RO: '04/01 Criação de Rondônia', RR: '05/10 Criação de Roraima', RS: '20/09 Revolução Farroupilha', SC: '', SE: '08/07 Independência de Sergipe', SP: '09/07 Revolução Constitucionalista', TO: '05/10 Criação do Tocantins;08/09 Nossa Senhora da Natividade' };
  function feriado(dt) {
    var y = dt.getFullYear(), dm = ('0' + dt.getDate()).slice(-2) + '/' + ('0' + (dt.getMonth() + 1)).slice(-2), E = pascoa(y), add = function (d) { var x = new Date(E); x.setDate(x.getDate() + d); return ('0' + x.getDate()).slice(-2) + '/' + ('0' + (x.getMonth() + 1)).slice(-2); };
    var L = { '01/01': 'Confraternização Universal', '21/04': 'Tiradentes', '01/05': 'Dia do Trabalho', '07/09': 'Independência', '12/10': 'Nossa Senhora Aparecida', '02/11': 'Finados', '15/11': 'Proclamação da República', '20/11': 'Consciência Negra', '25/12': 'Natal' };
    L[add(-48)] = 'Carnaval (segunda)'; L[add(-47)] = 'Carnaval (terça)'; L[add(-2)] = 'Sexta-feira Santa'; L[add(60)] = 'Corpus Christi';
    var uf = String((USER.empresa || {}).uf || '').toUpperCase();
    String(FER_UF[uf] || '').split(';').forEach(function (x) { if (x) L[x.slice(0, 5)] = x.slice(6) + ' (' + uf + ')'; });
    if (uf === 'ES') L[add(8)] = 'Nossa Senhora da Penha (ES)';
    (USER.feriadosLocais || []).forEach(function (f) { if (f.d) L[f.d] = (f.n || 'Feriado municipal') + ' (cidade)'; });
    return L[dm] || null;
  }
  function diaUtilAviso(dt) { var w = dt.getDay(), f = feriado(dt); return f ? 'feriado: ' + f : w === 6 ? 'sábado' : w === 0 ? 'domingo' : null; }
  function proxUtil(dt) { var x = new Date(dt); do { x.setDate(x.getDate() + 1); } while (diaUtilAviso(x)); return x; }
  var DSEM = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  function fdt(d) { return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear(); }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function deIso(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function hoje0() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  /* ---------- agenda de entregas com lembretes de 7 e 2 dias ---------- */
  function agenda() { return (USER.agenda = USER.agenda || []); }
  function agendaAvisos() {
    var h = hoje0(), msgs = [];
    agenda().forEach(function (ev) {
      if (ev.entregue) return; var d = deIso(ev.data); if (!d) return; var falta = Math.round((d - h) / 864e5);
      if (falta < 0 && !ev.avAtraso) { ev.avAtraso = 1; msgs.push('Entrega atrasada: ' + ev.cliente + ' · ' + ev.ambiente + ' era em ' + fdt(d) + '.'); }
      else if (falta >= 0 && falta <= 2 && !ev.av2) { ev.av2 = ev.av7 = 1; msgs.push('Lembrete: entrega de ' + ev.cliente + ' · ' + ev.ambiente + (falta === 0 ? ' é hoje' : ' em ' + falta + (falta === 1 ? ' dia' : ' dias')) + ' (' + DSEM[d.getDay()] + ', ' + fdt(d) + ').'); }
      else if (falta > 2 && falta <= 7 && !ev.av7) { ev.av7 = 1; msgs.push('Lembrete: entrega de ' + ev.cliente + ' · ' + ev.ambiente + ' em ' + falta + ' dias (' + DSEM[d.getDay()] + ', ' + fdt(d) + ').'); }
    });
    if (msgs.length) { pcSaveUser(); pjSheet('Lembretes de entrega', function (b) { msgs.forEach(function (m) { b.appendChild(el('p', 'rm-note' + (/atrasada/.test(m) ? ' bad' : ''), m)); }); var r = el('div', 'row'); r.appendChild(btn('Abrir a agenda', 'primary', function () { openAgenda(); })); b.appendChild(r); }); }
  }
  function icsEv(ev) {
    var d = deIso(ev.data), d2 = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1), f = function (x) { return iso(x).replace(/-/g, ''); }, esc2 = function (t) { return String(t || '').replace(/([,;\\])/g, '\\$1'); };
    return ['BEGIN:VEVENT', 'UID:' + ev.id + '@mas-measure', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART;VALUE=DATE:' + f(d), 'DTEND;VALUE=DATE:' + f(d2), 'SUMMARY:' + esc2('Entrega: ' + ev.cliente + ' · ' + ev.ambiente), 'DESCRIPTION:' + esc2('Entrega e instalação dos móveis. ' + (ev.end || '')),
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc2('Faltam 7 dias: entrega de ' + ev.cliente), 'TRIGGER:-P7D', 'END:VALARM', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc2('Faltam 2 dias: entrega de ' + ev.cliente), 'TRIGGER:-P2D', 'END:VALARM', 'END:VEVENT'].join('\r\n');
  }
  function baixarIcs(evs, nome) {
    var txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MAS Measure//Agenda//PT'].concat(evs.map(icsEv)).concat(['END:VCALENDAR']).join('\r\n'), blob = new Blob([txt], { type: 'text/calendar' });
    if (window.__masNative(nome, blob, 'Agenda salva')) return;
    if (dl) { dl.save({ filename: nome, data: blob }).then(function () { toast('Arquivo da agenda salvo: abra para colocar no calendário do celular.'); }).catch(function () {}); return; }
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; document.body.appendChild(a); a.click(); a.remove(); toast('Arquivo da agenda salvo: abra para colocar no calendário do celular.');
  }
  var agMes = null;
  function openAgenda() {
    if (!agMes) { var h0 = hoje0(); agMes = new Date(h0.getFullYear(), h0.getMonth(), 1); }
    pjSheet('Agenda de entregas', function (b) {
      var y = agMes.getFullYear(), m = agMes.getMonth(), nm = agMes.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
      var hd = el('div', 'ag-head'); hd.appendChild(btn('‹', '', function () { agMes = new Date(y, m - 1, 1); openAgenda(); })); hd.appendChild(el('b', '', nm.charAt(0).toUpperCase() + nm.slice(1))); hd.appendChild(btn('›', '', function () { agMes = new Date(y, m + 1, 1); openAgenda(); })); b.appendChild(hd);
      var gr = el('div', 'ag-grid'); ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].forEach(function (t) { gr.appendChild(el('span', 'ag-wd', t)); });
      var first = new Date(y, m, 1).getDay(), nd = new Date(y, m + 1, 0).getDate(), h = iso(hoje0());
      for (var i = 0; i < first; i++) gr.appendChild(el('span', 'ag-d ag-x', ''));
      for (var d = 1; d <= nd; d++) {
        var dt = new Date(y, m, d), k = iso(dt), evs = agenda().filter(function (e) { return e.data === k; }), cel = el('span', 'ag-d' + (k === h ? ' ag-hoje' : '') + (diaUtilAviso(dt) ? ' ag-folga' : '') + (evs.length ? ' ag-ev' : ''), String(d));
        if (feriado(dt)) cel.title = feriado(dt); if (evs.length) cel.title = evs.map(function (e) { return e.cliente; }).join(', ');
        gr.appendChild(cel);
      }
      b.appendChild(gr);
      b.appendChild(el('p', 'rm-note', 'Verde: entrega marcada. Cinza: sábado, domingo ou feriado. Os lembretes aparecem aqui no app 7 e 2 dias antes. Para receber no celular, baixe o arquivo da agenda: ele já leva os dois avisos.'));
      var L = agenda().slice().sort(function (a, c) { return a.data < c.data ? -1 : 1; });
      if (!L.length) b.appendChild(el('p', 'rm-note', 'Nenhuma entrega marcada. Use "Fechar venda" no fim do projeto.'));
      L.forEach(function (ev) {
        var d = deIso(ev.data), falta = Math.round((d - hoje0()) / 864e5), r = el('div', 'ag-item' + (ev.entregue ? ' ok' : falta < 0 ? ' late' : ''));
        r.appendChild(el('b', '', fdt(d) + ' (' + DSEM[d.getDay()] + ')'));
        r.appendChild(el('span', '', ev.cliente + ' · ' + ev.ambiente + (ev.entregue ? ' · entregue' : falta < 0 ? ' · atrasada ' + (-falta) + ' dias' : falta === 0 ? ' · hoje' : ' · faltam ' + falta + ' dias')));
        var bb = el('div', 'rm-add');
        bb.appendChild(btn('Calendário do celular', '', function () { baixarIcs([ev], 'entrega-' + slugK(ev.cliente) + '.ics'); }));
        bb.appendChild(btn(ev.entregue ? 'Reabrir' : 'Entregue', '', function () { ev.entregue = !ev.entregue; pcSaveUser(); openAgenda(); }));
        bb.appendChild(btn('Tirar', '', function () { USER.agenda = agenda().filter(function (x) { return x !== ev; }); pcSaveUser(); openAgenda(); }));
        r.appendChild(bb); b.appendChild(r);
      });
      if (L.length > 1) { var ab = el('div', 'rm-add'); ab.appendChild(btn('Baixar todas para o calendário', '', function () { baixarIcs(L.filter(function (e) { return !e.entregue; }), 'entregas-mas-measure.ics'); })); b.appendChild(ab); }
      b.appendChild(el('span', 'rm-ang-t', 'Feriados da sua cidade'));
      b.appendChild(el('p', 'rm-note', 'Os feriados nacionais e os do seu estado (' + ((USER.empresa || {}).uf || 'escolha o estado nos dados da empresa') + ') já entram no aviso. Acrescente aqui os da cidade.'));
      (USER.feriadosLocais || []).forEach(function (f, i) { var r2 = el('div', 'rm-line'); r2.appendChild(el('span', 'pj-nm', f.d + ' · ' + f.n)); r2.appendChild(btn('Tirar', '', function () { USER.feriadosLocais.splice(i, 1); pcSaveUser(); openAgenda(); })); b.appendChild(r2); });
      var nf2 = { d: '', n: '' }, g2 = el('div', 'rm-grid2'); g2.appendChild(field('Dia/mês (dd/mm)', '', function (v) { nf2.d = v; }, '20/01')); var fn2 = field('Nome', '', function (v) { nf2.n = v; }, 'Ex.: Padroeira'); fn2.querySelector('input').inputMode = 'text'; g2.appendChild(fn2); b.appendChild(g2);
      var ar = el('div', 'rm-add'); ar.appendChild(btn('+ Feriado da cidade', '', function () { var mm = /^(\d{1,2})\/(\d{1,2})$/.exec(String(nf2.d).trim()); if (!mm) { toast('Escreva a data como dd/mm.'); return; } (USER.feriadosLocais = USER.feriadosLocais || []).push({ d: ('0' + mm[1]).slice(-2) + '/' + ('0' + mm[2]).slice(-2), n: nf2.n || 'Feriado municipal' }); pcSaveUser(); openAgenda(); })); b.appendChild(ar);
    });
  }
  window.__openAgenda = openAgenda;
  setTimeout(function () { try { agendaAvisos(); } catch (e) {} }, 1800);
  /* ---------- fechar venda: dados, entrega, contrato e agenda ---------- */
  var UFS = 'AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO'.split(' ');
  function fecharVenda(passo) {
    var R = RM(), p = P(), v = p.venda = p.venda || {}, E = USER.empresa = USER.empresa || {}, c = v.cli = v.cli || {};
    if (!c.nome && String(R.obra || '').trim()) c.nome = R.obra;
    if (v.valor == null) { try { var vr = Math.round(orcResumo(orcamento()).venda * 100) / 100; v.valor = vr > 0 ? String(vr) : ''; } catch (e) { v.valor = ''; } }
    if (!v.prazoTipo) v.prazoTipo = 'dias'; if (v.dias == null) v.dias = '45';
    passo = passo || (E.razao && E.cnpj ? 'cli' : 'emp');
    var T = function (lab, obj, k, ph) { var l = field(lab, obj[k] || '', function (x) { obj[k] = x; }, ph || ''); l.querySelector('input').inputMode = 'text'; return l; };
    var N = function (lab, obj, k, ph) { return field(lab, obj[k] || '', function (x) { obj[k] = x; }, ph || ''); };
    pjSheet('Fechar venda', function (b) {
      var steps = [['emp', '1. Sua empresa'], ['cli', '2. Cliente'], ['ent', '3. Valor e entrega']], nav = el('div', 'chips');
      steps.forEach(function (s2) { var bt = el('button', '', s2[1]); bt.type = 'button'; bt.setAttribute('aria-pressed', s2[0] === passo ? 'true' : 'false'); bt.addEventListener('click', function () { pcSaveUser(); save(); fecharVenda(s2[0]); }); nav.appendChild(bt); });
      b.appendChild(nav);
      if (passo === 'emp') {
        b.appendChild(el('p', 'rm-note', 'Dados do vendedor. Ficam salvos para os próximos contratos.'));
        var g = el('div', 'rm-grid2');
        g.appendChild(T('Razão social ou nome', E, 'razao')); g.appendChild(N('CNPJ ou CPF', E, 'cnpj')); g.appendChild(T('Endereço', E, 'end')); g.appendChild(T('Cidade', E, 'cidade'));
        g.appendChild(N('Telefone', E, 'tel')); g.appendChild(T('E-mail', E, 'email')); g.appendChild(T('Responsável', E, 'resp')); g.appendChild(N('Garantia contratual (meses)', E, 'garantia', '12'));
        b.appendChild(g);
        b.appendChild(el('span', 'rm-ang-t', 'Sua logomarca no contrato (opcional)'));
        var lgr = el('div', 'cor-row'), lsw = el('i', 'cor-sw'); if (E.logo) lsw.style.background = 'center/contain no-repeat #fff url(' + E.logo + ')'; lgr.appendChild(lsw);
        lgr.appendChild(btn(E.logo ? 'Trocar logomarca' : 'Anexar logomarca', '', function () {
          var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
          inp.addEventListener('change', function () { var f = inp.files && inp.files[0]; if (!f) return; var rd = new FileReader(); rd.onload = function () { var im = new Image(); im.onload = function () { var c2 = document.createElement('canvas'); c2.width = c2.height = 300; var g2 = c2.getContext('2d'); g2.fillStyle = '#fff'; g2.fillRect(0, 0, 300, 300); var k2 = Math.min(280 / im.width, 280 / im.height); g2.drawImage(im, (300 - im.width * k2) / 2, (300 - im.height * k2) / 2, im.width * k2, im.height * k2); E.logo = c2.toDataURL('image/jpeg', .88); pcSaveUser(); fecharVenda('emp'); }; im.src = rd.result; }; rd.readAsDataURL(f); });
          inp.click();
        }));
        if (E.logo) lgr.appendChild(btn('Tirar', '', function () { delete E.logo; pcSaveUser(); fecharVenda('emp'); }));
        b.appendChild(lgr);
        var lu = el('label', 'rm-f'); lu.appendChild(el('span', '', 'Estado (para os feriados)')); var su = document.createElement('select'); su.className = 'rm-in'; [''].concat(UFS).forEach(function (u) { var o2 = document.createElement('option'); o2.value = u; o2.textContent = u || 'Escolha'; su.appendChild(o2); }); su.value = E.uf || ''; su.addEventListener('change', function () { E.uf = su.value; }); lu.appendChild(su); b.appendChild(lu);
        var r = el('div', 'row'); r.appendChild(btn('Continuar', 'primary', function () { if (!E.razao || !E.cnpj) { toast('Preencha pelo menos a razão social e o CNPJ ou CPF.'); return; } pcSaveUser(); fecharVenda('cli'); })); b.appendChild(r);
      } else if (passo === 'cli') {
        var g3 = el('div', 'rm-grid2');
        g3.appendChild(T('Nome do cliente', c, 'nome')); g3.appendChild(N('CPF ou CNPJ', c, 'doc')); g3.appendChild(N('Telefone', c, 'tel')); g3.appendChild(T('E-mail', c, 'email'));
        g3.appendChild(T('Endereço da obra (entrega e montagem)', c, 'end')); g3.appendChild(T('Cidade / UF', c, 'cidade'));
        b.appendChild(g3);
        b.appendChild(el('span', 'rm-ang-t', 'Onde a venda foi fechada'));
        b.appendChild(chips([{ k: 'loja', n: 'Na loja / escritório' }, { k: 'fora', n: 'Fora (casa do cliente, internet, telefone)' }], v.local || 'loja', function (k) { v.local = k; }));
        var r3 = el('div', 'row'); r3.appendChild(btn('Continuar', 'primary', function () { if (!c.nome) { toast('Escreva o nome do cliente.'); return; } save(); fecharVenda('ent'); })); b.appendChild(r3);
      } else {
        var g4 = el('div', 'rm-grid2'); g4.appendChild(N('Valor total (R$)', v, 'valor')); var fp = T('Forma de pagamento', v, 'pag', 'Ex.: 40% de entrada + 3× no cartão'); g4.appendChild(fp); b.appendChild(g4);
        b.appendChild(el('span', 'rm-ang-t', 'Prazo de entrega'));
        var box = el('div'), prev = el('p', 'rm-note');
        var calc = function () { var d; if (v.prazoTipo === 'data') d = deIso(v.data); else { d = hoje0(); d.setDate(d.getDate() + Math.max(0, Math.round(num(v.dias)))); } return d; };
        var showPrev = function () { var d = calc(); if (!d) { prev.textContent = 'Escolha a data.'; prev.className = 'rm-note'; return; } var av = diaUtilAviso(d); prev.textContent = 'Entrega em ' + DSEM[d.getDay()] + ', ' + fdt(d) + (v.prazoTipo === 'dias' ? ' (' + Math.round(num(v.dias)) + ' dias corridos a partir de hoje, contando sábados, domingos e feriados)' : '') + (av ? ' · Atenção: cai em ' + av + '.' : ''); prev.className = 'rm-note' + (av ? ' bad' : ''); };
        var drawBox = function () {
          box.textContent = '';
          if (v.prazoTipo === 'data') { var ld = el('label', 'rm-f'); ld.appendChild(el('span', '', 'Data da entrega')); var di = document.createElement('input'); di.type = 'date'; di.className = 'rm-in'; di.value = v.data || ''; di.addEventListener('input', function () { v.data = di.value; showPrev(); }); ld.appendChild(di); box.appendChild(ld); }
          else box.appendChild(field('Quantidade de dias corridos', v.dias, function (x) { v.dias = x; showPrev(); }, '45'));
          showPrev();
        };
        b.appendChild(chips([{ k: 'dias', n: 'Quantidade de dias' }, { k: 'data', n: 'Escolher a data' }], v.prazoTipo, function (k) { v.prazoTipo = k; drawBox(); }));
        b.appendChild(box); b.appendChild(prev); drawBox();
        var r4 = el('div', 'row'); r4.appendChild(btn('OK, fechar venda', 'primary', function () {
          var d = calc(); if (!d) { toast('Escolha a data da entrega.'); return; }
          var av = diaUtilAviso(d), fim = function (dd) {
            v.entrega = iso(dd); v.dataVenda = iso(hoje0()); save();
            var id = v.agId || ('v' + Date.now().toString(36)); v.agId = id; USER.agenda = agenda().filter(function (e) { return e.id !== id; });
            agenda().push({ id: id, cliente: c.nome, ambiente: R.ambiente || 'Ambiente', data: v.entrega, end: c.end || '' }); pcSaveUser(); save();
            closePjSheet(); contratoBaixar(); setTimeout(function () { pjSheet('Venda fechada', function (b2) {
              b2.appendChild(el('p', 'rm-note', 'Contrato gerado e entrega marcada na agenda para ' + DSEM[dd.getDay()] + ', ' + fdt(dd) + '. O app avisa 7 e 2 dias antes.'));
              var r5 = el('div', 'ask-b'); r5.appendChild(btn('Pôr no calendário do celular', 'primary', function () { baixarIcs([agenda().filter(function (e) { return e.id === id; })[0]], 'entrega-' + slugK(c.nome) + '.ics'); })); r5.appendChild(btn('Ver a agenda', '', openAgenda)); r5.appendChild(btn('Baixar o contrato de novo', '', contratoBaixar)); b2.appendChild(r5);
            }); }, 400);
          };
          if (!av) { fim(d); return; }
          var pu = proxUtil(d);
          pjSheet('A entrega cai em ' + av.replace(/^feriado: (.*)$/, 'feriado ($1)'), function (b3) {
            b3.appendChild(el('p', 'rm-note bad', 'A data ' + fdt(d) + ' (' + DSEM[d.getDay()] + ') é ' + av + '.' + (v.prazoTipo === 'dias' ? ' O prazo foi contado em dias corridos.' : '')));
            var r6 = el('div', 'ask-b');
            r6.appendChild(btn('Passar para ' + DSEM[pu.getDay()] + ', ' + fdt(pu), 'primary', function () { if (v.prazoTipo === 'data') v.data = iso(pu); else v.dias = String(Math.round((pu - hoje0()) / 864e5)); fim(pu); }));
            r6.appendChild(btn('Manter ' + fdt(d), '', function () { fim(d); }));
            r6.appendChild(btn('Escolher outra data', '', function () { v.prazoTipo = 'data'; v.data = iso(d); fecharVenda('ent'); }));
            b3.appendChild(r6);
          });
        })); b.appendChild(r4);
      }
    });
  }
  /* ---------- contrato (2 a 3 páginas) ---------- */
  function contratoPdf() {
    var R = RM(), p = P(), v = p.venda || {}, E = USER.empresa || {}, c = v.cli || {}, S = solve(), A = pcAll(S), DM = detMods(S, A), F = MASCalc.fmt, s = function (t) { return pdfStr(t); };
    var cx = corOf(p.caixa), cp = corOf(p.portas), tp = tampoOf(p.tampoCor), PW = 595, PH = 842, M = 48, pages = [], o = [], y = 0;
    var amb = String(R.ambiente || 'Ambiente').trim(), cli = c.nome || R.obra || 'Cliente', ent = deIso(v.entrega), dv0 = deIso(v.dataVenda) || hoje0();
    var Y = function (yy) { return (PH - yy).toFixed(1); };
    var T = function (x, yy, t, sz, b, rgb, al) { var wd = al ? tw(t, sz, b) : 0; o.push((rgb || '0.1 0.12 0.15') + ' rg BT /' + (b ? 'F2' : 'F1') + ' ' + sz + ' Tf ' + (al === 'c' ? x - wd / 2 : al === 'r' ? x - wd : x).toFixed(1) + ' ' + Y(yy) + ' Td ' + s(t) + ' Tj ET'); };
    var LINE = function (x0, y0, x1, y1, rgb, lw) { o.push((rgb || '0.3 0.3 0.3') + ' RG ' + (lw || .6) + ' w ' + x0.toFixed(1) + ' ' + Y(y0) + ' m ' + x1.toFixed(1) + ' ' + Y(y1) + ' l S'); };
    var LX = E.logo ? M + 44 : M;
    var head = function () { if (E.logo) o.push('q 34 0 0 34 ' + M + ' ' + (PH - 22 - 34) + ' cm /Logo Do Q'); T(LX, 36, (E.razao || 'Vendedor'), 11, true); T(LX, 49, 'Contrato de compra e venda de móveis planejados', 9, false, '0.35 0.4 0.45'); T(PW - M, 36, 'Cliente: ' + cli, 9, true, null, 'r'); T(PW - M, 49, 'Ambiente: ' + amb, 9, false, null, 'r'); LINE(M, 62, PW - M, 62, '0.05 0.49 0.53', 1.2); y = 80; };
    var foot = function () { LINE(M, PH - 34, PW - M, PH - 34, '0.75 0.78 0.8', .5); T(M, PH - 22, (E.razao || '') + ' · Contrato ' + cli + ' · ' + amb, 7, false, '0.45 0.5 0.55'); T(PW - M, PH - 22, 'Página ' + (pages.length + 1) + ' de §§ · Rubricas: ______ ______', 7, false, '0.45 0.5 0.55', 'r'); };
    var nova = function () { foot(); pages.push(o.join('\n')); o = []; head(); };
    var wrap = function (t, sz, b, w) { var out = [], ln = ''; String(t).split(' ').forEach(function (wd) { var tt = ln ? ln + ' ' + wd : wd; if (tw(tt, sz, b) > w && ln) { out.push(ln); ln = wd; } else ln = tt; }); if (ln) out.push(ln); return out; };
    var P_ = function (t, sz, b, ind) { sz = sz || 8.6; var L = wrap(t, sz, b, PW - 2 * M - (ind || 0)); L.forEach(function (ln) { if (y > PH - 50) nova(); T(M + (ind || 0), y, ln, sz, b); y += sz * 1.38; }); y += 2.5; };
    var H = function (t) { if (y > PH - 80) nova(); y += 4; T(M, y, t, 9.4, true, '0.05 0.49 0.53'); y += 13; };
    head();
    T(PW / 2, y, 'CONTRATO DE COMPRA E VENDA DE MÓVEIS PLANEJADOS', 12, true, null, 'c'); y += 20;
    H('1. AS PARTES');
    P_('VENDEDOR: ' + (E.razao || '__________') + ', inscrito no CNPJ/CPF ' + (E.cnpj || '__________') + ', com endereço em ' + (E.end || '__________') + (E.cidade ? ', ' + E.cidade : '') + (E.uf ? '/' + E.uf : '') + ', telefone ' + (E.tel || '______') + (E.email ? ', e-mail ' + E.email : '') + (E.resp ? ', neste ato representado por ' + E.resp : '') + '.');
    P_('COMPRADOR: ' + cli + ', inscrito no CPF/CNPJ ' + (c.doc || '__________') + ', telefone ' + (c.tel || '______') + (c.email ? ', e-mail ' + c.email : '') + ', com endereço da obra (entrega e montagem) em ' + (c.end || '__________') + (c.cidade ? ', ' + c.cidade : '') + '.');
    H('2. OBJETO');
    P_('Fabricação, entrega e montagem dos móveis planejados do ambiente ' + amb + ', conforme o projeto aprovado pelo COMPRADOR e a descrição abaixo. O detalhamento de montagem (vistas, medidas e cores de cada módulo) faz parte deste contrato como Anexo I.');
    var pgw = null; R.paredes.forEach(function (w) { var g0 = window.__pedraGeo ? window.__pedraGeo(w) : null; if (g0 && !pgw) pgw = g0; });
    P_('Padrão de fabricação: caixas em MDF ' + F(num(p.espCaixa) || 18) + ' mm ' + (cx.forn ? cx.forn + ' ' : '') + cx.n + '; portas e frentes em MDF ' + F(num(p.espFrente) || 18) + ' mm ' + (cp.forn ? cp.forn + ' ' : '') + cp.n + '; fundos em MDF ' + F(num(p.espFundo) || 6) + ' mm; bordas com fita de borda na cor da peça; puxador ' + (p.puxador === 'cava' ? 'cava 45°' : 'barra') + '; corrediças ' + ((p.corrPad || 'tele') === 'invis' ? 'invisíveis' : 'telescópicas') + '; dobradiças com amortecedor quando previstas no projeto; ' + (pgw ? 'tampo de pedra existente na obra (não incluído).' : tp.hex && tp.k !== 'mdf' ? 'tampo ' + tp.n.toLowerCase() + ' incluído.' : 'sem tampo de pedra.'), 8.6);
    var porParede = {}; DM.forEach(function (d) { if (!d.letra) return; (porParede[d.w.id] = porParede[d.w.id] || []).push(d); });
    Object.keys(porParede).forEach(function (wid) {
      var L = porParede[wid].map(function (d) { return d.letra + ') ' + d.nome.toLowerCase() + ' ' + F(Math.round(d.b - d.a)) + '×' + F(Math.round(d.z1 - d.z0)) + '×' + F(d.D); });
      P_('Parede ' + wid + ': ' + L.join('; ') + '.', 8.2, false, 8);
    });
    P_('Medidas em milímetros (largura × altura × profundidade). As letras correspondem às do Anexo I.', 7.6, false, 8);
    H('3. PROJETO, MEDIDAS E CONFERÊNCIA ANTES DA PRODUÇÃO');
    P_('3.1. O COMPRADOR declara ter conferido e aprovado o projeto, as cores, os acabamentos e as medidas apresentados. Alterações pedidas depois da aprovação poderão mudar o preço e o prazo, mediante acordo por escrito.');
    P_('3.2. Cabe ao VENDEDOR medir o local, conferir as medidas, as cores, as espessuras e a quantidade de peças contra o projeto aprovado antes de mandar produzir, e responder por diferenças decorrentes dessa conferência.');
    H('4. PREÇO E PAGAMENTO');
    var vv = num(v.valor); P_('4.1. O valor total é de R$ ' + (vv ? vv.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '__________') + ', pago da seguinte forma: ' + (v.pag || '______________________________') + '.');
    P_('4.2. O atraso no pagamento sujeita o valor em atraso a multa de 2% e juros de 1% ao mês, e permite ao VENDEDOR suspender a entrega até a regularização.');
    H('5. PRAZO, ENTREGA E MONTAGEM');
    P_('5.1. A entrega e a montagem ocorrerão até ' + (ent ? DSEM[ent.getDay()] + ', ' + fdt(ent) : '__/__/____') + (v.prazoTipo === 'dias' ? ', prazo de ' + Math.round(num(v.dias)) + ' dias corridos contados a partir de ' + fdt(dv0) : '') + '.');
    P_('5.2. O COMPRADOR deixará o local livre, limpo e com as instalações elétricas, hidráulicas e de gás concluídas, e os tampos de pedra instalados quando for o caso. Atrasos causados pelo local não preparado, por falta de pagamento ou por mudanças pedidas pelo COMPRADOR prorrogam o prazo pelo mesmo período.');
    P_('5.3. Se o VENDEDOR atrasar a entrega sem justificativa, pagará multa de 0,2% do valor do contrato por dia de atraso, limitada a 10%, sem prejuízo dos direitos do COMPRADOR previstos no art. 35 do Código de Defesa do Consumidor.');
    P_('5.4. Ao final da montagem as partes farão a vistoria conjunta e assinarão o termo de entrega, anotando eventuais ajustes, que serão feitos pelo VENDEDOR em até 15 dias.');
    H('6. GARANTIA');
    P_('6.1. Além da garantia legal de 90 dias (art. 26, II, do CDC), o VENDEDOR oferece garantia contratual de ' + (num(E.garantia) || 12) + ' meses contra defeitos de fabricação e montagem, contados da entrega, complementar à legal (art. 50 do CDC).');
    P_('6.2. Não estão cobertos danos causados por umidade, infiltração, calor excessivo, impactos, mau uso, sobrecarga, limpeza com produtos inadequados ou alterações feitas por terceiros. Variações naturais de tonalidade e de veio dos padrões amadeirados não caracterizam defeito.');
    H('7. DESISTÊNCIA E RESCISÃO');
    P_('7.1. ' + (v.local === 'fora' ? 'Como a venda foi fechada fora do estabelecimento comercial, o COMPRADOR poderá desistir em até 7 dias da assinatura, com devolução integral dos valores pagos (art. 49 do CDC). ' : '') + 'Antes do início da produção, a desistência permite a devolução dos valores pagos, descontados os custos comprovados de projeto. Depois do início da produção, o COMPRADOR pagará os materiais e serviços já executados.');
    P_('7.2. O descumprimento de qualquer cláusula, não corrigido em 10 dias após aviso por escrito, permite à outra parte rescindir o contrato, com as perdas e danos cabíveis.');
    H('8. SOBRE A FERRAMENTA MAS - MEASURE');
    P_('8.1. Este contrato, o projeto e os documentos que o acompanham foram elaborados com o auxílio do aplicativo MAS - Measure, ferramenta de apoio à medição, ao projeto e ao orçamento. A MAS - Measure não é parte deste contrato e não vende, não fabrica, não entrega, não monta nem intermedeia a venda dos móveis.');
    P_('8.2. É de inteira responsabilidade do VENDEDOR: conferir as medidas, as cores, as espessuras e as peças antes de mandar produzir; produzir os móveis de forma correta; entregá-los e montá-los na data combinada; e prestar a garantia. Os cálculos, desenhos e listas gerados pelo aplicativo são referências de apoio e devem ser conferidos pelo VENDEDOR.');
    H('9. DISPOSIÇÕES GERAIS E FORO');
    P_('9.1. Este contrato obriga as partes e seus sucessores. Alterações só valem por escrito, assinadas pelas duas partes. Fica eleito o foro da comarca do domicílio do COMPRADOR para resolver qualquer questão deste contrato.');
    if (y > PH - 170) nova();
    y += 8; P_((E.cidade || c.cidade || '__________') + ', ' + dv0.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) + '.');
    y += 26;
    var sig = function (x, w, l1, l2) { LINE(x, y, x + w, y, '0.2 0.2 0.2', .6); T(x + w / 2, y + 11, l1, 8.2, true, null, 'c'); T(x + w / 2, y + 21, l2, 7.5, false, '0.35 0.4 0.45', 'c'); };
    var cw = (PW - 2 * M - 40) / 2;
    sig(M, cw, 'VENDEDOR', E.razao || ''); sig(M + cw + 40, cw, 'COMPRADOR', cli); y += 52;
    sig(M, cw, 'Testemunha 1', 'Nome e CPF'); sig(M + cw + 40, cw, 'Testemunha 2', 'Nome e CPF');
    foot(); pages.push(o.join('\n'));
    var total = pages.length; pages = pages.map(function (pg) { return pg.replace(/§§/g, String(total)); });
    var objs = [], add = function (t) { objs.push(t); return objs.length; };
    add('<< /Type /Catalog /Pages 2 0 R >>'); add('');
    add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'); add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    var li = 0, kids = [];
    if (E.logo) { var lb = atob(E.logo.split(',')[1]); li = add({ head: '<< /Type /XObject /Subtype /Image /Width 300 /Height 300 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + lb.length + ' >>', data: lb }); }
    pages.forEach(function (cc) { var ci = add({ head: '<< /Length ' + cc.length + ' >>', data: cc }); kids.push(add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + PW + ' ' + PH + '] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>' + (li ? ' /XObject << /Logo ' + li + ' 0 R >>' : '') + ' >> /Contents ' + ci + ' 0 R >>')); });
    objs[1] = '<< /Type /Pages /Kids [' + kids.map(function (k2) { return k2 + ' 0 R'; }).join(' ') + '] /Count ' + kids.length + ' >>';
    var out = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n', offs = [];
    objs.forEach(function (ob, i) { offs.push(out.length); out += (i + 1) + ' 0 obj\n' + (typeof ob === 'string' ? ob : ob.head + '\nstream\n' + ob.data + '\nendstream') + '\nendobj\n'; });
    var xr = out.length; out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n' + offs.map(function (vv2) { return ('000000000' + vv2).slice(-10) + ' 00000 n \n'; }).join('') + 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xr + '\n%%EOF';
    var u8 = new Uint8Array(out.length); for (var i = 0; i < out.length; i++) u8[i] = out.charCodeAt(i) & 255;
    return u8;
  }
  function contratoBaixar() {
    var bytes; try { bytes = contratoPdf(); } catch (e) { toast('Não consegui gerar o contrato: ' + e.message); return; }
    var blob = new Blob([bytes], { type: 'application/pdf' }), name = prodBase() + '-contrato.pdf';
    if (window.__masNative(name, blob, 'Contrato salvo')) return;
    if (dl) { dl.save({ filename: name, data: blob }).then(function () { toast('Contrato salvo.'); }).catch(function () {}); return; }
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); toast('Contrato salvo.');
  }
  /* ---------- termos de uso: aceitos uma vez (por versão) antes de usar o app ---------- */
  var TERMOS_V = '1.0', TERMOS_TITULAR = 'titular do aplicativo MAS - Measure, identificado na loja de aplicativos e no site oficial';
  var TERMOS = [
    ['1. O que é o MAS - Measure', ['O MAS - Measure ("aplicativo") é uma ferramenta de apoio para profissionais de marcenaria e móveis planejados. Ele ajuda a medir e anotar fotos, montar o ambiente, desenhar e calcular móveis, montar orçamentos, gerar planos de corte, arquivos para máquinas, etiquetas, detalhamentos, contratos e agenda de entregas. O aplicativo é oferecido pelo ' + TERMOS_TITULAR + ' ("MAS").', 'O aplicativo não vende, não fabrica, não entrega, não monta e não intermedeia móveis. A MAS não é parte de nenhuma negociação entre o usuário e os clientes dele.']],
    ['2. Aceite', ['Ao tocar em "Li e aceito", o usuário declara que leu, entendeu e concorda com estes termos, que valem para todas as ferramentas do aplicativo, atuais e futuras, e para tudo o que for gerado com elas. O aceite fica registrado com data e hora. Se não concordar, o usuário não deve usar o aplicativo.']],
    ['3. Tudo o que o app gera depende da conferência do usuário', ['Todo resultado do aplicativo é uma sugestão de apoio e só vale depois de conferido e aprovado pelo usuário. Ao usar, salvar, exportar, imprimir, enviar ou mandar produzir qualquer resultado, o usuário declara que o conferiu e assume a decisão de usá-lo. Isso inclui, entre outros:', '• medidas tiradas de fotos, cotas, trena, voz, sensores (como LiDAR) ou digitadas, e a planta e o 3D montados com elas;', '• posições de pontos, portas, janelas, pedras, vigas, colunas e as regras de colisão, que podem não prever todas as situações da obra;', '• quantidade, nome, medidas, espessuras, fitas, veio e materiais das peças, inclusive as calculadas pelas regras de módulos, pelas planilhas importadas ou editadas pelo usuário;', '• planos de corte, aproveitamento de chapas, espaçamentos, offsets de fresa e ordem de corte;', '• orçamentos, preços, margens, descontos, impostos e custos;', '• cores, padrões e texturas, que são aproximações do produto real.']],
    ['4. Arquivos para máquinas e outros programas', ['Os arquivos gerados (por exemplo, listas de peças para seccionadora e para revendas, DXF para nesting, PDFs e etiquetas em imagem) seguem formatos gerais. A MAS não garante a compatibilidade com nenhuma máquina, CNC, seccionadora, software de corte ou de otimização, versão de programa, pós-processador, ferramenta ou configuração da fábrica do usuário.', 'Antes de produzir, o usuário deve testar e conferir cada arquivo no próprio equipamento: escala, unidades, origem, sentido do veio, diâmetro e caminho da fresa, camadas, espessuras e a correspondência entre peças e etiquetas. Perdas de chapas, peças, ferramentas, tempo de máquina ou danos a equipamentos decorrentes do uso dos arquivos são de responsabilidade do usuário.']],
    ['5. Contratos, documentos e agenda', ['Os modelos de contrato e documentos são apenas pontos de partida e não são assessoria jurídica. Cabe ao usuário revisar o conteúdo, adaptá-lo ao seu caso e, se quiser, submetê-lo a um advogado. O usuário é o único responsável pelo que assina com seus clientes.', 'A agenda, os lembretes e os avisos de fim de semana e feriado são auxiliares e podem falhar ou estar incompletos (por exemplo, feriados municipais ou datas alteradas por decreto). O cumprimento dos prazos combinados é responsabilidade do usuário.']],
    ['6. Responsabilidade do usuário perante seus clientes', ['O usuário é o único responsável perante seus clientes e terceiros pela medição do local, pelo projeto, pela conferência das medidas, cores, espessuras e peças antes de produzir, pela fabricação, entrega, montagem, garantia, prazos, preços, notas fiscais e tributos. O usuário se compromete a não atribuir à MAS qualquer responsabilidade por esses itens e a isentá-la de reclamações de terceiros relacionadas ao seu trabalho.']],
    ['7. Catálogos, marcas e conteúdos de terceiros', ['Nomes de fornecedores, padrões e cores são citados apenas como referência e pertencem aos seus fabricantes. As listas podem estar incompletas ou desatualizadas e as cores e texturas são aproximadas: o usuário deve confirmar a disponibilidade e a aparência real com o fornecedor.', 'Ao enviar fotos, texturas, logomarcas, planilhas, blocos ou outros conteúdos, o usuário declara ter direito de usá-los e se responsabiliza por eles.']],
    ['8. Dados e privacidade', ['Os projetos, os dados da empresa, os dados de clientes e as texturas ficam guardados no próprio aparelho do usuário, salvo quando ele escolher exportar, compartilhar ou, no futuro, sincronizar com a nuvem. Em relação aos dados de seus clientes, o usuário é o controlador para fins da Lei Geral de Proteção de Dados (Lei 13.709/2018) e deve ter base legal para tratá-los.', 'O usuário é responsável por fazer cópias de segurança dos seus projetos. Limpar os dados do navegador ou do aplicativo, trocar ou perder o aparelho pode apagar as informações guardadas nele.']],
    ['9. Disponibilidade e atualizações', ['O aplicativo é fornecido no estado em que se encontra. A MAS pode corrigir, alterar, incluir ou retirar funções a qualquer momento e não garante que o aplicativo funcione sem interrupções ou erros em todos os aparelhos e navegadores.']],
    ['10. Limite de responsabilidade', ['Na máxima extensão permitida pela lei, a MAS não responde por danos indiretos, lucros cessantes, perda de material, retrabalho, atrasos, multas contratuais ou perda de dados ligados ao uso do aplicativo. Quando houver responsabilidade reconhecida, ela fica limitada ao valor pago pelo usuário à MAS nos 12 meses anteriores ao fato.']],
    ['11. Propriedade intelectual', ['O aplicativo, seu código, motores de cálculo, desenhos, blocos e marca pertencem à MAS e são protegidos por lei. É proibido copiar, descompilar, revender ou distribuir o aplicativo sem autorização. Os projetos e documentos criados pelo usuário pertencem a ele.']],
    ['12. Planos e pagamentos', ['Quando houver planos pagos, os valores, a forma de cobrança e o cancelamento serão informados antes da contratação. A falta de pagamento pode limitar o acesso às funções do plano.']],
    ['13. Alterações destes termos', ['A MAS pode atualizar estes termos. Quando a mudança for relevante, o aplicativo pedirá um novo aceite antes de continuar.']],
    ['14. Lei e foro', ['Estes termos seguem as leis do Brasil. Fica eleito o foro do domicílio do titular do aplicativo, ressalvados os casos em que a lei garanta outro foro ao usuário.']]
  ];
  function termosAceitos() { return USER.termos && USER.termos.v === TERMOS_V; }
  function abrirTermos(soLer) {
    var ov = $('termos');
    if (!ov) { ov = document.createElement('section'); ov.id = 'termos'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Termos de uso'); document.body.appendChild(ov); }
    ov.textContent = ''; ov.hidden = false;
    var card = el('div', 'tm-card'); ov.appendChild(card);
    card.appendChild(el('h2', '', 'Termos de uso do MAS - Measure'));
    card.appendChild(el('p', 'rm-note', 'Versão ' + TERMOS_V + (termosAceitos() ? ' · aceita em ' + new Date(USER.termos.em).toLocaleString('pt-BR') : '') + '. Leia com atenção: estes termos valem para todas as ferramentas do aplicativo.'));
    var tx = el('div', 'tm-txt');
    TERMOS.forEach(function (sec) { tx.appendChild(el('h3', '', sec[0])); sec[1].forEach(function (par) { tx.appendChild(el('p', '', par)); }); });
    card.appendChild(tx);
    var bar = el('div', 'tm-bar');
    if (soLer && termosAceitos()) { bar.appendChild(btn('Fechar', 'primary', function () { ov.hidden = true; })); }
    else {
      var lb = el('label', 'tm-ck'), ck = document.createElement('input'); ck.type = 'checkbox'; lb.appendChild(ck); lb.appendChild(document.createTextNode(' Li e aceito os termos de uso. Sei que preciso conferir tudo o que o aplicativo gera antes de usar ou mandar produzir.')); bar.appendChild(lb);
      var ok = btn('Li e aceito', 'primary', function () { if (!ck.checked) { toast('Marque a caixa para aceitar.'); return; } USER.termos = { v: TERMOS_V, em: new Date().toISOString() }; pcSaveUser(); ov.hidden = true; toast('Termos aceitos. Bom trabalho!'); });
      bar.appendChild(ok);
    }
    card.appendChild(bar);
  }
  window.__termos = function () { abrirTermos(true); };
  setTimeout(function () { if (!termosAceitos()) abrirTermos(false); }, 300);
  /* ---------- revisões do projeto (A, B, C…) e conferência final antes de produzir ---------- */
  var REV_SKIP = { revs: 1, cur: 1, frames: 1, pid: 1, wz: 1 }, PROJ_SKIP = { conf: 1, venda: 1, orcImg: 1, orcImgAsked: 1, pjStep: 1, pjWall: 1, cliente: 1 };
  /* cópia leve do projeto: sem as revisões e sem as imagens grandes (elas ficam no projeto atual) */
  function revStrip(o, top) {
    if (Array.isArray(o)) return o.map(function (x) { return revStrip(x); });
    if (o && typeof o === 'object') { var r = {}; Object.keys(o).forEach(function (k) { if (top && REV_SKIP[k]) return; r[k] = revStrip(o[k]); }); return r; }
    if (typeof o === 'string' && o.length > 1500 && o.slice(0, 5) === 'data:') return '§img';
    return o;
  }
  function revFill(o, cur) {
    if (Array.isArray(o)) return o.map(function (x, i) { return revFill(x, cur && cur[i]); });
    if (o && typeof o === 'object') { Object.keys(o).forEach(function (k) { o[k] = revFill(o[k], cur && cur[k]); }); return o; }
    if (o === '§img') return typeof cur === 'string' && cur.slice(0, 5) === 'data:' ? cur : '';
    return o;
  }
  /* assinatura do que importa para produzir: muda quando muda medida, módulo, cor ou material */
  /* texto estável: ordem das chaves e campos vazios não contam como mudança */
  function canon(o) {
    if (Array.isArray(o)) return '[' + o.map(canon).join(',') + ']';
    if (o && typeof o === 'object') { var ks = Object.keys(o).sort().map(function (k) { var v = canon(o[k]); return v === '' ? '' : JSON.stringify(k) + ':' + v; }).filter(Boolean); return ks.length ? '{' + ks.join(',') + '}' : ''; }
    return o == null || o === '' ? '' : JSON.stringify(o);
  }
  function projSig() {
    P(); var R = RM(), s = revStrip(R, true); if (s.proj) Object.keys(PROJ_SKIP).forEach(function (k) { delete s.proj[k]; });
    var t = canon(s), h = 0; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36) + t.length.toString(36);
  }
  function revList() { var R = RM(); return R.revs || (R.revs = []); }
  function revAtual() { var L = revList(), s = projSig(); for (var i = L.length - 1; i >= 0; i--) if (L[i].sig === s) return L[i]; return null; }
  function revAprov() { return revList().filter(function (r) { return r.aprovada; }).pop() || null; }
  function revLetra(n) { var s = ''; n++; while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
  function revTotal() { try { return P().precos && P().precos.on ? orcResumo(orcamento()).venda : 0; } catch (e) { return 0; } }
  function revSalvar(nota) {
    var L = revList(), R = RM(), tot = revTotal(); solve();
    var r = { id: revLetra(L.length), em: new Date().toISOString(), nota: String(nota || '').trim(), total: tot, sig: projSig(), snap: revStrip(R, true) };
    if (r.snap.proj) { delete r.snap.proj.conf; delete r.snap.proj.venda; }
    L.push(r); if (L.length > 12) L.splice(0, L.length - 12);
    save(); return r;
  }
  function dataBR(iso) { var d = new Date(iso); return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear() + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  /* o que mudou de a para b (dois retratos do ambiente) */
  function revDiff(a, b, ta, tb) {
    var out = [], pa = a.proj || {}, pb = b.proj || {}, AX = ambOf(), LN = { balcao: AX.L.balcao, aereo: AX.L.aereo, alto: AX.L.alto, painel: AX.L.painel };
    var wa = {}, wb = {}; (a.paredes || []).forEach(function (w) { wa[w.id] = w; }); (b.paredes || []).forEach(function (w) { wb[w.id] = w; });
    Object.keys(wb).forEach(function (id) { if (!wa[id]) out.push('Parede ' + id + ' foi acrescentada.'); });
    Object.keys(wa).forEach(function (id) {
      var x = wa[id], y = wb[id]; if (!y) { out.push('Parede ' + id + ' foi retirada.'); return; }
      [['largura', 'largura'], ['altura', 'pé-direito']].forEach(function (k) { if (num(x[k[0]]) !== num(y[k[0]])) out.push('Parede ' + id + ': ' + k[1] + ' ' + Math.round(num(x[k[0]])) + ' → ' + Math.round(num(y[k[0]])) + ' mm'); });
      var ab = function (w) { return JSON.stringify((w.aberturas || []).map(function (o) { return [o.tipo, num(o.esquerda), num(o.largura), num(o.altura), num(o.peitoril)]; })); };
      if (ab(x) !== ab(y)) out.push('Parede ' + id + ': portas ou janelas mudaram.');
      var pt = function (w) { return JSON.stringify((w.pontos || []).map(function (o) { return [o.nome, Math.round(num(o.x)), Math.round(num(o.z))]; })); };
      if (pt(x) !== pt(y)) out.push('Parede ' + id + ': pontos (tomadas, água, gás…) mudaram.');
      if (canon(x.estr) !== canon(y.estr)) out.push('Parede ' + id + ': vigas ou colunas mudaram.');
      if (canon(x.pedra) !== canon(y.pedra)) out.push('Parede ' + id + ': tampo de pedra existente mudou.');
      var qa = (pa.paredes || {})[id] || {}, qb = (pb.paredes || {})[id] || {};
      Object.keys(LN).forEach(function (k) { var s1 = String(qa[k] || '').trim(), s2 = String(qb[k] || '').trim(); if (s1 !== s2) out.push('Parede ' + id + ' · ' + LN[k] + ': "' + (s1 || 'nada') + '" → "' + (s2 || 'nada') + '"'); });
      if (canon(qa.fix) !== canon(qb.fix)) out.push('Parede ' + id + ': ajustes nos módulos (gavetas, portas, larguras).');
    });
    var cor = function (k) { return k ? corOf(k).n : '—'; };
    if (pa.caixa !== pb.caixa) out.push('Cor das caixas: ' + cor(pa.caixa) + ' → ' + cor(pb.caixa));
    if (pa.portas !== pb.portas) out.push('Cor das frentes: ' + cor(pa.portas) + ' → ' + cor(pb.portas));
    if (pa.tampoCor !== pb.tampoCor) out.push('Tampo: ' + (tampoOf(pa.tampoCor).n || pa.tampoCor || '—') + ' → ' + (tampoOf(pb.tampoCor).n || pb.tampoCor || '—'));
    if (pa.puxador !== pb.puxador) out.push('Puxador: ' + (pa.puxador === 'cava' ? 'cava' : 'barra') + ' → ' + (pb.puxador === 'cava' ? 'cava' : 'barra'));
    [['espCaixa', 'Espessura das caixas'], ['espFrente', 'Espessura das frentes'], ['espFundo', 'Espessura dos fundos'], ['rodape', 'Rodapé'], ['balcaoA', 'Altura do balcão'], ['balcaoP', 'Profundidade do balcão'], ['aereoA', 'Altura do aéreo'], ['aereoP', 'Profundidade do aéreo'], ['dist', 'Distância tampo–aéreo'], ['tampo', 'Espessura do tampo']].forEach(function (k) { if (num(pa[k[0]]) !== num(pb[k[0]])) out.push(k[1] + ': ' + num(pa[k[0]]) + ' → ' + num(pb[k[0]]) + ' mm'); });
    var known = { paredes: 1, caixa: 1, portas: 1, tampoCor: 1, puxador: 1, espCaixa: 1, espFrente: 1, espFundo: 1, rodape: 1, balcaoA: 1, balcaoP: 1, aereoA: 1, aereoP: 1, dist: 1, tampo: 1, precos: 1, conf: 1, venda: 1, orcImg: 1, orcImgAsked: 1, cliente: 1 };
    var outros = Object.keys(pa).concat(Object.keys(pb)).filter(function (k, i, all) { return !known[k] && all.indexOf(k) === i && canon(pa[k]) !== canon(pb[k]); });
    if (outros.length) out.push('Outras regras do projeto mudaram (' + outros.length + ').');
    if (canon(pa.precos) !== canon(pb.precos)) out.push('Preços ou margem mudaram.');
    if (ta && tb && Math.abs(ta - tb) > .5) out.push('Valor de venda: ' + brl(ta) + ' → ' + brl(tb));
    return out;
  }
  function revAtualSnap() { var s = revStrip(RM(), true); return s; }
  function openRevs() {
    pjSheet('Revisões do projeto', function (b) {
      var L = revList(), at = revAtual(), ap = revAprov();
      b.appendChild(el('p', 'rm-note', at ? 'O projeto está igual à Revisão ' + at.id + '.' : L.length ? 'Há mudanças desde a Revisão ' + L[L.length - 1].id + ' que ainda não viraram revisão.' : 'Nenhuma revisão salva ainda. Salve a primeira antes de mostrar ao cliente.'));
      if (ap) b.appendChild(el('p', 'rm-note' + (ap.sig === projSig() ? '' : ' bad'), 'Aprovada pelo cliente: Revisão ' + ap.id + (ap.sig === projSig() ? '. O projeto atual é essa revisão.' : '. Atenção: o projeto atual está diferente dela.')));
      if (!at) {
        var nota = '', f = field('O que mudou nesta revisão? (opcional)', '', function (v) { nota = v; }, L.length ? 'Ex.: cliente tirou o aéreo da parede B' : 'Ex.: primeira proposta');
        f.querySelector('input').inputMode = 'text'; b.appendChild(f);
        var r1 = el('div', 'rm-add'); r1.appendChild(btn('Salvar como Revisão ' + revLetra(L.length), 'primary', function () { var r = revSalvar(nota); toast('Revisão ' + r.id + ' salva.'); openRevs(); })); b.appendChild(r1);
      }
      L.slice().reverse().forEach(function (r, k) {
        var i = L.indexOf(r), c = el('div', 'wz-sec'), prev = L[i - 1];
        c.appendChild(el('span', 'rm-ang-t', 'Revisão ' + r.id + (r.aprovada ? ' · aprovada' : '') + (at === r ? ' · atual' : '')));
        c.appendChild(el('p', 'rm-note', dataBR(r.em) + (r.total ? ' · ' + brl(r.total) : '') + (r.nota ? ' · ' + r.nota : '')));
        var d = prev ? revDiff(prev.snap, r.snap, prev.total, r.total) : null;
        if (d) c.appendChild(el('p', 'rm-note pre', d.length ? 'Mudou em relação à ' + prev.id + ':\n• ' + d.slice(0, 8).join('\n• ') + (d.length > 8 ? '\n• e mais ' + (d.length - 8) + '.' : '') : 'Igual à ' + prev.id + '.'));
        var a = el('div', 'rm-add');
        if (at !== r) a.appendChild(btn('Comparar com o atual', '', function () {
          var dd = revDiff(r.snap, revAtualSnap(), r.total, revTotal());
          ask('Revisão ' + r.id + ' → projeto atual', dd.length ? '• ' + dd.join('\n• ') : 'Sem diferenças.', null, [['Fechar', 'primary', function () {}]]);
        }));
        a.appendChild(btn(r.aprovada ? 'Tirar aprovação' : 'Cliente aprovou', r.aprovada ? '' : 'primary', function () { L.forEach(function (x) { if (x !== r) delete x.aprovada; }); if (r.aprovada) delete r.aprovada; else { r.aprovada = true; r.aprovEm = new Date().toISOString(); } save(); openRevs(); }));
        if (at !== r) a.appendChild(btn('Voltar para esta', '', function () {
          ask('Voltar para a Revisão ' + r.id + '?', (at || !L.length ? '' : 'As mudanças de agora viram uma revisão nova antes, para não perder nada. ') + 'O projeto volta a ficar como na Revisão ' + r.id + '.', null, [
            ['Sim, voltar', 'primary', function () {
              if (!revAtual()) revSalvar('Antes de voltar para a ' + r.id);
              var cur = RM(), nw = revFill(JSON.parse(JSON.stringify(r.snap)), cur);
              nw.revs = cur.revs; nw.cur = cur.cur; if (cur.wz) nw.wz = cur.wz; nw.frames = cur.frames || {}; if (cur.pid) nw.pid = cur.pid;
              if (cur.proj) { nw.proj = nw.proj || {}; ['venda', 'orcImg', 'orcImgAsked'].forEach(function (k) { if (cur.proj[k] != null) nw.proj[k] = cur.proj[k]; }); }
              window.__masSetRoom(nw); closePjSheet(); render(); toast('Projeto voltou para a Revisão ' + r.id + '.');
            }], ['Cancelar', '', function () {}]]);
        }));
        c.appendChild(a); b.appendChild(c);
      });
    });
  }
  window.__masRevs = openRevs;
  /* ---------- conferência final: obrigatória antes de baixar a pasta Produzir ---------- */
  var CONF_ITENS = [
    ['medidas', 'Medidas do local conferidas na obra (paredes, pé-direito, prumo e esquadro).'],
    ['pontos', 'Pontos de água, esgoto, gás e elétrica conferidos com o desenho.'],
    ['cores', 'Cores, padrões e espessuras das chapas conferidos com o fornecedor.'],
    ['pecas', 'Lista de peças e plano de corte conferidos (quantidades e medidas).'],
    ['ferragens', 'Ferragens conferidas (dobradiças, corrediças, puxadores).'],
    ['cliente', 'Cliente aprovou o projeto, as cores e o 3D.'],
    ['maquina', 'Arquivos conferidos com a configuração da máquina da fábrica.']
  ];
  function confOk() { var c = P().conf; return !!(c && c.sig === projSig()); }
  function confTexto() {
    var c = P().conf, R = RM(); if (!c) return '';
    return ['CONFERÊNCIA FINAL ANTES DE PRODUZIR', 'Cliente: ' + (String(R.obra || P().cliente || '').trim() || '—'), 'Ambiente: ' + (String(R.ambiente || '').trim() || '—'), 'Conferido por: ' + c.por, 'Data e hora: ' + dataBR(c.em), c.rev ? 'Revisão do projeto: ' + c.rev + (c.aprov ? ' (aprovada pelo cliente)' : '') : 'Revisão do projeto: nenhuma salva', '']
      .concat(CONF_ITENS.map(function (it) { return '[x] ' + it[1]; })).concat(['', 'O responsável acima declara ter conferido os itens antes de mandar produzir.']).join('\r\n');
  }
  function confAbrir(depois) {
    var p = P(), ck = {}, por = (p.conf && p.conf.por) || window.__masLast.get('confPor') || ((USER.empresa || {}).resp || '');
    var at = revAtual(), ap = revAprov(), sig = projSig();
    pjSheet('Conferência final', function (b) {
      b.appendChild(el('p', 'rm-note', 'Antes de mandar produzir, confira e marque cada item. O app registra quem conferiu e quando, e põe uma cópia na pasta Produzir.'));
      if (p.conf && p.conf.sig !== sig) b.appendChild(el('p', 'rm-note bad', 'O projeto mudou depois da última conferência (' + dataBR(p.conf.em) + '). Confira de novo.'));
      if (ap && ap.sig !== sig) b.appendChild(el('p', 'rm-note bad', 'O projeto está diferente da Revisão ' + ap.id + ', que o cliente aprovou. Confira as mudanças em Revisões antes de produzir.'));
      else if (!ap) b.appendChild(el('p', 'rm-note', 'Dica: salve uma revisão e marque "Cliente aprovou" em Finalizar → Revisões do projeto.'));
      var ok = btn('Confirmar e baixar', 'primary', function () {
        if (CONF_ITENS.some(function (it) { return !ck[it[0]]; })) { toast('Marque todos os itens.'); return; }
        if (!String(por).trim()) { toast('Escreva quem conferiu.'); return; }
        window.__masLast.set('confPor', String(por).trim());
        p.conf = { em: new Date().toISOString(), por: String(por).trim(), sig: sig, rev: at ? at.id : '', aprov: !!(at && at.aprovada) }; save();
        closePjSheet(); if (depois) depois();
      });
      var upd = function () { ok.disabled = CONF_ITENS.some(function (it) { return !ck[it[0]]; }); };
      CONF_ITENS.forEach(function (it) {
        var lb = el('label', 'tm-ck conf-ck'), c = document.createElement('input'); c.type = 'checkbox';
        c.addEventListener('change', function () { ck[it[0]] = c.checked; upd(); });
        lb.appendChild(c); lb.appendChild(document.createTextNode(' ' + it[1])); b.appendChild(lb);
      });
      var f = field('Conferido por', por, function (v) { por = v; }, 'Seu nome'); f.querySelector('input').inputMode = 'text'; b.appendChild(f);
      var r = el('div', 'rm-add'); r.appendChild(ok); r.appendChild(btn('Cancelar', '', closePjSheet)); b.appendChild(r);
      upd();
    });
  }
  function pcBaixarProduzir(skip) {
    if (!skip && !confOk()) { if (!pcAll().mods.length && !pcAll().extras) { toast('Nada para produzir ainda.'); return; } confAbrir(function () { pcBaixarProduzir(true); }); return; }
    var fs = pcProdFiles(); if (!fs.length) { toast('Nada para produzir ainda.'); return; }
    (function (files) {
      var blob = window.__mas3d.makeZip(files), name = prodBase() + '-produzir.zip';
      if (window.__masNative(name, blob, 'Pasta produzir salva')) return;
      if (dl) { dl.save({ filename: name, data: blob }).then(function () { toast('Pasta produzir salva: lista de peças para a revenda e PDF do plano.'); }).catch(function () {}); return; }
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); toast('Pasta produzir salva.');
    })(fs);
  }
  function chapaSvg(ch, cfg) {
    var o = '<svg viewBox="-20 -20 ' + (cfg.C + 40) + ' ' + (cfg.L + 40) + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Chapa ' + ch.n + '"><rect x="0" y="0" width="' + cfg.C + '" height="' + cfg.L + '" fill="#efece3" stroke="#6b6b6b" stroke-width="2" vector-effect="non-scaling-stroke"/>';
    ch.pecas.forEach(function (p) {
      o += '<rect x="' + p.x.toFixed(1) + '" y="' + p.y.toFixed(1) + '" width="' + p.w.toFixed(1) + '" height="' + p.h.toFixed(1) + '" fill="#cfe9cf" stroke="#4d4d4d" stroke-width="1" vector-effect="non-scaling-stroke"/>';
      var fs2 = Math.max(26, Math.min(70, p.h * .4, p.w * .25));
      o += '<text x="' + (p.x + p.w / 2).toFixed(1) + '" y="' + (p.y + p.h / 2 + fs2 * .35).toFixed(1) + '" font-size="' + fs2.toFixed(0) + '" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="700" fill="#1d2733">' + p.num + '</text>';
    });
    ch.cortes.forEach(function (c) {
      if (c.t === 'h') o += '<line x1="' + c.x0 + '" x2="' + c.x1 + '" y1="' + c.y + '" y2="' + c.y + '" stroke="#d62828" stroke-width="1.6" vector-effect="non-scaling-stroke"/>';
      else o += '<line x1="' + c.x + '" x2="' + c.x + '" y1="' + c.y0 + '" y2="' + c.y1 + '" stroke="#1f5bd6" stroke-width="1.6" vector-effect="non-scaling-stroke"/>';
    });
    return o + '</svg>';
  }

  /* ---------- tela: lista de corte, material e preços, construção ---------- */
  var pcTab = 'pecas';
  function openPc(tab) { if (tab) pcTab = tab; $('pjPc').hidden = false; pcRender(); }
  function pcRender() {
    var b = $('pjPcBody'), keep = b.scrollTop; b.textContent = '';
    var A = pcAll(), p = P(), R = RM();
    var tabs = chips([{ k: 'pecas', n: 'Peças' }, { k: 'prod', n: 'Produzir' }, { k: 'mat', n: 'Material e preços' }, { k: 'cons', n: 'Construção' }], pcTab, function (k) { pcTab = k; pcRender(); $('pjPcBody').scrollTop = 0; });
    tabs.classList.add('pc-tabs'); b.appendChild(tabs);
    var resumo = el('p', 'rm-note pc-sum', A.mods.length + ' módulos · ' + nf(A.pecas, 0) + ' peças · ' + nf(A.m2, 2) + ' m² de chapa' + (p.precos && p.precos.on ? ' · custo ' + brl(A.tot) + ' · venda ' + brl(A.tot * mg()) : ''));
    b.appendChild(resumo);
    if (pcTab === 'pecas') {
      b.appendChild(el('p', 'rm-note', 'Toque numa peça para mudar quantidade ou medida. A peça editada fica marcada e o material é refeito.'));
      var lastW = null;
      A.mods.forEach(function (md) {
        if (md.wall !== lastW) { b.appendChild(el('div', 'orc-w', 'Parede ' + md.wall)); lastW = md.wall; }
        var hd = el('div', 'pc-mod'); hd.appendChild(el('b', '', md.letra + ' · ' + md.titulo));
        hd.appendChild(el('small', '', (md.layer === 'balcao' ? ambOf().L.balcao : 'Aéreo') + (md.sheet ? ' · ' + Math.round(md.ent.B5) + ' × ' + Math.round(md.ent.C5) + ' × ' + Math.round(md.ent.D5) + ' mm' : '') + (md.aprox ? ' · aproximado' : '') + (p.precos && p.precos.on ? ' · ' + brl(md.custo) : '')));
        b.appendChild(hd);
        md.pecas.forEach(function (pc) { b.appendChild(pcRow(pc, function () { pcEdit(md, pc); }, md.letra)); });
      });
      b.appendChild(el('div', 'orc-w', 'Peças manuais'));
      if (A.extras) A.extras.pecas.forEach(function (pc, i) { b.appendChild(pcRow(pc, function () { pcEditExtra(i); })); });
      else b.appendChild(el('p', 'rm-note', 'Nenhuma ainda.'));
      var ad = el('div', 'rm-add'); ad.appendChild(btn('+ Adicionar peça', '', function () { pcEditExtra(-1); })); b.appendChild(ad);
      if (A.fora.length) { b.appendChild(el('div', 'orc-w', 'Fora do cálculo por peças')); b.appendChild(el('p', 'rm-note', 'Entram no orçamento pelo m³ ou m² (não têm aba na planilha): ' + A.fora.join(' · ') + '.')); }
    } else if (pcTab === 'prod') {
      var sc = USER.secCfg = USER.secCfg || {}, PL = A.plano, cfgS = PL.cfg, upS = function () { pcSaveUser(); pcLater(); };
      b.appendChild(el('span', 'rm-ang-t', 'Processo de corte'));
      b.appendChild(chips([{ k: 'sec', n: 'Seccionadora' }, { k: 'nest', n: 'Nesting (DXF)' }], cfgS.proc, function (k) { sc.proc = k; pcSaveUser(); pcRender(); curRefresh && curRefresh(); }));
      b.appendChild(el('p', 'rm-note', cfgS.proc === 'nest' ? 'Nesting: encaixe livre para a fresa, com o afastamento entre as peças. Peças de madeirado não giram.' : 'Plano otimizado para a seccionadora: cortes retos de ponta a ponta. Peças de madeirado não giram (veio no comprimento da chapa).'));
      if (cfgS.proc === 'nest') {
        b.appendChild(el('span', 'rm-ang-t', 'A fresa corre'));
        b.appendChild(chips([{ k: 'fora', n: 'Por fora da linha' }, { k: 'cima', n: 'Por cima da linha' }], cfgS.cima ? 'cima' : 'fora', function (k) { sc.fresa = k; pcSaveUser(); pcRender(); }));
        b.appendChild(el('p', 'rm-note', cfgS.cima ? 'O DXF já sai com meia fresa a mais para cada lado (Ø' + nf(cfgS.D, 1) + ' → +' + nf(cfgS.D / 2, 1) + ' mm): depois de cortada, a peça fica no tamanho exato.' : 'O DXF sai com o contorno exato da peça; a máquina compensa a fresa por fora. O afastamento entre peças é no mínimo o diâmetro da fresa.'));
      }
      var gs = el('div', 'rm-grid2 pj-prices');
      (cfgS.proc === 'nest' ? [['C', 'Chapa padrão: comprimento (mm)', 2750], ['L', 'Chapa padrão: largura (mm)', 1830], ['D', 'Diâmetro da fresa (mm)', 6], ['gap', 'Afastamento entre as linhas de corte (mín. = fresa)', 6], ['borda', 'Da borda da chapa até a linha de corte (mm)', 10]] : [['C', 'Chapa padrão: comprimento (mm)', 2750], ['L', 'Chapa padrão: largura (mm)', 1830], ['serra', 'Espessura da serra (mm)', 4.4], ['refilo', 'Refilo em cada borda (mm)', 10]]).forEach(function (f) { var fl = field(f[1], sc[f[0]], function (v) { sc[f[0]] = v; upS(); }, String(f[2])); fl.querySelector('input').inputMode = 'decimal'; gs.appendChild(fl); });
      b.appendChild(gs);
      var cfg0 = pcCfg();
      b.appendChild(el('span', 'rm-ang-t', 'Orçar as chapas por'));
      b.appendChild(chips([{ k: 'plano', n: 'Chapas do plano (reais)' }, { k: 'm2', n: 'm² + quebra' }], cfg0.orcChapa === 'm2' ? 'm2' : 'plano', function (k) { cfg0.orcChapa = k; USER.pcCfg = cfg0; pcSaveUser(); save(); pcRender(); curRefresh && curRefresh(); }));
      var tc = 0; PL.mats.forEach(function (m) { tc += m.n || 0; });
      b.appendChild(el('div', 'orc-w', 'Chapas reais: ' + tc));
      PL.mats.forEach(function (m) {
        var r0 = el('div', 'pc-mat'), n0 = el('span', 'pc-mn');
        n0.appendChild(document.createTextNode(m.mat));
        n0.appendChild(el('small', '', m.erro ? 'peça maior que a chapa: confira as medidas' : m.pecas + ' peças · ' + nf(m.m2pecas, 2) + ' m² de peças · aproveitamento ' + Math.round(m.aprov * 100) + '%'));
        r0.appendChild(n0); r0.appendChild(el('span', 'pc-q', m.erro ? '—' : m.n + (m.n > 1 ? ' chapas' : ' chapa'))); b.appendChild(r0);
      });
      if (cfgS.proc === 'nest' && num(sc.gap) && num(sc.gap) < cfgS.D) b.appendChild(el('p', 'rm-note bad', 'O afastamento entre peças não pode ser menor que a fresa: usando ' + nf(cfgS.gap, 1) + ' mm.'));
      var dp = el('div', 'rm-add'); dp.appendChild(btn(cfgS.proc === 'nest' ? 'Baixar pasta Produzir (.xlsx + DXF + PDF + etiquetas)' : 'Baixar pasta Produzir (.xlsx + PDF + etiquetas)', 'primary', function () { pcBaixarProduzir(); })); b.appendChild(dp);
      b.appendChild(el('p', 'rm-note', cfgS.proc === 'nest' ? 'A pasta "produzir" leva a lista de peças para a revenda (.xlsx), um DXF por chapa (pasta nesting: camadas CHAPA, CORTE e TEXTO) e um PDF com as chapas e as peças.' : 'A pasta "produzir" leva a lista de peças para a revenda (.xlsx) e o PDF do plano de corte: cada chapa desenhada, cortes numerados e as peças listadas abaixo.'));
      b.appendChild(el('div', 'orc-w', 'Etiquetas'));
      b.appendChild(el('p', 'rm-note', 'Uma etiqueta por peça, em BMP, na pasta produzir/etiquetas, com o nome do arquivo = ID + nome da peça. ID: letra da chapa + nº de lados com fita + nº da peça na chapa. Ex.: B101 = chapa B, 1 lado com fita, peça 01. Vale para a seccionadora e para o nesting.'));
      var ec = USER.etq = USER.etq || {}, ge = el('div', 'rm-grid2 pj-prices');
      [['w', 'Etiqueta: largura (mm)', 100], ['h', 'Etiqueta: altura (mm)', 50], ['dpi', 'Resolução da impressora (dpi)', 203]].forEach(function (f) { var fl = field(f[1], ec[f[0]], function (v) { ec[f[0]] = v; pcSaveUser(); pcLater(); }, String(f[2])); fl.querySelector('input').inputMode = 'decimal'; ge.appendChild(fl); });
      b.appendChild(ge);
      var el0 = etqLista(PL)[0];
      if (el0) { var im = document.createElement('img'); im.className = 'etq-prev'; im.alt = 'Exemplo de etiqueta ' + el0.p.id; var cv0 = etqCanvas(el0.p, el0.info); im.src = cv0.toDataURL(); b.appendChild(im); }
      PL.mats.forEach(function (m) {
        (m.chapas || []).forEach(function (ch, ci) {
          b.appendChild(el('div', 'pc-mod')).appendChild(el('b', '', 'Chapa ' + ch.letra + ' · ' + m.mat + ' · ' + (ci + 1) + ' de ' + m.chapas.length + ' · ' + Math.round(ch.aprov * 100) + '%'));
          var bx = el('div', 'sec-box'); bx.innerHTML = chapaSvg(ch, m.cfg || cfgS); b.appendChild(bx);
        });
      });
    } else if (pcTab === 'mat') {
      var cfg = pcCfg();
      b.appendChild(el('p', 'rm-note', cfg.orcChapa === 'm2' ? 'As chapas entram pelo m² das peças + quebra. Para usar as chapas reais do plano, mude na aba Produzir.' : 'As chapas entram pelas chapas reais do plano (aba Produzir), sem quebra.'));
      b.appendChild(el('p', 'rm-note', 'Preço de cada material, em reais: chapa por m², fita por metro, ferragem por unidade. Em cada chapa, cadastre também o tamanho e se ela tem veio (peça com veio não gira no plano e a etiqueta mostra a textura no sentido do comprimento). Fica salvo para os próximos projetos.'));
      var gq = el('div', 'rm-grid2 pj-prices');
      gq.appendChild(field('Quebra da chapa (%)', cfg.qChapa, function (v) { cfg.qChapa = v; USER.pcCfg = cfg; pcSaveUser(); save(); pcLater(); }, '0'));
      gq.appendChild(field('Quebra da fita (%)', cfg.qFita, function (v) { cfg.qFita = v; USER.pcCfg = cfg; pcSaveUser(); save(); pcLater(); }, '0'));
      gq.appendChild(field('Fita: preço único (R$/m) para todas', (USER.pp || {})['*fita'], function (v) { USER.pp = USER.pp || {}; USER.pp['*fita'] = v; pcSaveUser(); pcLater(); }, 'R$'));
      b.appendChild(gq);
      var grp = ['Chapas (R$/m²)', 'Fitas de borda (R$/m)', 'Ferragens e acessórios', 'Mão de obra por módulo (opcional)'], gi = -1;
      A.material.forEach(function (m) {
        var g = /^Chapa/.test(m.nome) ? 0 : /^M\. fita/.test(m.nome) ? 1 : /^Módulo: /.test(m.nome) ? 3 : 2;
        if (g !== gi) { gi = g; b.appendChild(el('div', 'orc-w', grp[g])); }
        var row = el('div', 'pc-mat' + (m.preco == null && g !== 3 ? ' bad' : '')), nm = el('span', 'pc-mn');
        nm.appendChild(document.createTextNode(m.nome.replace(/^Chapa /, '').replace(/^M\. fita /, '').replace(/^Módulo: /, '')));
        nm.appendChild(el('small', '', nf(m.q, m.un === 'un' ? 0 : 2) + ' ' + m.un + (m.quebra ? ' + ' + nf(m.quebra, 0) + '% quebra' : '') + ' · ' + (m.preco == null ? 'sem preço' : brl(m.total))));
        row.appendChild(nm);
        var inp = document.createElement('input'); inp.className = 'rm-in'; inp.inputMode = 'decimal'; inp.placeholder = g === 1 && (USER.pp || {})['*fita'] ? String(USER.pp['*fita']) : 'R$'; inp.value = (USER.pp || {})[m.nome] == null ? '' : USER.pp[m.nome]; inp.setAttribute('aria-label', 'Preço de ' + m.nome);
        inp.addEventListener('input', function () { USER.pp = USER.pp || {}; USER.pp[m.nome] = inp.value; pcSaveUser(); pcLater(); });
        row.appendChild(inp); b.appendChild(row);
        if (g === 0) chapaCad(b, m.nome.replace(/^Chapa /, ''), A.plano && A.plano.cfg);
      });
      if (A.sem.length) b.appendChild(el('p', 'rm-note bad', 'Sem preço: ' + A.sem.length + ' ' + (A.sem.length > 1 ? 'itens' : 'item') + ' (em vermelho). Eles ficam fora da soma.'));
    } else {
      var c = pcCfg(), up = function () { USER.pcCfg = c; pcSaveUser(); save(); pcLater(); };
      b.appendChild(el('p', 'rm-note', 'Regras da planilha Cozinhas 2.7 usadas no cálculo. Ficam salvas como o seu padrão. A profundidade (P) dos padrões do Configurar é sem as portas, como na planilha.'));
      b.appendChild(el('span', 'rm-ang-t', 'Fundos (costas)'));
      b.appendChild(chips([{ k: 'Sobreposto', n: 'Sobreposto' }, { k: 'Rebaixado', n: 'Rebaixado' }], c.fundo || 'Sobreposto', function (k) { c.fundo = k; up(); }));
      b.appendChild(el('span', 'rm-ang-t', 'Fita na caixa'));
      b.appendChild(chips([{ k: 'f', n: 'Só na frente' }, { k: '4', n: '4 lados' }], c.fita4 ? '4' : 'f', function (k) { c.fita4 = k === '4'; up(); }));
      var g2 = el('div', 'rm-grid2 pj-prices');
      [['sobra', 'Sobra de recobrimento das frentes (mm)', 4], ['avanco', 'Avanço do tamponamento (mm)', 25], ['folga', 'Folga entre frentes (mm)', 4], ['hpux', 'Altura do puxador perfil (mm)', 35], ['fitaC', 'Espessura da fita da caixa (mm)', 1], ['fitaF', 'Espessura da fita das frentes (mm)', 1]].forEach(function (f) {
        g2.appendChild(field(f[1], c[f[0]], function (v) { c[f[0]] = v; up(); }, String(f[2])));
      });
      b.appendChild(g2);
      b.appendChild(el('span', 'rm-ang-t', 'Fita de borda por tipo de peça'));
      b.appendChild(el('p', 'rm-note', 'C = lados do comprimento, L = lados da largura. "Como a planilha" usa a regra da Cozinhas 2.7 (ex.: caixaria com fita só na frente; portas nos 4 lados com puxador convencional ou cava, e em 3 lados com perfil). Escolha outra para trocar em todas as peças daquele tipo. Uma peça sozinha se troca tocando nela, na aba Peças.'));
      var tipos = {}, ordT = [];
      A.mods.forEach(function (md) { md.pecas.forEach(function (pc) { var nmT = MASCalc.nomePeca(pc.nome, md.letra); if (!(nmT in tipos)) { tipos[nmT] = pc.lamPadrao || pc.lamOrig || pc.lam; ordT.push(nmT); } }); });
      c.lamRules = c.lamRules || {};
      ordT.sort().forEach(function (nmT) {
        var row = el('div', 'pc-mat'), nm2 = el('span', 'pc-mn'); nm2.appendChild(document.createTextNode(nmT)); nm2.appendChild(el('small', '', 'Planilha: ' + (PC_LAMN[tipos[nmT]] || tipos[nmT])));
        var sel = document.createElement('select'); sel.className = 'rm-sel pc-lsel'; sel.setAttribute('aria-label', 'Fita de ' + nmT);
        [['', 'Como a planilha']].concat(PC_LAMS.map(function (k) { return [k, PC_LAMN[k]]; })).forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; if ((c.lamRules[nmT] || '') === o[0]) op.selected = true; sel.appendChild(op); });
        sel.addEventListener('change', function () { if (sel.value) c.lamRules[nmT] = sel.value; else delete c.lamRules[nmT]; up(); });
        row.appendChild(nm2); row.appendChild(sel); b.appendChild(row);
      });
      b.appendChild(el('span', 'rm-ang-t', 'Modelo de cálculo'));
      var own = false; try { own = !!localStorage.getItem('mas.modelo'); } catch (e) {}
      b.appendChild(el('p', 'rm-note', own ? 'Usando um modelo importado.' : 'Usando o modelo padrão: Cozinhas 2.7 (16 tipos de módulo).'));
      var mr = el('div', 'rm-add'), lb = el('label', 'btn'), fi = document.createElement('input'); fi.type = 'file'; fi.accept = '.json,application/json';
      lb.appendChild(document.createTextNode('Importar modelo (.json)')); lb.appendChild(fi);
      fi.addEventListener('change', function () { var f = fi.files[0]; if (!f) return; f.text().then(function (t) { try { var j = JSON.parse(t); if (!j.cells || !j.modulos) throw 0; localStorage.setItem('mas.modelo', t); PCALC = null; toast('Modelo importado.'); pcRender(); } catch (e) { toast('Arquivo não é um modelo de cálculo do MAS.'); } }); });
      mr.appendChild(lb);
      if (own) mr.appendChild(btn('Voltar ao padrão', '', function () { try { localStorage.removeItem('mas.modelo'); } catch (e) {} PCALC = null; pcRender(); }));
      mr.appendChild(btn('Exportar modelo atual', '', function () { var t = JSON.stringify(pcModelo()), blob = new Blob([t], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'modelo-calculo-MAS.json'; document.body.appendChild(a); a.click(); a.remove(); }));
      b.appendChild(mr);
      b.appendChild(el('p', 'rm-note', 'O modelo é o mesmo arquivo do MAS Orçamentos (modelo_cozinhas.json). Quem quiser outras regras pode ajustar a planilha, gerar o modelo e importar aqui.'));
    }
    b.scrollTop = keep;
  }
  var pcT = null; function pcLater() { clearTimeout(pcT); pcT = setTimeout(function () { var a = document.activeElement, lab = a && a.getAttribute && a.getAttribute('aria-label'); var b = $('pjPcBody'), ph = a && a.closest && a.closest('label') && a.closest('label').querySelector('span') && a.closest('label').querySelector('span').textContent; pcRender(); var n = lab ? b.querySelector('input[aria-label="' + lab.replace(/"/g, '\\"') + '"]') : null; if (!n && ph) [].some.call(b.querySelectorAll('label.rm-f'), function (l) { var s = l.querySelector('span'); if (s && s.textContent === ph) { n = l.querySelector('input'); return true; } }); if (n) { n.focus(); var v = n.value; n.value = ''; n.value = v; } curRefresh && curRefresh(); }, 700); }
  function pcRow(pc, onTap, lt) {
    var r = el('button', 'pc-row' + (pc.ajustado ? ' aj' : '')); r.type = 'button';
    var a = el('span', 'pc-n'); a.appendChild(document.createTextNode(MASCalc.nomePeca(pc.nome, lt || '') || pc.nome));
    a.appendChild(el('small', '', String(pc.mat) + ' · ' + (PC_LAMN[pc.lam] || pc.lam) + (pc.ajustado && pc.orig ? ' · editada (era ' + pc.orig.qtd + '× ' + pc.orig.comp + ' × ' + pc.orig.larg + (pc.lamOrig ? ', ' + (PC_LAMN[pc.lamOrig] || pc.lamOrig).toLowerCase() : '') + ')' : '') + (pc.regra ? ' · regra de fita' : '')));
    r.appendChild(a); r.appendChild(el('span', 'pc-q', pc.qtd + '×  ' + MASCalc.fmt(pc.comp, 1) + ' × ' + MASCalc.fmt(pc.larg, 1)));
    r.addEventListener('click', onTap); return r;
  }
  function pcForm(vals, fields) {
    var g = el('div', 'rm-grid2 pj-prices');
    fields.forEach(function (f) {
      if (f.opts) { var l = el('label', 'rm-f'), s = document.createElement('select'); s.className = 'rm-sel'; l.appendChild(el('span', '', f.l)); f.opts.forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; if (String(vals[f.k]) === String(o[0])) op.selected = true; s.appendChild(op); }); s.addEventListener('change', function () { vals[f.k] = s.value; }); l.appendChild(s); g.appendChild(l); }
      else { var fl = field(f.l, vals[f.k], function (v) { vals[f.k] = v; }, f.ph || ''); fl.querySelector('input').inputMode = f.num ? 'decimal' : 'text'; g.appendChild(fl); }
    });
    return g;
  }
  function pcEdit(md, pc) {
    var aj = pcAj(), cur = (aj[md.key] || {})[pc.id] || {}, base = pc.orig || pc, lam0 = pc.lamOrig || pc.lam, vals = { qtd: pc.qtd, comp: pc.comp, larg: pc.larg, lam: pc.lam };
    var f = pcForm(vals, [{ k: 'qtd', l: 'Quantidade', num: 1 }, { k: 'comp', l: 'Comprimento (mm)', num: 1 }, { k: 'larg', l: 'Largura (mm)', num: 1 }, { k: 'lam', l: 'Fita de borda', opts: PC_LAMS.map(function (k) { return [k, PC_LAMN[k]]; }) }]);
    var bts = [['Salvar', 'primary', function () { var o = {}; ['qtd', 'comp', 'larg'].forEach(function (k) { var v = num(vals[k]); if (!isNaN(v) && v !== base[k]) o[k] = v; }); if (vals.lam && vals.lam !== lam0) o.lam = vals.lam; aj[md.key] = aj[md.key] || {}; if (Object.keys(o).length) aj[md.key][pc.id] = o; else delete aj[md.key][pc.id]; save(); pcRender(); curRefresh && curRefresh(); }]];
    if (pc.ajustado) bts.push(['Voltar à medida da planilha', '', function () { if (aj[md.key]) delete aj[md.key][pc.id]; save(); pcRender(); curRefresh && curRefresh(); }]);
    bts.push(['Tirar esta peça', '', function () { aj[md.key] = aj[md.key] || {}; aj[md.key][pc.id] = Object.assign({}, cur, { qtd: 0 }); save(); pcRender(); curRefresh && curRefresh(); }]);
    bts.push(['Cancelar', '', function () {}]);
    ask(md.letra + ' · ' + (MASCalc.nomePeca(pc.nome, md.letra) || pc.nome), 'Medida da planilha: ' + base.qtd + '× ' + MASCalc.fmt(base.comp, 1) + ' × ' + MASCalc.fmt(base.larg, 1) + ' mm · ' + pc.mat, f, bts);
  }
  function pcMatOpts() {
    var pd = pcPad(), F = MASCalc.fmt, set = [];
    [pd.C7 + F(pd.C3), pd.C9 + F(pd.C5), pd.C8 + F(pd.C4)].concat(CORES.map(function (c) { return c.n + F(pd.C3); })).forEach(function (m) { m += 'mm'; if (set.indexOf(m) < 0) set.push(m); });
    return set.map(function (m) { return [m, m]; });
  }
  function pcEditExtra(i) {
    var L = pcExtras(), x = i >= 0 ? L[i] : { nome: '', qtd: 1, comp: '', larg: '', mat: pcMatCaixa(), lam: 'LAM 1C', papel: 'caixa' }, vals = Object.assign({}, x);
    var f = pcForm(vals, [{ k: 'nome', l: 'Nome da peça', ph: 'Ex.: Prateleira extra' }, { k: 'qtd', l: 'Quantidade', num: 1 }, { k: 'comp', l: 'Comprimento (mm)', num: 1 }, { k: 'larg', l: 'Largura (mm)', num: 1 }, { k: 'mat', l: 'Material', opts: pcMatOpts() }, { k: 'lam', l: 'Fita de borda', opts: PC_LAMS.map(function (k) { return [k, PC_LAMN[k]]; }) }]);
    var bts = [['Salvar', 'primary', function () { if (!(num(vals.qtd) > 0 && num(vals.comp) > 0 && num(vals.larg) > 0)) { toast('Preencha quantidade, comprimento e largura.'); return; } vals.nome = String(vals.nome || 'Peca').trim().replace(/\s+/g, '_'); if (i >= 0) L[i] = vals; else L.push(vals); save(); pcRender(); curRefresh && curRefresh(); }]];
    if (i >= 0) bts.push(['Apagar peça', '', function () { L.splice(i, 1); save(); pcRender(); curRefresh && curRefresh(); }]);
    bts.push(['Cancelar', '', function () {}]);
    ask(i >= 0 ? 'Peça manual' : 'Nova peça manual', 'Entra na lista de corte, no material e no CSV.', f, bts);
  }

  /* ---------- orçamento ---------- */
  var PRECOS = [['m3Branco', 'Móvel todo branco (m³)'], ['m3Misto', 'Caixa branca + frente cor (m³)'], ['m3Cor', 'Móvel todo cor ou madeirado (m³)'], ['tampoML', 'Tampo / granito (metro linear)'], ['cuba', 'Cuba (unidade)'], ['ripBranco', 'Ripado branco (m²)'], ['ripCor', 'Ripado cor ou madeirado (m²)'], ['painelM2', 'Painel liso (m²)'], ['cavaPct', 'Puxador cava: acréscimo nos módulos (%)'], ['corrTele', 'Corrediça telescópica (par)'], ['corrInvis', 'Corrediça invisível (par)']];
  function pr(k) { var p = P(); return p.precos ? num(p.precos[k]) : 0; }
  function nf(v, d) { return Number(v).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function brl(v) { return 'R$ ' + (Math.round(v * 100) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function orcamento() {
    var p = P(), S = solve(), cx = p.caixa, cp = p.portas, cat = cx === 'branco' && cp === 'branco' ? 'm3Branco' : cx === 'branco' ? 'm3Misto' : 'm3Cor';
    var catN = { m3Branco: 'todo branco', m3Misto: 'caixa branca + frente ' + corOf(cp).n, m3Cor: corOf(cx).n + (cx === cp ? '' : ' + ' + corOf(cp).n) }[cat];
    var m3p = pr(cat), walls = [], tot = 0, sum = { movel: 0, m3: 0, tampo: 0, ml: 0, cuba: 0, painel: 0, m2: 0, corrN: { tele: 0, invis: 0 }, corr: 0 }, isCava = p.puxador === 'cava', fc = isCava ? 1 + pr('cavaPct') / 100 : 1, FRK = { portas: 1, gavetas: 1, basc: 1, correr: 1, cantoA: 1, cantoB: 1 };
    var D = num(p.balcaoP), Da = num(p.aereoP), tp = tampoOf(p.tampoCor), PCR = pcOn() ? pcAll(S) : null, m3fb = 0, pcDet = function (pm) { var n0 = 0, a0 = 0; pm.pecas.forEach(function (x) { if (typeof x.qtd === 'number') { n0 += x.qtd; if (typeof x.comp === 'number') a0 += x.qtd * x.comp * x.larg / 1e6; } }); return 'Por peças: ' + nf(n0, 0) + ' peças · ' + nf(a0, 2) + ' m² de chapa'; };
    S.segs.forEach(function (sg) {
      var w = sg.w, rr = S.res[w.id], rows = [], add = function (nm, det, val, kind, qty) { rows.push({ nm: nm, det: det, v: val }); tot += val; sum[kind] += val; if (kind === 'movel') sum.m3 += qty; if (kind === 'tampo') sum.ml += qty; if (kind === 'painel') sum.m2 += qty; };
      var bl = rr.balcao, hs = bl.hs, runs = [], qw = pw(w);
      ['balcao', 'aereo', 'alto'].forEach(function (ly) { rr[ly].mods.forEach(function (m) { if (m.k === 'gavetas' && m.it) { if (PCR && PCR.byMod[w.id + '|' + ly + '|' + m.it.i]) return; var ct = corrOf(qw, ly, m.it.i, m.it), np = m.it.n || 0; sum.corrN[ct] += np; } }); });
      bl.mods.forEach(function (m) {
        if (m.k === 'vao') return;
        var L = m.b - m.a, A = m.k === 'mesa' ? 25 : hs.top - hs.elev, v = L * A * D / 1e9, nm = (m.k === 'cantoB' ? 'Canto L (continuação)' : m.it ? nameOf(m.it) : 'Módulo') + ' – ' + ambOf().L.balcao.toLowerCase();
        var pm = PCR && PCR.byMod[w.id + '|balcao|' + (m.it ? m.it.i : m.k + Math.round(m.a))];
        if (pm) add(nm, pcDet(pm), pm.custo, 'movel', v);
        else if (!(PCR && m.k === 'cantoB')) { add(nm, Math.round(L) + ' × ' + Math.round(A) + ' × ' + Math.round(D) + ' mm · ' + nf(v, 3) + ' m³', v * m3p * (FRK[m.k] ? fc : 1), 'movel', v); m3fb += v; }
        var r = runs[runs.length - 1]; if (r && Math.abs(r.b - m.a) < 2) r.b = m.b; else runs.push({ a: m.a, b: m.b });
      });
      var pgo = pedraW(w);
      if (tp.hex && tp.k !== 'mdf') runs.forEach(function (r) { semPedra(r.a, r.b, pgo).forEach(function (q) { var ml = (q[1] - q[0]) / 1000; if (ml > .01) add('Tampo ' + tp.n.toLowerCase(), nf(ml, 2) + ' m linear', ml * pr('tampoML'), 'tampo', ml); }); });
      if (p.cuba === w.id && tp.hex && !pgo) add('Cuba', '1 unidade', pr('cuba'), 'cuba', 1);
      var ae = rr.aereo, ha = ae.hs, aruns = [];
      ae.mods.forEach(function (m) {
        if (m.k === 'vao' || m.k === 'espelho' || (m.k === 'sobre' && m.opt === 'nada')) return;
        var z0 = m.zb != null ? m.zb : m.low ? Math.max(ha.base, m.low) : ha.base, A = m.k === 'sobre' && m.opt === 'prat' ? 25 : (m.zt || ha.aTop) - z0; if (A < 20) return;
        var L = m.b - m.a, v = L * A * Da / 1e9, nm = m.k === 'sobre' ? (m.opt === 'basc' ? 'Basculante sobre a janela' : 'Prateleira sobre a janela') : (m.k === 'cantoB' ? 'Canto L (continuação)' : m.it ? nameOf(m.it) : 'Módulo') + ' – aéreo';
        var pma = PCR && PCR.byMod[w.id + '|aereo|' + (m.it ? m.it.i : m.k + Math.round(m.a))];
        if (pma) add(nm, pcDet(pma), pma.custo, 'movel', v);
        else if (!(PCR && m.k === 'cantoB')) { add(nm, Math.round(L) + ' × ' + Math.round(A) + ' × ' + Math.round(Da) + ' mm · ' + nf(v, 3) + ' m³', v * m3p * ((FRK[m.k] || (m.k === 'sobre' && m.opt === 'basc')) ? fc : 1), 'movel', v); m3fb += v; }
        var r = aruns[aruns.length - 1]; if (r && Math.abs(r.b - m.a) < 2) r.b = m.b; else aruns.push({ a: m.a, b: m.b });
      });
      if (ha.fech > 0) aruns.forEach(function (r) { var L = r.b - r.a, v = L * ha.fech * Da / 1e9; add('Fechamento até o teto', Math.round(L) + ' × ' + Math.round(ha.fech) + ' × ' + Math.round(Da) + ' mm · ' + nf(v, 3) + ' m³', v * m3p, 'movel', v); });
      var at = rr.alto, ht = at.hs, Dt = num(p.altoP), truns = [];
      at.mods.forEach(function (m) {
        if (m.k === 'vao') return;
        var L = m.b - m.a, A = m.zt || ht.altoTop, v = L * A * Dt / 1e9, nm = (m.k === 'cantoB' ? 'Canto L (continuação)' : m.it ? nameOf(m.it) : 'Módulo') + ' – ' + ambOf().L.alto.toLowerCase();
        add(nm, Math.round(L) + ' × ' + Math.round(A) + ' × ' + Math.round(Dt) + ' mm · ' + nf(v, 3) + ' m³', v * m3p * (FRK[m.k] ? fc : 1), 'movel', v);
        var r = truns[truns.length - 1]; if (r && Math.abs(r.b - m.a) < 2) r.b = m.b; else truns.push({ a: m.a, b: m.b });
      });
      if (ht.fech > 0) truns.forEach(function (r) { var L = r.b - r.a, v = L * ht.fech * Dt / 1e9; add('Fechamento até o teto', Math.round(L) + ' × ' + Math.round(ht.fech) + ' × ' + Math.round(Dt) + ' mm · ' + nf(v, 3) + ' m³', v * m3p, 'movel', v); });
      var H = wallH(w);
      rr.painel.mods.forEach(function (m) {
        if (m.k === 'vao') return;
        var Hp = m.it.h ? Math.min(H, m.it.h) : H, m2 = (m.b - m.a) * Hp / 1e6, k = m.k === 'ripado' ? (cp === 'branco' ? 'ripBranco' : 'ripCor') : 'painelM2';
        add(nameOf(m.it), Math.round(m.b - m.a) + ' × ' + Math.round(Hp) + ' mm · ' + nf(m2, 2) + ' m²', m2 * pr(k), 'painel', m2);
      });
      if (rows.length) walls.push({ id: w.id, rows: rows });
    });
    if (PCR && PCR.extras && PCR.extras.custo) { walls.push({ id: 'avulsas', rows: [{ nm: 'Peças manuais', det: pcDet(PCR.extras), v: PCR.extras.custo }] }); tot += PCR.extras.custo; sum.movel += PCR.extras.custo; }
    sum.corr = sum.corrN.tele * pr('corrTele') + sum.corrN.invis * pr('corrInvis'); tot += sum.corr;
    if (!PCR) m3fb = sum.m3;
    var falta = []; if (m3fb > 0 && !m3p) falta.push('m³ do móvel (' + catN + ')');
    if (PCR && PCR.sem.length) falta.push('preço de ' + PCR.sem.length + (PCR.sem.length > 1 ? ' materiais' : ' material') + ' das peças');
    if (sum.ml > 0 && !pr('tampoML')) falta.push('metro linear do tampo'); if (p.cuba && tp.hex && !pr('cuba')) falta.push('cuba');
    return { walls: walls, tot: tot, sum: sum, cat: cat, catN: catN, falta: falta, m3fb: m3fb, pc: PCR ? { pecas: PCR.pecas, sem: PCR.sem.length } : null };
  }
  function mg() { return 1 + pr('margem') / 100; }
  function orcResumo(o) {
    var p = P(), tp = tampoOf(p.tampoCor), lines = [], fora = [];
    lines.push({ a: o.pc ? 'Móveis · ' + nf(o.pc.pecas, 0) + ' peças' : 'Móveis · ' + nf(o.sum.m3, 3) + ' m³', v: o.sum.movel });
    if (o.sum.corrN.tele && pr('corrTele')) lines.push({ a: 'Corrediças telescópicas · ' + o.sum.corrN.tele + (o.sum.corrN.tele > 1 ? ' pares' : ' par'), v: o.sum.corrN.tele * pr('corrTele') });
    if (o.sum.corrN.invis && pr('corrInvis')) lines.push({ a: 'Corrediças invisíveis · ' + o.sum.corrN.invis + (o.sum.corrN.invis > 1 ? ' pares' : ' par'), v: o.sum.corrN.invis * pr('corrInvis') });
    if (o.sum.ml > 0) { if (pr('tampoML')) lines.push({ a: 'Tampo ' + tp.n.toLowerCase() + ' · ' + nf(o.sum.ml, 2) + ' m linear', v: o.sum.tampo }); else fora.push('granito'); }
    if (p.cuba && tp.hex) { if (pr('cuba')) lines.push({ a: 'Cuba', v: o.sum.cuba }); else fora.push('cuba'); }
    if (o.sum.m2 > 0) { if (o.sum.painel > 0) lines.push({ a: 'Painéis · ' + nf(o.sum.m2, 2) + ' m²', v: o.sum.painel }); else fora.push('painéis'); }
    var nota = '';
    if (fora.length) { var nm = fora.join(' e ').replace(/^g/, 'G').replace(/^c/, 'C').replace(/^p/, 'P'); nota = nm + (fora.length > 1 ? ' não estão inclusos.' : fora[0] === 'cuba' ? ' não está inclusa.' : fora[0] === 'painéis' ? ' não estão inclusos.' : ' não está incluso.'); }
    lines.forEach(function (l) { l.vv = l.v * mg(); });
    var dsc = Math.max(0, Math.min(100, num(p.desconto))), bruto = o.tot * mg();
    return { bruto: bruto, descPct: dsc, descV: bruto * dsc / 100, venda: bruto * (1 - dsc / 100), pux: p.puxador === 'cava' ? 'Cava 45°' : 'Puxador barra', caixa: corOf(p.caixa).n, frentes: corOf(p.portas).n, tampo: tp.hex ? tp.n : 'Sem tampo', lines: lines, nota: nota };
  }
  function orcText(o) {
    var R = RM(), r = orcResumo(o), t = 'ORÇAMENTO – ' + (String(R.obra || '').trim() ? R.obra + ' · ' : '') + (R.ambiente || 'Projeto') + '\n\n';
    t += 'Caixas: ' + r.caixa + '\nFrentes: ' + r.frentes + '\nPuxador: ' + r.pux + '\n\n';
    var cli = String(P().cliente || '').trim(); if (cli) t = t.replace('\n\n', '\nCliente: ' + cli + '\n\n');
    r.lines.forEach(function (l) { t += l.a + ': ' + brl(l.vv) + '\n'; });
    if (r.descPct) t += '\nSubtotal: ' + brl(r.bruto) + '\nDesconto (' + nf(r.descPct, r.descPct % 1 ? 1 : 0) + '%): - ' + brl(r.descV) + '\n';
    t += '\nTOTAL: ' + brl(r.venda) + '\n';
    var cd = String((P().precos || {}).condicoes || '').trim(); if (cd) t += '\nCondições de pagamento: ' + cd + '\n';
    if (r.nota) t += '\n' + r.nota + '\n';
    return t + '\nValores estimados a partir do projeto. Medidas a confirmar no local.';
  }
  var ORC0 = null;
  function openOrc() {
    var p = P(); if (!p.precos || !p.precos.on) { toast('Cadastre os preços no Projetar para ver o orçamento.'); return; }
    if ($('pjOrc').hidden) ORC0 = JSON.stringify(RM());
    var o = orcamento(), rs = orcResumo(o), b = $('orcBody'); b.textContent = '';
    var R = RM(); b.appendChild(el('p', 'rm-note', (String(R.obra || '').trim() ? R.obra + ' · ' : '') + (R.ambiente || 'Projeto')));
    var sm = function (a, v, cls) { var d = el('div', 'orc-row' + (cls ? ' ' + cls : '')); d.appendChild(el('span', '', a)); d.appendChild(el('span', 'v', v)); b.appendChild(d); };
    sm('Caixas', rs.caixa); sm('Frentes', rs.frentes); sm('Puxador', rs.pux);
    if (!pr(o.cat) && o.m3fb > 0) b.appendChild(el('p', 'rm-note bad', 'Sem preço cadastrado para o m³ do móvel (' + o.catN + ').'));
    if (o.pc && o.pc.sem) { b.appendChild(el('p', 'rm-note bad', 'Faltam preços de ' + o.pc.sem + (o.pc.sem > 1 ? ' materiais' : ' material') + ' das peças. Eles ficam fora da soma.')); var fx0 = el('div', 'rm-add'); fx0.appendChild(btn('Cadastrar preços dos materiais', '', function () { $('pjOrc').hidden = true; openPc('mat'); })); b.appendChild(fx0); }
    rs.lines.forEach(function (l) { sm(l.a, brl(l.vv)); });
    if (rs.descPct) { sm('Subtotal', brl(rs.bruto)); sm('Desconto (' + nf(rs.descPct, rs.descPct % 1 ? 1 : 0) + '%)', '- ' + brl(rs.descV)); }
    var t = el('div', 'orc-tot'); t.appendChild(el('span', '', 'Total de venda')); t.appendChild(el('span', '', brl(rs.venda))); b.appendChild(t);
    b.appendChild(el('p', 'rm-note', 'Custo pelos seus preços: ' + brl(o.tot) + ' · margem ' + nf(pr('margem'), 0) + '% · venda ' + brl(rs.venda) + '. O cliente só vê o valor de venda.'));
    if (rs.nota) b.appendChild(el('p', 'rm-note orc-nota', rs.nota));
    b.appendChild(el('p', 'rm-note', 'Valores estimados a partir do projeto. Confira as medidas no local.'));
    var det = el('div'); det.hidden = true;
    o.walls.forEach(function (w) {
      det.appendChild(el('div', 'orc-w', w.id === 'avulsas' ? 'Peças manuais' : 'Parede ' + w.id));
      w.rows.forEach(function (r) { var row = el('div', 'orc-row'), a = el('span'); a.appendChild(document.createTextNode(r.nm)); a.appendChild(el('small', '', r.det)); row.appendChild(a); row.appendChild(el('span', 'v', r.v ? brl(r.v) : '—')); det.appendChild(row); });
    });
    var tg = el('div', 'rm-add'), bt = btn('Ver detalhes por módulo', '', function () { det.hidden = !det.hidden; bt.textContent = det.hidden ? 'Ver detalhes por módulo' : 'Esconder detalhes'; });
    tg.appendChild(bt); b.appendChild(tg); b.appendChild(det);
    $('orcCliente').value = p.cliente || RM().obra || ''; $('orcDesc').value = p.desconto || ''; orcImgRow();
    $('pjOrc').hidden = false; $('pjOrc').__o = o; $('pjOrc').querySelector('.ps-card').scrollTop = 0;
  }
  /* ---------- PDF do orçamento (gerado no próprio aparelho) ---------- */
  var HW = { ' ': 278, '!': 278, '"': 355, '#': 556, '$': 556, '%': 889, '&': 667, "'": 191, '(': 333, ')': 333, '*': 389, '+': 584, ',': 278, '-': 333, '.': 278, '/': 278, ':': 278, ';': 278, '<': 584, '=': 584, '>': 584, '?': 556, '@': 1015, A: 667, B: 667, C: 722, D: 722, E: 667, F: 611, G: 778, H: 722, I: 278, J: 500, K: 667, L: 556, M: 833, N: 722, O: 778, P: 667, Q: 778, R: 722, S: 667, T: 611, U: 722, V: 667, W: 944, X: 667, Y: 667, Z: 611, a: 556, b: 556, c: 500, d: 556, e: 556, f: 278, g: 556, h: 556, i: 222, j: 222, k: 500, l: 222, m: 833, n: 556, o: 556, p: 556, q: 556, r: 333, s: 500, t: 278, u: 556, v: 500, w: 722, x: 500, y: 500, z: 500 };
  function tw(t, sz, bold) { var w = 0, base = String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, ''); for (var i = 0; i < base.length; i++) { var c = base[i]; w += HW[c] || (/[0-9]/.test(c) ? 556 : 556); } return w * sz / 1000 * (bold ? 1.07 : 1); }
  function wrapT(t, sz, wid, bold) { var out = [], cur = ''; String(t).split(/\s+/).forEach(function (wd) { var x = cur ? cur + ' ' + wd : wd; if (tw(x, sz, bold) > wid && cur) { out.push(cur); cur = wd; } else cur = x; }); if (cur) out.push(cur); return out; }
  function pdfStr(t) {
    var map = { '–': 0x96, '—': 0x97, '•': 0x95, '“': 0x93, '”': 0x94, '‘': 0x91, '’': 0x92, '…': 0x85, '€': 0x80 }, o = '';
    String(t).split('').forEach(function (ch) { var c = map[ch] || ch.charCodeAt(0); if (c > 255) c = 63; var s2 = String.fromCharCode(c); if (s2 === '\\' || s2 === '(' || s2 === ')') s2 = '\\' + s2; o += s2; });
    return '(' + o + ')';
  }
  function descLines() {
    var p = P(), o = orcamento(), tp = tampoOf(p.tampoCor), ct = o.sum.corrN, out = [];
    var fz = corOf(p.caixa).forn || corOf(p.portas).forn; out.push(ambOf().n + ' em MDF' + (fz ? ' ' + fz : ''));
    out.push('Caixaria ' + (num(p.espCaixa) || 18) + ' mm – ' + corOf(p.caixa).n);
    out.push('Frentes ' + (num(p.espFrente) || 18) + ' mm – ' + corOf(p.portas).n);
    out.push('Fundos ' + (num(p.espFundo) || 6) + ' mm');
    if (ct.tele || ct.invis) out.push('Corrediças ' + (ct.tele && ct.invis ? 'telescópicas e invisíveis' : ct.invis ? 'invisíveis' : 'telescópicas'));
    out.push(p.puxador === 'cava' ? 'Puxador cava 45°' : 'Puxadores de barra');
    if (tp.hex) out.push('Tampo ' + tp.n.toLowerCase() + (tp.k !== 'mdf' ? ' com espelho de 10 cm' : ''));
    if (p.cuba && tp.hex) out.push('Cuba de inox');
    if (cookPos(p)) out.push('Espaço para cooktop' + (p.coifa ? ' e coifa' : ''));
    return out;
  }
  function buildPdf(jpegB64, iw, ih) {
    var p = P(), pc = p.precos || {}, R = RM(), o = orcamento(), rs = orcResumo(o), S = solve(), AX = ambOf();
    var W = 595.28, H = 841.89, M = 40, ops = [], y;
    var rgb = function (h) { return [1, 3, 5].map(function (i) { return (parseInt(h.substr(i, 2), 16) / 255).toFixed(3); }).join(' '); };
    var text = function (t, x, yy, sz, bold, col, right) { var xx = right ? x - tw(t, sz, bold) : x; ops.push('BT /' + (bold ? 'F2' : 'F1') + ' ' + sz + ' Tf ' + rgb(col || '#1d2733') + ' rg ' + xx.toFixed(2) + ' ' + yy.toFixed(2) + ' Td ' + pdfStr(t) + ' Tj ET'); };
    var rect = function (x, yy, w, h, col) { ops.push(rgb(col) + ' rg ' + x.toFixed(2) + ' ' + yy.toFixed(2) + ' ' + w.toFixed(2) + ' ' + h.toFixed(2) + ' re f'); };
    var line = function (x1, y1, x2, y2, col) { ops.push(rgb(col || '#d5dbe1') + ' RG 0.8 w ' + x1 + ' ' + y1.toFixed(2) + ' m ' + x2 + ' ' + y2.toFixed(2) + ' l S'); };
    var EMP = USER.empresa || {}, logoB64 = EMP.logo ? EMP.logo.split(',')[1] : '', LX = logoB64 ? M + 62 : M, revP = revAtual();
    var empresa = String(pc.empresa || '').trim() || String(EMP.razao || '').trim() || 'Orçamento de marcenaria', fone = String(pc.telefone || '').trim() || String(EMP.tel || '').trim();
    var texB = function (c) { if (!(c.wood || c.img)) return null; var u = texURL(texName(c)); return u && u.indexOf('data:image/jpeg') === 0 ? u.split(',')[1] : null; };
    var TXB = { caixa: texB(corOf(p.caixa)), frente: texB(corOf(p.portas)) }, TXN = { caixa: TXB.caixa ? 'TxC' : null, frente: TXB.frente ? (TXB.frente === TXB.caixa ? 'TxC' : 'TxF') : null };
    rect(0, H - 96, W, 96, '#14202e'); rect(0, H - 100, W, 4, '#22d8d0');
    if (logoB64) { rect(M - 3, H - 84, 60, 60, '#ffffff'); ops.push('q 54 0 0 54 ' + M + ' ' + (H - 81) + ' cm /Logo Do Q'); }
    text(empresa, LX, H - 48, 20, true, '#ffffff'); if (fone) text(fone, LX, H - 70, 11, false, '#c8d3de');
    text('ORÇAMENTO', W - M, H - 48, 20, true, '#22d8d0', true);
    var hoje = new Date(), dt = ('0' + hoje.getDate()).slice(-2) + '/' + ('0' + (hoje.getMonth() + 1)).slice(-2) + '/' + hoje.getFullYear();
    text(dt + (revP ? ' · Revisão ' + revP.id : ''), W - M, H - 70, 11, false, '#c8d3de', true);
    y = H - 130;
    var cli = String(p.cliente || '').trim() || '—', amb = String(R.ambiente || AX.n).trim();
    text('Cliente', M, y, 9, true, '#6b7785'); text('Ambiente', M + 270, y, 9, true, '#6b7785'); y -= 16;
    text(cli, M, y, 14, true); text(amb + (String(R.obra || '').trim() ? ' · ' + String(R.obra).trim() : ''), M + 270, y, 14, true); y -= 22;
    line(M, y, W - M, y); y -= 18;
    var top = y, imW = 250, imH = imW * ih / iw; if (imH > 280) { imH = 280; imW = imH * iw / ih; }
    ops.push('q ' + imW + ' 0 0 ' + imH.toFixed(2) + ' ' + M + ' ' + (top - imH).toFixed(2) + ' cm /Im1 Do Q');
    ops.push(rgb('#d5dbe1') + ' RG 0.8 w ' + M + ' ' + (top - imH).toFixed(2) + ' ' + imW + ' ' + imH.toFixed(2) + ' re S');
    var cx = M + 270, cw = W - M - cx, yy = top - 4;
    var put = function (t, sz, bold, col, gap) { wrapT(t, sz, cw, bold).forEach(function (l) { text(l, cx, yy - sz, sz, bold, col); yy -= sz + 3; }); yy -= gap || 0; };
    put('Descrição do projeto', 12, true, '#0e7c86', 4);
    descLines().forEach(function (t, k) { put(t, k ? 10 : 11, !k, null, k ? 1 : 3); });
    yy -= 4; put('Conforme a imagem ao lado.', 10, false, '#3c4855');
    y = Math.min(top - imH, yy) - 26;
    text('Valores', M, y, 12, true, '#0e7c86'); y -= 10; line(M, y, W - M, y); y -= 16;
    rs.lines.forEach(function (l) { text(l.a, M, y, 10.5, false); text(brl(l.vv), W - M, y, 10.5, false, null, true); y -= 8; line(M, y, W - M, y); y -= 15; });
    if (rs.descPct) {
      text('Subtotal', M, y, 10.5, false); text(brl(rs.bruto), W - M, y, 10.5, false, null, true); y -= 8; line(M, y, W - M, y); y -= 15;
      text('Desconto (' + nf(rs.descPct, rs.descPct % 1 ? 1 : 0) + '%)', M, y, 10.5, true, '#b4442f'); text('- ' + brl(rs.descV), W - M, y, 10.5, true, '#b4442f', true); y -= 8; line(M, y, W - M, y); y -= 15;
    }
    rect(M, y - 12, W - 2 * M, 30, '#e3f4f5'); text('TOTAL', M + 10, y - 2, 13, true); text(brl(rs.venda), W - M - 10, y - 2, 15, true, '#0e7c86', true); y -= 34;
    if (rs.nota) { text(rs.nota, M, y, 10, true, '#b4442f'); y -= 18; }
    var cond = String(pc.condicoes || '').trim(), val = num(pc.validade), praz = num(pc.prazo);
    if (cond || val || praz) {
      y -= 6; text('Condições', M, y, 12, true, '#0e7c86'); y -= 10; line(M, y, W - M, y); y -= 16;
      if (cond) { text('Pagamento:', M, y, 10, true); wrapT(cond, 10, W - 2 * M - 70, false).forEach(function (l) { text(l, M + 70, y, 10, false); y -= 14; }); }
      if (praz) { text('Entrega:', M, y, 10, true); text(Math.round(praz) + ' dias após a aprovação e a conferência das medidas', M + 70, y, 10, false); y -= 14; }
      if (val) { text('Validade:', M, y, 10, true); text('Proposta válida por ' + Math.round(val) + ' dias', M + 70, y, 10, false); y -= 14; }
    }
    text('Valores calculados a partir do projeto. Medidas a confirmar no local antes da produção.', M, 40, 8.5, false, '#6b7785');
    text('Gerado com MAS - Measure · Página 1 de 2', W - M, 40, 8.5, false, '#6b7785', true);
    /* ---------- página 2: detalhes da proposta ---------- */
    var page1 = ops; ops = [];
    rect(0, H - 64, W, 64, '#14202e'); rect(0, H - 67, W, 3, '#22d8d0');
    if (logoB64) { rect(M - 2, H - 58, 52, 52, '#ffffff'); ops.push('q 48 0 0 48 ' + M + ' ' + (H - 56) + ' cm /Logo Do Q'); }
    text(empresa, LX, H - 30, 15, true, '#ffffff'); text(cli + ' · ' + amb, LX, H - 48, 10, false, '#c8d3de');
    text('DETALHES DA PROPOSTA', W - M, H - 30, 13, true, '#22d8d0', true); text(dt + (revP ? ' · Revisão ' + revP.id : ''), W - M, H - 48, 10, false, '#c8d3de', true);
    y = H - 88;
    var bw = W - 2 * M, bh = bw * ih / iw; if (bh > 290) { bh = 290; bw = bh * iw / ih; }
    var bx = (W - bw) / 2;
    ops.push('q ' + bw.toFixed(2) + ' 0 0 ' + bh.toFixed(2) + ' ' + bx.toFixed(2) + ' ' + (y - bh).toFixed(2) + ' cm /Im1 Do Q');
    ops.push(rgb('#d5dbe1') + ' RG 0.8 w ' + bx.toFixed(2) + ' ' + (y - bh).toFixed(2) + ' ' + bw.toFixed(2) + ' ' + bh.toFixed(2) + ' re S');
    y -= bh + 24;
    text('Acabamentos', M, y, 12, true, '#0e7c86'); y -= 8; line(M, y, W - M, y); y -= 10;
    var sw = function (x, yy, c, nmTx, nome, rot) {
      if (nmTx) { ops.push('q ' + x + ' ' + (yy - 24) + ' 40 24 re W n'); for (var tx = 0; tx < 40; tx += 24) ops.push('q 24 0 0 24 ' + (x + tx) + ' ' + (yy - 24) + ' cm /' + nmTx + ' Do Q'); ops.push('Q'); }
      else rect(x, yy - 24, 40, 24, c || '#cccccc');
      ops.push(rgb('#8a949e') + ' RG 0.6 w ' + x + ' ' + (yy - 24) + ' 40 24 re S');
      text(rot, x + 48, yy - 8, 8.5, false, '#6b7785'); text(nome, x + 48, yy - 20, 10, true);
    };
    var cxC = corOf(p.caixa), cpC = corOf(p.portas), tpC = tampoOf(p.tampoCor), sws = [];
    sws.push([cxC.hex, TXN.caixa, (cxC.forn ? cxC.forn + ' · ' : '') + cxC.n, 'Caixas · MDF ' + (num(p.espCaixa) || 18) + ' mm']);
    sws.push([cpC.hex, TXN.frente, (cpC.forn ? cpC.forn + ' · ' : '') + cpC.n, 'Portas e frentes · MDF ' + (num(p.espFrente) || 18) + ' mm']);
    if (tpC.hex) sws.push([tpC.hex, null, tpC.n, 'Tampo · ' + (num(p.tampo) || 0) + ' mm']);
    sws.push(['#9aa3ad', null, p.puxador === 'cava' ? 'Cava 45°' : 'Puxador de barra', 'Puxadores']);
    sws.forEach(function (s2, k) { sw(M + (k % 2) * (bw / 2 + 4), y - Math.floor(k / 2) * 34, s2[0], s2[1], s2[2], s2[3]); });
    y -= Math.ceil(sws.length / 2) * 34 + 14;
    text('O que está incluso', M, y, 12, true, '#0e7c86'); y -= 8; line(M, y, W - M, y); y -= 14;
    var grp = [], gk = {};
    try { var S2 = solve(), DM2 = detMods(S2, pcAll(S2)); DM2.forEach(function (d) { var k = d.w.id + '|' + d.ly; if (!gk[k]) { gk[k] = { t: 'Parede ' + d.w.id + ' · ' + (AX.L[d.ly] || d.ly), it: [] }; grp.push(gk[k]); } gk[k].it.push(String(d.nome).toLowerCase() + ' ' + Math.round(d.b - d.a)); }); } catch (e) {}
    var resv = 150, cut = false;
    grp.forEach(function (g) {
      if (cut) return;
      var ls = wrapT(g.it.join(', '), 9.5, W - 2 * M - 130, false);
      if (y - ls.length * 13 < resv) { cut = true; text('… e os demais módulos conforme o projeto.', M, y, 9.5, false, '#3c4855'); y -= 14; return; }
      text(g.t, M, y, 9.5, true); ls.forEach(function (l) { text(l, M + 130, y, 9.5, false); y -= 13; }); y -= 3;
    });
    if (!grp.length) { text('Conforme a imagem e a descrição da página 1.', M, y, 9.5, false); y -= 14; }
    text('Medidas dos módulos em mm (largura). Ferragens, fitas de borda e montagem inclusas.', M, y, 8.5, false, '#6b7785'); y -= 18;
    var naoInc = String(pc.naoIncl || '').trim() || 'Eletrodomésticos, instalações elétricas e hidráulicas e serviços de obra (pintura, gesso, revestimentos).';
    text('Não incluso:', M, y, 9.5, true); wrapT(naoInc, 9.5, W - 2 * M - 70, false).forEach(function (l) { text(l, M + 70, y, 9.5, false); y -= 13; });
    var gar = num(EMP.garantia); if (gar) { text('Garantia:', M, y, 9.5, true); text(Math.round(gar) + ' meses contra defeitos de fabricação, contados da entrega.', M + 70, y, 9.5, false); y -= 13; }
    var ys = 92; line(M, ys, M + 220, ys, '#1d2733'); line(W - M - 220, ys, W - M, ys, '#1d2733');
    text('De acordo, ' + cli, M, ys - 13, 9, false, '#3c4855'); text(empresa, W - M - 220, ys - 13, 9, false, '#3c4855');
    text('Data: ____/____/________', M, ys - 27, 9, false, '#3c4855');
    text('Página 2 de 2', W - M, 26, 8, false, '#6b7785', true);
    var page2 = ops;
    var bin = atob(jpegB64), objs = [], enc = new TextEncoder();
    var latin = function (str) { var u = new Uint8Array(str.length); for (var i = 0; i < str.length; i++) u[i] = str.charCodeAt(i) & 255; return u; };
    var add = function (o2) { objs.push(o2); return objs.length; };
    var jpgSize = function (b64) { var bn = atob(b64), i2 = 2; while (i2 < bn.length) { var mk = bn.charCodeAt(i2 + 1), ln = bn.charCodeAt(i2 + 2) * 256 + bn.charCodeAt(i2 + 3); if (mk >= 0xC0 && mk <= 0xC2) return [bn.charCodeAt(i2 + 7) * 256 + bn.charCodeAt(i2 + 8), bn.charCodeAt(i2 + 5) * 256 + bn.charCodeAt(i2 + 6)]; i2 += 2 + ln; } return [512, 512]; };
    var imgO = function (b64, wh) { var bn = atob(b64); wh = wh || jpgSize(b64); return add({ head: '<< /Type /XObject /Subtype /Image /Width ' + wh[0] + ' /Height ' + wh[1] + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + bn.length + ' >>', data: bn }); };
    add('<< /Type /Catalog /Pages 2 0 R >>'); add('');
    add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'); add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    var xo = ' /Im1 ' + add({ head: '<< /Type /XObject /Subtype /Image /Width ' + iw + ' /Height ' + ih + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + bin.length + ' >>', data: bin }) + ' 0 R';
    if (logoB64) xo += ' /Logo ' + imgO(logoB64) + ' 0 R';
    if (TXB.caixa) xo += ' /TxC ' + imgO(TXB.caixa) + ' 0 R';
    if (TXN.frente === 'TxF') xo += ' /TxF ' + imgO(TXB.frente) + ' 0 R';
    var kids = [page1, page2].map(function (pg) { var c2 = pg.join('\n'), ci = add({ head: '<< /Length ' + c2.length + ' >>', data: c2 }); return add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + H + '] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject <<' + xo + ' >> >> /Contents ' + ci + ' 0 R >>'); });
    objs[1] = '<< /Type /Pages /Kids [' + kids.map(function (k2) { return k2 + ' 0 R'; }).join(' ') + '] /Count ' + kids.length + ' >>';
    var out = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n', offs = [];
    objs.forEach(function (ob, i) { offs.push(out.length); out += (i + 1) + ' 0 obj\n' + (typeof ob === 'string' ? ob : ob.head + '\nstream\n' + ob.data + '\nendstream') + '\nendobj\n'; });
    var xr = out.length; out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
    offs.forEach(function (o2) { out += ('000000000' + o2).slice(-10) + ' 00000 n \n'; });
    out += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xr + '\n%%EOF';
    return new Blob([latin(out)], { type: 'application/pdf' });
  }
  function shotFor(cb) {
    var go2 = function () {
      var c = document.createElement('canvas'), im = new Image();
      im.onload = function () { c.width = 1200; c.height = 900; var g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1200, 900); g.drawImage(im, 0, 0, 1200, 900); cb(c.toDataURL('image/jpeg', .85).split(',')[1], 1200, 900); };
      im.src = V.last;
    };
    if (V && V.last && V.lastRev === JSON.stringify(P())) { go2(); return; }
    var wasHidden = $('pjView').hidden; $('pjView').hidden = false;
    try { buildView(); } catch (e) { $('pjView').hidden = wasHidden; toast('Não consegui gerar a imagem do 3D neste aparelho.'); return; }
    setTimeout(function () { V.cv.width = 1600; V.cv.height = 1200; draw(); V.last = V.cv.toDataURL('image/png'); V.lastRev = JSON.stringify(P()); resize(); draw(); $('pjView').hidden = wasHidden; go2(); }, 700);
  }
  function makePdf() {
    var p = P(); p.cliente = $('orcCliente').value; RM().obra = p.cliente; save();
    if (!String(p.cliente || '').trim()) { toast('Escreva o nome do cliente.'); $('orcCliente').focus(); return; }
    var run = function () {
    toast('Gerando o PDF…');
    var useImg = function (cb) { if (p.orcImg) { var im = new Image(); im.onload = function () { cb(p.orcImg.split(',')[1], im.width, im.height); }; im.src = p.orcImg; } else shotFor(cb); };
    useImg(function (b64, iw, ih) {
      var blob = buildPdf(b64, iw, ih), R = RM(), nm = window.__masClean(p.cliente) + '-' + window.__masClean(R.ambiente || 'projeto') + '-Proposta.pdf';
      if (window.__masLibPdf) window.__masLibPdf(blob, nm);
      if (window.__masNative(nm, blob, 'PDF salvo')) return;
      var file = null; try { file = new File([blob], nm, { type: 'application/pdf' }); } catch (e) {}
      var viaDl = function () {
        if (dl) { dl.save({ filename: nm, data: blob }).then(function () { toast('PDF salvo. Envie para o cliente por mensagem ou e-mail.'); }).catch(function () {}); return; }
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nm; document.body.appendChild(a); a.click(); a.remove(); toast('PDF salvo. Envie para o cliente por mensagem ou e-mail.');
      };
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], title: nm }).catch(function (e) { if (!e || e.name !== 'AbortError') viaDl(); });
      else viaDl();
    });
    };
    if (p.orcImgAsked) { run(); return; }
    p.orcImgAsked = true; save();
    var pv = null; if (p.orcImg) { pv = document.createElement('img'); pv.src = p.orcImg; pv.className = 'ask-img'; pv.alt = 'Imagem escolhida'; }
    ask('Imagem do orçamento', 'Quer carregar outra imagem para o orçamento? A sugestão é o render que a IA fez a partir do seu 3D. Se não, vai a imagem do 3D do app.', pv, [
      ['Carregar imagem', 'primary', function () { pickOrcImg(run); }],
      ['Usar a imagem do 3D', '', function () { p.orcImg = ''; save(); run(); }]
    ]);
  }
  function pickOrcImg(cb) {
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = function () {
      var f = inp.files && inp.files[0]; if (!f) return;
      var fr = new FileReader(); fr.onload = function () { var im = new Image(); im.onload = function () {
        var k = Math.min(1, 1400 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
        P().orcImg = c.toDataURL('image/jpeg', .85); save(); if ($('orcImgRow')) orcImgRow(); if (cb) cb();
      }; im.src = fr.result; }; fr.readAsDataURL(f);
    };
    inp.click();
  }
  function orcImgRow() {
    var r = $('orcImgRow'), p = P(); r.textContent = '';
    r.appendChild(el('span', 'rm-ang-t', 'Imagem do orçamento'));
    var row = el('div', 'rm-floor-row'); if (p.orcImg) { var im = document.createElement('img'); im.src = p.orcImg; im.alt = 'Imagem do orçamento'; row.appendChild(im); }
    row.appendChild(el('p', 'rm-note', p.orcImg ? 'Imagem carregada (ex.: render da IA).' : 'Imagem do 3D do app.')); r.appendChild(row);
    var a = el('div', 'rm-add'); a.appendChild(btn(p.orcImg ? 'Trocar imagem' : 'Carregar imagem', '', function () { pickOrcImg(); }));
    if (p.orcImg) a.appendChild(btn('Usar o 3D', '', function () { p.orcImg = ''; save(); orcImgRow(); })); r.appendChild(a);
  }
  function corrOf(q, layer, i, it) { var f = q.fix && q.fix[layer]; return (f && f.corr && f.corr[i]) || (it && it.corr) || P().corrPad || 'tele'; }
  function ask(title, text, extra, buttons) {
    $('askT').textContent = title; $('askP').textContent = text; var x = $('askX'), b = $('askB'); x.textContent = ''; b.textContent = '';
    if (extra) x.appendChild(extra);
    buttons.forEach(function (o) { b.appendChild(btn(o[0], o[1], function () { $('pjAsk').hidden = true; o[2](); })); });
    $('pjAsk').hidden = false;
  }
  function pjSheet(title, builder, onClose) {
    $('pjShT').textContent = title; var bd = $('pjShB'); bd.textContent = ''; builder(bd); pjSheet.onClose = onClose || null; $('pjSheet').hidden = false; bd.scrollTop = 0;
  }
  function closePjSheet() { $('pjSheet').hidden = true; var f = pjSheet.onClose; pjSheet.onClose = null; if (f) f(); }
  $('pjShX').addEventListener('click', closePjSheet);
  $('askBack').addEventListener('click', function () { $('pjAsk').hidden = true; });
  $('pjPcBack').addEventListener('click', function () { $('pjPc').hidden = true; if (curRefresh) curRefresh(); });
  $('hitBack').addEventListener('click', function () { $('pjHit').hidden = true; });
  var hitShown = {}, curRefresh = null, NS = 'http://www.w3.org/2000/svg';
  function hasLat(m) { return !!m && m.k !== 'vao' && m.k !== 'mesa' && m.k !== 'espelho' && m.k !== 'sobre'; }
  function canRes(m) { return !!m && !!m.it && m.k !== 'cantoB' && m.k !== 'sobre'; }
  function modZ(m, layer, r) {
    var hs = r.hs;
    if (layer === 'balcao') return [hs.rod, hs.bancada];
    if (layer === 'aereo') return [m.zb != null ? m.zb : m.low ? Math.max(hs.base, m.low) : hs.base, m.zt || hs.aTop];
    if (layer === 'alto') return [hs.altoZ, m.zt || hs.altoTop];
    return [0, m.it && m.it.h ? Math.min(hs.H, m.it.h) : hs.H];
  }
  function ptBox(pt) { var s = ptSize(pt), hw = s.w / 2, hh = s.h / 2; return { x0: pt.x - hw, x1: pt.x + hw, z0: pt.z - hh, z1: pt.z + hh }; }
  function ptSize(pt) { var d = num(pt.d), w = num(pt.w) || d || 25, h = num(pt.h) || d || 25; return { w: w, h: h, round: !!d && !num(pt.w) }; }
  function hitBand(h, d) {
    if (h.ty === 'v' || h.ty === 'vp') return { x0: h.a, x1: h.b, z0: h.zb + d, z1: h.zb + d + (h.t || 0) };
    var x = h.x + d; return { x0: x - h.tL, x1: x + h.tR, z0: h.z0, z1: h.z1 };
  }
  function bandHits(bd, pb) { return pb.x1 > bd.x0 && pb.x0 < bd.x1 && pb.z1 > bd.z0 && pb.z0 < bd.z1; }
  function ptsOf(w, layer) {
    var o = (w.pontos || []).filter(function (pt) { var n = String(pt.nome || '').toLowerCase(); return n.indexOf('quadro') < 0 && n.indexOf('vaso') < 0; }), pg = layer === 'balcao' ? pedraW(w) : null;
    if (pg) [['cuba', 'Cuba', 100, 200, '#5c7896'], ['cook', 'Cooktop', 40, 120, '#c0392b']].forEach(function (q) { var f = pg[q[0]]; if (f) o.push({ nome: q[1], x: (f.a + f.b) / 2, z: pg.z0 - q[3] / 2, w: f.w + q[2], h: q[3], cor: q[4], pedra: true, fa: f.a, fb: f.b, art: q[0] === 'cuba' ? 'a' : 'o' }); });
    return o;
  }
  function findHits(w, layer, r) {
    var p = P(), t = layer === 'painel' ? 0 : num(p.espCaixa) || 18, len = r.sg.len, ms = r.mods.slice().sort(function (a, b) { return a.a - b.a; }), out = [], pts = ptsOf(w, layer);
    if (!pts.length || !ms.length) return out;
    var add = function (h) { var bd = hitBand(h, 0); pts.forEach(function (pt) { if (bandHits(bd, ptBox(pt))) { var o = {}; for (var k in h) o[k] = h[k]; o.pt = pt; out.push(o); } }); };
    var edge = function (A, B, x) {
      if (A && A.k === 'cantoA' && !B && x > len - 2) return;
      if (!hasLat(A) && !hasLat(B)) return;
      var ty = canRes(A) && canRes(B) ? 'j' : canRes(A) ? 'eR' : canRes(B) ? 'eL' : ''; if (!ty) return;
      var zs = [A, B].filter(hasLat).map(function (m) { return modZ(m, layer, r); }), z0 = Math.min.apply(null, zs.map(function (z) { return z[0]; })), z1 = Math.max.apply(null, zs.map(function (z) { return z[1]; }));
      if (z1 - z0 < 20) return;
      add({ ty: ty, A: A, B: B, x: x, tL: hasLat(A) ? t : 0, tR: hasLat(B) ? t : 0, z0: z0, z1: z1 });
    };
    ms.forEach(function (m, i) {
      var pv = ms[i - 1], nx = ms[i + 1];
      if (!(pv && Math.abs(pv.b - m.a) < 2)) edge(null, m, m.a);
      edge(m, nx && Math.abs(m.b - nx.a) < 2 ? nx : null, m.b);
    });
    if (layer === 'aereo') ms.forEach(function (m) { if (!canRes(m) || !hasLat(m)) return; var z = modZ(m, layer, r); if (z[1] - z[0] < 150) return; add({ ty: 'v', M: m, zb: z[0], t: t, a: m.a, b: m.b }); });
    if (layer === 'painel') ms.forEach(function (m) { if (!hasLat(m) || !m.it) return; var Hp = modZ(m, layer, r)[1]; if (Hp >= r.hs.H - 2) return; add({ ty: 'vp', M: m, zb: Hp, t: 0, a: m.a, b: m.b }); });
    return out;
  }
  function hitKey(w, layer, h) { var ii = function (m) { return m && m.it ? m.it.i : ''; }; return [w.id, layer, h.ty, ii(h.A), ii(h.B), ii(h.M), h.pt.nome, Math.round(h.pt.x), Math.round(h.pt.z)].join('|'); }
  function hitLim(h, r) {
    var mw = function (m) { return m.k === 'vao' ? 20 : 150; }, W = function (m) { return m.b - m.a; }, sg, hs = r.hs;
    if (h.ty === 'j') return [-(W(h.A) - mw(h.A)), W(h.B) - mw(h.B)];
    if (h.ty === 'eR') { sg = h.A.si != null && r.segs ? r.segs[h.A.si] : null; return [-(W(h.A) - mw(h.A)), sg ? Math.max(0, sg.rb - h.x) : 0]; }
    if (h.ty === 'eL') { sg = h.B.si != null && r.segs ? r.segs[h.B.si] : null; return [sg ? -Math.max(0, h.x - sg.ra) : 0, W(h.B) - mw(h.B)]; }
    if (h.ty === 'v') return [-Math.max(0, h.zb - hs.bancada - 200), Math.max(0, hs.aTop - h.zb - 150)];
    return [-Math.max(0, h.zb - 200), Math.max(0, hs.H - h.zb)];
  }
  function lcn(m) { var t = m && m.it ? nameOf(m.it) : 'módulo'; return t.replace(/^[A-ZÁÉÍÓÚ]/, function (c) { return c.toLowerCase(); }); }
  function hitApply(st) {
    var h = st.h, q = st.q, f = q.fix[st.layer], r = st.r, d = st.dEff, W = function (m) { return m.b - m.a; }, setW = function (m, v) { f.w[m.it.i] = String(Math.round(v)); }, sg;
    if (!d) return;
    if (h.ty === 'j') { setW(h.A, W(h.A) + d); setW(h.B, W(h.B) - d); }
    else if (h.ty === 'eR') { setW(h.A, W(h.A) + d); sg = h.A.si != null && r.segs ? r.segs[h.A.si] : null; if (sg) { f.gap = f.gap || {}; f.gap[sg.kb] = Math.max(0, Math.round(sg.rb - (h.x + d))); } }
    else if (h.ty === 'eL') { setW(h.B, W(h.B) - d); sg = h.B.si != null && r.segs ? r.segs[h.B.si] : null; if (sg) { f.gap = f.gap || {}; f.gap[sg.ka] = Math.max(0, Math.round(h.x + d - sg.ra)); } }
    else if (h.ty === 'v') {
      if (st.all) { var p = P(); if (p.modo === 'dist') { p.dist = String(num(p.dist) + d); if (p.fech !== 'sim') p.aereoA = String(num(p.aereoA) - d); } else p.aereoA = String(num(p.aereoA) - d); }
      else { f.dz = f.dz || {}; f.dz[h.M.it.i] = (num(f.dz[h.M.it.i]) || 0) + d; }
    } else { f.h = f.h || {}; f.h[h.M.it.i] = Math.round(h.zb + d); }
  }
  function checkHits(w, q, layer, r) {
    if (!$('pjAsk').hidden || !$('pjHit').hidden) return;
    if (!q.ign) q.ign = {};
    var hs = findHits(w, layer, r);
    for (var i = 0; i < hs.length; i++) { var k = hitKey(w, layer, hs[i]); if (q.ign[k] || hitShown[k]) continue; hitShown[k] = 1; openHit(w, q, layer, r, hs[i], k); return; }
  }
  function vigaTop(layer, fundo, hs) {
    var p = P();
    if (layer === 'alto') { p.altoA = String(Math.round(fundo - hs.altoZ)); return; }
    if (p.fech === 'sim') p.fechA = String(Math.round(hs.H - fundo));
    else if (p.modo === 'dist') p.aereoA = String(Math.round(fundo - hs.base));
    else { p.modo = 'dist'; p.dist = String(Math.round(hs.base - hs.bancada)); p.aereoA = String(Math.round(fundo - hs.base)); }
  }
  function vigaAsk(w, q, layer, r) {
    if (!$('pjAsk').hidden || !$('pjHit').hidden) return;
    var V = r.vigas || [], nm = layer === 'aereo' ? 'aéreos' : ambOf().L.alto.toLowerCase();
    for (var i = 0; i < V.length; i++) {
      var e = V[i], key = 'viga|' + w.id + '|' + layer + '|' + e.i;
      if (e.t === 'viga' && (q.vigaOpt || {})[layer + e.i]) continue;
      if (e.t === 'vigaT' && (q.vigaT || {})[e.i]) continue;
      if (hitShown[key]) continue; hitShown[key] = 1;
      var topo = layer === 'aereo' ? r.hs.aTop : r.hs.altoTop;
      if (e.t === 'viga') {
        ask('Viga em cima dos ' + nm, 'Parede ' + w.id + ': a viga (' + Math.round(e.x0) + ' → ' + Math.round(e.x1) + ' da esquerda) tem o fundo a ' + Math.round(e.fundo) + ' do chão, abaixo do topo dos ' + nm + ' (' + Math.round(topo) + '). Os que ficam embaixo dela podem terminar no fundo da viga, ou manter a altura e receber um recorte para encaixar a viga no corpo do móvel. Como prefere?', null,
          [['Todos os ' + nm + ' até ' + Math.round(e.fundo), 'primary', function () { q.vigaOpt = q.vigaOpt || {}; q.vigaOpt[layer + e.i] = 'todos'; vigaTop(layer, e.fundo, r.hs); save(); render(); }],
          ['Só os que ficam embaixo da viga', '', function () { q.vigaOpt = q.vigaOpt || {}; q.vigaOpt[layer + e.i] = 'um'; save(); if (curRefresh) curRefresh(); }],
          ['Ignorar a viga (encaixar no móvel)', '', function () { q.vigaOpt = q.vigaOpt || {}; q.vigaOpt[layer + e.i] = 'ign'; save(); if (curRefresh) curRefresh(); }]]);
      } else {
        ask('Viga atravessando os ' + nm, 'Parede ' + w.id + ': a viga que atravessa o ambiente (' + Math.round(e.x0) + ' → ' + Math.round(e.x1) + ' da esquerda, fundo a ' + Math.round(e.fundo) + ') passa pelos ' + nm + ' (topo a ' + Math.round(topo) + '). Como resolver?', null,
          [['Dividir o móvel na viga', 'primary', function () { q.vigaT = q.vigaT || {}; q.vigaT[e.i] = 'div'; save(); if (curRefresh) curRefresh(); }],
          ['Ignorar a viga (encaixar no móvel, recorte ' + Math.round(e.x1 - e.x0) + ' × ' + Math.round(topo - e.fundo) + ')', '', function () { q.vigaT = q.vigaT || {}; q.vigaT[e.i] = 'rec'; save(); if (curRefresh) curRefresh(); }]]);
      }
      return;
    }
  }
  /* padrão de altura: a pedra existente deixou uma parede diferente das outras? */
  function pedraAltAsk(S) {
    var p = P(); if (!p.pedraAlt) p.pedraAlt = {};
    if (!$('pjAsk').hidden || !$('pjHit').hidden) return;
    for (var i = 0; i < S.segs.length; i++) {
      var w = S.segs[i].w, pg = pedraW(w); if (!pg) continue;
      var hs0 = heights(wallH(w)), dif = Math.round(pg.top - hs0.bancada), key = 'alt|' + w.id + '|' + Math.round(pg.top) + '|' + Math.round(hs0.bancada);
      if (Math.abs(dif) < 2 || p.pedraAlt[w.id] === key || hitShown[key]) continue;
      if (!S.segs.some(function (s2) { return s2.w !== w && !pedraW(s2.w) && parseItems(pw(s2.w).balcao, 'balcao').items.length; })) continue;
      hitShown[key] = 1;
      var tp = p.tampoCor === 'sem' ? 0 : num(p.tampo), novoA = Math.round(pg.top - tp - hs0.rod);
      ask('Altura padrão dos balcões', 'A pedra da parede ' + w.id + ' está a ' + Math.round(pg.top) + ' do chão. Os outros balcões do projeto estão a ' + Math.round(hs0.bancada) + '. Para manter o padrão, todos podem ficar na altura da pedra (caixa de ' + novoA + ' mm com o tampo de ' + tp + ').', null,
        [['Todos na altura da pedra (' + Math.round(pg.top) + ')', 'primary', function () { p.balcaoA = String(novoA); p.pedraAlt[w.id] = 'alt|' + w.id + '|' + Math.round(pg.top) + '|' + Math.round(pg.top); save(); render(); toast('Balcões com ' + novoA + ' mm de caixa: todos a ' + Math.round(pg.top) + ' do chão.'); }],
        ['Manter ' + Math.round(hs0.bancada) + ' (só a parede ' + w.id + ' fica diferente)', '', function () { p.pedraAlt[w.id] = key; save(); }]]);
      return;
    }
  }
  function hitNote(list, w, q, layer, r) {
    if (!q.ign) q.ign = {};
    var hs = findHits(w, layer, r).filter(function (h) { return !q.ign[hitKey(w, layer, h)]; }); if (!hs.length) return;
    var row = el('div', 'hit-note'); row.appendChild(el('p', 'rm-note bad', hs.length > 1 ? hs.length + ' colisões' + (hs.some(function (x) { return x.pt.pedra; }) ? ' (pontos, cuba ou cooktop)' : ' com pontos') : hs[0].pt.pedra ? 'Módulo dividido embaixo d' + hs[0].pt.art + ' ' + hs[0].pt.nome.toLowerCase() : '1 colisão com ponto (' + hs[0].pt.nome + ')'));
    row.appendChild(btn('Ver e ajustar', '', function () { openHit(w, q, layer, r, hs[0], hitKey(w, layer, hs[0])); })); list.appendChild(row);
  }
  function hitDesc(w, layer, h, r) {
    var L = ambOf().L[layer].toLowerCase(), pt = h.pt, onde = 'Parede ' + w.id + ' · ' + L + ': ', pp = pt.pedra ? ' fica embaixo d' + pt.art + ' ' + pt.nome.toLowerCase() + ' da pedra (' + Math.round(pt.fa) + ' → ' + Math.round(pt.fb) + ' da esquerda). Junção e lateral não podem ficar embaixo del' + (pt.art === 'a' ? 'a' : 'e') + ': o módulo precisa ser ' + (pt.art === 'a' ? '100' : '40') + ' mm maior que ' + pt.art + ' ' + pt.nome.toLowerCase() + '.' : ' bate em cima do ponto ' + pt.nome + ' (' + Math.round(pt.x) + ' da esquerda, ' + Math.round(pt.z) + ' do chão).';
    if (h.ty === 'j') return onde + 'a junção do ' + lcn(h.A) + ' com o ' + lcn(h.B) + ' (a ' + Math.round(h.x) + ' mm da esquerda)' + pp;
    if (h.ty === 'eR') return onde + 'a lateral direita do ' + lcn(h.A) + ' (a ' + Math.round(h.x) + ' mm da esquerda)' + pp;
    if (h.ty === 'eL') return onde + 'a lateral esquerda do ' + lcn(h.B) + ' (a ' + Math.round(h.x) + ' mm da esquerda)' + pp;
    if (h.ty === 'v') return onde + 'a base do ' + lcn(h.M) + ' (' + Math.round(h.zb) + ' do chão)' + pp;
    return onde + 'o topo do ' + lcn(h.M) + ' (' + Math.round(h.zb) + ' do chão)' + pp;
  }
  function openHit(w, q, layer, r, h, key) {
    var M = $('pjHit'), body = $('hitBody'), vert = h.ty === 'v' || h.ty === 'vp', lim = hitLim(h, r), pb = ptBox(h.pt), bd = hitBand(h, 0), t = h.ty === 'v' ? h.t : 0;
    var sP = vert ? Math.ceil((pb.z1 - bd.z0) / 5) * 5 : Math.ceil((pb.x1 - bd.x0) / 5) * 5, sN = vert ? -Math.ceil((bd.z1 - pb.z0) / 5) * 5 : -Math.ceil((bd.x1 - pb.x0) / 5) * 5;
    var okP = sP <= lim[1], okN = sN >= lim[0], sign = okP && (!okN || sP <= -sN) ? 1 : okN ? -1 : 1;
    var st = { w: w, q: q, layer: layer, r: r, h: h, d: 0, dEff: 0, all: false };
    var clamp = function (d) { return Math.max(lim[0], Math.min(lim[1], d)); };
    body.textContent = ''; M.hidden = false; $('pjHit').scrollTop = 0;
    $('hitT').textContent = h.pt.pedra ? (h.ty === 'j' ? 'Junção embaixo d' : 'Lateral embaixo d') + h.pt.art + ' ' + h.pt.nome.toLowerCase() : h.ty === 'j' ? 'Junção em cima de um ponto' : h.ty === 'v' ? 'Base do aéreo em cima de um ponto' : h.ty === 'vp' ? 'Topo do painel em cima de um ponto' : 'Lateral em cima de um ponto';
    body.appendChild(el('p', 'rm-note', hitDesc(w, layer, h, r)));
    var box = el('div', 'hit-svg'), svg = document.createElementNS(NS, 'svg'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Desenho da colisão'); box.appendChild(svg); body.appendChild(box);
    body.appendChild(el('p', 'hit-help', vert ? 'Arraste a seta para cima ou para baixo (passo de 5 mm), ou digite a medida.' : 'Arraste a seta para os lados (passo de 5 mm), ou digite a medida.'));
    var stt = el('p', 'hit-st'), res = el('p', 'rm-note hit-res'), warnP = el('p', 'rm-note bad'); body.appendChild(stt);
    var dirs = vert ? [{ k: '1', n: '↑ Subir' }, { k: '-1', n: '↓ Descer' }] : [{ k: '-1', n: '← Esquerda' }, { k: '1', n: 'Direita →' }];
    var ch = chips(dirs, String(sign), function (k) { sign = +k; st.d = sign * Math.abs(st.d); upd(); }); body.appendChild(ch);
    var row = el('div', 'hit-row'), inp = document.createElement('input'); inp.className = 'rm-in'; inp.type = 'text'; inp.inputMode = 'numeric'; inp.placeholder = '0'; inp.setAttribute('aria-label', 'Quanto mover (mm)');
    body.appendChild(el('span', 'rm-ang-t', 'Quanto mover? (medida livre)'));
    row.appendChild(btn('−5', 'hit-step', function () { st.d = sign * Math.max(0, Math.abs(st.d) - 5); upd(); }));
    row.appendChild(inp); row.appendChild(el('small', 'pj-u', 'mm'));
    row.appendChild(btn('+5', 'hit-step', function () { st.d = sign * (Math.abs(st.d) + 5); upd(); }));
    body.appendChild(row);
    inp.addEventListener('input', function () { st.d = sign * Math.abs(num(inp.value)); upd(true); });
    var sug = el('div', 'hit-sug'); sug.appendChild(el('span', 'rm-note', 'Para livrar o ponto:'));
    [[sN, okN], [sP, okP]].forEach(function (o) { if (!o[1]) return; var a = vert ? (o[0] > 0 ? '↑ ' : '↓ ') : (o[0] > 0 ? '→ ' : '← '); sug.appendChild(btn(a + Math.abs(o[0]) + ' mm', 'hit-step', function () { sign = o[0] > 0 ? 1 : -1; st.d = o[0]; upd(); })); });
    if (!okP && !okN) sug.appendChild(el('span', 'rm-note bad', 'não dá só com este ajuste; mude as medidas do módulo.'));
    body.appendChild(sug);
    if (h.ty === 'v') { body.appendChild(el('span', 'rm-ang-t', 'Aplicar a altura em:')); body.appendChild(chips([{ k: 'um', n: 'Só neste aéreo' }, { k: 'todos', n: 'Todos os aéreos' }], 'um', function (k) { st.all = k === 'todos'; upd(); })); }
    body.appendChild(res); body.appendChild(warnP);
    var bb = el('div', 'ask-b');
    bb.appendChild(btn('Aplicar', 'primary', function () { M.hidden = true; if (st.dEff) { hitApply(st); save(); toast('Movido ' + Math.abs(st.dEff) + ' mm.'); } if (curRefresh) curRefresh(); }));
    bb.appendChild(btn('Deixar assim', '', function () { M.hidden = true; q.ign[key] = 1; save(); if (curRefresh) curRefresh(); }));
    bb.appendChild(btn('Decidir depois', '', function () { M.hidden = true; if (curRefresh) curRefresh(); }));
    body.appendChild(bb);
    /* área do desenho */
    var hs = r.hs, H = hs.H, len = r.sg.len, xa, xb, za, zb;
    if (vert) { xa = Math.max(h.a, h.pt.x - 900) - 220; xb = Math.min(h.b, h.pt.x + 900) + 220; za = Math.min(h.zb - 420, pb.z0 - 150); zb = Math.max(h.zb + 420, pb.z1 + 150); if (h.ty === 'v') zb = Math.max(zb, Math.min(hs.aTop + 60, h.zb + 900)); }
    else { xa = Math.min(h.x - 650, pb.x0 - 200); xb = Math.max(h.x + 650, pb.x1 + 200); if (layer === 'balcao') { za = -40; zb = Math.max(hs.bancada + 220, pb.z1 + 120); } else if (layer === 'aereo') { za = Math.min(h.z0 - 300, pb.z0 - 120); zb = Math.min(H + 40, Math.max(h.z1 + 80, pb.z1 + 120)); } else { za = -40; zb = H + 40; } }
    xa = Math.max(-40, xa); xb = Math.min(len + 40, xb); za = Math.max(-40, za); zb = Math.min(H + 40, zb);
    var VW = xb - xa, VH = zb - za; svg.setAttribute('viewBox', '0 0 ' + VW.toFixed(0) + ' ' + VH.toFixed(0)); svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    var cw = box.clientWidth || 340, chh = Math.max(200, window.innerHeight * .42), k = Math.min(cw / VW, chh / VH); box.style.height = Math.round(VH * k) + 'px';
    var X = function (x) { return (x - xa).toFixed(1); }, Y = function (z) { return (zb - z).toFixed(1); }, fs = 12 / k, R = 19 / k;
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var rct = function (a, b, z0, z1, attr) { return '<rect x="' + X(Math.min(a, b)) + '" y="' + Y(Math.max(z0, z1)) + '" width="' + Math.abs(b - a).toFixed(1) + '" height="' + Math.abs(z1 - z0).toFixed(1) + '" vector-effect="non-scaling-stroke" ' + attr + '/>'; };
    var txt = function (x, z, s, size, attr) { return '<text x="' + X(x) + '" y="' + Y(z) + '" font-size="' + (size || fs).toFixed(1) + '" text-anchor="middle" font-family="system-ui,sans-serif" ' + (attr || 'fill="#1d2733"') + '>' + esc(s) + '</text>'; };
    var others = r.mods.filter(function (m) { return m !== h.A && m !== h.B && m !== h.M && m.b > xa && m.a < xb; });
    function draw() {
      var d = st.dEff, o = '', g;
      o += rct(xa, xb, Math.max(za, 0), Math.min(zb, H), 'fill="#f4f1ea"');
      for (g = Math.ceil(xa / 100) * 100; g <= xb; g += 100) o += '<line x1="' + X(g) + '" x2="' + X(g) + '" y1="0" y2="' + VH + '" stroke="' + (g % 500 ? '#e7e1d6' : '#d6cdbd') + '" stroke-width="1" vector-effect="non-scaling-stroke"/>';
      for (g = Math.ceil(za / 100) * 100; g <= zb; g += 100) o += '<line y1="' + Y(g) + '" y2="' + Y(g) + '" x1="0" x2="' + VW + '" stroke="' + (g % 500 ? '#e7e1d6' : '#d6cdbd') + '" stroke-width="1" vector-effect="non-scaling-stroke"/>';
      if (za < 0) o += rct(xa, xb, za, 0, 'fill="#bdb4a3"');
      if (zb > H) o += rct(xa, xb, H, zb, 'fill="#d3cdc1"');
      (w.aberturas || []).forEach(function (a) { var A = num(a.esquerda), z0 = num(a.peitoril); o += rct(A, A + num(a.largura), z0, z0 + num(a.altura), 'fill="#d4e8f6" stroke="#86b4d6" stroke-width="1.5"'); });
      if (r.hs.pedra && layer === 'balcao') { var pgd = r.hs.pedra; o += rct(pgd.a, pgd.b, pgd.z0, pgd.top, 'fill="' + pgd.cor.hex + '" stroke="#555" stroke-width="1"'); }
      ptsOf(w, layer).forEach(function (pt) { var s = ptSize(pt), c = esc(pt.cor || '#4cc3ff'); if (pt.pedra) { o += rct(pt.fa, pt.fb, pt.z - s.h / 2, pt.z + s.h / 2, 'fill="' + c + '" fill-opacity=".55" stroke="#2a2f36" stroke-width="1"'); o += txt(pt.x, pt.z - fs * .3, pt.nome, fs * .85); return; } o += s.round ? '<circle cx="' + X(pt.x) + '" cy="' + Y(pt.z) + '" r="' + (s.w / 2).toFixed(1) + '" fill="' + c + '" stroke="#2a2f36" stroke-width="1" vector-effect="non-scaling-stroke"/>' : rct(pt.x - s.w / 2, pt.x + s.w / 2, pt.z - s.h / 2, pt.z + s.h / 2, 'fill="' + c + '" stroke="#2a2f36" stroke-width="1"'); o += txt(pt.x, pt.z + s.h / 2 + fs * .45, pt.nome, fs * .85); });
      var t0 = num(P().espCaixa) || 18, tl = layer === 'painel' ? 0 : t0;
      var box2 = function (m, a, b, z0, z1, main) {
        var col = main ? '#2f7de1' : '#5d6b78';
        o += rct(a, b, z0, z1, 'fill="' + col + '" fill-opacity="' + (main ? .1 : .06) + '" stroke="' + col + '" stroke-opacity="' + (main ? 1 : .5) + '" stroke-width="' + (main ? 2 : 1) + '"');
        if (hasLat(m) && tl) { o += rct(a, a + tl, z0, z1, 'fill="' + col + '" fill-opacity="' + (main ? .3 : .12) + '"'); o += rct(b - tl, b, z0, z1, 'fill="' + col + '" fill-opacity="' + (main ? .3 : .12) + '"'); if (layer === 'aereo') o += rct(a, b, z0, z0 + tl, 'fill="' + col + '" fill-opacity="' + (main ? .3 : .12) + '"'); }
        if (main && b - a > fs * 4) o += txt((Math.max(a, xa) + Math.min(b, xb)) / 2, Math.min(z1, zb) - fs * 1.4, nameOf(m.it || { k: 'canto' }), fs * .85, 'fill="#1d4f91" font-weight="600"');
      };
      others.forEach(function (m) { var z = modZ(m, layer, r), dz = h.ty === 'v' && st.all && canRes(m) && hasLat(m) ? d : 0; box2(m, m.a, m.b, z[0] + dz, z[1], false); });
      var ghost = function (m) { var z = modZ(m, layer, r); o += rct(m.a, m.b, z[0], z[1], 'fill="none" stroke="#8a96a3" stroke-width="1.5" stroke-dasharray="6 4"'); };
      if (d) [h.A, h.B, h.M].forEach(function (m) { if (m) ghost(m); });
      var ex, ez;
      if (!vert) {
        var xn = h.x + d;
        if (h.A) { var zA = modZ(h.A, layer, r); box2(h.A, h.A.a, h.ty === 'eL' ? h.A.b : xn, zA[0], zA[1], true); }
        if (h.B) { var zB = modZ(h.B, layer, r); box2(h.B, h.ty === 'eR' ? h.B.a : xn, h.B.b, zB[0], zB[1], true); }
        ex = xn; ez = (Math.max(h.z0, za) + Math.min(h.z1, zb)) / 2; if (Math.abs(ez - h.pt.z) < R * 2.6) ez = h.pt.z + (h.pt.z - R * 3 > Math.max(h.z0, za) ? -R * 3 : R * 3);
        o += '<line x1="' + X(xn) + '" x2="' + X(xn) + '" y1="' + Y(h.z1) + '" y2="' + Y(h.z0) + '" stroke="#ff7a1a" stroke-width="2" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>';
      } else {
        var zM = modZ(h.M, layer, r), zn = h.zb + d;
        if (h.ty === 'v') box2(h.M, h.M.a, h.M.b, zn, zM[1], true); else box2(h.M, h.M.a, h.M.b, 0, zn, true);
        ex = (Math.max(h.a, xa) + Math.min(h.b, xb)) / 2; if (Math.abs(ex - h.pt.x) < R * 2.6) ex = h.pt.x + (h.pt.x + R * 3 < Math.min(h.b, xb) ? R * 3 : -R * 3); ez = zn;
        o += '<line y1="' + Y(zn) + '" y2="' + Y(zn) + '" x1="' + X(h.a) + '" x2="' + X(h.b) + '" stroke="#ff7a1a" stroke-width="2" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>';
      }
      var nb = hitBand(h, d), PTS = ptsOf(w, layer), bad = PTS.filter(function (pt) { return bandHits(nb, ptBox(pt)); });
      PTS.forEach(function (pt) { var s = ptSize(pt), on = bad.indexOf(pt) >= 0; if (!on && pt !== h.pt) return; o += '<circle cx="' + X(pt.x) + '" cy="' + Y(pt.z) + '" r="' + (Math.max(s.w, s.h) / 2 + 9 / k).toFixed(1) + '" fill="none" stroke="' + (on ? '#e5484d' : '#2fa66a') + '" stroke-width="3" ' + (on ? '' : 'stroke-dasharray="5 3" ') + 'vector-effect="non-scaling-stroke"/>'; });
      var cx = +X(ex), cy = +Y(ez), a6 = R * .6, a3 = R * .3, a2 = R * .28, pth = vert ? 'M' + cx + ',' + (cy - a6) + 'L' + cx + ',' + (cy + a6) + 'M' + cx + ',' + (cy - a6) + 'l' + (-a2) + ',' + a3 + 'M' + cx + ',' + (cy - a6) + 'l' + a2 + ',' + a3 + 'M' + cx + ',' + (cy + a6) + 'l' + (-a2) + ',' + (-a3) + 'M' + cx + ',' + (cy + a6) + 'l' + a2 + ',' + (-a3)
        : 'M' + (cx - a6) + ',' + cy + 'L' + (cx + a6) + ',' + cy + 'M' + (cx - a6) + ',' + cy + 'l' + a3 + ',' + (-a2) + 'M' + (cx - a6) + ',' + cy + 'l' + a3 + ',' + a2 + 'M' + (cx + a6) + ',' + cy + 'l' + (-a3) + ',' + (-a2) + 'M' + (cx + a6) + ',' + cy + 'l' + (-a3) + ',' + a2;
      o += '<g class="hit-h"><circle cx="' + cx + '" cy="' + cy + '" r="' + (R * 1.9).toFixed(1) + '" fill="#ff7a1a" fill-opacity=".18"/><circle cx="' + cx + '" cy="' + cy + '" r="' + R.toFixed(1) + '" fill="#ff7a1a" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke"/><path d="' + pth + '" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none" vector-effect="non-scaling-stroke"/></g>';
      if (d) o += '<text x="' + (vert ? cx + R * 1.5 : cx).toFixed(1) + '" y="' + (vert ? cy + fs * .35 : cy - R * 1.5).toFixed(1) + '" font-size="' + (fs * 1.05).toFixed(1) + '" text-anchor="' + (vert ? 'start' : 'middle') + '" font-family="system-ui,sans-serif" font-weight="700" fill="#c4520a" stroke="#fff" stroke-width="3" paint-order="stroke" vector-effect="non-scaling-stroke">' + (vert ? (d > 0 ? '↑ ' : '↓ ') : (d > 0 ? '→ ' : '← ')) + Math.abs(d) + ' mm</text>';
      svg.innerHTML = o;
      return bad;
    }
    function upd(fromInput) {
      st.dEff = clamp(st.d);
      var bad = draw(), d = st.dEff;
      if (!fromInput) inp.value = Math.abs(d) ? String(Math.abs(d)) : '';
      if (d) sign = d > 0 ? 1 : -1;
      [].forEach.call(ch.children, function (b, i) { b.setAttribute('aria-pressed', dirs[i].k === String(sign) ? 'true' : 'false'); });
      stt.className = 'hit-st ' + (bad.length ? 'bad' : 'ok');
      stt.textContent = bad.length ? '✗ Ainda bate: ' + bad.map(function (x) { return x.nome; }).join(', ') : h.pt.pedra ? '✓ Livre' : '✓ Ponto livre';
      warnP.textContent = st.d !== st.dEff ? 'Para este lado dá no máximo ' + Math.abs(st.dEff) + ' mm.' : '';
      var W = function (m) { return Math.round(m.b - m.a); }, tx = '';
      if (h.ty === 'j') tx = nameOf(h.A.it) + ': ' + W(h.A) + ' → ' + (W(h.A) + d) + ' mm · ' + nameOf(h.B.it) + ': ' + W(h.B) + ' → ' + (W(h.B) - d) + ' mm';
      else if (h.ty === 'eR') { var sg = h.A.si != null && r.segs ? r.segs[h.A.si] : null, gp = sg ? Math.round(sg.rb - (h.x + d)) : 0; tx = nameOf(h.A.it) + ': ' + W(h.A) + ' → ' + (W(h.A) + d) + ' mm' + (gp > 0 ? ' · folga de ' + gp + ' mm' : ''); }
      else if (h.ty === 'eL') { var sg2 = h.B.si != null && r.segs ? r.segs[h.B.si] : null, gp2 = sg2 ? Math.round(h.x + d - sg2.ra) : 0; tx = nameOf(h.B.it) + ': ' + W(h.B) + ' → ' + (W(h.B) - d) + ' mm' + (gp2 > 0 ? ' · folga de ' + gp2 + ' mm' : ''); }
      else if (h.ty === 'v') tx = 'Base: ' + Math.round(h.zb) + ' → ' + Math.round(h.zb + d) + ' do chão · altura ' + Math.round(hs.aTop - h.zb) + ' → ' + Math.round(hs.aTop - h.zb - d) + ' mm' + (st.all ? ' (todos os aéreos)' : ' (só este aéreo)');
      else tx = 'Altura do painel: ' + Math.round(h.zb) + ' → ' + Math.round(h.zb + d) + ' mm';
      res.textContent = tx;
    }
    var drag = null, sp = function (e) { var p0 = svg.createSVGPoint(); p0.x = e.clientX; p0.y = e.clientY; return p0.matrixTransform(svg.getScreenCTM().inverse()); };
    svg.addEventListener('pointerdown', function (e) { drag = { p: sp(e), d: st.dEff }; try { svg.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
    svg.addEventListener('pointermove', function (e) { if (!drag) return; var p1 = sp(e), dl = vert ? -(p1.y - drag.p.y) : p1.x - drag.p.x, nd = clamp(Math.round((drag.d + dl) / 5) * 5); if (nd !== st.d) { st.d = nd; upd(); } });
    var up = function () { drag = null; }; svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    upd();
  }
  function wallLen(id) { var L = 0; X3().layout().forEach(function (sg) { if (sg.w.id === id) L = sg.len; }); return L; }
  function coifaPos(p) { if (!p.coifa) return null; var L = wallLen(p.coifa); if (!L) return null; var cw = null; RM().paredes.forEach(function (w) { if (w.id === p.coifa) cw = w; }); var pgc = pedraW(cw), x = num(p.coifaX) || (pgc && pgc.cook ? (pgc.cook.a + pgc.cook.b) / 2 : L / 2); return { w: p.coifa, x: x, L: num(p.coifaL) || 750 }; }
  function cookPos(p) { var c = coifaPos(p); if (c) return { w: c.w, x: c.x }; if (!p.cook) return null; var L = wallLen(p.cook); if (!L) return null; return { w: p.cook, x: num(p.cookX) || L / 2 }; }
  function wallTexList() { var p = P(), o = []; Object.keys(p.texP || {}).forEach(function (k) { if (p.texP[k].on && p.texP[k].img) o.push('parede ' + k); }); return o.join(', '); }
  function pickTex(id, cb) {
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = function () {
      var f = inp.files && inp.files[0]; if (!f) return;
      var fr = new FileReader(); fr.onload = function () {
        var im = new Image(); im.onload = function () {
          var sz = Math.min(im.width, im.height), c = document.createElement('canvas'); c.width = 512; c.height = 512;
          c.getContext('2d').drawImage(im, (im.width - sz) / 2, (im.height - sz) / 2, sz, sz, 0, 0, 512, 512);
          var p = P(); if (!p.texP) p.texP = {}; var t = p.texP[id] || {}; t.img = c.toDataURL('image/jpeg', .82); t.on = true; if (!t.mm) t.mm = 1000; p.texP[id] = t;
          texCache['parede-' + id + '.jpg'] = null; if (V && V.tex) delete V.tex['parede-' + id + '.jpg'];
          save(); if (cb) cb(); else render(); toast('Textura aplicada na parede ' + id + '.');
        }; im.src = fr.result;
      }; fr.readAsDataURL(f);
    };
    inp.click();
  }
  function posRef() { var p = P(); if (!p.posRef) p.posRef = window.__masLast.get('posRef') || 'e'; return p.posRef; }
  function ladoChips(onCh) { return chips([{ k: 'e', n: 'Medir da esquerda' }, { k: 'd', n: 'Medir da direita' }], posRef(), function (k) { P().posRef = k; window.__masLast.set('posRef', k); save(); if (onCh) onCh(); else render(); }); }
  function posField(label, key, L, upd) {
    var p = P(), dr = posRef() === 'd', v = p[key], shown = v === '' || v == null ? '' : dr ? String(Math.round(L - num(v))) : v;
    return field(label + (dr ? ' (da direita)' : ' (da esquerda)'), shown, function (x) { p[key] = String(x).trim() === '' ? '' : dr ? String(L - num(x)) : x; upd(); }, '≈ ' + Math.round(L / 2));
  }
  function cubaCenter(w, sg, p) { var x = num(p.cubaX); return x > 0 ? x : sg.len / 2; }
  function cubaHole(w, sg, hs, D, p) {
    if (p.cuba !== w.id || p.tampoCor === 'sem' || pedraW(w)) return null;
    var c = cubaCenter(w, sg, p), L = num(p.cubaL) || 500, Pp = Math.min(num(p.cubaP) || 400, D - 60), dc = (D + 20) / 2 + 15;
    return { a: c - L / 2, b: c + L / 2, d0: dc - Pp / 2, d1: dc + Pp / 2, z: hs.bancada - 200 };
  }
  /* ---------- geometria dos móveis (entra no mesmo 3D das paredes) ---------- */
  function addScene(api) {
    var p = P(), S = solve(), cx = corOf(p.caixa), cp = corOf(p.portas), tp = tampoOf(p.tampoCor);
    var mCaixa = api.mat('MDF caixa - ' + cx.n, cx.hex, cx.wood || cx.img ? texName(cx) : null), mFrente = api.mat('MDF frentes - ' + cp.n, cp.hex, cp.wood || cp.img ? texName(cp) : null);
    var mCava = api.mat('Cava 45° - ' + cp.n, shade(cp.hex, .62)), mInt = api.mat('Interior do nicho', cx.wood ? '#cbb08a' : '#d8d8d4'), mPux = api.mat('Puxador', '#b9bec4'), mTampo = tp.k === 'mdf' ? mFrente : tp.hex ? api.mat('Tampo - ' + tp.n, tp.hex) : null, mEsp = api.mat('Espelho', '#c9d6dc');
    S.segs.forEach(function (sg) {
      var w = sg.w, rr = S.res[w.id]; if (!rr) return;
      var Pf = function (s, z, d) { return [sg.a[0] + sg.u[0] * s + sg.n[0] * d, sg.a[1] + sg.u[1] * s + sg.n[1] * d, z]; };
      var U = [sg.u[0], sg.u[1], 0], N = [sg.n[0], sg.n[1], 0];
      var bx = function (part, a, b, z0, z1, d0, d1) { if (b - a < .5 || z1 - z0 < .5 || d1 - d0 < .5) return; api.box(part, Pf, a, b, z0, z1, -d1, -d0, U, N); };
      var gid = 0, G = function (name, grp) { gid++; return api.mesh(name + ' (parede ' + w.id + ')', grp || 'Móveis'); };
      var cava = p.puxador === 'cava';
      var panel = function (part, pc, a, b, z0, z1, d0, d1, edge) {
        if (!edge || b - a < .5 || z1 - z0 < 40) { bx(part, a, b, z0, z1, d0, d1); return; }
        var c = 15, P2 = function (sv, q) { return Pf(sv, q[0], -q[1]); }, ZZ = [0, 0, 1], IN = [-N[0], -N[1], 0];
        var wn = function (nz, nd) { return [IN[0] * nd, IN[1] * nd, nz]; };
        var pts = edge === 'top' ? [[z0, d0], [z0, d1], [z1 - c, d1], [z1, d1 - c], [z1, d0]] : [[z0, d0], [z0, d1 - c], [z0 + c, d1], [z1, d1], [z1, d0]];
        var nrm = edge === 'top' ? [[-1, 0], [0, 1], [.707, .707], [1, 0], [0, -1]] : [[-1, 0], [-.707, .707], [0, 1], [1, 0], [0, -1]];
        var bev = edge === 'top' ? 2 : 1;
        for (var i = 0; i < 5; i++) { var q1 = pts[i], q2 = pts[(i + 1) % 5]; api.quad(i === bev ? pc : part, P2(a, q1), P2(b, q1), P2(b, q2), P2(a, q2), wn(nrm[i][0], nrm[i][1])); }
        [[a, [-U[0], -U[1], 0]], [b, [U[0], U[1], 0]]].forEach(function (e) { for (var k = 1; k < 4; k++) api.quad(part, P2(e[0], pts[0]), P2(e[0], pts[k]), P2(e[0], pts[k + 1]), P2(e[0], pts[k + 1]), e[1]); });
      };
      var fronts = function (g, m, z0, z1, D, kind, n) {
        var pf = api.part(g, mFrente), px = api.part(g, mPux), useCava = cava && m.layer !== 'alto', pc = useCava ? api.part(g, mCava) : null, gap = 3, a = m.a, b = m.b, d0 = D - 18, d1 = D, edge = useCava ? (m.layer === 'aereo' ? 'bottom' : 'top') : null;
        if (kind === 'portas' || kind === 'canto') {
          var k = n || 1, wd = (b - a) / k;
          for (var i = 0; i < k; i++) {
            var fa = a + i * wd + gap / 2, fb = a + (i + 1) * wd - gap / 2; panel(pf, pc, fa, fb, z0 + gap / 2, z1 - gap / 2, d0, d1, edge);
            if (useCava) continue;
            var right = k === 1 ? (m.layer === 'aereo' ? false : true) : i % 2 === 0, hx = right ? fb - 40 : fa + 30, hz = m.layer === 'aereo' ? z0 + 40 : m.layer === 'alto' ? Math.min(z1 - 160, 950) : z1 - 160;
            bx(px, hx, hx + 10, hz, hz + 120, d1, d1 + 22);
          }
        } else if (kind === 'correr') {
          var k3 = n || 2, w3 = (b - a) / k3;
          for (var i3 = 0; i3 < k3; i3++) {
            var ca = a + i3 * w3 - (i3 > 0 ? 20 : 0), cb = a + (i3 + 1) * w3 + (i3 < k3 - 1 ? 20 : 0), dd = i3 % 2 ? 24 : 0;
            bx(pf, ca, cb, z0 + 2, z1 - 2, d0 + dd, d1 + dd);
            var hx3 = i3 % 2 ? ca + 30 : cb - 40; bx(px, hx3, hx3 + 10, Math.max(z0 + 300, Math.min(z1 - 500, 900)), Math.max(z0 + 300, Math.min(z1 - 500, 900)) + 400, d1 + dd, d1 + dd + 20);
          }
        } else if (kind === 'prat') {
          var pi2 = api.part(g, mInt), pe = api.part(g, mCaixa), hh = z1 - z0 - 30, ns = n || Math.max(1, Math.round(hh / 350) - 1);
          bx(pi2, a + 15, b - 15, z0 + 15, z1 - 15, d1 - 19, d1 - 17);
          for (var s2 = 1; s2 <= ns; s2++) { var zs = z0 + 15 + hh * s2 / (ns + 1); bx(pe, a + 15, b - 15, zs - 9, zs + 9, d1 - 17, d1 - 15); }
        } else if (kind === 'gavetas' || kind === 'basc') {
          var k2 = n || 1, ht = (z1 - z0) / k2;
          for (var j = 0; j < k2; j++) {
            var za = z0 + j * ht + gap / 2, zb = z0 + (j + 1) * ht - gap / 2; panel(pf, pc, a + gap / 2, b - gap / 2, za, zb, d0, d1, edge);
            if (useCava) continue;
            var mid = (a + b) / 2, hz2 = kind === 'basc' ? za + 30 : zb - 45; bx(px, mid - Math.min(80, (b - a) / 4), mid + Math.min(80, (b - a) / 4), hz2, hz2 + 10, d1, d1 + 22);
          }
        }
      };
      /* canto L do balcão: as peças reais, desenhadas no sistema da parede onde ele termina */
      var cantoCena = function (g, m, hs) {
        var cf = m.cL, H = hs.top - hs.rod, TR = cf.TR, ef = num(p.espFrente) || 18, pcx = api.part(g, mCaixa), pfr = api.part(g, mFrente);
        cantoGeo(cf, H).forEach(function (q) { if (q.z1 <= 0) return; bx(q.papel === 'frente' ? pfr : pcx, m.a + q.x0, m.a + q.x1, hs.rod + q.z0, hs.rod + q.z1, TR - q.y1, TR - q.y0); });
        if (!cava) { var cx = cf.TL - cf.DR, cy = TR - cf.DL, ya = cy - 3 - ef - 50; bx(api.part(g, mPux), m.a + cx - ef - 22, m.a + cx - ef, hs.rod + H - 160, hs.rod + H - 40, TR - ya - 10, TR - ya); }
      };
      /* ---- balcão ---- */
      var bl = rr.balcao, hs = bl.hs, D = num(p.balcaoP), rec = num(p.recuo), hole = cubaHole(w, sg, hs, D, p);
      var cut = function (part, a, b, z0, z1, d0, d1, through) {
        var h = hole; if (!h || b <= h.a || a >= h.b || d1 <= h.d0 || d0 >= h.d1 || (!through && z1 <= h.z)) { bx(part, a, b, z0, z1, d0, d1); return; }
        var ma = Math.max(a, h.a), mb = Math.min(b, h.b), md0 = Math.max(d0, h.d0), md1 = Math.min(d1, h.d1);
        bx(part, a, ma, z0, z1, d0, d1); bx(part, mb, b, z0, z1, d0, d1); bx(part, ma, mb, z0, z1, d0, md0); bx(part, ma, mb, z0, z1, md1, d1);
        if (!through) bx(part, ma, mb, z0, Math.min(z1, h.z), md0, md1);
      };
      var runs = [];
      bl.mods.forEach(function (m) {
        if (m.k === 'vao') return;
        var g = G((m.k === 'cantoB' ? 'Canto L (continuação)' : m.it ? nameOf(m.it) : 'Módulo') + ' - ' + ambOf().L.balcao.toLowerCase()), pc = api.part(g, mCaixa);
        if (m.k === 'mesa') { if (!mTampo || hs.bancada <= hs.top) bx(api.part(g, mFrente), m.a, m.b, hs.top, hs.top + 25, 0, D + 20); var r0 = runs[runs.length - 1]; if (r0 && Math.abs(r0.b - m.a) < 2) r0.b = m.b; else runs.push({ a: m.a, b: m.b, mesa: true }); return; }
        if (m.cL) { if (m.k === 'cantoA') cantoCena(g, m, hs); }
        else { cut(pc, m.a, m.b, hs.rod, hs.top, 0, D - 18);
        if (m.k === 'cantoA') { var fm = { a: m.a, b: m.b - D, layer: 'balcao' }; fronts(g, fm, hs.rod, hs.top, D, 'canto', 1); bx(pc, m.b - D, m.b, hs.rod, hs.top, D - 18, D); }
        else if (m.k === 'cantoB') fronts(g, { a: m.a, b: m.b, layer: 'balcao' }, hs.rod, hs.top, D, 'canto', 1);
        else if (m.k === 'nicho') { bx(api.part(g, mInt), m.a + 15, m.b - 15, hs.rod + 15, hs.top - 15, D - 19, D - 17); }
        else fronts(g, m, hs.rod, hs.top, D, m.k, m.it.n); }
        var r = runs[runs.length - 1]; if (r && Math.abs(r.b - m.a) < 2) { r.b = m.b; (r.cx = r.cx || []).push([m.a, m.b]); } else runs.push({ a: m.a, b: m.b, cont: m.k === 'cantoB', cx: [[m.a, m.b]] });
      });
      runs.forEach(function (r) {
        var L = sg.len;
        if (hs.rodH > 0) (r.cx || []).forEach(function (q, qi, arr) {
          var first = qi === 0, last = qi === arr.length - 1, ea = (first && (r.cont || q[0] < 2)) || !first, eb = (last && q[1] > L - 2) || !last, g = G('Rodapé', 'Móveis');
          var qa = first && r.cont ? q[0] - rec : q[0];
          bx(api.part(g, mCaixa), qa + (ea ? 0 : rec), q[1] - (eb ? 0 : rec), 0, hs.rodH, 0, D - rec);
        });
        if (mTampo && hs.bancada > hs.top) semPedra(r.cont ? r.a + 20 : r.a, r.b, hs.pedra).forEach(function (q) { var gt = G('Tampo', 'Móveis'), ptm = api.part(gt, mTampo); cut(ptm, q[0], q[1], hs.top, hs.bancada, 0, D + 20, true); if (tp.k !== 'mdf') bx(ptm, q[0], q[1], hs.bancada, hs.bancada + 100, 0, 20); });
      });
      if (hole && mTampo) {
        var gc = G('Cuba', 'Móveis'), pi = api.part(gc, api.mat('Inox', '#aab1b8')), pk = api.part(gc, api.mat('Ralo', '#4a4d52')), pm = api.part(gc, api.mat('Torneira cromada', '#dfe3e7')), zt = hs.bancada, zb = hole.z;
        bx(pi, hole.a, hole.b, zb, zb + 2, hole.d0, hole.d1); bx(pi, hole.a, hole.b, zb, zt, hole.d0, hole.d0 + 2); bx(pi, hole.a, hole.b, zb, zt, hole.d1 - 2, hole.d1);
        bx(pi, hole.a, hole.a + 2, zb, zt, hole.d0, hole.d1); bx(pi, hole.b - 2, hole.b, zb, zt, hole.d0, hole.d1);
        var cm = (hole.a + hole.b) / 2, dm = (hole.d0 + hole.d1) / 2; bx(pk, cm - 40, cm + 40, zb + 2, zb + 4, dm - 40, dm + 40);
        bx(pm, cm - 22, cm + 22, zt, zt + 280, hole.d0 - 75, hole.d0 - 31); bx(pm, cm - 13, cm + 13, zt + 250, zt + 280, hole.d0 - 75, hole.d0 + 150); bx(pm, cm - 13, cm + 13, zt + 190, zt + 250, hole.d0 + 124, hole.d0 + 150);
      }
      var ck = cookPos(p);
      if (ck && ck.w === w.id && mTampo && !hs.pedra) {
        var gk = G('Cooktop', 'Móveis'), pkv = api.part(gk, api.mat('Cooktop - vidro preto', '#121315')), pkq = api.part(gk, api.mat('Cooktop - queimadores', '#3b3e43')), zt2 = hs.bancada, dck = (D + 20) / 2 + 20;
        bx(pkv, ck.x - 295, ck.x + 295, zt2, zt2 + 6, dck - 255, dck + 255);
        [[-140, -110], [140, -110], [-140, 110], [140, 110]].forEach(function (o, i) { var r0 = i === 1 ? 70 : 52; bx(pkq, ck.x + o[0] - r0, ck.x + o[0] + r0, zt2 + 6, zt2 + 8, dck + o[1] - r0, dck + o[1] + r0); });
      }
      var cfp = coifaPos(p);
      if (cfp && cfp.w === w.id) {
        var gf = G('Coifa', 'Móveis'), pfi = api.part(gf, api.mat('Coifa inox', '#b4bac0')), zc = hs.bancada + (num(p.coifaH) || 650), Hc = wallH(w);
        bx(pfi, cfp.x - cfp.L / 2, cfp.x + cfp.L / 2, zc, zc + 90, 0, 500); bx(pfi, cfp.x - 150, cfp.x + 150, zc + 90, Hc, 0, 260);
      }
      /* ---- aéreo ---- */
      var ae = rr.aereo, ha = ae.hs, Da = num(p.aereoP), aruns = [];
      ae.mods.forEach(function (m) {
        if (m.k === 'vao') return;
        var z0 = m.zb != null ? m.zb : m.low ? Math.max(ha.base, m.low) : ha.base, z1 = m.zt || ha.aTop;
        if (m.k === 'sobre') {
          var gs = G(m.opt === 'basc' ? 'Basculante sobre a janela - aéreo' : 'Prateleira sobre a janela - aéreo');
          if (m.opt === 'basc') { bx(api.part(gs, mCaixa), m.a, m.b, z0, z1, 0, Da - 18); fronts(gs, m, z0, z1, Da, 'basc', 1); }
          else { var zp = z0 + Math.max(0, (z1 - z0 - 25) / 2); bx(api.part(gs, mFrente), m.a, m.b, zp, zp + 25, 0, Da); }
          var rs = aruns[aruns.length - 1]; if (rs && Math.abs(rs.b - m.a) < 2) rs.b = m.b; else aruns.push({ a: m.a, b: m.b });
          return;
        }
        if (z1 - z0 < 150) return;
        if (m.k === 'espelho') { var ge2 = G('Espelho'); bx(api.part(ge2, mEsp), m.a, m.b, z0, z1, 0, 6); return; }
        var g = G((m.k === 'cantoB' ? 'Canto L (continuação)' : m.it ? nameOf(m.it) : 'Módulo') + ' - aéreo'), pc = api.part(g, mCaixa);
        bx(pc, m.a, m.b, z0, z1, 0, Da - 18);
        if (m.k === 'cantoA') { fronts(g, { a: m.a, b: m.b - Da, layer: 'aereo' }, z0, z1, Da, 'canto', 1); bx(pc, m.b - Da, m.b, z0, z1, Da - 18, Da); }
        else if (m.k === 'cantoB') fronts(g, { a: m.a, b: m.b, layer: 'aereo' }, z0, z1, Da, 'canto', 1);
        else if (m.k === 'nicho') bx(api.part(g, mInt), m.a + 15, m.b - 15, z0 + 15, z1 - 15, Da - 19, Da - 17);
        else fronts(g, m, z0, z1, Da, m.k, m.it.n);
        if (m.k === 'espelho' || m.zt) return;
        var r = aruns[aruns.length - 1]; if (r && Math.abs(r.b - m.a) < 2) r.b = m.b; else aruns.push({ a: m.a, b: m.b });
      });
      if (ha.fech > 0) aruns.forEach(function (r) { var g = G('Fechamento até o teto', 'Móveis'); bx(api.part(g, mFrente), r.a, r.b, ha.aTop, ha.H, 0, Da); });
      /* ---- armários altos ---- */
      var at = rr.alto, ht = at.hs, Dt = num(p.altoP), truns = [], tz0 = ht.altoZ;
      if (ht.altoTop - tz0 > 300) at.mods.forEach(function (m) {
        if (m.k === 'vao') return;
        var g = G((m.k === 'cantoB' ? 'Canto L (continuação)' : m.it ? nameOf(m.it) : 'Módulo') + ' - ' + ambOf().L.alto.toLowerCase()), pc = api.part(g, mCaixa), tz1 = m.zt || ht.altoTop;
        bx(pc, m.a, m.b, tz0, tz1, 0, Dt - 18);
        if (m.k === 'cantoA') { fronts(g, { a: m.a, b: m.b - Dt, layer: 'alto' }, tz0, tz1, Dt, 'canto', 1); bx(pc, m.b - Dt, m.b, tz0, tz1, Dt - 18, Dt); }
        else if (m.k === 'cantoB') fronts(g, { a: m.a, b: m.b, layer: 'alto' }, tz0, tz1, Dt, 'canto', 1);
        else if (m.k === 'nicho') bx(api.part(g, mInt), m.a + 15, m.b - 15, tz0 + 15, tz1 - 15, Dt - 19, Dt - 17);
        else fronts(g, { a: m.a, b: m.b, layer: 'alto' }, tz0, tz1, Dt, m.k, m.it.n);
        var r = truns[truns.length - 1]; if (r && Math.abs(r.b - m.a) < 2) r.b = m.b; else truns.push({ a: m.a, b: m.b, cont: m.k === 'cantoB' });
      });
      truns.forEach(function (r) {
        if (ht.altoZ > 0) { var gr = G('Rodapé', 'Móveis'); bx(api.part(gr, mCaixa), (r.cont ? r.a - rec : r.a) + (r.cont || r.a < 2 ? 0 : rec), r.b - (r.b > sg.len - 2 ? 0 : rec), 0, ht.altoZ, 0, Dt - rec); }
        if (ht.fech > 0 && ht.altoTop < ht.H) { var gf2 = G('Fechamento até o teto', 'Móveis'); bx(api.part(gf2, mFrente), r.a, r.b, ht.altoTop, ht.H, 0, Dt); }
      });
      /* ---- painéis ---- */
      var pn = rr.painel, H = wallH(w);
      pn.mods.forEach(function (m) {
        if (m.k === 'vao') return;
        var g = G(nameOf(m.it), 'Painéis'), pf = api.part(g, mFrente), Hp = m.it.h ? Math.min(H, m.it.h) : H;
        bx(pf, m.a, m.b, 0, Hp, 0, 15);
        if (m.k === 'ripado') {
          var rp = m.it.ripa, gp = m.it.gap, step = rp + gp, n = Math.max(1, Math.floor((m.b - m.a + gp) / step)), off = (m.b - m.a - (n * step - gp)) / 2;
          for (var i = 0; i < n; i++) { var a = m.a + off + i * step; bx(pf, a, a + rp, 0, Hp, 15, 35); }
        }
      });
    });
  }

  /* ---------- tela do Projetar ---------- */
  function field(label, val, on, ph) {
    var l = el('label', 'rm-f'), i = document.createElement('input');
    l.appendChild(el('span', '', label)); i.type = 'text'; i.inputMode = 'numeric'; i.value = val == null ? '' : val; i.placeholder = ph || 'mm';
    i.addEventListener('input', function () { on(i.value, i); }); l.appendChild(i); return l;
  }
  function chips(list, cur, on, sw) {
    var c = el('div', 'chips');
    list.forEach(function (o) {
      var b = el('button'); b.type = 'button'; b.setAttribute('aria-pressed', cur === o.k ? 'true' : 'false');
      if (sw) { var i = el('i'); i.style.background = o.hex ? (o.wood ? 'linear-gradient(90deg,' + o.hex + ',' + shade(o.hex, .82) + ' 40%,' + o.hex + ' 70%,' + shade(o.hex, .88) + ')' : o.hex) : 'transparent'; b.appendChild(i); }
      b.appendChild(document.createTextNode(o.n));
      b.addEventListener('click', function () { [].forEach.call(c.children, function (x) { x.setAttribute('aria-pressed', 'false'); }); b.setAttribute('aria-pressed', 'true'); on(o.k); });
      c.appendChild(b);
    });
    return c;
  }
  function shade(h, k) { return '#' + [1, 3, 5].map(function (i) { return ('0' + Math.round(parseInt(h.substr(i, 2), 16) * k).toString(16)).slice(-2); }).join(''); }
  var deb = null;
  function later(f) { clearTimeout(deb); deb = setTimeout(f, 350); }
  function render() {
    var b = $('pjBody'), R = RM(), p = P(), st = b.scrollTop; b.textContent = '';
    setTimeout(function () { b.scrollTop = st; }, 0);
    pjBar(b);
    if (DK.cfg) { var dkb = el('div', 'row dk-backrow'); dkb.appendChild(btn('◀ Voltar para o desenho da parede ' + DK.wid, 'primary', dkFromProj)); b.insertBefore(dkb, b.firstChild); }
    var lead = el('p', 'rm-lead', 'Primeiro os padrões do projeto. Depois os móveis de uma parede de cada vez, sempre da esquerda para a direita (pode escrever ou ditar pelo microfone do teclado).'); lead.dataset.st = 'config'; b.appendChild(lead);
    if (!R.paredes.length) { b.appendChild(el('p', 'rm-status bad', 'Primeiro desenhe as paredes em Montar 3D.')); var a0 = el('div', 'rm-add'); a0.appendChild(btn('Ir para Montar 3D', 'primary', function () { close(); window.__openRoom(); })); b.appendChild(a0); return; }
    var c0 = el('div', 'rm-wall'); c0.appendChild(el('h3', '', 'Tipo de ambiente'));
    c0.appendChild(el('p', 'rm-note', 'Escolha o ambiente: os nomes, os exemplos e as medidas padrão mudam para ele. Dá para ajustar tudo depois.'));
    c0.appendChild(chips(Object.keys(AMB).map(function (k) { return { k: k, n: AMB[k].n }; }), p.amb || 'cozinha', function (k) { setAmb(k); save(); render(); }));
    c0.dataset.st = 'config'; b.appendChild(c0);
    var AL = ambOf().L;
    var c1 = el('div', 'rm-wall'); c1.appendChild(el('h3', '', 'Padrões do projeto')); c1.appendChild(el('p', 'rm-note', 'Medidas em mm. L × A × P = largura × altura × profundidade.'));
    var g1 = el('div', 'rm-grid2 pj-wrap');
    g1.appendChild(field('Rodapé (altura)', p.rodape, function (v) { p.rodape = v; upd(); }));
    g1.appendChild(field('Recuo do rodapé', p.recuo, function (v) { p.recuo = v; upd(); }));
    g1.appendChild(field(AL.balcao + ' (altura)', p.balcaoA, function (v) { p.balcaoA = v; upd(); }));
    g1.appendChild(field(AL.balcao + ' (prof.)', p.balcaoP, function (v) { p.balcaoP = v; upd(); }));
    g1.appendChild(field('Suspenso: altura do chão', p.elev, function (v) { p.elev = v; upd(); }, '0 = no chão'));
    g1.appendChild(field('Tampo (espessura)', p.tampo, function (v) { p.tampo = v; upd(); }));
    g1.appendChild(field('Caixaria (espessura)', p.espCaixa, function (v) { p.espCaixa = v; upd(); }, '18'));
    g1.appendChild(field('Frentes (espessura)', p.espFrente, function (v) { p.espFrente = v; upd(); }, '18'));
    g1.appendChild(field('Fundos (espessura)', p.espFundo, function (v) { p.espFundo = v; upd(); }, '6'));
    g1.appendChild(field('Aéreo (prof.)', p.aereoP, function (v) { p.aereoP = v; upd(); }));
    g1.appendChild(field(AL.alto + ' (prof.)', p.altoP, function (v) { p.altoP = v; upd(); }));
    g1.appendChild(field(AL.alto + ' (altura)', p.altoA, function (v) { p.altoA = v; upd(); }, 'até o teto'));
    c1.appendChild(g1);
    c1.appendChild(el('span', 'rm-ang-t', 'Corrediças das gavetas (padrão)'));
    c1.appendChild(chips([{ k: 'tele', n: 'Telescópica' }, { k: 'invis', n: 'Invisível' }], p.corrPad || 'tele', function (k) { p.corrPad = k; upd(); }));
    c1.appendChild(el('p', 'rm-note', 'Fica salvo como o seu padrão. Em cada gaveteiro dá para trocar.'));
    c1.appendChild(el('span', 'rm-ang-t', 'Tampo'));
    var ta = el('div', 'rm-acab'); ta.appendChild(chips(TAMPOS, p.tampoCor, function (k) { p.tampoCor = k; upd(); }, true)); c1.appendChild(ta);
    c1.appendChild(el('span', 'rm-ang-t', 'Aéreo: como definir a altura?'));
    c1.appendChild(chips([{ k: 'dist', n: 'Distância do balcão' }, { k: 'alt', n: 'Altura do aéreo' }], p.modo, function (k) { p.modo = k; save(); render(); }));
    c1.appendChild(el('span', 'rm-ang-t', 'Fechamento até o teto?'));
    c1.appendChild(chips([{ k: 'sim', n: 'Sim' }, { k: 'nao', n: 'Não' }], p.fech, function (k) { p.fech = k; save(); render(); }));
    var g2 = el('div', 'rm-grid2');
    if (p.modo === 'dist') g2.appendChild(field('Balcão → aéreo', p.dist, function (v) { p.dist = v; upd(); }, '650'));
    if (p.modo === 'alt' || p.fech !== 'sim') g2.appendChild(field('Altura do aéreo', p.aereoA, function (v) { p.aereoA = v; upd(); }, '700'));
    if (p.fech === 'sim') g2.appendChild(field('Fechamento (altura)', p.fechA, function (v) { p.fechA = v; upd(); }, '100'));
    c1.appendChild(g2);
    var calc = el('p', 'rm-note pj-calc'); c1.appendChild(calc);
    c1.dataset.st = 'config'; b.appendChild(c1);
    var c5 = el('div', 'rm-wall'); c5.appendChild(el('h3', '', 'Coifa e cooktop')); if (p.amb && p.amb !== 'cozinha') c5.hidden = true;
    c5.appendChild(el('p', 'rm-note', 'Com os móveis prontos: vai ter coifa? Se tiver, o cooktop fica embaixo dela e os aéreos abrem o espaço. Para fogão de piso, use um vão no balcão (botão "+ Vão" em cada parede).'));
    c5.appendChild(chips([{ k: '', n: 'Sem coifa' }].concat(R.paredes.map(function (w) { return { k: w.id, n: 'Parede ' + w.id }; })), p.coifa || '', function (k) { p.coifa = k; p.coifaX = ''; save(); render(); }));
    if (p.coifa) {
      var g5 = el('div', 'rm-grid2 pj-prices');
      c5.appendChild(ladoChips());
      g5.appendChild(posField('Centro da coifa', 'coifaX', wallLen(p.coifa), upd));
      g5.appendChild(field('Coifa: largura', p.coifaL, function (v) { p.coifaL = v; upd(); }, '750'));
      g5.appendChild(field('Altura acima do tampo', p.coifaH, function (v) { p.coifaH = v; upd(); }, '650'));
      c5.appendChild(g5);
      c5.appendChild(el('p', 'rm-note', 'Cooktop: na parede ' + p.coifa + ', embaixo da coifa.'));
    } else {
      c5.appendChild(el('span', 'rm-ang-t', 'Cooktop'));
      var pdCook = R.paredes.filter(function (w) { var g = pedraW(w); return g && g.cook; });
      if (pdCook.length) c5.appendChild(el('p', 'rm-note', 'Parede ' + pdCook.map(function (w) { return w.id; }).join(', ') + ': o cooktop já está no tampo de pedra existente.'));
      c5.appendChild(chips([{ k: '', n: pdCook.length ? 'Nenhum outro' : 'Sem cooktop' }].concat(R.paredes.filter(function (w) { return !pedraW(w); }).map(function (w) { return { k: w.id, n: 'Parede ' + w.id }; })), p.cook || '', function (k) { p.cook = k; p.cookX = ''; save(); render(); }));
      if (p.cook) { c5.appendChild(ladoChips()); var g6 = el('div', 'rm-grid2'); g6.appendChild(posField('Centro do cooktop', 'cookX', wallLen(p.cook), upd)); c5.appendChild(g6); }
    }
    var cookMsg = el('div', 'pj-list'); c5.appendChild(cookMsg); c5.dataset.st = 'eletro'; b.appendChild(c5);
    var c2 = el('div', 'rm-wall'); c2.appendChild(el('h3', '', 'Cores do MDF'));
    c2.appendChild(el('p', 'rm-note', 'Padrões Duratex, com tons aproximados.'));
    c2.appendChild(el('span', 'rm-ang-t', 'Caixas')); c2.appendChild(corPicker(p.caixa, function (k) { p.caixa = k; save(); }));
    c2.appendChild(el('span', 'rm-ang-t', 'Portas e frentes')); c2.appendChild(corPicker(p.portas, function (k) { p.portas = k; save(); }));
    c2.appendChild(el('span', 'rm-ang-t', 'Puxador'));
    c2.appendChild(chips([{ k: 'barra', n: 'Puxador barra' }, { k: 'cava', n: 'Cava 45°' }], p.puxador || 'barra', function (k) { p.puxador = k; upd(); }));
    c2.appendChild(el('p', 'rm-note', 'Cava 45°: rebaixe na borda da frente, sem puxador aparente. No balcão fica em cima; no aéreo, embaixo.'));
    c2.dataset.st = 'config'; b.appendChild(c2);
    var c3 = el('div', 'rm-wall'); c3.appendChild(el('h3', '', 'Cuba')); if (p.amb && p.amb !== 'cozinha' && p.amb !== 'banheiro') c3.hidden = true;
    c3.appendChild(el('p', 'rm-note', 'Em qual parede fica a cuba? Ela é desenhada na pedra, centralizada na parede.'));
    var pdCuba = R.paredes.filter(function (w) { var g = pedraW(w); return g && g.cuba; }), pdPedra = R.paredes.filter(function (w) { return pedraW(w); });
    if (pdCuba.length) c3.appendChild(el('p', 'rm-note', 'Parede ' + pdCuba.map(function (w) { return w.id; }).join(', ') + ': a cuba já está no tampo de pedra existente (cadastrado em Montar ambiente).'));
    c3.appendChild(chips([{ k: '', n: pdCuba.length ? 'Nenhuma outra' : 'Sem cuba' }].concat(R.paredes.filter(function (w) { return pdPedra.indexOf(w) < 0; }).map(function (w) { return { k: w.id, n: 'Parede ' + w.id }; })), pdPedra.some(function (w) { return w.id === p.cuba; }) ? '' : p.cuba || '', function (k) { p.cuba = k; p.cubaX = ''; save(); render(); }));
    var cubaMsg = el('div', 'pj-list');
    if (p.cuba) {
      var cw = null, csg = null; X3().layout().forEach(function (sg) { if (sg.w.id === p.cuba) { cw = sg.w; csg = sg; } });
      if (cw) {
        var g3 = el('div', 'rm-grid2 pj-prices');
        c3.appendChild(ladoChips());
        var fx = posField('Centro da cuba', 'cubaX', csg.len, upd);
        g3.appendChild(fx);
        g3.appendChild(field('Cuba: largura', p.cubaL, function (v) { p.cubaL = v; upd(); }, '500'));
        g3.appendChild(field('Cuba: profundidade', p.cubaP, function (v) { p.cubaP = v; upd(); }, '400'));
        c3.appendChild(g3);
        var jan = (cw.aberturas || []).filter(function (a) { return a.tipo !== 'porta'; })[0];
        if (jan) { var ar = el('div', 'rm-add'); ar.appendChild(btn('Centralizar na janela', '', function () { p.cubaX = String(Math.round(num(jan.esquerda) + num(jan.largura) / 2)); save(); render(); })); c3.appendChild(ar); }
        if (p.tampoCor === 'sem') cubaMsg.appendChild(el('p', 'rm-note bad', 'Sem tampo não tem onde colocar a cuba. Escolha um tampo.'));
      }
    }
    c3.appendChild(cubaMsg); c3.dataset.st = 'config'; b.appendChild(c3);
    var c6 = el('div', 'rm-wall'); c6.appendChild(el('h3', '', 'Textura das paredes'));
    c6.appendChild(el('p', 'rm-note', 'Para ficar mais real: tire uma foto de perto do revestimento da parede (azulejo, papel, tijolinho, concreto) e ela vira a textura daquela parede no 3D. Fotografe de frente, com boa luz.'));
    if (!p.texP) p.texP = {};
    R.paredes.forEach(function (w) {
      var t = p.texP[w.id] || {}, row = el('div', 'pj-tex'), hd = el('div', 'pj-tex-h');
      hd.appendChild(el('b', '', 'Parede ' + w.id));
      if (t.img) { var im = document.createElement('img'); im.src = t.img; im.alt = 'Textura da parede ' + w.id; hd.appendChild(im); }
      row.appendChild(hd);
      row.appendChild(chips([{ k: 'cor', n: 'Cor das fotos' }, { k: 'foto', n: 'Textura por foto' }], t.on ? 'foto' : 'cor', function (k) {
        if (k === 'foto') { if (t.img) { t.on = true; p.texP[w.id] = t; save(); render(); } else pickTex(w.id); }
        else { if (p.texP[w.id]) p.texP[w.id].on = false; save(); render(); }
      }));
      if (t.on && t.img) {
        var g7 = el('div', 'rm-grid2 pj-prices');
        g7.appendChild(field('Largura real do trecho da foto (mm)', t.mm || '', function (v) { t.mm = v; upd(); }, '1000'));
        row.appendChild(g7);
        var rr7 = el('div', 'rm-add'); rr7.appendChild(btn('Trocar foto', '', function () { pickTex(w.id); })); row.appendChild(rr7);
      }
      c6.appendChild(row);
    });
    c6.dataset.st = 'none'; b.appendChild(c6);
    var c4 = el('div', 'rm-wall'); c4.id = 'pjPrecos'; c4.appendChild(el('h3', '', 'Preços e orçamento'));
    if (!p.precos) {
      c4.appendChild(el('p', 'rm-note', 'Quer cadastrar seus preços? Com eles, o app soma o valor dos módulos enquanto você projeta e mostra o orçamento no final.'));
      var ra = el('div', 'rm-add'); ra.appendChild(btn('Sim, cadastrar preços', 'primary', function () { p.precos = { on: true }; save(); render(); })); ra.appendChild(btn('Agora não', '', function () { p.precos = { on: false }; save(); render(); })); c4.appendChild(ra);
    } else if (!p.precos.on) {
      c4.appendChild(el('p', 'rm-note', 'Sem preços: o projeto fica só com o desenho.'));
      var rb = el('div', 'rm-add'); rb.appendChild(btn('Cadastrar preços', '', function () { p.precos.on = true; save(); render(); })); c4.appendChild(rb);
    } else {
      c4.appendChild(el('span', 'rm-ang-t', 'Como calcular os móveis'));
      c4.appendChild(chips([{ k: 'm3', n: 'Rápido (por m³)' }, { k: 'pecas', n: 'Por peças (planilha)' }], p.calcModo === 'pecas' ? 'pecas' : 'm3', function (k) { p.calcModo = k; save(); render(); }));
      if (p.calcModo === 'pecas') {
        c4.appendChild(el('p', 'rm-note', 'Cada balcão e aéreo é calculado peça por peça, com as fórmulas da planilha Cozinhas 2.7: chapa por m², fita por metro, ferragens e mão de obra. O que não tem aba na planilha (armários altos, painéis, mesa) continua pelo m³ ou m².'));
        var rpc = el('div', 'rm-add'); rpc.appendChild(btn('Preços das chapas, fitas e ferragens', 'primary', function () { openPc('mat'); })); rpc.appendChild(btn('Regras de construção', '', function () { openPc('cons'); })); c4.appendChild(rpc);
      }
      c4.appendChild(el('p', 'rm-note', 'Em reais. Móvel por m³ (largura × altura × profundidade de cada módulo), tampo por metro linear, ripado e painel por m² (largura × altura).'));
      var g4 = el('div', 'rm-grid2 pj-prices'), pc0 = p.precos;
      PRECOS.forEach(function (k) { var f4 = field(k[1], p.precos[k[0]], function (v) { p.precos[k[0]] = v; upd(); }, 'R$'); f4.querySelector('input').inputMode = 'decimal'; g4.appendChild(f4); });
      c4.appendChild(g4);
      c4.appendChild(el('span', 'rm-ang-t', 'Margem de venda'));
      c4.appendChild(el('p', 'rm-note', 'Quanto a mais você cobra sobre os seus preços. 100% dobra o valor; 200% triplica.'));
      var g8 = el('div', 'rm-grid2 pj-prices'), fm = field('Margem (%)', pc0.margem, function (v) { pc0.margem = v; upd(); }, '0'); fm.querySelector('input').inputMode = 'decimal'; g8.appendChild(fm); c4.appendChild(g8);
      c4.appendChild(el('span', 'rm-ang-t', 'Dados do PDF para o cliente'));
      var g9 = el('div', 'rm-grid2 pj-prices');
      g9.appendChild(field('Nome da empresa', pc0.empresa, function (v) { pc0.empresa = v; save(); }, 'Ex.: Marcenaria Silva'));
      var ft = field('Telefone / celular', pc0.telefone, function (v) { pc0.telefone = v; save(); }, '(00) 00000-0000'); ft.querySelector('input').inputMode = 'tel'; g9.appendChild(ft);
      g9.appendChild(field('Prazo de entrega (dias)', pc0.prazo, function (v) { pc0.prazo = v; save(); }, 'Ex.: 30'));
      g9.appendChild(field('Validade da proposta (dias)', pc0.validade, function (v) { pc0.validade = v; save(); }, 'Ex.: 15'));
      var ln2 = el('label', 'rm-f'), tn = document.createElement('textarea'); ln2.appendChild(el('span', '', 'Não incluso (sai na proposta)')); tn.className = 'pj-ta'; tn.rows = 2; tn.value = pc0.naoIncl || ''; tn.placeholder = 'Eletrodomésticos, instalações elétricas e hidráulicas e serviços de obra (pintura, gesso, revestimentos).'; tn.addEventListener('input', function () { pc0.naoIncl = tn.value; save(); }); ln2.appendChild(tn); g9.appendChild(ln2);
      var lc = el('label', 'rm-f'), tc = document.createElement('textarea'); lc.appendChild(el('span', '', 'Condições de pagamento')); tc.className = 'pj-ta'; tc.rows = 3; tc.value = pc0.condicoes || ''; tc.placeholder = 'Ex.: Entrada de 50% e saldo na entrega. Ou em até 10x no cartão.'; tc.addEventListener('input', function () { pc0.condicoes = tc.value; save(); }); lc.appendChild(tc); g9.appendChild(lc);
      c4.appendChild(g9);
      var live = el('p', 'rm-note pj-calc'); live.id = 'pjLive'; c4.appendChild(live);
      var rc = el('div', 'rm-add'); rc.appendChild(btn('Não usar preços', '', function () { p.precos.on = false; save(); render(); })); c4.appendChild(rc);
    }
    c4.dataset.st = 'config'; b.appendChild(c4);
    var S = solve(), boxes = {};
    S.segs.forEach(function (sg) {
      var w = sg.w, q = pw(w), c = el('div', 'rm-wall'), h = el('h3');
      h.appendChild(el('b', '', w.id)); h.appendChild(el('span', '', 'Parede ' + w.id)); h.appendChild(el('small', '', Math.round(sg.len) + ' mm')); c.appendChild(h);
      var ops = (w.aberturas || []).map(function (a) { return (a.tipo === 'porta' ? 'Porta' : 'Janela') + ' a ' + Math.round(num(a.esquerda)) + ' da esq. (' + Math.round(num(a.largura)) + ' de largura)'; });
      if (ops.length) c.appendChild(el('p', 'rm-note', ops.join(' · ')));
      var pgw = pedraW(w);
      if (pgw) c.appendChild(el('p', 'rm-note', 'Tampo de pedra existente (' + pgw.nome + ') de ' + Math.round(pgw.a) + ' a ' + Math.round(pgw.b) + ': os balcões vão até ' + Math.round(pgw.z0) + ' do chão (pedra a ' + Math.round(pgw.top) + ' − ' + Math.round(pgw.esp) + ' de espessura). O app não faz tampo neste trecho.' + (pgw.cuba ? ' Embaixo da cuba: só portas.' : '') + (pgw.cook ? ' Embaixo do cooktop: portas ou gaveteiro com a 1ª gaveta rebaixada.' : '')));
      var EGw = estrW(w); if (EGw.length) c.appendChild(el('p', 'rm-note', EGw.map(function (e) { return e.nm + ' (' + Math.round(e.x0) + ' → ' + Math.round(e.x1) + ')'; }).join(' · ')));
      var AX = ambOf(); [['balcao', AX.L.balcao, AX.ex.balcao], ['aereo', AX.L.aereo, AX.ex.aereo], ['alto', AX.L.alto, AX.ex.alto], ['painel', AX.L.painel, AX.ex.painel]].forEach(function (L) {
        var box = el('div', 'pj-layer'), lab = el('label', 'rm-f'), ta2 = document.createElement('textarea');
        lab.appendChild(el('span', '', L[1])); ta2.rows = 2; ta2.value = q[L[0]] || ''; ta2.placeholder = L[2]; ta2.className = 'pj-ta'; ta2.setAttribute('aria-label', L[1]);
        lab.appendChild(ta2); box.appendChild(lab);
        if (L[0] !== 'painel') {
          var car = -1; ta2.addEventListener('blur', function () { car = ta2.selectionStart; });
          var vr = el('div', 'rm-add pj-vao'), vf = null;
          vr.appendChild(btn('+ Vão (espaço vazio)', '', function () {
            if (vf) { vf.remove(); vf = null; return; }
            vf = el('div', 'pj-win'); var vw = '', vt = 'livre';
            vf.appendChild(el('p', 'rm-note', 'Espaço sem móvel entre dois módulos: fogão de piso, geladeira, lava-louças… Entra onde o cursor estava no texto (ou no fim).'));
            vf.appendChild(chips([{ k: 'livre', n: 'Livre' }, { k: 'fogão', n: 'Fogão de piso' }, { k: 'geladeira', n: 'Geladeira' }, { k: 'lava-louças', n: 'Lava-louças' }], vt, function (k) { vt = k; }));
            var gv = el('div', 'rm-grid2'); gv.appendChild(field('Largura do vão', '', function (v) { vw = v; }, '600')); vf.appendChild(gv);
            var ok = el('div', 'rm-add'); ok.appendChild(btn('Inserir vão', 'primary', function () {
              var wv = num(vw) || 600, tok = 'vão ' + (vt === 'livre' ? '' : vt + ' ') + Math.round(wv), t = ta2.value, at = car >= 0 && car <= t.length ? car : t.length;
              var pre = t.slice(0, at).replace(/\s+$/, ''), cut = pre === '' || /,$/.test(pre) ? (pre === '' ? 0 : pre.length - 1) : t.indexOf(',', at); if (cut < 0) cut = t.length; var antes = t.slice(0, cut).replace(/\s+$/, ''), depois = t.slice(cut).replace(/^,\s*/, '');
              ta2.value = (antes ? antes + ', ' : '') + tok + (depois ? ', ' + depois : ''); q[L[0]] = ta2.value; save(); vf.remove(); vf = null; refresh(); toast('Vão de ' + Math.round(wv) + ' mm inserido.');
            })); vf.appendChild(ok); vr.after(vf);
          }));
          box.appendChild(vr);
        }
        var list = el('div', 'pj-list'); box.appendChild(list);
        ta2.addEventListener('input', function () { q[L[0]] = ta2.value; save(); later(function () { refresh(); }); });
        boxes[w.id + L[0]] = list; c.appendChild(box);
      });
      c.dataset.st = 'w:' + w.id; b.appendChild(c);
    });
    var fin = el('div', 'rm-wall'); fin.dataset.st = 'final'; fin.appendChild(el('h3', '', 'Finalizar')); fin.appendChild(el('p', 'rm-note', 'Veja em 3D, gere a imagem para a IA, o orçamento e o PDF, e envie tudo junto num .zip.')); b.appendChild(fin);
    var act = el('div', 'rm-add'); act.dataset.st = 'final'; act.appendChild(btn('Ver em 3D e gerar imagem', 'primary rm-wide', openView)); b.appendChild(act);
    var actPc = el('div', 'rm-add'); actPc.dataset.st = 'final'; actPc.appendChild(btn('Lista de corte e material', 'rm-wide', function () { openPc('pecas'); })); b.appendChild(actPc);
    var revA = revAtual(), revL = revList(), revAp = revAprov();
    var actRv = el('div', 'rm-add'); actRv.dataset.st = 'final'; actRv.appendChild(btn('Revisões do projeto' + (revA ? ' · Rev. ' + revA.id + (revA.aprovada ? ' aprovada' : '') : revL.length ? ' · mudou desde a ' + revL[revL.length - 1].id : ''), 'rm-wide', openRevs)); b.appendChild(actRv);
    if (P().conf) { var cfn = el('p', 'rm-note' + (confOk() ? '' : ' bad'), confOk() ? 'Conferência final feita em ' + dataBR(P().conf.em) + ' por ' + P().conf.por + '.' : 'O projeto mudou depois da conferência final de ' + dataBR(P().conf.em) + '. Ela será pedida de novo ao produzir.'); cfn.dataset.st = 'final'; b.appendChild(cfn); }
    var actDt = el('div', 'rm-add'); actDt.dataset.st = 'final'; actDt.appendChild(btn('Detalhamento de montagem (PDF)', 'rm-wide', detBaixar)); b.appendChild(actDt);
    var actV = el('div', 'rm-add'); actV.dataset.st = 'final'; actV.appendChild(btn(P().venda && P().venda.entrega ? 'Venda fechada · refazer contrato' : 'Fechar venda', 'primary rm-wide', function () { fecharVenda(); })); actV.appendChild(btn('Agenda de entregas', 'rm-wide', openAgenda)); b.appendChild(actV);
    if (p.precos && p.precos.on) { var act3 = el('div', 'rm-add'); act3.dataset.st = 'final'; act3.appendChild(btn('Ver orçamento e gerar PDF', 'rm-wide', openOrc)); b.appendChild(act3); }
    var act2 = el('div', 'rm-add'); act2.dataset.st = 'final'; act2.appendChild(btn('Baixar .dae com os móveis', 'rm-wide', function () { X3().doExport({ proj: true }); })); b.appendChild(act2);
    var act4 = el('div', 'rm-add'); act4.dataset.st = 'final'; act4.appendChild(btn('Enviar projeto (.zip)', 'rm-wide', function () { window.__masEnviar(); })); b.appendChild(act4);
    var act5 = el('div', 'rm-add'); act5.dataset.st = 'final'; act5.appendChild(btn('Salvar projeto', 'rm-wide', function () { window.__masLibSave(function () { toast('Projeto salvo em Meus projetos.'); }); })); act5.appendChild(btn('Meus projetos', 'rm-wide', function () { window.__openLib(); })); b.appendChild(act5);
    pjApply(b);
    function upd() { save(); later(refresh); }
    function refresh() {
      var hs = heights(wallH(R.paredes[0]));
      calc.textContent = AL.balcao + ': ' + (hs.elev > 0 ? 'suspenso a ' + Math.round(hs.elev) + ' do chão' : 'rodapé ' + Math.round(hs.rodH)) + ' + caixa ' + Math.round(hs.top - hs.rod) + (hs.bancada > hs.top ? ' + tampo ' + Math.round(hs.bancada - hs.top) : '') + ' = ' + Math.round(hs.bancada) + ' do chão. Aéreo: ' + Math.round(hs.base) + ' → ' + Math.round(hs.aTop) + ' (altura ' + Math.round(hs.aH) + '), ' + Math.round(hs.dist) + ' acima do tampo' + (hs.fech ? ', fechamento de ' + Math.round(hs.fech) + ' até o teto' : '') + '. ' + AL.alto + ': ' + Math.round(hs.altoZ) + ' → ' + Math.round(hs.altoTop) + '.';
      calc.classList.toggle('bad', hs.aH < 200 || (hs.dist < 450 && (p.amb || 'cozinha') === 'cozinha'));
      if (hs.dist < 450 && (p.amb || 'cozinha') === 'cozinha') calc.textContent += ' Atenção: o aéreo ficou muito perto do tampo (ideal 650 a 700).';
      var S2 = solve();
      if ($('pjLive')) { var o2 = orcamento(); $('pjLive').textContent = 'Custo até agora: ' + brl(o2.tot) + ' · venda com margem: ' + brl(o2.tot * mg()) + ' (' + nf(o2.sum.m3, 3) + ' m³ de móveis' + (o2.sum.ml ? ', ' + nf(o2.sum.ml, 2) + ' m de tampo' : '') + (o2.sum.m2 ? ', ' + nf(o2.sum.m2, 2) + ' m² de painel' : '') + ').'; }
      cookMsg.textContent = '';
      var ckp = cookPos(p);
      if (ckp && S2.res[ckp.w]) {
        var umods = S2.res[ckp.w].balcao.mods.filter(function (m) { return m.a < ckp.x + 295 && m.b > ckp.x - 295; });
        if (!umods.length || umods.some(function (m) { return m.k === 'vao'; })) cookMsg.appendChild(el('p', 'rm-note bad', 'O cooktop ficou fora do balcão da parede ' + ckp.w + '.'));
        if (p.tampoCor === 'sem') cookMsg.appendChild(el('p', 'rm-note bad', 'Sem tampo não tem onde colocar o cooktop.'));
        if (p.cuba === ckp.w && Math.abs(cubaCenter(null, { len: wallLen(p.cuba) }, p) - ckp.x) < 295 + (num(p.cubaL) || 500) / 2 + 100) cookMsg.appendChild(el('p', 'rm-note bad', 'O cooktop ficou colado na cuba. Afaste os dois.'));
      }
      pedraAltAsk(S2);
      if (p.cuba && S2.res[p.cuba]) {
        [].slice.call(cubaMsg.querySelectorAll('.cw')).forEach(function (e) { e.remove(); });
        var csg2 = S2.res[p.cuba].balcao.sg, cc = cubaCenter(csg2.w, csg2, p), hl = (num(p.cubaL) || 500) / 2, under = S2.res[p.cuba].balcao.mods.filter(function (m) { return m.a < cc + hl && m.b > cc - hl; });
        var cmsg = function (t, bad) { cubaMsg.appendChild(el('p', 'rm-note cw' + (bad ? ' bad' : ''), t)); };
        if (!under.length || under.some(function (m) { return m.k === 'vao'; })) cmsg('A cuba ficou fora do balcão. Ajuste o centro ou o balcão da parede ' + p.cuba + '.', true);
        else if (under.some(function (m) { return m.k === 'gavetas'; })) cmsg('A cuba ficou sobre um gaveteiro. O ideal é um módulo de portas embaixo.', true);
        else if (under.length > 1) cmsg('A cuba ficou sobre a divisão de dois módulos.', true);
        else cmsg('Cuba com o centro a ' + Math.round(posRef() === 'd' ? csg2.len - cc : cc) + ' da ' + (posRef() === 'd' ? 'direita' : 'esquerda') + ', sobre ' + nameOf(under[0].it || { k: 'canto' }) + '.');
      }
      S2.segs.forEach(function (sg) {
        var w = sg.w, q = pw(w);
        ['balcao', 'aereo', 'alto', 'painel'].forEach(function (layer) {
          var list = boxes[w.id + layer], r = S2.res[w.id][layer]; if (!list) return; list.textContent = '';
          var all = parseItems(q[layer], layer).items;
          if (all.length) {
            var hint = all.some(function (it) { return !it.w; }) ? 'Dividir proporcional? Deixe em branco o que divide; digite só a medida que for fixa.' : '';
            if (hint) list.appendChild(el('p', 'rm-note', hint));
          }
          var cont = r.mods.filter(function (m) { return m.k === 'cantoB'; })[0];
          if (cont) list.appendChild(el('p', 'rm-note', 'Começa com a continuação do canto L (' + Math.round(cont.b) + ' mm).'));
          var fx = q.fix[layer];
          all.forEach(function (it, i) {
            var row = el('div', 'rm-line'), nm = el('span', 'pj-nm', (i + 1) + '. ' + nameOf(it)), inp = document.createElement('input');
            inp.className = 'rm-in'; inp.type = 'text'; inp.inputMode = 'numeric'; inp.setAttribute('aria-label', 'Largura de ' + nameOf(it));
            var calcW = 0; r.mods.forEach(function (m) { if (m.it && m.it.i === i) calcW = m.b - m.a; });
            if (it.k === 'canto') calcW = r.cL ? r.cL.TL : r.canto || 0;
            var typed = fx && num(fx.w[i]) > 0;
            inp.value = typed ? fx.w[i] : ''; inp.placeholder = (it.w ? '' : '≈ ') + Math.round(calcW || it.w || 0);
            if (!typed && !it.w) inp.classList.add('est');
            inp.addEventListener('input', function () { var f = q.fix[layer]; if (f) { f.w[i] = inp.value; save(); later(refresh); } });
            row.appendChild(nm);
            if (it.k === 'gavetas') { var ct = corrOf(q, layer, i, it), cb2 = btn(ct === 'invis' ? 'Invisível' : 'Telescópica', 'pj-corr', function () { var f = q.fix[layer]; if (!f.corr) f.corr = {}; f.corr[i] = corrOf(q, layer, i, it) === 'invis' ? 'tele' : 'invis'; save(); refresh(); }); cb2.setAttribute('aria-label', 'Corrediça: ' + cb2.textContent + '. Toque para trocar'); row.appendChild(cb2); }
            row.appendChild(inp); row.appendChild(el('small', 'pj-u', 'mm')); list.appendChild(row);
            if (it.k === 'canto' && layer === 'balcao' && r.cL) {
              var cfg = r.cL, cq = q.cantoL || (q.cantoL = {}), cbx = el('div', 'pj-win'), cg = el('div', 'rm-grid2'), Hc = Math.round(r.hs.top - r.hs.rod), pdv = el('p', 'rm-note pj-cport');
              var portas = function () {
                var f1 = q.fix[layer], tl = f1 && num(f1.w[i]) > 0 ? num(f1.w[i]) : it.w, c2 = cantoCfg(cq, tl, num(P().balcaoP)), pe = Math.round(c2.TL - c2.DR - 7), pd = Math.round(c2.TR - c2.DL - 24), hp = Hc - 6;
                var av = [pe, pd].some(function (v) { return v < 200; }) ? ' Atenção: porta estreita demais (menos de 200 mm).' : [pe, pd].some(function (v) { return v > 600; }) ? ' Atenção: porta larga demais (mais de 600 mm).' : '';
                pdv.textContent = 'Portas: esquerda ' + pe + ' × ' + hp + ' · direita ' + pd + ' × ' + hp + ' mm (largura × altura).' + av; pdv.classList.toggle('bad', !!av);
              };
              var sv = function (k) { return function (v) { cq[k] = v; portas(); save(); later(refresh); }; };
              inp.addEventListener('input', portas);
              cbx.appendChild(el('span', 'rm-ang-t', 'Canto L: medidas'));
              cbx.appendChild(el('p', 'rm-note', 'A medida acima é o total na parede ' + w.id + ' (sem o fundo). Ocupa ' + Math.round(cfg.occA) + ' mm nela. Por padrão, as profundidades seguem os outros balcões e o total é profundidade + 518.'));
              var sgL = X3().layout(), nxW = ''; sgL.forEach(function (sg2, k2) { if (sg2.w === w && sgL[k2 + 1]) nxW = sgL[k2 + 1].w.id; });
              cg.appendChild(field('Total na parede ' + (nxW || 'seguinte'), cq.tr || '', sv('tr'), String(Math.round(cfg.TR))));
              cg.appendChild(field('Prof. esquerda', cq.dl || '', sv('dl'), String(Math.round(cfg.DL))));
              cg.appendChild(field('Prof. direita', cq.dr || '', sv('dr'), String(Math.round(cfg.DR))));
              cbx.appendChild(cg); cbx.appendChild(pdv); portas();
              cbx.appendChild(el('span', 'rm-ang-t', 'Fundo do lado direito'));
              cbx.appendChild(chips([{ k: 'sob', n: 'Sobreposto' }, { k: 'reb', n: 'Rebaixado' }], cq.fundo === 'reb' ? 'reb' : 'sob', function (k) { cq.fundo = k; save(); refresh(); }));
              cbx.appendChild(el('p', 'rm-note', 'Fundo de 18 recuado 20 mm na parede da esquerda. Portas com 2 dobradiças 175° cada; puxador só na porta da direita.'));
              list.appendChild(cbx);
            }
          });
          if (pjCur() === 'w:' + w.id && all.length) { hitNote(list, w, q, layer, r); checkHits(w, q, layer, r); vigaAsk(w, q, layer, r); }
          if ((layer === 'aereo' || layer === 'alto') && all.length) estrW(w).forEach(function (e) {
            var tp0 = layer === 'aereo' ? r.hs.aTop : r.hs.altoTop, bv;
            if (e.t === 'vigaT' && e.fundo < tp0 - 1) {
              bv = el('div', 'pj-win'); bv.appendChild(el('span', 'rm-ang-t', 'Viga atravessando (' + Math.round(e.x0) + ' → ' + Math.round(e.x1) + ')'));
              bv.appendChild(chips([{ k: 'div', n: 'Dividir o móvel' }, { k: 'rec', n: 'Ignorar a viga (encaixe)' }], (q.vigaT || {})[e.i] || '', function (k) { q.vigaT = q.vigaT || {}; q.vigaT[e.i] = k; save(); refresh(); }));
              list.appendChild(bv);
            } else if (e.t === 'viga' && e.fundo < tp0 - 1 && r.mods.some(function (m) { return m.k !== 'vao' && m.a < e.x1 - 1 && m.b > e.x0 + 1; })) {
              bv = el('div', 'pj-win'); bv.appendChild(el('span', 'rm-ang-t', 'Viga junto à parede (fundo a ' + Math.round(e.fundo) + ')'));
              bv.appendChild(chips([{ k: 'um', n: 'Parar no fundo da viga' }, { k: 'ign', n: 'Ignorar a viga (encaixe)' }], (q.vigaOpt || {})[layer + e.i] === 'ign' ? 'ign' : 'um', function (k) { q.vigaOpt = q.vigaOpt || {}; q.vigaOpt[layer + e.i] = k; save(); refresh(); }));
              list.appendChild(bv);
            }
          });
          if (layer === 'aereo' && all.length) (r.wins || []).forEach(function (wn) {
            var bx2 = el('div', 'pj-win'); bx2.appendChild(el('span', 'rm-ang-t', 'Acima da ' + wn.nm + ' (' + Math.max(0, Math.round(wn.free)) + ' mm livres)'));
            bx2.appendChild(chips([{ k: 'nada', n: 'Nada' }, { k: 'prat', n: 'Prateleira' }, { k: 'basc', n: 'Basculante' }], wn.opt, function (k) { if (!q.janela) q.janela = {}; q.janela[wn.tag] = k; save(); refresh(); }));
            list.appendChild(bx2);
          });
          (all.length ? r.notes : []).concat(r.warn).forEach(function (t) { list.appendChild(el('p', 'rm-note' + (/não|Sobra|Passa|Atenção|precisa|abaixo/i.test(t) ? ' bad' : ''), t)); });
        });
      });
    }
    curRefresh = refresh; refresh();
  }
  function pjSteps() { var a = P().amb; return ['config'].concat(RM().paredes.map(function (w) { return 'w:' + w.id; })).concat(!a || a === 'cozinha' ? ['eletro'] : []).concat(['final']); }
  function pjCur() { var p = P(), L = pjSteps(); if (L.indexOf(p.pjStep) < 0) p.pjStep = 'config'; return p.pjStep; }
  function pjGo(st) { P().pjStep = st; save(); render(); $('pjBody').scrollTop = 0; }
  function pjPrev() { if (DK.cfg) { dkFromProj(); return; } var L = pjSteps(), i = L.indexOf(pjCur()); if (i > 0) pjGo(L[i - 1]); else { $('proj').hidden = true; window.__openRoomStep('acab'); } }
  function pjBar(b) {
    var bar = el('div', 'wz-bar'), cur = pjCur();
    bar.appendChild(btn('Ambiente', 'wz-chip', function () { $('proj').hidden = true; window.__openRoomStep('acab'); }));
    pjSteps().forEach(function (st) {
      var nm = st === 'config' ? 'Configurar' : st === 'final' ? 'Finalizar' : st === 'eletro' ? 'Coifa e cooktop' : st.slice(2), bt = btn(nm, 'wz-chip' + (st === cur ? ' on' : '') + (st.indexOf('w:') === 0 && P().paredes[st.slice(2)] && P().paredes[st.slice(2)].ok ? ' ok' : ''), function () { pjGo(st); });
      if (st.indexOf('w:') === 0) bt.setAttribute('aria-label', 'Móveis da parede ' + st.slice(2));
      bar.appendChild(bt);
    });
    bar.appendChild(btn('Arrastar módulos', 'wz-chip wz-plan', function () { var c = pjCur(); dkOpen(c.indexOf('w:') === 0 ? c.slice(2) : null); }));
    bar.appendChild(btn('Ver planta', 'wz-chip wz-plan', function () { window.__masPlanSheet(); }));
    b.appendChild(bar);
  }
  function pjApply(b) {
    var cur = pjCur();
    [].forEach.call(b.children, function (e) { if (e.dataset && e.dataset.st) e.hidden = e.dataset.st !== cur; });
    var L = pjSteps(), i = L.indexOf(cur), nx = L[i + 1], r = el('div', 'wz-nav');
    r.appendChild(btn('Voltar', '', pjPrev));
    if (nx) r.appendChild(btn(cur === 'config' ? 'Próximo: parede ' + nx.slice(2) : cur === 'eletro' ? 'Próximo: finalizar' : nx.indexOf('w:') === 0 ? 'Salvar parede ' + cur.slice(2) + ' e ir para a ' + nx.slice(2) : nx === 'eletro' ? 'Salvar parede ' + cur.slice(2) + ' e ir para coifa e cooktop' : 'Salvar parede ' + cur.slice(2) + ' e finalizar', 'primary', function () {
      if (cur.indexOf('w:') === 0) { pw({ id: cur.slice(2) }).ok = true; save(); }
      pjGo(nx);
    }));
    b.appendChild(r);
  }
  function open() {
    var R = RM(); if (!R) return;
    if (window.__masEnter) window.__masEnter();
    if (R.wz) { R.wz.mode = 'proj'; R.wz.step = 'acab'; }
    $('proj').hidden = false; render(); $('pjBody').scrollTop = 0;
  }
  function close() { $('proj').hidden = true; if (!$('room').hidden && window.__openRoom) window.__openRoom(); }

  /* ---------- visor 3D (WebGL) ---------- */
  var V = null;
  var V_ROOM = false, V_WALL = null, V_TOP = false;
  function openView() {
    $('pjView').hidden = false; $('pvOrcRow').hidden = V_ROOM || !(P().precos && P().precos.on);
    $('pjView').classList.toggle('pv-room', V_ROOM || V_TOP); $('pvSnap').hidden = V_ROOM;
    $('pjView').querySelector('h2').textContent = V_ROOM ? 'Ambiente em 3D' : 'Projeto em 3D';
    try { buildView(); } catch (e) { $('pjView').hidden = true; toast('Este aparelho não conseguiu abrir o 3D aqui. Use Baixar .dae.'); if (window.console) console.error(e); }
  }
  function sh(gl, type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  function buildView() {
    var cv = $('pjCv'), gl = V && V.gl;
    if (!gl) {
      gl = cv.getContext('webgl', { antialias: true, preserveDrawingBuffer: true }) || cv.getContext('experimental-webgl', { preserveDrawingBuffer: true });
      if (!gl) throw new Error('sem webgl');
      var pr = gl.createProgram();
      gl.attachShader(pr, sh(gl, gl.VERTEX_SHADER, 'attribute vec3 p;attribute vec3 n;attribute vec2 t;uniform mat4 M;varying vec3 vn;varying vec2 vt;varying vec3 vp;void main(){vn=n;vt=t;vp=p;gl_Position=M*vec4(p,1.0);}'));
      gl.attachShader(pr, sh(gl, gl.FRAGMENT_SHADER, 'precision mediump float;varying vec3 vn;varying vec2 vt;varying vec3 vp;uniform vec4 C;uniform float T;uniform sampler2D S;uniform vec3 E;void main(){vec3 n=normalize(vn);vec3 l1=normalize(vec3(.35,-.55,.75));vec3 l2=normalize(vec3(-.6,.4,.5));float d=.50+.38*max(dot(n,l1),0.0)+.18*max(dot(n,l2),0.0)+.06*n.z;vec3 base=T>.5?texture2D(S,vt).rgb:C.rgb;float ao=clamp(.82+vp.z/9000.0,.82,1.0);gl_FragColor=vec4(base*d*ao,C.a);}'));
      gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
      V = { gl: gl, pr: pr, yaw: -2.2, pitch: .62, dist: 0, tex: {}, cv: cv };
      bindOrbit(cv);
    }
    var sc = X3().buildDae({ proj: !V_ROOM, scene: true });
    V.sc = sc; V.draws = [];
    var bb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    sc.geoms.forEach(function (g) {
      var m = /parede ([A-Z]+)\)?$/.exec(g.name), wid = g.group === 'Paredes' ? g.name.replace('Parede ', '') : (m && /Janelas|Portas|Pontos|Canos/.test(g.group) ? m[1] : null);
      g.parts.forEach(function (pt) {
        if (!pt.v.length) return;
        var pos = new Float32Array(pt.v.length * 3), nor = new Float32Array(pt.v.length * 3), uv = new Float32Array(pt.v.length * 2);
        for (var i = 0; i < pt.v.length; i += 3) {
          var a = pt.v[i], b2 = pt.v[i + 1], c = pt.v[i + 2], u1 = [b2[0] - a[0], b2[1] - a[1], b2[2] - a[2]], u2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          var nn = [u1[1] * u2[2] - u1[2] * u2[1], u1[2] * u2[0] - u1[0] * u2[2], u1[0] * u2[1] - u1[1] * u2[0]], ln = Math.sqrt(nn[0] * nn[0] + nn[1] * nn[1] + nn[2] * nn[2]) || 1;
          for (var k = 0; k < 3; k++) { var q = pt.v[i + k]; pos.set(q, (i + k) * 3); nor.set([nn[0] / ln, nn[1] / ln, nn[2] / ln], (i + k) * 3); if (pt.uv) uv.set(pt.uv[i + k], (i + k) * 2); for (var e = 0; e < 3; e++) { bb[e] = Math.min(bb[e], q[e]); bb[e + 3] = Math.max(bb[e + 3], q[e]); } }
        }
        var mk = function (arr) { var bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); return bf; };
        var mt = pt.mat, col = [1, 3, 5].map(function (j) { return parseInt((mt.hex || '#c8c8c8').substr(j, 2), 16) / 255; });
        V.draws.push({ p: mk(pos), n: mk(nor), t: mk(uv), cnt: pt.v.length, col: col, a: mt.alpha || 1, tex: mt.tex && pt.uv ? mt.tex : null, wid: wid });
        if (mt.tex && pt.uv) loadTex(mt.tex);
      });
    });
    V.c = [(bb[0] + bb[3]) / 2, (bb[1] + bb[4]) / 2, Math.min(1100, (bb[2] + bb[5]) / 2)];
    V.r = Math.max(bb[3] - bb[0], bb[4] - bb[1], 2400);
    if (!V.dist) V.dist = V.r * 2.1;
    V.walls = {}; var sn = [0, 0], lg = null; sc.segs.forEach(function (sg) { V.walls[sg.w.id] = { m: [(sg.a[0] + sg.b[0]) / 2, (sg.a[1] + sg.b[1]) / 2], n: sg.n }; sn[0] += sg.n[0] * sg.len; sn[1] += sg.n[1] * sg.len; if (!lg || sg.len > lg.len) lg = sg; });
    if (Math.hypot(sn[0], sn[1]) < 300 && lg) sn = [lg.n[0], lg.n[1]];
    V.front = Math.atan2(-sn[1], -sn[0]); if (!V.moved) { V.yaw = V.front + .45; V.pitch = .55; }
    if (V_WALL && V.walls[V_WALL]) { var wn = V.walls[V_WALL].n; V.yaw = Math.atan2(-wn[1], -wn[0]) + .3; V.pitch = .35; V.dist = V.r * 1.9; V.moved = true; V_WALL = null; }
    resize(); draw();
  }
  function loadTex(name) {
    if (V.tex[name]) return; var gl = V.gl, t = gl.createTexture(); V.tex[name] = t;
    gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([200, 180, 150, 255]));
    var url = texURL(name); if (!url) return;
    var im = new Image(); im.onload = function () {
      var c = document.createElement('canvas'); c.width = 512; c.height = 512; c.getContext('2d').drawImage(im, 0, 0, 512, 512);
      gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      draw();
    }; im.src = url;
  }
  function resize(scale) {
    var cv = V.cv, k = (window.devicePixelRatio || 1) * (scale || 1); cv.width = Math.round(cv.clientWidth * k); cv.height = Math.round(cv.clientHeight * k);
  }
  function mat4mul(a, b) { var o = new Float32Array(16); for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; }
  function camPos() { var c = V.c, d = V.dist * (V.asp < 1 ? 1.5 : 1); return [c[0] + d * Math.cos(V.pitch) * Math.cos(V.yaw), c[1] + d * Math.cos(V.pitch) * Math.sin(V.yaw), c[2] + d * Math.sin(V.pitch)]; }
  function draw() {
    if (!V || $('pjView').hidden) return;
    var gl = V.gl, cv = V.cv; gl.viewport(0, 0, cv.width, cv.height); V.asp = cv.width / cv.height;
    gl.clearColor(.93, .94, .95, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.useProgram(V.pr);
    var e = camPos(), c = V.c, f = norm([c[0] - e[0], c[1] - e[1], c[2] - e[2]]), s = norm(cr(f, [0, 0, 1])), u = cr(s, f);
    var view = new Float32Array([s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -dt(s, e), -dt(u, e), dt(f, e), 1]);
    var asp = cv.width / cv.height, fov = asp < 1 ? .66 : .48, ft = 1 / Math.tan(fov / 2), nr = 50, fr = V.r * 8;
    var proj = new Float32Array([ft / asp, 0, 0, 0, 0, ft, 0, 0, 0, 0, (fr + nr) / (nr - fr), -1, 0, 0, 2 * fr * nr / (nr - fr), 0]);
    var M = mat4mul(proj, view), pr = V.pr;
    gl.uniformMatrix4fv(gl.getUniformLocation(pr, 'M'), false, M);
    var hide = {}; Object.keys(V.walls).forEach(function (id) { var wv = V.walls[id]; if ((e[0] - wv.m[0]) * wv.n[0] + (e[1] - wv.m[1]) * wv.n[1] > 0 && V.pitch < 1.35) hide[id] = true; });
    var lp = gl.getAttribLocation(pr, 'p'), ln = gl.getAttribLocation(pr, 'n'), lt = gl.getAttribLocation(pr, 't');
    gl.enableVertexAttribArray(lp); gl.enableVertexAttribArray(ln); gl.enableVertexAttribArray(lt);
    var uC = gl.getUniformLocation(pr, 'C'), uT = gl.getUniformLocation(pr, 'T');
    [false, true].forEach(function (tr) {
      if (tr) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); } else { gl.disable(gl.BLEND); gl.depthMask(true); }
      V.draws.forEach(function (d) {
        if ((d.a < 1) !== tr || (d.wid && hide[d.wid])) return;
        gl.bindBuffer(gl.ARRAY_BUFFER, d.p); gl.vertexAttribPointer(lp, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, d.n); gl.vertexAttribPointer(ln, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, d.t); gl.vertexAttribPointer(lt, 2, gl.FLOAT, false, 0, 0);
        gl.uniform4f(uC, d.col[0], d.col[1], d.col[2], d.a); gl.uniform1f(uT, d.tex ? 1 : 0);
        if (d.tex) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, V.tex[d.tex]); }
        gl.drawArrays(gl.TRIANGLES, 0, d.cnt);
      });
    });
    gl.depthMask(true);
  }
  function norm(a) { var l = Math.sqrt(dt(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cr(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dt(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function bindOrbit(cv) {
    var pts = {}, last = null, pinch = 0;
    cv.addEventListener('pointerdown', function (e) { cv.setPointerCapture(e.pointerId); pts[e.pointerId] = [e.clientX, e.clientY]; last = null; pinch = 0; });
    cv.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return; var prev = pts[e.pointerId]; pts[e.pointerId] = [e.clientX, e.clientY]; var ids = Object.keys(pts);
      V.moved = true; if (ids.length === 1) { V.yaw -= (e.clientX - prev[0]) * .008; V.pitch = Math.max(.05, Math.min(1.5, V.pitch + (e.clientY - prev[1]) * .006)); }
      else if (ids.length === 2) { var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) V.dist = Math.max(V.r * .35, Math.min(V.r * 6, V.dist * pinch / d)); pinch = d; }
      requestAnimationFrame(draw);
    });
    var up = function (e) { delete pts[e.pointerId]; pinch = 0; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', function (e) { e.preventDefault(); V.dist = Math.max(V.r * .35, Math.min(V.r * 6, V.dist * (1 + e.deltaY * .001))); draw(); }, { passive: false });
    window.addEventListener('resize', function () { if (V && !$('pjView').hidden) { resize(); draw(); } });
  }
  function setView(k) { V.moved = true; if (k === 'frente') { V.yaw = V.front; V.pitch = .32; } else if (k === 'cima') { V.yaw = V.front; V.pitch = 1.5; } else if (k === 'iso') { V.yaw = V.front + .45; V.pitch = .55; } draw(); }
  function prompt() {
    var R = RM(), p = P(), cx = corOf(p.caixa), cp = corOf(p.portas), tp = tampoOf(p.tampoCor), TT = function (x) { return window.__i18n ? window.__i18n.T(x) : x; }, segs = X3().layout(), H = wallH(R.paredes[0]);
    var forma = segs.length + (segs.length > 1 ? ' paredes' : ' parede') + (R.fechado ? ', ambiente fechado' : '');
    var pis = R.piso.img ? 'piso igual à textura da imagem' : 'piso na cor da imagem';
    var amb = String(R.ambiente || ambOf().n).trim() + (String(R.ambiente || '').trim().toLowerCase() === ambOf().n.toLowerCase() ? '' : ' (' + ambOf().n + ')'), L = lang();
    if (L === 'en') return 'Create a high-quality photorealistic render from this image of a custom cabinetry project. Keep exactly the position, size and shape of every cabinet, door, drawer, window and doorway; do not add or remove furniture. Room: ' + amb + ' (' + segs.length + ' walls, ceiling height ' + Math.round(H) + ' mm). Cabinets: boxes in ' + cx.n + ', fronts in ' + cp.n + ' (Duratex MDF), ' + (tp.hex ? TT(tp.n).toLowerCase() + ' countertop, ' : '') + (p.cuba && tp.hex ? 'stainless steel sink on wall ' + p.cuba + ', ' : '') + 'recessed toe kick. Keep the floor and wall colors. Soft natural daylight from the window, realistic materials and reflections, no people. You may add discreet kitchen decor.';
    if (L === 'es') return 'Crea un render fotorrealista de alta calidad a partir de esta imagen de un proyecto de carpintería. Mantén exactamente la posición, el tamaño y la forma de todos los muebles, puertas, cajones, ventanas y vanos; no agregues ni quites muebles. Ambiente: ' + amb + ' (' + segs.length + ' paredes, altura del techo ' + Math.round(H) + ' mm). Muebles: cajas en ' + cx.n + ', frentes en ' + cp.n + ' (MDF Duratex), ' + (tp.hex ? 'encimera de ' + TT(tp.n).toLowerCase() + ', ' : '') + (p.cuba && tp.hex ? 'bacha de acero inoxidable en la pared ' + p.cuba + ', ' : '') + 'zócalo retranqueado. Mantén los colores del piso y de las paredes. Luz natural suave de la ventana, materiales y reflejos realistas, sin personas. Puedes agregar decoración discreta.';
    return 'Crie um render fotorrealista de alta qualidade a partir desta imagem de um projeto de marcenaria. Mantenha exatamente a posição, as medidas e o formato de todos os móveis, portas, gavetas, janelas e vãos; não acrescente nem tire móveis. Ambiente: ' + amb + ' (' + forma + ', pé-direito ' + Math.round(H) + ' mm). Móveis: caixas em ' + cx.n + ', frentes em ' + cp.n + ' (MDF Duratex), ' + (p.puxador === 'cava' ? 'puxador cava 45° nas frentes (sem puxador aparente), ' : '') + (tp.hex ? 'tampo ' + tp.n.toLowerCase() + ', ' : '') + (wallTexList() ? 'paredes com o revestimento da imagem (' + wallTexList() + '), ' : '') + (p.cuba && tp.hex ? 'cuba de inox na parede ' + p.cuba + ', ' : '') + (cookPos(p) ? 'cooktop de vidro preto na parede ' + cookPos(p).w + ', ' : '') + (p.coifa ? 'coifa de inox sobre o cooktop, ' : '') + (tp.hex && tp.k !== 'mdf' ? 'tampo com espelho de 10 cm, ' : '') + 'rodapé recuado. Mantenha ' + pis + ' e a cor das paredes. Luz natural suave vinda da janela, materiais e reflexos realistas, sem pessoas. Pode decorar com objetos discretos de ' + ambOf().n.toLowerCase() + '.';
  }
  function snap() {
    V.cv.width = 1600; V.cv.height = 1200; draw(); var url = V.cv.toDataURL('image/png'); resize(); draw();
    $('pjImg').src = url; $('pjPrompt').value = prompt(); $('psOrcRow').hidden = !(P().precos && P().precos.on); $('pjShot').hidden = false; V.last = url; V.lastRev = JSON.stringify(P());
    copyText($('pjPrompt').value, 'Imagem pronta. O texto para a IA já foi copiado.');
  }
  function dataBlob(url) { var bin = atob(url.split(',')[1]), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type: 'image/png' }); }
  var dl = null; if (window.claude && window.claude.use) window.claude.use('downloads').then(function (d) { dl = d; }).catch(function () {});
  function saveImg() {
    var R = RM(), name = (String(R.obra || P().cliente || '').trim() ? window.__masClean(R.obra || P().cliente) + '-' : '') + window.__masClean(R.ambiente || 'projeto') + '-imagem-3D.png', blob = dataBlob(V.last);
    if (window.__masNative(name, blob, 'Imagem salva')) return;
    if (dl) { dl.save({ filename: name, data: blob }).then(function () { toast('Imagem salva.'); }).catch(function () {}); return; }
    var file = new File([blob], name, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file] }).catch(function () {}); return; }
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }
  function copyText(t, msg) {
    var ok = false, ta = document.createElement('textarea');
    ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;';
    document.body.appendChild(ta); ta.focus(); ta.select(); try { ta.setSelectionRange(0, t.length); } catch (e) {}
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    if (ok) { toast(msg); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { toast(msg); }).catch(function () { toast('Não consegui copiar sozinho. Toque e segure no texto para copiar.'); });
  }
  function copyPrompt() { copyText($('pjPrompt').value, 'Texto copiado. Abra a IA que preferir, envie a imagem e cole o texto.'); }

  $('pjBack').addEventListener('click', pjPrev);
  $('pjSee').addEventListener('click', openView);
  $('pvBack').addEventListener('click', function () { $('pjView').hidden = true; $('pjShot').hidden = true; V_TOP = false; if (!V_ROOM) $('pjView').classList.remove('pv-room'); if (V_ROOM) { V_ROOM = false; $('pjView').classList.remove('pv-room'); $('pvSnap').hidden = false; $('pjView').querySelector('h2').textContent = 'Projeto em 3D'; } });
  $('pvSnap').addEventListener('click', snap);
  $('pvFront').addEventListener('click', function () { setView('frente'); });
  $('pvTop').addEventListener('click', function () { setView('cima'); });
  $('pvIso').addEventListener('click', function () { setView('iso'); });
  $('psClose').addEventListener('click', function () { $('pjShot').hidden = true; });
  $('psOrc').addEventListener('click', openOrc); $('pvOrc').addEventListener('click', openOrc);
  $('orcClose').addEventListener('click', function () {
    var fecha = function () { $('pjOrc').hidden = true; ORC0 = null; render(); };
    if (!ORC0 || ORC0 === JSON.stringify(RM())) { fecha(); return; }
    ask('Salvar o orçamento?', 'Você alterou o orçamento. Quer salvar as alterações?', null, [
      ['Salvar', 'primary', function () { save(); if (window.__masLibSave) window.__masLibSave(function () { toast('Orçamento salvo.'); }); fecha(); }],
      ['Descartar alterações', '', function () { window.__masSetRoom(JSON.parse(ORC0)); fecha(); }],
      ['Cancelar', '', function () {}]]);
  });
  $('orcPdf').addEventListener('click', makePdf);
  $('orcDesc').addEventListener('input', function () { P().desconto = $('orcDesc').value; save(); var st = $('pjOrc').querySelector('.ps-card').scrollTop; openOrc(); $('pjOrc').querySelector('.ps-card').scrollTop = st; });
  $('orcCliente').addEventListener('input', function () { P().cliente = $('orcCliente').value; RM().obra = P().cliente; save(); });
  $('orcEdit').addEventListener('click', function () { $('pjOrc').hidden = true; $('pjView').hidden = true; $('pjShot').hidden = true; if ($('proj').hidden) open(); else render(); setTimeout(function () { var c = $('pjPrecos'); if (c) c.scrollIntoView({ block: 'start' }); }, 50); });
  $('orcCopy').addEventListener('click', function () {
    copyText(orcText($('pjOrc').__o || orcamento()), 'Orçamento copiado. Cole na mensagem ou no e-mail.');
  });
  $('psSave').addEventListener('click', saveImg);
  $('psCopy').addEventListener('click', copyPrompt);
  /* ---------- Projetar arrastando: tela deitada, miniaturas em cima e a parede de frente, em perspectiva ---------- */
  var DK = { on: false, wid: null, tab: 'balcao', cfg: false, rotOk: false, sel: null, hits: [], drag: null, geo: null };
  var DK_PAL = {
    balcao: [['1 porta', '1 porta'], ['2 portas', '2 portas'], ['gaveteiro 3 gavetas', 'Gaveteiro 3'], ['gaveteiro 4 gavetas', 'Gaveteiro 4'], ['nicho', 'Nicho'], ['vão fogão 760', 'Fogão'], ['vão lava-louças 600', 'Lava-louças'], ['vão 600', 'Vão livre'], ['canto L', 'Canto L']],
    aereo: [['1 porta', '1 porta'], ['2 portas', '2 portas'], ['basculante', 'Basculante'], ['2 basculantes', '2 basculantes'], ['nicho', 'Nicho'], ['vão 600', 'Vão livre'], ['canto L', 'Canto L']],
    alto: [['1 porta', '1 porta'], ['2 portas', '2 portas'], ['vão geladeira 800', 'Geladeira'], ['nicho', 'Nicho']]
  };
  function dkWall() { var R = RM(), w = null; R.paredes.forEach(function (x) { if (x.id === DK.wid) w = x; }); return w || R.paredes[0]; }
  function dkItems(w, layer) { return parseItems(pw(w)[layer], layer).items; }
  function dkSet(w, layer, raws) { pw(w)[layer] = raws.join(', '); save(); }
  function dkTok(it) {
    var wd = it.w > 0 ? ' ' + Math.round(it.w) : '', h = it.h > 0 ? ' altura ' + Math.round(it.h) : '';
    if (it.k === 'portas') return it.n + (it.n > 1 ? ' portas' : ' porta') + wd + h;
    if (it.k === 'gavetas') return 'gaveteiro ' + it.n + ' gavetas' + (it.corr === 'invis' ? ' invisível' : it.corr === 'tele' ? ' telescópica' : '') + wd + h;
    if (it.k === 'basc') return (it.n > 1 ? it.n + ' basculantes' : 'basculante') + wd + h;
    if (it.k === 'nicho') return 'nicho' + wd + h;
    if (it.k === 'vao') return 'vão' + (it.label ? ' ' + it.label : '') + wd;
    if (it.k === 'canto') return 'canto L' + wd;
    var r = String(it.raw || '').replace(/\s*\d+(?:[.,]\d+)?\s*(mm|cm)?\s*$/, '');
    return r + wd;
  }
  function dkIcon(tok, layer) {
    var it = parseItems(tok, layer).items[0] || { k: 'portas', n: 1 }, s = '', n = it.n || 1, i;
    var R = function (x, y, w, h, ex) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="1.2"' + (ex || '') + '/>'; };
    var L = function (x1, y1, x2, y2, ex) { return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '"' + (ex || '') + '/>'; };
    if (it.k === 'portas') { s += R(5, 4, 22, 24); for (i = 1; i < n; i++) s += L(5 + 22 * i / n, 4, 5 + 22 * i / n, 28); for (i = 0; i < n; i++) s += L(5 + 22 * (i + .5) / n + (i % 2 ? -3 : 3), 8, 5 + 22 * (i + .5) / n + (i % 2 ? -3 : 3), 12); }
    else if (it.k === 'gavetas') { s += R(5, 4, 22, 24); for (i = 1; i < n; i++) s += L(5, 4 + 24 * i / n, 27, 4 + 24 * i / n); for (i = 0; i < n; i++) s += L(13, 4 + 24 * (i + .5) / n, 19, 4 + 24 * (i + .5) / n); }
    else if (it.k === 'basc') { s += R(3, 8, 26, 16); for (i = 1; i < n; i++) s += L(3, 8 + 16 * i / n, 29, 8 + 16 * i / n); s += L(12, 10, 20, 10); }
    else if (it.k === 'nicho') { s += R(5, 4, 22, 24) + R(9, 8, 14, 16, ' opacity=".55"'); }
    else if (it.k === 'canto') { s += '<path d="M4 6h24v22H4z"/><path d="M4 6l6-3h18"/><path d="M28 3v3"/>' + L(16, 6, 16, 28) + L(12, 10, 12, 14) + L(20, 10, 20, 14); }
    else if (it.k === 'vao') {
      var lb = dkN(it.label || '');
      s += R(5, 4, 22, 24, ' stroke-dasharray="2.5 2.5"');
      if (/fog/.test(lb)) s += '<circle cx="12" cy="11" r="2.4"/><circle cx="20" cy="11" r="2.4"/><circle cx="12" cy="19" r="2.4"/><circle cx="20" cy="19" r="2.4"/>';
      else if (/lava/.test(lb)) s += R(10, 9, 12, 12) + L(10, 14, 22, 14);
      else if (/gela|refri/.test(lb)) s += R(9, 6, 14, 20) + L(9, 13, 23, 13) + L(20, 8, 20, 11) + L(20, 15, 20, 19);
    } else s += R(5, 4, 22, 24);
    return '<svg viewBox="0 0 32 32" aria-hidden="true">' + s + '</svg>';
  }
  function dkOpen(wid) {
    var R = RM(); if (!R || !R.paredes.length) { open(); return; }
    if (window.__masEnter) window.__masEnter();
    if (R.wz) { R.wz.mode = 'proj'; R.wz.step = 'acab'; }
    DK.on = true; DK.wid = wid || DK.wid || R.paredes[0].id; DK.sel = null;
    if (!dkWall() || dkWall().id !== DK.wid) DK.wid = R.paredes[0].id;
    $('proj').hidden = true; $('pjDesk').hidden = false; DK.cfg = false;
    dkTop(); dkPal(); dkRot(); setTimeout(dkDraw, 30);
  }
  function dkClose() { DK.on = false; DK.cfg = false; $('pjDesk').hidden = true; }
  function dkTop() {
    var bx = $('dkWalls'); bx.textContent = '';
    RM().paredes.forEach(function (w) {
      var q = P().paredes[w.id], has = q && (q.balcao || q.aereo || q.alto);
      var b = btn(w.id, 'dk-w' + (w.id === DK.wid ? ' on' : '') + (has ? ' ok' : ''), function () { DK.wid = w.id; DK.sel = null; dkTop(); dkDraw(); });
      b.setAttribute('aria-label', 'Parede ' + w.id); bx.appendChild(b);
    });
  }
  function dkPal() {
    var AL = ambOf().L, tb = $('dkTabs'), st = $('dkStrip'); tb.textContent = ''; st.textContent = '';
    ['balcao', 'aereo', 'alto'].forEach(function (ly) { tb.appendChild(btn(AL[ly], 'dk-tab' + (ly === DK.tab ? ' on' : ''), function () { DK.tab = ly; dkPal(); })); });
    DK_PAL[DK.tab].forEach(function (pi) {
      var b = el('button', 'dk-th'); b.type = 'button'; b.innerHTML = dkIcon(pi[0], DK.tab); b.appendChild(el('span', '', pi[1]));
      b.dataset.tok = pi[0]; dkThumbDrag(b, pi[0], DK.tab); st.appendChild(b);
    });
  }
  function dkRot() {
    var port = window.innerWidth < window.innerHeight && window.innerWidth < 700;
    $('dkRot').hidden = !(port && !DK.rotOk);
    $('pjDesk').classList.toggle('dk-port', port);
    $('dkRot').style.top = ($('pjDesk').querySelector('.dk-top').offsetHeight || 48) + 'px';
  }
  window.addEventListener('resize', function () { if (!DK.on) return; dkRot(); clearTimeout(dkRot.t); dkRot.t = setTimeout(dkDraw, 120); });
  /* insere, move e apaga módulos (o texto da parede continua sendo a fonte: tudo da esquerda para a direita) */
  function dkInsert(w, layer, x, tok) {
    var its = dkItems(w, layer), raws = its.map(function (it) { return dkTok(it); }), isC = /canto/.test(tok);
    var hasC = its.length && its[its.length - 1].k === 'canto';
    if (isC) { if (hasC) raws.pop(); raws.push(tok); dkSet(w, layer, raws); return raws.length - 1; }
    var S = solve(), r = S.res[w.id] && S.res[w.id][layer], idx = 0;
    if (r) r.mods.forEach(function (m) { if (m.it && m.k !== 'cantoA' && m.it.k !== 'canto' && (m.a + m.b) / 2 < x) idx = Math.max(idx, m.it.i + 1); });
    var maxI = hasC ? raws.length - 1 : raws.length; if (idx > maxI) idx = maxI;
    raws.splice(idx, 0, tok); dkSet(w, layer, raws); return idx;
  }
  function dkMove(w, layer, from, x) {
    var its = dkItems(w, layer); if (!its[from] || its[from].k === 'canto') return from;
    var raws = its.map(function (it) { return dkTok(it); }), tok = raws.splice(from, 1)[0], S = solve(), r = S.res[w.id] && S.res[w.id][layer], idx = 0;
    if (r) r.mods.forEach(function (m) { if (m.it && m.it.i !== from && m.it.k !== 'canto' && (m.a + m.b) / 2 < x) idx = Math.max(idx, m.it.i + 1 - (m.it.i > from ? 1 : 0)); });
    var hasC = its[its.length - 1].k === 'canto', maxI = hasC ? raws.length - 1 : raws.length; if (idx > maxI) idx = maxI;
    raws.splice(idx, 0, tok); dkSet(w, layer, raws); return idx;
  }
  /* ---------- desenho: a parede de frente, com o piso, o teto e as paredes do lado fugindo para o fundo ---------- */
  function dkDraw() {
    if (!DK.on) return;
    var cv = $('dkCv'), stg = $('dkStage'), dpr = Math.min(2.5, window.devicePixelRatio || 1), cw = stg.clientWidth, ch = stg.clientHeight;
    if (cw < 10 || ch < 10) return;
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
    var g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var w = dkWall(), p = P(), S = solve(), sg = null; S.segs.forEach(function (s) { if (s.w.id === w.id) sg = s; });
    var L = sg ? sg.len : (num(w.largura) || 3000), H = wallH(w), D = Math.max(4600, L * 1.5), ze = H * .5;
    var s0 = Math.min((cw - 30) / L, (ch - 12) / H) * .84, cx = cw / 2, cy = ch / 2 - 4;
    var kk = function (y) { return s0 * D / (D - y); };
    var PJ = function (x, z, y) { var k = kk(y || 0); return [cx + (x - L / 2) * k, cy - (z - ze) * k]; };
    DK.geo = { L: L, H: H, D: D, kk: kk, cx: cx, cy: cy, ze: ze };
    var poly = function (pts, fill, stroke) { g.beginPath(); pts.forEach(function (q, i) { var a = PJ(q[0], q[1], q[2]); if (i) g.lineTo(a[0], a[1]); else g.moveTo(a[0], a[1]); }); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1; g.stroke(); } };
    var css = getComputedStyle(document.documentElement), ink = (css.getPropertyValue('--ink') || '#e8edf2').trim(), tape = (css.getPropertyValue('--tape') || '#22d3c5').trim();
    g.fillStyle = (css.getPropertyValue('--ground') || '#0f1720').trim(); g.fillRect(0, 0, cw, ch);
    var Yn = D * .62, wc = w.cor || '#e7e1d6', R = RM(), fl = (R.piso && R.piso.cor) || '#8a8580';
    poly([[0, 0, 0], [L, 0, 0], [L, 0, Yn], [0, 0, Yn]], dsh(fl, .92), null);
    poly([[0, H, 0], [L, H, 0], [L, H, Yn], [0, H, Yn]], dsh('#eceae6', .9), null);
    poly([[0, 0, 0], [0, H, 0], [0, H, Yn], [0, 0, Yn]], dsh(wc, .78), null);
    poly([[L, 0, 0], [L, H, 0], [L, H, Yn], [L, 0, Yn]], dsh(wc, .84), null);
    poly([[0, 0, 0], [L, 0, 0], [L, H, 0], [0, H, 0]], wc, 'rgba(0,0,0,.18)');
    /* aberturas, colunas, vigas e pontos */
    (w.aberturas || []).forEach(function (a) {
      var x0 = num(a.esquerda), x1 = x0 + num(a.largura), z0 = num(a.peitoril), z1 = z0 + num(a.altura);
      if (a.tipo === 'porta') { poly([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], '#9c7a55', 'rgba(0,0,0,.35)'); var hk = PJ(a.lado === 'dir' ? x0 + 70 : x1 - 70, z0 + 1000); g.fillStyle = '#d9d9d9'; g.fillRect(hk[0] - 2, hk[1] - 1, 5, 3); }
      else { poly([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], '#f4f4f2', 'rgba(0,0,0,.3)'); poly([[x0 + 45, z0 + 45], [x1 - 45, z0 + 45], [x1 - 45, z1 - 45], [x0 + 45, z1 - 45]], '#bfe3ee', null); var m1 = PJ((x0 + x1) / 2, z0 + 45), m2 = PJ((x0 + x1) / 2, z1 - 45); g.strokeStyle = '#f4f4f2'; g.lineWidth = 2; g.beginPath(); g.moveTo(m1[0], m1[1]); g.lineTo(m2[0], m2[1]); g.stroke(); }
    });
    var box = function (x0, x1, z0, z1, d, front, side, sideLines, mode) {
      var fr = [[x0, z0, d], [x1, z0, d], [x1, z1, d], [x0, z1, d]];
      if (mode === 'front') { poly(fr, front, sideLines); return; }
      if (z1 < ze) poly([[x0, z1, 0], [x1, z1, 0], [x1, z1, d], [x0, z1, d]], dsh(side, 1.08), sideLines);
      if (z0 > ze) poly([[x0, z0, 0], [x1, z0, 0], [x1, z0, d], [x0, z0, d]], dsh(side, .7), sideLines);
      if (x0 > L / 2) poly([[x0, z0, 0], [x0, z1, 0], [x0, z1, d], [x0, z0, d]], dsh(side, .82), sideLines);
      if (x1 < L / 2) poly([[x1, z0, 0], [x1, z1, 0], [x1, z1, d], [x1, z0, d]], dsh(side, .82), sideLines);
      if (mode !== 'sides') poly(fr, front, sideLines);
    };
    estrW(w).forEach(function (e) {
      if (e.t === 'col') box(e.x0, e.x1, 0, e.z1 || H, e.av, dsh(wc, .96), wc, 'rgba(0,0,0,.25)');
      else if (e.t === 'viga') poly([[e.x0 != null ? e.x0 : 0, e.fundo], [e.x1 != null ? e.x1 : L, e.fundo], [e.x1 != null ? e.x1 : L, H], [e.x0 != null ? e.x0 : 0, H]], dsh(wc, .9), 'rgba(0,0,0,.25)');
    });
    (w.pontos || []).forEach(function (q) {
      var nq = dkN(q.nome);
      if (/ar.?cond/.test(nq)) { var hw = (num(q.w) || 735) / 2, hh = (num(q.h) || 245) / 2; box(q.x - hw, q.x + hw, q.z - hh, q.z + hh, num(q.d) || 200, '#f1f3f5', '#dfe3e6', 'rgba(0,0,0,.3)'); return; }
      if (/quadro/.test(nq)) { var qw = (num(q.w) || 355) / 2, qh = (num(q.h) || 379) / 2; poly([[q.x - qw, q.z - qh], [q.x + qw, q.z - qh], [q.x + qw, q.z + qh], [q.x - qw, q.z + qh]], '#e4e6e8', 'rgba(0,0,0,.35)'); return; }
      if (q.chao) { var vw = (num(q.w) || 400) / 2; box(q.x - vw, q.x + vw, 0, 420, 600, '#f6f6f3', '#e8e8e4', 'rgba(0,0,0,.25)'); box(q.x - vw + 20, q.x + vw - 20, 420, 753, 180, '#f6f6f3', '#e8e8e4', 'rgba(0,0,0,.25)'); return; }
      var a = PJ(q.x, q.z); g.fillStyle = q.cor || colorFor2(q.nome); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1; g.beginPath(); g.arc(a[0], a[1], 4, 0, 7); g.fill(); g.stroke();
    });
    /* módulos */
    var cf = corOf(p.portas), cc = corOf(p.caixa), FR = cf.hex || '#b08a60', CX = cc.hex || '#f2f2f0', TP = (TAMPOS.filter(function (t) { return t.k === p.tampoCor; })[0] || {}).hex || '#2a2a2a';
    DK.hits = [];
    var lab = function (txt, x, z, d, bg) { var a = PJ(x, z, d); g.font = '600 11px system-ui, sans-serif'; var tw2 = g.measureText(txt).width; g.fillStyle = bg || 'rgba(15,23,32,.78)'; g.beginPath(); if (g.roundRect) g.roundRect(a[0] - tw2 / 2 - 5, a[1] - 8, tw2 + 10, 16, 8); else g.rect(a[0] - tw2 / 2 - 5, a[1] - 8, tw2 + 10, 16); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, a[0], a[1] + .5); };
    var warns = [];
    ['aereo', 'alto', 'balcao'].forEach(function (layer) {
      var r = S.res[w.id] && S.res[w.id][layer]; if (!r) return;
      (r.warn || []).forEach(function (t) { warns.push((ambOf().L[layer] || layer) + ': ' + t); });
      var depth = layer === 'balcao' ? num(p.balcaoP) || 550 : layer === 'aereo' ? num(p.aereoP) || 350 : num(p.altoP) || 600, hs = r.hs;
      r.mods.forEach(function (m) {
        if (m.k === 'sobre' || m.k === 'vao') return; var zz0 = modZ(m, layer, r);
        if (layer === 'balcao') box(m.a + 2, m.b - 2, 0, hs.rod, depth - 60, '#2d2d2d', '#2a2a2a', null, 'sides');
        box(m.a, m.b, layer === 'balcao' ? hs.rod : zz0[0], layer === 'balcao' ? hs.top : zz0[1], depth, FR, CX, 'rgba(0,0,0,.35)', 'sides');
        if (layer === 'balcao' && hs.bancada > hs.top + 1) poly([[m.a, hs.bancada, 0], [m.b, hs.bancada, 0], [m.b, hs.bancada, depth + 25], [m.a, hs.bancada, depth + 25]], dsh(TP, 1.15), null);
      });
      r.mods.forEach(function (m) {
        if (m.k === 'sobre') return;
        var zz = modZ(m, layer, r), z0 = zz[0], z1 = zz[1], x0 = m.a, x1 = m.b;
        if (layer === 'balcao') z1 = hs.top;
        var sel = DK.sel && DK.sel.layer === layer && m.it && DK.sel.i === m.it.i && m.k !== 'cantoB';
        if (m.k === 'vao') {
          var fr0 = PJ(x0, z1, depth), fr1 = PJ(x1, z0, depth); g.save(); g.setLineDash([5, 4]); g.strokeStyle = sel ? tape : 'rgba(40,40,40,.55)'; g.lineWidth = sel ? 2 : 1.2; g.strokeRect(fr0[0], fr0[1], fr1[0] - fr0[0], fr1[1] - fr0[1]); g.restore();
          var vl = m.it && m.it.label ? m.it.label.replace(/^./, function (c) { return c.toUpperCase(); }) : 'Vão';
          lab(vl, (x0 + x1) / 2, z1 - 120, depth, 'rgba(60,60,60,.7)');
        } else {
          if (layer === 'balcao') box(x0 + 2, x1 - 2, 0, hs.rod, depth - 60, '#2d2d2d', '#2a2a2a', null, 'front');
          box(x0, x1, layer === 'balcao' ? hs.rod : z0, z1, depth, FR, CX, 'rgba(0,0,0,.35)', 'front');
          var zb = layer === 'balcao' ? hs.rod : z0, it = m.it || { k: m.k === 'cantoA' || m.k === 'cantoB' ? 'portas' : m.k, n: 2 }, n = it.n || 1, ln = function (xa, za, xb, zb2, c, lw) { var a = PJ(xa, za, depth), b2 = PJ(xb, zb2, depth); g.strokeStyle = c || 'rgba(0,0,0,.45)'; g.lineWidth = lw || 1; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b2[0], b2[1]); g.stroke(); }, i;
          var kk2 = m.k === 'cantoA' || m.k === 'cantoB' ? 'portas' : it.k;
          if (kk2 === 'portas') { for (i = 1; i < n; i++) ln(x0 + (x1 - x0) * i / n, zb, x0 + (x1 - x0) * i / n, z1); if (p.puxador === 'cava') ln(x0 + 4, layer === 'aereo' ? zb + 25 : z1 - 35, x1 - 4, layer === 'aereo' ? zb + 25 : z1 - 35, 'rgba(0,0,0,.6)', 2); else for (i = 0; i < n; i++) { var hx = x0 + (x1 - x0) * (i + .5) / n + ((i % 2) ? -1 : 1) * ((x1 - x0) / n / 2 - 45); ln(hx, layer === 'aereo' ? zb + 60 : z1 - 60, hx, layer === 'aereo' ? zb + 200 : z1 - 200, '#cfd3d7', 2.5); } }
          else if (kk2 === 'gavetas') { for (i = 1; i < n; i++) ln(x0, zb + (z1 - zb) * i / n, x1, zb + (z1 - zb) * i / n); for (i = 0; i < n; i++) { var gz = zb + (z1 - zb) * (i + 1) / n - (p.puxador === 'cava' ? 25 : 45); ln(x0 + (p.puxador === 'cava' ? 4 : (x1 - x0) * .35), gz, x1 - (p.puxador === 'cava' ? 4 : (x1 - x0) * .35), gz, p.puxador === 'cava' ? 'rgba(0,0,0,.6)' : '#cfd3d7', 2.2); } }
          else if (kk2 === 'basc') { for (i = 1; i < n; i++) ln(x0, zb + (z1 - zb) * i / n, x1, zb + (z1 - zb) * i / n); ln(x0 + 4, zb + 25, x1 - 4, zb + 25, 'rgba(0,0,0,.6)', 2); }
          else if (kk2 === 'nicho' || kk2 === 'prat') { var a1 = PJ(x0 + 18, z1 - 18, depth), a2 = PJ(x1 - 18, zb + 18, depth); g.fillStyle = dsh(CX, .62); g.fillRect(a1[0], a1[1], a2[0] - a1[0], a2[1] - a1[1]); }
          if (layer === 'balcao') { var tpl = [[x0, hs.top, depth + 25], [x1, hs.top, depth + 25], [x1, hs.bancada, depth + 25], [x0, hs.bancada, depth + 25]]; if (hs.bancada > hs.top + 1) poly(tpl, TP, null); }
          if (sel) { var s1 = PJ(x0, z1, depth), s2 = PJ(x1, zb, depth); g.strokeStyle = tape; g.lineWidth = 3; g.strokeRect(s1[0] + 1.5, s1[1] + 1.5, s2[0] - s1[0] - 3, s2[1] - s1[1] - 3); }
        }
        if (m.k !== 'cantoB') lab(String(Math.round(m.k === 'cantoA' && m.cL ? m.cL.TL : x1 - x0)), (x0 + x1) / 2, layer === 'aereo' ? z0 + 70 : (layer === 'balcao' ? (hs.rod + hs.top) / 2 : z0 + 260), depth);
        var h0 = PJ(x0, z1, depth), h1 = PJ(x1, layer === 'balcao' ? 0 : z0, depth);
        if (m.it && m.k !== 'cantoB') DK.hits.push({ layer: layer, i: m.it.i, m: m, r: [h0[0], h0[1], h1[0], h1[1]] });
      });
    });
    /* indicador de onde o módulo vai entrar enquanto arrasta */
    if (DK.drag && DK.drag.over && DK.drag.x != null) {
      var dl = DK.drag.layer, r2 = S.res[w.id] && S.res[w.id][dl], dz = r2 ? modZ({}, dl, r2) : [0, H], dd = dl === 'balcao' ? num(p.balcaoP) || 550 : dl === 'aereo' ? num(p.aereoP) || 350 : num(p.altoP) || 600;
      var bx = Math.max(0, Math.min(L, DK.drag.x)), t0 = PJ(bx, dz[1] + 80, dd), t1 = PJ(bx, (dl === 'balcao' ? 0 : dz[0]) - 80, dd);
      g.strokeStyle = tape; g.lineWidth = 4; g.beginPath(); g.moveTo(t0[0], t0[1]); g.lineTo(t1[0], t1[1]); g.stroke();
    }
    var wl = $('dkWarn'); wl.hidden = !warns.length; wl.textContent = warns.join('  ·  '); wl.classList.toggle('soft', !warns.some(function (t) { return /n[ãa]o cabe|passa|n[ãa]o entendi|precisa/i.test(t); }));
    var any = ['balcao', 'aereo', 'alto'].some(function (ly) { return dkItems(w, ly).length; });
    $('dkHint').hidden = any; $('dkTitle').textContent = 'Parede ' + w.id + ' · ' + Math.round(L) + ' mm';
  }
  function dkN(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function dsh(c, k) { c = String(c || ''); if (!/^#[0-9a-fA-F]{6}$/.test(c)) return c || '#cccccc'; return '#' + [1, 3, 5].map(function (i) { return ('0' + Math.max(0, Math.min(255, Math.round(parseInt(c.substr(i, 2), 16) * k))).toString(16)).slice(-2); }).join(''); }
  function colorFor2(n) { n = dkN(n); return /quente/.test(n) ? '#ff6b6b' : /agua|fria|registro/.test(n) ? '#4cc3ff' : /esgoto/.test(n) ? '#b0b7c3' : /gas/.test(n) ? '#ffb020' : '#f5c518'; }
  function dkWallX(sx, layer) {
    var G = DK.geo, p = P(); if (!G) return 0;
    var d = layer === 'balcao' ? num(p.balcaoP) || 550 : layer === 'aereo' ? num(p.aereoP) || 350 : num(p.altoP) || 600;
    return G.L / 2 + (sx - G.cx) / G.kk(d);
  }
  function dkLocal(e) { var r = $('dkCv').getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, inside: e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom }; }
  function dkGhost(html, e) {
    var gh = $('dkGhost'); gh.innerHTML = html; gh.hidden = false; gh.style.left = (e.clientX - 34) + 'px'; gh.style.top = (e.clientY - 34) + 'px';
  }
  function dkThumbDrag(b, tok, layer) {
    var st = null;
    b.addEventListener('pointerdown', function (e) { st = { x: e.clientX, y: e.clientY, id: e.pointerId, on: false, mouse: e.pointerType === 'mouse' }; });
    b.addEventListener('pointermove', function (e) {
      if (!st) return; var dx = e.clientX - st.x, dy = e.clientY - st.y;
      if (!st.on) {
        if (st.mouse ? Math.hypot(dx, dy) > 6 : (dy > 10 && Math.abs(dy) > Math.abs(dx))) { st.on = true; try { b.setPointerCapture(e.pointerId); } catch (x) {} DK.drag = { layer: layer, tok: tok, over: false, x: null }; b.classList.add('dragging'); }
        else return;
      }
      e.preventDefault(); dkGhost(b.innerHTML, e);
      var lc = dkLocal(e); DK.drag.over = lc.inside; DK.drag.x = lc.inside ? dkWallX(lc.x, layer) : null; dkDraw();
    });
    var end = function (e, cancel) {
      if (!st) return; var was = st.on; st = null; b.classList.remove('dragging'); $('dkGhost').hidden = true;
      if (!was) return;
      var d = DK.drag; DK.drag = null;
      if (!cancel && d && d.over && d.x != null) { var w = dkWall(), i = dkInsert(w, layer, d.x, tok); DK.sel = { layer: layer, i: i }; dkTop(); if (!DK.tip) { DK.tip = 1; toast('Módulo colocado. Toque nele para mudar a largura ou as portas.'); } }
      dkDraw();
    };
    b.addEventListener('pointerup', function (e) { var was = st && st.on; end(e); if (!was) { /* toque simples: coloca no fim da fileira */ var w = dkWall(), its = dkItems(w, layer), G = DK.geo; var i = dkInsert(w, layer, G ? G.L + 1 : 1e9, tok); DK.sel = { layer: layer, i: i }; dkTop(); dkDraw(); } });
    b.addEventListener('pointercancel', function (e) { end(e, true); });
  }
  function dkHit(lc) { for (var i = DK.hits.length - 1; i >= 0; i--) { var h = DK.hits[i], r = h.r; if (lc.x >= Math.min(r[0], r[2]) && lc.x <= Math.max(r[0], r[2]) && lc.y >= Math.min(r[1], r[3]) && lc.y <= Math.max(r[1], r[3])) return h; } return null; }
  (function () {
    var cv = $('dkCv'), st = null;
    cv.addEventListener('pointerdown', function (e) { var lc = dkLocal(e), h = dkHit(lc); st = h ? { h: h, x: e.clientX, y: e.clientY, on: false } : null; if (h) { try { cv.setPointerCapture(e.pointerId); } catch (x) {} } });
    cv.addEventListener('pointermove', function (e) {
      if (!st) return; var dx = e.clientX - st.x, dy = e.clientY - st.y;
      if (!st.on) { if (Math.hypot(dx, dy) < 9 || st.h.m.it.k === 'canto') return; st.on = true; DK.drag = { layer: st.h.layer, over: true, x: null, move: st.h.i }; DK.sel = { layer: st.h.layer, i: st.h.i }; }
      e.preventDefault(); var lc = dkLocal(e); DK.drag.over = lc.inside; DK.drag.x = dkWallX(lc.x, st.h.layer);
      dkGhost('<b class="dk-gh-t">' + nameOf(st.h.m.it) + '</b>', e); dkDraw();
    });
    cv.addEventListener('pointerup', function (e) {
      if (!st) { DK.sel = null; dkDraw(); return; }
      var s = st; st = null; $('dkGhost').hidden = true;
      if (s.on) { var d = DK.drag; DK.drag = null; if (d && d.x != null) { var ni = dkMove(dkWall(), s.h.layer, s.h.i, d.x); DK.sel = { layer: s.h.layer, i: ni }; } dkDraw(); return; }
      DK.sel = { layer: s.h.layer, i: s.h.i }; dkDraw(); dkEdit(s.h.layer, s.h.i);
    });
    cv.addEventListener('pointercancel', function () { st = null; DK.drag = null; $('dkGhost').hidden = true; dkDraw(); });
  })();
  function dkEdit(layer, i) {
    var w = dkWall(), its = dkItems(w, layer), it = its[i]; if (!it) return;
    var S = solve(), r = S.res[w.id][layer], cur = 0; r.mods.forEach(function (m) { if (m.it && m.it.i === i) cur = m.k === 'cantoA' && m.cL ? m.cL.TL : m.b - m.a; });
    var put = function (nit) { var raws = its.map(function (x, j) { return j === i ? dkTok(nit) : dkTok(x); }); dkSet(w, layer, raws); dkDraw(); };
    pjSheet(nameOf(it) + ' · ' + (ambOf().L[layer] || '') + ' da parede ' + w.id, function (b) {
      if (it.k !== 'canto') {
        b.appendChild(el('span', 'rm-ang-t', 'Largura'));
        b.appendChild(chips([{ k: 'auto', n: 'Automática (divide o espaço)' }, { k: 'fixa', n: 'Medida fixa' }], it.w > 0 ? 'fixa' : 'auto', function (k) { it.w = k === 'fixa' ? Math.round(cur) : 0; put(it); dkEdit(layer, i); }));
        if (it.w > 0) { var g = el('div', 'rm-grid2'); g.appendChild(field('Largura (mm)', String(Math.round(it.w)), function (v) { it.w = num(v); put(it); })); b.appendChild(g); }
        else b.appendChild(el('p', 'rm-note', 'Agora com ' + Math.round(cur) + ' mm: o app divide o espaço livre entre os módulos sem medida.'));
      } else b.appendChild(el('p', 'rm-note', 'Canto L com ' + Math.round(cur) + ' mm. As medidas por lado e o tamanho das portas ficam em "Mais ajustes desta parede".'));
      if (it.k === 'portas') { b.appendChild(el('span', 'rm-ang-t', 'Portas')); b.appendChild(chips([1, 2, 3, 4].map(function (n) { return { k: String(n), n: String(n) }; }), String(it.n), function (k) { it.n = +k; put(it); })); }
      if (it.k === 'gavetas') { b.appendChild(el('span', 'rm-ang-t', 'Gavetas')); b.appendChild(chips([2, 3, 4, 5].map(function (n) { return { k: String(n), n: String(n) }; }), String(it.n), function (k) { it.n = +k; put(it); })); }
      if (it.k === 'basc') { b.appendChild(el('span', 'rm-ang-t', 'Basculantes')); b.appendChild(chips([1, 2].map(function (n) { return { k: String(n), n: String(n) }; }), String(it.n), function (k) { it.n = +k; put(it); })); }
      if (it.k === 'vao') { b.appendChild(el('span', 'rm-ang-t', 'Vão para')); b.appendChild(chips([{ k: '', n: 'Livre' }, { k: 'fogão', n: 'Fogão' }, { k: 'lava-louças', n: 'Lava-louças' }, { k: 'geladeira', n: 'Geladeira' }, { k: 'máquina', n: 'Máquina' }], it.label || '', function (k) { it.label = k; put(it); })); }
      var rw = el('div', 'row dk-mv');
      if (it.k !== 'canto') {
        rw.appendChild(btn('◀ Para a esquerda', '', function () { if (i < 1) return; var raws = its.map(dkTok), t = raws.splice(i, 1)[0]; raws.splice(i - 1, 0, t); dkSet(w, layer, raws); DK.sel = { layer: layer, i: i - 1 }; closePjSheet(); dkDraw(); }));
        rw.appendChild(btn('Para a direita ▶', '', function () { var lim = its[its.length - 1].k === 'canto' ? its.length - 2 : its.length - 1; if (i >= lim) return; var raws = its.map(dkTok), t = raws.splice(i, 1)[0]; raws.splice(i + 1, 0, t); dkSet(w, layer, raws); DK.sel = { layer: layer, i: i + 1 }; closePjSheet(); dkDraw(); }));
      }
      b.appendChild(rw);
      var r2 = el('div', 'row');
      r2.appendChild(btn('Tirar este módulo', 'dk-del', function () { var raws = its.map(dkTok); raws.splice(i, 1); dkSet(w, layer, raws); DK.sel = null; closePjSheet(); dkTop(); dkDraw(); }));
      r2.appendChild(btn('Mais ajustes desta parede', '', function () { closePjSheet(); dkMore(w.id); }));
      b.appendChild(r2);
      var r3 = el('div', 'row'); r3.appendChild(btn('Pronto', 'primary', function () { closePjSheet(); })); b.appendChild(r3);
    }, function () { dkDraw(); });
  }
  function dkMore(wid) { DK.cfg = true; P().pjStep = 'w:' + wid; save(); $('proj').hidden = false; render(); $('pjBody').scrollTop = 0; }
  $('dkBack').addEventListener('click', function () { dkClose(); window.__openRoomStep('acab'); });
  $('dkCfg').addEventListener('click', function () { DK.cfg = true; P().pjStep = 'config'; save(); $('proj').hidden = false; render(); $('pjBody').scrollTop = 0; });
  $('dkOk').addEventListener('click', function () { var a = P().amb; dkClose(); P().pjStep = !a || a === 'cozinha' ? 'eletro' : 'final'; save(); $('proj').hidden = false; render(); $('pjBody').scrollTop = 0; });
  $('dkV3d').addEventListener('click', function () { V_ROOM = false; V_WALL = DK.wid; V_TOP = true; openView(); });
  $('dkRotGo').addEventListener('click', function () { DK.rotOk = true; dkRot(); setTimeout(dkDraw, 50); });
  function dkFromProj() { DK.cfg = false; $('proj').hidden = true; dkOpen(DK.wid); }
  window.__openDesk = dkOpen;
  window.__openProj = open;
  window.__masProj = { texInfo: function (id) { var t = P().texP && P().texP[id]; return t || null; },
    texOn: function (id, on, cb, force) { var p = P(); if (!p.texP) p.texP = {}; var t = p.texP[id]; if (on && (!t || !t.img || force)) { pickTex(id, cb); return; } if (t) t.on = !!on; save(); if (cb) cb(); },
    texMm: function (id, v) { var t = P().texP && P().texP[id]; if (t) { t.mm = v; save(); } },
    view: function (o) { V_ROOM = !!(o && o.room); V_WALL = (o && o.wall) || null; openView(); }, cam: function (y, pt, d) { if (!V || !V.r) return; V.moved = true; V.yaw = V.front + y; V.pitch = pt; V.dist = V.r * d; draw(); },
    hasMods: function () { var p = P(); return Object.keys(p.paredes || {}).some(function (k) { var q = p.paredes[k]; return ['balcao', 'aereo', 'alto', 'painel'].some(function (l) { return String(q[l] || '').trim(); }); }); },
    pcProdIfAny: function () { try { return confOk() ? pcProdFiles() : []; } catch (e) { return []; } },
    propPdf: function (b64, w, h) { return buildPdf(b64, w, h).arrayBuffer().then(function (ab) { return Array.from(new Uint8Array(ab)); }); }, revSalvar: revSalvar, openRevs: openRevs, projSig: projSig, confOk: confOk, confAbrir: confAbrir, baixarProd: function () { pcBaixarProduzir(); },
    pcAll: function () { return pcAll(); }, openPc: openPc, detPdf: function (sh) { return Array.from(detPdf(sh)); },
    orcTextIfAny: function () { var p = P(); return p.precos && p.precos.on ? orcText(orcamento()) : ''; },
    wallTex: wallTex, setAmb: setAmb, orcamento: orcamento, orcText: orcText, openOrc: openOrc, addScene: addScene, texBytes: texBytes, solve: solve, parse: parseItems, heights: heights, P: P, V: function () { return V; }, setView: setView, prompt: prompt, draw: draw };
})();

(function () {
  var b = document.getElementById('homeScan'); if (!b) return;
  var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  b.hidden = !ios;
  b.addEventListener('click', function () {
    if (!window.__masAsk) return;
    window.__masAsk('Escanear ambiente', 'Em breve, na versão do MAS para a App Store: em iPhones com sensor LiDAR (modelos Pro e Pro Max a partir do 12 Pro) e iPad Pro, você anda pelo cômodo apontando o celular e o app preenche sozinho as paredes, portas e janelas no ambiente 3D. Depois é só conferir as medidas principais com a trena e marcar os pontos.', [['Entendi', 'primary', function () {}]]);
  });
})();
