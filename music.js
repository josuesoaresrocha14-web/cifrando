// Regras musicais: transposição, campo harmônico, sílabas e leitura de cifra colada.
const Music = (() => {
  const SH = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
  const FL = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
  const MIX = ['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
  const MAJ = ['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
  const MIN = ['Cm','C#m','Dm','Ebm','Em','Fm','F#m','Gm','G#m','Am','Bbm','Bm'];
  const FLATS = new Set(['F','Bb','Eb','Ab','Db','Gb','Dm','Gm','Cm','Fm','Bbm','Ebm']);
  const mod = n => ((n % 12) + 12) % 12;
  const pc = n => mod('C D EF G A B'.indexOf(n[0]) + (n[1] === '#' ? 1 : n[1] === 'b' ? -1 : 0));
  const isMinor = k => /m$/.test(k);
  const keys = k => isMinor(k) ? MIN : MAJ;
  const spell = (n, key) => (FLATS.has(key) ? FL : key === 'C' ? MIX : SH)[mod(n)];
  const move = (key, n) => mod(n) ? keys(key)[mod(pc(key) + n)] : key;
  const dist = (a, b) => mod(pc(b) - pc(a));
  const RE = /^([A-G][#b]?)((?:maj|min|dim|aug|sus|add|alt|m|M|º|°|ø|\+|-|\d|[#b](?=\d)|\([^()\s]*\)|\/(?=\d))*)(?:\/([A-G][#b]?))?$/;
  const isChord = s => RE.test(s);
  // n = semitons; key = tom de destino, que define se escreve com # ou b
  const chord = (s, n, key) => {
    const m = RE.exec(s);
    if (!m || !mod(n)) return s;
    return spell(pc(m[1]) + n, key) + m[2] + (m[3] ? '/' + spell(pc(m[3]) + n, key) : '');
  };
  // cifra simplificada: fica só o acorde de três sons, sem baixo invertido
  const simple = s => { const m = RE.exec(s); if (!m) return s; const x = m[2];
    return m[1] + (/^(dim|º|°|ø)/.test(x) || /^(m(?!aj)|min|-)[\d(\/]*(b5|5-|-5)/.test(x) ? '°' : /^(m(?!aj)|min|-)/.test(x) ? 'm' : /^(aug|\+)(?!\d)/.test(x) ? '+' : x === '5' ? '5' : ''); };
  const notes = (s, n, key) => mod(n) ? s.replace(/(^|[\s\-–|,(>])([A-G][#b]?)(?=$|[\s\-–|,)>])/g, (_, a, x) => a + spell(pc(x) + n, key)) : s;

  const field = key => {
    const r = pc(key), s = n => spell(r + n, key);
    return isMinor(key)
      ? { tri: [s(0)+'m', s(2)+'°', s(3), s(5)+'m', s(7)+'m', s(8), s(10), s(7)], ext: [s(0)+'m7', s(3)+'7M', s(5)+'m7', s(7)+'7', s(8)+'7M', s(10)+'/'+s(2), s(3)+'/'+s(7)] }
      : { tri: [s(0), s(2)+'m', s(4)+'m', s(5), s(7), s(9)+'m', s(11)+'°'], ext: [s(0)+'7M', s(2)+'m7', s(5)+'7M', s(7)+'7', s(7)+'4', s(9)+'m7', s(0)+'9', s(0)+'/'+s(4), s(7)+'/'+s(11), s(5)+'/'+s(9)] };
  };

  // acordes do campo harmônico com o baixo invertido (no tom menor, os da relativa maior)
  const bass = key => { const r = pc(key) + (isMinor(key) ? 3 : 0), s = n => spell(r + n, key); return [[0, 4], [5, 9], [7, 11], [0, 7], [5, 0], [7, 2], [9, 7]].map(([c, b]) => s(c) + (c === 9 ? 'm' : '') + '/' + s(b)); };

  // música que muda de tom no meio: vale o tom da primeira metade
  const detect = list => { const k = detect1(list); if (list.length < 30) return k; const half = list.slice(0, list.length >> 1), j = detect1(half, true); return j !== k && off(half, j) * 2 < off(list, k) && off(list, k) > .08 ? j : k; };
  const off = (list, key) => { const cs = list.map(c => RE.exec(c)).filter(Boolean), n = pc(key) + (isMinor(key) ? 3 : 0); return cs.filter(m => ![0, 2, 4, 5, 7, 9, 11].includes(mod(pc(m[1]) - n))).length / (cs.length || 1); };
  const detect1 = (list, cut) => {
    const cs = list.map(c => RE.exec(c)).filter(Boolean).map(m => ({ r: pc(m[1]), m: /^(m(?!aj)|min|-)/.test(m[2]), d: /^(dim|º|°|m7\(?b5|ø)/.test(m[2]) }));
    if (!cs.length) return 'C';
    let best = 'C', top = -1e9;
    const test = (key, triads) => {
      let p = 0;
      for (const c of cs) p += triads.some(([n, m]) => mod(pc(key) + n) === c.r && m === c.m) ? 2 : c.d ? 0 : -2;
      const tonic = c => c.r === pc(key) && c.m === isMinor(key);
      if (tonic(cs[0])) p += 3; if (!cut && tonic(cs[cs.length - 1])) p += 4;
      p += cs.filter(tonic).length * .3;
      if (p > top) { top = p; best = key; }
    };
    MAJ.forEach(k => test(k, [[0,false],[2,true],[4,true],[5,false],[7,false],[9,true]]));
    MIN.forEach(k => test(k, [[0,true],[3,false],[5,true],[7,true],[7,false],[8,false],[10,false]]));
    return best;
  };

  // início de cada sílaba do texto
  const V = /[aeiouáàâãéêíóôõúüy]/i, ON = /^([bcdfgptv][lr]|[cln]h|qu|gu)$/i;
  const syllables = text => {
    const out = [];
    for (const w of text.matchAll(/\S+/g)) {
      const s = w[0]; out.push(w.index);
      const v = i => V.test(s[i] || '') && !(/u/i.test(s[i]) && /[qg]/i.test(s[i - 1] || '') && /[aeiouáâãéêíóôõ]/i.test(s[i + 1] || ''));
      let last = -1;
      for (let i = 0; i < s.length; i++) {
        if (!v(i)) continue;
        if (last >= 0) {
          const gap = i - last - 1;
          if (!gap) { if (/[íú]/i.test(s[i])) out.push(w.index + i); }
          else { let b = gap === 1 ? i - 1 : ON.test(s.slice(i - 2, i)) ? i - 2 : i - 1; out.push(w.index + b); }
        }
        last = i;
      }
    }
    return out;
  };

  const uid = () => Math.random().toString(36).slice(2, 9);
  const line = (x = '', who = 'min', ev = []) => ({ id: uid(), who, x, ev, r: null });
  const HEAD = /^(intro(?:du[çc][ãa]o)?|verso|estrofe|parte|pr[ée][- ]?refr[ãa]o|refr[ãa]o|coro|ponte|final|solo|instrumental|interl[úu]dio|tag|ministra[çc][ãa]o|primeira parte|segunda parte|terceira parte|verse|chorus|pre-?chorus|bridge|outro|ending|interlude|introduction|refrain|hook|vers[ãa]o|dedilhado|base|riff)(\s+(\d+|[ivx]+|[a-d]))?\s*(\(?\d?x?\d?\)?)?\s*:?$/i;
  const VOICE = /^\(?(ministro|ministra|solo|m|back(?: ?vocal)?|backing|b|todos|t)\)?\s*:\s*/i;
  const FILL = /^(n\.?c\.?|bis|\(bis\)|\/\/|\|\||\|:|:\||\||\/|-|–|%|\(?\d+x\)?|\(?x\d+\)?|\(|\))$/i;
  const TAB = /^\s*[EADGBe]?\s*\|[-\dhpbrstv^*=.<>/\\~x|() ]{4,}$/;

  // tom escrito no texto: "Tom: G" ou {key: G}
  const KEY = /^\s*(?:\{\s*key\s*:|(?:tom|key)\s*[:\-])\s*([A-G][#b]?m?)(?![a-z])/im;
  const written = raw => { const k = KEY.exec(tidy(raw))?.[1]; return k && dist('C', k) >= 0 ? keys(k)[pc(k)] : ''; };
  // caracteres invisíveis, acidentes tipográficos e espaços especiais que vêm dos sites de cifra
  const tidy = s => s.replace(/[\u200b-\u200f\u2060\ufeff\u00ad]/g, '').replace(/[\u00a0\u2000-\u200a\u202f\u3000]/g, ' ').replace(/♯/g, '#').replace(/♭/g, 'b');
  // tira o que gruda no acorde: "D9.", "(Em", "A)", "|G|"
  const bare = t => { if (isChord(t)) return t; const u = t.replace(/^[|([{:.,;*-]+/, '').replace(/[|\]}:.,;*-]+$/, ''), v = isChord(u) ? u : u.replace(/\)+$/, ''); return isChord(v) ? v : ''; };
  // linha de cifras: só acordes e sinais; aceita uma palavra perdida quando há 3 acordes ou mais para cada uma
  const chordRow = s => {
    const t = [...s.matchAll(/\S+/g)].flatMap(m => {
      const c = bare(m[0]); if (c) return [{ p: m.index, t: m[0], c }];
      const g = [...m[0].matchAll(/[^-–>|]+/g)].map(x => ({ p: m.index + x.index, t: x[0], c: bare(x[0]) })); // "D-A-Bm", "|G|D|"
      return g.length > 1 && g.every(x => x.c) ? g : [{ p: m.index, t: m[0], c: '' }];
    }), c = t.filter(x => x.c), odd = t.filter(x => !x.c && !FILL.test(x.t));
    if (!c.length || odd.length && c.length < odd.length * 3) return null;
    return t.filter(x => x.c || /\d|bis/i.test(x.t) || odd.includes(x)).map(x => x.c ? { p: x.p, c: x.c } : { p: x.p, t: x.t });
  };
  // vários espaços seguidos na letra viram um só, levando as cifras junto
  const squeeze = l => { const at = []; let y = ''; for (let i = 0; i < l.x.length; i++) { at[i] = y.length; if (l.x[i] !== ' ' || y && !y.endsWith(' ')) y += l.x[i]; } y = y.trimEnd();
    l.ev = l.ev.map(e => { if (e.p >= l.x.length) return { ...e, p: y.length }; let i = e.p; while (i > 0 && l.x[i] === ' ' && l.x[i - 1] === ' ') i--; const o = e.p - i, p = Math.min(y.length, o ? at[i] : at[e.p]); return o && p ? { ...e, p, o: Math.min(12, o + (e.o || 0)) } : { ...e, p }; }); l.x = y; };
  // "Tom: D (forma dos acordes no tom de C)": as cifras estão escritas em C e soam em D
  const shape = raw => { const k = /forma(?:to)?s?\s+(?:dos\s+acordes\s+)?(?:no\s+tom\s+)?d[eo]\s+([A-G][#b]?m?)(?![a-z])/i.exec(tidy(raw))?.[1]; return k ? keys(k)[pc(k)] : ''; };
  // linhas de serviço dos sites, que não são letra nem cifra
  const JUNK = /^(capo(?:traste)?\b.*(?:\d|casa).*|(?:afina[çc][ãa]o|tuning|tempo|bpm|time|compasso|dificuldade|difficulty|exibi[çc][õo]es|ccli[^:]*)\s*[:\-#].*|composi[çc][ãa]o (?:de|:).*|key\s*-.*|parte \d+ de \d+|cifra(?: ?club)?:?\s*(?:principal|simplificada.*)?|cifraclub\S*|https?:\/\/\S+|\(?forma(?:to)?s? dos acordes.*|page \d+.*|\[\/?tab\]|%.*:.*|---+)$/i;
  const PT = [[/^verse/i, 'Verso'], [/^pre-?chorus/i, 'Pré-refrão'], [/^(chorus|refrain|hook)/i, 'Refrão'], [/^bridge/i, 'Ponte'], [/^(outro|ending)/i, 'Final'], [/^interlude/i, 'Interlúdio'], [/^introduction/i, 'Intro']];
  const named = n => { n = n.trim().replace(/^tab\s*[-:]\s*/i, '').replace(/:$/, ''); for (const [r, p] of PT) if (r.test(n)) return n.replace(r, p); return n; };
  // alguns sites perdem os espaços na cópia: as cifras da linha vêm grudadas no fim da letra dela ("...te amarFDm") ou umas nas outras ("FDmFDm").
  // Separa e espalha as cifras pelas palavras, na ordem; a posição exata não vem na cópia
  const ONE = '[A-G][#b]?(?:maj|min|dim|aug|sus|add|m|M|º|°|\\+|\\d|\\([^()\\s]*\\)|[#b](?=\\d))*(?:\\/[A-G][#b]?)?', STUCK = new RegExp('^(.*?)((?:' + ONE + ')+)$');
  const unstick = raw => {
    const rows = raw.replace(/\r/g, '').split('\n'), got = rows.map(o => { const s = tidy(o).trim(), k = STUCK.exec(s); if (!k || s.includes('[')) return null; const c = k[2].match(new RegExp(ONE, 'g')), x = k[1];
      return c.every(isChord) && (x ? /[a-zà-úç,.!?;)_]$/.test(x) && /[a-zà-ú]/i.test(x) : c.length > 1) ? { x, c } : null; });
    const n = got.filter(g => g?.x).length; if (n < 3 || n < rows.filter(s => s.trim()).length * .4 || rows.some(s => /\s/.test(tidy(s).trim()) && chordRow(tidy(s)))) return raw;
    const out = []; let solo = false;
    rows.forEach((o, i) => { const g = got[i]; if (!g) { out.push(o); solo = false; return; }
      if (!g.x) { if (solo) out[out.length - 1] += ' ' + g.c.join(' '); else out.push('', g.c.join(' ')); solo = true; return; }
      if (solo) out.push(''); solo = false; const w = [...g.x.matchAll(/\S+/g)].map(v => v.index); let row = '';
      g.c.forEach((c, k) => { const at = w[Math.min(w.length - 1, Math.round(k * w.length / g.c.length))]; row = (row ? row + ' ' : '').padEnd(at) + c; }); out.push(row, g.x); });
    return out.join('\n'); };
  const parse = raw => {
    raw = unstick(raw);
    raw = raw.replace(/^(\s*tom\s*:)[^\S\n]*\n+\s*/im, '$1 ').replace(/\[\/?ch\]/gi, '');
    const secs = []; let sec = null, ch = null, tab = [], auto = 0, prev = false;
    // alguns sites marcam o começo de cada linha original: a linha sem marca é continuação da anterior
    const rows = raw.replace(/\r/g, '').replace(/\t/g, '    ').split('\n'), marked = rows.filter(s => /^\u200b/.test(s) && tidy(s).trim()).length >= 3;
    const open = n => secs.push(sec = { id: uid(), n, lines: [] });
    const add = l => { if (!sec) open(''); if (tab.length) { l.r = { i: 'Guitarra', k: 'tab', x: tab.join('\n') }; tab = []; } sec.lines.push(l); };
    const flush = () => { const last = sec?.lines.at(-1); if (ch?.tail && last) { last.ev.push(...ch.map(e => ({ ...e, p: last.x.length }))); ch = null; } else if (ch) { add(line('', 'all', ch.map((e, i) => ({ ...e, p: 0 })))); ch = null; } else if (tab.length) add(line('', 'all')); };
    for (const o of rows) {
      let s = tidy(o); const cont = marked && prev && !/^\u200b/.test(o) && !!s.trim(); prev = !!s.trim();
      if (KEY.test(s) || JUNK.test(s.trim())) continue;
      s = s.replace(/^\s*#{1,3}\s+/, '');
      if (cont && !TAB.test(s)) {
        const row = chordRow(s), last = sec?.lines.at(-1);
        if (row && ch) { const w = Math.max(...ch.map(e => e.p)) + 8; ch.push(...row.map(e => ({ ...e, p: e.p + w }))); continue; }
        if (row && last) { flush(); ch = row; ch.tail = true; continue; }
        if (!row && last && (!ch || ch.tail)) { const b = last.x.length + 1; last.x += ' ' + s.trimEnd(); last.ev.push(...(ch || []).map(e => { const p = e.p + b, o = Math.min(12, p - last.x.length); return o > 0 ? { ...e, p: last.x.length, o } : { ...e, p }; })); ch = null; continue; }
      }
      const dir = /^\s*\{\s*([a-z_]+)\s*(?::\s*(.*?))?\s*\}\s*$/i.exec(s);
      if (dir) { if (/^(c|comment|ci|start_of_\w+|so[cvb])$/i.test(dir[1])) { flush(); open(dir[2] || ({ soc: 'Refrão', start_of_chorus: 'Refrão', sob: 'Ponte', start_of_bridge: 'Ponte' })[dir[1].toLowerCase()] || 'Verso'); } continue; }
      if (TAB.test(s) && s.includes('-')) { if (ch) flush(); tab.push(s.trim()); continue; }
      if (!s.trim()) { flush(); if (sec?.lines.length || !sec?.n) sec = null; continue; }
      const h = /^\s*\[([^\]]+)\]\s*(.*)$/.exec(s);
      if (h && !isChord(h[1].trim())) { flush(); open(named(h[1])); s = h[2]; if (!s.trim()) continue; }
      else if (HEAD.test(s.trim())) { flush(); open(named(s)); continue; }
      const hc = /^(\s*)([^\d\s:][^:|]*?(?:\s\d+)?)\s*[:\-]\s+(.*)$/.exec(s); // "Refrão: G D Em"
      if (hc && HEAD.test(hc[2]) && chordRow(hc[3])) { flush(); open(named(hc[2])); s = hc[3]; }
      const row = chordRow(s);
      if (row) { flush(); ch = row; continue; }
      // acordes no meio da letra: [D]Santo
      const inl = []; let x = '', at = 0;
      for (const m of s.matchAll(/\[([^\]]+)\]/g)) if (isChord(m[1])) { x += s.slice(at, m.index); inl.push({ p: x.length, c: m[1] }); at = m.index + m[0].length; }
      x += s.slice(at);
      let who = 'min', cut = x.length - x.trimStart().length;
      const vm = VOICE.exec(x.slice(cut));
      if (vm) { cut += vm[0].length; who = /^b/i.test(vm[1]) ? 'back' : /^t/i.test(vm[1]) ? 'all' : 'min'; }
      x = x.slice(cut).trimEnd();
      const ev = [...(ch || []), ...inl].map(e => { const p = Math.max(0, e.p - cut), o = Math.min(12, p - x.length); return o > 0 && x ? { ...e, p: x.length, o } : { ...e, p: Math.min(x.length, p) }; });
      ch = null; add(line(x, who, ev));
    }
    flush();
    const got = secs.filter(s => s.lines.length); got.forEach(s => s.lines.forEach(squeeze));
    got.forEach((s, i) => { if (!s.n && s.lines.some(l => l.x)) { s.n = 'Parte ' + ++auto; s.auto = 1; } s.n ||= i ? 'Instrumental' : 'Intro'; });
    return got;
  };

  // nome das partes que o site não nomeou (auto): pelas repetições da letra e pelo nome da música, que costuma estar no refrão
  const label = (secs, title = '') => {
    const flat = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), txt = s => flat(s.lines.map(l => l.x).filter(Boolean).join(' '));
    const like = (a, b) => { if (a === b) return true; const x = a.split(' '), y = b.split(' '); if (Math.min(x.length, y.length) < 4) return false; const m = new Map(); x.forEach(w => m.set(w, (m.get(w) || 0) + 1)); let n = 0; for (const w of y) if (m.get(w) > 0) { n++; m.set(w, m.get(w) - 1); } return n * 2 / (x.length + y.length) >= .85; };
    const L = secs.map((s, i) => ({ s, i, t: txt(s) })).filter(o => o.t), auto = L.filter(o => o.s.auto), G = []; if (!auto.length) return secs;
    for (const o of L) { o.g = G.find(g => like(g.t, o.t)); if (!o.g) G.push(o.g = { t: o.t, at: [] }); o.g.at.push(L.indexOf(o)); }
    const named = L.filter(o => !o.s.auto);
    if (named.length) { // o site nomeou algumas: parte igual leva o mesmo nome; pedaço sem nome continua a parte de cima
      for (const o of auto) { const k = o.g.at.map(i => L[i]).find(x => !x.s.auto), up = L[L.indexOf(o) - 1]; if (k) o.s.n = k.s.n.replace(/\s+final$/i, ''); else if (up) o.s.n = up.s.n; }
    } else {
      const ti = flat(title.replace(/\(.*?\)/g, '')), has = g => ti.length > 3 && g.t.includes(ti), far = g => g.at.some((x, i) => i && x - g.at[i - 1] > 1), R = G.filter(far); if (!R.length) { secs.forEach(s => delete s.auto); return secs; }
      const score = g => g.at.length + (has(g) ? 1.5 : 0) + (g.at[0] ? .5 : 0) + (g.at.at(-1) === L.length - 1 ? .25 : 0), main = [...R].sort((a, b) => score(b) - score(a) || b.at[0] - a.at[0])[0]; main.n = 'Refrão';
      const at = i => L[i]?.g, prev = []; for (let i = main.at[0] - 1; R.includes(at(i)) && at(i) !== main && at(i).at[0] === i; i--) prev.unshift(at(i));
      if (prev[0]?.at[0] === 0) prev.shift().n = 'Verso';
      if (prev.length > 1) prev.forEach((g, i) => g.n = i ? 'Refrão' : 'Pré-refrão'); else if (prev.length) prev[0].n = has(main) && !has(prev[0]) || main.at.length > prev[0].at.length || main.at[0] > 1 && L[0].g.n === 'Verso' ? 'Pré-refrão' : 'Refrão';
      for (let i = main.at[0] + 1; at(i) && !at(i).n && R.includes(at(i)) && at(i).at.every(x => at(x - 1)?.n === 'Refrão' || at(x - 1) === at(i)); i++) at(i).n = 'Refrão';
      const again = main.at.find((x, i) => i && x - main.at[i - 1] > 1) ?? main.at.at(-1); for (const g of G) g.n ||= g.at[0] > again ? 'Ponte' : 'Verso';
      const v = G.filter(g => g.n === 'Verso'); for (const o of L) o.s.n = o.g.n === 'Verso' && v.length > 1 ? 'Verso ' + (v.indexOf(o.g) + 1) : o.g.n;
      // pré-refrão só vale se vier refrão em seguida e se for uma frase de verdade, não um "oh" solto
      L.forEach((o, i) => { if (o.s.n === 'Pré-refrão' && (L[i + 1]?.s.n !== 'Refrão' && L[i + 1]?.s.n !== 'Pré-refrão' || o.t.split(' ').length < 4)) o.s.n = 'Refrão'; });
    }
    secs.forEach(s => delete s.auto); return secs;
  };

  // mantém cada acorde na mesma palavra quando a letra é corrigida
  const reanchor = (ev, a, b) => {
    let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++;
    let j = 0; while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
    return ev.map(e => ({ ...e, p: e.p <= i ? e.p : e.p >= a.length - j ? e.p + b.length - a.length : Math.min(e.p, b.length - j) }));
  };
  // leva as cifras de uma linha para outra letra, sílaba por sílaba
  const copyChords = (from, to) => {
    const a = syllables(from.x), b = syllables(to.x);
    return from.ev.map(e => {
      if (e.p >= from.x.length) return { ...e, p: to.x.length };
      let k = 0; while (k + 1 < a.length && a[k + 1] <= e.p) k++;
      return { ...e, p: b.length ? b[Math.min(k, b.length - 1)] : 0 };
    });
  };
  const rekey = (song, key) => {
    const n = dist(song.key, key);
    for (const s of song.sections) for (const l of s.lines) {
      l.ev = l.ev.map(e => e.c ? { ...e, c: chord(e.c, n, key) } : e);
      for (const e of l.ev) if (e.r?.k === 'notas') e.r = { ...e.r, x: notes(e.r.x, n, key) };
      if (l.r && l.r.k === 'notas') l.r.x = notes(l.r.x, n, key);
    }
    song.key = key;
  };
  return { simple, isChord, bare, chordRow, chord, notes, shape, field, bass, detect, written, syllables, parse, label, reanchor, copyChords, rekey, move, dist, keys, isMinor, line, uid, MAJ, MIN };
})();
if (typeof module !== 'undefined') module.exports = Music;
