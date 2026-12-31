// Código do favorito "Enviar para o app": lê só a página aberta (ou o texto selecionado) e abre o app com ela.
// O texto vai depois do # do endereço, que fica no navegador e não é enviado a servidor nenhum.
window.BOTAO = app => 'javascript:' + encodeURIComponent('(' + (function (app) {
  var d = document, C = /^[|(\[]*[A-G][#b♯♭]?(maj|min|dim|aug|sus|add|m|M|º|°|\+|-|\d|[#b]\d|\([^()\s]*\)|\/\d)*(\/[A-G][#b]?)?[|)\],.]*$/;
  var row = function (s) { var t = s.replace(/^\s*\[[^\]]{4,}\]|^[^:]{3,20}:/, '').trim().split(/\s+/), n = t.filter(function (x) { return C.test(x); }).length; return n > 0 && n * 4 >= t.length * 3; };
  var rows = function (e) { return (e.innerText || '').split('\n').filter(row).length; };
  var x = String(getSelection()), all = d.body.innerText, e, n, k, i, h, p, t, a;
  if (x.trim().length < 40) {
    e = [].slice.call(d.querySelectorAll('pre')).sort(function (a, b) { return rows(b) - rows(a); })[0];
    if (!e || rows(e) < 2) {
      e = d.body; n = rows(e);
      if (n < 2) { alert('Não achei uma cifra nesta página. Selecione o texto da cifra e toque de novo.'); return; }
      for (;;) { k = null; for (i = 0; i < e.children.length; i++) if (rows(e.children[i]) >= n * .85) { k = e.children[i]; break; } if (!k) break; e = k; }
    }
    x = e.innerText;
    k = /forma(to)?s?\s+dos\s+acordes\s+no\s+tom\s+d[eo]\s+[A-G][#b]?m?/i.exec(all); if (k && x.indexOf(k[0]) < 0) x = k[0] + '\n' + x;
    k = /(^|\n)\s*tom\s*:\s*([A-G][#b]?m?)(?![a-z])/i.exec(all); if (k && !/(^|\n)\s*tom\s*:/i.test(x)) x = 'Tom: ' + k[2] + '\n' + x;
  }
  h = d.querySelector('h1'); h = h ? h.innerText.trim().split('\n')[0] : '';
  p = d.title.split(/\s+[-–—|·]\s+/).map(function (s) { return s.trim(); });
  k = -1; for (i = 0; i < p.length; i++) if (h && p[i].toLowerCase() === h.toLowerCase()) { k = i; break; }
  t = k < 0 ? (h && h.length < 90 ? h : p[0]) : p[k];
  a = k > 0 ? p[k - 1] : p.length > 2 || k === 0 && p.length > 1 && !/cifra|letra|chord|tab/i.test(p[1]) ? p[1] : '';
  t = t.replace(/^cifra\s*(de|:)?\s+/i, '').slice(0, 120);
  location.href = app + '#receber=' + encodeURIComponent(JSON.stringify({ t: t, a: a.slice(0, 120), x: x.slice(0, 60000) }));
}).toString().replace(/\n\s*/g, ' ') + ')(' + JSON.stringify(app) + ')');
