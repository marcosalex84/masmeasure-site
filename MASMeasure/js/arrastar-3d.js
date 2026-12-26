/* MASMeasure - projetar arrastando dentro do ambiente 3D.
   Usa o mesmo projeto, o mesmo cálculo e o mesmo desenho do app (window.__deskApi, exportado por projetar.js).
   O móvel fica guardado como sempre (texto por parede); o espaço vazio entre módulos vira um "vão" com medida. */
(function () {
  "use strict";
  var A = window.__deskApi;
  if (!A) return;
  var $ = function (i) { return document.getElementById(i); }, Ra = A.Ra, w = A.w;
  var C = window.__comps, LARG = { // larguras de partida (planilha Cozinhas 2.7); depois é só tocar e mudar
    balcao: { "1 porta": 350, "2 portas": 800, "gaveteiro 3 gavetas": 600, "gaveteiro 4 gavetas": 600, "nicho": 600, "canto reto 1 porta": 1100, "canto reto 2 portas": 1400, "gaveteiro misto": 600, "gavetão com basculante": 700, "forno embutido": 600 },
    aereo: { "1 porta": 400, "2 portas": 900, "basculante": 700, "2 basculantes": 700, "nicho": 600, "canto reto 1 porta": 800, "canto reto 2 portas": 1100, "2 basculantes verticais": 900 },
    alto: { "1 porta": 500, "2 portas": 900, "nicho": 600 }
  };
  var IMA = 80, MIN = 150, CON = null, MED = null, NACAPA = false, MOV = false, FOTO = false, QF = null; // FOTO: escolhendo ângulo para o orçamento. CON: modo Construir ambiente (construir-3d.js)
  function con() { return !!(CON && CON.on); }
  Ra.rotOk = true; // no 3D dá para usar com o celular em pé

  /* ---------- tela ---------- */
  var stage = $("dkStage"), cv = document.createElement("canvas"), ov = document.createElement("canvas");
  cv.id = "dk3"; ov.id = "dk3o"; cv.setAttribute("aria-label", "Ambiente em 3D: arraste os módulos; no vazio, arraste para girar");
  var css = document.createElement("style");
  css.textContent = "#dkStage.d3 #dkCv{display:none}#dk3,#dk3o{position:absolute;inset:0;width:100%;height:100%;display:block}#dk3{touch-action:none;cursor:grab}#dk3o{pointer-events:none}" +
    ".d3-bar{position:absolute;right:8px;top:8px;display:flex;flex-direction:column;gap:6px;z-index:2}.d3-bar .btn{min-height:38px;padding:0 12px;font-size:13px}" +
    ".d3-tag{position:fixed;z-index:52;transform:translate(-50%,-100%);background:#0f1720e6;color:#fff;font-size:13px;font-weight:600;padding:6px 10px;border-radius:10px;width:max-content;max-width:88vw;text-align:center;pointer-events:none}.d3-tag.bad{background:#a01e28}" +
    ".d3-trash{position:absolute;inset:0;z-index:4;display:flex;align-items:center;justify-content:center;border:2px dashed #e0808a;color:#fff;background:#a01e28d9;font-weight:700;border-radius:12px;margin:4px}.d3-trash.rod{top:auto;height:64px}.d3-trash.on{background:#d02835}.d3-trash[hidden],.d3-tag[hidden]{display:none}.dk-pal{position:relative}" +
    ".d3-w{display:flex;gap:6px;align-items:center}.d3-w .btn{min-width:46px;font-size:20px}.d3-w input{width:110px;text-align:center}";
  css.textContent += ".d3-px{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;flex:none}.d3-px button{display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px;border:2px solid var(--line);border-radius:10px;background:var(--panel);font-size:12px;line-height:1.15;text-align:center}.d3-px svg{width:100%;height:46px}.d3-px button[aria-pressed=true]{border-color:var(--tape);font-weight:700}" +
    ".dk-grp{display:flex;gap:4px;padding:3px;border-radius:11px;background:var(--panel-2);width:100%;box-sizing:border-box;flex:none}.dk-grp .btn{flex:1 1 auto;min-height:36px;padding:0 6px;border:0;background:none;font-size:13px;font-weight:600}.dk-grp .on{background:var(--tape);color:var(--tape-ink)}.dk-sub{display:flex;flex-wrap:wrap;gap:6px;width:100%}.dk-dica{margin:0;width:100%}.d3-pn .dk-th svg.cp-mini{width:58px;height:44px;fill:initial;stroke:initial}@media(max-width:760px),(max-aspect-ratio:1/1){.dk-sub{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.dk-sub .btn{flex:none}.dk-dica{font-size:12.5px}.d3-pn .dk-th svg.cp-mini{width:50px;height:36px}}";
  document.head.appendChild(css);
  stage.insertBefore(ov, stage.firstChild); stage.insertBefore(cv, stage.firstChild);
  css.textContent += ".d3-pn .rm-in.ch-nome{width:100%;max-width:none;min-width:0;align-self:stretch;box-sizing:border-box;text-align:left;padding:0 12px;flex:none}.ch-f[aria-pressed=true]{background:var(--tape);color:var(--tape-ink);border-color:var(--tape)}.d3-gi svg{height:34px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}";
  css.textContent += ".cf-acts2{grid-template-columns:1fr 1fr!important}.cf-acts2>.btn:only-child{grid-column:1/-1}.cf-acts2 .btn{white-space:normal;line-height:1.15}.cf-etapas{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0 6px}.cf-etapas .btn{flex-direction:column;min-height:84px;gap:6px;font-size:16px;white-space:normal;text-align:center;line-height:1.15}.cf-etapas .btn svg{width:32px;height:32px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round}.cf-etapas .btn b{display:flex;width:28px;height:28px;align-items:center;justify-content:center;border-radius:50%;border:2px solid currentColor;font-size:15px}.cf-etapas .cf-off{opacity:.5}.pj-esc{width:100%}" +
    ".d3-modo{display:flex;gap:4px;padding:4px;background:var(--panel-2);border-radius:12px;flex:none}.d3-modo button{flex:1;min-height:36px;padding:0 12px;border:0;border-radius:9px;background:none;font-weight:600;font-size:14px;white-space:nowrap}.d3-modo button[aria-pressed=true]{background:var(--tape);color:var(--tape-ink)}#room>.d3-modo{margin:8px 16px 0}.dk-top .d3-modo{order:-1}.dk-top .d3-modo button{min-height:32px;font-size:13px}#pjDesk.dk-port .d3-modo{order:9;width:100%;box-sizing:border-box}.d3app #proj .wz-bar{display:none}" +
    ".orc-res{display:flex;flex-direction:column;gap:6px;border:1px solid var(--line);border-radius:12px;padding:12px;background:var(--panel);font-size:14px;flex:none}.orc-res>div{display:flex;justify-content:space-between;gap:10px}.orc-res b{white-space:nowrap}.orc-res .t{font-size:17px;border-top:1px solid var(--line);padding-top:6px}.orc-mat{display:flex;flex-direction:column;gap:8px}.om{display:flex;gap:10px;align-items:flex-end;border-bottom:1px solid var(--line);padding-bottom:8px}.om-n{flex:1;min-width:0;font-size:14px}.om-s{border:0;padding-bottom:0}.om small{display:block;color:var(--muted);font-size:12px;margin-top:2px}.om-p{flex:none;width:84px}.om-p input{width:100%;box-sizing:border-box;min-height:40px;text-align:right}.cp-ic{fill:none;stroke:currentColor;stroke-width:1.5;stroke-linejoin:round;color:var(--tape);width:34px;height:34px}.d3-pn .dk-tabs{flex-wrap:wrap}.d3-pn .d3-w input{min-width:0}.d3-col{position:absolute;left:12px;right:12px;bottom:12px;max-width:440px;margin:0 auto;z-index:6;background:var(--panel);border:2px solid #b4303a;border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:8px;box-shadow:0 8px 28px rgba(0,0,0,.28);font-size:14px;line-height:1.35}.d3-col b{font-size:15.5px}.ac-h{margin:10px 0 0;font-size:15.5px}.d3-pd[aria-pressed=true]{color:#0e7c86}.d3-pf{border-color:#0e7c86}.d3-pf .btn{white-space:normal}.d3-col .d3-pd{align-self:center;flex:none;border:0;background:none;min-height:36px;font-size:13px}.d3-col p{margin:0}.d3-col .row{display:flex;gap:8px;margin:0}.d3-col .btn{flex:1}@media (min-width:700px){.d3-col{bottom:64px}}.d3-gr{display:flex;flex-direction:column;gap:6px;font-size:14px;flex:none}.d3-gr>div{display:flex;justify-content:space-between;gap:10px}.d3-gr .t{border-top:1px solid var(--line);padding-top:6px;font-size:15px}.d3-gr b{white-space:nowrap}.pm-obs{border:1px solid var(--tape);border-radius:10px;padding:10px 12px;font-size:13.5px;line-height:1.4;display:flex;flex-direction:column;gap:6px;flex:none}.pm-obs p{margin:0}.pm-obs .btn{min-height:38px;font-size:13px;white-space:normal}.pm-selo{color:var(--muted);font-size:11.5px;font-weight:500;min-height:14px}" +
    "#toast{pointer-events:none}@media(max-width:760px) and (min-aspect-ratio:0/1){body:has(#pjDesk:not([hidden])) #toast{bottom:auto!important;top:calc(env(safe-area-inset-top,0px) + 112px)!important}}.d3-main{flex:1;min-height:0;display:flex}.d3-main .dk-stage{flex:1;min-width:0}" +
    ".d3-tools{flex:none;width:76px;display:flex;flex-direction:column;gap:4px;padding:6px;border-right:1px solid var(--line);background:var(--panel);overflow:auto}" +
    ".d3-t{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:54px;padding:4px 2px;border:1px solid transparent;border-radius:10px;background:none;font-size:11px;font-weight:600;line-height:1.1;text-align:center}" +
    ".d3-t svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.d3-t[aria-pressed=true]{background:var(--tape);color:var(--tape-ink)}.d3-t:disabled{opacity:.35}.d3-t.sep{margin-top:auto}@media(hover:hover){.d3-t:not([aria-pressed=true]):not(:disabled):hover{background:var(--panel-2)}}" +
    ".d3-side{position:relative;flex:none;width:326px;display:flex;flex-direction:column;border-left:1px solid var(--line);background:var(--ground)}.d3-side[hidden]{display:none}.d3-sh{flex:none;display:flex;align-items:center;gap:8px;padding:8px 8px 8px 12px;border-bottom:1px solid var(--line)}.d3-sh b{flex:1;font:700 18px var(--display)}.d3-sh .btn{min-height:34px;min-width:38px;padding:0 10px}" +
    ".d3-pn{flex:1;min-height:0;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:10px}.d3-pn[hidden]{display:none}.d3-pn.form{padding:0}.d3-pn .rm-body{padding:12px}.d3-pn .wz-bar,.d3-pn .wz-nav,.d3-pn .dk-backrow{display:none!important}.d3-pn .rm-wall{flex:none}.d3-pn .row{display:flex;flex-wrap:wrap;gap:6px}.d3-pn .row .btn{flex:1 1 auto}" +
    ".d3-pn .dk-pal{flex-direction:column;border:0;background:none;padding:0;gap:10px}.d3-pn .dk-tabs{flex-direction:row}.d3-pn .dk-tab{min-height:38px;font-size:13px}.d3-pn .dk-strip{flex-wrap:wrap;overflow:visible;touch-action:pan-y;gap:8px}.d3-pn .dk-th{width:92px;height:78px;font-size:11.5px;touch-action:pan-y;cursor:grab}" +
    ".d3-sw{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:8px}.d3-sw button{display:flex;flex-direction:column;gap:4px;padding:4px;border:2px solid transparent;border-radius:10px;background:none;font-size:11.5px;line-height:1.15;text-align:center}.d3-sw button i{display:block;height:44px;border-radius:7px;border:1px solid var(--line);background-size:cover}.d3-sw button[aria-pressed=true]{border-color:var(--tape);font-weight:700}" +
    ".d3-bar{flex-direction:row}.d3-bar .btn[aria-pressed=true]{background:var(--tape);border-color:var(--tape);color:var(--tape-ink)}#dkStage.d3 .dk-hint{top:auto;bottom:12px}#pjDesk.d3on #dkCfg{display:none}" +
    ".d3-pick{display:block;width:100%;height:44px;padding:2px;border:1px solid var(--line);border-radius:8px;background:var(--panel)}" +
    ".d3-tools[hidden]{display:none}.d3-volta{margin:8px 16px 0;flex:none}.d3amb #dkV3d,#pjDesk.dk-port.d3amb .dk-title{display:none}.c3-tx{flex:none}.c3-tx input{display:block;width:100%;box-sizing:border-box}.c3-strip{display:flex;flex-wrap:wrap;gap:8px}.c3-strip .dk-th svg{width:30px;height:30px}.d3-pn>.btn{flex:none}@media(max-width:760px),(max-aspect-ratio:1/1){.d3-main{flex-direction:column}.d3-side{order:2;width:auto;border-left:0;border-top:1px solid var(--line);max-height:44%}.d3-side.mods .d3-sh{display:none}.d3-tools{order:3;width:auto;flex-direction:row;border-right:0;border-top:1px solid var(--line);overflow-x:auto}.d3-t{flex:1 0 48px;min-height:50px;font-size:10.5px}.d3-t.sep{margin:0}.d3-pn{padding:8px}.d3-pn .dk-strip{flex-wrap:nowrap;overflow-x:auto;touch-action:pan-x}.d3-pn .dk-th{width:74px;height:68px;font-size:10.5px;touch-action:pan-x}.d3-pn .dk-pal{gap:6px}.d3-pn .c3-strip{flex:none;padding-bottom:4px}.d3amb .d3-bar{flex-wrap:wrap;justify-content:flex-end}.d3-bar{gap:4px}.d3-bar .btn{min-height:36px;padding:0 9px;font-size:12.5px}}";
  css.textContent += ".d3-ib{display:flex;align-items:center;gap:6px;min-height:40px;padding:0 12px;border:1px solid var(--line);border-radius:11px;background:var(--panel);font-size:13px;font-weight:600;white-space:nowrap}.d3-ib[hidden],.d3-acao[hidden]{display:none}.d3-ib svg{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.d3-ib[aria-pressed=true]{background:var(--tape);border-color:var(--tape);color:var(--tape-ink)}.d3-ib.del{color:#ff8f98;border-color:#a8444d}.d3-mao{position:absolute;left:8px;bottom:8px;z-index:3}.d3-acao{position:absolute;right:8px;bottom:8px;z-index:3;display:flex;align-items:center;gap:6px;max-width:calc(100% - 110px)}.d3-acao b{font-size:12.5px;padding:6px 10px;border-radius:9px;background:rgba(15,23,32,.78);color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.d3-vis{display:none}.c3-lst{display:flex;flex-direction:column;gap:6px;flex:none}.c3-lst>div{display:flex;gap:6px}.c3-lst .btn:first-child{flex:1;text-align:left;justify-content:flex-start;min-width:0}" +
    "@media(max-width:760px),(max-aspect-ratio:1/1){.d3-vis{display:flex;order:12;margin-left:auto;min-height:36px;padding:0 9px;background:#26384d;border-color:#34495f;color:#eef3f6}.d3-vis span{display:none}.dk-top .d3-modo button{padding:0 9px}.dk-top .dk-walls{gap:4px}.d3-bar{display:none}.d3-bar.ab{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:8px;border-radius:14px;background:var(--ground);border:1px solid var(--line);box-shadow:0 10px 30px rgba(0,0,0,.35);z-index:7;right:6px;top:6px}.d3-bar.ab .btn{min-height:42px}.d3-mao span,.d3-acao span{display:none}.d3-ib{min-width:42px;justify-content:center;padding:0 10px}.d3-acao{max-width:calc(100% - 70px)}.d3-t{flex:1 0 40px;min-height:42px;padding:3px 0;gap:1px;font-size:8.8px;letter-spacing:-.01em}.d3-t[data-t=undo]{position:sticky;right:-4px;background:var(--panel);box-shadow:-8px 0 8px -6px rgba(0,0,0,.18);border-radius:0}.d3-t svg{width:20px;height:20px}.d3-tools{padding:3px 4px;gap:2px}}";
  var bar = A.f("div", "d3-bar"), linB, denB;
  bar.appendChild(A.ma("Em ângulo", "", function () { vista("iso"); }));
  bar.appendChild(A.ma("De frente", "", function () { vista("frente"); }));
  bar.appendChild(A.ma("De cima", "", function () { vista("cima"); }));
  bar.appendChild(linB = A.ma("Linhas", "", function () { LINHAS = !LINHAS; linB.setAttribute("aria-pressed", LINHAS); draw(); })); linB.setAttribute("aria-pressed", "true"); bar.appendChild(denB = A.ma("Por dentro", "", function () { verDentro(!DENTRO); })); denB.setAttribute("aria-pressed", "false"); var movB; bar.appendChild(movB = A.ma("Móveis", "", function () { MOV = !MOV; movB.setAttribute("aria-pressed", MOV); draw(); })); movB.setAttribute("aria-pressed", "false"); movB.hidden = true; var medB = A.ma("Medir e linha guia", "", function () { if (!MED) return; if (MED.on()) abrir(volta); else { fechaCartao(); Ra.sel = null; selC = null; abrir("medir"); MED.liga(); } }); medB.setAttribute("aria-pressed", "false"); bar.appendChild(medB); var girB = A.ma("Girar peça", "", function () { if (tool === "girar") { selC = null; abrir(volta); return; } var at = selC && !selC.l && selC.s == null ? selC : null, sl = Ra.sel; if (at) girar(at); else if (sl && sl.i != null && sl.layer !== "comp") girarM({ wid: sl.wid || Ra.wid, l: sl.layer, i: sl.i }); else girar(null); }); girB.setAttribute("aria-pressed", "false"); bar.appendChild(girB); stage.appendChild(bar);
  /* ---------- celular: o desenho fica com a tela toda ---------- */
  var manual = false, MAO = false; // manual: a pessoa pediu para configurar; MAO: arrastar leva o desenho em linha reta
  var DEIT = "(max-height:520px) and (min-aspect-ratio:1/1)"; // celular deitado: barra fina, ícones de lado e painel só quando pede
  function cel() { return matchMedia("(max-width:760px),(max-aspect-ratio:1/1)," + DEIT).matches; }
  css.textContent += "@media" + DEIT + "{#pjDesk .dk-top{flex-wrap:nowrap;gap:6px;padding:3px max(8px,env(safe-area-inset-right,0px)) 3px max(8px,env(safe-area-inset-left,0px));min-height:0}#pjDesk .dk-top button{min-height:34px!important}#pjDesk .dk-top .pg-casa{width:36px;height:34px}#pjDesk .dk-top .pg-nome{flex:1 1 60px;padding:0 4px}#pjDesk .dk-top .pg-nome small{display:none}#pjDesk .dk-top .d3-modo{padding:2px;flex:none;width:auto}#pjDesk .dk-top .d3-modo button{min-height:30px!important;padding:0 9px}#pjDesk .dk-top .pg-v{padding:0 9px}#pjDesk .dk-top .dk-walls{gap:4px;flex:0 1 auto;overflow-x:auto}#pjDesk .dk-top .dk-w{min-width:34px;padding:0 6px}#pjDesk .d3-main{flex-direction:row;position:relative}#pjDesk .d3-tools{order:0;width:auto;flex:none;flex-direction:column;gap:0;padding:2px 3px 2px max(3px,env(safe-area-inset-left,0px));border-top:0;border-right:1px solid var(--line);overflow-x:hidden;overflow-y:auto}#pjDesk .d3-t{flex:1 0 34px;width:54px;min-height:34px;max-height:50px;padding:1px 0;gap:0;font-size:8.500px;letter-spacing:-.01em}#pjDesk .d3-t svg{width:18px;height:18px}#pjDesk .d3-t.sep{margin-top:0}#pjDesk .d3-side{position:absolute;right:0;top:0;bottom:0;order:2;width:min(300px,44%);max-height:none;border-top:0;border-left:1px solid var(--line);z-index:8;padding-right:env(safe-area-inset-right,0px);box-shadow:-8px 0 24px rgba(0,0,0,.18)}#pjDesk .d3-sh{display:flex;padding:2px 4px 2px 10px}#pjDesk .d3-sh .btn{min-height:38px;min-width:42px}#pjDesk .d3-pn{padding:8px}.d3-vis{display:flex;order:12;margin-left:0;min-height:34px;padding:0 9px;background:#26384d;border-color:#34495f;color:#eef3f6}.d3-vis span,.d3-mao span,.d3-acao span{display:none}.d3-bar{display:none}.d3-bar.ab{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:8px;border-radius:14px;background:var(--ground);border:1px solid var(--line);box-shadow:0 10px 30px rgba(0,0,0,.35);z-index:9;right:6px;top:6px}.d3-ib{min-width:42px;justify-content:center;padding:0 10px}#pjDesk #dkHint{bottom:6px;max-width:46%}}";
  var IV = { vista: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>', mao: '<path d="M7.500 12.500V6.200a1.500 1.500 0 0 1 3 0V11M10.500 11V4.500a1.500 1.500 0 0 1 3 0V11M13.500 11V5.700a1.500 1.500 0 0 1 3 0V12M16.500 12V8.200a1.500 1.500 0 0 1 3 0V15a6.500 6.500 0 0 1-6.500 6.500c-3 0-4.500-1.200-6-3.700L4.300 13.600c-.9-1.600 1.200-2.900 2.300-1.500l.9 1.200"/>', cfg: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', lixo: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>' };
  function ico(k, t, c, fn) { var b = A.f("button", "d3-ib " + (c || "")); b.type = "button"; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + IV[k] + "</svg>"; b.appendChild(A.f("span", "", t)); b.setAttribute("aria-label", t); b.addEventListener("click", fn); return b; }
  var maoB = ico("mao", "Mão", "d3-mao", function () { MAO = !MAO; if (MAO && OLHO) olhar(false); maoB.setAttribute("aria-pressed", MAO); cv.style.cursor = MAO ? "move" : "grab"; }); maoB.setAttribute("aria-pressed", "false");
  /* o olho: esconder e mostrar portas e frentes */
  var OL = window.__olho, OLHO = false, olHv = null, pe = A.f("div", "d3-pe"), pe2 = A.f("div", "d3-pe2"), ocB, tuB;
  IV.olho = '<path d="M3 10c2 3.300 5.200 5 9 5s7-1.700 9-5"/><path d="M5 13l-2 2.500M9.300 14.700L8.300 18M14.700 14.700l1 3.300M19 13l2 2.500"/>'; IV.fr = '<path d="M4 4h16v16H4zM12 4v16"/><path d="M3 21L21 3"/>';
  css.textContent += ".d3-pe{position:absolute;left:8px;bottom:8px;z-index:3;display:flex;flex-direction:column-reverse;align-items:flex-start;gap:6px;pointer-events:none}.d3-pe>div{display:flex;gap:6px}.d3-pe button{pointer-events:auto}.d3-pe .d3-mao{position:static}#pjDesk.fo .d3-pe{display:none!important}@media(max-width:760px),(max-aspect-ratio:1/1),(max-height:520px) and (min-aspect-ratio:1/1){.d3-olho span{display:none}.d3-acao{max-width:calc(100% - 164px)}}";
  var olB = ico("olho", "Esconder", "d3-olho", function () { olhar(!OLHO); }); olB.setAttribute("aria-pressed", "false"); olB.setAttribute("aria-label", "Esconder portas e gavetas");
  ocB = ico("fr", "Ocultar frentes", "", function () { OL.L.forEach(function (f) { if (!f.h) OL.poe(f, true); }); salvar(); }); tuB = ico("vista", "Mostrar tudo", "", function () { OL.tudo(); salvar(); });
  pe2.appendChild(ocB); pe2.appendChild(tuB); ocB.hidden = tuB.hidden = true; var pe1 = A.f("div"); pe1.appendChild(maoB); pe1.appendChild(olB); pe.appendChild(pe1); pe.appendChild(pe2); stage.appendChild(pe);
  var CUR = [IV.vista, IV.olho].map(function (d) { return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#fff" stroke-width="4.5">' + d + '</g><g stroke="#0b3b40" stroke-width="2">' + d + "</g></svg>") + '") 16 16, pointer'; }); // [aberto, fechado]
  function olhar(v) {
    if (!OL || v === OLHO) return; if (v) { if (MAO) maoB.click(); if (DENTRO) verDentro(false); fechaCartao(); if (tool === "mod" || tool === "medir" || tool === "girar" || Ra.sel || selC) { selC = null; abrir(volta === "mod" ? "mods" : volta); } if (cel()) { side.hidden = true; marcar(); } }
    OLHO = v; olHv = null; olB.setAttribute("aria-pressed", v); cv.style.cursor = "grab"; olhoBts(); draw(); if (v && !OL.L.length) A.Ga("Ainda não tem porta nem gaveta neste ambiente."); else if (v) A.Ga("Toque na porta ou na gaveta para esconder. Toque de novo no lugar dela para voltar.");
  }
  function olhoBts() { if (!OL) return; var c = !!con(), n = c ? 0 : OL.escondidas(); olB.hidden = c; ocB.hidden = c || !OLHO || n >= OL.L.length; tuB.hidden = !n; if (c && OLHO) { OLHO = false; olB.setAttribute("aria-pressed", "false"); } if (acO) { var q = olhoSel(); acO.hidden = !q.length; if (q.length) { var t = q.some(function (f) { return !f.h; }) ? "Ocultar frentes" : "Mostrar frentes"; if (acO.getAttribute("aria-label") !== t) { acO.setAttribute("aria-label", t); acO.title = t; acO.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (t[0] === "O" ? IV.olho : IV.vista) + "</svg><span>" + t + "</span>"; } } } }
  function olhoSel() { // as frentes do móvel escolhido
    if (!OL || con() || DENTRO) return []; if (selC) return selC.l || selC.s != null ? [] : OL.do({ wid: selC.wid, n: selC.n }); var q = Ra.sel; if (!q || q.i == null || q.layer === "comp") return []; var a = { wid: q.wid || Ra.wid, l: q.layer, i: q.i }, r = OL.do(a); if (!r.length) { a.canto = 1; try { if (!ler(A.Te(), a.wid, a.l).itens.some(function (m) { return m.i === q.i; })) r = OL.do(a); } catch (x) {} } return r;
  }
  function olhoEm(e) { var b = base(); return OL.acha(raio(e), function (id) { return !walls[id] || escondida(walls[id], b.e); }); }
  function olhoPassa(e) { var f = olhoEm(e); cv.style.cursor = f ? CUR[f.h ? 0 : 1] : "grab"; if ((olHv && olHv.id) !== (f && f.id)) { olHv = f; pedir(); } }
  function olhoToca(e) { var f = olhoEm(e); if (!f) return; OL.poe(f, !f.h); salvar(); if (e.pointerType === "mouse") olhoPassa(e); }
  var visB = ico("vista", "Vistas", "d3-vis", function (e) { e.stopPropagation(); bar.classList.toggle("ab"); visB.setAttribute("aria-pressed", bar.classList.contains("ab")); });
  function fechaVistas() { bar.classList.remove("ab"); visB.setAttribute("aria-pressed", "false"); }
  bar.addEventListener("click", function (e) { if (e.target.closest(".btn")) fechaVistas(); });
  document.addEventListener("pointerdown", function (e) { if (bar.classList.contains("ab") && !bar.contains(e.target) && !visB.contains(e.target)) fechaVistas(); }, true);
  /* botões do que está escolhido: configurar e excluir, sempre à vista */
  var acao = A.f("div", "d3-acao"), acT = A.f("b"), acC, acX, acO; acao.hidden = true; acao.appendChild(acT);
  acao.appendChild(acC = ico("cfg", "Configurar", "", function () { manual = true; if (con()) { CON.configurar(); return; } var q = Ra.sel; if (selC) editarC(selC); else if (q) editar(q.wid || Ra.wid, q.layer, q.i); }));
  acao.appendChild(acO = ico("olho", "Ocultar frentes", "", function () { var q = olhoSel(), v = q.some(function (f) { return !f.h; }); q.forEach(function (f) { if (f.h !== v) OL.poe(f, v); }); salvar(); }));
  acao.appendChild(acX = ico("lixo", "Excluir", "del", function () { manual = false; if (con()) CON.excluir(); else excluirSel(); })); stage.appendChild(acao);
  function escolhido() { // nome do que está escolhido agora
    if (con()) return CON.escolhido(); if (drag || cdr || MED && MED.on()) return "";
    if (selC) { var c = acharC(selC); return c ? selC.l || selC.s != null ? C.T[c.t].n : C.tit(c) : ""; }
    var q = Ra.sel; if (!q || q.i == null || q.layer === "comp") return ""; var m = ler(A.Te(), q.wid || Ra.wid, q.layer).itens.filter(function (x) { return x.i === q.i; })[0]; return m ? A.ve(m.it).replace(/^./, function (y) { return y.toUpperCase(); }) : "Canto L";
  }
  function pintaAcao() { if (NACAPA) return; olhoBts(); var n = ""; try { n = FOTO ? "" : escolhido(); } catch (x) {} if (acao.hidden !== !n) acao.hidden = !n; if (!n) return; if (acT.textContent !== n) { acT.textContent = n; acX.setAttribute("aria-label", "Excluir " + n.toLowerCase()); } var h = !side.hidden && (tool === "mod" || tool === "girar" || con()); if (acC.hidden !== h) acC.hidden = h; }
  function excluirSel() {
    var s = selC; if (s && s.s != null) { acharC({ wid: s.wid, n: s.n }).leds.splice(s.s, 1); fecharMod(); salvar(); }
    else if (s && s.l) { mudarCps(s.wid, s.l, s.i, function (cp) { cp.splice(s.n, 1); }); fecharMod(); salvar(); }
    else if (s) { A.He({ id: s.wid }).comps.splice(s.n, 1); fecharMod(); salvar(); }
    else apagarSel(); A.Ga("Excluído. Dá para desfazer.");
  }
  function verDentro(v) { if (v && OLHO) olhar(false); DENTRO = v; denB.setAttribute("aria-pressed", v); draw(); }
  var tag = A.f("div", "d3-tag"); tag.hidden = true; document.body.appendChild(tag);
  var trash = A.f("div", "d3-trash", "Solte aqui para excluir"); trash.hidden = true;

  /* ---------- tela única: ferramentas, 3D e painel ---------- */
  var IC = {
    sug: '<path d="M9 18h6M10 21h4M8.500 15c-1.700-1.200-2.700-3-2.700-5a6.200 6.200 0 0 1 12.400 0c0 2-1 3.800-2.700 5z"/><path d="M12 8v4M10 10h4"/>',
    mods: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4z"/><path d="M16.500 14v5M14 16.500h5"/>', cores: '<path d="M4 12l8-8 7 7-8 8a2 2 0 0 1-3 0l-4-4a2 2 0 0 1 0-3z"/><path d="M5 12h13M20.500 15c1 1.600 1.500 2.500 1.500 3.300a1.500 1.500 0 0 1-3 0c0-.8.500-1.700 1.500-3.300z"/>',
    config: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', eletro: '<path d="M8 3h8v5l4 5H4l4-5z"/><path d="M4 18h16M8 18v2M16 18v2"/>',
    granito: '<path d="M3 9l4-4h14l-4 4zM3 9h14v3H3zM17 9l4-4v3l-4 4zM5 12v7M15 12v7M19 10v6"/>',
    preco: '<circle cx="12" cy="12" r="8.500"/><path d="M14.800 9c-.5-1-1.500-1.500-2.800-1.500-1.600 0-2.800.8-2.800 2.100 0 3 5.800 1.500 5.800 4.600 0 1.400-1.300 2.300-3 2.300-1.500 0-2.600-.6-3.100-1.700M12 6v12"/>',
    tamp: '<path d="M7 5h10v14H7z"/><path d="M3.500 4v16M20.500 4v16"/>',
    prod: '<path d="M3 20V10l6 4v-4l6 4V5h6v15zM7 17h2M12 17h2M17 17h1"/>',
    undo: '<path d="M8 5L4 9l4 4"/><path d="M4 9h10a5 5 0 0 1 0 10h-3"/>', redo: '<path d="M16 5l4 4-4 4"/><path d="M20 9H10a5 5 0 0 0 0 10h3"/>'
  };
  var main = A.f("div", "d3-main"), tools = A.f("div", "d3-tools"), side = A.f("div", "d3-side"), sh1 = A.f("div", "d3-sh"), sTit = A.f("b"), pnMods = A.f("div", "d3-pn"), pnForm = A.f("div", "d3-pn form"), pnLivre = A.f("div", "d3-pn"), botoes = {}, tool = "mods", volta = "mods", undoB, redoB, corpo = $("pjBody"), paredeForm = null;
  tools.setAttribute("role", "toolbar"); tools.setAttribute("aria-label", "Ferramentas");
  function bot(k, t, fn, c) { var b = A.f("button", "d3-t" + (c || "")); b.type = "button"; b.dataset.t = k; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + "</svg>"; b.appendChild(A.f("span", "", t)); b.addEventListener("click", fn); tools.appendChild(b); return b; }
  var TOOLS = [["mods", "Módulos"], ["cores", "Cores"], ["tamp", "Acabamento", "Acabamentos"], ["config", "Ajustes", "Ajustes de configurações"], ["granito", "Granito"], ["eletro", "Cuba e coifa"], ["preco", "Orçamento"]];
  bot("sug", "Sugerir", function () { window.__sugerir && window.__sugerir(); }, " sug");
  TOOLS.forEach(function (t) { botoes[t[0]] = bot(t[0], t[1], function () { if (tool === t[0] && !side.hidden) { side.hidden = true; marcar(); } else abrir(t[0]); }); });
  bot("prod", "Produzir", function () { window.__progProduzir(); }, " prod");
  undoB = bot("undo", "Desfazer", function () { desfazer(); }, " sep"); redoB = bot("redo", "Refazer", function () { refazer(); }); undoB.disabled = redoB.disabled = true;
  sh1.appendChild(sTit); sh1.appendChild(A.ma("✕", "", function () { if (tool === "mod") fecharMod(); else if (tool === "medir" || tool === "girar") { selC = null; abrir(volta); } else { side.hidden = true; if (con()) { requestAnimationFrame(function () { pedir(); }); return; } marcar(); } })); sh1.lastChild.setAttribute("aria-label", "Fechar painel");
  [sh1, pnMods, pnForm, pnLivre].forEach(function (e) { side.appendChild(e); });
  function montarTela() {
    var desk = $("pjDesk"); desk.classList.add("d3on"); desk.insertBefore(main, stage); main.appendChild(tools); main.appendChild(stage); main.appendChild(side);
    pnMods.appendChild(document.querySelector("#pjDesk .dk-pal")); pnMods.appendChild(A.f("p", "rm-note", "Arraste o módulo para o ambiente e solte na parede. Um clique coloca no primeiro lugar livre."));
    document.body.classList.add("d3app");
    desk.querySelector(".dk-top").appendChild(modoD = chaves("moveis")); desk.querySelector(".dk-top").appendChild(visB); fazCon();
    var v = $("dkV3d").querySelector("span"); if (v) v.textContent = "Gerar imagem"; $("dkV3d").setAttribute("aria-label", "Gerar imagem"); window.__progTopo && window.__progTopo();
    if (window.ResizeObserver) new ResizeObserver(function () { if (Ra.on && cam && cam.c) { if (con()) { draw(); CON.cabe(); return; } if (!mexeu) { tamanho(); vista(ultVista, true); } draw(); } }).observe(stage);
    // o formulário do app mora no painel enquanto esta tela está aberta e volta para a tela "Projetar" quando ela abre
    new MutationObserver(function () { if (!$("proj").hidden && corpo.parentNode !== $("proj")) { $("proj").appendChild(corpo); [].forEach.call(corpo.children, function (c) { c.hidden = false; }); A.ne(); } }).observe($("proj"), { attributes: true, attributeFilter: ["hidden"] });
    new MutationObserver(filtrar).observe(corpo, { childList: true });
    abrir("mods");
  }
  /* as duas etapas, sempre com os mesmos nomes: Construir ambiente / Projetar móveis */
  var modoD = null, pnCon = A.f("div", "d3-pn");
  function modo(amb) { // troca as ferramentas da tela: Construir ambiente <-> Projetar móveis
    modoD.children[0].setAttribute("aria-pressed", amb); modoD.children[1].setAttribute("aria-pressed", !amb);
    tools.hidden = amb; CON.barra.hidden = !amb; pnCon.hidden = !amb; denB.hidden = amb; medB.hidden = girB.hidden = amb; if (amb && MED) MED.sair(); movB.hidden = !amb; $("pjDesk").classList.toggle("d3amb", amb);
    if (amb) { pnMods.hidden = pnForm.hidden = pnLivre.hidden = true; side.hidden = false; } else { side.classList.remove("mods"); }
  }
  function abrirCon() {
    if (!ligar()) { window.__formAmbiente("planta"); return; } var r = A.Za();
    window.__masEnter && window.__masEnter(); if (r.wz) { r.wz.mode = "3d"; r.wz.step = "planta"; }
    ["home", "lib", "room", "proj", "pjOrc", "pjView"].forEach(function (i) { var e = $(i); if (e) e.hidden = true; }); if ($("rmFix") && !$("rmFix").hidden) $("rmFix").hidden = true;
    fechaCartao(); if (drag) soltar({ clientX: 0, clientY: 0 }, true); Ra.on = true; Ra.cfg = false; Ra.sel = null; selC = null; tool = "mods"; $("pjDesk").hidden = false; dispatchEvent(new Event("resize"));
    if (!r.paredes.some(function (x) { return x.id === Ra.wid; })) Ra.wid = r.paredes.length ? r.paredes[0].id : null;
    if (cam) cam.c = null; modo(true); CON.entrar(); A.io(); requestAnimationFrame(function () { draw(); CON.camera(); });
  }
  function sairCon() { if (!con()) return; CON.sairModo(); modo(false); pilha = []; frente = []; ultimo = estado(); botoesHist(); if (cam) cam.c = null; abrir("mods"); }
  function fazCon() {
    CON = window.__construir3d({
      A: A, cv: cv, lado: side, pn: pnCon, LINES: 1, cel: cel, marcar: marcar, cam: function () { return cam; }, segs: function () { return segs; }, raio: raio, base: base, projetar: projetar, ponto: ponto, solto: solto, caixaTri: caixaTri, naParede: function (ev) { return naParede(ev, 0); },
      montar: montar, pintar: pintar, draw: draw, vista: vista, titulo: function (x) { sTit.textContent = x; }, oculta: function (id) { return !!(walls[id] && cam.c && escondida(walls[id], base().e)); },
      irPara: function (f, ja) { mexeu = true; f.wid = Ra.wid; if (ja || !cam.c) { cam.c = f.c; cam.yaw = f.yaw; cam.pitch = f.pitch; cam.dist = f.dist; anim = null; } else { anim = f; f.t0 = performance.now(); f.de = { c: cam.c.slice(), yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist }; } pedir(); },
      tag: function (ev, x, ruim) { tag.textContent = x; tag.classList.toggle("bad", !!ruim); tag.hidden = false; tag.style.top = Math.max(34, ev.clientY - 46) + "px"; var h = tag.offsetWidth / 2 + 8; tag.style.left = Math.max(h, Math.min(innerWidth - h, ev.clientX)) + "px"; },
      semTag: function () { tag.hidden = true; trash.hidden = true; trash.classList.remove("on"); }, noLixo: function (ev) { var o = sobreLixo(ev); trash.classList.toggle("on", o); return o; },
      empurra: function (id, dx) { // a parede cresceu pela esquerda: os móveis ficam onde estavam
        ["balcao", "aereo", "alto"].forEach(function (l) { var ini = foto(); if (!ler(A.Te(), id, l).itens.length) return; var r = aplicar(ini, l, id, function (q) { q.itens.forEach(function (m) { m.a = Math.max(0, m.a + dx); }); return null; }); if (!r.ok) voltar(ini); });
        (A.He({ id: id }).comps || []).forEach(function (c) { c.x = Math.max(0, Math.round(c.x + dx)); });
      },
      puxar: function (b, pegar2, toque) { // miniatura da lista: arrastar ou tocar
        var o = null;
        b.addEventListener("pointerdown", function (e) { if (o) return; o = { x: e.clientX, y: e.clientY, id: e.pointerId, m: e.pointerType === "mouse", on: false }; if (o.m) try { b.setPointerCapture(e.pointerId); } catch (x) {} });
        b.addEventListener("pointermove", function (e) { if (!o || e.pointerId !== o.id) return; var dx = e.clientX - o.x, dy = e.clientY - o.y; if (!o.on) { if (!(o.m ? Math.hypot(dx, dy) > 5 : deLado() ? Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * .7 : Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx) * .7)) return; o.on = true; try { b.setPointerCapture(e.pointerId); } catch (x) {} b.classList.add("dragging"); pegar2(e); } e.preventDefault(); CON.move(e); });
        function fim(e, c) { if (!o || e.pointerId !== o.id) return; var on = o.on; o = null; b.classList.remove("dragging"); if (on) CON.up(e, c); else if (!c) toque(); }
        b.addEventListener("pointerup", function (e) { fim(e, false); }); b.addEventListener("pointercancel", function (e) { fim(e, true); });
      },
      moveis: function () { sairCon(); $("pjDesk").hidden = true; window.__openDesk(Ra.wid); abrir("mods"); }, sair: function () { sairCon(); A.mn(); }
    });
    main.insertBefore(CON.barra, tools); side.appendChild(pnCon); CON.barra.hidden = true; pnCon.hidden = true;
    ["dkBack", "dkOk"].forEach(function (i) { $(i).addEventListener("click", function (e) { if (!con()) return; e.stopImmediatePropagation(); if (i === "dkOk") CON.concluir(); else { window.__masLeave(); } }, true); });
    $("dkWalls").addEventListener("click", function (e) { if (con() && e.target.closest(".dk-w")) CON.escolher(Ra.wid); });
  }
  function chaves(onde) {
    var d = A.f("div", "d3-modo"); d.setAttribute("role", "group"); d.setAttribute("aria-label", "Etapa");
    [["amb", "Construir ambiente"], ["moveis", "Projetar móveis"]].forEach(function (m) {
      var b = A.f("button", "", m[1].split(" ")[0]); b.appendChild(A.f("span", "pg-lg", " " + m[1].split(" ")[1])); b.setAttribute("aria-label", m[1]); b.type = "button"; b.setAttribute("aria-pressed", m[0] === onde);
      b.addEventListener("click", function () {
        if (m[0] === "moveis") { if (con()) CON.concluir(); else if (onde !== "moveis") window.__projetarMoveis(); return; }
        if (!con()) abrirCon();
      }); d.appendChild(b);
    }); return d;
  }
  (function () { var h = document.querySelector("#room .rm-head"); if (h) { var c = chaves("amb"); h.parentNode.insertBefore(c, h.nextSibling); var b = A.ma("‹ Voltar para o ambiente em 3D", "d3-volta", abrirCon); h.parentNode.insertBefore(b, c.nextSibling); } })();
  function marcar() { TOOLS.forEach(function (t) { botoes[t[0]].setAttribute("aria-pressed", !side.hidden && tool === t[0]); }); }
  function abrir(k, wid) {
    if (OLHO && (k === "mod" || k === "medir" || k === "girar" || k === "tamp" || k === "cores")) olhar(false);
    if (k !== "mod" && Ra.sel) Ra.sel = null;
    if (tool !== k) pnLivre.scrollTop = 0;
    tool = k; if (k !== "mod" && k !== "parede" && k !== "medir" && k !== "girar") volta = k; if (typeof girB !== "undefined" && girB) girB.setAttribute("aria-pressed", k === "girar"); if (k !== "medir" && MED) MED.sair(); paredeForm = wid || null; side.hidden = k === "mod" && cel() && !manual; if (k !== "mod") manual = false; side.classList.toggle("mods", k === "mods");
    var form = k === "config" || k === "eletro" || k === "preco" || k === "parede";
    pnMods.hidden = k !== "mods"; pnForm.hidden = !form; pnLivre.hidden = form || k === "mods";
    if (form) { pnForm.appendChild(corpo); A.ne(); filtrar(); corpo.scrollTop = 0; pnForm.scrollTop = 0; }
    if (k === "medir") { pnLivre.textContent = ""; pnLivre.appendChild(MED.painel); sTit.textContent = "Medir"; }
    if (k === "cores") cores();
    if (k === "granito") granito(); if (k === "tamp") tamponar();
    var t = TOOLS.filter(function (x) { return x[0] === k; })[0]; if (t) sTit.textContent = t[2] || t[1]; else if (k === "parede") sTit.textContent = "Ajustes da parede " + wid;
    marcar(); pedir();
  }
  function filtrar() {
    if (corpo.parentNode !== pnForm) return;
    var amb = A.aa().amb || "cozinha", quer = { config: ["tipo", "med"], eletro: (amb === "cozinha" || amb === "banheiro" ? ["cuba"] : []).concat(amb === "cozinha" ? ["coifa"] : []), preco: ["preco"] }[tool] || [];
    [].forEach.call(corpo.children, function (c) { var h = tool === "parede" ? c.dataset.st !== "w:" + paredeForm : quer.indexOf(c.dataset.pn) < 0; if (c.hidden !== h) c.hidden = h; });
    if (tool === "eletro" && !quer.length && !corpo.querySelector(".d3-vz")) corpo.appendChild(A.f("p", "rm-note d3-vz", "Cuba, coifa e cooktop aparecem quando o tipo de ambiente é cozinha ou banheiro."));
    var z = corpo.querySelector(".d3-vz"); if (z) z.hidden = tool !== "eletro" || !!quer.length;
  }
  function fecharMod() { Ra.sel = null; selC = null; manual = false; abrir(volta); if (cel()) { side.hidden = true; marcar(); } }

  /* ---------- cores ---------- */
  var alvoCor = "portas", PAR = [["Branco", "#f4f3ef"], ["Gelo", "#e8e4dc"], ["Areia", "#d9ccb4"], ["Fendi", "#b9ab9a"], ["Cinza claro", "#c9ccce"], ["Cinza", "#8f9498"], ["Grafite", "#4a4f55"], ["Verde sálvia", "#a9b7a0"], ["Azul névoa", "#a9bccb"], ["Terracota", "#b8694c"]],
    PIS = [["Porcelanato claro", "#dcd8d0"], ["Bege", "#cbb99c"], ["Cimento", "#a5a5a2"], ["Grafite", "#55585b"], ["Madeira clara", "#c49a6c"], ["Madeira escura", "#7a5236"]];
  function pintarAlvo(k, v) {
    var p = A.aa(), room = A.Za();
    if (k === "portas" || k === "caixa") p[k] = v; else if (k === "portasA") { if (v) p.portasA = v; else delete p.portasA; } else if (k === "tampo") p.tampoCor = v; else if (k === "piso") { room.piso.cor = v; room.piso.manual = true; }
    else { var id = k.slice(2), q = room.paredes.filter(function (x) { return x.id === id; })[0]; if (!q) return; var auto = room.paredes.map(function (x) { return x.cor || A.Fe().autoCor(x); }); room.paredes.forEach(function (x, n) { x.cor = auto[n]; }); /* parede sem cor copiava a da vizinha */ q.cor = v; q.corMan = true; if (p.texP && p.texP[id]) p.texP[id].on = false; }
    A.Ea();
  }
  /* granito: uma pedra só sobre toda a bancada, com a metragem e o valor à parte dos móveis */
  function granito() {
    var p = A.aa(), b = pnLivre, G = A.Mr.filter(function (c) { return c.k === p.tampoCor; })[0] || A.Mr[0], pedra = G.hex && G.k !== "mdf", vivo = [];
    b.textContent = "";
    b.appendChild(A.f("p", "rm-note", "A pedra cobre toda a bancada. O app soma os metros sozinho e o valor sai separado dos móveis no orçamento."));
    var g = A.f("div", "d3-sw");
    A.Mr.forEach(function (c) {
      var x = A.f("button"), i = A.f("i"); x.type = "button"; x.setAttribute("aria-pressed", c.k === p.tampoCor); i.style.background = c.hex || "repeating-linear-gradient(45deg,#ccc 0 4px,#fff 4px 8px)";
      x.appendChild(i); x.appendChild(A.f("span", "", c.n)); x.addEventListener("click", function () { pintarAlvo("tampo", c.k); granito(); }); g.appendChild(x);
    });
    b.appendChild(g);
    b.appendChild(A.f("span", "rm-ang-t", "Rodapé dos balcões")); b.appendChild(A.rodOp(function (k) { A.kr().socCor = k; A.Ea(); granito(); }));
    if (A.rodCor() === "pedra") b.appendChild(A.f("p", "rm-note", "Na lista de corte fica só o sóculo, sem a peça da frente. A pedra do rodapé entra no valor do granito."));
    if (!pedra) { b.appendChild(A.f("p", "rm-note", G.hex ? "Tampo em MDF não entra como granito. Escolha uma pedra para calcular." : "Sem tampo. Escolha uma pedra para cobrir a bancada.")); return; }
    b.appendChild(A.f("span", "rm-ang-t", "Vãos de lava-louças e máquina"));
    b.appendChild(A.ee([{ k: "s", n: "Pedra por cima" }, { k: "n", n: "Cortar no vão" }], p.pedraVao === false ? "n" : "s", function (k) { p.pedraVao = k === "s"; A.Ea(); granito(); }));
    b.appendChild(A.f("p", "rm-note", "Vão livre de até 70 cm entre dois balcões também é coberto. Fogão de piso e geladeira cortam a pedra."));
    b.appendChild(A.f("span", "rm-ang-t", "Metragem"));
    var cx = A.f("div", "d3-gr"); b.appendChild(cx);
    function soma() {
      cx.textContent = ""; var T = A.Te(), tot = 0, n = 0;
      function lin(a, v, c) { var l = A.f("div", c || ""); l.appendChild(A.f("span", "", a)); l.appendChild(A.f("b", "", v)); cx.appendChild(l); }
      function m(v) { return (v / 1000).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " m"; }
      T.segs.forEach(function (s) { var pc = []; A.pedraTr(T.res[s.w.id].balcao).forEach(function (r) { A.Pt(r.a, r.b, A.Oe(s.w)).forEach(function (x) { if (x[1] - x[0] > 10) pc.push(x[1] - x[0]); }); }); pc.forEach(function (v, i) { lin("Parede " + s.w.id + (pc.length > 1 ? " · pedra " + (i + 1) : ""), m(v)); tot += v; n++; }); });
      if (!n) { cx.appendChild(A.f("p", "rm-note", "Coloque os balcões e a metragem aparece aqui.")); return; }
      lin("Total linear", m(tot), "t"); var rm = A.Ze().sum.rml; if (rm > 0) lin("Rodapé", m(rm * 1000)); var el = A.Ze().sum.eml; if (el > 0) lin("Espelho lateral, na parede do lado", m(el * 1000));
      var pr = p.precos; if (pr && pr.on) { var z = A.Zr(A.Ze()).pedra; if (z) { z.lines.forEach(function (l) { lin(l.a.replace(/ · .*/, "") + " (venda)", A.pe(l.vv)); }); if (z.lines.length > 1) lin("Total do granito", A.pe(z.v), "t"); } }
    }
    soma();
    if (p.precos && p.precos.on) {
      var gd = A.f("div", "rm-grid2");
      [["tampoML", "Custo do metro", A.Me("tampoML")]].concat(A.rodCor() === "pedra" ? [["rodapeML", "Metro do rodapé", Math.round(A.rodPr(+p.rodape || 150) * 100) / 100]] : [], [ ["margemPedra", "Margem (%)", Math.round((A.voP() - 1) * 100)]]).forEach(function (c) {
        var e = A.Ia(c[1], c[2] || "", function (v) { A.setP(c[0], v); soma(); }, ""); e.querySelector("input").inputMode = "decimal"; gd.appendChild(e);
      });
      b.appendChild(A.f("span", "rm-ang-t", "Preço")); b.appendChild(gd);
      b.appendChild(A.f("p", "rm-note", "50% de margem = custo × 1,5. A cuba usa a mesma margem."));
      b.appendChild(A.f("span", "rm-ang-t", "No orçamento")); b.appendChild(A.ee([{ k: "n", n: "Opcional, à parte" }, { k: "s", n: "Cliente vai levar" }], p.comPedra ? "s" : "n", function (k) { A.setJunto(k === "s"); }));
    } else b.appendChild(A.f("p", "rm-note", "Os preços estão desligados neste projeto. Ligue em Orçamento para ver o valor."));
  }
  function cores() {
    var p = A.aa(), room = A.Za(), b = pnLivre; b.textContent = "";
    var alvos = [["portas", "Portas e frentes"], ["portasA", "Portas dos aéreos"], ["caixa", "Caixas"], ["tampo", "Tampo"]].concat(room.paredes.map(function (x) { return ["p:" + x.id, "Parede " + x.id]; }), [["piso", "Piso"]]);
    if (!alvos.some(function (a) { return a[0] === alvoCor; })) alvoCor = "portas";
    b.appendChild(A.f("p", "rm-note", "Toque na peça no 3D, ou escolha aqui o que pintar:"));
    b.appendChild(A.ee(alvos.map(function (a) { return { k: a[0], n: a[1] }; }), alvoCor, function (k) { alvoCor = k; cores(); }));
    var mdf = alvoCor === "portas" || alvoCor === "caixa" || alvoCor === "portasA", par = room.paredes.filter(function (x) { return "p:" + x.id === alvoCor; })[0];
    var at = mdf ? p[alvoCor] || p.portas : alvoCor === "tampo" ? p.tampoCor : alvoCor === "piso" ? room.piso && room.piso.cor : par && par.cor, livre = !mdf && alvoCor !== "tampo";
    if (alvoCor === "piso" && room.piso && room.piso.img) { b.appendChild(A.f("p", "rm-note", "Este piso usa a foto que você tirou, por isso a cor não aparece. Para trocar, tire a foto do piso em \"Ambiente\".")); return; }
    var g = A.f("div", "d3-sw"), lista = mdf ? A.or : alvoCor === "tampo" ? A.Mr : (alvoCor === "piso" ? PIS : PAR).map(function (x) { return { k: x[1], n: x[0], hex: x[1] }; });
    function marca(v) { [].forEach.call(g.children, function (x) { x.setAttribute("aria-pressed", x.dataset.k === String(v)); }); }
    lista.forEach(function (c) {
      var x = A.f("button"), i = A.f("i"); x.type = "button"; x.dataset.k = c.k; i.style.background = c.hex ? c.wood ? "linear-gradient(90deg,transparent,rgba(0,0,0,.14) 22%,transparent 38%,rgba(0,0,0,.09) 60%,transparent 74%,rgba(0,0,0,.13)) " + c.hex : c.hex : "repeating-linear-gradient(45deg,#ccc 0 4px,#fff 4px 8px)";
      x.appendChild(i); x.appendChild(A.f("span", "", c.n)); x.addEventListener("click", function () { pintarAlvo(alvoCor, c.k); if (mdf) cores(); else marca(c.k); }); g.appendChild(x);
    });
    if (alvoCor === "portasA") b.appendChild(A.ee([{ k: "i", n: "Igual aos balcões" }, { k: "o", n: "Outra cor" }], p.portasA ? "o" : "i", function (k) { pintarAlvo("portasA", k === "i" ? "" : p.portas); cores(); }));
    if (mdf && alvoCor !== "portasA") { // caixas e portas podem ser de 15 ou 18, cada uma por si
      var ke = alvoCor === "portas" ? "espFrente" : "espCaixa"; b.appendChild(A.f("span", "rm-ang-t", alvoCor === "portas" ? "Espessura das portas e frentes" : "Espessura das caixas"));
      b.appendChild(A.ee([{ k: "15", n: "15 mm" }, { k: "18", n: "18 mm" }], String(w(p[ke]) || 18), function (k) { var c0 = colisoes(); p[ke] = +k; salvar(); cores(); conferir(c0); }));
      b.appendChild(A.f("span", "rm-ang-t", "Cor"));
    }
    marca(at); b.appendChild(g);
    if (mdf) {
      var qual = alvoCor; b.appendChild(A.f("span", "rm-ang-t", "Todas as cores, por fornecedor")); b.appendChild(A.lo(p[qual] || p.portas, function (v) { pintarAlvo(qual, v); marca(v); }));
      if (qual === "portas") { puxadores(b, p); if (window.__led) window.__led.escolhe(b, A, cores); b.appendChild(A.f("span", "rm-ang-t", "Rodapé dos balcões")); b.appendChild(A.rodOp(function (k) { A.kr().socCor = k; A.Ea(); cores(); })); }
      b.appendChild(A.f("p", "rm-note", qual === "portasA" ? "Vale para as portas de todos os aéreos." : qual === "portas" && p.portasA ? "Os aéreos estão com outra cor: escolha em \"Portas dos aéreos\"." : "A cor vale para todos os módulos do projeto."));
    }
    if (livre) {
      b.appendChild(A.f("span", "rm-ang-t", "Outra cor")); var c = document.createElement("input"); c.type = "color"; c.className = "d3-pick"; c.setAttribute("aria-label", "Outra cor"); c.value = /^#[0-9a-f]{6}$/i.test(at || "") ? at : "#e8e4dc";
      c.addEventListener("input", function () { pintarAlvo(alvoCor, c.value); marca(c.value); }); b.appendChild(c);
    }
  }
  /* ---------- fechamento na parede ---------- */
  function cfgFpar() { return Object.assign({ L: 36, modo: "perg" }, A.aa().fpar || {}); }
  function poeFpar(cp, k, L) { var f = cp.filter(function (c) { return c.t === "fpar"; })[0]; if (!f) { if (!L) return; f = { t: "fpar", p: Object.assign(C.T.fpar.padrao({}), { auto: 1 }) }; cp.push(f); } f.p["l" + k] = L; if (!+f.p.le && !+f.p.ld) cp.splice(cp.indexOf(f), 1); }
  function porFech(q, L) { // devolve "" se não coube, "ok" ou a largura nova do módulo quando precisou diminuir
    var s = walls[q.wid], ini = foto(), k = q.lado;
    if (q.l === "comp") {
      var c = A.He({ id: q.wid }).comps[q.i], t0 = C.calc(c, {}).tam[0], x0 = w(c.x), viz = vizinhos(q.wid, "c" + q.i), z1 = C.calc(c, {}).tam[1]; c.p["fl" + k] = L; var t1 = C.calc(c, {}).tam[0]; c.x = k === "e" ? 0 : Math.round(s.len - t1);
      var bate = function () { var a = w(c.x), b = a + C.calc(c, {}).tam[0]; return a < -1 || b > s.len + 1 || viz.some(function (o) { return !o.solta && Math.min(b, o.x1) - Math.max(a, o.x0) > 2 && o.z0 < z1; }); };
      if (!bate()) return "ok"; if (c.p.larg != null && w(c.p.larg) - (t1 - t0) >= 300) { c.p.larg = w(c.p.larg) - (L - q.d); c.x = k === "e" ? 0 : Math.round(s.len - C.calc(c, {}).tam[0]); if (!bate()) return String(Math.round(w(c.p.larg))); } voltar(ini); return "";
    }
    var od = ordem(q.wid, q.l, q.i), T0 = ler(A.Te(), q.wid, q.l).itens.map(function (x) { return [x.a, x.w]; }), p = A.aa(), preso = [p.cuba, p.cook, p.coifa].indexOf(q.wid) >= 0;
    function tenta(menos) { return aplicar(ini, q.l, q.wid, function (y) { var x = y.itens[od], g; x.cp = JSON.parse(JSON.stringify(x.cp || [])); poeFpar(x.cp, k, L); g = C.marg(x.cp); x.w -= menos; x.a = k === "e" ? g.e : s.len - g.d - x.w; return x; }); }
    var r = tenta(0), mexeu = r.ok && ler(A.Te(), q.wid, q.l).itens.some(function (x, n) { return n !== od && T0[n] && Math.abs(x.a - T0[n][0]) > 1; }); if (r.ok && !(mexeu && preso)) return "ok";
    var men = L - q.d; if (men > 0 && T0[od][1] - men >= 250 && !ler(A.Te(), q.wid, q.l).itens.some(function (x, n) { return n === od && x.it.k === "mont"; })) { /* o composto tem as medidas do local: o fechamento cresce para fora dele */ r = tenta(men); if (r.ok) return String(Math.round(T0[od][1] - men)); } r = tenta(0); if (r.ok) return "ok"; voltar(ini); return "";
  }
  function porFechs(l, L) { // l: lista de __encostos
    var col0 = colisoes(), n = 0, ruim = 0, menor = []; l.forEach(function (q0) { var q = window.__encostos(A.Te(), true).filter(function (o) { return o.wid === q0.wid && o.l === q0.l && o.lado === q0.lado; })[0]; if (!q) return; var r = porFech(q, L); if (!r) ruim++; else { n++; if (r !== "ok") menor.push(r); } });
    var f = cfgFpar(); f.L = L; A.aa().fpar = f; Ra.sel = null; if (tool === "mod") fecharMod(); salvar(); if (tool === "tamp" && !side.hidden) tamponar(); conferir(col0);
    A.Ga((n ? n + (n === 1 ? " fechamento" : " fechamentos") + " de " + L + " mm: " + window.__comoP(L) + "." : "") + (menor.length ? " Para caber, " + (menor.length === 1 ? "um móvel ficou com " + menor[0] + " mm." : menor.length + " móveis da ponta ficaram mais estreitos.") : "") + (ruim ? " Em " + ruim + " não coube." : "")); return n;
  }
  function outraMed(fn) { A.ye("Fechamento na parede", function (b) { var x = ""; b.appendChild(A.f("p", "rm-note", "15, 18 ou 25: uma tira de 80. 30 ou 36: duas tiras duplas. Outra medida: uma peça de frente, recuada.")); b.appendChild(A.Ia("Largura (mm)", "", function (y) { x = y; }, "50")); b.appendChild(A.ma("Usar esta largura", "primary", function () { var L = Math.round(w(x) || 50); if (L < 10 || L > 400) { A.Ga("Use uma medida entre 10 e 400 mm."); return; } A.ze(); fn(L); })); }); }
  function limpaFech() { // o módulo saiu da parede: o fechamento colocado pelo programa sai junto
    var T = A.Te(), n = 0; T.segs.forEach(function (s) { ["balcao", "aereo", "alto"].forEach(function (l) { T.res[s.w.id][l].mods.forEach(function (m) { if (!m.it || !A.cpOk(m)) return; var cp = A.cpMod(s.w, l, m.it.i), f = cp.filter(function (c) { return c.t === "fpar" && +c.p.auto; })[0]; if (!f) return; var g = C.marg(cp); if (+f.p.le && m.a - g.e > 100) { f.p.le = 0; n++; } if (+f.p.ld && s.len - m.b - g.d > 100) { f.p.ld = 0; n++; } if (!+f.p.le && !+f.p.ld) cp.splice(cp.indexOf(f), 1); }); }); }); return n;
  }
  function trocaFpar(L) { // muda a largura de todos os que já existem
    var T = A.Te(), l = []; T.segs.forEach(function (s) { ["balcao", "aereo", "alto"].forEach(function (y) { T.res[s.w.id][y].mods.forEach(function (m) { if (!m.it || !A.cpOk(m)) return; A.cpMod(s.w, y, m.it.i).forEach(function (c) { if (c.t === "fpar") ["e", "d"].forEach(function (k) { if (+c.p["l" + k]) l.push({ wid: s.w.id, l: y, i: m.it.i, lado: k, d: +c.p["l" + k] }); }); }); }); }); (A.He(s.w).comps || []).forEach(function (c, i) { ["e", "d"].forEach(function (k) { if (C.temFpar(c.t) && +c.p["fl" + k]) l.push({ wid: s.w.id, l: "comp", i: i, lado: k, d: +c.p["fl" + k] }); }); }); }); return l;
  }
  function fpars() { var T = A.Te(), o = []; segs.forEach(function (s) { A.cpDe(T, s.w).forEach(function (e) { if (e.c.t === "fpar" || C.temFpar(e.c.t)) { e.s = s; o.push(e); } }); }); return o; }
  function painelFpar(b) {
    var f = cfgFpar(), l = trocaFpar(), P = window.__encostos(A.Te(), true); b.appendChild(A.f("h3", "ac-h", "Fechamento na parede")); b.appendChild(A.f("p", "rm-note", "Tira entre o móvel e a parede do lado. Faz parte do móvel: a pedra e o rodapé vão junto até a parede."));
    var pad = [18, 36, 50].indexOf(+f.L) >= 0; b.appendChild(A.f("span", "rm-ang-t", "Largura")); b.appendChild(A.ee([{ k: "18", n: "18" }, { k: "36", n: "36" }, { k: "50", n: "50" }, { k: "o", n: pad ? "Outra" : f.L + " mm" }], pad ? String(f.L) : "o", function (k) { function vai(L) { var col0 = colisoes(), ruim = 0; f.L = L; A.aa().fpar = f; l.forEach(function (q) { if (!porFech(q, L)) ruim++; }); salvar(); tamponar(); conferir(col0); if (ruim) A.Ga("Em " + ruim + " não coube essa largura."); } if (k === "o") outraMed(vai); else vai(+k); }));
    b.appendChild(A.f("p", "rm-note", "Com " + f.L + " mm: " + window.__comoP(+f.L) + ".")); b.appendChild(A.f("span", "rm-ang-t", "Quando um móvel encostar na parede")); b.appendChild(A.ee([{ k: "perg", n: "Perguntar" }, { k: "auto", n: "Colocar sozinho" }, { k: "nao", n: "Não colocar" }], f.modo, function (k) { f.modo = k; A.aa().fpar = f; salvar(); tamponar(); }));
    var r = A.f("div", "row"); if (P.length) r.appendChild(A.ma("Colocar em " + (P.length === 1 ? "1 lado" : P.length + " lados") + " que encosta" + (P.length === 1 ? "" : "m"), "primary", function () { porFechs(P, +f.L); })); if (l.length) r.appendChild(A.ma("Tirar todos", "dk-del", function () { l.forEach(function (q) { var h = A.He({ id: q.wid }); if (q.l === "comp") { var c = h.comps[q.i]; c.p["fl" + q.lado] = 0; if (q.lado === "e") c.x = w(c.x) + q.d; } else poeFpar(A.cpMod({ id: q.wid }, q.l, q.i), q.lado, 0); (h.semF || (h.semF = {}))[q.l + q.lado] = 1; }); salvar(); tamponar(); })); b.appendChild(r);
    b.appendChild(A.f("p", "rm-note", l.length ? l.length + (l.length === 1 ? " lado com fechamento." : " lados com fechamento.") + " Para mudar um só, toque no móvel e abra \"Fechamento na parede\"." : P.length ? "" : "Nenhum móvel encostado em parede do lado.")); b.appendChild(A.f("h3", "ac-h", "Tamponamentos"));
  }
  function cartaoFpar(P) {
    var f = cfgFpar(), sempre = false, nm = { balcao: "balcão", aereo: "aéreo", alto: "armário alto" }; cartao = A.f("div", "d3-col d3-pf"); cartao.setAttribute("role", "alertdialog"); cartao.setAttribute("aria-label", "Fechamento na parede"); cartao.appendChild(A.f("b", "", "Colocar fechamento na parede?"));
    var q = P[0]; cartao.appendChild(A.f("p", "", P.length === 1 ? "O móvel (" + (nm[q.l] || C.tit(A.He({ id: q.wid }).comps[q.i]).toLowerCase()) + ", parede " + q.wid + ") encosta na parede do lado " + (q.lado === "e" ? "esquerdo" : "direito") + ". Escolha a largura em mm:" : P.length + " lados de móveis encostam em parede. Escolha a largura em mm:"));
    function vai(L) { fechaCartao(); if (sempre) { f.modo = "auto"; f.L = L; A.aa().fpar = f; } porFechs(P, L); }
    var r = A.f("div", "row"); [18, 36, 50].forEach(function (L) { r.appendChild(A.ma(String(L), L === +f.L ? "primary" : "", function () { vai(L); })); }); r.appendChild(A.ma("Outra", "", function () { fechaCartao(); outraMed(function (L) { vai(L); }); })); cartao.appendChild(r);
    var cs = A.ma("Colocar sozinho daqui para a frente", "d3-pd", function () { sempre = !sempre; cs.setAttribute("aria-pressed", sempre); cs.textContent = (sempre ? "✓ " : "") + "Colocar sozinho daqui para a frente"; }); cs.setAttribute("aria-pressed", "false"); cartao.appendChild(cs);
    cartao.appendChild(A.ma("Sem fechamento", "d3-pd", function () { fechaCartao(); P.forEach(function (o) { var h = A.He({ id: o.wid }); (h.semF || (h.semF = {}))[o.l + o.lado] = 1; }); salvar(); })); stage.appendChild(cartao);
  }

  /* ---------- tamponamentos do projeto todo ---------- */
  var NLAY = [["balcao", "Balcões"], ["aereo", "Aéreos"], ["alto", "Armários altos"]];
  function cfgTamp() { var t = Object.assign({ balcao: 1, aereo: 1, alto: 1, cor: "frente", esp: w(A.aa().espFrente) || 18, baixo: 0, cima: "0", piso: 0 }, A.aa().tamp || {}); return t; }
  function tampas() { var T = A.Te(), o = []; segs.forEach(function (s) { A.cpDe(T, s.w).forEach(function (e) { if (e.c.t === "tamp" || e.auto && e.c.p.tampa) { e.s = s; o.push(e); } }); }); return o; }
  function torresF() { var o = []; segs.forEach(function (s) { (A.He(s.w).comps || []).forEach(function (c) { if (c.t === "torre") o.push(c); }); }); return o; }
  function mexeTamp(wid, l, fn) { // muda os tamponamentos de uma camada da parede; se não couber, deixa como estava
    var ini = foto(), r = aplicar(ini, l, wid, function (q) { q.itens.forEach(function (x, od) { var cp = JSON.parse(JSON.stringify(x.cp || [])), i = -1; cp.forEach(function (c, k) { if (c.t === "tamp") i = k; }); var t = fn(od, i >= 0 ? cp[i].p : null); if (i >= 0) cp.splice(i, 1); if (t && (t.esq || t.dir || t.cima || t.baixo)) cp.push({ t: "tamp", p: t }); x.cp = cp; }); return true; });
    if (!r.ok) voltar(ini); return r.ok;
  }
  function ordem(wid, l, i) { var o = -1; ler(A.Te(), wid, l).itens.forEach(function (x, k) { if (x.i === i) o = k; }); return o; } // o número do módulo muda quando entra um vão; a ordem não
  function novoTamp(f, wid, l, i) { return Object.assign(C.par("tamp", ctxDe(wid, l, i) || {}), { esq: 0, dir: 0, cima: 0, baixo: 0, esp: +f.esp, cor: f.cor, piso: +f.piso || 0 }); }
  function tirarTamp() { segs.forEach(function (s) { NLAY.forEach(function (n) { if (A.Te().res[s.w.id][n[0]].mods.length) mexeTamp(s.w.id, n[0], function () { return null; }); }); }); torresF().forEach(function (c) { delete c.p.lcor; }); }
  function porTamp() {
    var f = cfgTamp(), col0 = colisoes(), falhou = 0, canto = 0, n = 0; tirarTamp();
    NLAY.forEach(function (y) {
      var l = y[0]; if (!f[l]) return; var P = window.__pontas(A.Te(), l); segs.forEach(function (s) {
        var wid = s.w.id, q = {}; P.forEach(function (o) { if (o.wid !== wid) return; if (!o.ok) { canto++; return; } (q[o.i] || (q[o.i] = {}))[o.lado] = 1; });
        if (l === "aereo" && f.baixo) A.Te().res[wid].aereo.mods.forEach(function (m) { if (A.cpOk(m)) (q[m.it.i] || (q[m.it.i] = {})).baixo = 1; });
        if (l !== "balcao" && +f.cima !== 0 && A.aa().fech !== "sim") A.Te().res[wid][l].mods.forEach(function (m) { if (A.cpOk(m)) { var y = q[m.it.i] || (q[m.it.i] = {}); y.cima = 1; y.ct = f.cima; } });
        var N = {}, q0 = q; q = {}; Object.keys(q0).forEach(function (i) { q[ordem(wid, l, +i)] = q0[i]; q0[i].i = +i; }); Object.keys(q).forEach(function (i) { var i0 = q[i].i; delete q[i].i; N[i] = Object.assign(novoTamp(f, wid, l, i0), q[i]); }); var lados = function (i) { return (q[i].esq || 0) + (q[i].dir || 0); }; if (!Object.keys(q).length) return;
        if (mexeTamp(wid, l, function (i) { return N[i] || null; })) { Object.keys(q).forEach(function (i) { n += lados(i); }); return; }
        Object.keys(q).forEach(function (i) { ["esq", "dir", "baixo", "cima"].forEach(function (k) { if (!q[i][k]) return; var ok = mexeTamp(wid, l, function (j, at) { if (j !== +i) return at; var t = Object.assign({}, at || Object.assign({}, N[i], { esq: 0, dir: 0, baixo: 0, cima: 0 })); t[k] = 1; return t; }); if (k === "esq" || k === "dir") { if (ok) n++; else falhou++; } }); }); // um lado de cada vez, para pôr os que cabem
      });
    });
    if (f.alto) torresF().forEach(function (c) { c.p.lcor = f.cor === "caixa" ? "" : f.cor; });
    pergFundo(f); A.aa().tamp = f; salvar(); tamponar(); conferir(col0);
    A.Ga(n || falhou || canto ? n + (n === 1 ? " lado tamponado." : " lados tamponados.") + (falhou ? " Em " + falhou + " não cabe: não tem espaço ao lado do módulo." : "") + (canto ? " Canto L não recebe tamponamento." : "") : "Nenhum lado aparecendo para tamponar.");
  }
  function pergFundo(f) { if (f.fq == null && (A.kr().fundo || "Rebaixado") === "Rebaixado") f.fq = 0; } // com tamponamento, o fundo pode ir por fora: pergunta uma vez
  function trocaTamp(k, v) { // cor e espessura valem também para os que já estão no projeto
    var f = cfgTamp(), ruim = 0; f[k] = v; A.aa().tamp = f; if ((k === "baixo" || k === "cima") && tampas().length) { segs.forEach(function (s) { ["aereo", "alto"].forEach(function (l) { if (k === "baixo" && l === "alto" || !f[l] || !A.Te().res[s.w.id][l].mods.length) return; mexeTamp(s.w.id, l, function (i, at) { var it = ler(A.Te(), s.w.id, l).itens[i]; if (!at && (!it || it.it.k === "vao")) return at; var t = Object.assign({}, at || novoTamp(f, s.w.id, l, it.i)); if (k === "baixo") t.baixo = +v; else { t.cima = +v !== 0 ? 1 : 0; if (t.cima) t.ct = v; } return t; }); }); }); }
    if (k === "cor" || k === "esp" || k === "piso") { segs.forEach(function (s) { NLAY.forEach(function (n) { if (tampas().some(function (e) { return e.wid === s.w.id && e.l === n[0]; }) && !mexeTamp(s.w.id, n[0], function (i, at) { if (!at) return null; at = Object.assign({}, at); at[k] = k === "esp" || k === "piso" ? +v : v; return at; })) ruim++; }); }); if (k === "cor") torresF().forEach(function (c) { if (c.p.lcor) c.p.lcor = v === "caixa" ? "" : v; }); }
    salvar(); tamponar(); if (ruim) A.Ga("Não coube essa espessura em " + ruim + (ruim === 1 ? " parede." : " paredes."));
  }
  function tamponar() {
    var b = pnLivre, f = cfgTamp(), n = 0, rol = b.scrollTop; b.textContent = ""; painelFpar(b); tampas().forEach(function (e) { if (e.c.t === "tamp") n += (+e.c.p.esq ? 1 : 0) + (+e.c.p.dir ? 1 : 0); });
    b.appendChild(A.f("p", "rm-note", "O programa coloca só nos lados que aparecem. Lado encostado em parede ou em outro móvel fica sem.")); b.appendChild(A.f("span", "rm-ang-t", "Onde")); var g = A.f("div", "row"); NLAY.forEach(function (y) { var x = A.ma(y[1], "ch-f", function () { trocaTamp(y[0], f[y[0]] ? 0 : 1); }); x.setAttribute("aria-pressed", !!f[y[0]]); g.appendChild(x); }); b.appendChild(g);
    var outra = /^mdf:/.test(f.cor); b.appendChild(A.f("span", "rm-ang-t", "Cor")); b.appendChild(A.ee([{ k: "frente", n: "Igual às portas" }, { k: "caixa", n: "Igual à caixa" }, { k: "o", n: "Outra cor" }], outra ? "o" : f.cor, function (k) { trocaTamp("cor", k === "o" ? "mdf:" + A.aa().portas : k); }));
    if (outra) b.appendChild(A.lo(f.cor.slice(4), function (v) { trocaTamp("cor", "mdf:" + v); }));
    b.appendChild(A.f("span", "rm-ang-t", "Espessura")); b.appendChild(A.ee(["15", "18", "25"].map(function (k) { return { k: k, n: k + " mm" }; }), String(f.esp), function (k) { trocaTamp("esp", k); }));
    b.appendChild(A.f("span", "rm-ang-t", "Lateral dos balcões")); b.appendChild(A.ee([{ k: "0", n: "Até embaixo da caixa" }, { k: "1", n: "Até o chão" }], +f.piso ? "1" : "0", function (k) { trocaTamp("piso", +k); }));
    b.appendChild(A.f("span", "rm-ang-t", "Tamponar embaixo dos aéreos")); b.appendChild(A.ee([{ k: "1", n: "Sim" }, { k: "0", n: "Não" }], f.baixo ? "1" : "0", function (k) { trocaTamp("baixo", +k); }));
    (function () { // portas dos aéreos que descem e servem de pega
      var p = A.aa(), g = Math.max(0, w(p.ptB)), rc = window.__recB(g), auto = p.tampRec == null || p.tampRec === "";
      function num(t, v, fn, st) { b.appendChild(A.f("span", "rm-ang-t", t)); var row = A.f("div", "d3-w"), i = document.createElement("input"); i.className = "rm-in"; i.type = "text"; i.inputMode = "text"; i.value = (v > 0 && t.indexOf("frente") > 0 ? "+" : "") + v; i.setAttribute("aria-label", t); i.addEventListener("change", function () { fn(i.value.trim() === "" ? null : Math.round(w(i.value.replace("+", "").replace("−", "-")))); }); row.appendChild(A.ma("−", "", function () { fn(v - st); })); row.appendChild(i); row.appendChild(A.ma("+", "", function () { fn(v + st); })); b.appendChild(row); }
      function poe(k, x) { if (x == null || x === "") delete p[k]; else p[k] = x; salvar(); tamponar(); }
      num("Portas dos aéreos: descer abaixo da caixa (mm)", g, function (x) { poe("ptB", Math.max(0, Math.min(100, x || 0)) || null); }, 5);
      if (g > 0) { b.appendChild(A.f("p", "rm-note", "A porta serve de pega por baixo. Para mudar um módulo só, toque nele.")); b.appendChild(A.f("span", "rm-ang-t", "Puxador nesses aéreos")); b.appendChild(A.ee([{ k: "0", n: "Sem puxador" }, { k: "1", n: "Com puxador" }], p.ptBpux ? "1" : "0", function (k) { poe("ptBpux", k === "1" ? 1 : null); })); }
      if (f.baixo) { num("Tamponamento de baixo: frente em relação à caixa (mm)", rc, function (x) { if (x != null && g > 0 && x > 0) { x = 0; A.Ga("Com a porta descendo, o tamponamento não pode passar da caixa: bateria na porta."); } poe("tampRec", x == null ? null : Math.max(-200, Math.min(60, x))); }, 5); b.appendChild(A.f("p", "rm-note", (rc > 0 ? "Passa " + rc + " mm da caixa." : rc < 0 ? "Fica " + -rc + " mm para trás da caixa, para caber a mão." : "Fica rente à caixa.") + (auto ? " Automático." : ""))); if (!auto) b.appendChild(A.ma("Voltar ao automático", "", function () { poe("tampRec", null); })); }
    })();
    b.appendChild(A.f("span", "rm-ang-t", "Tamponar em cima dos aéreos e armários altos")); if (A.aa().fech === "sim") b.appendChild(A.f("p", "rm-note", "Com o fechamento até o teto ligado, em cima já fica fechado.")); else b.appendChild(A.ee([{ k: "0", n: "Não" }, { k: "80", n: "Só 80 mm na frente" }, { k: "cheio", n: "Cheio" }], String(f.cima), function (k) { trocaTamp("cima", k); }));
    b.appendChild(A.f("span", "rm-ang-t", "Fundo dos móveis")); b.appendChild(A.ee([{ k: "Rebaixado", n: "Com rebaixo" }, { k: "Sobreposto", n: "Por fora da caixa" }], A.kr().fundo || "Rebaixado", function (k) { A.kr().fundo = k; salvar(); tamponar(); }));
    var r = A.f("div", "row"); r.appendChild(A.ma(tampas().length ? "Colocar de novo" : "Colocar nos lados que aparecem", "primary", porTamp)); if (tampas().length) r.appendChild(A.ma("Tirar todos", "dk-del", function () { tirarTamp(); salvar(); tamponar(); })); b.appendChild(r);
    b.appendChild(A.f("p", "rm-note", (n ? n + (n === 1 ? " lado tamponado" : " lados tamponados") + ", em destaque no 3D. " : "") + "Para pôr ou tirar um só, toque no 3D perto do lado do módulo."));
    b.scrollTop = rol; pedir();
  }
  function tocaTamp(ev) {
    var q = tocar(ev, true), r = raio(ev), t0 = q ? q.t : 1e9, ch = null; // tocou na própria chapa: vale o módulo dela
    tampas().forEach(function (e) { if (escondida(e.s, r.o)) return; e.r.caixas.forEach(function (k) { if (k[7] !== "tamponamento_lateral") return; var t = noRaio(r, e.s, [e.x + k[0], k[4], e.z + k[2]], [e.x + k[1], k[5], e.z + k[3]]); if (t != null && t < t0 + 1) { t0 = t; ch = [e, k]; } }); });
    if (ch) { var mc = caixas().filter(function (y) { return y.wid === ch[0].wid && y.l === ch[0].l && y.i === ch[0].i; })[0]; if (mc) q = { c: mc, h: [ch[1][0] < 0 ? mc.x0 : mc.x1] }; }
    if (!q) return; var c = q.c, f = cfgTamp(); if (c.i == null || c.i < 0 || !A.cpOk(c.m)) { A.Ga(c.m.k === "vao" ? "Aqui é um vão, não um módulo." : "Canto L não recebe tamponamento."); return; }
    var k = q.h[0] < (c.x0 + c.x1) / 2 ? "esq" : "dir", col0 = colisoes(), pos = false, od = ordem(c.wid, c.l, c.i), novo = novoTamp(f, c.wid, c.l, c.i), ok = mexeTamp(c.wid, c.l, function (i, at) { if (i !== od) return at; var t = Object.assign({}, at || novo); t[k] = +t[k] ? 0 : 1; pos = !!t[k]; return t; });
    if (!ok) { draw(); A.Ga("Não cabe aqui: não tem espaço ao lado do módulo."); return; } if (pos) { pergFundo(f); A.aa().tamp = f; } salvar(); tamponar(); conferir(col0); A.Ga("Lado " + (k === "esq" ? "esquerdo" : "direito") + (pos ? " tamponado." : " sem tamponamento."));
  }
  function conta(ev) { // no modo Cores: qual peça foi tocada
    var c = tocar(ev, true);
    if (c) { var s = c.c, h = c.h; return s.m.k === "vao" ? null : s.l === "balcao" && h[2] > s.z1 - 6 ? "tampo" : h[1] > s.d - 12 ? s.l === "aereo" && A.aa().portasA ? "portasA" : "portas" : "caixa"; }
    var r = raio(ev), best = null;
    segs.forEach(function (s) {
      if (escondida(s, r.o)) return; var dn = r.d[0] * s.n[0] + r.d[1] * s.n[1]; if (dn < 1e-4) return;
      var t = ((s.a[0] - r.o[0]) * s.n[0] + (s.a[1] - r.o[1]) * s.n[1]) / dn, x = (r.o[0] + r.d[0] * t - s.a[0]) * s.u[0] + (r.o[1] + r.d[1] * t - s.a[1]) * s.u[1], z = r.o[2] + r.d[2] * t;
      if (t > 0 && x >= 0 && x <= s.len && z >= 0 && z <= A.Ue(s.w) && (!best || t < best.t)) best = { t: t, k: "p:" + s.w.id };
    });
    return best ? best.k : r.d[2] < 0 ? "piso" : null;
  }

  /* ---------- WebGL ---------- */
  var DENTRO = false, LINHAS = true, mexeu = false, ultVista = "iso", arest = [];
  var gl = null, pr, loc = {}, draws = [], tex = {}, walls = {}, segs = [], cam = null, R = 4000, falhou = false;
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
  function ligar() {
    if (gl) return true; if (falhou) return false;
    try {
      gl = cv.getContext("webgl", { antialias: true, alpha: false }) || cv.getContext("experimental-webgl");
      if (!gl) throw new Error("sem webgl");
      iniciar();
      cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); });
      cv.addEventListener("webglcontextrestored", function () { tex = {}; draws = []; iniciar(); draw(); });
      stage.classList.add("d3"); montarTela(); return true;
    } catch (e) { gl = null; falhou = true; bar.hidden = true; cv.style.display = ov.style.display = "none"; return false; }
  }
  function iniciar() {
    pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec3 p;attribute vec3 n;attribute vec2 t;uniform mat4 M;varying vec3 vn;varying vec2 vt;varying vec3 vp;void main(){vn=n;vt=t;vp=p;gl_Position=M*vec4(p,1.0);}"));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, "precision mediump float;varying vec3 vn;varying vec2 vt;varying vec3 vp;uniform vec4 C;uniform float T;uniform sampler2D S;void main(){vec3 n=normalize(vn);float d=.80+.10*n.x*n.x+.14*max(n.z,0.0)-.12*max(-n.z,0.0);vec3 b=T>.5?texture2D(S,vt).rgb:C.rgb;if(T<-.5)d=1.0;gl_FragColor=vec4(b*d*clamp(.82+vp.z/9000.0,.82,1.0),C.a);}"));
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    ["M", "C", "T"].forEach(function (k) { loc[k] = gl.getUniformLocation(pr, k); });
    ["p", "n", "t"].forEach(function (k) { loc["a" + k] = gl.getAttribLocation(pr, k); });
  }
  function buf(a) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); return b; }
  function textura(nome) {
    if (tex[nome] && tex[nome].src === A.Vr(nome)) return;
    var src = A.Vr(nome), t = gl.createTexture(); tex[nome] = { t: t, src: src };
    gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([200, 180, 150, 255]));
    if (!src) return;
    var im = new Image();
    im.onload = function () {
      var c = document.createElement("canvas"); c.width = c.height = 512; c.getContext("2d").drawImage(im, 0, 0, 512, 512);
      gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); pedir();
    };
    im.src = src;
  }
  function hex(h) { return [1, 3, 5].map(function (i) { return parseInt((h || "#c8c8c8").substr(i, 2), 16) / 255; }); }
  /* arestas vivas: o lado que só um triângulo usa, ou que separa faces de direções diferentes */
  function contornos(v, out) {
    if (v.length > 900) return; var m = new Map();
    function k(p) { return Math.round(p[0] * 2) + "," + Math.round(p[1] * 2) + "," + Math.round(p[2] * 2); }
    for (var c = 0; c < v.length; c += 3) {
      var a = v[c], b = v[c + 1], d = v[c + 2], n = uni(cruz([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - a[0], d[1] - a[1], d[2] - a[2]])), q = [k(a), k(b), k(d)];
      for (var j = 0; j < 3; j++) {
        var x = q[j], y = q[(j + 1) % 3], id = x < y ? x + "|" + y : y + "|" + x, e = m.get(id);
        if (!e) m.set(id, { a: v[c + j], b: v[c + (j + 1) % 3], n: n, viva: true }); else if (Math.abs(dot(e.n, n)) > .93) e.viva = false; else e.viva = true;
      }
    }
    m.forEach(function (e) { if (e.viva) out.push(e.a[0], e.a[1], e.a[2], e.b[0], e.b[1], e.b[2]); });
  }
  /* monta a cena com o mesmo gerador do "Ver 3D" */
  function montar() {
    window.__verDentro = DENTRO; if (OL) OL.comeca(!NACAPA); var o; try { o = A.Fe().buildDae({ proj: !con() || MOV, scene: true }); } finally { window.__verDentro = false; if (OL) OL.on = false; } olhoBts();
    draws.forEach(function (d) { gl.deleteBuffer(d.p); gl.deleteBuffer(d.n); gl.deleteBuffer(d.t); }); draws = [];
    arest.forEach(function (d) { gl.deleteBuffer(d.p); }); arest = [];
    var lim = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], porMat = {}, lin = {};
    o.geoms.forEach(function (m) {
      var l = /parede ([A-Z]+)\)?$/.exec(m.name), wid = m.group === "Paredes" ? m.name.replace("Parede ", "") : l && /Janelas|Portas|Pontos|Canos/.test(m.group) ? l[1] : "";
      m.parts.forEach(function (s) {
        if (!s.v.length) return;
        var usaTex = !!(s.mat.tex && s.uv), ps = /^piso/i.test(m.name), k = (ps ? "piso" : wid) + "|" + s.mat.id + "|" + usaTex, g = porMat[k] || (porMat[k] = { piso: ps, wid: wid, mat: s.mat, tex: usaTex, l: [], n: 0 });
        g.l.push(s); g.n += s.v.length;
        if (LINHAS && !(s.mat.alpha < 1) && !/^LED/.test(s.mat.name)) contornos(s.v, lin[ps ? "#p" : wid] || (lin[ps ? "#p" : wid] = []));
      });
    });
    Object.keys(porMat).forEach(function (k) {
      var g = porMat[k], P = new Float32Array(g.n * 3), N = new Float32Array(g.n * 3), T = new Float32Array(g.n * 2), i = 0;
      g.l.forEach(function (s) {
        for (var c = 0; c < s.v.length; c += 3) {
          var a = s.v[c], b = s.v[c + 1], d = s.v[c + 2], n = uni(cruz([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - a[0], d[1] - a[1], d[2] - a[2]]));
          for (var j = 0; j < 3; j++, i++) {
            var v = s.v[c + j]; P.set(v, i * 3); N.set(n, i * 3); if (g.tex) T.set(s.uv[c + j], i * 2);
            for (var q = 0; q < 3; q++) { if (v[q] < lim[q]) lim[q] = v[q]; if (v[q] > lim[q + 3]) lim[q + 3] = v[q]; }
          }
        }
      });
      if (g.tex) textura(g.mat.tex);
      draws.push({ p: buf(P), n: buf(N), t: buf(T), cnt: g.n, col: hex(g.mat.hex), a: g.mat.alpha || 1, luz: /LED/.test(g.mat.name), tex: g.tex ? g.mat.tex : null, wid: g.wid, piso: g.piso });
    });
    Object.keys(lin).forEach(function (k) { if (lin[k].length) arest.push({ wid: k, p: buf(new Float32Array(lin[k])), cnt: lin[k].length / 3 }); });
    segs = o.segs; walls = {}; if (lim[0] > lim[3]) lim = [0, -3200, 0, 3200, 0, 2600];
    segs.forEach(function (s) { walls[s.w.id] = s; });
    R = Math.max(lim[3] - lim[0], lim[4] - lim[1], 2400);
    if (!cam) cam = { c: null, yaw: 0, pitch: .5, dist: 0, wid: null };
    cam.sala = [(lim[0] + lim[3]) / 2, (lim[1] + lim[4]) / 2, 900];
  }

  /* ---------- contas ---------- */
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cruz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function uni(a) { var l = Math.sqrt(dot(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function base() {
    var cp = Math.cos(cam.pitch), e = [cam.c[0] + cam.dist * cp * Math.cos(cam.yaw), cam.c[1] + cam.dist * cp * Math.sin(cam.yaw), cam.c[2] + cam.dist * Math.sin(cam.pitch)];
    var f = uni([cam.c[0] - e[0], cam.c[1] - e[1], cam.c[2] - e[2]]), r = uni(cruz(f, [0, 0, 1])), asp = cv.width / Math.max(1, cv.height);
    return { e: e, f: f, r: r, u: cruz(r, f), asp: asp, tan: Math.tan((asp < 1 ? .95 : .7) / 2) };
  }
  function matriz(b) {
    var r = b.r, u = b.u, f = b.f, e = b.e, n = 50, p = R * 8, a = 1 / b.tan, ax = a / b.asp, z = (p + n) / (n - p), zz = 2 * p * n / (n - p);
    return new Float32Array([ax * r[0], a * u[0], -z * f[0], f[0], ax * r[1], a * u[1], -z * f[1], f[1], ax * r[2], a * u[2], -z * f[2], f[2], -ax * dot(r, e), -a * dot(u, e), z * dot(f, e) + zz, -dot(f, e)]);
  }
  function raio(ev) {
    var q = cv.getBoundingClientRect(), b = base(), x = ((ev.clientX - q.left) / q.width * 2 - 1) * b.tan * b.asp, y = (1 - (ev.clientY - q.top) / q.height * 2) * b.tan;
    return { o: b.e, d: uni([b.f[0] + b.r[0] * x + b.u[0] * y, b.f[1] + b.r[1] * x + b.u[1] * y, b.f[2] + b.r[2] * x + b.u[2] * y]), dentro: ev.clientX >= q.left && ev.clientX <= q.right && ev.clientY >= q.top && ev.clientY <= q.bottom };
  }
  function escondida(s, e) { var m = [(s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2]; return (e[0] - m[0]) * s.n[0] + (e[1] - m[1]) * s.n[1] > 0 && cam.pitch < 1.35; }
  function ponto(s, x, d, z) { return [s.a[0] + s.u[0] * x - s.n[0] * d, s.a[1] + s.u[1] * x - s.n[1] * d, z]; }
  function projetar(p, b) {
    var v = [p[0] - b.e[0], p[1] - b.e[1], p[2] - b.e[2]], z = dot(v, b.f); if (z < 60) return null;
    return [(dot(v, b.r) / (z * b.tan * b.asp) + 1) / 2 * cv.clientWidth, (1 - dot(v, b.u) / (z * b.tan)) / 2 * cv.clientHeight];
  }
  function esF() { return w(A.aa().espFrente) || 18; }
  function prof(l) { var p = A.aa(); return l === "balcao" ? w(p.balcaoP) || 550 : l === "aereo" ? w(p.aereoP) || 350 : w(p.altoP) || 600; }
  /* parede e posição apontadas: na altura da frente do módulo; se bater no piso, vai para a parede mais perto */
  function apontar(ev, l) {
    var r = raio(ev); if (!r.dentro) return null;
    var D = prof(l), melhor = null;
    function bate(s, d) { // onde o raio cruza o plano a "d" da parede
      var p0 = ponto(s, 0, d, 0), dn = r.d[0] * s.n[0] + r.d[1] * s.n[1]; if (dn < 1e-4) return null;
      var t = ((p0[0] - r.o[0]) * s.n[0] + (p0[1] - r.o[1]) * s.n[1]) / dn; if (t <= 0) return null;
      return { t: t, x: (r.o[0] + r.d[0] * t - s.a[0]) * s.u[0] + (r.o[1] + r.d[1] * t - s.a[1]) * s.u[1], z: r.o[2] + r.d[2] * t };
    }
    segs.forEach(function (s) { // primeiro qual parede o dedo aponta; depois a posição na frente do módulo
      if (escondida(s, r.o)) return; var h = bate(s, 0);
      if (!h || h.x < -150 || h.x > s.len + 150 || h.z < 0 || h.z > A.Ue(s.w) + 500 || melhor && h.t >= melhor.t) return;
      var f = bate(s, D); melhor = { t: h.t, wid: s.w.id, x: f ? f.x : h.x };
    });
    if (melhor) return melhor;
    if (r.d[2] < -1e-4) {
      var tf = -r.o[2] / r.d[2], q = [r.o[0] + r.d[0] * tf, r.o[1] + r.d[1] * tf];
      segs.forEach(function (s) {
        if (escondida(s, r.o)) return;
        var v = [q[0] - s.a[0], q[1] - s.a[1]], x = v[0] * s.u[0] + v[1] * s.u[1], d = Math.abs(v[0] * s.n[0] + v[1] * s.n[1]);
        if (x < -300 || x > s.len + 300 || d > 3500) return;
        if (!melhor || d < melhor.d) melhor = { d: d, wid: s.w.id, x: x };
      });
    }
    return melhor;
  }
  /* caixas dos módulos, para tocar neles */
  function caixas() {
    var T = A.Te(), out = [];
    T.segs.forEach(function (s) {
      ["balcao", "aereo", "alto"].forEach(function (l) {
        var res = T.res[s.w.id][l];
        res.mods.forEach(function (m) {
          if (!m.it || m.k === "sobre" || m.k === "cantoB" || m.k === "vao" && !m.it.label) return;
          var z = A.Ne(m, l, res);
          out.push({ s: s, wid: s.w.id, l: l, i: m.it.i, m: m, x0: m.a, x1: m.b, z0: l === "balcao" && A.mRod(m, l, res.hs) ? 0 : z[0], z1: z[1], d: A.mP(m, l) + (m.k === "vao" || m.k === "nicho" ? 0 : esF()) });
        });
      });
    });
    return out;
  }
  function tocar(ev, ponto3) {
    var r = raio(ev), best = null;
    caixas().forEach(function (c) {
      var s = c.s, v = [r.o[0] - s.a[0], r.o[1] - s.a[1]];
      var o = [v[0] * s.u[0] + v[1] * s.u[1], -(v[0] * s.n[0] + v[1] * s.n[1]), r.o[2]], d = [r.d[0] * s.u[0] + r.d[1] * s.u[1], -(r.d[0] * s.n[0] + r.d[1] * s.n[1]), r.d[2]];
      var lo = [c.x0, 0, c.z0], hi = [c.x1, c.d, c.z1], t0 = 0, t1 = 1e9;
      for (var k = 0; k < 3; k++) {
        if (Math.abs(d[k]) < 1e-7) { if (o[k] < lo[k] || o[k] > hi[k]) return; continue; }
        var a = (lo[k] - o[k]) / d[k], b = (hi[k] - o[k]) / d[k]; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b));
      }
      if (t0 <= t1 && (!best || t0 < best.t)) best = { t: t0, c: c, h: [o[0] + d[0] * t0, o[1] + d[1] * t0, o[2] + d[2] * t0] };
    });
    return ponto3 ? best : best && best.c;
  }

  /* ---------- posições dos módulos (lê e grava no formato do app) ---------- */
  function ler(T, wid, l) {
    var res = T.res[wid][l], d = A.He({ id: wid }), fx = d.fix[l] || {}, itens = [], canto = null;
    res.mods.forEach(function (m) {
      if (!m.it || m.k === "sobre" || m.k === "cantoB") return;
      if (m.k === "cantoA") { canto = Object.assign({}, m.it, { w: m.it.fixed || 0 }); return; }
      if (m.k === "vao" && !m.it.label) return;
      var it = Object.assign({}, m.it), larg = Math.round(it.fixed || it.calc || m.b - m.a);
      if (it.k === "gavetas" && fx.corr && fx.corr[it.i]) it.corr = fx.corr[it.i];
      it.w = larg; itens.push({ it: it, a: m.a, w: larg, i: it.i, dz: fx.dz && fx.dz[it.i], md: fx.md && fx.md[it.i], cp: fx.cp && fx.cp[it.i] });
    });
    return { itens: itens, canto: canto, segs: res.segs };
  }
  function gravar(wid, l, itens, canto, sg) {
    var toks = [], alvo = [], d = A.He({ id: wid }), ult = -1;
    itens = itens.slice().sort(function (a, b) { return a.a - b.a; });
    sg.forEach(function (s, k) { if (itens.some(function (m) { return dentro(m, s); })) ult = k; });
    sg.forEach(function (s, k) {
      if (k > ult) return; var cur = s.a;
      function vao(g) { g = Math.round(g); if (g >= 2) { toks.push("vão " + g); alvo.push({ w: g }); cur += g; } }
      itens.forEach(function (m) { if (!dentro(m, s)) return; vao(m.a - cur); m.it.w = m.w; toks.push(A.Cr(m.it)); alvo.push({ w: m.w, m: m }); cur += m.w; });
      if (k < ult) vao(s.b - cur);
    });
    if (canto) { toks.push(A.Cr(canto)); alvo.push({}); }
    var gap = d.fix[l] && d.fix[l].gap; d[l] = toks.join(", ");
    var its = A.Pr(d[l], l).items, fx = { sig: its.map(function (i) { return i.k + (i.n || ""); }).join("|"), w: {} };
    if (gap) fx.gap = gap;
    its.forEach(function (it, i) {
      var q = alvo[i]; if (!q) return;
      if (q.w && Math.abs(it.w - q.w) > .5) fx.w[i] = q.w; // o texto entende medida pequena como cm
      if (q.m) { q.m.i = i; if (q.m.dz) (fx.dz = fx.dz || {})[i] = q.m.dz; if (q.m.md && Object.keys(q.m.md).length) (fx.md = fx.md || {})[i] = q.m.md; if (q.m.cp && q.m.cp.length) (fx.cp = fx.cp || {})[i] = q.m.cp; }
    });
    if (canto && d.fix[l] && d.fix[l].coc) fx.coc = d.fix[l].coc;
    d.fix[l] = fx;
  }
  function dentro(m, s) { var c = m.a + m.w / 2; return c >= s.a - 1 && c <= s.b + 1; }
  function ocupado(T, wid, l) { // armário alto não divide lugar com balcão nem aéreo
    var out = [];
    (l === "alto" ? ["balcao", "aereo"] : ["alto"]).forEach(function (o) {
      T.res[wid][o].mods.forEach(function (m) { if (m.k !== "sobre" && !(m.k === "vao" && (!m.it || !m.it.label || l !== "balcao" && o !== "balcao"))) { var k = C && m.it ? C.marg(A.cpMod({ id: wid }, o, m.it.i)) : { e: 0, d: 0 }; out.push([m.a - k.e, m.b + k.d]); } });
    });
    (A.He({ id: wid }).comps || []).forEach(function (c) { if ((c.t === "torre" || c.t === "tgel") && C) out.push([w(c.x), w(c.x) + C.calc(c, {}).tam[0]]); }); // a torre vai do chão até em cima
    return out;
  }
  function livres(sg, oc) {
    var L = sg.map(function (s) { return { a: s.a, b: s.b }; });
    oc.forEach(function (o) {
      var n = []; L.forEach(function (s) { if (o[1] <= s.a + 1 || o[0] >= s.b - 1) { n.push(s); return; } if (o[0] - s.a > 1) n.push({ a: s.a, b: o[0] }); if (s.b - o[1] > 1) n.push({ a: o[1], b: s.b }); }); L = n;
    });
    return L;
  }
  /* encaixa sem sobrepor: cada módulo fica onde está e só anda se precisar abrir lugar */
  function encaixar(itens, L) { itens.forEach(function (m) { if (m.it.cr === "e") m.a = -1e5; else if (m.it.cr === "d") m.a = 1e5; }); // canto reto: sempre na quina
    // o tamponamento ocupa lugar ao lado do módulo
    var g = itens.map(function (m) { var k = C ? C.marg(m.cp) : { e: 0, d: 0 }; m.a -= k.e; m.w += k.e + k.d; return k; }), ok = encaixar0(itens, L);
    itens.forEach(function (m, i) { m.a += g[i].e; m.w -= g[i].e + g[i].d; }); return ok;
  }
  function encaixar0(itens, L) {
    var g = L.map(function () { return []; }), ok = true;
    itens.forEach(function (m) {
      var c = m.a + m.w / 2, bi = -1, bd = 1e9;
      L.forEach(function (s, k) { var d = c < s.a ? s.a - c : c > s.b ? c - s.b : 0; if (m.novo && s.b - s.a < Math.min(m.w, MIN)) d += 1e5; if (d < bd) { bd = d; bi = k; } });
      if (bi < 0) { ok = false; return; } g[bi].push(m);
    });
    g.forEach(function (l, k) {
      if (!l.length) return; var s = L[k];
      l.sort(function (a, b) { return a.a + a.w / 2 - b.a - b.w / 2; });
      var soma = l.reduce(function (t, m) { return t + m.w; }, 0), n = l.filter(function (m) { return m.novo; })[0];
      if (soma > s.b - s.a + 1) {
        var cabe = Math.floor(s.b - s.a - soma + (n ? n.w : 0));
        if (n && n.encolhe && cabe >= (n.min || 250)) n.w = cabe; else { ok = false; if (n) n.sobra = Math.max(0, cabe); return; }
      }
      if (n) { // ímã: vizinhos e cantos
        var i = l.indexOf(n), e = i ? l[i - 1].a + l[i - 1].w : s.a, dd = i < l.length - 1 ? l[i + 1].a : s.b;
        if (Math.abs(n.a - e) < IMA) n.a = e; else if (Math.abs(n.a + n.w - dd) < IMA) n.a = dd - n.w;
      }
      var cur = s.a, q;
      for (q = 0; q < l.length; q++) { l[q].a = Math.max(l[q].a, cur); cur = l[q].a + l[q].w; }
      cur = s.b;
      for (q = l.length - 1; q >= 0; q--) { l[q].a = Math.min(l[q].a, cur - l[q].w); cur = l[q].a; }
      l[0].a = Math.max(l[0].a, s.a);
    });
    return ok;
  }
  function clonar(m) { return Object.assign({}, m, { it: Object.assign({}, m.it), cp: m.cp && JSON.parse(JSON.stringify(m.cp)) }); }
  function foto() { return JSON.stringify(A.aa().paredes); }
  function voltar(s) { A.aa().paredes = JSON.parse(s); }
  /* aplica a mudança numa parede e confere as vizinhas de canto. muda(itens) altera a lista; devolve {ok, m} */
  function aplicar(ini, l, wid, muda, tiraDe, antes) {
    voltar(ini);
    var T = A.Te(), pos = {}, m = null;
    T.segs.forEach(function (s) { pos[s.w.id] = ler(T, s.w.id, l); if (antes) pos[s.w.id].itens = antes[s.w.id].itens; });
    if (tiraDe) {
      var o = pos[tiraDe.wid]; o.itens = o.itens.filter(function (q) { return q.i !== tiraDe.i; });
      gravar(tiraDe.wid, l, o.itens, o.canto, o.segs); T = A.Te();
    }
    if (muda) m = muda(pos[wid]);
    var ordem = [wid].concat(T.segs.map(function (s) { return s.w.id; }).filter(function (i) { return i !== wid; }));
    for (var volta = 0; volta < 2; volta++) for (var k = 0; k < ordem.length; k++) {
      var id = ordem[k], q = pos[id]; if (!q.itens.length && !q.canto && !(id === wid)) continue;
      T = A.Te(); var sg = T.res[id][l].segs;
      if (!encaixar(q.itens, livres(sg, ocupado(T, id, l)))) return { ok: false, m: m, canto: id !== wid };
      gravar(id, l, q.itens, q.canto, sg);
    }
    T = A.Te();
    for (k = 0; k < ordem.length; k++) { // confere com o cálculo do app
      var real = ler(T, ordem[k], l).itens, quer = pos[ordem[k]].itens;
      if (real.length !== quer.length) return { ok: false, m: m };
      quer.sort(function (a, b) { return a.a - b.a; });
      for (var z = 0; z < real.length; z++) if (Math.abs(real[z].a - quer[z].a) > 6) return { ok: false, m: m };
    }
    return { ok: true, m: m };
  }
  function item(tok, l) { var it = A.Pr(tok, l).items[0]; if (!it.w) it.w = (LARG[l] || {})[tok] || 600; return it; }

  /* ---------- colisão: porta, gaveta e eletro precisam abrir ----------
     Para cada frente que abre, confere se o caminho dela passa por outro móvel ou parede. Só avisa: quem decide é a pessoa. */
  var bat = [], ABRE = 90, FOLGA = 25; // FOLGA: puxador de barra do móvel vizinho
  function lugar(c) { return (c.l === "aereo" ? "aéreo, " : c.l === "alto" ? "armário alto, " : "") + "parede " + c.wid; }
  function corpos() {
    var T = A.Te(), out = [], barra = !/^(cava|toque|slim|perfil|facetato|arezzo)$/.test(A.aa().puxador || "");
    T.segs.forEach(function (s) { ["balcao", "aereo", "alto"].forEach(function (l) {
      var res = T.res[s.w.id][l];
      res.mods.forEach(function (m) {
        var D = A.mP(m, l) + (m.k === "vao" || m.k === "nicho" || m.k === "prat" ? 0 : esF()); if (m.k === "sobre" || m.k === "espelho" || m.k === "vao" && !(m.it && m.it.label)) return;
        var z = A.Ne(m, l, res), gela = m.k === "vao" && /gela|refri|torre/.test(m.it.label);
        out.push({ s: s, wid: s.w.id, l: l, i: m.it ? m.it.i : -1, k: m.k, m: m, x0: m.a, x1: m.b, d: D, z0: l === "balcao" && A.mRod(m, l, res.hs) ? 0 : z[0], z1: gela ? Math.max(1800, z[1]) : z[1], zf: z[0] - (window.__ptB ? window.__ptB(m, l) : 0),
          pux: barra && /^(portas|gavetas|basc|gavbasc|mont|cantoA|cantoB)$/.test(m.k) ? FOLGA : 0,
          nome: m.k === "cantoA" || m.k === "cantoB" ? "Canto L" : m.k === "vao" ? m.it.label.replace(/^./, function (y) { return y.toUpperCase(); }) : A.ve(m.it), key: s.w.id + l + m.k + Math.round(m.a) + "+" + Math.round(m.b - m.a) + "z" + Math.round(z[0]) });
      });
    });
      A.cpDe(T, s.w).forEach(function (e) { if (e.auto) return; // móveis soltos na parede (o sóculo dos balcões não conta)
        if (!e.livre || !C.T[e.c.t].mov || e.c.t === "led") return; var p = e.c.p, t = e.r.tam, giro = e.c.t === "roup" && p.porta === "giro", gav = e.c.t === "gavet" || e.c.t === "torre";
        out.push({ s: s, wid: s.w.id, l: "comp", i: "c" + e.n, k: e.r.rot ? "movel" : giro ? "portas" : gav ? "gavetas" : "movel", m: { a: e.x, b: e.x + t[0], it: { n: giro ? Math.max(1, +p.np) : 1 } }, x0: e.x, x1: e.x + t[0], da: e.r.dw || 0, solta: !!C.T[e.c.t].solta, chapa: e.c.t === "chapa", fl: C.temFpar && C.temFpar(e.c.t) ? C.v(p.fle, 0) : 0, fr: C.temFpar && C.temFpar(e.c.t) ? C.v(p.fld, 0) : 0, gela: e.c.t === "tgel" ? C.v(p.esp, 18) : 0, ang: !!e.r.rot, d: t[2] + (e.off || 0), fino: C.fino(e.c), z0: e.z, z1: e.z + t[1], zf: e.z + (giro ? C.v(p.rod, 0) : 0), pux: barra && (giro || gav) ? FOLGA : 0, nome: C.tit(e.c), key: s.w.id + "comp" + e.c.t + Math.round(e.x) + "+" + Math.round(t[0]) + "z" + Math.round(e.z) });
      });
    });
    return out;
  }
  function dentroDe(P, c, z0, z1, ext) { // ponto P da planta dentro do corpo c
    if (Math.min(z1, c.z1) - Math.max(z0, c.z0) < 5) return false;
    var v = [P[0] - c.s.a[0], P[1] - c.s.a[1]], x = v[0] * c.s.u[0] + v[1] * c.s.u[1], d = -(v[0] * c.s.n[0] + v[1] * c.s.n[1]);
    return x > c.x0 + 3 && x < c.x1 - 3 && d > 3 + (c.da || 0) && d < c.d + ext - 3;
  }
  function paredeNoMeio(P, Q, propria) { // o caminho de P a Q atravessa outra parede?
    var r = null;
    segs.forEach(function (s) {
      if (r || s === propria) return;
      var f = function (X) { return -((X[0] - s.a[0]) * s.n[0] + (X[1] - s.a[1]) * s.n[1]); }, a = f(P), b = f(Q); if (a > 0 === b > 0) return;
      var k = a / (a - b), x = (P[0] + (Q[0] - P[0]) * k - s.a[0]) * s.u[0] + (P[1] + (Q[1] - P[1]) * k - s.a[1]) * s.u[1];
      if (x < 1 || x > s.len - 1 || (s.w.aberturas || []).some(function (o) { return o.tipo === "porta" && x > w(o.esquerda) && x < w(o.esquerda) + w(o.largura); })) return;
      r = { nome: "parede " + s.w.id, par: true, key: "p" + s.w.id };
    });
    return r;
  }
  function colisoes() {
    if (!segs.length) return [];
    var cs = corpos(), out = [];
    function folha(o, s, hx, dir, L, d0, z0, z1, eu) { // porta de giro: varre de 5 em 5 graus
      for (var g = 5; g <= ABRE; g += 5) {
        var ca = Math.cos(g * Math.PI / 180), sa = Math.sin(g * Math.PI / 180), b0 = hx + dir * 4, P0 = ponto(s, b0, d0 + 4, 0), achou = null, r;
        for (r = 30; !achou && r <= L; r += Math.min(40, Math.max(5, L - r) )) {
          var P = ponto(s, b0 + dir * r * ca, d0 + 4 + r * sa, 0);
          for (var k = 0; k < cs.length && !achou; k++) if (cs[k] !== eu && dentroDe(P, cs[k], z0, z1, 0)) achou = cs[k];
          if (r >= L) break;
        }
        achou = achou || paredeNoMeio(P0, ponto(s, b0 + dir * L * ca, d0 + 4 + L * sa, 0), s);
        if (achou) { out.push({ o: o, com: achou, ang: g - 5, s: s, hx: hx, dir: dir, L: L, d0: d0, z0: z0, z1: z1, key: o.key + ">" + achou.key }); return; }
      }
    }
    function puxa(o, s, x0, x1, d0, curso, z0, z1, eu, ext) { // gaveta, forno, lava-louças: sai reto para a frente
      var n = Math.max(1, Math.ceil((x1 - x0 - 10) / 60));
      for (var d = 0; d <= curso; d += 20) for (var i = 0; i <= n; i++) {
        var x = x0 + 5 + (x1 - x0 - 10) * i / n, P = ponto(s, x, d0 + 6 + d, 0), a = null, so = false;
        for (var k = 0; k < cs.length && !a; k++) if (cs[k] !== eu && dentroDe(P, cs[k], z0, z1, ext ? cs[k].pux : 0)) { a = cs[k]; so = !dentroDe(P, a, z0, z1, 0); }
        if (!a) a = paredeNoMeio(ponto(s, x, d0 + 2, 0), P, s);
        if (a) {
          if (so) { var cheio = false; for (var e = d; e <= curso && !cheio; e += 20) for (var j = 0; j <= n && !cheio; j++) cheio = dentroDe(ponto(s, x0 + 5 + (x1 - x0 - 10) * j / n, d0 + 6 + e, 0), a, z0, z1, 0); so = !cheio; }
          out.push({ o: o, com: a, livre: d, pux: so, s: s, x0: x0, x1: x1, d0: d0, curso: curso, z0: z0, z1: z1, key: o.key + ">" + a.key }); return;
        }
      }
    }
    cs.forEach(function (c) {
      var X0 = c.x0 + (c.fl || 0), X1 = c.x1 - (c.fr || 0), cr = c.k === "portas" && c.m.it && c.m.it.cr, cm = cr ? A.crMed(c.m, c.l) : null, W; if (cr === "e") X0 += cm.ff + cm.cc; if (cr === "d") X1 -= cm.ff + cm.cc; W = X1 - X0; var n = Math.max(1, c.m.it && c.m.it.n || 1), zt = c.l === "balcao" ? A.mZ(c.m, "balcao", A.Ur(A.Ue(c.s.w), c.s.w))[1] : c.z1;
      if (c.k === "portas") for (var i = 0, L = W / n; i < n; i++) { // uma porta: a dobradiça segue o desenho do app
        var esq = n === 1 ? cr ? cr === "e" : c.l !== "aereo" : i % 2 === 0; folha(c, c.s, X0 + L * (esq ? i : i + 1), esq ? 1 : -1, L - 6, c.d, c.zf, zt, c);
      }
      else if (c.k === "mont" && window.__montC) window.__montC(c.m, c.l, A.Ur(A.Ue(c.s.w), c.s.w)).frs.forEach(function (f, n9) { // módulo composto: cada frente abre do seu jeito
        var o = Object.assign({}, c, { k: f.t === "porta" ? "portas" : f.t === "gav" ? "gavetas" : "basc", key: c.key + "f" + n9 }), za = c.zf + f.z0, zb = c.zf + f.z1;
        if (f.t === "porta") folha(o, c.s, c.x0 + (f.ab === "e" ? f.x0 : f.x1), f.ab === "e" ? 1 : -1, f.x1 - f.x0 - 2, c.d, za, zb, c);
        else puxa(o, c.s, c.x0 + f.x0, c.x0 + f.x1, c.d, f.t === "gav" ? Math.min(500, c.d - 50) : Math.min(500, Math.max(200, f.z1 - f.z0)), za, zb, c, f.t === "gav");
      });
      else if (c.k === "gavetas" || c.k === "gavbasc") puxa(c, c.s, X0, X1, c.d, Math.min(500, c.d - 50), c.zf, zt, c, true);
      else if (c.k === "basc" || c.k === "forno") puxa(c, c.s, c.x0, c.x1, c.d, Math.min(500, Math.max(200, zt - c.zf)), c.zf, zt, c, false);
      else if (c.gela) puxa(c, c.s, X0 + c.gela, X1 - c.gela, c.d, 600, c.z0, 1800, c, false);
      else if (c.k === "vao" && !/torre|emenda/.test(c.m.it.label)) puxa(c, c.s, c.x0, c.x1, c.d, /gela|refri/.test(c.m.it.label) ? 600 : 500, c.z0, c.z1, c, false);
    });
    segs.forEach(function (s) { (s.w.aberturas || []).forEach(function (a) { // portas do ambiente
      if (a.tipo !== "porta" || a.vao) return; var x = w(a.esquerda), L = w(a.largura), H = w(a.altura) || 2100, o = { amb: true, wid: s.w.id, nome: "Porta do ambiente", key: "amb" + s.w.id + Math.round(x) }, n0 = out.length;
      if (a.abre !== "fora") { folha(o, s, a.lado === "dir" ? x + L : x, a.lado === "dir" ? -1 : 1, L - 10, 0, 0, H, null); if (out.length > n0 && out[out.length - 1].com.par) out.pop(); }
      if (out.length > n0) return;
      cs.some(function (c) {
        for (var d = 20; d <= 600; d += 40) for (var i = 0; i <= 8; i++) if (dentroDe(ponto(s, x + 25 + (L - 50) * i / 8, d, 0), c, 0, H, 0)) { out.push({ o: o, com: c, passa: true, s: s, x0: x, x1: x + L, d0: 0, curso: 600, z0: 0, z1: H, key: o.key + ">>" + c.key }); return true; }
      });
    }); });
    return out;
  }
  function novas(antes) { var k = {}; antes.forEach(function (c) { k[c.key] = 1; }); return colisoes().filter(function (c) { return !k[c.key]; }); }
  function titCol(c) {
    if (c.passa) return "Móvel na frente da porta do ambiente"; if (c.o.amb) return "A porta do ambiente não abre toda";
    return c.o.k === "gavetas" || c.o.k === "gavbasc" ? "A gaveta não abre toda" : c.o.k === "portas" ? "A porta não abre toda" : c.o.k === "basc" ? "O basculante não abre" : c.o.nome + ": a porta não abre toda";
  }
  function txtCol(c) {
    var com = c.com.par ? "na " + c.com.nome : "em: " + c.com.nome + " (" + lugar(c.com) + ")";
    if (c.passa) return c.com.nome + " (" + lugar(c.com) + ") fica na passagem da porta da parede " + c.o.wid + ".";
    return c.o.nome + " (" + (c.o.amb ? "parede " + c.o.wid : lugar(c.o)) + ") bate " + com + "." + (c.pux ? " É só o puxador do vizinho: afaste uns 3 cm." : c.ang != null ? c.ang < 10 ? " Ela nem começa a abrir." : " Abre só até uns " + c.ang + " graus." : c.livre < 20 ? " Não tem espaço para abrir." : " Abre só uns " + Math.round(c.livre / 10) + " cm.");
  }
  function unicos(l) { // as duas portas do mesmo móvel contam como um aviso só: fica o pior caso
    var v = {}, o = []; l.slice().sort(function (a, b) { return (a.ang || a.livre || 0) - (b.ang || b.livre || 0); }).forEach(function (c) { if (!v[c.key]) { v[c.key] = 1; o.push(c); } }); return o;
  }
  var cartao = null;
  function fechaCartao() { if (cartao) { cartao.remove(); cartao = null; } if (bat.length) { bat = []; pedir(); } }
  function conferir(antes) { // depois de colocar, mover ou mudar medida
    fechaCartao(); var n = novas(antes); if (!n.length) return false;
    bat = n; cartao = A.f("div", "d3-col"); cartao.setAttribute("role", "alertdialog"); cartao.setAttribute("aria-label", "Aviso de colisão");
    n = unicos(n); cartao.appendChild(A.f("b", "", titCol(n[0]))); n.slice(0, 3).forEach(function (c) { cartao.appendChild(A.f("p", "", txtCol(c))); });
    if (n.length > 3) cartao.appendChild(A.f("p", "", "E mais " + (n.length - 3) + "."));
    var row = A.f("div", "row"); row.appendChild(A.ma("Manter assim", "", function () { fechaCartao(); if (tool === "mod" && Ra.sel && Ra.sel.layer !== "comp" && !selC) editar(Ra.sel.wid || Ra.wid, Ra.sel.layer, Ra.sel.i); }));
    row.appendChild(A.ma("Voltar como estava", "primary", function () { fechaCartao(); desfazer(); })); cartao.appendChild(row); stage.appendChild(cartao); pintar(); return true;
  }
  function leque(c) { // área que a porta varre
    var o = [], n = 10, z = [c.z0 + 6, c.z1 - 2], k, P = function (g, h) { var a = g * Math.PI / 180; return ponto(c.s, c.hx + c.dir * c.L * Math.cos(a), c.d0 + 4 + c.L * Math.sin(a), h); };
    for (k = 0; k < n; k++) { var a = k * 90 / n, b = (k + 1) * 90 / n; z.forEach(function (h) { o.push.apply(o, ponto(c.s, c.hx, c.d0 + 4, h).concat(P(a, h), P(b, h))); }); [[a, 0], [b, 0], [b, 1], [a, 0], [b, 1], [a, 1]].forEach(function (v) { o.push.apply(o, P(v[0], z[v[1]])); }); }
    return new Float32Array(o);
  }

  /* ---------- colocar ---------- */
  var pilha = [], frente = [], ultimo = null, tUlt = 0, voltando = false;
  function guardar() {} // o histórico é feito em mudou(), que vale também para cores e ajustes
  function estado() {
    var p = A.aa(), c = {}, room = A.Za(); Object.keys(p).forEach(function (k) { if (["paredes", "texP", "precos", "pjStep", "sug", "orcImgs", "orcImg"].indexOf(k) < 0) c[k] = p[k]; });
    return { p: foto(), c: JSON.stringify({ proj: c, par: room.paredes.map(function (x) { return [x.id, x.cor, x.corMan]; }), piso: room.piso ? [room.piso.cor, room.piso.manual] : null }) };
  }
  function repor(e) {
    voltar(e.p); var c = JSON.parse(e.c), p = A.aa(), room = A.Za(); ["pedraVao", "comPedra", "guias", "portasA", "cubaN", "puxador", "puxCor", "ledCor", "pfAlt", "tamp", "fpar"].forEach(function (k) { if (!(k in c.proj)) delete p[k]; }); Object.assign(p, c.proj);
    c.par.forEach(function (x) { room.paredes.forEach(function (q) { if (q.id === x[0]) { q.cor = x[1]; q.corMan = x[2]; } }); }); if (c.piso && room.piso) { room.piso.cor = c.piso[0]; room.piso.manual = c.piso[1]; }
  }
  function botoesHist() { undoB.disabled = !pilha.length; redoB.disabled = !frente.length; }
  function mudou() { // chamado toda vez que o app salva
    if (!gl || !Ra.on || drag || voltando || !ultimo || con()) return;
    var e = estado(), dp = e.p !== ultimo.p, dc = e.c !== ultimo.c, t = Date.now(), el = document.activeElement, dig = el && el.tagName === "INPUT" ? el : null; // digitar no mesmo campo conta como uma mudança só
    if (dp || dc) { if (dp || !dig || dig !== mudou.el || t - tUlt > 1500) { pilha.push(ultimo); if (pilha.length > 80) pilha.shift(); } tUlt = dp ? 0 : t; mudou.el = dig; frente = []; ultimo = e; botoesHist(); }
    clearTimeout(mudou.t); mudou.t = setTimeout(function () { A.hn(); A.io(); draw(); depoisPergunta(); if (tool === "granito" && !side.hidden && !pnLivre.contains(document.activeElement)) granito(); if (tool === "preco" && !side.hidden && !corpo.contains(document.activeElement)) { A.ne(); filtrar(); } }, 40);
  }
  function andar(de, para) {
    if (!de.length || drag) return; fechaCartao(); para.push(estado()); repor(de.pop()); ultimo = estado(); tUlt = 0; Ra.sel = null; if (MED) MED.refaz(); voltando = true; A.Ea(); voltando = false; botoesHist(); A.hn(); A.io(); draw();
    if (tool === "mod") abrir(volta); else if (tool === "girar") girar(null); else if (tool !== "mods" && !side.hidden) abrir(tool, paredeForm);
  }
  function desfazer() { andar(pilha, frente); }
  function refazer() { andar(frente, pilha); }
  function salvar() { A.Ea(); A.io(); draw(); depoisPergunta(); }
  /* aéreo com fechamento até o teto, a menos de 10 cm da parede do lado: pergunta como fechar */
  var adiado = {}, tPerg = 0;
  function depoisPergunta() { clearTimeout(tPerg); tPerg = setTimeout(perguntaFech, 250); }
  function escolheFech(q, v) { var h = A.He({ id: q.wid }); (h.fechL || (h.fechL = {}))[q.k] = v; }
  function perguntaFech() {
    if (!gl || !Ra.on || con() || drag || cdr || cartao || FOTO || $("pjDesk").hidden || !$("pjSheet").hidden || document.querySelector(".sg-t")) return;
    var tf = A.aa().tamp; if (tf && tf.fq === 0) {
      cartao = A.f("div", "d3-col d3-pf"); cartao.setAttribute("role", "alertdialog"); cartao.setAttribute("aria-label", "Fundo dos móveis"); cartao.appendChild(A.f("b", "", "Quer manter os rebaixos dos fundos?")); cartao.appendChild(A.f("p", "", "Os tamponamentos vão esconder as laterais. Por isso o fundo pode ir por fora da caixa, sem rebaixo: ele fica do tamanho da caixa e a espessura dele sai da profundidade."));
      var rf = A.f("div", "row"), resp = function (k) { fechaCartao(); tf.fq = 1; if (k) A.kr().fundo = k; salvar(); if (tool === "tamp" && !side.hidden) tamponar(); }; rf.appendChild(A.ma("Manter os rebaixos", "", function () { resp(""); })); rf.appendChild(A.ma("Passar para fora da caixa", "primary", function () { resp("Sobreposto"); })); cartao.appendChild(rf); stage.appendChild(cartao); return;
    }
    if (limpaFech()) { salvar(); return; }
    var fp = cfgFpar(), En = fp.modo === "nao" ? [] : window.__encostos(A.Te()).filter(function (o) { return !adiado["f" + o.wid + o.l + o.lado]; });
    if (En.length) { if (fp.modo === "auto") { if (porFechs(En, +fp.L) === En.length) return; En.forEach(function (o) { adiado["f" + o.wid + o.l + o.lado] = 1; }); return; } cartaoFpar(En); return; }
    var q = (A.Te().fechPerg || []).filter(function (o) { return !o.esc && !adiado[o.wid + o.k + o.d]; })[0]; if (!q) return; var nm = q.l === "aereo" ? "aéreo" : "armário alto";
    cartao = A.f("div", "d3-col d3-pf"); cartao.setAttribute("role", "alertdialog"); cartao.setAttribute("aria-label", "Fechamento até o teto"); cartao.appendChild(A.f("b", "", "Fechamento até o teto"));
    cartao.appendChild(A.f("p", "", "O " + nm + " da parede " + q.wid + " fica a " + String(q.d / 10).replace(".", ",") + " cm da parede do lado " + (q.lado === "e" ? "esquerdo" : "direito") + ". Como quer fechar?"));
    var row = A.f("div", "row"); row.appendChild(A.ma("Fechar na lateral do módulo", "", function () { fechaCartao(); escolheFech(q, "lat"); salvar(); })); row.appendChild(A.ma("Ir até a parede", "primary", function () { fechaCartao(); escolheFech(q, "par"); salvar(); })); cartao.appendChild(row);
    cartao.appendChild(A.ma("Decidir depois", "d3-pd", function () { adiado[q.wid + q.k + q.d] = 1; fechaCartao(); })); stage.appendChild(cartao);
  }
  function cantoL(ini, l, alvo) {
    voltar(ini);
    var i = segs.map(function (s) { return s.w.id; }).indexOf(alvo.wid), s = segs[i], fech = A.Za().fechado;
    if (alvo.x < s.len / 2 && (i > 0 || fech)) i = i > 0 ? i - 1 : segs.length - 1; // começo desta parede = fim da anterior
    if (i === segs.length - 1 && !fech) return { ok: false, msg: "O canto L precisa de duas paredes que se encontram." };
    var id = segs[i].w.id, T = A.Te(), p = ler(T, id, l);
    if (p.canto) return { ok: false, msg: "Já tem canto L aqui." };
    if (p.itens.some(function (m) { return m.it.cr === "d"; }) || ler(T, segs[(i + 1) % segs.length].w.id, l).itens.some(function (m) { return m.it.cr === "e"; })) return { ok: false, msg: "Já tem canto reto aqui." };
    A.He({ id: id })[l] = "canto L"; delete A.He({ id: id }).fix[l]; T = A.Te();
    if (!ler(T, id, l).canto) return { ok: false, msg: "O canto L não cabe neste canto." };
        var prox = segs[(i + 1) % segs.length].w.id, antes = {}; voltar(ini); T = A.Te();
    segs.forEach(function (q) { antes[q.w.id] = ler(T, q.w.id, l); });
    A.He({ id: id })[l] = "canto L"; delete A.He({ id: id }).fix[l];
    var r = aplicar(foto(), l, id, null, null, antes);
    if (!r.ok) return { ok: false, msg: "O canto L não cabe: afaste os módulos do canto entre " + id + " e " + prox + "." };
    return { ok: true, wid: id, canto: true };
  }
  /* espaços livres de uma parede numa camada, do jeito que os módulos estão agora. fora: índice do módulo que não conta */
  function vagos(wid, l, fora) {
    var T = A.Te(), oc = ocupado(T, wid, l), q = l === "alto" ? { k: "portas" } : { k: "portas", a: 0, b: 600 }, z = [0, 1e9]; try { z = A.mZ(q, l, T.res[wid][l].hs); } catch (e) {} if (l !== "aereo") z = [0, z[1]];
    ler(T, wid, l).itens.forEach(function (m) { if (m.i === fora) return; var k = C ? C.marg(m.cp) : { e: 0, d: 0 }; oc.push([m.a - k.e, m.a + m.w + k.d]); });
    (A.He({ id: wid }).comps || []).forEach(function (c) { var D = C && C.T[c.t]; if (!D || +c.p.ang || C.fino(c)) return; if (c.t === "chapa" ? !/^E/.test(c.p.pos) || w(c.p.dw) > 300 : D.solta && c.t !== "mod" || !D.mov || w(c.p.dw) > 0) return; var t = C.calc(c, {}).tam; if (Math.min(w(c.z) + t[1], z[1]) - Math.max(w(c.z), z[0]) > 5) oc.push([w(c.x), w(c.x) + t[0]]); });
    return livres(T.res[wid][l].segs, oc);
  }
  function crescer(gE, gD, falta) { // quanto cresce para cada lado: primeiro para a direita, depois para a esquerda, até encostar
    var t = Math.floor(Math.min(falta, gE + gD) + .01), d = Math.min(t, gD); return { t: t, e: t - d };
  }
  function tentar(d, alvo) {
    if (d.it.k === "canto") return cantoL(d.ini, d.l, alvo); if (d.it.cr) return cantoR(d, alvo);
    var a0 = alvo.x - (d.off != null ? d.off : d.it.w / 2); if (MED && d.it.w) a0 = MED.ima(alvo.wid, "v", a0, d.it.w);
    var lg = d.it.w; if (d.it.k !== "vao") { // cai num espaço menor que ele: ajusta a largura e não empurra os vizinhos
      voltar(d.ini); var mg = C ? C.marg(d.cp) : { e: 0, d: 0 }, g = vagos(alvo.wid, d.l, d.de && d.de.wid === alvo.wid ? d.de.i : null).filter(function (s) { return alvo.x >= s.a && alvo.x <= s.b; })[0], lv = g ? Math.floor(g.b - g.a - mg.e - mg.d + .01) : 0;
      if (g && lv >= MIN && lv >= Math.min(250, d.it.w)) { lg = Math.min(d.it.w, lv); a0 = Math.max(g.a + mg.e, Math.min(g.b - mg.d - lg, a0)); }
    }
    var r = aplicar(d.ini, d.l, alvo.wid, function (q) {
      var n = { it: Object.assign({}, d.it), w: lg, a: a0, novo: true, encolhe: !d.de && d.it.k !== "vao", dz: d.dz, md: d.md, cp: d.cp };
      q.itens.push(n); return n;
    }, d.de);
    r.wid = alvo.wid; return r;
  }
  /* canto reto: vai para a quina mais perto; a outra parede começa depois do fechamento dele */
  function cantoR(d, alvo) {
    voltar(d.ini); var i = segs.map(function (s) { return s.w.id; }).indexOf(alvo.wid), s = segs[i], fc = A.Za().fechado && segs.length > 2, esq = alvo.x < s.len / 2, j = esq ? i > 0 ? i - 1 : fc ? segs.length - 1 : -1 : i < segs.length - 1 ? i + 1 : fc ? 0 : -1, q = segs[esq ? i : j], id = s.w.id, l = d.l;
    if (j < 0) return { ok: false, msg: "O canto reto precisa de duas paredes que se encontram." };
    if (Math.abs((w(q.w.interno) || 90) - 90) >= 3) return { ok: false, msg: "O canto reto só serve em canto de 90 graus." };
    if (d.de) aplicar(d.ini, l, d.de.wid, null, d.de); var T = A.Te(), antes = {}, o = segs[j].w.id; segs.forEach(function (z) { antes[z.w.id] = ler(T, z.w.id, l); });
    var it = Object.assign({}, d.it, { cr: esq ? "e" : "d" }), outro = antes[o].itens.some(function (m) { return m.it.cr === (esq ? "d" : "e"); }), aqui = antes[id].itens.some(function (m) { return m.it.cr === it.cr; });
    if (outro || aqui || (esq ? antes[o].canto : antes[id].canto)) return { ok: false, msg: "Já tem módulo de canto aqui." };
    var W = A.He({ id: id }); W[l] = A.Cr(it); delete W.fix[l]; // só o módulo de canto, para as paredes já saberem quanto recuar
    var P = l === "aereo" ? w(A.aa().aereoP) || 350 : w(A.aa().balcaoP) || 550, r = aplicar(foto(), l, id, function (z) { var n = { it: it, w: d.it.w, a: esq ? 0 : s.len - d.it.w, novo: true, encolhe: !d.de, min: P + 350, md: d.md, cp: d.cp }; z.itens.push(n); return n; }, null, antes);
    if (!r.ok) return { ok: false, m: r.m, msg: r.canto ? "O canto reto não cabe: afaste os móveis da parede " + o + "." : "O canto reto não cabe" + (r.m && r.m.sobra != null ? ": sobra " + r.m.sobra + " mm" : "") + ". Tire ou diminua um módulo." };
    if (esq ? r.m.a > 2 : r.m.a + r.m.w < s.len - 2) return { ok: false, msg: "O canto reto precisa ficar na quina, sem porta nem coluna no caminho." };
    r.wid = id; return r;
  }
  function vagaLivre(tok, l) { // toque simples na bandeja: primeiro lugar vago da parede escolhida
    fechaCartao(); var it = item(tok, l), ini = foto(), wid = Ra.wid, col0 = colisoes();
    if (it.k === "canto") { var c = cantoL(ini, l, { wid: wid, x: 1e9 }); if (!c.ok) { voltar(ini); draw(); A.Ga(c.msg); return; } guardar(ini); salvar(); conferir(col0); return; }
    if (it.cr) { var sc = segs.filter(function (s) { return s.w.id === wid; })[0], c2 = tentar({ it: it, l: l, ini: ini }, { wid: wid, x: sc.len }), m1 = c2.msg; if (!c2.ok) c2 = tentar({ it: it, l: l, ini: ini }, { wid: wid, x: 0 }); if (!c2.ok) { voltar(ini); draw(); A.Ga(/duas paredes/.test(m1) ? c2.msg : m1); return; } Ra.sel = { layer: l, i: c2.m.i, wid: wid }; fechaCel(); salvar(); conferir(col0); return; }
    var T = A.Te(), L = livres(livres(T.res[wid][l].segs, ocupado(T, wid, l)), ler(T, wid, l).itens.map(function (m) { var k = C ? C.marg(m.cp) : { e: 0, d: 0 }; return [m.a - k.e, m.a + m.w + k.d]; }));
    var v = L.filter(function (s) { return s.b - s.a >= it.w - 1; })[0] || L.sort(function (a, b) { return b.b - b.a - a.b + a.a; })[0];
    if (!v || v.b - v.a < (it.k === "vao" ? it.w - 1 : 250)) { A.Ga("Não há lugar livre na parede " + wid + ". Tire ou diminua um módulo, ou escolha outra parede."); return; }
    if (it.w > v.b - v.a) it.w = Math.floor(v.b - v.a);
    var r = tentar({ it: it, l: l, ini: ini }, { wid: wid, x: v.a + it.w / 2 });
    if (!r.ok) { voltar(ini); draw(); A.Ga("Não coube na parede " + wid + "."); return; }
    guardar(ini); Ra.sel = { layer: l, i: r.m.i, wid: wid }; fechaCel(); salvar(); if (it.k === "mont") { compor(wid, l, r.m.i, ini); return; } conferir(col0);
  }

  /* ---------- arrastar ---------- */
  var drag = null, prev = null, fila = null;
  function pegar(d, ev) { fechaCartao(); d.ini = foto(); d.col0 = colisoes(); drag = d; prev = null; Ra.sel = null; (side.hidden ? stage : side).appendChild(trash); trash.classList.toggle("rod", side.hidden); trash.hidden = !d.de; try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} levar(ev); }
  function levar(ev) { fila = { clientX: ev.clientX, clientY: ev.clientY }; if (!levar.r) levar.r = requestAnimationFrame(function () { levar.r = 0; if (drag && fila) passo(fila); }); }
  function sobreLixo(ev) { if (trash.hidden) return false; var q = trash.getBoundingClientRect(); return ev.clientX >= q.left && ev.clientX <= q.right && ev.clientY >= q.top && ev.clientY <= q.bottom; }
  function passo(ev) {
    var lx = sobreLixo(ev), al = lx ? null : apontar(ev, drag.l), nome = A.ve(drag.it), txt, bad = false;
    trash.classList.toggle("on", lx);
    var ch = al ? al.wid + Math.round(al.x / 10) : lx ? "x" : "-";
    if (ch !== drag.ch) {
      drag.ch = ch; prev = null;
      if (al) { prev = tentar(drag, al); prev.alvo = al; if (!prev.ok) voltar(drag.ini); else if (prev.wid !== Ra.wid) { Ra.wid = prev.wid; cam.wid = prev.wid; A.io(); } } else voltar(drag.ini);
      montar(); if (prev && prev.ok) prev.col = novas(drag.col0); pintar();
    }
    if (lx) { txt = "Solte para excluir"; bad = true; }
    else if (!al) txt = nome + " · leve até uma parede";
    else if (!prev.ok) { bad = true; txt = prev.msg || (prev.canto ? "Não cabe: bate no móvel da parede ao lado" : "Não cabe aqui" + (prev.m && prev.m.sobra != null ? ": sobra " + prev.m.sobra + " mm" : "")); }
    else txt = prev.canto ? "Canto L no fim da parede " + prev.wid : nome + " " + Math.round(prev.m.w) + " · parede " + prev.wid + ", a " + Math.round(prev.m.a) + " mm da esquerda";
    if (al && prev && prev.ok && prev.col && prev.col.length) { bad = true; txt = titCol(prev.col[0]) + " aqui"; }
    tag.textContent = txt; tag.classList.toggle("bad", bad); tag.hidden = false;
    tag.style.top = Math.max(34, ev.clientY - 40) + "px"; var h = tag.offsetWidth / 2 + 8; tag.style.left = Math.max(h, Math.min(innerWidth - h, ev.clientX)) + "px";
  }
  function soltar(ev, cancela) {
    if (!drag) return;
    if (levar.r) { cancelAnimationFrame(levar.r); levar.r = 0; }
    if (!cancela) { drag.ch = null; passo(ev); }
    var d = drag, p = prev, lx = !cancela && sobreLixo(ev), al = p && p.alvo; drag = null; prev = null; tag.hidden = true; trash.hidden = true; trash.classList.remove("on");
    if (!cancela && lx) {
      var r = aplicar(d.ini, d.l, d.de.wid, null, d.de); if (!r.ok) { voltar(d.ini); draw(); return; }
      guardar(d.ini); salvar(); A.Ga("Módulo excluído. Dá para desfazer."); return;
    }
    if (cancela || !p || !p.ok) { voltar(d.ini); draw(); if (al && !cancela) A.Ga(p.msg || "Não coube nesse lugar."); return; }
    guardar(d.ini); Ra.wid = p.wid; Ra.sel = p.m ? { layer: d.l, i: p.m.i, wid: p.wid } : null; fechaCel(); salvar();
    if (d.it.k === "mont" && !d.de && p.m) { compor(p.wid, d.l, p.m.i, d.ini); return; }
    if (conferir(d.col0)) return;
    if (!Ra.tip) { Ra.tip = 1; A.Ga("Colocado. Toque no módulo para mudar as medidas, ou arraste para outro lugar."); }
  }
  function fechaCel() { manual = false; if (cel()) { side.hidden = true; marcar(); } } // no celular, depois de colocar a peça o painel sai da frente
  function deLado() { return getComputedStyle(main).flexDirection === "row"; }
  function thumb(b, tok, l) {
    if (tok.indexOf("cp:") === 0) { thumbC(b, tok.slice(3)); return; }
    if (tok === "vão 600") { b.hidden = true; b.style.display = "none"; return; } // no 3D o vão é só deixar o espaço
    var o = null;
    b.addEventListener("pointerdown", function (e) { if (o) return; o = { x: e.clientX, y: e.clientY, id: e.pointerId, m: e.pointerType === "mouse", on: false }; if (o.m) try { b.setPointerCapture(e.pointerId); } catch (x) {} });
    b.addEventListener("pointermove", function (e) {
      if (!o || e.pointerId !== o.id) return; var dx = e.clientX - o.x, dy = e.clientY - o.y;
      if (!o.on) {
        if (!(o.m ? Math.hypot(dx, dy) > 5 : deLado() ? Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * .7 : Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx) * .7)) return;
        o.on = true; try { b.setPointerCapture(e.pointerId); } catch (x) {} b.classList.add("dragging"); pegar({ it: item(tok, l), l: l }, e);
      }
      e.preventDefault(); levar(e);
    });
    function fim(e, c) { if (!o || e.pointerId !== o.id) return; var on = o.on; o = null; b.classList.remove("dragging"); if (on) soltar(e, c); else if (!c) vagaLivre(tok, l); }
    b.addEventListener("pointerup", function (e) { fim(e, false); });
    b.addEventListener("pointercancel", function (e) { fim(e, true); });
  }

  function puxadores(b, p) { // modelo e cor do puxador, com desenho
    var X = window.__pux, g = A.f("div", "d3-px"), at = p.puxador || "barra"; b.appendChild(A.f("span", "rm-ang-t", "Modelo do puxador"));
    X.M.forEach(function (m) {
      var x = A.f("button"), cor = X.hex(p.puxCor), l = X.cx(m[0], 32, m[0] === "slim" ? 38 : 24, 0, false, 52, 40), s = '<svg viewBox="0 0 64 48" aria-hidden="true"><rect x="2" y="6" width="60" height="38" rx="2" fill="#d9b48a"/>', k = m[0] === "longa" || m[0] === "barra" ? 1 : m[0] === "concha" ? .5 : m[0] === "slim" ? .4 : .8;
      if (m[0] === "barra") s += '<rect x="20" y="16" width="24" height="4" rx="1" fill="' + cor + '" stroke="#444" stroke-width=".6"/>'; else if (m[0] === "longa") s += '<rect x="7" y="16" width="50" height="4" rx="1" fill="' + cor + '" stroke="#444" stroke-width=".6"/>'; else if (m[0] === "concha") s += '<path d="M20 22v-4a12 8 0 0 1 24 0v4z" fill="' + cor + '" stroke="#444" stroke-width=".6"/>'; else if (m[0] === "ponto") s += '<circle cx="32" cy="20" r="5" fill="' + cor + '" stroke="#444" stroke-width=".6"/>'; else if (m[0] === "slim") s += '<path d="M20 4h24v7H20z" fill="' + cor + '" stroke="#444" stroke-width=".6"/>'; else if (m[0] === "perfil") s += '<path d="M2 6h60v11H2z" fill="' + cor + '" stroke="#444" stroke-width=".6"/><path d="M2 9.500h60" stroke="#444" stroke-width=".8"/>'; else if (m[0] === "facetato") s += '<path d="M2 4h60v3H48c-6 0-6 6-12 6H28c-6 0-6-6-12-6H2z" fill="' + cor + '" stroke="#444" stroke-width=".6"/>'; else if (m[0] === "arezzo") s += '<path d="M2 4h60v3H52c-4 0-5 5-9 5H21c-4 0-5-5-9-5H2z" fill="' + cor + '" stroke="#444" stroke-width=".6"/>'; else if (m[0] === "cava") s += '<path d="M2 6h60v6H2z" fill="#8a6a45"/>'; else s += '<path d="M32 18v10M27 23h10" stroke="#8a6a45" stroke-width="1.5"/>';
      x.type = "button"; x.innerHTML = s + "</svg>"; x.appendChild(A.f("span", "", m[1])); x.setAttribute("aria-pressed", m[0] === at); x.addEventListener("click", function () { p.puxador = m[0]; if (m[0] === "perfil" && p.puxCor === "dourado") p.puxCor = "bronze"; A.Ea(); cores(); }); g.appendChild(x);
    }); b.appendChild(g);
    if (at !== "cava" && at !== "toque") { b.appendChild(A.f("span", "rm-ang-t", "Cor do puxador")); b.appendChild(A.ee(X.C.filter(function (c) { return at !== "perfil" || c[0] !== "dourado"; }).map(function (c) { return { k: c[0], n: window.__pfl.eh(at) && c[0] === "inox" ? "Cinza" : c[1], hex: c[2] }; }), p.puxCor || "inox", function (v) { p.puxCor = v; A.Ea(); cores(); }, true)); }
    if (window.__pfl.eh(at)) window.__pfl.cadastro(b, A, function () {}, true);
  }

  /* ---------- componentes: tamponamento, gaveteiro interno, prateleiras, ripado, mão amiga, engrossada ---------- */
  var cdr = null, selC = null;
  function livresC() { var T = A.Te(), o = []; segs.forEach(function (s) { A.cpDe(T, s.w).forEach(function (e) { if (e.livre && !e.auto) { e.s = s; o.push(e); } }); }); return o; }
  function noRaio(r, s, lo, hi) { // caixa em coordenadas da parede; devolve a distância
    var v = [r.o[0] - s.a[0], r.o[1] - s.a[1]], o = [v[0] * s.u[0] + v[1] * s.u[1], -(v[0] * s.n[0] + v[1] * s.n[1]), r.o[2]], d = [r.d[0] * s.u[0] + r.d[1] * s.u[1], -(r.d[0] * s.n[0] + r.d[1] * s.n[1]), r.d[2]], t0 = 0, t1 = 1e9;
    for (var k = 0; k < 3; k++) { if (Math.abs(d[k]) < 1e-7) { if (o[k] < lo[k] || o[k] > hi[k]) return null; continue; } var a = (lo[k] - o[k]) / d[k], b = (hi[k] - o[k]) / d[k]; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); }
    return t0 <= t1 ? t0 : null;
  }
  function tocarC(ev) { var r = raio(ev), m = null; if (!C) return null; livresC().forEach(function (e) { if (escondida(e.s, r.o)) return; var t = noRaio(r, e.s, [e.x, e.r.dw || 0, e.z], [e.x + e.r.tam[0], Math.max((e.r.dw || 0) + 30, e.r.tam[2] + (e.off || 0)), e.z + e.r.tam[1]]); if (t != null && (!m || t < m.t)) m = { t: t, e: e }; }); var q = tocar(ev, true); return m && (!q || m.t < q.t) ? m.e : null; }
  function naParede(ev, D) { // ponto da parede apontado, com altura
    var r = raio(ev), m = null; if (!r.dentro) return null;
    segs.forEach(function (s) { if (escondida(s, r.o)) return; var p0 = ponto(s, 0, D || 0, 0), dn = r.d[0] * s.n[0] + r.d[1] * s.n[1]; if (dn < 1e-4) return; var t = ((p0[0] - r.o[0]) * s.n[0] + (p0[1] - r.o[1]) * s.n[1]) / dn, x = (r.o[0] + r.d[0] * t - s.a[0]) * s.u[0] + (r.o[1] + r.d[1] * t - s.a[1]) * s.u[1], z = r.o[2] + r.d[2] * t; if (t > 0 && x > -200 && x < s.len + 200 && z > -200 && z < A.Ue(s.w) + 300 && (!m || t < m.t)) m = { t: t, s: s, x: x, z: z }; }); return m;
  }
  function limitar(s, x, z, tam) { return { x: Math.round(Math.max(0, Math.min(s.len - tam[0], x))), z: Math.round(Math.max(0, Math.min(A.Ue(s.w) - tam[1], z))) }; }
  function modOk(c) { return c && c.m && A.cpOk(c.m) ? c : null; }
  function ctxDe(wid, l, i) { var res = A.Te().res[wid][l], m = res.mods.filter(function (q) { return q.it && q.it.i === i && A.cpOk(q); })[0]; if (!m) return null; var c = A.cpCtx(l, res, m); c.usado = A.cpMod({ id: wid }, l, i).reduce(function (t, q) { return q.t === "gavint" ? Math.max(t, C.v(q.p.alt, 0) + C.v(q.p.base, 0)) : t; }, 0); return c; }
  function thumbC(b, t) {
    var B = C.base(t), T = C.T[B.t === "int" ? "roup" : B.t], o = null; if (B.t === "int") T = { n: B.l.n, em: "vao" };
    b.addEventListener("pointerdown", function (e) { if (o) return; o = { x: e.clientX, y: e.clientY, id: e.pointerId, m: e.pointerType === "mouse", on: false }; if (o.m) try { b.setPointerCapture(e.pointerId); } catch (x) {} });
    b.addEventListener("pointermove", function (e) {
      if (!o || e.pointerId !== o.id) return; var dx = e.clientX - o.x, dy = e.clientY - o.y;
      if (!o.on) { if (!(o.m ? Math.hypot(dx, dy) > 5 : deLado() ? Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * .7 : Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx) * .7)) return; o.on = true; try { b.setPointerCapture(e.pointerId); } catch (x) {} b.classList.add("dragging"); fechaCartao(); cdr = { id: t, t: B.t, T: T, p: T.em === "modulo" || T.em === "vao" ? null : C.par(t) }; }
      e.preventDefault(); passoC(e);
    });
    function fim(e, c) { if (!o || e.pointerId !== o.id) return; var on = o.on; o = null; b.classList.remove("dragging"); if (on) soltarC(e, c); else if (!c) toqueC(t); }
    b.addEventListener("pointerup", function (e) { fim(e, false); }); b.addEventListener("pointercancel", function (e) { fim(e, true); });
  }
  /* corpos que ocupam lugar na parede: módulos e móveis soltos */
  function vizinhos(wid, fora) { return corpos().filter(function (c) { return c.wid === wid && c.l !== "comp" || c.wid === wid && c.i !== fora; }); }
  function encaixa(s, x, z, tam, c0, fora) { // encosta no vizinho ou na ponta da parede e foge do que já está ocupado
    if (C.T[c0.t].solta) { // peça solta: não foge de ninguém, só encosta nas pontas e nas alturas dos vizinhos
      if (MED) { x = MED.ima(s.w.id, "v", x, tam[0]); z = MED.ima(s.w.id, "h", z, tam[1]); } var cx = [0, s.len - tam[0]], cz = [0, A.Ue(s.w) - tam[1]]; corpos().forEach(function (o) { if (o.wid !== s.w.id || o.i === fora) return; cx.push(o.x0, o.x1, o.x0 - tam[0], o.x1 - tam[0]); cz.push(o.z0, o.z1, o.z0 - tam[1], o.z1 - tam[1]); });
      var perto = function (l, a) { var m = a, d = 45; l.forEach(function (y) { if (Math.abs(y - a) < d) { d = Math.abs(y - a); m = y; } }); return m; }; var p = limitar(s, perto(cx, x), perto(cz, z), tam); return { x: p.x, z: p.z, com: null };
    }
    var ch = C.chao(c0), q; if (ch) z = 0; if (MED) { x = MED.ima(s.w.id, "v", x, tam[0]); if (!ch) z = MED.ima(s.w.id, "h", z, tam[1]); } q = limitar(s, x, z, tam); x = q.x; z = ch ? 0 : q.z; if (!C.T[c0.t].mov) return { x: x, z: z, com: null };
    var vz = vizinhos(s.w.id, fora).filter(function (v) { return !v.solta && !(v.da > 0) && (v.l !== "comp" || C.fino(c0) === !!v.fino) && Math.min(z + tam[1], v.z1) - Math.max(z, v.z0) > 5; }), cand = [0, s.len - tam[0]], livre = function (y) { return y > -1 && y + tam[0] < s.len + 1 && !vz.some(function (v) { return Math.min(y + tam[0], v.x1) - Math.max(y, v.x0) > 2; }); };
    vz.forEach(function (v) { cand.push(v.x1, v.x0 - tam[0]); }); cand.sort(function (a, b) { return Math.abs(a - x) - Math.abs(b - x); });
    for (var i = 0; i < cand.length; i++) { var dx = Math.abs(cand[i] - x); if (livre(cand[i]) && (dx < IMA || !livre(x))) { x = cand[i]; break; } }
    var com = vz.filter(function (v) { return Math.min(x + tam[0], v.x1) - Math.max(x, v.x0) > 2; })[0]; return { x: Math.max(0, Math.round(x)), z: Math.round(z), com: com || null };
  }
  function noPiso(r, wid, h) { // ponto do piso: parede (a mesma da peça, se já tiver) e distância até ela. h: altura do plano
    var k = ((h || 0) - r.o[2]) / r.d[2], P = [r.o[0] + r.d[0] * k, r.o[1] + r.d[1] * k], m = null; segs.forEach(function (s) { if (wid ? s.w.id !== wid : escondida(s, r.o)) return; var v = [P[0] - s.a[0], P[1] - s.a[1]], x = v[0] * s.u[0] + v[1] * s.u[1], d = -(v[0] * s.n[0] + v[1] * s.n[1]); if (d > 0 && d < 8000 && (wid || x > -100 && x < s.len + 100) && (!m || d < m.d)) m = { s: s, x: x, d: d }; }); return m;
  }
  function doPiso(r) { // soltou no piso: vai para a parede mais perto
    var k = -r.o[2] / r.d[2], P = [r.o[0] + r.d[0] * k, r.o[1] + r.d[1] * k], m = null; segs.forEach(function (s) { if (escondida(s, r.o)) return; var v = [P[0] - s.a[0], P[1] - s.a[1]], x = v[0] * s.u[0] + v[1] * s.u[1], d = -(v[0] * s.n[0] + v[1] * s.n[1]); if (x > -100 && x < s.len + 100 && d > 0 && d < 2200 && (!m || d < m.d)) m = { s: s, x: x, z: 0, d: d }; }); return m;
  }
  function vaoDe(ev, e) { // qual vão do roupeiro está embaixo do dedo
    var r = raio(ev), s = e.s, o = (r.o[0] - s.a[0]) * s.u[0] + (r.o[1] - s.a[1]) * s.u[1], u = r.d[0] * s.u[0] + r.d[1] * s.u[1], n = -(r.d[0] * s.n[0] + r.d[1] * s.n[1]), n0 = -((r.o[0] - s.a[0]) * s.n[0] + (r.o[1] - s.a[1]) * s.n[1]), x = o + u * ((e.r.tam[2] - n0) / (Math.abs(n) < 1e-5 ? 1e-5 : n)) - e.x, m = 0, d = 1e9;
    (e.r.vaos || []).forEach(function (v, i) { var k = Math.abs((v[0] + v[1]) / 2 - x); if (k < d) { d = k; m = i; } }); return m;
  }
  function passoC(ev) {
    var d = cdr, r = raio(ev), led = d.t === "led", e = r.dentro && !d.ref && (led || d.T.em === "vao") ? tocarC(ev) : null, m = d.T.em !== "parede" && d.T.em !== "vao" && r.dentro && !e ? modOk(tocar(ev)) : null, txt, bad = false; d.mod = null; d.par = null; d.mov = null;
    if (d.t === "mao" && m && m.l === "balcao") m = null;
    if (d.T.em === "vao") { if (e && e.c.t === "roup") { d.mov = e; d.vao = vaoDe(ev, e); txt = d.T.n + " · vão " + (d.vao + 1) + " de " + e.r.vaos.length; } else { bad = true; txt = "Solte em cima de um roupeiro ou closet"; } }
    else if (led && e && e.r.led && e.r.led.length) { d.mov = e; txt = "LED em " + C.tit(e.c).toLowerCase(); }
    else if (m) { d.mod = m; txt = d.T.n + " em " + A.ve(m.m.it) + " · " + lugar(m); }
    else if (d.T.em === "modulo") { bad = true; txt = "Solte em cima de um módulo"; }
    else {
      var c0 = { t: d.t, p: d.p }, tam = C.calc(c0).tam, w0 = naParede(ev, 0), nm = C.tit(c0), piso = false, dw0 = C.v(d.p.dw, 0), pz = !w0 && r.dentro && r.d[2] < -1e-4 && (d.T.solta || C.T[d.t].solta || dw0 > 0) ? noPiso(r, d.ref && d.ref.wid) : null;
      if (d.ref && (dw0 > 0 || d.pg) && r.d[2] < -1e-4) { // já está solto no piso: anda junto com a mão, a partir do ponto em que foi pego
        var cg = acharC(d.ref), pg = noPiso(r, d.ref.wid, cg.z + tam[1] / 2); var p0 = !d.pg && pg && noPiso(d.ev0 ? raio(d.ev0) : r, d.ref.wid, cg.z + tam[1] / 2); if (p0) d.pg = [p0.x - cg.x - tam[0] / 2, p0.d - dw0 - tam[2] / 2]; else if (!d.pg) pg = null;
        if (pg && pg.x - d.pg[0] > -200 && pg.x - d.pg[0] < pg.s.len + 200) { w0 = null; pz = { s: pg.s, x: pg.x - d.pg[0], d: pg.d - d.pg[1] }; }
      }
      if (pz) { var dw1 = Math.max(0, pz.d - tam[2] / 2); if (dw1 < 80) dw1 = 0; var z1 = d.ref ? acharC(d.ref).z : C.base(d.id).l.z || 0, px = limitar(pz.s, pz.x - tam[0] / 2, z1, tam), nx = MED ? MED.ima(pz.s.w.id, "v", px.x, tam[0]) : px.x; d.par = { s: pz.s, x: Math.round(nx), z: z1, tam: tam, dw: Math.round(dw1) }; tag.textContent = nm + " · a " + Math.round(dw1) + " mm da parede " + pz.s.w.id + ", " + Math.round(nx) + " da esquerda"; tag.classList.remove("bad"); tag.hidden = false; tag.style.top = Math.max(34, ev.clientY - 40) + "px"; var h0 = tag.offsetWidth / 2 + 8; tag.style.left = Math.max(h0, Math.min(innerWidth - h0, ev.clientX)) + "px"; pedir(); return; }
      if (!w0 && r.dentro && C.chao(c0) && r.d[2] < -1e-4) { w0 = doPiso(r); piso = !!w0; }
      if (w0 && !piso && !d.ref && C.chao(c0)) { var sw = w0.s, pm = ponto(sw, 0, tam[2] / 2, 0), dn = r.d[0] * sw.n[0] + r.d[1] * sw.n[1], tt = ((pm[0] - r.o[0]) * sw.n[0] + (pm[1] - r.o[1]) * sw.n[1]) / dn; w0.x = (r.o[0] + r.d[0] * tt - sw.a[0]) * sw.u[0] + (r.o[1] + r.d[1] * tt - sw.a[1]) * sw.u[1]; }
      if (w0) { var q = encaixa(w0.s, w0.x - (d.ox != null ? d.ox : tam[0] / 2), w0.z - (d.oz != null ? d.oz : tam[1] / 2), tam, c0, d.ref && d.ref.wid === w0.s.w.id ? "c" + d.ref.n : null); d.par = { s: w0.s, x: q.x, z: q.z, tam: tam }; bad = !!q.com; txt = q.com ? "Não sobra lugar: está em cima de " + q.com.nome.toLowerCase() : nm + " · parede " + w0.s.w.id + ", a " + q.x + " mm da esquerda" + (q.z ? " e " + q.z + " do piso" : ""); } else txt = nm + " · leve até uma parede";
    }
    tag.textContent = txt; tag.classList.toggle("bad", bad); tag.hidden = false; tag.style.top = Math.max(34, ev.clientY - 40) + "px"; var h = tag.offsetWidth / 2 + 8; tag.style.left = Math.max(h, Math.min(innerWidth - h, ev.clientX)) + "px"; pedir();
  }
  function soltarC(ev, cancela) {
    if (!cdr) return; manual = false; if (!cancela) passoC(ev); var d = cdr; cdr = null; tag.hidden = true;
    if (cancela) { pintar(); return; }
    if (d.mov) { if (d.T.em === "vao") porNoVao(d.id, d.mov, d.vao); else porLed(d.id, d.mov); return; }
    if (d.mod) { porNoModulo(d.id, d.mod.wid, d.mod.l, d.mod.i); return; }
    if (!d.par) { pintar(); A.Ga(d.T.em === "vao" ? d.T.n + ": solte em cima do vão de um roupeiro ou closet." : d.T.em === "modulo" ? d.T.n + ": solte em cima de um módulo com porta, gaveta ou nicho." : "Solte em uma parede."); return; }
    var col0 = colisoes();
    if (d.ref) { var o = A.He({ id: d.ref.wid }).comps, c = o.splice(d.ref.n, 1)[0], k = A.He(d.par.s.w); c.x = d.par.x; c.z = d.par.z; if (d.par.dw != null) c.p.dw = d.par.dw; (k.comps || (k.comps = [])).push(c); Ra.wid = d.par.s.w.id; salvar(); editarC({ wid: Ra.wid, n: k.comps.length - 1 }); conferir(col0); return; }
    porNaParede(d.id, d.par.s.w, d.par.x, d.par.z, d.par.dw); conferir(col0);
  }
  function porTorre(id, w0, x) { // torre de geladeira: pergunta as medidas antes de colocar
    var p = C.par(id), s = walls[w0.id], hs = A.Ur(A.Ue(w0), w0), meio = x + C.calc({ t: "tgel", p: p }, {}).tam[0] / 2; p.alt = Math.round(hs.aTop); if (hs.fech > 0) p.ft = Math.round(hs.H - hs.aTop); if (p.alt - p.livA < 250) p.livA = Math.max(1500, p.alt - 350);
    A.ye("Torre de geladeira", function (b) {
      b.appendChild(A.f("p", "rm-note", "Meça a geladeira e já some as folgas que você quer deixar.")); var g = A.f("div", "rm-grid2"), nota = A.f("div"); b.appendChild(g);
      [["livL", "Largura livre (mm)"], ["livA", "Altura livre (mm)"]].forEach(function (q) { g.appendChild(A.Ia(q[1], String(p[q[0]]), function (y) { p[q[0]] = Math.round(w(y)); conta(); }, String(p[q[0]]))); });
      function op(t, k, l) { b.appendChild(A.f("span", "rm-ang-t", t)); b.appendChild(A.ee(l.map(function (o) { return { k: o[0], n: o[1] }; }), String(p[k]), function (y) { p[k] = /^\d+$/.test(y) ? +y : y; conta(); })); }
      op("Profundidade do armário de cima", "pa", [["pad", "Igual aos aéreos (" + Math.round(w(A.aa().aereoP) || 350) + " mm)"], ["tot", "Toda a profundidade"]]); op("Porta do armário de cima", "fr", [["basc", "Basculante"], ["p2", "2 portas"]]); op("Tamponamento embaixo do armário", "tb", [["1", "Sim"], ["0", "Não"]]); op("Tamponamento em cima do armário", "tc", [["1", "Sim"], ["0", "Não"]]);
      b.appendChild(nota); function conta() { var R = C.calc({ t: "tgel", p: p }, {}); nota.textContent = ""; R.info.forEach(function (y) { nota.appendChild(A.f("p", "rm-note", y)); }); R.avisos.forEach(function (y) { nota.appendChild(A.f("p", "rm-note bad", y)); }); } conta();
      var row = A.f("div", "row"); row.appendChild(A.ma("Colocar", "primary", function () {
        var c = { t: "tgel", p: p }, tam = C.calc(c, {}).tam, col0 = colisoes(), q = encaixa(s, meio - tam[0] / 2, 0, tam, c); if (q.com || tam[0] > s.len) { A.Ga("Não cabe aqui: a torre precisa de " + Math.round(tam[0]) + " mm livres na parede."); return; }
        var i = segs.indexOf(s), fc = A.Za().fechado; if (q.x < 3 && (i > 0 || fc)) p.fe = 0; if (q.x + tam[0] > s.len - 3 && (i < segs.length - 1 || fc)) p.fd = 0; A.ze(); porNaParede(id, w0, q.x, 0, null, p); conferir(col0);
      })); b.appendChild(row);
    });
  }
  function porNaParede(t, w0, x, z, dw, pp) { if (C.base(t).t === "tgel" && !pp) { porTorre(t, w0, x); return; } var k = A.He(w0), c = { t: C.base(t).t, x: x, z: z, p: pp || C.par(t) }; if (dw != null) c.p.dw = dw; (k.comps || (k.comps = [])).push(c); Ra.wid = w0.id; cam.wid = w0.id; salvar(); editarC({ wid: w0.id, n: k.comps.length - 1 }); }
  function porNoVao(id, e, i) { var c = acharC({ wid: e.wid, n: e.n }); if (!c) return; while (c.p.v.length <= i) c.p.v.push(C.vao()); c.p.v[i] = C.vao(C.base(id).l.v); Ra.wid = e.wid; cam.wid = e.wid; if (!DENTRO && c.p.porta !== "sem") verDentro(true); salvar(); editarC({ wid: e.wid, n: e.n }); }
  function porLed(id, e) { var c = acharC({ wid: e.wid, n: e.n }); if (!c || !e.r.led) return; var ja = (c.leds || []).map(function (l) { return l.p.onde; }), on = e.r.led.filter(function (o) { return ja.indexOf(o[0]) < 0; })[0]; if (!on) { A.Ga("Este móvel já tem LED em todos os lugares."); return; } (c.leds || (c.leds = [])).push({ t: "led", p: Object.assign(C.par(id || "l1"), { onde: on[0] }) }); Ra.wid = e.wid; cam.wid = e.wid; salvar(); editarC({ wid: e.wid, n: e.n, s: c.leds.length - 1 }); }
  function toqueC(id) { // toque simples: no móvel escolhido ou no melhor lugar livre da parede
    manual = false;
    var B = C.base(id), t = B.t, T = C.T[t], s = Ra.sel, e = selC && !selC.l ? livresC().filter(function (q) { return q.wid === selC.wid && q.n === selC.n; })[0] : null;
    if (t === "int") { if (!e || e.c.t !== "roup") { var rs = livresC().filter(function (q) { return q.c.t === "roup"; }); e = rs.length === 1 ? rs[0] : null; } if (!e) { A.Ga("Arraste até o vão de um roupeiro ou closet."); return; } if (e.r.vaos.length === 1) porNoVao(id, e, 0); else { editarC({ wid: e.wid, n: e.n }); A.Ga("Escolha o interior de cada vão no painel, ou arraste até o vão."); } return; }
    if (t === "led" && e && e.r.led && e.r.led.length) { porLed(id, e); return; }
    if (T.em !== "parede" && s && s.i != null && ctxDe(s.wid || Ra.wid, s.layer, s.i) && !(t === "mao" && s.layer === "balcao")) { porNoModulo(id, s.wid || Ra.wid, s.layer, s.i); return; }
    if (T.em === "modulo") { A.Ga("Arraste até um módulo, ou toque no módulo no 3D e use \"Adicionar componente\"."); return; }
    if (t === "led") { A.Ga("Arraste o perfil até o móvel onde ele vai ficar."); return; }
    var w0 = walls[Ra.wid] || segs[0], c0 = { t: t, p: C.par(id) }, tam = C.calc(c0).tam, col0 = colisoes(), q = encaixa(w0, w0.len / 2 - tam[0] / 2, B.l.z != null ? B.l.z : t === "mao" ? 1700 : C.chao(c0) ? 0 : 900, tam, c0); if (q.com) { A.Ga("Não sobra lugar nesta parede. Arraste até outra ou diminua a largura."); return; } porNaParede(id, w0.w, q.x, q.z); conferir(col0);
  }
  function mudarCps(wid, l, i, fn) { // refaz a parede: o tamponamento empurra o vizinho
    var col0 = colisoes(), ini = foto(), r = aplicar(ini, l, wid, function (q) { var x = q.itens.filter(function (y) { return y.i === i; })[0]; if (x) { x.cp = JSON.parse(JSON.stringify(x.cp || [])); fn(x.cp); } return x; });
    if (!r.ok || !r.m) { voltar(ini); draw(); A.Ga("Não tem lugar ao lado do módulo para essa peça. Afaste o vizinho ou diminua a largura."); return null; }
    salvar(); conferir(col0); return r.m.i;
  }
  function porFparMod(wid, l, i) { // agregado colocado à mão: no lado mais perto da parede
    var s = walls[wid], m = A.Te().res[wid][l].mods.filter(function (q) { return q.it && q.it.i === i; })[0], g = C.marg(A.cpMod({ id: wid }, l, i)), de = m.a - g.e, dd = s.len - m.b - g.d, L = +cfgFpar().L, k = de <= dd ? "e" : "d", perto = Math.min(de, dd) <= 100, od = ordem(wid, l, i), col0 = colisoes(), ok;
    if (perto) ok = porFech({ wid: wid, l: l, i: i, lado: k, d: Math.max(0, Math.round(Math.min(de, dd))) }, L); else ok = mudarCps(wid, l, i, function (cp) { cp.push({ t: "fpar", p: Object.assign(C.T.fpar.padrao({}), k === "e" ? { le: L } : { ld: L }) }); }) != null;
    if (!ok) { draw(); A.Ga("Não coube o fechamento de " + L + " mm."); return; } salvar(); var x = ler(A.Te(), wid, l).itens[od], n = -1; A.cpMod({ id: wid }, l, x.i).forEach(function (c, y) { if (c.t === "fpar") n = y; }); editarC({ wid: wid, l: l, i: x.i, n: n }); conferir(col0);
  }
  function porNoModulo(t, wid, l, i) {
    var id = t; t = C.base(id).t; var ctx = ctxDe(wid, l, i); if (!ctx) return; var ja = A.cpMod({ id: wid }, l, i), T = C.T[t], n = -1; ja.forEach(function (c, k) { if (c.t === t && (t === "tamp" || t === "mao" || t === "fpar")) n = k; });
    Ra.wid = wid; cam.wid = wid;
    if (n < 0) {
      var mIt = ler(A.Te(), wid, l).itens.filter(function (q) { return q.i === i; })[0]; if (T.dentro && mIt && (mIt.it.cr || /^(forno|gavbasc)$/.test(mIt.it.k))) { A.Ga(T.n + ": não serve neste módulo. Use nos módulos de porta ou nicho."); return; }
      if (T.dentro && t !== "mao" && ctx.H - ctx.usado < 100) { A.Ga("Não sobra altura dentro deste módulo."); return; }
      if (t === "gavint" && ctx.usado) { A.Ga("Este módulo já tem gaveteiro interno. Toque nele para mudar."); return; }
      if (t === "fpar") { porFparMod(wid, l, i); return; }
      var p = C.par(id, ctx), pr0 = t === "gavint" && ja.some(function (c) { return c.t === "prat"; }); if (pr0) { p.alt = Math.round(ctx.H * .55); p.n = p.alt < 450 ? 2 : 3; }
      var j = mudarCps(wid, l, i, function (cp) { if (pr0) cp.forEach(function (c) { if (c.t === "prat") { c.p.base = p.alt; c.p.alt = Math.round(ctx.H - p.alt); c.p.n = c.p.alt < 500 ? 1 : 2; } }); cp.push({ t: t, p: p }); n = cp.length - 1; }); if (j == null) return; i = j; if (t === "tamp") { var ft = cfgTamp(); pergFundo(ft); A.aa().tamp = ft; depoisPergunta(); }
    }
    if (T.dentro && !DENTRO) verDentro(true);
    editarC({ wid: wid, l: l, i: i, n: n });
  }
  function acharC(ref) { if (ref.s != null) { var pai = acharC({ wid: ref.wid, n: ref.n }); return pai && (pai.leds || [])[ref.s]; } return ref.l ? A.cpMod({ id: ref.wid }, ref.l, ref.i)[ref.n] : (A.He({ id: ref.wid }).comps || [])[ref.n]; }
  function editarC(ref) {
    var c = acharC(ref); if (!c) { abrir("mods"); return; }
    var T = C.T[c.t], sub = ref.s != null, pai = sub ? acharC({ wid: ref.wid, n: ref.n }) : null, ctx = ref.l ? ctxDe(ref.wid, ref.l, ref.i) : sub ? { ondes: C.calc(pai).led || [] } : {}, b = pnLivre, rol = b.scrollTop; ctx = ctx || {};
    abrir("mod"); selC = ref; Ra.sel = ref.l ? { layer: ref.l, i: ref.i, wid: ref.wid } : null; sTit.textContent = ref.l || sub ? T.n : C.tit(c); b.textContent = "";
    function muda(k, x) { var col0 = colisoes(); if (sub) { c.p[k] = x; salvar(); } else if (ref.l) { var j = mudarCps(ref.wid, ref.l, ref.i, function (cp) { cp[ref.n].p[k] = x; if (c.t === "gavint" && k === "corr") cp[ref.n].p.folgaCorr = x === "invis" ? 12 : 27; }); if (j != null) ref.i = j; } else { c.p[k] = x; if (T.muda) T.muda(c.p, k); lugarC(); salvar(); } editarC(ref); if (!ref.l && !sub) conferir(col0); }
    function lugarC() { var s = walls[ref.wid], q = limitar(s, c.x, c.z, C.calc(c).tam); c.x = q.x; c.z = C.chao(c) ? 0 : q.z; }
    function num(t, v, fn, st, lo, hi) {
      b.appendChild(A.f("span", "rm-ang-t", t)); var row = A.f("div", "d3-w"), inp = document.createElement("input"); inp.className = "rm-in"; inp.type = "text"; inp.inputMode = "decimal"; inp.value = v; inp.setAttribute("aria-label", t);
      function vai(x) { x = Math.max(lo || 0, Math.min(hi || 6000, Math.round(x * 10) / 10)); if (x !== +v) fn(x); }
      inp.addEventListener("change", function () { vai(w(inp.value)); }); row.appendChild(A.ma("−", "", function () { vai(+v - st); })); row.appendChild(inp); row.appendChild(A.ma("+", "", function () { vai(+v + st); })); b.appendChild(row);
    }
    b.appendChild(A.f("p", "rm-note", sub ? "Em " + C.tit(pai).toLowerCase() + ", parede " + ref.wid : ref.l ? "Em " + A.ve(A.Te().res[ref.wid][ref.l].mods.filter(function (q) { return q.it && q.it.i === ref.i; })[0].it) + " · " + (ref.l === "aereo" ? "aéreo, " : "") + "parede " + ref.wid : "Na parede " + ref.wid + ". Arraste no 3D para mudar de lugar."));
    var R = C.calc(c, ctx); if (c.t !== "chapa") R.info.forEach(function (x) { b.appendChild(A.f("p", "rm-note", x)); }); if (ref.l && T.dentro && c.t !== "mao" && A.cpMod({ id: ref.wid }, ref.l, ref.i).some(function (o, k) { return k !== ref.n && (o.t === "prat" || o.t === "gavint") && C.v(o.p.base, 0) < C.v(c.p.base, 0) + C.v(c.p.alt, 0) - 1 && C.v(c.p.base, 0) < C.v(o.p.base, 0) + C.v(o.p.alt, 0) - 1; })) R.avisos.push("Está em cima do outro componente deste módulo. Ajuste a altura ou a distância do fundo.");
    R.avisos.forEach(function (x) { b.appendChild(A.f("p", "rm-note bad", x)); });
    if (!ref.l && !sub && T.mov && !T.ref) { var cs = vizinhos(ref.wid, "c" + ref.n).filter(function (o) { return (o.l !== "comp" || C.fino(c) === !!o.fino) && Math.min(c.z + R.tam[1], o.z1) - Math.max(c.z, o.z0) > 5 && Math.min(c.x + R.tam[0], o.x1) - Math.max(c.x, o.x0) > 2; })[0]; if (cs) b.appendChild(A.f("p", "rm-note bad", "Está em cima de: " + cs.nome + ". Mude a posição ou a largura.")); }
    if (T.teto && !ref.l) { var rw = A.f("div", "row"); rw.appendChild(A.ma("Encher o espaço livre", "", function () { var s = walls[ref.wid], a = 0, z = s.len; vizinhos(ref.wid, "c" + ref.n).forEach(function (o) { if (o.l === "comp" && C.fino(c) !== !!o.fino || Math.min(c.z + R.tam[1], o.z1) - Math.max(c.z, o.z0) < 5) return; var m = c.x + R.tam[0] / 2; if ((o.x0 + o.x1) / 2 < m) a = Math.max(a, o.x1); else z = Math.min(z, o.x0); }); if (z - a < 200) { A.Ga("Não sobra espaço ao lado."); return; } c.x = Math.round(a); muda("larg", Math.floor(z - a)); })); rw.appendChild(A.ma("Ir até o teto", "", function () { muda("alt", Math.floor(A.Ue(walls[ref.wid].w) - c.z)); })); b.appendChild(rw); }
    T.campos.forEach(function (f) {
      var k = f[0], x = c.p[k], se = f[f.length - 1]; if (f.length > 3 && typeof se === "function" && !se(c.p, ctx)) return; if (typeof f[2] === "function") f = [f[0], f[1], f[2](c.p, ctx)]; if (f[2] === "vaos") { vaosC(); return; }
      if (f[2] === "texto") { b.appendChild(A.f("span", "rm-ang-t", f[1])); var it = document.createElement("input"); it.className = "rm-in ch-nome"; it.type = "text"; it.maxLength = 40; it.value = x || ""; it.placeholder = C.tit({ t: c.t, p: Object.assign({}, c.p, { nome: "" }) }); it.setAttribute("aria-label", f[1]); it.addEventListener("change", function () { muda(k, it.value.trim()); }); b.appendChild(it); return; }
      if (f[2] === "fitas") { b.appendChild(A.f("span", "rm-ang-t", f[1])); var gf = A.f("div", "row"); [["fc1", "Frente"], ["fc2", "Atrás"], ["fl1", "Esquerda"], ["fl2", "Direita"]].forEach(function (q) { var bt = A.ma(q[1], "", function () { muda(q[0], +c.p[q[0]] ? 0 : 1); }); bt.setAttribute("aria-pressed", !!+c.p[q[0]]); bt.classList.add("ch-f"); gf.appendChild(bt); }); b.appendChild(gf); return; }
      if (f[2] === "perfil") { b.appendChild(window.__vidro.escolhe(x, c.p.porta === "correr", { t: c.p.vt, pf: c.p.vpf || "preto" }, function (y) { muda(k, y); })); return; }
      if (f[2] === "sim") { b.appendChild(A.f("span", "rm-ang-t", f[1])); b.appendChild(A.ee([{ k: "1", n: "Sim" }, { k: "0", n: "Não" }], x ? "1" : "0", function (y) { muda(k, +y); })); }
      else if (f[2] === "qtd") num(f[1], x, function (y) { muda(k, Math.round(y)); }, 1, f[3], f[4]);
      else if (Array.isArray(f[2])) { b.appendChild(A.f("span", "rm-ang-t", f[1])); b.appendChild(A.ee(f[2].map(function (o) { return { k: o[0], n: o[1] }; }), String(x), function (y) { muda(k, y); })); }
      else num(f[1], x, function (y) {
        if (k === "larg" && y > w(x) && !ref.l && !sub && T.mov && !T.solta && !+c.p.ang) { // móvel solto: cresce até encostar no vizinho
          var s = walls[ref.wid], a = 0, z = s.len, m = c.x + R.tam[0] / 2; vizinhos(ref.wid, "c" + ref.n).forEach(function (o) { if (o.solta || o.da > 0 || o.l === "comp" && C.fino(c) !== !!o.fino || Math.min(c.z + R.tam[1], o.z1) - Math.max(c.z, o.z0) < 5) return; if ((o.x0 + o.x1) / 2 < m) a = Math.max(a, o.x1); else z = Math.min(z, o.x0); });
          var gE = c.x - a, gD = z - c.x - R.tam[0]; if (gE > -2 && gD > -2) { var r = crescer(Math.max(0, gE), Math.max(0, gD), y - w(x)); if (r.t < 1) { A.Ga("Já está encostado nos dois lados."); editarC(ref); return; } if (r.t < y - w(x) - .5) A.Ga("Encostou: largura " + Math.round(w(x) + r.t) + " mm."); c.x -= r.e; y = w(x) + r.t; }
        }
        muda(k, y); }, f[2]);
    });
    function vaosC() { // interior do roupeiro, um vão de cada vez
      var n = (R.vaos || [1]).length, at = Math.min(ref.vao || 0, n - 1), q = C.vao(c.p.v[at]), i, l = []; ref.vao = at; for (i = 0; i < n; i++) l.push({ k: String(i), n: "Vão " + (i + 1) }); b.appendChild(A.f("span", "rm-ang-t", "Por dentro")); if (n > 1) b.appendChild(A.ee(l, String(at), function (y) { ref.vao = +y; editarC(ref); }));
      function mv(k, y) { while (c.p.v.length < n) c.p.v.push(C.vao()); q[k] = y; if (k === "b" && y === "cab" && +q.hb < 850) q.hb = 950; c.p.v[at] = q; if (!DENTRO && c.p.porta !== "sem") verDentro(true); salvar(); editarC(ref); }
      function op(t, k, li) { b.appendChild(A.f("span", "rm-ang-t", t)); b.appendChild(A.ee(li.map(function (o) { return { k: o[0], n: o[1] }; }), q[k], function (y) { mv(k, y); })); }
      op("Em cima", "c", [["cab", "Cabideiro"], ["prat", "Prateleiras"], ["livre", "Livre"]]); if (q.c === "prat") num("Prateleiras em cima", q.n, function (y) { mv("n", Math.round(y)); }, 1, 1, 15);
      op("Embaixo", "b", [["nada", "Nada"], ["gav", "Gavetas"], ["prat", "Prateleiras"], ["sapa", "Sapateira"], ["calc", "Calceiro"], ["cab", "Outro cabideiro"]]);
      if (/gav|prat|sapa/.test(q.b)) num(q.b === "gav" ? "Quantidade de gavetas" : "Prateleiras embaixo", q.nb, function (y) { mv("nb", Math.round(y)); }, 1, 1, 15); if (q.b !== "nada") num("Altura da parte de baixo (mm)", q.hb, function (y) { mv("hb", y); }, 50, 100, 2400);
      if (n > 1) { var r2 = A.f("div", "row"); r2.appendChild(A.ma("Usar este interior em todos os vãos", "", function () { for (var j = 0; j < n; j++) c.p.v[j] = JSON.parse(JSON.stringify(q)); salvar(); editarC(ref); })); b.appendChild(r2); }
    }
    if ((R.vid || R.vp) && !ref.l && !sub) b.appendChild(A.ma(R.vp ? "Ver vidros e pedir preço" : "Ver portas de vidro e pedir preço", "", function () { A.Kr("vid"); }));
    if (!ref.l && !sub && R.led && R.led.length) { b.appendChild(A.f("span", "rm-ang-t", "LED")); var rl = A.f("div", "row"); (c.leds || []).forEach(function (l, i) { var on = R.led.filter(function (o) { return o[0] === l.p.onde; })[0] || R.led[0]; rl.appendChild(A.ma((on[1] || "LED") + " · mudar", "", function () { editarC({ wid: ref.wid, n: ref.n, s: i }); })); }); if ((c.leds || []).length < R.led.length) rl.appendChild(A.ma("+ Colocar LED", "", function () { porLed("l1", { wid: ref.wid, n: ref.n, r: R }); })); b.appendChild(rl); }
    if (!ref.l && !sub) {
      num("Altura do chão (mm)", c.z, function (y) { c.p.alto = y > 0 ? 1 : 0; c.z = limitar(walls[ref.wid], c.x, y, R.tam).z; salvar(); editarC(ref); }, 50);
      num("Distância da esquerda (mm)", c.x, function (y) { c.x = limitar(walls[ref.wid], y, c.z, R.tam).x; salvar(); editarC(ref); }, 50);
      if (T.mov && !T.solta && c.t !== "led") num("Distância da parede (mm)", C.v(c.p.dw, 0), function (y) { c.p.dw = y; salvar(); editarC(ref); }, 50);
      if (C.podeGirar(c)) girarUI(b, ref);
    }
    if (!ref.l && !sub && R.gv && R.gv.length) { var um9 = R.gv.length === 1, ig9 = c.p.gn === R.gv.length; b.appendChild(A.f("span", "rm-ang-t", um9 ? "Gaveta" : "Gavetas")); window.__gav.painel(b, A, R.gv, ig9 ? c.p.gb : null, ig9 ? c.p.gu : null, function (gb, gu) { if (gb) c.p.gb = gb; else delete c.p.gb; if (gu) c.p.gu = gu; else delete c.p.gu; if (gb || gu) c.p.gn = R.gv.length; else delete c.p.gn; salvar(); editarC(ref); var n = (C.calc(c).gvAv || []).filter(function (t) { return (R.gvAv || []).indexOf(t) < 0; }); if (n.length) A.Ga("Atenção: " + n[0]); }, { refaz: function () { editarC(ref); }, av: R.gvAv }); }
    if (!R.vp && (R.pecas.length || R.ferr.length)) b.appendChild(A.f("span", "rm-ang-t", "Peças")); if (c.t === "chapa") R.info.forEach(function (x) { b.appendChild(A.f("p", "rm-note", x)); }); var g = A.f("div", "d3-gr"); R.pecas.forEach(function (q) { var l = A.f("div"); l.appendChild(A.f("span", "", q.qtd + "× " + q.nome.replace(/_/g, " "))); l.appendChild(A.f("b", "", (q.comp + " × " + q.larg + " × " + q.esp).replace(/\./g, ","))); g.appendChild(l); }); R.ferr.forEach(function (q) { if (/^M\. fita/.test(q[0]) || R.vp) return; var l = A.f("div"); l.appendChild(A.f("span", "", /^Perfil LED/.test(q[0]) ? String(Math.round(q[1] * 100) / 100).replace(".", ",") + " m de " + q[0].replace(/^P/, "p") : q[1] + "× " + q[0])); g.appendChild(l); }); b.appendChild(g); if (c.t === "led" && window.__led) window.__led.escolhe(b, A, function () { salvar(); editarC(ref); });
    var row = A.f("div", "row"); if (!ref.l && !sub) row.appendChild(A.ma("Duplicar", "", function () { var o = A.He({ id: ref.wid }).comps, n = JSON.parse(JSON.stringify(c)), q = encaixa(walls[ref.wid], c.x + R.tam[0] + (T.mov ? 0 : 50), c.z, R.tam, c); if (q.com) { A.Ga("Não cabe outro igual nesta parede."); return; } n.x = q.x; o.push(n); salvar(); editarC({ wid: ref.wid, n: o.length - 1 }); }));
    if (!ref.l && !sub && T.mov && !T.ref && R.pecas.length) row.appendChild(A.ma("Ver montagem", "", function () { A.verMontagem(ref.wid, "comp", c.x); }));
    row.appendChild(A.ma(sub ? "Excluir o LED" : T.mov ? "Excluir este móvel" : "Excluir componente", "dk-del", function () { if (sub) { pai.leds.splice(ref.s, 1); salvar(); editarC({ wid: ref.wid, n: ref.n }); } else if (ref.l) { var j = mudarCps(ref.wid, ref.l, ref.i, function (cp) { cp.splice(ref.n, 1); }); selC = null; if (j != null) { Ra.sel = { layer: ref.l, i: j, wid: ref.wid }; editar(ref.wid, ref.l, j); } } else { A.He({ id: ref.wid }).comps.splice(ref.n, 1); fecharMod(); salvar(); } })); b.appendChild(row);
    row = A.f("div", "row"); if (sub) row.appendChild(A.ma("Voltar ao móvel", "", function () { editarC({ wid: ref.wid, n: ref.n }); })); if (ref.l) row.appendChild(A.ma("Voltar ao módulo", "", function () { selC = null; editar(ref.wid, ref.l, ref.i); })); row.appendChild(A.ma("Pronto", "primary", fecharMod)); b.appendChild(row); b.scrollTop = rol; pedir();
  }
  /* ---------- girar ---------- */
  var IG = { piso: '<ellipse cx="12" cy="15" rx="8" ry="3.500"/><path d="M12 4v7M17 19l3-3-4-1"/>', frente: '<path d="M5 12a7 7 0 1 1 3 5.700"/><path d="M4 18l4-.5.5-4"/>', tomba: '<path d="M4 20h16M6 20V7l3-2v15"/><path d="M13 7c4 0 6 3 6 8M17 13l2 3 2.500-2.500"/>' };
  function girarUI(b, ref) {
    var c = acharC(ref), R = C.calc(c), g = A.f("div", "d3-px d3-gi"); b.appendChild(A.f("span", "rm-ang-t", "Girar 90 graus"));
    (C.placa(c.t) ? [["piso", "No piso"], ["frente", "De frente"], ["tomba", "Tombar"]] : [["piso", "No piso"]]).forEach(function (q) { var x = A.f("button"); x.type = "button"; x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" class="cp-ic">' + IG[q[0]] + "</svg>"; x.appendChild(A.f("span", "", q[1])); x.addEventListener("click", function () { giraC(ref, q[0]); }); g.appendChild(x); }); b.appendChild(g);
    if (C.placa(c.t)) b.appendChild(A.f("p", "rm-note", "Agora: " + C.nomePos(c.p).toLowerCase() + ". A medida de corte não muda."));
    b.appendChild(A.f("span", "rm-ang-t", "Ângulo no piso (graus)")); var row = A.f("div", "d3-w"), i = document.createElement("input"), at = C.v(c.p.ang, 0); i.className = "rm-in"; i.type = "text"; i.inputMode = "decimal"; i.value = at; i.setAttribute("aria-label", "Ângulo no piso em graus"); function vai(y) { y = ((y % 360) + 360) % 360; centro(c, function () { c.p.ang = Math.round(y * 10) / 10; }, ref); salvar(); depois(ref); }
    i.addEventListener("change", function () { vai(w(i.value)); }); row.appendChild(A.ma("−", "", function () { vai(at - 15); })); row.appendChild(i); row.appendChild(A.ma("+", "", function () { vai(at + 15); })); b.appendChild(row);
  }
  function centro(c, fn, ref) { // gira em volta do meio da peça, sem sair da parede nem do teto
    var a = C.calc(c).tam, d = C.v(c.p.dw, 0), s = walls[ref.wid]; fn(); var t = C.calc(c).tam, q = limitar(s, c.x + (a[0] - t[0]) / 2, c.z, t); c.x = q.x; c.z = C.chao(c) ? 0 : q.z; if (d > 0) c.p.dw = Math.max(0, Math.round(d + (a[2] - t[2]) / 2));
  }
  function giraC(ref, eixo) { var c = acharC(ref); if (!c) return; var col0 = colisoes(); centro(c, function () { C.gira(c, eixo, 90); }, ref); salvar(); depois(ref); conferir(col0); }
  function depois(ref) { if (tool === "girar") girar(ref); else editarC(ref); }
  function girar(ref) { // ferramenta Girar
    abrir("girar"); var b = pnLivre, c = ref && acharC(ref); b.textContent = ""; sTit.textContent = "Girar";
    if (!c || ref.l) { selC = null; b.appendChild(A.f("p", "rm-note", "Toque em uma chapa ou em um móvel para girar.")); return; }
    selC = ref; b.appendChild(A.f("p", "rm-note", C.tit(c) + " · parede " + ref.wid)); girarUI(b, ref); var row = A.f("div", "row"); row.appendChild(A.ma("Medidas", "", function () { editarC(ref); })); row.appendChild(A.ma("Pronto", "primary", function () { selC = null; abrir(volta); })); b.appendChild(row); pedir();
  }
  function girarM(k) { // módulo preso na fileira: precisa soltar antes
    girar(null); var b = pnLivre; b.textContent = ""; Ra.sel = { layer: k.l, i: k.i, wid: k.wid }; b.appendChild(A.f("p", "rm-note", "Este módulo está preso na fileira da parede. Solte para girar ou para montar uma ilha.")); b.appendChild(A.ma("Soltar da parede", "primary", function () { soltarMod(k.wid, k.l, k.i, true); })); pedir();
  }
  /* módulo composto: abre a tela de montar por dentro. ini: como estava antes de colocar (só quando é novo) */
  function compor(wid, l, i, ini) {
    var res = A.Te().res[wid][l], M = res.mods.filter(function (q) { return q.it && q.it.i === i; })[0], m = ler(A.Te(), wid, l).itens.filter(function (q) { return q.i === i; })[0]; if (!M || !m || !window.__mont) return;
    var z0 = A.mZ(M, l, res.hs)[0], mg = C ? C.marg(m.cp) : { e: 0, d: 0 }, g = vagos(wid, l, i).filter(function (s) { var c = m.a + m.w / 2; return c >= s.a && c <= s.b; })[0], par = segs.filter(function (s) { return s.w.id === wid; })[0].w;
    function onde(W) { var r = W > m.w && g ? crescer(Math.max(0, m.a - mg.e - g.a), Math.max(0, g.b - m.a - m.w - mg.d), W - m.w) : { t: Math.min(0, W - m.w), e: 0 }; return { w: m.w + r.t, a: m.a - r.e }; }
    window.__mont.abrir({
      l: l, W: m.w, mt: M.pr && M.pr.mt,
      calc: function (mt, W) { return window.__montC({ k: "mont", a: 0, b: W, it: M.it, zb: M.zb, zt: M.zt, low: M.low, pr: Object.assign({}, M.pr || {}, { mt: mt }) }, l, res.hs); },
      larg: function (W) { return onde(W).w; },
      pts: function (W) { var a = onde(W).a; return A.Zo(par, l).map(function (p) { var d = w(p.d); return { nome: p.nome, pedra: p.pedra, x: w(p.x) - a, z: w(p.z) - z0, w: w(p.w) || d || 25, h: w(p.h) || d || 25 }; }); },
      cancela: function () { if (ini) { voltar(ini); Ra.sel = null; if (tool === "mod") fecharMod(); salvar(); } draw(); },
      ok: function (mt, W) {
        var col0 = colisoes(), i0 = foto(), y = onde(W), r = aplicar(i0, l, wid, function (q) { var x = q.itens.filter(function (k) { return k.i === i; })[0]; x.w = y.w; x.a = y.a; x.md = Object.assign({}, x.md || {}, { mt: mt }); return x; });
        if (!r.ok) { voltar(i0); draw(); A.Ga("Não cabe com essa medida."); return; }
        guardar(i0); Ra.sel = { layer: l, i: r.m.i, wid: wid }; salvar(); if (!cel()) editar(wid, l, r.m.i); conferir(col0);
      }
    });
  }
  function podeSoltar(m) { return !!m && /^(portas|gavetas|basc|nicho|forno|gavbasc)$/.test(m.k) && A.cpOk(m); }
  function soltarMod(wid, l, i, gira) {
    var res = A.Te().res[wid][l], m = res.mods.filter(function (q) { return q.it && q.it.i === i; })[0]; if (!podeSoltar(m)) { A.Ga("Este módulo não dá para soltar da parede."); return; }
    if (A.cpMod({ id: wid }, l, i).length) { A.Ga("Tire antes os componentes deste módulo (gaveteiro interno, tamponamento)."); return; }
    var z = A.mZ(m, l, res.hs), n = { t: "mod", x: Math.round(m.a), z: Math.round(z[0]), p: Object.assign(C.par("mod"), { l: l, tok: A.Cr(Object.assign({}, m.it, { w: 0, h: 0 })), tit: A.ve(m.it), larg: Math.round(m.b - m.a), alt: Math.round(z[1] - z[0]), prof: Math.round(A.mP(m, l)), alto: 1, pfv: m.pr && m.pr.pfv || "" }) }, ini = foto(), r = aplicar(ini, l, wid, null, { wid: wid, i: i });
    if (!r.ok) { voltar(ini); draw(); return; } var k = A.He({ id: wid }); (k.comps || (k.comps = [])).push(n); Ra.sel = null; var ref = { wid: wid, n: k.comps.length - 1 }; salvar(); if (gira) girar(ref); else editarC(ref);
  }
  function listaC(b, wid, l, i) { // no painel do módulo
    var ja = A.cpMod({ id: wid }, l, i); b.appendChild(A.f("span", "rm-ang-t", "Componentes"));
    ja.forEach(function (c, n) { if (C.T[c.t]) b.appendChild(A.ma(C.T[c.t].n + " · mudar", "", function () { if (C.T[c.t].dentro && !DENTRO) verDentro(true); editarC({ wid: wid, l: l, i: i, n: n }); })); });
    b.appendChild(A.f("p", "rm-note", "Adicionar componente:")); var row = A.f("div", "row"); Object.keys(C.T).forEach(function (t) { var T = C.T[t]; if (T.em === "parede" || T.dentro && ler(A.Te(), wid, l).itens.some(function (q) { return q.i === i && q.it.k === "mont"; }) || t === "mao" && l === "balcao" || ja.some(function (c) { return c.t === t && t !== "prat" && t !== "led"; })) return; row.appendChild(A.ma("+ " + T.n, "", function () { porNoModulo(t, wid, l, i); })); }); b.appendChild(row);
  }

  /* ---------- toque, giro e zoom ---------- */
  var pts = {}, pega = null, pin = 0, andou = false;
  cv.addEventListener("pointerdown", function (e) {
    if (e.button > 2 && e.pointerType === "mouse") return;
    if (e.button === 1) { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} pts = {}; pts[e.pointerId] = [e.clientX, e.clientY]; pega = null; andou = true; anim = null; return; }
    try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    pts[e.pointerId] = [e.clientX, e.clientY]; pin = 0;
    if (Object.keys(pts).length > 1) { if (MED && MED.arrasta()) MED.up(e, true); if (drag) soltar(e, true); if (con() && CON.arrastando()) CON.up(e, true); pega = null; andou = true; var pk = Object.keys(pts); if (pk.length === 2) pin = Math.max(10, Math.hypot(pts[pk[0]][0] - pts[pk[1]][0], pts[pk[0]][1] - pts[pk[1]][1])); return; }
    piv = null; if (MAO) { pega = null; anim = null; andou = false; if (con()) return; if (MED && MED.on()) return; }
    if (MED && MED.on() && !con() && !MAO && e.button !== 2) { pega = null; anim = null; andou = false; MED.down(e); return; }
    andou = false; anim = null; if (con()) { pega = null; if (e.button !== 2) CON.down(e, e.pointerType !== "mouse"); return; } if (OLHO && !FOTO) { pega = null; return; } var cc = e.button === 2 || FOTO ? null : tocarC(e), c = e.button === 2 || cc || FOTO ? null : tocar(e); pega = cc ? { cc: cc, x: e.clientX, y: e.clientY, id: e.pointerId } : c ? { c: c, x: e.clientX, y: e.clientY, id: e.pointerId } : null;
  });
  cv.addEventListener("pointermove", function (e) {
    var a = pts[e.pointerId]; if (!a && OLHO && !FOTO) { if (e.pointerType === "mouse") olhoPassa(e); return; } if (!a) { if (MED && MED.on() && !con()) { if (e.pointerType === "mouse") MED.passa(e); return; } if (e.pointerType === "mouse") cv.style.cursor = !FOTO && !con() && tocar(e) ? "pointer" : "grab"; return; }
    if (con() && CON.arrastando()) { CON.move(e); return; }
    if (MED && MED.arrasta()) { MED.move(e); return; }
    if (drag) { levar(e); return; }
    if (cdr) { passoC(e); return; }
    var dx = e.clientX - a[0], dy = e.clientY - a[1], ids = Object.keys(pts);
    if (pega) {
      if (Math.hypot(e.clientX - pega.x, e.clientY - pega.y) < 8) return; andou = true;
      // com o dedo, arrastar gira o desenho; só o móvel já escolhido (tocado antes) anda. Com a Mão, nada sai do lugar
      if (MAO || e.pointerType !== "mouse" && !(pega.cc ? selC && !selC.l && selC.s == null && selC.wid === pega.cc.wid && selC.n === pega.cc.n : Ra.sel && !selC && Ra.sel.i === pega.c.i && Ra.sel.layer === pega.c.l && (Ra.sel.wid || Ra.wid) === pega.c.wid)) { pega = null; return; }
      if (pega.cc) { var k0 = pega.cc, w1 = naParede({ clientX: pega.x, clientY: pega.y }, 0); fechaCartao(); cdr = { id: k0.c.t, t: k0.c.t, T: { n: C.T[k0.c.t].n, em: "parede" }, p: k0.c.p, ref: { wid: k0.wid, n: k0.n }, ev0: { clientX: pega.x, clientY: pega.y }, ox: w1 && w1.s.w.id === k0.wid ? w1.x - k0.x : null, oz: w1 && w1.s.w.id === k0.wid ? w1.z - k0.z : null }; pega = null; passoC(e); return; }
      if (pega.c.m.k !== "cantoA") {
        var c = pega.c, T = A.Te(), q = ler(T, c.wid, c.l).itens.filter(function (m) { return m.i === c.i; })[0];
        if (q) {
          var p0 = apontar({ clientX: pega.x, clientY: pega.y }, c.l), off = p0 && p0.wid === c.wid ? Math.max(0, Math.min(q.w, p0.x - q.a)) : q.w / 2;
          pega = null; pegar({ it: q.it, l: c.l, off: off, dz: q.dz, md: q.md, cp: q.cp, de: { wid: c.wid, i: c.i } }, e); return;
        }
      }
      pega = null;
    }
    pts[e.pointerId] = [e.clientX, e.clientY];
    if (Math.hypot(dx, dy) > 0) andou = andou || Math.hypot(dx, dy) > 2;
    mexeu = true;
    if (ids.length === 1 && (MAO || e.buttons & 4)) desliza(dx, dy);
    else if (ids.length === 1) orbita(dx, dy);
    else { var p = pts[ids[0]], r = pts[ids[1]], u = Math.max(10, Math.hypot(p[0] - r[0], p[1] - r[1])); if (pin) { desliza(dx / 2, dy / 2); zoom(pin / u, { clientX: (p[0] + r[0]) / 2, clientY: (p[1] + r[1]) / 2 }); } pin = u; }
    pedir();
  });
  function sobe(e, c) {
    if (!pts[e.pointerId]) return; delete pts[e.pointerId]; pin = 0;
    if (con()) { if (CON.arrastando()) CON.up(e, c); else if (!c && !andou) CON.tap(e); return; }
    if (MED && MED.on() && !con() && !drag && !cdr) { if (MED.arrasta()) MED.up(e, c); pega = null; return; }
    if (drag) { soltar(e, c); pega = null; return; }
    if (cdr) { soltarC(e, c); pega = null; return; }
    if (c || andou) { pega = null; return; }
    if (OLHO && !FOTO) { pega = null; olhoToca(e); return; }
    if (tool === "tamp" && !side.hidden) { pega = null; tocaTamp(e); return; }
    if (tool === "cores" && !side.hidden) { pega = null; var pc = conta(e); if (pc) { alvoCor = pc; cores(); } return; }
    if (tool === "girar" && !side.hidden && pega) { var kg = pega; pega = null; if (kg.cc) girar({ wid: kg.cc.wid, n: kg.cc.n }); else girarM(kg.c); return; }
    manual = false; if (pega && pega.cc) { var kc = pega.cc; pega = null; Ra.wid = kc.wid; cam.wid = kc.wid; A.io(); editarC({ wid: kc.wid, n: kc.n }); return; }
    if (pega) { var k = pega.c; pega = null; Ra.wid = k.wid; cam.wid = k.wid; Ra.sel = { layer: k.l, i: k.i, wid: k.wid }; A.io(); pintar(); editar(k.wid, k.l, k.i); }
    else { var jn = janelaEm(e); if (jn) janela(jn.wid, jn.x); else if (tool === "mod") fecharMod(); else { Ra.sel = null; if (cel()) { side.hidden = true; marcar(); } pintar(); } }
  }
  cv.addEventListener("pointerup", function (e) { sobe(e, false); });
  cv.addEventListener("pointercancel", function (e) { sobe(e, true); });
  cv.addEventListener("touchend", function (e) { e.preventDefault(); }, { passive: false }); // o "clique" que vem depois do toque fechava a janela de medidas
  cv.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  cv.addEventListener("mousedown", function (e) { if (e.button === 1) e.preventDefault(); });
  cv.addEventListener("wheel", function (e) { e.preventDefault(); anim = null; mexeu = true; zoom(Math.exp(Math.max(-240, Math.min(240, e.deltaY * (e.deltaMode ? 30 : 1))) * .0012), e); pedir(); }, { passive: false });
  /* o zoom anda na direção do ponto apontado, até encostar na parede (ou no piso) do fundo */
  function fundo(ev) {
    var r = raio(ev), b = base(), t = 1e9;
    segs.forEach(function (s) {
      if (escondida(s, b.e)) return; var dn = r.d[0] * s.n[0] + r.d[1] * s.n[1]; if (Math.abs(dn) < 1e-4) return;
      var k = ((s.a[0] - r.o[0]) * s.n[0] + (s.a[1] - r.o[1]) * s.n[1]) / dn; if (k <= 0 || k >= t) return;
      var x = (r.o[0] + r.d[0] * k - s.a[0]) * s.u[0] + (r.o[1] + r.d[1] * k - s.a[1]) * s.u[1], z = r.o[2] + r.d[2] * k; if (x > -1 && x < s.len + 1 && z > -1 && z < A.Ue(s.w) + 1) t = k;
    });
    if (r.d[2] < -1e-3) { var kp = -r.o[2] / r.d[2]; if (kp > 0 && kp < t) t = kp; }
    if (t > R * 6) t = cam.dist / Math.max(.2, dot(r.d, b.f));
    return { r: r, b: b, t: t };
  }
  var PERTO = 250;
  function zoom(f, ev) {
    var q = fundo(ev), t = Math.max(Math.min(PERTO, q.t), Math.min(Math.max(R * 5, q.t), q.t * f)), k = q.t - t; if (f > 1 && t < q.t) return;
    var e = q.r.o.map(function (v, i) { return v + q.r.d[i] * k; }), d = Math.max(100, t * dot(q.r.d, q.b.f));
    cam.dist = d; cam.c = e.map(function (v, i) { return v + q.b.f[i] * d; });
  }
  /* giro livre: o desenho gira em volta de um ponto dele mesmo, que fica parado na tela. Para os lados e para cima e para baixo, até ver por baixo */
  var piv = null;
  function pivo() {
    var s = Ra.sel, p = null; if (!con()) { if (selC && !selC.l) { var e = livresC().filter(function (q) { return q.wid === selC.wid && q.n === selC.n; })[0]; if (e) p = ponto(e.s, e.x + e.r.tam[0] / 2, (e.r.dw || 0) + e.r.tam[2] / 2, e.z + e.r.tam[1] / 2); } else if (s && s.i != null) { var c = caixas().filter(function (q) { return q.l === s.layer && q.i === s.i && q.wid === (s.wid || Ra.wid); })[0]; if (c) p = ponto(c.s, (c.x0 + c.x1) / 2, c.d / 2, (c.z0 + c.z1) / 2); } }
    var W = cv.clientWidth, H = cv.clientHeight, q = cv.getBoundingClientRect(), dentro = function (P) { var t = projetar(P, base()); return !!t && t[0] > W * .1 && t[0] < W * .9 && t[1] > H * .1 && t[1] < H * .9; };
    if (p && dentro(p)) return p; if (dentro(cam.sala) && cam.dist > R * .55) return cam.sala.slice();
    var f = fundo({ clientX: q.left + W / 2, clientY: q.top + H / 2 }); return f.r.o.map(function (v, i) { return v + f.r.d[i] * f.t; });
  }
  function orbita(dx, dy) {
    if (!piv) piv = pivo(); var a = -dx * .007, np = Math.max(-1.5, Math.min(1.5, cam.pitch + dy * .007)), t = np - cam.pitch, v = [cam.c[0] - piv[0], cam.c[1] - piv[1], cam.c[2] - piv[2]], c = Math.cos(a), s = Math.sin(a);
    v = [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; cam.yaw += a; cam.pitch = np;
    var k = [Math.sin(cam.yaw), -Math.cos(cam.yaw), 0], ct = Math.cos(t), st = Math.sin(t), kv = dot(k, v), x = cruz(k, v); cam.c = v.map(function (n, i) { return piv[i] + n * ct + x[i] * st + k[i] * kv * (1 - ct); });
  }
  function desliza(dx, dy) { // leva a imagem junto com os dedos (ou com o botão do meio do mouse)
    var b = base(), k = 2 * cam.dist * b.tan / Math.max(1, cv.clientHeight); cam.c = cam.c.map(function (v, i) { return v - b.r[i] * dx * k + b.u[i] * dy * k; });
  }

  /* ---------- editar o módulo ---------- */
  function editar(wid, l, i) {
    selC = null;
    var T = A.Te(), p = ler(T, wid, l), m = p.itens.filter(function (q) { return q.i === i; })[0], canto = !m && p.canto;
    if (!m && !canto) return;
    function mudar(fn) {
      var col0 = colisoes(), ini = foto(), r = aplicar(ini, l, wid, function (q) { var x = q.itens.filter(function (y) { return y.i === i; })[0]; fn(x, q); return x; });
      if (!r.ok) { voltar(ini); draw(); A.Ga("Não cabe com essa medida."); editar(wid, l, i); return; }
      guardar(ini); i = r.m ? r.m.i : i; Ra.sel = { layer: l, i: i, wid: wid }; salvar(); editar(wid, l, i); conferir(col0);
    }
    abrir("mod"); sTit.textContent = canto ? "Canto L" : A.ve(m.it).replace(/^./, function (y) { return y.toUpperCase(); }); pnLivre.textContent = "";
    pnLivre.appendChild(A.f("p", "rm-note", (A.he().L[l] || "") + " · parede " + wid));
    if (m) unicos(colisoes()).filter(function (c) { return [c.o, c.com].some(function (x) { return x.wid === wid && x.l === l && x.i === i; }); }).slice(0, 3).forEach(function (c) { pnLivre.appendChild(A.f("p", "rm-note bad", txtCol(c))); });
    (function (b) {
      function op(t, lista, at, fn) { b.appendChild(A.f("span", "rm-ang-t", t)); b.appendChild(A.ee(lista.map(function (c) { return typeof c === "number" ? { k: String(c), n: String(c) } : c; }), String(at), fn)); }
      function num(t, v, fn, st) {
        b.appendChild(A.f("span", "rm-ang-t", t)); var row = A.f("div", "d3-w"), inp = document.createElement("input");
        inp.className = "rm-in"; inp.type = "text"; inp.inputMode = "numeric"; inp.value = Math.round(v); inp.setAttribute("aria-label", t);
        function vai(x) { x = Math.round(x); if (x !== Math.round(v)) fn(x); }
        inp.addEventListener("change", function () { vai(w(inp.value)); });
        row.appendChild(A.ma("−", "", function () { vai(v - st); })); row.appendChild(inp); row.appendChild(A.ma("+", "", function () { vai(v + st); })); b.appendChild(row);
      }
      if (m) {
        if (m.it.k === "mont" && window.__mont) { b.appendChild(A.f("p", "rm-note", window.__mont.resumo(m.md && m.md.mt, l))); b.appendChild(A.ma("Montar por dentro", "primary", function () { compor(wid, l, i); })); }
        num("Largura (mm)", m.w, function (x) {
          if (x <= m.w) { mudar(function (q) { q.w = Math.max(MIN, x); }); return; }
          var mg = C ? C.marg(m.cp) : { e: 0, d: 0 }, g = vagos(wid, l, i).filter(function (s) { var c = m.a + m.w / 2; return c >= s.a && c <= s.b; })[0]; if (!g) { mudar(function (q) { q.w = x; }); return; }
          var r = crescer(Math.max(0, m.a - mg.e - g.a), Math.max(0, g.b - m.a - m.w - mg.d), x - m.w); if (r.t < 1) { A.Ga("Já está encostado nos dois lados."); editar(wid, l, i); return; }
          mudar(function (q) { q.w = m.w + r.t; q.a = m.a - r.e; }); if (r.t < x - m.w - .5) A.Ga("Encostou: largura " + Math.round(m.w + r.t) + " mm.");
        }, 50);
        if (m.it.k !== "vao" || l !== "balcao") (function () { // medidas só deste módulo; vazio = padrão do ambiente
          var res = T.res[wid][l], M = res.mods.filter(function (q) { return q.it && q.it.i === i; })[0]; if (!M || M.k === "vao" || M.k === "cantoA") return; var z = A.mZ(M, l, res.hs), S = Object.assign({}, M, { pr: null }), z0 = A.mZ(S, l, res.hs), P0 = A.mP(S, l), pr = M.pr || {};
          function poe(k, x, pad) { mudar(function (q) { var d = Object.assign({}, q.md || {}); if (Math.abs(x - pad) < .5) delete d[k]; else d[k] = x; q.md = d; }); }
          num(l === "alto" ? "Altura total (mm)" : "Altura da caixa (mm)", z[1] - z[0], function (x) { poe("h", Math.max(150, Math.min(2730, x)), z0[1] - z0[0]); }, 50);
          num("Profundidade, sem a porta (mm)", A.mP(M, l), function (x) { poe("p", Math.max(150, Math.min(1000, x)), P0); }, 50);
          num("Altura do chão (mm)", z[0], function (x) { poe("z", Math.max(0, x), z0[0]); }, 50);
          if (w(pr.h) || w(pr.p) || pr.z != null) { b.appendChild(A.f("p", "rm-note", "Medida só deste módulo." + (l === "balcao" && !A.mPad(M) ? " O tampo do ambiente não passa por cima dele: ponha uma chapa." : ""))); b.appendChild(A.ma("Voltar às medidas do ambiente", "", function () { mudar(function (q) { var z = {}; ["n", "cb", "cc", "vd", "cor", "pb", "mt", "oc", "gb", "gu", "pfv"].forEach(function (k) { if (q.md && q.md[k] != null) z[k] = q.md[k]; }); q.md = Object.keys(z).length ? z : null; }); })); }
        })();
        if (l === "aereo" && (m.it.k === "portas" || m.it.k === "basc" || m.it.k === "mont")) (function () { var pj = w(A.aa().ptB), at = window.__ptB({ k: m.it.k, pr: m.md }, l); num("Porta desce abaixo da caixa (mm)", at, function (x) { x = Math.max(0, Math.min(100, x)); mudar(function (q) { var d = Object.assign({}, q.md || {}); if (x === pj) delete d.pb; else d.pb = x; q.md = Object.keys(d).length ? d : null; }); }, 5); if (at !== pj) b.appendChild(A.f("p", "rm-note", "Só neste módulo. Nos outros: " + pj + " mm.")); })();
        if (m.it.cr) { var cm = A.crMed({ pr: m.md, crP: 0 }, l), pm = function (k, x) { mudar(function (q) { var d = Object.assign({}, q.md || {}); d[k] = Math.max(0, Math.min(200, x)); q.md = d; }); }; num("Afastamento da parede (mm)", cm.cb, function (x) { pm("cb", x); }, 10); num("Fechamento do canto (mm)", cm.cc, function (x) { pm("cc", x); }, 10); b.appendChild(A.f("p", "rm-note", "Fica sempre na quina. O móvel da outra parede encosta no fechamento.")); } else num("Distância da esquerda (mm)", m.a, function (x) { mudar(function (q) { q.a = Math.max(0, x); }); }, 50);
        if ((m.it.k === "portas" || m.it.k === "basc" || m.it.k === "mont") && window.__vidro) (function () { // porta de MDF, de vidro ou de espelho com perfil de alumínio
          var V = window.__vidro, vd = m.md && m.md.vd, tp = !vd ? "mdf" : /^esp/.test(vd.t) ? "esp" : "vid"; function poe(x) { mudar(function (q) { var d = Object.assign({}, q.md || {}); if (x) d.vd = x; else delete d.vd; q.md = Object.keys(d).length ? d : null; }); }
          op("Porta de", [{ k: "mdf", n: "MDF" }, { k: "vid", n: "Vidro" }, { k: "esp", n: "Espelho" }], tp, function (c) { poe(c === "mdf" ? null : { t: c === "vid" ? "incolor" : "espelho", pf: vd ? vd.pf : "preto", m: vd ? vd.m : "largo" }); });
          if (vd) { op(tp === "vid" ? "Tipo do vidro" : "Tipo do espelho", V.T.filter(function (x) { return /^esp/.test(x[0]) === (tp === "esp"); }).map(function (x) { return { k: x[0], n: x[1].replace(/^(Vidro|Espelho) /, "").replace(/^./, function (y) { return y.toUpperCase(); }) }; }), vd.t, function (c) { poe({ t: c, pf: vd.pf, m: vd.m, hx: vd.hx }); }); b.appendChild(V.escolhe(vd.m, false, vd, function (c) { poe({ t: vd.t, pf: vd.pf, m: c }); })); if (vd.m === "crist" && !/^(ponto|toque|slim|concha)$/.test(A.aa().puxador || "barra")) op("Puxador", [{ k: "0", n: "Ponto (sugerido)" }, { k: "1", n: "O mesmo do projeto" }], vd.hx ? "1" : "0", function (c) { poe({ t: vd.t, pf: vd.pf, m: vd.m, hx: +c }); }); op("Cor do perfil de alumínio", V.P.map(function (x) { return { k: x[0], n: x[1] }; }), vd.pf, function (c) { poe({ t: vd.t, pf: c, m: vd.m, hx: vd.hx }); }); b.appendChild(A.ma("Ver portas de vidro e pedir preço", "", function () { A.Kr("vid"); })); }
        })();
        if (m.it.k === "nicho") op("Cor do nicho", [{ k: "caixa", n: "Igual à caixa" }, { k: "frente", n: "Igual às portas" }], m.md && m.md.cor === "frente" ? "frente" : "caixa", function (c) { mudar(function (q) { var d = Object.assign({}, q.md || {}); if (c === "frente") d.cor = c; else delete d.cor; q.md = Object.keys(d).length ? d : null; }); });
        if (m.it.k === "forno") b.appendChild(A.f("p", "rm-note", "A frente sai inteira na lista. O recorte segue o manual do forno: confira antes de cortar."));
        if (m.it.k === "portas") op("Portas", m.it.cr ? [1, 2] : [1, 2, 3, 4], m.it.n, function (c) { mudar(function (q) { q.it.n = +c; }); });
        if ((m.it.k === "portas" || m.it.k === "nicho" || m.it.k === "basc") && C) (function () { // quantas prateleiras em cada vão, sempre com espaços iguais
          var J = A.Ke(T).byMod[wid + "|" + l + "|" + i]; if (!J) return; var tem = 0, vs = J.vs ? J.vs.length : 1; J.pecas.forEach(function (x) { if (/^prateleira(_[A-Z]+)?$/.test(x.nome)) tem += w(x.qtd); if (/^divis_fixa/.test(x.nome)) vs = w(x.qtd) + 1; }); if (m.it.vt) vs = 2;
          var at = m.md && m.md.n != null ? m.md.n : Math.round(tem / vs), av = A.cpMod({ id: wid }, l, i).some(function (c) { return c.p.tirar; });
          if (av) { b.appendChild(A.f("p", "rm-note", "As prateleiras deste módulo foram trocadas pelo componente de dentro. Mude a quantidade nele, abaixo.")); return; }
          op(vs > 1 ? "Prateleiras em cada vão" : "Prateleiras", l === "alto" ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : [0, 1, 2, 3, 4, 5], at, function (c) { mudar(function (q) { q.md = Object.assign({}, q.md || {}, { n: +c }); }); });
          if (at > 0 && !m.it.vt) { var z = A.mZ(T.res[wid][l].mods.filter(function (q) { return q.it && q.it.i === i; })[0], l, T.res[wid][l].hs), e = w(A.aa().espCaixa) || 18, rp = 0; J.pecas.forEach(function (x) { if (/^rodape/.test(x.nome)) rp = w(x.larg); }); b.appendChild(A.f("p", "rm-note", "Vãos iguais de " + String(Math.round((z[1] - z[0] - rp - 2 * e - at * e) / (at + 1) * 10) / 10).replace(".", ",") + " mm.")); }
        })();
        if ((m.it.k === "portas" || m.it.k === "mont") && !m.canto && window.__pfl.on() && !(m.md && m.md.vd && m.it.k === "portas")) op("Perfil puxador nas portas", [{ k: "", n: "Automático" }, { k: "h", n: "Deitado" }, { k: "v", n: "Em pé" }], m.md && m.md.pfv || "", function (c) { mudar(function (q) { var d = Object.assign({}, q.md || {}); if (c) d.pfv = c; else delete d.pfv; q.md = Object.keys(d).length ? d : null; }); });
        if (m.it.k === "gavetas" && !m.it.g1) op("Gavetas", [2, 3, 4, 5], m.it.n, function (c) { mudar(function (q) { q.it.n = +c; if (q.md && (q.md.gb || q.md.gu)) { q.md = Object.assign({}, q.md); delete q.md.gb; delete q.md.gu; if (!Object.keys(q.md).length) q.md = null; } }); });
        if (/^(gavetas|gavbasc)$/.test(m.it.k) && window.__gav) (function () { // corpo de cada gaveta: automático pela regra, ou como a pessoa quiser
          var ch = wid + "|" + l + "|" + i, J = A.Ke(T).byMod[ch]; if (!J || !J.gv) return;
          window.__gav.painel(b, A, J.gv, m.md && m.md.gb, m.md && m.md.gu, function (gb, gu) {
            mudar(function (q) { var d = Object.assign({}, q.md || {}); if (gb) d.gb = gb; else delete d.gb; if (gu) d.gu = gu; else delete d.gu; q.md = Object.keys(d).length ? d : null; });
            var N = A.Ke(A.Te()).byMod[wid + "|" + l + "|" + (Ra.sel ? Ra.sel.i : i)], n = (N && N.gvAv || []).filter(function (t) { return (J.gvAv || []).indexOf(t) < 0; }); if (n.length) A.Ga("Atenção: " + n[0]);
          }, { refaz: function () { editar(wid, l, i); }, av: J.gvAv });
        })();
        if (m.it.k === "basc" && !m.it.vt) op("Basculantes", [1, 2], m.it.n, function (c) { mudar(function (q) { q.it.n = +c; }); });
        if (m.it.k === "vao") op("Vão para", [{ k: "fogão", n: "Fogão" }, { k: "lava-louças", n: "Lava-louças" }, { k: "geladeira", n: "Geladeira" }, { k: "máquina", n: "Máquina" }], m.it.label, function (c) { mudar(function (q) { q.it.label = c; }); });
      } else b.appendChild(A.f("p", "rm-note", "As medidas de cada lado e o tamanho das portas ficam em \"Mais ajustes desta parede\"."));
      if (m) (T.fechPerg || []).filter(function (q) { return q.wid === wid && q.l === l && q.i === i; }).forEach(function (q) { op("Fechamento até o teto, do lado " + (q.lado === "e" ? "esquerdo" : "direito"), [{ k: "lat", n: "Na lateral do módulo" }, { k: "par", n: "Até a parede" }], q.esc || "par", function (y) { escolheFech(q, y); salvar(); editar(wid, l, i); }); });
      if (m && C && ctxDe(wid, l, m.i)) listaC(b, wid, l, m.i);
      var row = A.f("div", "row");
      if (m) row.appendChild(A.ma("Duplicar", "", function () {
        var col0 = colisoes(), ini = foto(), n = null, r = aplicar(ini, l, wid, function (q) { n = clonar(q.itens.filter(function (y) { return y.i === i; })[0]); n.a += n.w; n.novo = true; q.itens.push(n); return n; });
        if (!r.ok) { voltar(ini); draw(); A.Ga("Não cabe outro igual nesta parede."); return; }
        guardar(ini); Ra.sel = { layer: l, i: r.m.i, wid: wid }; salvar(); editar(wid, l, r.m.i); conferir(col0);
      }));
      row.appendChild(A.ma("Excluir este módulo", "dk-del", function () {
        var ini = foto(), r = aplicar(ini, l, wid, canto ? function (q) { q.canto = null; return null; } : null, canto ? null : { wid: wid, i: i });
        if (!r.ok) { voltar(ini); draw(); return; } guardar(ini); fecharMod(); salvar();
      }));
      b.appendChild(row); row = A.f("div", "row"); row.appendChild(A.ma("Ver montagem", "", function () { A.verMontagem(wid, l, m ? m.a : 1e6); }));
      row.appendChild(A.ma("Mais ajustes desta parede", "", function () { abrir("parede", wid); })); if (m && podeSoltar(T.res[wid][l].mods.filter(function (q) { return q.it && q.it.i === i; })[0])) row.appendChild(A.ma("Soltar da parede", "", function () { soltarMod(wid, l, i); }));
      row.appendChild(A.ma("Pronto", "primary", fecharMod)); b.appendChild(row);
    })(pnLivre);
  }

  /* ---------- acima da janela: só entra o que a pessoa escolher ---------- */
  function janelaEm(ev) { // tocou na janela, ou no espaço acima dela
    var r = raio(ev), best = null;
    segs.forEach(function (s) {
      if (escondida(s, r.o)) return; var dn = r.d[0] * s.n[0] + r.d[1] * s.n[1]; if (dn < 1e-4) return;
      var t = ((s.a[0] - r.o[0]) * s.n[0] + (s.a[1] - r.o[1]) * s.n[1]) / dn, x = (r.o[0] + r.d[0] * t - s.a[0]) * s.u[0] + (r.o[1] + r.d[1] * t - s.a[1]) * s.u[1], z = r.o[2] + r.d[2] * t;
      if (t > 0 && x >= 0 && x <= s.len && z >= 0 && z <= A.Ue(s.w) && (!best || t < best.t)) best = { t: t, s: s, x: x, z: z };
    });
    if (!best) return null;
    var j = (best.s.w.aberturas || []).some(function (q) { var a = w(q.esquerda); return q.tipo !== "porta" && best.x >= a && best.x <= a + w(q.largura) && best.z >= w(q.peitoril); });
    return j ? { wid: best.s.w.id, x: best.x } : null;
  }
  function janela(wid, x) {
    var W = (A.Te().res[wid].aereo.wins || []).filter(function (q) { return x >= q.a - 1 && x <= q.b + 1; })[0], b = pnLivre;
    if (Ra.wid !== wid) { Ra.wid = wid; cam.wid = wid; A.io(); }
    abrir("mod"); side.hidden = false; sTit.textContent = "Acima da janela"; b.textContent = "";
    if (!W) b.appendChild(A.f("p", "rm-note", "Para pôr prateleira ou basculante acima da janela, coloque antes um aéreo na parede " + wid + ": a peça encosta nele."));
    else {
      var livre = Math.max(0, Math.round(W.free)), ops = [{ k: "nada", n: "Nada" }];
      if (livre >= 60) ops.push({ k: "prat", n: "Prateleira" }); if (livre >= 200) ops.push({ k: "basc", n: "Basculante" });
      b.appendChild(A.f("p", "rm-note", "Parede " + wid + " · " + livre + " mm livres"));
      b.appendChild(A.ee(ops, W.opt, function (v) { var d = A.He({ id: wid }); (d.janela || (d.janela = {}))[W.tag] = v; A.Ea(); }));
      b.appendChild(A.f("p", "rm-note", ops.length < 3 ? "Só aparecem as opções que cabem nesse espaço." : "A peça entra na lista de corte e no orçamento."));
    }
    var row = A.f("div", "row"); row.appendChild(A.ma("Pronto", "primary", fecharMod)); b.appendChild(row);
  }

  /* ---------- câmera ---------- */
  var anim = null;
  function difAng(a, b) { return Math.atan2(Math.sin(a - b), Math.cos(a - b)); }
  function vista(t, ja) {
    var s = walls[Ra.wid] || segs[0]; if (!s) { if (con()) CON.camera(); return; }
    var deit = matchMedia(DEIT).matches, y = Math.atan2(-s.n[1], -s.n[0]), H = A.Ue(s.w), asp = cv.clientWidth / Math.max(1, cv.clientHeight), tan = Math.tan((asp < 1 ? .95 : .7) / 2), m = ponto(s, s.len / 2, 0, 0), c, p, d; if (QF) { tan *= QF.h / Math.max(1, cv.clientHeight); asp = QF.w / QF.h; }
    var L = Math.max(s.len, 2200), cabe = function (lg, al) { return Math.max(al / 2 / tan, lg / 2 / (tan * asp)); };
    if (t === "cima") { c = cam.sala.slice(); p = 1.5; d = cabe(R * 1.1, R * 1.05) + 1200; }
    else if (t === "frente") { c = [m[0], m[1], H * .45]; p = .12; d = cabe(L * 1.1, H * 1.15) + 300; }
    else { c = [m[0] * .6 + cam.sala[0] * .4, m[1] * .6 + cam.sala[1] * .4, H * .36]; y += .5; p = .42; d = deit && !QF ? cabe(L * 1.05, H * 1.12) + 900 : cabe(L * 1.15, H * 1.45) + 1300; }
    var f = { c: c, yaw: y, pitch: p, dist: d }; cam.wid = Ra.wid; mexeu = false; ultVista = t;
    if (ja || !cam.c) { cam.c = c; cam.yaw = y; cam.pitch = p; cam.dist = d; anim = null; } else { anim = f; f.t0 = performance.now(); f.de = { c: cam.c.slice(), yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist }; }
    pedir();
  }

  $("dkWalls").addEventListener("click", function (e) { if (gl && e.target.closest(".dk-w")) vista("iso"); }, false);

  function enquadra(ids, prop) { // de frente para uma ou duas paredes, com elas inteiras dentro da imagem
    var l = ids.map(function (i) { return walls[i]; }).filter(Boolean), v = [0, 0], P = [], c = [0, 0], d, W = cv.clientWidth, H = cv.clientHeight, lw = Math.min(W, H * prop) * .485, lh = Math.min(H, W / prop) * .485; if (!l.length) { vista("iso", true); return; }
    l.forEach(function (s) { v[0] -= s.n[0]; v[1] -= s.n[1]; [0, s.len].forEach(function (x) { [0, A.Ue(s.w)].forEach(function (z) { P.push(ponto(s, x, z ? 0 : 650, z)); }); }); (A.He({ id: s.w.id }).comps || []).forEach(function (c) { if (!(+c.p.dw > 300)) return; var t = window.__comps.calc(c, {}).tam; [0, t[0]].forEach(function (x) { [0, t[1]].forEach(function (z) { P.push(ponto(s, c.x + x, +c.p.dw + t[2], c.z + z)); }); }); }); }); P.forEach(function (p) { c[0] += p[0] / P.length; c[1] += p[1] / P.length; });
    cam.yaw = Math.atan2(v[1], v[0]) + (l.length > 1 ? 0 : .42); cam.pitch = .4; cam.c = [c[0], c[1], A.Ue(l[0].w) * .42];
    for (var vez = 0; vez < 4; vez++) {
      for (d = 2200; d < 16000; d += 150) { cam.dist = d; var b = base(); if (P.every(function (p) { var q = projetar(p, b); return q && Math.abs(q[0] - W / 2) < lw && Math.abs(q[1] - H / 2) < lh; })) break; }
      var bb = base(), X = [1e9, -1e9, 1e9, -1e9]; if (vez === 3) break; P.forEach(function (p) { var q = projetar(p, bb); if (q) X = [Math.min(X[0], q[0]), Math.max(X[1], q[0]), Math.min(X[2], q[1]), Math.max(X[3], q[1])]; }); // põe os móveis no meio da imagem
      var dx = ((X[0] + X[1]) / 2 - W / 2) / W * 2 * bb.tan * bb.asp * cam.dist, dy = ((X[2] + X[3]) / 2 - H / 2) / H * 2 * bb.tan * cam.dist; [0, 1, 2].forEach(function (n) { cam.c[n] += bb.r[n] * dx - bb.u[n] * dy; });
    }
  }
  var SEMEL = false; // foto com os vãos de eletro vazios
  Object.defineProperty(window, "__semEletro", { get: function () { return SEMEL; } });
  function eletros(cx) { // só nas imagens: geladeira, fogão e lava-louças com cara de eletro
    gl.disable(gl.BLEND); gl.depthMask(true); cx.forEach(function (c) {
      if (c.m.k !== "vao" || /emenda/.test(c.m.it.label)) return; var t = c.m.it.label, x0 = c.x0 + 12, x1 = c.x1 - 12, g = /gela|refri/.test(t), H = A.Ur(A.Ue(c.s.w), c.s.w), z1 = g ? 1800 : /fog/.test(t) ? H.bancada : H.top - 6, z0 = g ? 30 : 60, D = g ? 640 : 560;
      function fr(a, b, z, y, k, cor) { solto(caixaTri(c.s, a, b, z, y, D, D + k), cor, 1); } solto(caixaTri(c.s, x0, x1, z0, z1, 10, D), [.66, .68, .7], 1);
      if (g) { fr(x0, x1, z0, 1180, 12, [.8, .82, .84]); fr(x0, x1, 1192, z1, 12, [.8, .82, .84]); fr(x0 + 25, x0 + 45, 700, 1120, 40, [.4, .42, .44]); fr(x0 + 25, x0 + 45, 1250, 1600, 40, [.4, .42, .44]); }
      else if (/fog/.test(t)) { fr(x0, x1, z0, z1 - 110, 14, [.8, .82, .84]); fr(x0 + 60, x1 - 60, z0 + 190, z1 - 260, 18, [.12, .13, .14]); fr(x0 + 40, x1 - 40, z1 - 175, z1 - 155, 45, [.4, .42, .44]); fr(x0, x1, z1 - 100, z1, 14, [.3, .32, .34]); solto(caixaTri(c.s, x0, x1, z1, z1 + 8, 20, D), [.12, .13, .14], 1); }
      else { fr(x0, x1, z0, z1 - 90, 14, [.8, .82, .84]); fr(x0, x1, z1 - 84, z1, 14, [.3, .32, .34]); }
    }); gl.enable(gl.BLEND);
  }

  /* ---------- desenhar ---------- */
  var ped = 0;
  function pedir() { if (!ped) ped = requestAnimationFrame(function () { ped = 0; pintar(); }); }
  function caixaTri(s, x0, x1, z0, z1, d0, d1) {
    var q = [ponto(s, x0, d0, z0), ponto(s, x1, d0, z0), ponto(s, x1, d1, z0), ponto(s, x0, d1, z0), ponto(s, x0, d0, z1), ponto(s, x1, d0, z1), ponto(s, x1, d1, z1), ponto(s, x0, d1, z1)], o = [];
    [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]].forEach(function (f) { [0, 1, 2, 0, 2, 3].forEach(function (k) { o.push.apply(o, q[f[k]]); }); });
    return new Float32Array(o);
  }
  function solto(arr, col, a, modo) {
    var b = buf(arr); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(loc.ap, 3, gl.FLOAT, false, 0, 0); gl.disableVertexAttribArray(loc.an); gl.vertexAttrib3f(loc.an, 0, 0, 1); gl.disableVertexAttribArray(loc.at);
    gl.uniform1f(loc.T, -1); gl.uniform4f(loc.C, col[0], col[1], col[2], a); gl.drawArrays(modo || gl.TRIANGLES, 0, arr.length / 3); gl.deleteBuffer(b); gl.enableVertexAttribArray(loc.an); gl.enableVertexAttribArray(loc.at);
  }
  function pintar() {
    if (!gl || !Ra.on || $("pjDesk").hidden || !cam || !cam.c) return;
    if (anim) {
      var k = Math.min(1, (performance.now() - anim.t0) / 380), e = 1 - Math.pow(1 - k, 3), f = anim.de;
      cam.c = f.c.map(function (v, i) { return v + (anim.c[i] - v) * e; }); cam.yaw = f.yaw + difAng(anim.yaw, f.yaw) * e; cam.pitch = f.pitch + (anim.pitch - f.pitch) * e; cam.dist = f.dist + (anim.dist - f.dist) * e;
      if (k < 1) pedir(); else anim = null;
    }
    var b = base(), hid = {}; segs.forEach(function (s) { if (escondida(s, b.e)) hid[s.w.id] = 1; });
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(.93, .94, .95, 1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
    gl.useProgram(pr); gl.uniformMatrix4fv(loc.M, false, matriz(b));
    [loc.ap, loc.an, loc.at].forEach(function (l) { gl.enableVertexAttribArray(l); });
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(.4, 1);
    [false, true].forEach(function (tr) {
      if (tr) arest.forEach(function (d) { // linhas pretas, como no SketchUp
        if (d.wid && hid[d.wid] || d.wid === "#p" && b.e[2] < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, d.p); gl.vertexAttribPointer(loc.ap, 3, gl.FLOAT, false, 0, 0); gl.disableVertexAttribArray(loc.an); gl.vertexAttrib3f(loc.an, 0, 0, 1); gl.disableVertexAttribArray(loc.at);
        gl.uniform1f(loc.T, -1); gl.uniform4f(loc.C, .13, .12, .11, 1); gl.drawArrays(gl.LINES, 0, d.cnt); gl.enableVertexAttribArray(loc.an); gl.enableVertexAttribArray(loc.at);
      });
      if (tr) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); } else gl.disable(gl.BLEND);
      draws.forEach(function (d) {
        if (d.a < 1 !== tr || d.wid && hid[d.wid] || d.piso && b.e[2] < 0) return; // visto por baixo, o piso some
        gl.bindBuffer(gl.ARRAY_BUFFER, d.p); gl.vertexAttribPointer(loc.ap, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, d.n); gl.vertexAttribPointer(loc.an, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, d.t); gl.vertexAttribPointer(loc.at, 2, gl.FLOAT, false, 0, 0);
        gl.uniform4f(loc.C, d.col[0], d.col[1], d.col[2], d.a); gl.uniform1f(loc.T, d.tex ? 1 : d.luz ? -1 : 0); if (d.tex) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[d.tex].t); }
        gl.drawArrays(gl.TRIANGLES, 0, d.cnt);
      });
    });
    gl.disable(gl.POLYGON_OFFSET_FILL);
    pintaAcao(); if (con()) { CON.pintar(b, hid); gl.depthMask(true); legendas(b, [], hid); return; }
    var cx = caixas(), verde = [.05, .55, .56], verm = [.78, .16, .2];
    if ((NACAPA || FOTO) && !SEMEL) eletros(cx);
    cx.forEach(function (c) { // vão de eletro: volume claro; módulo escolhido ou na mão: destaque
      if (DENTRO && !cdr && !drag && selC) return; var on = drag ? prev && prev.ok && prev.m && prev.wid === c.wid && drag.l === c.l && prev.m.i === c.i : Ra.sel && Ra.sel.layer === c.l && Ra.sel.i === c.i && (Ra.sel.wid || Ra.wid) === c.wid;
      if (c.m.k === "vao" && !NACAPA && !FOTO) solto(caixaTri(c.s, c.x0 + 8, c.x1 - 8, c.z0, c.l === "balcao" ? Math.min(c.z1, A.Ur(A.Ue(c.s.w), c.s.w).top - 4) : c.z1, 0, c.d), [.35, .42, .48], .16);
      if (on) solto(caixaTri(c.s, c.x0 - 3, c.x1 + 3, c.z0, c.z1 + 3, 0, c.d + 24), verde, .34);
    });
    if (OLHO && !NACAPA && !FOTO) OL.L.forEach(function (f) { if (hid[f.a.wid]) return; var hv = olHv && olHv.id === f.id; if (f.h || hv) solto(OL.tri(f), verde, f.h ? hv ? .32 : .1 : .22); });
    if (cdr && cdr.mod) { var cm = cdr.mod; solto(caixaTri(cm.s, cm.x0 - 3, cm.x1 + 3, cm.z0, cm.z1 + 3, 0, cm.d + 24), verde, .34); }
    if (cdr && cdr.par) { var cp = cdr.par; var pd = cp.dw != null ? cp.dw : C.v(cdr.p && cdr.p.dw, 0); solto(caixaTri(cp.s, cp.x, cp.x + cp.tam[0], cp.z, cp.z + cp.tam[1], pd, pd + Math.max(20, cp.tam[2])), verde, .4); }
    if (tool === "tamp" && !side.hidden && !NACAPA && !FOTO) tampas().concat(fpars()).forEach(function (e) { e.r.caixas.forEach(function (q) { if (C.temFpar(e.c.t) && !/^fechamento_parede/.test(q[7])) return; solto(caixaTri(e.s, e.x + q[0] - 2, e.x + q[1] + 2, e.z + q[2] - 2, e.z + q[3] + 2, q[4], q[5] + 3), verde, .5); }); });
    if (selC && !selC.l && !cdr) { var ce = livresC().filter(function (e) { return e.wid === selC.wid && e.n === selC.n; })[0]; if (ce) solto(caixaTri(ce.s, ce.x - 4, ce.x + ce.r.tam[0] + 4, ce.z - 4, ce.z + ce.r.tam[1] + 4, ce.r.dw || 0, (ce.off || 0) + ce.r.tam[2] + 6), verde, .28); }
    (drag ? prev && prev.ok && prev.col || [] : bat).forEach(function (c) { solto(c.L ? leque(c) : caixaTri(c.s, c.x0 + 5, c.x1 - 5, c.z0 + 6, c.z1 - 2, c.d0 + 4, c.d0 + c.curso), verm, .3); });
    if (drag && prev && !prev.ok && prev.alvo) {
      var s = walls[prev.alvo.wid], H = A.Ur(A.Ue(s.w), s.w), z = drag.l === "balcao" ? [0, H.bancada] : drag.l === "aereo" ? [H.base, H.aTop] : [H.altoZ, H.altoTop], x = prev.alvo.x - (drag.off != null ? drag.off : drag.it.w / 2);
      solto(caixaTri(s, x, x + (drag.it.w || 900), z[0], z[1], 0, prof(drag.l)), verm, .4);
    }
    gl.depthMask(true); legendas(b, cx, hid); if (MED && !NACAPA && !FOTO) MED.pinta(b, ov.getContext("2d"));
  }
  function legendas(b, cx, hid) {
    var g = ov.getContext("2d"), r = ov.width / Math.max(1, ov.clientWidth); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, ov.clientWidth, ov.clientHeight); g.textAlign = "center"; g.textBaseline = "middle";
    function pil(t, p, cor, tam) {
      if (!p) return; g.font = "600 " + tam + "px system-ui,sans-serif"; var l = g.measureText(t).width + 12; g.fillStyle = cor; g.beginPath(); if (g.roundRect) g.roundRect(p[0] - l / 2, p[1] - tam * .8, l, tam * 1.6, tam * .8); else g.rect(p[0] - l / 2, p[1] - tam * .8, l, tam * 1.6); g.fill(); g.fillStyle = "#fff"; g.fillText(t, p[0], p[1] + .5); return [p[0], p[1], l / 2, tam * .8];
    }
    cx.forEach(function (c) {
      var v = [c.s.n[0], c.s.n[1]], m = ponto(c.s, (c.x0 + c.x1) / 2, c.d, 0); if ((b.e[0] - m[0]) * -v[0] + (b.e[1] - m[1]) * -v[1] <= 0) return;
      var t = Math.round(c.m.k === "cantoA" && c.m.cL ? c.m.cL.TL : c.x1 - c.x0); if (c.m.k === "vao" && /emenda/.test(c.m.it.label)) { if (t < 100) return; t = "Canto"; } else if (c.m.k === "vao") t = c.m.it.label.replace(/^./, function (y) { return y.toUpperCase(); }) + " " + t;
      pil(String(t), projetar(ponto(c.s, (c.x0 + c.x1) / 2, c.d + 25, (c.z0 + c.z1) / 2), b), "rgba(15,23,32,.72)", 11);
    });
    if (con()) { CON.legendas(g, b, hid, pil); return; }
    segs.forEach(function (s) { if (!hid[s.w.id]) pil(s.w.id, projetar(ponto(s, s.len / 2, 0, A.Ue(s.w) - 160), b), s.w.id === Ra.wid ? "#0e7c86" : "rgba(90,100,110,.75)", 14); });
  }
  function tamanho() {
    var dpr = Math.min(2, window.devicePixelRatio || 1), W = stage.clientWidth, H = stage.clientHeight; if (W < 10 || H < 10) return false;
    [cv, ov].forEach(function (c) { if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); } });
    if (cam && cam.c) { var k = H / base().tan; if (tamanho.k && Math.abs(k - tamanho.k) > .5 && mexeu && !con()) { anim = null; cam.dist *= k / tamanho.k; } tamanho.k = k; } // a tela mudou de tamanho: o desenho fica do mesmo tamanho
    return true;
  }
  function apagarSel() {
    var q = Ra.sel; if (!q) return; var ini = foto(), wid = q.wid || Ra.wid, p = ler(A.Te(), wid, q.layer), canto = !p.itens.some(function (m) { return m.i === q.i; });
    if (canto && !p.canto) return; var r = aplicar(ini, q.layer, wid, canto ? function (x) { x.canto = null; return null; } : null, canto ? null : { wid: wid, i: q.i });
    if (!r.ok) { voltar(ini); draw(); return; } fecharMod(); salvar();
  }
  window.addEventListener("keydown", function (e) {
    if (!Ra.on || !gl || $("pjDesk").hidden || !$("pjSheet").hidden || !$("pjView").hidden || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (FOTO) return; var k = e.key.toLowerCase(), c = e.ctrlKey || e.metaKey; if (con()) { if (c && k === "z" && !e.shiftKey) CON.desfazer(); else if (c && (k === "y" || k === "z")) CON.refazer(); else if (k === "escape" && CON.arrastando()) CON.up(e, true); else if ((k === "delete" || k === "backspace") && CON.escolhido()) CON.excluir(); else return; e.preventDefault(); return; }
    if (c && k === "z" && !e.shiftKey) desfazer(); else if (c && (k === "y" || k === "z")) refazer(); else if (k === "delete" || k === "backspace") { if (MED && MED.on()) MED.apaga(); else if (selC && selC.s != null) { acharC({ wid: selC.wid, n: selC.n }).leds.splice(selC.s, 1); fecharMod(); salvar(); } else if (selC && !selC.l) { A.He({ id: selC.wid }).comps.splice(selC.n, 1); fecharMod(); salvar(); } else if (!selC) apagarSel(); } else if (k === "escape") { if (drag) soltar({ clientX: 0, clientY: 0 }, true); else if (OLHO) olhar(false); else if (MED && MED.on()) MED.volta(); else if (tool === "mod") fecharMod(); } else return;
    e.preventDefault();
  });
  function draw() {
    if (!Ra.on) return;
    if (!tamanho()) return;
    $("dkRot").hidden = true; montar();
    if (con()) {
      cam.sala0 = A.Za(); if (!cam.c) CON.camera(); var Tc = A.Te(), ac = []; ["balcao", "aereo", "alto"].forEach(function (l) { Tc.segs.forEach(function (q) { Tc.res[q.w.id][l].warn.forEach(function (x) { if (/n[ãa]o cabe|passa|precisa/i.test(x)) ac.push(q.w.id + " · " + (A.he().L[l] || l) + ": " + x); }); }); });
      $("dkWarn").hidden = !ac.length; $("dkWarn").textContent = ac.length ? "Móveis: " + ac.join("  ·  ") : ""; $("dkWarn").classList.remove("soft"); $("dkHint").hidden = segs.length > 0; $("dkHint").textContent = "Arraste o dedo no piso para puxar a primeira parede."; var sc = walls[Ra.wid]; $("dkTitle").textContent = sc ? "Parede " + sc.w.id + " · " + Math.round(sc.len).toLocaleString("pt-BR") + " mm" : ""; pintar(); return;
    }
    if (cam.sala0 !== A.Za()) { cam.sala0 = A.Za(); fechaCartao(); cam.c = null; pilha = []; frente = []; ultimo = estado(); botoesHist(); if (tool !== "mods") { Ra.sel = null; abrir("mods"); } }
    if (!cam.c) vista("iso", true); else cam.wid = Ra.wid; // mexer nos móveis nunca muda o zoom nem o ângulo
    var T = A.Te(), av = [], tem = false, s = walls[Ra.wid] || segs[0];
    ["balcao", "aereo", "alto"].forEach(function (l) { T.segs.forEach(function (q) { var r = T.res[q.w.id][l]; if (r.mods.length) tem = true; r.warn.forEach(function (x) { if (!/^Sobra/.test(x)) av.push(q.w.id + " · " + (A.he().L[l] || l) + ": " + x); }); }); });
    if (window.__gav && (T.segs.some(function (q) { return (A.He(q.w).comps || []).some(function (c) { return /^(gavet|torre|mesa|roup)$/.test(c.t); }); }) || ["balcao", "aereo", "alto"].some(function (l) { return T.segs.some(function (q) { return T.res[q.w.id][l].mods.some(function (m) { return /^(gavetas|gavbasc|mont)$/.test(m.k); }); }); }))) A.Ke(T).mods.forEach(function (J) { (J.gvAv || []).forEach(function (t) { av.push(J.wall + " · " + (J.letra ? "Móvel " + J.letra + ": " : "") + t.replace(/^./, function (x) { return x.toLowerCase(); })); }); });
    if (!tem) tem = T.segs.some(function (q) { return (A.He(q.w).comps || []).length; }); var wEl = $("dkWarn"); wEl.hidden = !av.length; wEl.textContent = av.join("  ·  "); wEl.classList.toggle("soft", !/n[ãa]o cabe|passa|bate|n[ãa]o entendi|precisa/i.test(wEl.textContent));
    $("dkHint").hidden = tem; $("dkHint").textContent = "Arraste um módulo da lista e solte na parede. Arraste o dedo no desenho para girar."; $("dkTitle").textContent = s ? "Parede " + s.w.id + " · " + Math.round(s.len) + " mm" : "";
    pintar();
  }
  try { matchMedia(DEIT).addEventListener("change", function () { setTimeout(function () { // virou o celular: enquadra de novo no tamanho novo e fecha o painel
    if (!gl || !Ra.on || $("pjDesk").hidden || !cam || !cam.c || FOTO) return; if (cel() && !con()) { side.hidden = true; marcar(); } tamanho.k = 0; draw(); if (con()) CON.camera(); else vista(ultVista, true); }, 250); }); } catch (e) {}
  /* Safari: a página não amplia com dois dedos nem ao tocar num campo; quem amplia é o desenho */
  ["gesturestart", "gesturechange"].forEach(function (n) { document.addEventListener(n, function (e) { if (!$("pjDesk").hidden) e.preventDefault(); }, { passive: false }); });
  css.textContent += "@media(pointer:coarse){#pjDesk input,#pjDesk select,.sg input,#pjOrc input,#pjSheet input,.pg-jc input{font-size:16px!important}#pjDesk{touch-action:manipulation}}";
  window.addEventListener("blur", function () { if (con() && CON.arrastando()) CON.up({ clientX: 0, clientY: 0 }, true); if (drag) soltar({ clientX: 0, clientY: 0 }, true); pts = {}; pega = null; });
  if (window.__medir) MED = window.__medir({ A: A, stage: stage, cv: cv, botao: medB, base: base, raio: raio, ponto: ponto, projetar: projetar, escondida: escondida, noRaio: noRaio, corpos: corpos, pedir: pedir, cam: function () { return cam; }, segs: function () { return segs; }, walls: function () { return walls; }, fecha: function () { abrir(volta); } });
  window.__openCons = abrirCon; window.__sairCons = sairCon;
  window.__desk3d = { foto: { // usado por fotos-orcamento.js
    liga: function (on, fr) { if (on) { fechaCartao(); if (MED && MED.on()) abrir(volta); if (tool === "girar" || tool === "mod") abrir("mods"); Ra.sel = null; selC = null; } FOTO = on; side.hidden = on || cel(); if (MAO) maoB.click(); marcar(); draw(); if (on) this.vista("iso", null, fr); },
    vista: function (t, wid, fr) { if (wid) Ra.wid = wid; QF = fr || null; vista(t, true); QF = null; if (fr && t === "iso") cam.dist *= 1.22; mexeu = true; pintar(); },
    dentro: function () { verDentro(!DENTRO); return DENTRO; }, ehDentro: function () { return DENTRO; },
    agora: function (max, vazio) { // a vista que está na tela, limpa, para a foto realista
      if (!gl || !Ra.on || $("pjDesk").hidden || !cam || !cam.c || con()) return ""; var W = cv.clientWidth, H = cv.clientHeight, w = W, h = H, f0 = FOTO, s = Ra.sel, sc = selC, u = "", f = "4:3"; var q = [[16, 9], [3, 2], [4, 3], [5, 4], [1, 1], [4, 5], [3, 4]], b = 0; q.forEach(function (x) { var a = Math.min(W, H * x[0] / x[1]) * Math.min(H, W * x[1] / x[0]); if (a > b + 1) { b = a; w = Math.min(W, H * x[0] / x[1]); h = Math.min(H, W * x[1] / x[0]); f = x.join(":"); } }); this.formato = f; var k = (max || 1600) / Math.max(w, h);
      FOTO = true; SEMEL = !!vazio; Ra.sel = null; selC = null; try { draw(); u = this.tira({ x: (W - w) / 2, y: (H - h) / 2, w: w, h: h }, Math.round(w * k), Math.round(h * k)); } finally { FOTO = f0; SEMEL = false; Ra.sel = s; selC = sc; draw(); } return u;
    },
    tira: function (r, w, h) { // r: quadro na tela. Redesenha maior, para a foto sair nítida, e corta no quadro
      if (anim) { cam.c = anim.c; cam.yaw = anim.yaw; cam.pitch = anim.pitch; cam.dist = anim.dist; anim = null; } var W = cv.clientWidth, H = cv.clientHeight, W0 = cv.width, H0 = cv.height, k = Math.min(w / r.w, 4096 / Math.max(W, H)), c = document.createElement("canvas"); c.width = w; c.height = h;
      try { cv.width = Math.round(W * k); cv.height = Math.round(H * k); pintar(); c.getContext("2d").drawImage(cv, r.x * k, r.y * k, r.w * k, r.h * k, 0, 0, w, h); } finally { cv.width = W0; cv.height = H0; draw(); } return c.toDataURL("image/jpeg", .82);
    } }, _s: { cam: function () { return cam; }, tela: function (p) { return projetar(p, base()); }, tentar: tentar, item: item, foto: foto, voltar: voltar, ler: ler, gravar: gravar, colisoes: function () { return unicos(colisoes()); }, titCol: titCol, txtCol: txtCol, editar: editar, soltarEm: function (tok, larg, l, wid, x) { var it = item(tok, l), ini = foto(); it.w = larg; var r = tentar({ it: it, l: l, ini: ini }, { wid: wid, x: x }); if (!r.ok) { voltar(ini); draw(); return false; } guardar(ini); salvar(); return true; }, estado: estado, repor: repor, alto: function () { cam.pitch = 1; draw(); }, ponto: ponto, segs: function () { return segs; }, montar: montar, salvar: function () { fechaCartao(); Ra.sel = null; selC = null; if (MED) MED.refaz(); cam.c = null; salvar(); vista("iso", true); if (tool === "mod") abrir("mods"); else if (tool !== "mods" && !side.hidden) abrir(tool, paredeForm); if (cel()) { side.hidden = true; marcar(); } }, desfazer: desfazer }, capa: function (w, h, vis) { // miniatura do 3D para a lista de ambientes
      if (!gl || !Ra.on || $("pjDesk").hidden || !cam || !cam.c) return ""; try { var L = LINHAS, amb = con(), a = cam, nc = NACAPA = true, M = MOV, wid = Ra.wid, mx = mexeu, uv = ultVista; if (amb) CON.on = false; Ra.sel = null; anim = null; cam = Object.assign({}, a, { c: a.c.slice() }); montar(); if (vis && vis.w) enquadra(vis.w, (w || 360) / (h || 225)); else vista(vis || "iso", true); pintar(); w = w || 360; h = h || 225; var c = document.createElement("canvas"), x = c.getContext("2d"), s = Math.max(w / cv.width, h / cv.height); c.width = w; c.height = h; x.drawImage(cv, (w - cv.width * s) / 2, (h - cv.height * s) / 2, cv.width * s, cv.height * s); var u = c.toDataURL("image/jpeg", .72); if (amb) CON.on = true; NACAPA = false; cam = a; mexeu = mx; ultVista = uv; MOV = M; LINHAS = L; draw(); return u; } catch (e) { if (amb) CON.on = true; NACAPA = false; cam = a || cam; mexeu = mx; return ""; } }, con: function () { return CON; }, ok: ligar, draw: draw, thumb: thumb, mudou: mudou, abrir: abrir, _t: { med: function () { return MED; }, colisoes: function () { return unicos(colisoes()).map(function (c) { return titCol(c) + " | " + txtCol(c); }); }, projetar: function (wid, x, d, z) { var p = projetar(ponto(walls[wid], x, d, z), base()), q = cv.getBoundingClientRect(); return [p[0] + q.left, p[1] + q.top]; }, cam: function () { return cam; }, ler: function (wid, l) { return ler(A.Te(), wid, l); }, montar: montar } };
})();
