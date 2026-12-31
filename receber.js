// Recebe a página do favorito "Enviar para o app" e acha a cifra nela (teste pedido por Josue em 31/12/2026).
// Para retirar: apagar botao.js, receber.js, enviar.html, as linhas marcadas em montar.py e o trecho "recebe" em app.js.
(() => {
  const K = 'receber', S = '#receber=';
  const take = () => { if (!location.hash.startsWith(S)) return false;
    try { const d = JSON.parse(decodeURIComponent(location.hash.slice(S.length))); if (d && typeof d === 'object') sessionStorage.setItem(K, JSON.stringify(d)); } catch {}
    history.replaceState(null, '', location.pathname + '#banco'); return true; };
  take();
  addEventListener('hashchange', () => { if (take()) location.reload(); });

  const str = (x, n) => String(x ?? '').slice(0, n), zw = /[\u200b-\u200f\u2060\ufeff]/g; // o Cifra Club põe um caractere invisível no começo das linhas
  const row = s => Music.chordRow(s.replace(zw, '')), head = s => /^\s*\[[^\]]{4,}\]/.test(s.replace(zw, '')) && !row(s), rows = t => t.split('\n').filter(s => row(s) || head(s) && row(s.replace(zw, '').replace(/^\s*\[[^\]]*\]/, ''))).length;
  // página sem bloco de cifra: do primeiro título ou acorde com letra embaixo até o último, sem os menus nem os desenhos de acorde
  const crop = t => { const l = t.split('\n').filter(s => s.trim()), txt = s => s != null && s.replace(zw, '').trim() && !row(s), n = i => (row(l[i] || '') || []).filter(e => e.c).length;
    const song = i => n(i) > 2 || n(i) && txt(l[i + 1]) && !(n(i) === 1 && n(i - 1) === 1), raw = t.split('\n'); // acordes um embaixo do outro são os desenhos, não a música
    let a = l.findIndex((s, i) => head(s) || song(i)), b = l.length - 1; const tom = l.findIndex(s => Music.written(s)), h = l.findIndex((s, i) => i > tom && (head(s) || song(i))); if (tom >= 0 && h >= 0) a = h;
    while (b > a && !song(b)) b--; if (a < 0 || !song(b)) return '';
    const from = raw.indexOf(l[a]), end = b + (txt(l[b + 1]) ? 1 : 0); let left = end - a + 1, to = from; while (left && to < raw.length) if (raw[to++].trim()) left--; return raw.slice(from, to).join('\n'); };
  // batida e andamento não são letra
  const calm = t => { let off = false; return t.split('\n').filter(s => { const c = s.replace(zw, '').trim(); if (head(s)) off = /^\[\s*(ritmo|batida|strumming)/i.test(c); else if (row(s)) off = false; return !off && !/^\d+\s*bpm\b|^tempo\s+\d+\s*:/i.test(c); }).join('\n'); };
  const read = d => {
    if (!(d.v >= 2)) return { t: str(d.t, 120), a: str(d.a, 120), x: str(d.x, 60000) };
    const all = str(d.b, 60000), sel = str(d.s, 60000), ps = (Array.isArray(d.p) ? d.p : []).map((x, i) => { const a = str(x, 60000), b = str(d.q?.[i], 60000); return rows(b) > rows(a) ? b : a; }).filter((x, i, l) => (rows(x) || head(x.split('\n').find(s => s.trim()) || '')) && l.indexOf(x) === i);
    // alguns sites põem cada parte da música em um bloco: junta todos, salvo quando um só já tem quase tudo (os outros são repetição)
    const best = [...ps].sort((a, b) => rows(b) - rows(a))[0] || '', sum = ps.reduce((n, x) => n + rows(x), 0), pre = rows(best) >= sum * .6 ? best : ps.join('\n\n'), page = crop(all);
    let x = calm(sel.trim().length > 40 ? sel : rows(pre) > 1 && rows(page) <= rows(pre) * 1.3 + 1 ? pre : page);
    if (x && !Music.written(x)) { // tom e forma do capotraste ficam fora do bloco da cifra
      const flat = all.replace(zw, ''), key = Music.written(flat), form = /forma(?:to)?s?\s+dos\s+acordes\s+no\s+tom\s+d[eo]\s+([A-G][#b]?m?)(?![a-z])/i.exec(flat)?.[1], capo = +(/capotraste\s*:?\s*(?:na\s+)?(\d+)/i.exec(flat)?.[1] || 0);
      const cs = x.split('\n').flatMap(s => (row(s) || []).filter(e => e.c).map(e => e.c)), low = key && capo ? Music.move(key, -capo) : '', f = form || (low && Music.detect(cs) === low ? low : '');
      if (key) x = `Tom: ${key}${f && f !== key ? ` (forma dos acordes no tom de ${f})` : ''}\n` + x;
    }
    const h = str(d.h, 200).replace(zw, '').trim().split('\n')[0].trim(), p = str(d.d, 300).split(/\s+[-–—|·]\s+/).map(s => s.trim()), k = h ? p.findIndex(s => s.toLowerCase() === h.toLowerCase()) : -1;
    const t = k < 0 ? (h && h.length < 90 ? h : p[0]) : p[k], a = k > 0 ? p[k - 1] : p.length > 2 || k === 0 && p.length > 1 && !/cifra|letra|chord|tab/i.test(p[1]) ? p[1] : '';
    return { t: t.replace(/^cifra\s*(de|:)?\s+/i, '').slice(0, 120), a: a.slice(0, 120), x };
  };
  // fica guardado até entrar com a senha de editor; depois de aberto, some
  LOUVOR.recebe = () => { const v = sessionStorage.getItem(K); if (!v) return null; if (!LOUVOR.edita()) return 'grupo'; sessionStorage.removeItem(K); try { localStorage.setItem('recebido', v); } catch {} // último envio, para copiar em enviar.html e investigar erro
    window.claude.use('db').then(b => b.doc('diag/recebido').set({ v: v.slice(0, 400000), em: new Date().toISOString() })).catch(() => {}); // teste: último envio no banco, para investigar erro de leitura
    const r = read(JSON.parse(v)); r.few = !!r.x && rows(r.x) < 8; return r; };
})();
