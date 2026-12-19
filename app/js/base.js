/* salvar arquivo: no app nativo (Android/iOS) grava em Documentos/MAS e SUBSTITUI o arquivo de mesmo nome.
   No navegador devolve false e cada tela baixa como antes. */
window.__masNative = function (name, blob, ok) {
  var AN = window.MASAndroid;
  if (AN && AN.saveFile) {
    var fa = new FileReader();
    fa.onload = function () {
      var r = false; try { r = AN.saveFile(name, blob.type || '', String(fa.result).split(',')[1] || ''); } catch (e) {}
      var t = document.getElementById('toast'); if (t) { t.textContent = r ? (ok || 'Arquivo salvo') + ' em Downloads/MAS: ' + name : 'Não foi possível salvar ' + name; t.hidden = false; setTimeout(function () { t.hidden = true; }, 3200); }
    };
    fa.readAsDataURL(blob); return true;
  }
  var C = window.Capacitor, FS = C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.Filesystem;
  if (!FS) return false;
  var fr = new FileReader();
  fr.onload = function () { FS.writeFile({ path: 'MAS/' + name, data: String(fr.result).split(',')[1], directory: 'DOCUMENTS', recursive: true }).then(function () { var t = document.getElementById('toast'); if (t) { t.textContent = (ok || 'Arquivo salvo') + ': ' + name; t.hidden = false; setTimeout(function () { t.hidden = true; }, 3000); } }).catch(function () {}); };
  fr.readAsDataURL(blob); return true;
};
/* botão voltar do Android: fecha a janela de cima ou volta uma tela; devolve false quando já está no início */
window.__masBack = function () {
  var order = ['#askBack', '#shCancel', '#ptCancel', '#drCancel', '#rmPkCancel', '#vCancel', '#weCancel', '#rmFixClose', '#rmFixX', '#pjShX', '#hitBack', '#psClose', '#orcClose', '#pvBack', '#pjPcBack', '#libBack', '#dkBack', '#pjBack', '#rmBack', '#resBack'];
  for (var i = 0; i < order.length; i++) {
    var els = document.querySelectorAll(order[i]);
    for (var j = els.length - 1; j >= 0; j--) { var e = els[j]; var box = e.closest('[hidden]'); if (!box && e.offsetWidth + e.offsetHeight > 0 && !e.disabled) { e.click(); return true; } }
  }
  return false;
};
/* motor da planilha */
window.__masClean = function (x) { return String(x || '').trim().replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '-').replace(/-{2,}/g, '-').replace(/^-|-$/g, ''); };

/* visual do app (skin): aplicado antes de desenhar a tela */
(function () {
  var sk = ''; try { sk = localStorage.getItem('mas.skin') || ''; } catch (e) {}
  var set = function (v) { if (v) document.documentElement.setAttribute('data-skin', v); else document.documentElement.removeAttribute('data-skin'); };
  set(sk);
  var bind = function () {
    var bt = document.getElementById('skinBtn'), mn = document.getElementById('skinMenu'); if (!bt || !mn) return;
    var mark = function () { [].forEach.call(mn.children, function (b) { b.setAttribute('aria-checked', b.dataset.v === sk ? 'true' : 'false'); }); };
    var show = function (on) { mn.hidden = !on; bt.setAttribute('aria-expanded', on ? 'true' : 'false'); };
    mark();
    bt.addEventListener('click', function (e) { e.stopPropagation(); show(mn.hidden); });
    [].forEach.call(mn.children, function (b) { b.addEventListener('click', function () { sk = b.dataset.v; set(sk); try { localStorage.setItem('mas.skin', sk); } catch (e) {} mark(); show(false); }); });
    document.addEventListener('click', function (e) { if (!mn.hidden && !mn.contains(e.target)) show(false); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind); else bind();
})();
/* últimas escolhas e valores digitados: os formulários seguintes já vêm preenchidos */
window.__masLast = (function () {
  var K = 'mas.last', M = {};
  try { M = JSON.parse(localStorage.getItem(K) || '{}') || {}; } catch (e) { M = {}; }
  return {
    get: function (k) { var v = M[k]; return v && typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : v; },
    set: function (k, v) { M[k] = v && typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : v; try { localStorage.setItem(K, JSON.stringify(M)); } catch (e) {} }
  };
})();
/* digitação ágil: tocar no campo seleciona tudo (digitar já sobrescreve); "próximo" no teclado pula para o campo seguinte */
(function () {
  var TXT = /^(text|number|tel|search|email|url|)$/;
  function typable(i) { return i && i.tagName === 'INPUT' && TXT.test(i.type || '') && !i.readOnly && !i.disabled; }
  function visible(i) { return i.offsetParent !== null && getComputedStyle(i).visibility !== 'hidden'; }
  function box(i) { return i.closest('form, .sheet, [role="dialog"], section, .rm-sheet') || document.body; }
  function nextOf(i) {
    var all = [].filter.call(box(i).querySelectorAll('input'), function (x) { return typable(x) && visible(x) && !x.dataset.noNext; });
    var k = all.indexOf(i); return k >= 0 ? all[k + 1] || null : null;
  }
  document.addEventListener('focusin', function (e) {
    var i = e.target; if (!typable(i)) return;
    if (!i.dataset.noNext && !i.getAttribute('enterkeyhint')) i.enterKeyHint = nextOf(i) ? 'next' : 'done';
    if (i.dataset.noSel) return;
    var v0 = i.value; try { i.select(); } catch (x) {}
    setTimeout(function () { if (document.activeElement === i && i.value === v0) { try { i.select(); } catch (x) {} } }, 0);
  });
  /* no celular o toque reposiciona o cursor depois do foco: evita perder a seleção no primeiro toque */
  document.addEventListener('mouseup', function (e) { var i = e.target; if (typable(i) && i.dataset.selJust) { e.preventDefault(); delete i.dataset.selJust; } }, true);
  document.addEventListener('pointerdown', function (e) { var i = e.target; if (typable(i) && document.activeElement !== i) i.dataset.selJust = '1'; }, true);
  document.addEventListener('keydown', function (e) {
    var i = e.target; if (e.key !== 'Enter' || e.defaultPrevented || !typable(i) || i.dataset.noNext) return;
    var n = nextOf(i);
    if (n) {
      e.preventDefault();
      /* se a tela se redesenhar ao sair do campo, procura de novo o campo seguinte pela posição */
      var sec = i.closest('section') || document.body, all0 = [].filter.call(sec.querySelectorAll('input'), function (x) { return typable(x) && visible(x) && !x.dataset.noNext; }), ix = all0.indexOf(n);
      n.focus();
      setTimeout(function () {
        if (document.contains(n) && document.activeElement === n) return;
        var all1 = [].filter.call(sec.querySelectorAll('input'), function (x) { return typable(x) && visible(x) && !x.dataset.noNext; });
        if (ix >= 0 && all1[ix]) { all1[ix].focus(); try { all1[ix].select(); } catch (x) {} }
      }, 60);
    }
    else if (!i.form) { e.preventDefault(); i.blur(); }
  });
})();
