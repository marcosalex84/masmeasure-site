/* MASMeasure - fotos do orçamento: a pessoa gira o projeto, enquadra e tira até 4 fotos, todas do mesmo tamanho, que entram juntas numa página do PDF.
   Toda imagem do orçamento sai com a logo e o aviso de propriedade gravados nela. */
(function () {
  "use strict";
  var sem = false, MAX = 4, FW = 1400, FH = 875, A, modo = null, $ = function (i) { return document.getElementById(i); };
  function api() { A = window.__deskApi; return A; }
  function f(t, c, x) { return A.f(t, c || "", x); }
  function lista() { var p = api().aa(); return p.orcImgs || []; }
  function marca() { // o projeto de quando a foto foi tirada
    var p = A.aa(), s = JSON.stringify([p.paredes, p.portas, p.portasA, p.caixa, p.tampoCor, p.cuba, p.cubaX, p.coifa, p.coifaX, A.Za().paredes.map(function (q) { return [q.largura, q.altura, q.aberturas, q.cor]; })]), h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h;
  }
  function empresa() { var e = A.emp(), p = A.aa().precos || {}, c = window.__masConta || {}; return { nome: String(p.empresa || e.razao || c.nome || "").trim(), logo: e.logo || window.__masLogo || "" }; }
  function img(u, cb) { if (!u) { cb(null); return; } var i = new Image(); i.onload = function () { cb(i); }; i.onerror = function () { cb(null); }; i.src = u; }
  function selo(u, cb, ia) { // grava a logo e o aviso no canto de baixo
    var e = empresa(); img(u, function (im) {
      if (!im) { cb(u, 0, 0); return; } img(e.logo, function (lg) {
        var c = document.createElement("canvas"), g = c.getContext("2d"), W = c.width = im.naturalWidth, H = c.height = im.naturalHeight, t = Math.max(11, W * .0175), m = t * .8, L = [], x, y, bw = 0, lado, bh, mx = W * .56;
        g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.drawImage(im, 0, 0);
        function quebra(s, b) { var o = ""; g.font = (b ? "700 " : "500 ") + t + "px system-ui,Arial,sans-serif"; s.split(" ").forEach(function (q) { var n = o ? o + " " + q : q; if (o && g.measureText(n).width > mx) { L.push([o, b]); o = q; } else o = n; }); L.push([o, b]); }
        quebra(e.nome ? "Imagem de propriedade de " + e.nome + "." : "Imagem protegida.", true); quebra("Proibido divulgar ou usar para orçamento em outra empresa sem autorização.", false); if (ia) quebra("Imagem ilustrativa. Vale o projeto. Só está incluso o que consta no orçamento.", true);
        L.forEach(function (l) { g.font = (l[1] ? "700 " : "500 ") + t + "px system-ui,Arial,sans-serif"; bw = Math.max(bw, g.measureText(l[0]).width); });
        lado = lg ? t * 4.2 : 0; bh = Math.max(lado, L.length * t * 1.32) + 2 * m * .8; bw += 2 * m + (lg ? lado + m : 0); x = 0; y = H - bh;
        g.fillStyle = "rgba(13,21,31,.8)"; g.fillRect(x, y, bw, bh); if (lg) { var ly = y + (bh - lado) / 2, k = Math.min(lado * .92 / lg.naturalWidth, lado * .92 / lg.naturalHeight), a = lg.naturalWidth * k, b = lg.naturalHeight * k; g.fillStyle = "#fff"; g.fillRect(x + m, ly, lado, lado); g.drawImage(lg, x + m + (lado - a) / 2, ly + (lado - b) / 2, a, b); }
        g.fillStyle = "#fff"; g.textBaseline = "middle"; g.textAlign = "left"; L.forEach(function (l, i) { g.font = (l[1] ? "700 " : "500 ") + t + "px system-ui,Arial,sans-serif"; g.fillText(l[0], x + m + (lg ? lado + m : 0), y + bh / 2 + (i - (L.length - 1) / 2) * t * 1.32); });
        cb(c.toDataURL("image/jpeg", .85), W, H);
      });
    });
  }
  function prontas(b64, cb) { // a imagem da 1ª página e as fotos, já com o selo, para o PDF
    api(); selo("data:image/jpeg;base64," + b64, function (u, w, h) { var L = sem ? [] : lista(), o = []; sem = false; (function vai(i) { if (i >= L.length) { cb(u.split(",")[1], w, h, o); return; } selo(L[i].u, function (q, a, b) { if (a) o.push([q.split(",")[1], a, b]); vai(i + 1); }, L[i].ia); })(0); });
  }
  function mudou() { var m = marca(); return lista().some(function (q) { return q.m !== m; }); }

  /* ---------- pergunta antes do PDF e linha no orçamento ---------- */
  function minis(L, tira) { var g = f("div", "fo-g"); L.forEach(function (q, i) { var d = f("div", "fo-s"), im = document.createElement("img"); im.alt = "Foto " + (i + 1); im.src = q.u; selo(q.u, function (u) { im.src = u; }, q.ia); d.appendChild(im); if (tira) { var x = f("button", "", "✕"); x.type = "button"; x.setAttribute("aria-label", "Tirar a foto " + (i + 1)); x.addEventListener("click", function () { L.splice(i, 1); A.Ea(); tira(); }); d.appendChild(x); } g.appendChild(d); }); return g; }
  function pergunta(gera) {
    api(); var L = lista(), n = L.length; if (n) A.er("Imagens do orçamento", (n > 1 ? "Estas " + n + " fotos vão" : "Esta foto vai") + " junto no PDF." + (mudou() ? " Atenção: o projeto mudou depois delas. Confira se precisa tirar de novo." : ""), minis(L), [["Gerar o PDF", "primary", gera], ["Mudar as fotos", "", function () { abre(gera); }], ["Gerar sem as fotos", "", function () { sem = true; gera(); }]]);
    else A.er("Imagens do orçamento", "Quer acrescentar mais imagens? Você gira o projeto, escolhe os ângulos e tira até " + MAX + " fotos. Elas entram juntas no PDF, com a sua logo.", null, [["Escolher as imagens", "primary", function () { abre(gera); }], ["Gerar só com a imagem principal", "", gera]]);
  }
  function linha(a) {
    api(); var L = lista(), d = f("div", "fo-l"); d.appendChild(f("span", "rm-ang-t", "Mais imagens no PDF")); if (L.length) { d.appendChild(minis(L, function () { A.Yo(); })); if (mudou()) d.appendChild(f("p", "rm-note bad", "O projeto mudou depois destas fotos. Confira se precisa tirar de novo.")); } else d.appendChild(f("p", "rm-note", "Até " + MAX + " fotos do projeto, nos ângulos que você escolher."));
    var r = f("div", "rm-add"); r.appendChild(A.ma(L.length ? "Mudar as fotos" : "Escolher as imagens", "", function () { abre(null); })); d.appendChild(r); a.appendChild(d);
  }

  /* ---------- escolher os ângulos ---------- */
  document.head.appendChild((function () { var s = document.createElement("style"); s.textContent = ".fo-g{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:8px 0}.fo-s{position:relative;aspect-ratio:16/10;border-radius:8px;overflow:hidden;border:1px solid var(--line);background:var(--panel-2)}.fo-s img{width:100%;height:100%;object-fit:cover;display:block}.fo-s button{position:absolute;right:2px;top:2px;width:40px;height:40px;border:0;border-radius:50%;background:rgba(13,21,31,.82);color:#fff;font-size:15px;background-clip:content-box;padding:5px}#pjDesk.fo .dk-top,#pjDesk.fo .d3-tools,#pjDesk.fo .d3-side,#pjDesk.fo .d3-bar,#pjDesk.fo .d3-acao,#pjDesk.fo .d3-mao,#pjDesk.fo #dkHint,#pjDesk.fo .d3-trash{display:none!important}#pjDesk.fo #dkStage>canvas+canvas{visibility:hidden}.fo-t{position:absolute;inset:0;z-index:9;pointer-events:none;color:#fff}.fo-q{position:absolute;outline:2px solid #22d8d0;box-shadow:0 0 0 200vmax rgba(10,17,26,.62)}.fo-t{overflow:hidden}.fo-q span{position:absolute;left:0;bottom:0;background:rgba(13,21,31,.8);font-size:11px;line-height:1.3;padding:5px 8px;max-width:75%}.fo-c{position:absolute;left:0;right:0;top:0;padding:calc(8px + env(safe-area-inset-top,0px)) 10px 8px;display:flex;gap:8px;align-items:center;pointer-events:auto;overflow-x:auto}.fo-c b{font-size:15px;white-space:nowrap;margin-right:4px}.fo-b{position:absolute;left:0;right:0;bottom:0;padding:8px 10px calc(10px + env(safe-area-inset-bottom,0px));display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center;pointer-events:auto}.fo-t .bt{min-height:44px;padding:0 14px;border:1px solid #3b4d61;border-radius:11px;background:#17222f;color:#fff;font-size:14px;font-weight:600;white-space:nowrap;flex:none}.fo-t .bt[aria-pressed=true]{background:#22d8d0;color:#0d151f;border-color:#22d8d0}.fo-t .bt.go{background:#0d7f86;border-color:#0d7f86}.fo-t .bt.tira{background:#ff9f2e;border-color:#ff9f2e;color:#1b1304;font-weight:700}.fo-t .bt:disabled{opacity:.45}.fo-m{display:grid;grid-template-columns:repeat(4,84px);gap:8px}.fo-m .fo-s{border-color:#3b4d61;background:#17222f;display:grid;place-items:center;color:#93a4b5;font-size:13px}.fo-m .fo-s.vz{border-style:dashed}.fo-p{flex-basis:100%;text-align:center;margin:0;font-size:13px;text-shadow:0 1px 2px #000}@media(max-height:520px) and (min-aspect-ratio:1/1){.fo-c{right:auto;bottom:0;width:132px;flex-direction:column;align-items:stretch;gap:5px;padding:8px 6px 8px max(8px,env(safe-area-inset-left,0px));box-sizing:border-box;overflow:hidden auto}.fo-t .fo-c .bt{min-height:38px;padding:0 6px;font-size:13px}.fo-b{left:auto;top:0;width:150px;flex-flow:column nowrap;align-items:stretch;gap:7px;padding:8px max(8px,env(safe-area-inset-right,0px)) 8px 8px;box-sizing:border-box}.fo-m{grid-template-columns:1fr 1fr!important;gap:6px;width:100%}.fo-p{flex-basis:auto;font-size:12px;line-height:1.25}.fo-b .bt{flex:none!important}}@media(max-width:760px){.fo-m{grid-template-columns:repeat(4,1fr);width:100%}.fo-b .bt{flex:1}}"; return s; })());
  function abre(gera) {
    api(); if (modo || !window.__desk3d) return; var D = window.__desk3d.foto, st = $("dkStage"), desk = $("pjDesk"), p = A.aa(), antes = JSON.stringify(p.orcImgs || []), wid0 = A.Ra.wid, t = f("div", "fo-t"), q = f("div", "fo-q"), c = f("div", "fo-c"), b = f("div", "fo-b"), av = f("p", "fo-p"), mi = f("div", "fo-m"), ti, go, e = empresa(), R = null, vistaAt = null;
    p.orcImgs = p.orcImgs || []; if (window.__desk3d.con && window.__desk3d.con() && window.__desk3d.con().on && !window.__desk3d.con().concluir()) return;
    $("pjOrc").hidden = true; $("pjAsk").hidden = true; desk.classList.add("fo"); st.appendChild(t);
    function bt(x, k, fn) { var o = f("button", "bt " + (k || ""), x); o.type = "button"; o.addEventListener("click", fn); return o; }
    q.appendChild(f("span", "", (e.logo ? "Sua logo + " : "") + "aviso de propriedade")); t.appendChild(q); t.appendChild(c); t.appendChild(b);
    function mede() { var W = st.clientWidth, H = st.clientHeight, dt = matchMedia("(max-height:520px) and (min-aspect-ratio:1/1)").matches, m = dt ? 8 : Math.max(c.offsetHeight, b.offsetHeight) + 8, w = Math.min(W - (dt ? 2 * Math.max(c.offsetWidth, b.offsetWidth) + 16 : 20), (H - 2 * m) * FW / FH); if (w < 200) w = Math.min(W - 20, 200); var h = w * FH / FW; R = { x: (W - w) / 2, y: (H - h) / 2, w: w, h: h }; q.style.left = R.x + "px"; q.style.top = R.y + "px"; q.style.width = w + "px"; q.style.height = h + "px"; }
    function ver(v, w, o) { mede(); D.vista(v, w, R); if (vistaAt) vistaAt.setAttribute("aria-pressed", "false"); vistaAt = o; o.setAttribute("aria-pressed", "true"); }
    c.appendChild(bt("‹ Voltar", "", function () { fecha(false); })); var pri = bt("Em ângulo", "", function () { ver("iso", null, pri); }); c.appendChild(pri);
    A.Za().paredes.forEach(function (x) { var o = bt("Parede " + x.id, "", function () { ver("frente", x.id, o); }); c.appendChild(o); }); var ci = bt("De cima", "", function () { ver("cima", null, ci); }); c.appendChild(ci);
    var de = bt("Por dentro", "", function () { de.setAttribute("aria-pressed", String(D.dentro())); }), den0 = D.ehDentro(); de.setAttribute("aria-pressed", String(den0)); c.appendChild(de);
    ti = bt("Tirar foto", "tira", function () { if (p.orcImgs.length >= MAX) return; mede(); var u = ""; try { u = D.tira(R, FW, FH); } catch (x) {} if (!u || u.length < 3000) { A.Ga("Não consegui tirar a foto neste aparelho."); return; } p.orcImgs.push({ u: u, m: marca() }); A.Ea(); pinta(); });
    go = bt(gera ? "Gerar o PDF" : "Concluir", "go", function () { fecha(true); }); b.appendChild(av); b.appendChild(mi); b.appendChild(ti); b.appendChild(go);
    function pinta() {
      var L = p.orcImgs; mi.textContent = ""; for (var i = 0; i < MAX; i++) (function (i) { var d = f("div", "fo-s" + (L[i] ? "" : " vz")); if (L[i]) { var im = document.createElement("img"); im.alt = "Foto " + (i + 1); im.src = L[i].u; d.appendChild(im); var x = f("button", "", "✕"); x.type = "button"; x.setAttribute("aria-label", "Tirar a foto " + (i + 1)); x.addEventListener("click", function () { L.splice(i, 1); A.Ea(); pinta(); }); d.appendChild(x); } else d.appendChild(f("span", "", String(i + 1))); mi.appendChild(d); })(i);
      ti.disabled = L.length >= MAX; go.disabled = !!gera && !L.length; av.textContent = L.length >= MAX ? "As " + MAX + " fotos estão prontas. Para trocar, apague uma." : L.length ? L.length + " de " + MAX + " fotos. Gire e tire a próxima." : "Gire e aproxime o projeto. O que está dentro do quadro sai na foto."; if (!e.logo) av.textContent += " Falta a sua logo: coloque em Fechar venda, Sua empresa."; mede();
    }
    function fecha(ok) { removeEventListener("resize", mede); document.removeEventListener("keydown", esc, true); if (D.ehDentro() !== den0) D.dentro(); t.remove(); desk.classList.remove("fo"); modo = null; if (!ok && JSON.stringify(p.orcImgs) !== antes && gera) A.Ea(); A.Ra.wid = wid0; D.liga(false); D.vista("iso", wid0); $("pjOrc").hidden = false; A.Yo(); if (ok && gera) gera(); }
    function esc(x) { if (x.key === "Escape") { x.preventDefault(); x.stopPropagation(); fecha(false); } }
    modo = true; addEventListener("resize", mede); document.addEventListener("keydown", esc, true); D.liga(true); pinta(); requestAnimationFrame(function () { window.__desk3d.draw(); ver("iso", null, pri); });
  }
  window.__orcFotos = { marca: function () { api(); return marca(); }, MAX: MAX, W: FW, H: FH, prontas: prontas, pergunta: pergunta, linha: linha, abre: abre, selo: selo };
})();
