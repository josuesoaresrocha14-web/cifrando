// Motor: muda o tom de uma tablatura mantendo a altura exata de cada nota.
// Regras (Josue, 31/12/2026): nota e altura iguais; o que soa junto ou no mesmo gesto cabe em 5 casas; até 4 dedos (pestana vale um);
// sem casa negativa: a nota vai para outra corda; entre as formas possíveis, a mão anda o mínimo.
(function (root) {
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const LINHA = /^\s*([EADGBe])\s*\|(?=[-\dhpbrstvxX^*=.<>/\\~|() ]*$)/;
const JANELA = 5, DEDOS = 4, HARM = { 12: 12, 7: 19, 5: 24 };

// ---------- leitura ----------
// afinação pelos nomes das linhas, em qualquer ordem. Corda 0 = a mais aguda. Alturas em semitons (Mi agudo do violão = 64)
const afina = nomes => {
  const k = [...nomes].map(c => c.toUpperCase()).sort().join(''), up = nomes.map(c => c.toUpperCase());
  if (k === 'ADEG') return { t: [43, 38, 33, 28], n: 'GDAE', row: up.map(c => 'GDAE'.indexOf(c)), baixo: true };
  if (k === 'ABDEG') return { t: [43, 38, 33, 28, 23], n: 'GDAEB', row: up.map(c => 'GDAEB'.indexOf(c)), baixo: true };
  const g = { t: [64, 59, 55, 50, 45, 40], n: 'EBGDAE', baixo: false };
  // dois "E": o de baixo é o grave, mesmo com as cordas fora de ordem; tablatura de cabeça para baixo inverte; "e" minúsculo é sempre o agudo
  if (k === 'ABDEEG') { const es = up.flatMap((c, i) => c === 'E' ? [i] : []), min = es.filter(i => nomes[i] === 'e'), alto = min.length === 1 ? min[0] : es[up.indexOf('B') < up.indexOf('A') ? 0 : 1]; return { ...g, row: up.map((c, i) => c === 'E' ? (i === alto ? 0 : 5) : 'xBGDA'.indexOf(c)) }; }
  if (k === 'E' && nomes[0] === 'E') return null; // uma linha só, não dá para saber qual Mi
  if (up.join('') === 'EBGDAD') return { ...g, t: [64, 59, 55, 50, 45, 38], n: 'EBGDAD', row: [0, 1, 2, 3, 4, 5] };
  if (new Set(up).size === up.length && up.length > 0) { const b = up.indexOf('B'), a = up.indexOf('A'), e = up.indexOf('E'); return { ...g, row: up.map(c => c === 'E' ? (a >= 0 && (b < 0 || Math.abs(e - a) < Math.abs(e - b)) ? 5 : 0) : 'xBGDA'.indexOf(c)) }; }
  return null;
};
const TOK = /<\d{1,2}>|\(\d{1,2}\)|\([xX]\)|\d{1,2}|[xX]|[b^]\(?\d{0,2}\)?(?:r\(?\d{0,2}\)?)?|[^-|\s]/g;
function leBloco(ls) {
  const m = ls.map(l => LINHA.exec(l)), af = m.every(Boolean) && afina(m.map(x => x[1])); if (!af) return null;
  const corpo = ls.map((l, i) => l.slice(m[i][0].length).trimEnd().replace(/\s/g, '-')), W = Math.max(...corpo.map(c => c.length)), notas = [], tec = [], barras = [];
  corpo.forEach((c, i) => { const s = af.row[i]; let ult = null, solta = [], liga = '';
    for (const x of c.matchAll(TOK)) { const t = x[0], a = x.index, fim = a + t.length, d = /^[<(]?(\d{1,2})[>)]?$/.exec(t);
      if (d || /^\(?[xX]\)?$/.test(t)) { const n = { s, a, fim, t, f: d ? +d[1] : null, h: t[0] === '<', par: t[0] === '(', tec: '' };
        // número acima de 24 são duas casas coladas ("57")
        const meio = c.slice(ult ? ult.fim : 0, a), l = ult && !/[-|]/.test(meio) ? (/[hpst]/.test(meio) ? 'hp' : /[/\\]/.test(meio) ? 'sl' : '') : ult && /^-?[hps/\\]-?$|^[hps/\\]-*$/.test(meio) ? (/[/\\]|s/.test(meio) ? 'sl' : 'hp') : '';
        if (l && ult.f != null && n.f != null) { n.de = ult; n.lig = /s/.test(meio) ? 'sl' : l; ult.vai = n.lig; }
        solta.forEach(q => q.n = n); solta = []; notas.push(n); ult = n; }
      else { const q = { s, a, t, n: null }; tec.push(q); if (ult && !/[-|]/.test(c.slice(ult.fim, a))) { q.n = ult; ult.tec += t; } else solta.push(q); } }
    solta.forEach(q => q.n = ult); });
  for (let c = 0; c < W; c++) if (corpo.filter(l => l[c] === '|').length * 2 >= corpo.length) barras.push(c);
  for (const n of notas) n.p = n.f == null ? null : af.t[n.s] + (n.h && HARM[n.f] ? HARM[n.f] : n.f);
  notas.sort((a, b) => a.a - b.a || a.s - b.s);
  // mesmo momento = colunas que se encostam ("10" e "-8")
  const ev = []; for (const n of notas) { const e = ev.at(-1); if (e && n.a < e.fim && !e.ns.some(m => m.s === n.s)) { e.ns.push(n); e.fim = Math.max(e.fim, n.fim); } else ev.push({ a: n.a, fim: n.fim, ns: [n] }); }
  ev.forEach(e => { e.bar = barras.filter(b => b < e.a).length; e.ns.forEach(n => { n.e = e; }); });
  return { af, W, barras, notas, tec, ev, ls };
}

// ---------- mão ----------
// quantos dedos uma forma pede; pos = [{s,f}] só com as notas presas e soltas
const dedos = pos => { const pr = pos.filter(p => p.f > 0); if (!pr.length) return 0; const lo = Math.min(...pr.map(p => p.f)), B = pr.filter(p => p.f === lo).map(p => p.s), a = Math.min(...B), z = Math.max(...B);
  if (B.length > 1 && !pos.some(p => p.f === 0 && p.s > a && p.s < z)) return pr.length - B.length + 1;
  // três cordas finas vizinhas na mesma casa: um dedo deitado, como no dicionário de acordes do app
  const hi = Math.max(...pr.map(p => p.f)); let k = 0; if (hi > lo) while (pr.some(p => p.s === k && p.f === hi)) k++; return pr.length - (k > 2 ? k - 1 : 0); };
// formas do dicionário de acordes do app (app-louvor/chords.js, OPEN e MOVE), da corda grave para a aguda. Acorde que cai numa delas é preferido; fora delas valem as regras da mão.
const hx = v => [...v].map(c => c === 'x' ? null : +c);
const ABERTAS = 'x32010 x32310 x32000 x32030 x33010 xx0232 xx0212 xx0222 xx0231 xx0211 xx0233 xx0230 022100 022000 020100 022030 021100 022200 020200 022102 x02220 x02210 x02020 x02010 x02120 x02230 x02030 x02200 320003 320001 320002 320203 3x0013 133211 xx3210 xx3213 x21202 x20202 032010 332010 2x0232 x20003 x42220 4x2400 x03211 302210 x00232 x24400 xx0221 xx0210 x02423 x02413 020102 020002'.split(' ').map(hx);
const N = null, MOVEIS = [...'022100 022000 020100 020000 0x110x 022200 020200 x02220 x02210 x02020 x02010 x02120 x02230 x02030 0x112x 0x012x 0x011x'.split(' ').map(hx), [N, 0, -1, 0, 0, 0], [N, 0, -2, 0, 0, 0], [N, 0, -1, 1, 0, N], [N, 0, 1, -1, 1, N], [N, 0, 1, 0, 1, N], [0, N, -1, 1, 0, N], [0, N, -1, 0, 0, N], [N, 0, -1, -1, 0, 0], [N, 0, -1, 0, -1, N], [N, 0, -1, 0, 1, N], [N, 0, -1, -2, -2, N], [N, 0, 2, 2, 0, 0], [N, 0, 2, 1, 2, 0], [0, 2, 2, N, N, N], [N, 0, 2, 2, N, N], [0, N, 0, 0, -1, N]];
const conhecida = pos => { const bate = (v, o) => pos.every(p => v[5 - p.s] != null && v[5 - p.s] + o === p.f); return ABERTAS.some(v => bate(v, 0)) || pos.every(p => p.f > 0) && MOVEIS.some(v => { const p = pos[0], q = v[5 - p.s]; return q != null && bate(v, p.f - q); }); };
const vao = fs => { const p = fs.filter(f => f > 0); return p.length ? Math.max(...p) - Math.min(...p) + 1 : 0; };
const unicas = ns => { const m = new Map(); for (const n of ns) if (n.f != null) m.set(n.s + ':' + n.f, n); return [...m.values()]; };

// ---------- células ----------
// célula = grupo de notas que o olho e a mão leem juntas, como as notas unidas por uma barra na partitura (Josue, 31/12).
// l = [{a: coluna, z: fim, ss: cordas, lig: ligada à anterior, bar: compasso}]. Devolve onde cada célula começa.
// Separa: compasso, respiro maior que o normal, ou salto de duas cordas ou mais depois de pelo menos três notas; e desenho de cordas que se repete.
const celulas = l => { if (!l.length) return []; const lado = e => e.ss.reduce((a, b) => a + b, 0) / e.ss.length, vs = l.slice(1).map((e, i) => e.a - l[i].z).sort((a, b) => a - b), med = Math.max(1, vs[vs.length >> 1] || 1), forte = i => l[i].bar !== l[i - 1].bar || !l[i].lig && l[i].a - l[i - 1].z >= med * 2 + 1, c = [0];
  const resta = i => { let k = i + 1; while (k < l.length && !forte(k)) k++; return k - i; };
  for (let i = 1; i < l.length; i++) if (forte(i) || !l[i].lig && Math.abs(lado(l[i]) - lado(l[i - 1])) >= 2 && i - c.at(-1) >= 3 && resta(i) >= 2) c.push(i);
  const des = (a, z) => l.slice(a, z).map(e => e.ss.join('.')).join(' ');
  for (let k = c.length - 2; k >= 0; k--) { const a = c[k], b = c[k + 1], n = (c[k + 2] ?? l.length) - b; if (n >= 3 && b - a - n >= 3 && !forte(b) && !l[b - n].lig && des(b - n, b) === des(b, b + n)) c.splice(k + 1, 0, b - n); }
  return c; };
const celBloco = b => celulas(b.ev.map(e => ({ a: e.a, z: e.fim, ss: e.ns.map(n => n.s), lig: e.ns.some(n => n.de), bar: e.bar })));

// ---------- gestos ----------
// um gesto = notas ligadas, ou um acorde (junto ou dedilhado) que a mão segura parada
function gestos(ev) {
  const g = []; let i = 0;
  while (i < ev.length) { let j = i; const vis = new Set(ev[i].ns);
    while (j + 1 < ev.length && ev.slice(i, j + 1).some(e => e.ns.some(n => n.vai && !ev.slice(i, j + 1).some(d => d.ns.some(m => m.de === n))))) j++;
    if (j > i || ev[i].ns.some(n => n.vai)) { g.push({ ev: ev.slice(i, j + 1) }); i = j + 1; continue; }
    // acorde parado: uma casa por corda, dentro de 5 casas e 4 dedos
    let k = i, corte = 0; const ok = l => { const u = unicas(l.flatMap(e => e.ns)); return new Set(u.map(n => n.s)).size === u.length && vao(u.map(n => n.f)) <= JANELA && dedos(u) <= DEDOS; }, cs = l => new Set(l.flatMap(e => e.ns.filter(n => n.f != null).map(n => n.s))).size;
    while (k < ev.length && !ev[k].ns.some(n => n.vai || n.de) && ev[k].bl === ev[i].bl && ok(ev.slice(i, k + 1))) { k++; if (k < ev.length && (ev[k].bar !== ev[k - 1].bar || ev[k].cel)) corte = k; }
    if (k < ev.length && corte > i && corte < k) k = corte;
    if (k - i > 1 && cs(ev.slice(i, k)) >= 3) { g.push({ ev: ev.slice(i, k), seg: true }); i = k; } else { g.push({ ev: [ev[i]] }); i++; } }
  return g;
}

// ---------- formas possíveis ----------
function formas(g, n, af, max, modo, existe) { // modo 0: altura exata; 1: aceita oitava; 2: deixa de fora o que não cabe na mão
  const T = af.t, trs = new Map(); for (const e of g.ev) for (const x of e.ns) if (x.f != null) (trs.get(x.s) || trs.set(x.s, []).get(x.s)).push(x);
  const tr = [...trs].sort((a, b) => a[0] - b[0]), alt = new Set(g.ev.flatMap(e => e.ns.filter(x => x.p != null).map(x => x.p + n))), out = [];
  const ops = tr.map(([s0, ns]) => { const o = [];
    for (const oi of modo && !(existe && ns.every(existe)) ? [0, 12, -12] : [0]) for (let s = 0; s < T.length; s++) { let c = Math.abs(s - s0) * .45 + (s !== s0 ? 1.2 : 0) + (oi ? 400 * ns.length : 0), ok = true; const fs = [];
      for (const x of ns) { let f = x.p + n + oi - T[s], h = false; if (x.h) { const q = Object.keys(HARM).find(k => HARM[k] === f); if (q) { f = +q; h = true; } else c += 60; }
        if (f < 0 || f > max) { ok = false; break; }
        const bend = /[b^]/.test(x.tec); if (bend) { if (f < 1) { ok = false; break; } if (f < 3) c += 4; if (s > 2 && x.s <= 2) c += 3; } if (/[~v]/.test(x.tec) && !f) c += 6; if ((x.lig === 'sl' || x.vai === 'sl') && !f && x.f) c += 8;
        fs.push({ x, s, f, h, oi }); }
      if (ok) o.push({ s, fs, c }); }
    // a oitava já está no acorde: pode sair, com aviso
    if (modo === 2) o.push({ s: -1, fs: ns.map(x => ({ x, s: -1, f: 0, fora: true, mao: true })), c: 1500 * ns.length });
    else if (modo && g.ev.some(e => e.ns.length > 2) && ns.every(x => alt.has(x.p + n + 12) || alt.has(x.p + n - 12))) o.push({ s: -1, fs: ns.map(x => ({ x, s: -1, f: 0, fora: true })), c: 300 * ns.length });
    return o; });
  const testa = esc => { const m = new Map(); esc.forEach(o => o.fs.forEach(p => m.set(p.x, p))); let c = 0;
    const est = ps => { ps = ps.filter(p => p && !p.fora); const u = [...new Map(ps.map(p => [p.s + ':' + p.f, p])).values()], v = vao(u.map(p => p.h ? 0 : p.f)), d = dedos(u.filter(p => !p.h)); if (v > JANELA || d > DEDOS) return false; if (u.length > 2 && !af.baixo && !conhecida(u)) c += 3; c += d * .25 + Math.max(0, v - 4) * .8; return true; };
    if (g.seg) { if (!est([...m.values()])) return; } else for (const e of g.ev) if (!est(e.ns.map(x => m.get(x)))) return;
    for (const p of m.values()) if (p.x.lig === 'hp') { const q = m.get(p.x.de); if (q && !p.fora && !q.fora && vao([p.f, q.f]) > JANELA) return; }
    const hs = [...m.values()].filter(p => !p.fora && p.f > 0); c += hs.reduce((a, p) => a + Math.max(0, p.f - af.bom) * .35 + Math.max(0, p.f - af.bom - 6) * 1.5, 0) / (hs.length || 1);
    out.push({ m, c: c + esc.reduce((a, o) => a + o.c, 0) }); };
  const anda = (i, esc, us) => { if (i === ops.length) return testa(esc); for (const o of ops[i]) { if (o.s >= 0 && us & 1 << o.s) continue; if (!g.ev.some(e => e.ns.some(x => x.vai || x.de))) { const fs = [...esc, o].flatMap(q => q.fs).filter(p => !p.fora && !p.h).map(p => p.f); if (vao(fs) > JANELA) continue; } anda(i + 1, [...esc, o], o.s >= 0 ? us | 1 << o.s : us); } };
  anda(0, [], 0); return out.sort((a, b) => a.c - b.c).slice(0, 40);
}

// ---------- escolha do caminho ----------
function caminho(ev, n, af, max) {
  const us = [], existe = x => x.p == null || af.t.some(t => { const f = x.p + n - t; return f >= 0 && f <= max; });
  const poe = g => { let fs = formas(g, n, af, max, 0); if (fs.length) return us.push({ g, fs });
    if (g.seg && g.ev.length > 1) { // só a nota que não existe no braço muda de oitava; se nem assim a mão segura tudo parada, o dedilhado se divide
      if (!g.ev.every(e => e.ns.every(existe)) && (fs = formas(g, n, af, max, 1, existe)).length) return us.push({ g, fs }); const mt = g.ev.length / 2, cs = g.ev.flatMap((e, i) => i && e.cel ? [i] : []), k = cs.length ? cs.reduce((a, b) => Math.abs(b - mt) < Math.abs(a - mt) ? b : a) : g.ev.length >> 1; for (const l of [g.ev.slice(0, k), g.ev.slice(k)]) poe({ ev: l, seg: l.length > 1 }); return; }
    fs = formas(g, n, af, max, 1); if (!fs.length) fs = formas(g, n, af, max, 2); us.push({ g, fs: fs.length ? fs : [{ m: new Map(), c: 9000 }] }); };
  gestos(ev).forEach(poe);
  // estado = forma + casa do dedo indicador; mudar a mão de lugar custa
  let ant = null; for (const u of us) { u.st = [];
    // desl = quantas cordas a frase inteira andou: trocar isso no meio quebra o desenho da mão
    for (const f of u.fs) { const v = [...f.m.values()].filter(p => !p.fora); f.desl = v.length ? v.reduce((a, p) => a + p.s - p.x.s, 0) / v.length : null; }
    for (const f of u.fs) { const casas = e => e.ns.map(x => f.m.get(x)).filter(p => p && !p.fora && p.f > 0).map(p => p.f), slide = u.g.ev.some(e => e.ns.some(x => x.de)), t = u.g.ev.flatMap(casas);
      const faixa = c => { const hi = Math.max(...c), lo = Math.min(...c), r = []; for (let h = Math.max(1, Math.min(lo, hi - JANELA + 1)); h <= lo; h++) r.push(h); return r; };
      if (!t.length) for (let h = 1; h <= max; h++) u.st.push({ f, a: h, b: h, c: f.c }); else if (vao(t) <= JANELA || !slide) faixa(t).forEach(h => u.st.push({ f, a: h, b: h, c: f.c + (Math.max(...t) - h >= 4 ? .4 : 0) }));
      else { const c1 = u.g.ev.map(casas).find(c => c.length), c2 = u.g.ev.map(casas).filter(c => c.length).at(-1); u.st.push({ f, a: Math.min(...c1), b: Math.min(...c2), c: f.c }); } }
    const e0 = u.g.ev[0], nv = !!ant && ant.g.ev[0].bl !== e0.bl /* outra linha de tablatura: a mão chega livre */, c0 = new Set(e0.ns.map(x => x.s));
    for (const s of u.st) { if (!ant) { s.t = s.c; continue; } s.t = Infinity; for (const q of ant.st) { const d = Math.abs(q.b - s.a); let c = q.t + s.c + (nv ? d * .3 : d ? (1.2 + d * .8) * (e0.cel ? 1 : 2.5) : 0) + (!nv && q.f.desl != null && s.f.desl != null ? Math.abs(q.f.desl - s.f.desl) * (e0.cel ? .5 : 1) : 0); if (c >= s.t) continue;
        // duas notas em cordas diferentes que cairiam na mesma corda deixam de soar juntas
        const l = ant.g.ev.at(-1); for (const x of l.ns) if (!c0.has(x.s)) { const p = q.f.m.get(x); if (p && e0.ns.some(y => { const r = s.f.m.get(y); return r && !r.fora && r.s === p.s && r.f !== p.f; })) c += 1.2; }
        if (c < s.t) { s.t = c; s.q = q; } } }
    ant = u; }
  const res = new Map(); if (!ant) return { res, us }; let s = ant.st.reduce((a, b) => b.t < a.t ? b : a); while (s) { for (const [k, v] of s.f.m) res.set(k, v); s = s.q; } return { res, us };
}

// ---------- escrita ----------
function escreve(b, n, res) {
  const its = [], marcas = [], T = b.af.t, S = T.length;
  for (const e of b.ev) { const us = new Set(e.ns.map(x => res.get(x)).filter(p => p && !p.fora).map(p => p.s));
    for (const x of e.ns) { let p = res.get(x); if (x.f == null) { // abafada: fica na mesma corda, ou na livre mais perto
          let s = x.s; if (us.has(s)) s = [...Array(S).keys()].filter(q => !us.has(q)).sort((a, c) => Math.abs(a - x.s) - Math.abs(c - x.s))[0]; if (s == null) continue; us.add(s); x.ns = s; its.push({ s, a: e.a, t: x.t, num: 1, la: x.fim - e.a }); continue; }
      if (!p || p.fora) { x.ns = null; marcas.push({ tipo: p && !p.mao ? 'dobra' : 'fora', x, a: e.a }); continue; } x.ns = p.s; const it = { s: p.s, a: e.a, t: p.h ? `<${p.f}>` : x.par ? `(${p.f})` : String(p.f), num: 1, x, la: x.fim - e.a }; if (p.oi) it.m = p.oi > 0 ? 'cima' : 'baixo'; else if (x.h && !p.h) it.m = 'harm'; its.push(it); } }
  for (const q of b.tec) { if (!q.n || q.n.ns == null) continue; const p = res.get(q.n), d = p ? p.f - q.n.f : 0; its.push({ s: q.n.ns, a: q.a, la: q.t.length, t: /^[b^]/.test(q.t) ? q.t.replace(/\d+/g, f => +f + d) : q.t, tec: 1 }); }
  for (const c of b.barras) its.push({ bar: 1, a: c, t: '|' });
  its.sort((x, y) => x.a - y.a || (x.num ? 0 : 1) - (y.num ? 0 : 1));
  // cada coluna guarda a distância que tinha da anterior; só cresce quando duas coisas se encontram na mesma corda
  const fim = Array(S).fill(0), num = Array(S).fill(false); let i = 0, fo = 0, col = -1, colA = -1;
  while (i < its.length) { const c = its[i].a, l = []; while (i < its.length && its[i].a === c) l.push(its[i++]);
    let o = c >= fo ? Math.max(0, ...fim) + c - fo : col + c - colA; o = Math.max(o, col + 1);
    for (const t of l) for (const s of t.bar ? fim.keys() : [t.s]) o = Math.max(o, fim[s] + (t.num && num[s] ? 1 : 0)); col = o; colA = c;
    for (const t of l) { t.o = o; fo = Math.max(fo, c + (t.la || t.t.length)); if (t.bar) fim.fill(o + 1), num.fill(false); else { if (fim[t.s] > o) t.o = fim[t.s]; fim[t.s] = t.o + t.t.length; num[t.s] = !!t.num; } } }
  const W = Math.max(0, ...fim) + Math.max(0, b.W - fo), g = Array.from({ length: S }, () => Array(W).fill('-'));
  for (const t of its) for (const s of t.bar ? g.keys() : [t.s]) [...t.t].forEach((ch, k) => { g[s][t.o + k] = ch; });
  for (const t of its) if (t.m) marcas.push({ tipo: t.m, s: t.s, o: t.o + 2, l: t.t.length, x: t.x });
  return { ls: g.map((r, s) => (s === 0 && !b.af.baixo ? 'e' : b.af.n[s]) + '|' + r.join('')), marcas, col: c => { let a = null; for (const t of its) { if (t.a > c) break; a = t; } return a ? a.o + c - a.a : c; } };
}

// ---------- entrada ----------
// lista de blocos (cada um com as suas linhas) ou texto inteiro (tablaturas no meio de outras linhas) -> partes prontas. max: última casa; bom: até onde é confortável
function transpoe(texto, n, { max = 0, bom = 9 } = {}) {
  const ps = []; let g = []; const fecha = () => { if (!g.length) return; const b = leBloco(g); ps.push(b ? { b } : { tx: g, ruim: true }); g = []; };
  if (Array.isArray(texto)) for (const l of texto) { const b = leBloco(l); ps.push(b ? { b } : { tx: l, ruim: true }); }
  else for (const l of texto.replace(/\r/g, '').split('\n')) { if (LINHA.test(l)) { g.push(l); const N = g.map(x => LINHA.exec(x)[1].toUpperCase()).join(''); if (g.length === 6 || N === 'GDAEB' ) fecha(); continue; } fecha(); ps.push({ tx: [l] }); } fecha();
  const st = { notas: 0, exatas: 0, vao: 0, dedos: 0, trocas: 0 }, grupos = new Map();
  ps.forEach((p, i) => { if (!p.b) return; p.b.af.bom = bom; p.b.ev.forEach(e => { e.bl = i; e.cel = false; }); celBloco(p.b).forEach(k => { p.b.ev[k].cel = true; }); const k = p.b.af.t.join(); (grupos.get(k) || grupos.set(k, []).get(k)).push(p.b); });
  for (const bs of grupos.values()) { const ev = bs.flatMap(b => b.ev), lim = Math.max(max || (bs[0].af.baixo ? 20 : 19), ...ev.flatMap(e => e.ns.map(x => x.f || 0))), { res } = n ? caminho(ev, n, bs[0].af, lim) : { res: new Map(ev.flatMap(e => e.ns.filter(x => x.f != null).map(x => [x, { x, s: x.s, f: x.f, h: x.h }]))) };
    for (const b of bs) b.res = res;
    for (const g of gestos(ev)) if (g.seg) { const u = [...new Map(g.ev.flatMap(e => e.ns).map(x => res.get(x)).filter(p => p && !p.fora && !p.h).map(p => [p.s + ':' + p.f, p])).values()], v = vao(u.map(p => p.f)); if (v <= JANELA) { st.vao = Math.max(st.vao, v); if (new Set(u.map(p => p.s)).size === u.length) st.dedos = Math.max(st.dedos, dedos(u)); } }
    for (const e of ev) { const u = e.ns.map(x => res.get(x)).filter(p => p && !p.fora), v = vao(u.map(p => p.h ? 0 : p.f)); st.vao = Math.max(st.vao, v); st.dedos = Math.max(st.dedos, dedos(u)); for (const x of e.ns) if (x.f != null) { const p = res.get(x); st.notas++; if (p && !p.fora && !p.oi) st.exatas++; if (p && !p.fora && p.s !== x.s) st.trocas++; } } }
  return { st, partes: ps.map(p => p.b ? { tab: 1, ...(n ? escreve(p.b, n, p.b.res) : { ls: p.b.ls, marcas: [], col: c => c }), W0: p.b.W, ev: p.b.ev, af: p.b.af, res: p.b.res } : { ls: p.tx, ruim: p.ruim }) };
}
root.TabTom = { celulas, celBloco, transpoe, leBloco, dedos, vao, gestos, LINHA };
})(typeof window === 'undefined' ? module.exports : window);
