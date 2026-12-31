// Tablatura escrita no app: a grade do editor vira texto de tablatura (o mesmo que o app já lê e muda de tom), volta a ser grade e vira som.
// Grade: lista de tempos; tempo = {b: 1} (barra de compasso) ou {n: {corda: {f: casa ou 'x', e: efeito}}}, corda 0 = a mais aguda.
// Efeitos, sempre na nota de onde saem: 'h' ligado, '/' slide, 'b2' bend de um tom, 'b1' de meio tom, '~' vibrato.
(function (root) {
const T = root.TabTom || require('./tabtom.js').TabTom;
const TIPOS = { guitarra: { n: 'Guitarra', c: 'EBGDAE', t: [64, 59, 55, 50, 45, 40], max: 22 }, violao: { n: 'Violão', c: 'EBGDAE', t: [64, 59, 55, 50, 45, 40], max: 19 }, baixo: { n: 'Baixo', c: 'GDAE', t: [43, 38, 33, 28], max: 20 }, baixo5: { n: 'Baixo', c: 'GDAEB', t: [43, 38, 33, 28, 23], max: 20 } };
const vazio = c => !c.b && !Object.keys(c.n).length, temNota = g => g.some(c => !c.b && !vazio(c));
// próxima nota da mesma corda, dentro do compasso
const prox = (g, i, s) => { for (let k = i + 1; k < g.length && !g[k].b; k++) if (g[k].n[s]) return { k, c: g[k].n[s] }; return null; };
const escrito = (g, i, s) => { const { f, e } = g[i].n[s]; if (f === 'x') return 'x'; const p = prox(g, i, s), q = p && p.c.f !== 'x' ? p.c.f : null;
  return f + (e === 'h' ? q == null || q === f ? '' : q > f ? 'h' : 'p' : e === '/' ? q != null && q < f ? '\\' : '/' : e === 'b2' ? 'b' + (f + 2) : e === 'b1' ? 'b' + (f + 1) : e === '~' ? '~' : ''); };
// largura de cada tempo, em letras: o vazio vale um traço; a nota, ela mesma e um traço de respiro (menos quando se liga à próxima)
const larg = (g, i) => { const c = g[i]; if (c.b) return 2; return vazio(c) ? 1 : Math.max(2, ...Object.keys(c.n).map(s => { const x = escrito(g, i, +s); return x.length + (/[hp/\\]$/.test(x) && (prox(g, i, s)?.c.f ?? 'x') !== 'x' ? 0 : 1); })); };
const texto = (g, tipo) => { g = [...g]; while (g.length && !g.at(-1).b && vazio(g.at(-1))) g.pop(); const ls = [...TIPOS[tipo].c].map(c => c + '|-');
  g.forEach((c, i) => { const t = ls.map((_, s) => c.b ? '|' : c.n[s] ? escrito(g, i, s) : ''), w = larg(g, i); t.forEach((x, s) => { ls[s] += x.padEnd(w, '-'); }); });
  return ls.map(l => g.at(-1)?.b ? l.slice(0, -1) : l + '|').join('\n'); };
const marca = x => x.split('\n').map(l => l.slice(2).replace(/-*([hp/\\])-*/g, (_, c) => /[hp]/.test(c) ? 'h' : '/').replace(/-+/g, '-').replace(/^-|-?\|*$/g, '')).join('\n');
// h/p e / ou \ contam como iguais: o editor escreve o certo para a direção da nota
// só abre o que o editor sabe escrever de volta igual; o resto continua no campo de texto de Editar cifras
const le = x => { const b = T.leBloco(x.split('\n')), tipo = b && (b.af.baixo ? b.af.t.length === 5 ? 'baixo5' : 'baixo' : b.ls.length === 6 ? 'guitarra' : ''); if (!tipo || b.af.row.some((r, i) => r !== i)) return null;
  const its = [...b.ev.map(e => ({ a: e.a, z: e.fim, e })), ...b.barras.map(a => ({ a, z: a + 1 }))].sort((p, q) => p.a - q.a), g = []; let z = 0;
  for (const it of its) { for (let k = it.a - z - 1; k > 0; k--) g.push({ n: {} }); z = it.z; if (!it.e) { g.push({ b: 1 }); continue; } const n = {}; g.push({ n });
    for (const y of it.e.ns) { const bd = /b(\d+)/.exec(y.tec), e = y.vai === 'hp' ? 'h' : y.vai === 'sl' || /[/\\]/.test(y.tec) ? '/' : bd ? +bd[1] - y.f === 1 ? 'b1' : 'b2' : /~/.test(y.tec) ? '~' : ''; n[y.s] = { f: y.f ?? 'x', e }; z = Math.max(z, it.a + 1, y.fim + (y.vai ? 0 : e === '/' || e === '~' ? 1 : bd ? bd[0].length : 0)); } }
  if (g.at(-1)?.b) g.pop(); return marca(texto(g, tipo)) === marca(x) ? { tipo, g } : null; };
// cuida da regra da mão: notas do mesmo tempo em até 5 casas e 4 dedos
const aperto = c => { if (!c || c.b) return ''; const ps = Object.entries(c.n).filter(([, x]) => x.f !== 'x').map(([s, x]) => ({ s: +s, f: x.f })); return T.vao(ps.map(p => p.f)) > 5 ? 'Estas notas juntas passam de 5 casas. A mão não alcança.' : T.dedos(ps) > 4 ? 'Estas notas juntas pedem mais de 4 dedos.' : ''; };
// som de corda (Karplus-Strong). Cada tempo dura o mesmo; a barra não gasta tempo
const RT = 22050, PASSO = .24;
const som = (g, tipo, de = 0) => { const cor = TIPOS[tipo].t, at = []; let t = 0; g.forEach((c, i) => { at[i] = t; if (!c.b && i >= de) t += vazio(c) ? PASSO / 2 : PASSO; }); while (g.length && t > 60) t = 60; const f = new Float32Array(RT * (t + 1.2) | 0);
  const poe = (ini, dur, m, v, taxa) => { const N = Math.round(RT / (440 * 2 ** ((m - 69) / 12))), L = Math.ceil(RT * dur * 1.7) + N + 2, d = new Float32Array(L); let r = 7919 + m; for (let i = 0; i < L; i++) d[i] = i < N ? (r = r * 16807 % 2147483647) / 1073741823.5 - 1 : .4985 * (d[i - N] + d[Math.max(0, i - N - 1)]);
    const o = ini * RT | 0, n = Math.min(f.length - o, dur * RT | 0); let p = 0; for (let i = 0; i < n; i++) { const k = p | 0; if (k + 1 >= L) break; f[o + i] += (d[k] + (d[k + 1] - d[k]) * (p - k)) * v * Math.min(1, i / 40, (n - i) / 300); p += taxa(i / RT); } };
  g.forEach((c, i) => { if (c.b || i < de || at[i] >= 60) return; const cs = Object.entries(c.n), v = .5 / Math.sqrt(Math.max(1, cs.length));
    for (const [s, x] of cs) { if (x.f === 'x') { const o = at[i] * RT | 0; let r = 31; for (let k = 0; k < 900 && o + k < f.length; k++) f[o + k] += ((r = r * 16807 % 2147483647) / 1073741823.5 - 1) * v * .4 * (1 - k / 900) ** 3; continue; }
      let seg = null; for (let k = i + 1; k < g.length; k++) if (!g[k].b && g[k].n[s]) { seg = k; break; } const dur = Math.min(1.6, (seg == null ? at.at(-1) + 1.4 : at[seg]) - at[i]), p = prox(g, i, s), ant = g.slice(0, i).findLast(y => y.b || y.n[s]), lig = ant && !ant.b ? ant.n[s].e : '';
      const alvo = x.e === 'b2' ? 2 : x.e === 'b1' ? 1 : x.e === '/' && p && p.c.f !== 'x' ? p.c.f - x.f : 0, a = x.e === '/' ? dur * .4 : .06, z = x.e === '/' ? dur : .24;
      poe(at[i], Math.max(.1, dur), cor[s] + x.f, v * (lig === 'h' || lig === '/' ? .6 : 1), q => 2 ** ((alvo * Math.min(1, Math.max(0, (q - a) / (z - a))) + (x.e === '~' ? .3 * Math.sin(q * 34) * Math.min(1, q * 4) : 0)) / 12)); } });
  return { f, RT, at }; };
root.TabEd = { larg, escrito, TIPOS, texto, le, som, aperto, vazio, temNota };
})(typeof window === 'undefined' ? module.exports : window);
