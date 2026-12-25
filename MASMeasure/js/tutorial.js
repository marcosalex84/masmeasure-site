/* MASMeasure - tutorial da primeira vez. Cada janela explica os próprios botões, em balões curtos, uma vez só por conta neste aparelho.
   Para uma janela nova: acrescente uma linha em T. Passo cujo botão não está na tela é pulado sozinho. */
(function () {
  "use strict";
  if (window.__MAS_SEMTUT) return; // testes automáticos das outras telas
  var CH = "mas3d.tut", mem = {}, ativo = null, antes = "", apertado = false;
  /* [chave, onde ela é reconhecida, [[botão (ou lista: vale o primeiro visível), título, texto], ...]] */
  var L = ".d3-side:not([hidden]) ", T = [
    ["inicio", ".pg-op.amb", [
      [".pg-op.med:not(label)", "Comece medindo", "Fotografe a parede e puxe as medidas em cima da foto, na obra mesmo."],
      [".pg-op.amb", "Crie o ambiente", "Primeiro crie o ambiente: as paredes, as portas, as janelas e os pontos de água e luz."],
      [".pg-op.mov", "Depois, os móveis", "Escolha um ambiente pronto e coloque os móveis nele."],
      [".pg-conta:not(.pg-aj)", window.__MAS_PLUS ? "Conta" : "Projetos e conta", window.__MAS_PLUS ? "Aqui ficam o seu plano, a sua logo e as pessoas da equipe." : "Aqui ficam os seus clientes, os projetos salvos e a sua conta."]]],
    ["foto", "#app #btnSave", [
      ["#stage", "Meça em cima da foto", "Toque em Medida e arraste de uma ponta até a outra. Depois digite o valor.", "miolo"],
      ["#btnVoz", "Fale a medida", "Diga o valor em vez de digitar."],
      ["#btnSave", "Salve no projeto", "Escolha o cliente e o ambiente. A foto fica guardada com as medidas."]]],
    ["projeto", window.__MAS_PLUS ? "#lib:not([hidden]) #libBody" : ".nunca", [
      [".mt-tabs", "Medição e montagem", "Aqui você mede e projeta. Na aba Montagem, libera a obra para o montador e recebe a ficha de aceite."],
      ["#lib .cf-acts2", "Tudo do ambiente", "Foto, ambiente 3D, móveis, vídeo e áudio, no mesmo lugar."]]],
    ["perguntas", ".sg-q", [
      [".sg-q > div", "Conte o que o cliente quer", "Responda estas perguntas. O que você não mudar fica como está marcado."],
      [".sg-f .btn.primary", "Monte as opções", "O programa cria até 3 cozinhas diferentes para este ambiente."]]],
    ["opcoes", ".sg-k", [
      [".sg-k figure button", "Veja de outros lados", "Toque para trocar a vista da imagem."],
      [".sg-k .sg-cr", "Troque as cores", "Cada toque mostra outra combinação de cores."],
      [".sg-k .btn.primary", "Escolha uma", "Ela abre como projeto normal e você muda o que quiser. As outras ficam guardadas em Sugerir."]]],
    ["fotos", ".fo-t", [
      [".fo-q", "Enquadre a foto", "Arraste para girar e aproxime com dois dedos ou com a roda do mouse. O que está dentro do quadro sai na foto."],
      [".fo-t .bt.tira", "Tire até 4 fotos", "Elas entram juntas no PDF, do mesmo tamanho, com a sua logo e o aviso de propriedade."]]],
    ["venda", function () { var s = document.getElementById("pjSheet"), t = document.getElementById("pjShT"); return s && !s.hidden && t && /^Fechar venda/.test(t.textContent) ? t : null; }, [
      ["#pjSheet .sh-card", "Fechar a venda", "São 3 partes: a sua empresa, o cliente, e o valor com a entrega. Os dados da empresa ficam salvos para os próximos contratos."]]],
    ["orcamento", "#pjOrc:not([hidden]) #orcClose", [
      ["#orcBody", "O orçamento", "Aqui está o valor dos móveis, do corte, da laminação e do granito. Você escolhe o que entra na soma."],
      ["#orcCliente", "Nome do cliente", "O nome sai no PDF. Do lado, coloque o desconto, se tiver."],
      ["#orcPdf", "PDF para o cliente", "Gera o orçamento pronto para enviar."]]],
    ["montagem", ".lt", [
      [".lt-m", "Um módulo de cada vez", "Toque em um módulo para ver a folha dele, com as peças e as medidas."],
      [".lt-t a.lt-b", "Baixar", "Salva o arquivo no aparelho para imprimir ou enviar."]]],
    ["produzir", "#pjPc:not([hidden]) #pjPcBody", [
      ["#pjPcBody", "Tudo para a produção", "Lista de peças, plano de corte, montagem e etiquetas. Toque em um deles para ver aqui mesmo."],
      ["#pjPc .rm-head .btn:last-child:not(#pjPcBack)", "Configurações", "Tamanho da chapa, serra e o que mais muda no corte."]]],
    ["construir", "[data-t=amb-par]", [
      ["#dkStage", "Puxe as paredes", "Arraste no piso para desenhar cada parede. Para girar a vista, arraste com dois dedos ou com o botão direito do mouse.", "miolo"],
      [L + ".btn.primary", "Ou comece com uma sala pronta", "Depois toque em cada parede para acertar a medida.", null, function (e) { return !document.querySelector(".dk-w") && /Sala/.test(e.textContent); }],
      ["[data-t=amb-itens]", "Portas, janelas e pontos", "Coloque também a água e as tomadas: elas ajudam a posicionar a cuba e os eletros."],
      [[".d3-vis", ".d3-bar"], "Mude a vista", "Veja em ângulo, de frente ou de cima."],
      [".d3-modo button:last-child", "Passe para os móveis", "Com o ambiente pronto, toque aqui."]]],
    ["projetar", "[data-t=mods]", [
      ["[data-t=sug]", "Sugerir", "Na cozinha, o programa monta até 3 opções prontas para você escolher."],
      [[L + ".dk-th", "[data-t=mods]"], "Módulos", "Arraste um módulo para a parede. Um toque só coloca no primeiro lugar livre."],
      [".dk-w", "Paredes", "Toque na letra para trabalhar em outra parede."],
      [[".d3-vis", ".d3-bar"], "Vistas e medidas", "Mude o ângulo, veja por dentro dos móveis, meça, puxe linhas guia e gire peças."],
      ["[data-t=preco]", "Orçamento", "O preço acompanha o que você coloca. Confira os valores do material."],
      ["[data-t=prod]", "Produzir", "Lista de peças, plano de corte, montagem e etiquetas."],
      [".pg-s", "Salve o projeto", "A bolinha laranja avisa que tem mudança sem salvar."]]],
    ["movel", ".d3-acao:not([hidden])", [
      [".d3-acao", "Você escolheu uma peça", "O nome dela aparece aqui. Arraste no desenho para mudar de lugar."],
      [".d3-acao .d3-ib:not(.del)", "Configurar", "Muda a largura, a altura e as outras opções."],
      [".d3-acao .del", "Excluir", "Tira a peça. Se errar, use Desfazer."]]],
    ["portas", "[data-t=amb-itens][aria-pressed=true]", [[L + ".dk-th", "Portas, janelas e pontos", "Arraste para a parede. Depois toque no item para acertar a medida e a posição."]]],
    ["medir", ".d3-side:not([hidden]) .md-m", [
      [".md-m button:nth-child(2)", "Linha guia", "Toque aqui, pegue uma linha do desenho (canto da parede, piso ou móvel) e arraste. Depois digite a distância exata."],
      [".md-m button:nth-child(1)", "Trena", "Meça entre dois pontos quaisquer."],
      [".md-m button:nth-child(3)", "Entre módulos", "Mostra a distância entre dois móveis."]]],
    ["cores", "[data-t=cores][aria-pressed=true]", [
      [L + ".rm-note", "O que vai mudar de cor", "Toque na peça no desenho ou escolha na lista: portas, aéreos, caixas, tampo, paredes ou piso."],
      [L + ".chips", "Escolha a parte", "Depois toque na cor. Mais embaixo ficam as cores por fornecedor e os puxadores."]]],
    ["ajustes", "[data-t=config][aria-pressed=true]", [[L + "input", "Medidas do projeto", "Altura do balcão, profundidade, rodapé, folga das portas e espessura das chapas. Vale para todos os módulos deste projeto."]]],
    ["granito", "[data-t=granito][aria-pressed=true]", [[L + ".d3-sw, " + L + ".rm-note", "Granito", "Escolha a pedra. O programa soma os metros e calcula o preço, à parte dos móveis."]]],
    ["eletro", "[data-t=eletro][aria-pressed=true]", [[L + "h3", "Cuba e coifa", "Escolha a parede e a posição da coifa e do cooktop. A cuba fica mais embaixo."]]],
    ["preco", "[data-t=preco][aria-pressed=true]", [
      [L + ".btn.primary", "Orçamento completo", "Abre os detalhes e gera o PDF para o cliente."],
      [L + "input", "A sua margem", "Os preços do material começam na média do mercado. Troque pelos seus: ficam salvos."]]]
  ];
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function chave() { var c = null; try { c = JSON.parse(localStorage.getItem("mas.conta") || "null"); } catch (e) {} return CH + (c && (c.id || c.email) ? "." + (c.id || c.email) : ""); }
  function vistos() { try { return JSON.parse(localStorage.getItem(chave()) || "null") || mem; } catch (e) { return mem; } }
  function marca(ks) { var v = vistos(); ks.forEach(function (k) { v[k] = 1; }); mem = v; try { localStorage.setItem(chave(), JSON.stringify(v)); } catch (e) {} }
  function visivel(e) { if (!e || !e.getClientRects().length || getComputedStyle(e).visibility === "hidden") return false; var r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4; }
  function acha(p) { var l = [].concat(p[0]); for (var i = 0; i < l.length; i++) { var a = document.querySelectorAll(l[i]); for (var j = 0; j < a.length; j++) if (visivel(a[j]) && (!p[4] || p[4](a[j]))) return a[j]; } return null; }
  function raiz(t) { if (typeof t[1] === "function") return t[1](); var a = document.querySelectorAll(t[1]); for (var i = 0; i < a.length; i++) if (visivel(a[i])) return a[i]; return null; }
  function livre(e) { // está mesmo na frente? (nenhuma janela por cima)
    if (getComputedStyle(e).pointerEvents === "none") return true;
    var r = e.getBoundingClientRect(), x = (Math.max(0, r.left) + Math.min(innerWidth, r.right)) / 2, y = (Math.max(0, r.top) + Math.min(innerHeight, r.bottom)) / 2, q = document.elementFromPoint(x, y); return !!q && (e.contains(q) || q.contains(e) && q !== document.body && q !== document.documentElement);
  }
  document.addEventListener("pointerdown", function () { apertado = true; }, true); ["pointerup", "pointercancel"].forEach(function (n) { document.addEventListener(n, function () { apertado = false; }, true); });

  /* ---------- balão ---------- */
  document.head.appendChild(el("style", "", ".tt{position:fixed;inset:0;z-index:300;touch-action:none}.tt-l{position:fixed;border-radius:12px;box-shadow:0 0 0 200vmax rgba(8,14,22,.66);outline:3px solid #22d3c8;pointer-events:none;transition:left .18s,top .18s,width .18s,height .18s}.tt-b{position:fixed;width:min(330px,calc(100vw - 24px));background:#fff;color:#17212b;border-radius:14px;padding:14px;box-shadow:0 14px 40px rgba(0,0,0,.4);font-size:15px;line-height:1.45}.tt-b h3{margin:0 0 4px;font-size:17px;color:#17212b}.tt-b p{margin:0 0 12px}.tt-r{display:flex;align-items:center;gap:8px}.tt-r small{flex:1;color:#55636f;font-size:13px}.tt-r button,.tt-x{min-height:44px;padding:0 16px;border-radius:10px;font-size:14.500px;font-weight:700;border:1px solid #c9d2d9;background:#fff;color:#17212b}.tt-r .ok{background:#0d7f86;border-color:#0d7f86;color:#fff}.tt-x{display:block;border:0;padding:0;margin:4px 0 -8px;font-size:13px;font-weight:500;color:#55636f;text-decoration:underline;background:none}.tt button:focus-visible{outline:3px solid #22d3c8;outline-offset:2px}@media(prefers-reduced-motion:reduce){.tt-l{transition:none}}"));
  function abre(t) {
    var P = t[2].filter(acha); if (!P.length) return; var o = el("div", "tt"), l = el("div", "tt-l"), b = el("div", "tt-b"), h = el("h3"), tx = el("p"), r = el("div", "tt-r"), n = el("small"), pu = el("button", "", "Pular"), ok = el("button", "ok"), x = el("button", "tt-x", "Não mostrar mais em nenhuma tela"), i = 0, foco = document.activeElement, rel;
    [pu, ok, x].forEach(function (q) { q.type = "button"; }); b.setAttribute("role", "dialog"); b.setAttribute("aria-modal", "true"); b.setAttribute("aria-live", "polite"); r.appendChild(n); r.appendChild(pu); r.appendChild(ok); [h, tx, r, x].forEach(function (q) { b.appendChild(q); }); o.appendChild(l); o.appendChild(b); document.body.appendChild(o);
    function fecha(ks) { clearInterval(rel); removeEventListener("resize", poe); document.removeEventListener("keydown", tecla, true); o.remove(); ativo = null; if (ks) marca(ks); if (foco && foco.focus && document.contains(foco)) foco.focus({ preventScroll: true }); }
    function poe() {
      var e = acha(P[i]); if (!e || !raiz(t)) { fecha(null); return; } var q = e.getBoundingClientRect(), W = innerWidth, H = innerHeight, m = 6, x0 = Math.max(4, q.left - m), y0 = Math.max(4, q.top - m), x1 = Math.min(W - 4, q.right + m), y1 = Math.min(H - 4, q.bottom + m), bw = b.offsetWidth, bh = b.offsetHeight, g = 12, bx, by;
      l.style.left = x0 + "px"; l.style.top = y0 + "px"; l.style.width = x1 - x0 + "px"; l.style.height = y1 - y0 + "px"; bx = (x0 + x1 - bw) / 2;
      if (P[i][3] === "miolo") { by = y0 + (y1 - y0 - bh) / 2; } else if (y1 + g + bh <= H - 8) by = y1 + g; else if (y0 - g - bh >= 8) by = y0 - g - bh; else { by = (y0 + y1 - bh) / 2; if (x1 + g + bw <= W - 8) bx = x1 + g; else if (x0 - g - bw >= 8) bx = x0 - g - bw; else by = H - bh - 14; }
      b.style.left = Math.max(12, Math.min(W - bw - 12, bx)) + "px"; b.style.top = Math.max(8, Math.min(H - bh - 8, by)) + "px";
    }
    function mostra() { var e = acha(P[i]); if (!e) { if (++i < P.length) mostra(); else fecha([t[0]]); return; } if (P[i][3] !== "miolo") e.scrollIntoView({ block: "nearest", inline: "nearest" }); h.textContent = P[i][1]; tx.textContent = P[i][2]; b.setAttribute("aria-label", P[i][1]); n.textContent = P.length > 1 ? i + 1 + " de " + P.length : ""; pu.hidden = i === P.length - 1; pu.style.display = pu.hidden ? "none" : ""; ok.textContent = i === P.length - 1 ? "Entendi" : "Próximo"; poe(); ok.focus({ preventScroll: true }); }
    function tecla(e) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); fecha([t[0]]); } else if (e.key === "Tab") { var f = [pu, ok, x].filter(visivel), k = f.indexOf(document.activeElement); e.preventDefault(); e.stopPropagation(); f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } else if (e.key !== "Enter" && e.key !== " ") { e.stopPropagation(); } }
    ok.addEventListener("click", function () { if (++i >= P.length) fecha([t[0]]); else mostra(); }); pu.addEventListener("click", function () { fecha([t[0]]); }); x.addEventListener("click", function () { fecha(T.map(function (q) { return q[0]; })); });
    ativo = t[0]; document.addEventListener("keydown", tecla, true); addEventListener("resize", poe); mostra(); if (ativo) rel = setInterval(poe, 250);
  }
  function olha() { // a janela precisa ficar parada na frente por duas olhadas
    if (ativo || apertado || document.hidden) { antes = ""; return; } var v = vistos(), a = null; T.some(function (t) { if (v[t[0]]) return false; var e = raiz(t); if (!e) return false; var p = t[2].map(acha).filter(Boolean)[0]; if (!p || !livre(e) || !p.closest(".d3-side") && !livre(p)) return false; a = t; return true; });
    if (!a) { antes = ""; return; } if (antes === a[0]) { antes = ""; abre(a); } else antes = a[0];
  }
  setInterval(olha, 350);
  window.__tutorial = { rever: function () { mem = {}; try { localStorage.removeItem(chave()); } catch (e) {} antes = ""; }, ativo: function () { return ativo; }, lista: T.map(function (t) { return t[0]; }) };
})();
