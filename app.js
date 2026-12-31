{
// ---------- palavras por perfil ----------
// O texto do app é escrito uma vez só, com "culto" e "ministro". fala() troca pelas palavras do perfil, só em texto fixo do app: nome de música, letra e cifra nunca passam por aqui.
// a = agenda, q = quem canta ('' = não pergunta), fixo = dias que se repetem toda semana (os outros marcam por data), voz = marca de quem canta a linha
const TIPOS = {
  igreja: { t: 'Igreja', d: 'Ministério ou equipe de louvor', a: 'culto', q: 'ministro', fixo: 1, s: 'Louvor', nome: 'Nome da igreja ou do ministério', ex: 'Vigília' },
  banda: { t: 'Banda', d: 'Autoral ou cover', a: 'show', q: 'vocalista', nome: 'Nome da banda', ex: 'Festival de verão' },
  eventos: { t: 'Banda de eventos', d: 'Casamentos, festas e formaturas', a: 'evento', q: 'vocalista', nome: 'Nome da banda', ex: 'Casamento da Ana' },
  solo: { t: 'Músico solo', d: 'Carreira própria, bares e cafés', a: 'apresentação', q: '', nome: 'Seu nome artístico', ex: 'Voz e violão no café' },
  coral: { t: 'Coral ou grupo vocal', d: 'Várias vozes juntas', a: 'apresentação', q: 'solista', nome: 'Nome do coral ou grupo', ex: 'Concerto de Natal' },
  escola: { t: 'Escola ou professor', d: 'Aulas e repertório dos alunos', a: 'aula', q: 'aluno', fixo: 1, nome: 'Nome da escola ou do professor', ex: 'Aula extra' },
  outro: { t: 'Outro', d: 'Você escolhe as palavras', a: 'compromisso', q: '', nome: 'Nome do perfil', ex: 'Encontro de sábado' },
};
let P = { ...TIPOS.igreja, id: 'igreja' };
const porData = () => !P.fixo, semCantor = () => !P.q, cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const plural = w => { let fim = false; return w.split(' ').map(x => fim || /^(de|da|do|das|dos|com|em)$/i.test(x) ? (fim = true, x) : /ão$/.test(x) ? x.slice(0, -2) + 'ões' : /[^aeiou]?l$/.test(x) ? x.slice(0, -1) + 'is' : /m$/.test(x) ? x.slice(0, -1) + 'ns' : /[rz]$/.test(x) ? x + 'es' : /s$/.test(x) ? x : x + 's').join(' '); };
const fem = w => { const x = w.split(' ')[0]; return !/(ista|ema|grama)$/.test(x) && /(a|ção|são|ião|gem|dade)$/.test(x); };
const ELA = { neste: 'nesta', deste: 'desta', este: 'esta', num: 'numa', nos: 'nas', no: 'na', dos: 'das', do: 'da', aos: 'às', ao: 'à', os: 'as', o: 'a', um: 'uma', nenhum: 'nenhuma', novo: 'nova', outro: 'outra', todos: 'todas' };
const troca1 = (s, de, w) => s.replace(new RegExp(`(?<![\\wÀ-ÿ])((?:(?:todos|neste|deste|este|num|nos|no|dos|do|aos|ao|os|o|um|nenhum|novo|outro) )*)(${de}s?)(?![\\wÀ-ÿ])( adicionado| cancelado| cadastrado| definido| criador)?`, 'gi'), (all, art, n, suf = '') => {
  const f = fem(w), up = /[A-ZÀ-Ý]/.test(all[0]), a = f ? art.replace(/[^ ]+/g, x => ELA[x.toLowerCase()] || x).toLowerCase() : art.toLowerCase(), t = a + (/s$/i.test(n) ? plural(w) : w) + (f ? suf.replace(/o$/, 'a').replace(/or$/, 'ora') : suf); return up ? cap(t) : /^[A-Z]/.test(n) ? a + cap(t.slice(a.length)) : t; });
const voz = () => P.id === 'igreja' ? 'Ministro' : P.q && P.id !== 'escola' && P.id !== 'outro' ? cap(P.q) : 'Principal';
const fala = s => { if (P.id === 'igreja' || !/cult|ministr|Vigília/i.test(s)) return s;
  s = s.replace('Vigília', P.ex).replace('Ministro, Back', voz() + ', Back').replace('com ministro e back', 'com voz principal e back').replace(/\bministrar\b/g, 'cantar').replace(/\bministra\b/g, 'canta');
  if (!P.fixo) s = s.replace('Os cultos desta semana já passaram.', 'Marque primeiro um culto na tela inicial.').replace(/(<h3>|\+ )Culto especial/, (_, p) => p + (fem(P.a) ? 'Nova ' : 'Novo ') + P.a).replace(/(cultos?) especia(l|is)/gi, '$1');
  return troca1(troca1(s, 'culto', P.a), 'ministro', P.q || 'cantor'); };
const M = Music, $ = s => document.querySelector(s), app = $('#app'), dlg = $('#dlg');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const clone = o => JSON.parse(JSON.stringify(o));
const VO = { min: fala('Ministro'), back: 'Back vocal', all: 'Todos' }, SHORT = { min: fala('Ministro'), back: 'Back', all: 'Todos' };
const vo = w => VO[w] ? w : 'all';
let pref = { tab: 'cantores', fs: 19, me: '', songs: {} };
const PREF0 = clone(pref), prefs = () => { pref = clone(PREF0); try { pref = { ...pref, ...JSON.parse(localStorage.getItem('louvor') || '{}') }; } catch {} }; // ajustes do aparelho, separados por igreja
if (pref.dic === true) pref.dic = ''; // antes era só ligado ou desligado
const keep = () => { try { localStorage.setItem('louvor', JSON.stringify(pref)); } catch {} };

// quem entra com a senha do grupo monta cultos e cria versões; a música original, o banco e a grade são só do editor. A trava de verdade está nas regras do banco
const boss = () => window.LOUVOR?.edita ? !!window.LOUVOR.edita() : true;
const ONLY = new Set('new newq formok evt evtok evtdel evtdelok grade grsvc gradd grmod grdel grform grfix gronce grgo grto grundo bankdelok songdel songdelok fix medkey medkeyok meta metaok minlist minadd mindel mindelok insnovo insger insoff insoffok inson insed insgrava insdel insdelok lineadd secadd apadd aped apedit apok apup apdel apdelok'.split(' '));
let db = null, songs = [], state = 'load', q = '';
let mv = null, cop = false, hit = '', draft = null, dv = '', isNew = false, hist = [], form = null, pn = null, busy = null, scrolling = 0, tt = 0;
// endereço: '' cultos, 'banco', 'm-…' música, 'c-…' culto, 'c-…--m-…' música dentro do culto
const hash = () => location.hash.slice(1);
const id = () => /(?:^|--)(m-[\w-]+)(?:\/apoio)?$/.exec(hash())?.[1] || '';
const cid = () => hash().startsWith('c-') ? hash().slice(2).split('--')[0] : '';
let cults = [], cultsOk = false, bank = false, swap = '', sorting = false, pend = null, dh = '', mins = [], drag = null;
const cur = () => draft || songs.find(s => s.id === id());
const my = s => { const k = (cid() ? cid() + '/' : '') + s.id; return pref.songs[k] || (pref.songs[k] = {}); };
const inCult = s => cid() ? cult(cid()).items.find(i => i.s === s.id) : null;
// tom no culto: o que a banda mudou ali (vale para todos, só naquela música e naquele culto); senão, o do ministro. kp = mudança de tom ainda sendo guardada
let kp = null, kt = 0;
const kOf = (s, i) => { const p = kp && i && kp.s === s.id && kp.c === cid() ? kp : i; return i && (p.k || i.m && s.mt[i.m]); };
const steps = s => { if (draft) return 0; const i = inCult(s), n = i ? null : my(s).n, k = kOf(s, i); return n ?? (k ? M.dist(s.key, k) : 0); };
// aba do instrumento, dentro do Instrumentista: '' = Geral. O sax lê no tom dele, sempre a partir do tom da banda (semitons acima)
const INST = { teclado: 'Teclado', violao: 'Violão', baixo: 'Baixo', guitarra: 'Guitarra', bateria: 'Bateria', sax: 'Saxofone' }, SAX = { soprano: ['Soprano', 2], alto: ['Alto', 9], tenor: ['Tenor', 2] };
// instrumentos que a equipe adicionou (Josue, 31/12): coleção instrumentos/{i-...} = {n: nome, c: cifra, t: tablatura, p: partitura, o: ordem}. Puxam a Geral e mostram só o que foi marcado. Cópia em pref.insx para o app abrir já na aba certa
const nomeI = k => !pref.insoff?.[k] && INST[k] || pref.insx?.[k]?.n, meuI = () => pref.insx?.[inst()], semC = () => { const x = meuI(); return !!x && !x.c; }, semT = () => { const x = meuI(); return !!x && !x.t; };
const inst = () => pref.tab === 'musicos' && !isNew && nomeI(pref.inst) ? pref.inst : '', saxOf = () => SAX[pref.sax] || SAX.alto, sx = () => inst() === 'sax' ? saxOf()[1] : 0, tr = () => draft ? 0 : sx();
const instName = () => inst() === 'sax' ? 'Sax ' + saxOf()[0].toLowerCase() : nomeI(inst()) || 'Geral', origName = () => 'Original d' + (/(a|ssão|ões)$/i.test(nomeI(inst()).split(' ')[0]) ? 'a ' : 'o ') + nomeI(inst()), drum = () => inst() === 'bateria', easy = () => sx() ? 1 : semC() ? 0 : pref.sim, noC = () => drum() || sx() && pref.sxc || semC(), noO = () => sx() && pref.sxo;
const capo = s => draft || sx() || drum() ? 0 : my(s).capo ?? pref.songs[s.id]?.capo ?? 0;
// popover: o aviso aparece também por cima de uma janela aberta
const toast = t => { const o = $('#toast'); o.textContent = t; try { o.popover = 'manual'; o.hidePopover(); o.showPopover(); } catch {} clearTimeout(tt); tt = setTimeout(() => $('#toast').textContent = '', 3200); };
// nome das partes: só o que o site ou a pessoa escreveu. "Parte 1" com espaço comum e letra era inventado pelo app: sai ao ler
const nameIn = s => /^Parte \d+$/.test(s.n) && (s.lines || []).some(l => l.x) ? '' : String(s.n || ''), nameOut = n => n.replace(/^Parte (\d+)$/, 'Parte\u00a0$1');
const secName = (c, all) => { if (c.n.trim()) return c.n; const i = all.indexOf(c), up = all.slice(0, Math.max(0, i)).reverse().find(x => x.n.trim() && x.m === c.m); return up ? 'Abaixo de ' + up.n : 'Sem nome'; };
const tp = (c, h) => c.px ? `<span class="tp" style="--px:${c.px}">${h}</span>` : h;
const h3 = c => c.n.trim() ? `<h3>${tp(c, esc(c.n) + vezes(c.v) + (c.vt ? '<span class="rp">repete</span>' : ''))}</h3>` : vezes(c.v, ' so');
const mark = () => { hist.push(JSON.stringify({ d: draft, pn })); if (hist.length > 60) hist.shift(); };
const find = lid => { for (const s of draft.sections) { const i = s.lines.findIndex(l => l.id === lid); if (i >= 0) return { s, i, l: s.lines[i] }; } };
const bare = k => k.split('~')[0];
const KEY = /^[A-G][#b]?m?$/;
// riff é um item da linha, como acorde e recado: {p, o?, r:{i,k,x,key,a}}; o formato antigo (um l.r por linha) vira um item
const fold = (l, x) => { const g = (Array.isArray(l.g) ? l.g : []).filter(v => v?.n > 0).map(v => ({ p: +v.p || 0, n: Math.min(40, +v.n) })); const ev = [...(l.ev || [])]; if (l.r) { const { p, o, ...r } = l.r; ev.push({ ...at0(p ?? Math.max(0, x.search(/\S|$/)), o), r }); } return { ev, g }; };
// linha de acordes criada à mão embaixo de outra: o id guarda de qual ela saiu (q_sorteio_origem). Quem já tinha mudado a linha de origem por conta própria não recebe os acordes da nova
const maeQ = k => /^q_[^_]+_(.+)$/.exec(k)?.[1], maes = k => { const o = []; while ((k = maeQ(k))) o.push(k); return o; }, vaziaQ = l => !!maeQ(l.id) && !l.x.trim() && !l.ev.length;
const poeL = (l, m) => m[l.id] ? { ...l, ...m[l.id] } : maes(l.id).some(k => m[k]?.ev) ? { ...l, ev: [], g: [] } : l;
const at0 = (p, o) => o ? { p, o } : { p };
const cleanL = l => { const x = String(l.x || ''); return { id: l.id, who: vo(l.who), x, ...fold(l, x) }; };
const cleanS = s => ({ id: s.id, n: nameIn(s), ...(s.m && { m: String(s.m) }), ...(KEY.test(s.k) && { k: s.k }), ...(s.u && { u: 1 }), ...(s.f && { f: s.f > 1 ? 2 : 1 }), ...(+s.px > 0 && { px: Math.min(100, Math.round(+s.px)) }), lines: (s.lines || []).map(cleanL) });
// vs: versão (arranjo) por ministro, sempre escrita no tom da música: h = linhas excluídas só nela, w = {linha: quem canta} só onde difere da música, l = linhas {ev,r} por id, add = partes a mais {b: antes de qual parte, s}, em = data
// q = ordem das partes [{i, c?: parte de origem, quando é repetição}] e rm = partes tiradas; a linha repetida tem o id "linha~parte"
const cleanQ = v => ({ ...(Array.isArray(v.q) && v.q.length && { q: v.q.filter(x => x?.i).map(x => ({ i: String(x.i), ...(x.c && { c: String(x.c) }) })) }), ...(Array.isArray(v.rm) && v.rm.length && { rm: v.rm.map(String) }), ...(Array.isArray(v.tt) && v.tt.length && { tt: v.tt.filter(o => o && typeof o === 'object').map(o => Object.fromEntries(Object.entries(o).filter(([, x]) => typeof x === 'string'))) }) });
// in = camadas por instrumento {instrumento: {l, h, u, add}}, só com o que ele mudou em relação à Geral; valem na música (songs.in) e dentro de cada versão
const cleanIn = (o, xs) => { const e = Object.entries(o || {}).filter(([k, v]) => (INST[k] || /^i-/.test(k)) && v && typeof v === 'object').map(([k, { in: _, w: __, q: ___, rm: ____, tt: _____, ...v }]) => [k, cleanV(v, xs)]); return e.length ? { in: Object.fromEntries(e) } : {}; };
const cleanV = (v, xs) => ({ ...cleanIn(v.in, xs), ...cleanQ(v), em: String(v.em || ''), ...(Array.isArray(v.h) && v.h.length && { h: v.h.map(String) }), ...(Array.isArray(v.u) && { u: v.u.map(String) }), ...(v.w && typeof v.w === 'object' && (w => Object.keys(w).length && { w })(Object.fromEntries(Object.entries(v.w).filter(([, x]) => VO[x])))), l: Object.fromEntries(Object.entries(v.l || {}).map(([k, l]) => [k, fold(l, xs.get(bare(k)) || '')])), add: (Array.isArray(v.add) ? v.add : []).filter(x => x?.s).map(x => ({ b: String(x.b || ''), s: cleanS(x.s) })) });
const clean = d => ({ id: d.id, title: String(d.title || 'Sem título'), artist: String(d.artist || ''), key: KEY.test(d.key) ? d.key : 'C', orig: KEY.test(d.orig) ? d.orig : '', bpm: String(d.bpm || ''), time: String(d.time || ''), rev: d.rev || '', mt: Object.fromEntries(Object.entries(d.mt || {}).filter(([, k]) => KEY.test(k))),
  ...(typeof d.by === 'string' && d.by && { by: d.by }), vs: Object.fromEntries(Object.entries(d.vs || {}).filter(([, v]) => v && typeof v === 'object').map(([k, v]) => [k, cleanV(v, new Map((d.sections || []).flatMap(c => (c.lines || []).map(l => [l.id, String(l.x || '')]))))])),
  ...cleanIn(d.in, new Map()), sections: (d.sections || []).map(cleanS) });
// ---------- versões ----------
// tt = títulos e partes mudados só naquela versão, na ordem: {id, n} troca o nome; {id, lid, novo} divide na linha lid; {novo, l, b} parte nova, com uma linha vazia, antes da parte b; {id, lin} linha nova embaixo da linha de origem (maeQ); {fora} tira parte criada à mão; {id, px} move o título para o lado (0 = esquerda, 100 = direita). j em {id, n} = parte que continua o bloco de cima: leva o nome, sem contar como título posto à mão.
// Quem monta a tela aplica tt nas partes da música antes de tudo, por isso vale igual na cifra, na Voz e em cada instrumento. Repetir a aplicação não muda nada
const poeTT = (secs, ops) => { secs = secs.map(c => ({ ...c })); for (const o of ops || []) { const at = k => secs.findIndex(c => c.id === k), i = at(o.id);
    if (o.fora) secs = secs.filter(c => c.id !== o.fora);
    else if (o.l) { if (at(o.novo) >= 0) continue; const b = o.b ? at(o.b) : -1, z = secs[b < 0 ? secs.length - 1 : b]; secs.splice(b < 0 ? secs.length : b, 0, { id: o.novo, n: '', ...(z?.m && { m: z.m }), ...(z?.k && { k: z.k }), f: 2, lines: [{ id: o.l, who: 'all', x: '', ev: [], g: [] }] }); }
    else if (o.lin) { if (secs.some(c => c.lines.some(l => l.id === o.lin))) continue; let j = i, k = -1; for (const m of maes(o.lin)) { const z = secs.findIndex(c => c.lines.some(l => l.id === m)); if (z >= 0) { j = z; k = secs[z].lines.findIndex(l => l.id === m); break; } } if (j < 0) continue; const c = secs[j], L = [...c.lines]; L.splice(k < 0 ? L.length : k + 1, 0, { id: o.lin, who: c.lines[k]?.who || 'all', x: '', ev: [], g: [] }); secs[j] = { ...c, lines: L }; }
    else if (i < 0) continue;
    else if (o.lid) { const c = secs[i], k = c.lines.findIndex(l => l.id === o.lid); if (at(o.novo) >= 0 || k < 1) continue; const { id, n, lines, f, px, ...z } = c; secs[i] = { ...c, lines: lines.slice(0, k) }; secs.splice(i + 1, 0, { id: o.novo, n: '', ...z, lines: lines.slice(k) }); }
    else secs[i] = muda(secs[i], o); } return secs; };
const muda = (c, o) => { if (!('px' in o)) return nomeia1(c, o.n, o.j); const { px, ...z } = c; return { ...z, ...(+o.px && { px: +o.px }) }; };
const nomeia1 = (c, n, j) => { const { f, ...z } = c, g = f === 2 ? 2 : n && !j ? 1 : 0; return { ...z, n: n || '', ...(g && { f: g }) }; };
// a última troca de nome de cada parte vale; parte criada e depois tirada some da lista
const juntaTT = ops => { let o = []; for (const x of ops) { if (x.lin) { if (!o.some(y => y.lin === x.lin)) o.push(x); continue; } if (x.fora) { const era = o.some(y => y.l && y.novo === x.fora); o = o.filter(y => y.lid || y.lin || y.id !== x.fora && y.novo !== x.fora); if (era) continue; } else if (!x.lid && !x.l) o = o.filter(y => y.lid || y.lin || y.l || y.fora || y.id !== x.id || 'px' in y !== 'px' in x); else if (o.some(y => y.novo === x.novo)) continue; o.push(x); } return o; };
const est = (s, v) => { const o = rawV(s, v)?.tt; return o ? { ...s, sections: poeTT(s.sections, o) } : s; };
const vals = o => Object.values(o || {});
// tudo o que tem o formato de uma versão: as versões, as camadas delas e as camadas da música
const layersOf = s => [...vals(s?.in), ...vals(s?.vs).flatMap(v => [v, ...vals(v.in)])];
const adj = s => { const o = inCult(s)?.a; if (!o) return null; const v = clone(o), n = M.dist(o.k || s.key, s.key);
  const all = [v, ...vals(v.in)], at = new Map([...s.sections, ...v.add.map(x => x.s)].flatMap(c => c.lines.map(l => [l.id, { l, k: c.k }])));
  for (const z of all) for (const [k, w] of Object.entries(z.l)) { const b = at.get(bare(k)), x = o.x[bare(k)]; if (b && x != null && x !== b.l.x) { w.ev = M.reanchor(w.ev, x, b.l.x); w.g = M.reanchor(w.g || [], x, b.l.x); }
    if (n) { const t = b?.k || s.key; M.rekey({ key: M.move(t, 12 - n), sections: [{ lines: [w] }] }, t); } }
  if (n) for (const z of all) for (const { s: c } of z.add) { const t = c.k || s.key; M.rekey({ key: M.move(t, 12 - n), sections: [c] }, t); }
  return v; };
const own0 = (s, v) => (v === '*' ? adj(s) : v && s.vs?.[v]) || null, rawV0 = (s, v) => (v === '*' ? inCult(s)?.a : v && s.vs?.[v]) || null;
// items[].z = o que as vozes mudaram neste culto {w, q, rm, tt}. Fica separado da versão e do ajuste da banda e entra por cima do que a banda escolher; trocar a versão não apaga z, nem o contrário.
// A banda edita a versão dela sem z, para uma mudança não entrar na outra
let semZ = false; const zOf = s => semZ || draft && pref.tab === 'musicos' ? null : inCult(s)?.z || null;
const comZ = (o, z) => !z ? o : { l: {}, add: [], ...o, ...((o?.w || z.w) && { w: { ...o?.w, ...z.w } }), ...((o?.rm || z.rm) && { rm: [...new Set([...(o?.rm || []), ...(z.rm || [])])] }), ...((o?.tt || z.tt) && { tt: [...(o?.tt || []), ...(z.tt || [])] }), ...((z.q || o?.q) && { q: z.q || o.q }) };
const own = (s, v) => comZ(own0(s, v), zOf(s)), rawV = (s, v) => comZ(rawV0(s, v), zOf(s));
// montagem da tela: primeiro as cifras (música, versão, instrumento), depois a ordem das partes, por último as linhas excluídas. Por isso a ordem vale igual para todos
const st0 = s => ({ secs: s.sections, h: [], cp: {}, us: null });
const lay = (t, o) => { const secs = t.secs.map(({ u, ...c }) => ({ ...c, ...((o.u ? o.u.includes(c.id) : u) && { u: 1 }), lines: c.lines.map(l => poeL(l, o.l)) }));
  for (const { b, s: c } of o.add) if (!secs.some(x => x.id === c.id)) { const i = secs.findIndex(x => x.id === b); secs.splice(i < 0 ? secs.length : i, 0, c); }
  return { secs, h: [...t.h, ...(o.h || [])], cp: { ...t.cp, ...Object.fromEntries(Object.entries(o.l).filter(([k]) => k.includes('~'))) }, us: o.u || t.us }; };
const order = (secs, o, t = {}) => { const rm = new Set(o?.rm || []); if (!o?.q) return rm.size ? secs.filter(c => !rm.has(c.id)) : secs;
  const by = new Map(secs.map(c => [c.id, c])), out = []; for (const { i, c } of o.q) { const s = by.get(c || i); if (!s || rm.has(i)) continue; const { u, ...z } = s; out.push(c ? { ...z, id: i, of: c, ...(t.us?.includes(i) && { u: 1 }), lines: s.lines.map(l => poeL({ ...l, id: l.id + '~' + i }, t.cp || {})) } : s); }
  // parte que a ordem não conhece (introdução criada depois, por exemplo) fica antes da mesma vizinha; introdução vai para o começo
  const put = new Set(out.map(c => c.id)); for (let k = secs.length - 1; k >= 0; k--) { const c = secs[k]; if (put.has(c.id) || rm.has(c.id)) continue; const n = secs.slice(k + 1).find(x => put.has(x.id)); out.splice(/^intro/i.test(c.n) && !secs.slice(0, k).some(x => put.has(x.id)) ? 0 : n ? out.findIndex(x => x.id === n.id) : out.length, 0, c); put.add(c.id); }
  return out; };
const fin = (s, t, o) => { const ops = (o?.tt || []).filter(x => x.id && !x.lid && !x.lin), h = new Set(t.h), secs = order(t.secs, o, t).map(c => ops.reduce((c, x) => x.id === c.id || x.id === c.of ? muda(c, x) : c, c)); return { ...s, ...(h.size && { h: t.h }), sections: h.size ? secs.map(c => ({ ...c, lines: c.lines.filter(l => !h.has(l.id)) })).filter(c => c.lines.length || c.f === 2) : secs }; };
const withV = (s, v) => { s = est(s, v); const o = own(s, v); return o ? fin(s, lay(st0(s), o), o) : s; };
// no Voz, a letra é a da música, com as vozes da versão e sem as linhas que ela excluiu
const voices = (s, w) => w ? { ...s, sections: s.sections.map(c => ({ ...c, lines: c.lines.map(l => w[l.id] ? { ...l, who: w[l.id] } : l) })) } : s;
const cut = (s, v = vOf(s)) => cutO(s, rawV(s, v));
const cutO = (s, o) => { if (o?.tt) s = { ...s, sections: poeTT(s.sections, o.tt) }; return o ? fin(s, { secs: voices(s, o.w).sections, h: o.h || [], cp: Object.fromEntries(Object.entries(o.w || {}).filter(([k]) => k.includes('~')).map(([k, who]) => [k, { who }])) }, o) : s; };
// Editar trechos: aberto por um culto, mexe em vozes, ordem e partes só daquele culto. Pelo Banco só o editor entra, vale para todos e mexe também na letra
const lk = () => !boss() || !isNew && !!cid();
const vozOpen = (s, v) => lk() ? cut(s, v) : voices(s, rawV(s, v)?.w);
const seqOf = s => JSON.stringify(s.sections.map(c => [c.id, c.of || '']));
// o que a Voz guarda na versão: quem canta, a ordem das partes e as partes tiradas
const vocalOf = (d, now, open, was) => { const orig = new Map(linesOf(now).map(l => [l.id, l.who])), mine = new Map(linesOf(d).map(l => [l.id, l.who])), w = {};
  for (const [k, v] of mine) { const b = k.includes('~') ? mine.get(bare(k)) : orig.get(k); if (b && b !== v) w[k] = v; }
  if (seqOf(d) === seqOf(open)) return { w, q: was?.q, rm: was?.rm };
  const left = new Set(d.sections.map(c => c.id)), rm = [...new Set([...(was?.rm || []), ...open.sections.filter(c => !c.of && !left.has(c.id)).map(c => c.id)])], nat = now.sections.map(c => c.id).filter(k => left.has(k));
  return { w, rm, q: JSON.stringify(nat) === JSON.stringify(d.sections.map(c => c.id)) ? null : d.sections.map(c => ({ i: c.id, ...(c.of && { c: c.of }) })) }; };
// a letra mudou? (nome da parte, texto, linha ou parte nova); mover, repetir e tirar não contam
const newText = (d, open) => { const tx = c => JSON.stringify(c.lines.map(l => [bare(l.id), l.x])), was = new Map(open.sections.map(c => [c.id, tx(c)])), now = new Map(d.sections.map(c => [c.id, tx(c)])); return d.sections.some(c => tx(c) !== (c.of ? now.get(c.of) : was.get(c.id))); };
// repetição que vai para a música original vira parte de verdade, com as cifras de cada versão e instrumento
const solid = d => { for (const c of d.sections) if (c.of) { delete c.of; c.id = M.uid(); for (const l of c.lines) { const old = l.id, src = bare(old); l.id = M.uid(); for (const z of layersOf(d)) { const e = z.l[old] || z.l[src]; if (e) z.l[l.id] = clone(e); } for (const v of vals(d.vs)) if (v.w?.[src]) v.w[l.id] = v.w[src]; } } return d; };
const sig = l => JSON.stringify([l.ev, l.g || []]), linesOf = s => s.sections.flatMap(c => c.lines);
// a bateria parte da letra e das observações da Geral, sem acordes
const noChord = s => ({ ...s, sections: s.sections.map(c => ({ ...c, lines: c.lines.map(l => ({ ...l, g: [], ev: l.ev.filter(e => e.t || e.r && /^(Bateria|Banda toda)$/.test(e.r.i)) })) })) });
// aba do instrumento: Geral da versão + o que ele mudou na música (onde a versão não mexeu) + o que mudou dentro da versão
const stI = (s, v, i) => { s = est(s, v); const o = own(s, v), a = s.in?.[i], g = o ? lay(st0(s), o) : st0(s), t = i === 'bateria' ? { ...g, secs: noChord({ sections: g.secs }).sections, cp: Object.fromEntries(noChord({ sections: [{ lines: Object.entries(g.cp).map(([id, l]) => ({ id, ...l })) }] }).sections[0].lines.map(({ id, ...l }) => [id, l])) } : g; if (!a) return t;
  const was = new Map(linesOf(s).map(l => [l.id, sig(l)])), ok = new Set(g.secs.flatMap(c => c.lines).filter(l => was.get(l.id) === sig(l)).map(l => l.id)); return lay(t, { ...a, l: Object.fromEntries(Object.entries(a.l).filter(([k]) => ok.has(k))) }); };
const baseI = (s, v, i) => fin(est(s, v), stI(s, v, i), own(s, v));
const withI = (s, v, i) => { if (!i) return withV(s, v); s = est(s, v); const o = own(s, v), b = o?.in?.[i], t = stI(s, v, i); return fin(s, b ? lay(t, b) : t, o); };
// a repetição só guarda o que tiver de diferente da parte de origem; open = linhas que estavam na tela, para saber o que foi excluído
const twinSig = (d, base) => { const D = new Map(linesOf(d).map(l => [l.id, sig(l)])), B = new Map(linesOf(base).map(l => [l.id, sig(l)])); return k => { const b = B.get(k), s = B.get(bare(k)); return b && s && b !== s ? b : D.get(bare(k)) ?? s; }; };
const takeI = (d, base, open) => { const was = new Map(linesOf(base).map(l => [l.id, sig(l)])), ids = new Set(base.sections.map(c => c.id)), left = new Set(linesOf(d).map(l => l.id)), seen = new Set(linesOf(open).map(l => l.id)), tw = twinSig(d, base), uu = s => s.sections.filter(c => c.u && ids.has(c.id)).map(c => c.id), h = [...was.keys()].filter(k => !left.has(k) && seen.has(k)), sg = new Map(linesOf(d).map(l => [l.id, sig(l)])), o = { em: iso(new Date()), l: {}, add: [] };
  if (h.length) o.h = h; if (JSON.stringify(uu(d)) !== JSON.stringify(uu(base))) o.u = uu(d);
  d.sections.forEach((c, i) => { if (c.of || ids.has(c.id)) { const mudou = k => (c.of ? tw(k) : was.get(k)) !== sg.get(k); for (const l of c.lines) if (mudou(l.id) || maes(l.id).some(k => sg.has(k) && mudou(k))) o.l[l.id] = { ev: l.ev, g: l.g || [] }; } else if (c.lines.some(l => l.x.trim() || l.ev.length)) o.add.push({ b: d.sections.slice(i + 1).find(x => ids.has(x.id) && !x.of)?.id || '', s: c }); }); return clone(o); };
const nil = o => !Object.keys(o.l).length && !o.add.length && !o.h && !o.u;
const putIn = (v, i, o) => { const { in: x, ...z } = v, y = { ...x }; if (nil(o)) delete y[i]; else y[i] = o; return { ...z, ...(Object.keys(y).length && { in: y }) }; };
// sax: na edição, a cifra aparece no tom dele; ao salvar, o que mudou volta para o tom da banda
const shiftAll = (s, n) => { s = clone(s); s.orig ||= s.key; for (const c of s.sections) { const b = c.k || s.key, k = M.move(b, n); M.rekey({ key: b, sections: [c] }, k); if (c.k) c.k = k; } s.key = M.move(s.key, n); return s; };
const openI = (s, v) => { const o = withI(s, v, inst()); if (!sx()) return o; const z = shiftAll(o, sx()); for (const l of linesOf(z)) l.ev = l.ev.map(e => e.c ? { ...e, c: M.simple(e.c) } : e); return z; };
const backI = (d, now, v) => { if (!sx()) return clone(d); const con = new Map(linesOf(withI(now, v, inst())).map(l => [l.id, l])), seen = new Map(linesOf(openI(now, v)).map(l => [l.id, sig(l)])), o = shiftAll(d, 12 - sx()); o.key = now.key; const raw = new Map(linesOf(d).map(l => [l.id, sig(l)]));
  for (const l of linesOf(o)) if (con.has(l.id) && seen.get(l.id) === raw.get(l.id)) { l.ev = clone(con.get(l.id).ev); l.g = clone(con.get(l.id).g || []); } return o; };
const takeV = (d, base) => { const ids = new Set(base.sections.map(c => c.id)), tw = twinSig(d, base), sg = new Map(linesOf(d).map(l => [l.id, sig(l)])), v = { em: iso(new Date()), ...(d.h?.length && { h: d.h }), u: d.sections.filter(c => c.u).map(c => c.id), l: {}, add: [] };
  d.sections.forEach((c, i) => { if (c.of) { const mudou = k => tw(k) !== sg.get(k); for (const l of c.lines) if (mudou(l.id) || maes(l.id).some(k => sg.has(k) && mudou(k))) v.l[l.id] = { ev: l.ev, g: l.g || [] }; } else if (ids.has(c.id)) c.lines.forEach(l => v.l[l.id] = { ev: l.ev, g: l.g || [] }); else if (c.lines.some(l => l.x.trim() || l.ev.length)) v.add.push({ b: d.sections.slice(i + 1).find(x => ids.has(x.id))?.id || '', s: c }); });
  return clone(v); };
// cifra da Geral salva para todos a partir de uma versão com ordem própria: a música original fica na ordem dela
const unorder = (d, now, v) => { const o = own(now, v); if (!o?.q && !o?.rm) return d; const by = new Map(d.sections.map(c => [c.id, c])), rm = o.rm || []; d.sections = lay(st0(now), o).secs.map(c => by.get(c.id) || rm.includes(c.id) && now.sections.find(x => x.id === c.id)).filter(Boolean).map(clone); return d; };
// a letra mudou na original: as cifras de cada versão acompanham a palavra; linha apagada sai da versão
const syncV = (d, old) => { const was = new Map((old?.sections || []).flatMap(c => c.lines.map(l => [l.id, l.x]))), now = new Map(d.sections.flatMap(c => c.lines.map(l => [l.id, l.x])));
  const secs = new Set(d.sections.map(c => c.id));
  for (const v of vals(d.vs)) { if (v.w) { for (const k in v.w) if (!now.has(bare(k))) delete v.w[k]; if (!Object.keys(v.w).length) delete v.w; }
    const own = k => secs.has(k) || v.add.some(x => x.s.id === k); if (v.q && !(v.q = v.q.filter(x => own(x.c || x.i))).length) delete v.q; if (v.rm && !(v.rm = v.rm.filter(own)).length) delete v.rm; }
  for (const [v, more] of [...vals(d.in).map(v => [v, []]), ...vals(d.vs).flatMap(v => [[v, []], ...vals(v.in).map(z => [z, v.add.flatMap(x => x.s.lines.map(l => l.id))])])]) { const has = k => now.has(bare(k)) || more.includes(bare(k));
    if (v.h && !(v.h = v.h.filter(has)).length) delete v.h;
    for (const [k, l] of Object.entries(v.l)) { const b = bare(k); if (!has(k)) delete v.l[k]; else if (was.has(b) && now.has(b) && was.get(b) !== now.get(b)) { l.ev = M.reanchor(l.ev, was.get(b), now.get(b)); l.g = M.reanchor(l.g || [], was.get(b), now.get(b)); } } } };

const vOf = s => { const i = inCult(s); if (!i && pref.tab === 'cantores') return ''; const v = i ? i.v ?? i.m : my(s).v ?? my(s).m; return v === '*' ? i?.a ? v : i?.m && s.vs[i.m] ? i.m : '' : v && s.vs[v] ? v : ''; };
const view = s => draft ? s : withI(s, vOf(s), inst());
// as linhas das versões de uma parte, para mudar de tom junto com a original
const twin = (s, c) => ({ lines: layersOf(s).flatMap(v => { const ids = new Set(c.lines.map(l => l.id)); return Object.entries(v.l).filter(([k]) => ids.has(bare(k))).map(([, l]) => l); }) });

// ---------- telas ----------
const seg = (o, on, a) => `<div class="seg2">${o.map(([k, t]) => `<button data-a="${a}" data-v="${k}" aria-pressed="${on === k}">${t}</button>`).join('')}</div>`;
const top_ = () => { const small = cur() || form || cid();
  const tabs = onAp() || form || cid() && cur() && !draft || draft && !isNew ? '' : cur() ? seg([['cantores', 'Voz'], ['musicos', 'Instrumentista']], pref.tab, 'tab')
    : cid() ? seg([['lista', 'Músicas'], ['banco', 'Banco']], bank ? 'banco' : 'lista', 'side') : seg([['', fala('Cultos')], ['banco', 'Banco']], hash() === 'banco' ? 'banco' : '', 'nav');
  return `<header ${topoAttr(small)}><div class="in"><div class="brand">${marcaTopo()}</div>${tabs}${small || !window.LOUVOR?.sair ? '' : '<button class="cta" data-a="conta" aria-label="Menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>'}</div></header>`; };

const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// ---------- cultos ----------
// grade de partida; as mudanças feitas no app ficam em cultos/grade: v = grades por data de início (segunda-feira), off = cultos cancelados uma vez. w: dia da semana (0 = domingo)
const FIXED = [{ k: 'ter', w: 2, h: '20:00' }, { k: 'qui', w: 4, h: '20:00' }, { k: 'dom-m', w: 0, h: '09:00' }, { k: 'dom-n', w: 0, h: '19:30' }];
const DAYS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'], ISO = /^\d{4}-\d\d-\d\d$/;
let grade = { v: [], off: {} };
const iso = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
const at = c => { const [y, m, d] = c.d.split('-').map(Number), [h, i] = c.h.split(':').map(Number); return new Date(y, m - 1, d, h || 0, i || 0); };
const day = (c, long) => at(c).toLocaleDateString('pt-BR', long ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: '2-digit', month: '2-digit', year: 'numeric' });
const hour = c => c.h.replace(':00', 'h').replace(/^0/, '').replace(':', 'h');
const over = c => +at(c) + 3 * 36e5 < Date.now();
const noon = d => { const [y, m, n] = d.split('-').map(Number); return new Date(y, m - 1, n, 12); };
const plus = (d, n) => { const x = noon(d); x.setDate(x.getDate() + n); return iso(x); };
const monOf = d => plus(d, -((noon(d).getDay() + 6) % 7));
const cleanG = g => ({ v: (Array.isArray(g?.v) ? g.v : []).filter(x => ISO.test(x?.from) && Array.isArray(x.l)).map(x => ({ from: x.from, l: x.l.filter(f => f && typeof f.k === 'string' && DAYS[f.w] && /^\d\d:\d\d$/.test(f.h)).map(f => ({ k: f.k, w: +f.w, h: f.h })) })).sort((a, b) => a.from < b.from ? -1 : 1), off: { ...g?.off } });
const gridOn = (d, g = grade) => { const m = monOf(d); return g.v.filter(x => x.from <= m).at(-1)?.l || FIXED; };
// o nome sai do dia; domingo, ou dia com mais de um culto, leva também o período
const svc = (d, h, l = gridOn(d)) => { const w = noon(d).getDay(); return DAYS[w] + (!w || l.filter(f => f.w === w).length > 1 ? h < '12' ? ' manhã' : h < '18' ? ' tarde' : ' noite' : ''); };
const live = c => /-e-/.test(c.id) || !grade.off[c.id] && gridOn(c.id.slice(0, 10)).some(f => f.k === c.id.slice(11));
const cleanZ = z => { const w = Object.fromEntries(Object.entries(z.w || {}).filter(([, x]) => VO[x])); return { ...(Object.keys(w).length && { w }), ...cleanQ(z) }; };
const cleanC = d => ({ id: d.id, d: /^\d{4}-\d\d-\d\d$/.test(d.d) ? d.d : '2000-01-01', h: /^\d\d:\d\d$/.test(d.h) ? d.h : '00:00', o: /-e-/.test(d.id) || !ISO.test(d.d) ? String(d.o || fala('Culto')) : svc(d.d, String(d.h)), items: (Array.isArray(d.items) ? d.items : []).filter(i => i && typeof i.s === 'string').map(i => ({ s: i.s, ...(/^[A-G][#b]?m?$/.test(i.k) && { k: i.k }), ...(typeof i.m === 'string' && i.m && { m: i.m }), ...(typeof i.v === 'string' && { v: i.v }), ...(i.z && typeof i.z === 'object' && (z => Object.keys(z).length && { z })(cleanZ(i.z))), ...(i.a && typeof i.a === 'object' && { a: { ...cleanV(i.a, new Map()), k: KEY.test(i.a.k) ? i.a.k : '', x: { ...i.a.x } } }) })) });
const cult = c => cults.find(x => x.id === c) || (() => { const m = /^(\d{4}-\d\d-\d\d)-(.+)$/.exec(c) || [], f = m[1] && [gridOn(m[1]), ...grade.v.map(x => x.l), FIXED].flat().find(x => x.k === m[2]); return cleanC({ id: c, d: m[1], h: f?.h || '00:00' }); })();
// só a semana atual, de segunda a domingo; vira na segunda-feira às 00:30
const today = () => new Date(Date.now() - 30 * 6e4);
const semana = () => { const m = today(); m.setHours(12, 0, 0, 0); m.setDate(m.getDate() - (m.getDay() + 6) % 7);
  const on = i => { const d = new Date(m); d.setDate(d.getDate() + i); return d; }, a = iso(m), z = iso(on(6));
  return { a: on(0), z: on(6), fixed: gridOn(a).map(f => iso(on((f.w + 6) % 7)) + '-' + f.k).filter(c => !grade.off[c]).map(cult).sort((x, y) => at(x) - at(y)), extra: cults.filter(c => /-e-/.test(c.id) && c.d >= a && c.d <= z).sort((x, y) => at(x) - at(y)) }; };
const span = w => { const f = (d, o) => d.toLocaleDateString('pt-BR', o), L = { day: 'numeric', month: 'long' }; return (w.a.getMonth() === w.z.getMonth() ? w.a.getDate() : f(w.a, L)) + ' a ' + f(w.z, L); };
const usesOf = s => cults.filter(c => c.items.some(i => i.s === s.id) && live(c)).sort((a, b) => at(b) - at(a));
const titleOf = i => songs.find(s => s.id === i.s)?.title || 'Música apagada do banco';
// todos os cultos da semana num lugar só, pela data: o especial entra no meio dos fixos, com o mesmo card
const porOrdem = w => [...w.fixed, ...w.extra].sort((x, y) => at(x) - at(y));
const home = () => top_() + '<main class="in">' + (state === 'load' || state === 'ok' && !cultsOk ? fala('<p>Abrindo os cultos…</p>') : state === 'off' ? OFF : (() => {
  const w = week(), l = porOrdem(w), now = l.find(c => !over(c));
  return `<div class="wk">${convite(w)}<div class="cards">${l.map(c => `<button class="${c === now ? 'first' : over(c) ? 'done' : ''}" data-a="cult" data-v="c-${esc(c.id)}"><b>${esc(c.o)}</b><span>${at(c).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}, ${hour(c)}</span></button>`).join('')}</div>
<div class="small">${boss() ? fala('<button data-a="evt">+ Culto especial</button><button data-a="grade">Alterar grade</button>') : ''}</div></div>`; })()) + '</main>' + PE;
const cultView = c => { const w = swap && songs.find(s => s.id === swap);
  const head = `${fala(`<div class="bar"><div class="in"><div class="row"><button class="back" data-a="home" aria-label="Voltar para os cultos"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg></button><span class="g"></span></div></div></div>`)}`;
  if (state !== 'ok' || !cultsOk) return top_() + `<main class="in">${state === 'off' ? OFF : fala('<p>Abrindo o culto…</p>')}</main>`;
  if (bank) return top_() + head + `<main class="in"><p class="hint" style="margin-top:16px">${w ? `Trocando “${esc(w.title)}”. Toque na música que entra no lugar.` : `Toque numa música para colocar em: ${esc(c.o)}.`}</p>${w ? '<button data-a="noswap">Cancelar a troca</button>' : ''}${finder()}</main>`;
  const li = c.items.map((i, n) => { const s = songs.find(x => x.id === i.s);
    const txt = `<span><b>${esc(titleOf(i))}</b><span>${esc(s?.artist)}</span></span>`;
    return sorting ? `<li data-s="${esc(i.s)}"><button class="grip" data-n="${n}" aria-label="Mover ${esc(titleOf(i))}. Arraste, ou use as setas do teclado"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button><div class="go"><i>${n + 1}</i>${txt}</div><button class="bin" data-a="out" data-v="${esc(i.s)}" aria-label="Tirar ${esc(titleOf(i))}${fala(` deste culto"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg></button><button data-a="swap" data-v="`)}${esc(i.s)}">Trocar</button></li>`
      : `<li><button class="go" ${s ? `data-a="enter" data-v="c-${esc(c.id)}--${esc(s.id)}"` : 'disabled'}><i>${n + 1}</i>${txt}</button></li>`; }).join('');
  return top_() + head + `<main class="in song"><h2>${esc(c.o)}</h2><p class="meta">${/-e-/.test(c.id) ? day(c, true) : at(c).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}, ${hour(c)}</p>${sorting && li ? '<p class="hint">Pressione a música e arraste para a posição que quiser.</p>' : ''}${li ? `<ol class="set${sorting ? ' sorting' : ''}">${li}</ol>` : '<p>Nenhuma música escolhida ainda.</p>'}</main><div class="dock"><div class="in ${sorting ? 'col' : 'row'}">${li && !sorting ? '' : `<button class="${li ? '' : 'pri'}" data-a="side" data-v="banco">Adicionar do banco</button>`}${li ? `<button class="pri" data-a="sort">${sorting ? 'Pronto' : 'Organizar'}</button>` : ''}</div></div>`; };
const item = s => { const inC = cid(), has = inC && cult(inC).items.some(i => i.s === s.id), u = usesOf(s).filter(over);
  return `<button data-a="${inC ? 'put2' : 'open'}" data-v="${esc(s.id)}" ${has ? 'disabled' : ''}><i>${esc(s.orig || s.key)}</i><span><b>${esc(s.title)}</b><span>${esc(s.artist)}</span>${has || u.length ? `${s.artist ? '<br>' : ''}<span>${has ? fala('Já está neste culto') : `Último uso em ${day(u[0])}`}</span>` : ''}</span></button>`; };
// pelo ícone da tela de início, o celular abriria o site numa janela sem favoritos: x-safari- (iPhone) e intent: (Android) mandam para o navegador, onde fica o botão "Enviar para o app"
const web = (t, so) => { t = t.trim(); const u = x => encodeURIComponent(x), pwa = navigator.standalone === true, droid = /Android/.test(navigator.userAgent) && matchMedia('(display-mode: standalone)').matches, out = h => pwa ? 'x-safari-' + h : droid ? h.replace('https:', 'intent:') + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + u(h) + ';end' : h, L = (h, n, c) => `<a ${c ? `class="${c}" ` : ''}href="${out(h)}"${pwa || droid ? '' : ' target="_blank"'} rel="noopener">${n}</a>`;
  if (so) return L('https://www.google.com/search?q=' + u('letra da música ' + t), 'Concordo, buscar a letra', 'go1" data-a="letraok');
  return `${L('https://www.google.com/search?q=' + u('cifra ' + t), 'Buscar cifra', 'go1')}${window.LOUVOR?.recebe ? `<p class="hint">Abra o resultado e use o favorito “Enviar para o app”. <a class="lk" href="${out(new URL('enviar.html', location.href).href)}">Instalar o botão</a></p>` : ''}<div class="row">${L('https://www.youtube.com/results?search_query=' + u(t), 'Ouvir no YouTube')}</div><button class="so" data-a="letra" data-v="${esc(t)}">Não tem cifra? Buscar só a letra</button>`; };
const outside = () => !q.trim() ? '' : !boss() ? '<p class="hint">Só o editor cadastra músicas novas.</p>' : `<section class="web"><h2>Não está no banco?</h2><p>Busque “${esc(q)}” na internet.</p>${web(q)}<button class="pri" data-a="newq">Colar cifra</button></section>`;
const rows = () => {
  const f = songs.filter(s => norm(s.title + ' ' + s.artist + ' ' + s.sections.map(c => c.lines.map(l => l.x).join(' ')).join(' ')).includes(norm(q)));
  if (!f.length) return `<p>Nenhuma música com “${esc(q)}” no banco.</p>` + outside();
  return `<h2>${q ? 'Encontradas no banco' : 'Banco de músicas'}</h2>` + f.map(item).join('') + outside();
};
const OFF = '<div class="empty"><h2>Não consegui abrir as músicas</h2><p>Confira a internet e se entrou com a senha do grupo. Depois abra a página de novo.</p></div>';
const finder = () => !songs.length && !boss() ? '<div class="empty"><h2>Nenhuma música ainda</h2><p>As músicas aparecem aqui quando o editor cadastrar.</p></div>' : !songs.length ? '<div class="empty"><h2>Nenhuma música ainda</h2><p>Cole a cifra com a letra e o app separa as partes para você.</p><button class="pri" data-a="new">Adicionar música</button></div>'
  : `<div class="row find"><input id="q" type="search" placeholder="Nome ou trecho" aria-label="Buscar música" value="${esc(q)}">${boss() ? '<button class="pri" data-a="new">Nova música</button>' : ''}</div><div class="songs">${rows()}</div>`;
const list = () => top_() + '<main class="in">' + (state === 'load' ? '<p>Abrindo as músicas…</p>' : state === 'off' ? OFF : finder()) + '</main>';

const backParts = x => esc(x).replace(/\([^)]*\)/g, m => `<span class="pb${pref.me === 'back' ? ' me' : ''}">${m}</span>`);
const lyrics = s => `<div class="sheet voz ${pref.me ? 'hl' : ''}">` + s.sections.filter(c => c.lines.some(l => l.x) || c.f && c.n.trim() || c.vt && !extra(c.n) && !INI.test(c.n)).map((c, n, all) => mix(s, c, n, all[n - 1]) + `<section class="sec">${h3(c)}${c.lines.filter(l => l.x).map(l => `<p class="ln${pref.me && (l.who === pref.me || l.who === 'all') ? ' me' : ''}" data-ln="${esc(l.id)}">${backParts(l.x)}</p>`).join('')}</section>`).join('') + '</div>';

const clock = t => `${t / 60 | 0}:${String(Math.round(t) % 60).padStart(2, '0')}`;
// parte de medley: c.m = música de origem, c.k = tom da parte quando difere do tom da música
const baseOf = (s, c) => c.k || s.key;
const riff = (s, l, base, e, cls) => {
  const who = e.r.i ? ' ' + e.r.i.toLowerCase() : '';
  const n = steps(s) - capo(s) + tr(), k = M.move(base, n);
  let up = !sx() && e.r.k === 'tab' && e.r.x ? M.dist(e.r.key || base, k) : 0;
  const body = e.r.k === 'notas' ? M.notes(e.r.x, steps(s) + tr(), M.move(base, steps(s) + tr())) : e.r.x;
  const tip = up ? `<small>Escrito em ${esc(e.r.key || base)}. Neste tom, toque ${up <= 6 ? up + (up > 1 ? ' casas' : ' casa') + ' acima' : 12 - up + (up < 11 ? ' casas' : ' casa') + ' abaixo'}.</small>` : '';
  const a = e.r.a, now = M.move(base, steps(s) - (draft ? sx() : 0));
  const sound = !a ? '' : (a.key && M.dist(a.key, now) ? `<small>Áudio gravado em ${esc(a.key)}.</small><br>` : '') + (draft ? `Áudio: ${esc(a.name)} (${clock(a.t)})` : `<button data-a="play" data-v="${esc(a.id)}">Ouvir ${esc(a.name)} (${clock(a.t)})</button>`);
  const text = draft && ehTab(e.r) ? `<b>Tablatura</b> ${sound}` : `<b>${e.r.x ? 'Riff' + esc(who) + ':' : esc(e.r.i || (draft ? '' : 'Áudio'))}</b> ${e.r.x ? (/\n/.test(body) ? `<pre>${esc(body)}</pre>` : `<code>${esc(body)}</code>`) : ''}${tip}${sound}`;
  return `<span class="rf">${draft ? `<button class="riff mv${cls}" data-a="ev" data-l="${esc(l.id)}" data-e="${e.i}">${text}</button>` : `<span>${text}</span>`}</span>`;
};
// Posição: p = letra onde o acorde está preso; o = quantas larguras de letra ele anda dali para a frente, no vazio (entre palavras ou depois da frase).

const soTab = e => ehTab(e.r) && !e.r.a;
const chordLine = (s, l, base) => {
  const ed = !!draft, n = steps(s) - capo(s) + tr(), key = M.move(base, n), x = l.x, L = x.length;
  if (!ed && !l.ev.length && !l.g?.length) return x ? `<p class="ln lc" data-ln="${esc(l.id)}">${esc(x)}</p>` : '';
  const G = new Map((l.g || []).filter(v => v.p < L).map(v => [v.p, v.n])), mid = p => p > 0 && p < L && x[p] !== ' ' && x[p - 1] !== ' '; // no meio da palavra só há vazio se a pessoa abriu
  const its = l.ev.map((e, i) => { const p = Math.min(e.p, L); return { ...e, i, p, o: mid(p) && !G.has(p) ? 0 : e.o || 0 }; });
  if (ed) for (let i = its.length; i--;) if (soTab(its[i])) its.splice(i, 1); // na edição a tablatura é um card só por bloco
  its.sort((a, b) => a.p - b.p || a.o - b.o || a.i - b.i);
  // simplificado: acordes diferentes que viram o mesmo (G e G/B) aparecem uma vez só
  if (!ed && easy()) { let was = null; for (let k = 0; k < its.length; k++) { const e = its[k]; if (!e.c) continue; const c = M.simple(e.c); if (was && was.s === c && was.c !== e.c) { was.c = e.c; its.splice(k--, 1); continue; } was = { s: c, c: e.c }; its[k] = { ...e, c }; } }
  const chip = e => { const on = pn?.l === l.id && e.i === (pn.tab === 'ob' ? pn.t : pn.e) ? ' on' : ''; if (e.r) return riff(s, l, base, e, on); const cn = e.c && M.chord(e.c, n, key), t = e.c ? `<b${!ed && pref.dic && !sx() ? ` role="button" tabindex="0" class="dc" data-a="chd" data-v="${esc(cn)}" data-k="${esc(M.chord(e.c, steps(s), M.move(base, steps(s))))}"` : ''}>${esc(cn)}</b>` : `<em>${esc(e.t)}</em>`;
    return ed ? `<button class="mv${on}" data-a="ev" data-l="${esc(l.id)}" data-e="${e.i}">${t}</button>` : t; };
  const lane = (es, gap) => gap ? es.map((e, k) => `${!k && e.o ? `<i style="width:${e.o}ch"></i>` : ''}<span style="${es[k + 1]?.o > e.o ? `${x.trim() ? '' : 'min-'}width:${es[k + 1].o - e.o}ch` : ''}">${chip(e)}</span>`).join('') : es.map(chip).join('');
  const cell = (es, gap) => { const c = es.filter(e => e.c), t = es.filter(e => !e.c); return `<span class="c${gap ? '' : ' free'}">${lane(c, gap)}</span>${t.length ? `<span class="n${ed && !gap ? ' solo' : ''}">${lane(t, gap)}</span>` : ''}`; };
  const here = p => p < L ? its.filter(e => e.p === p && !e.o) : [], sel1 = p => pn?.l === l.id && pn.p === p;
  const hole = (p, es) => `<span class="s gap${G.has(p) ? ' wide0' : ''}" data-g="${p}"${ed && p === L && x.trim() && !es.length ? ' data-livre' : ''}${p === L && x.trim() ? ' data-fim' : ''}${G.has(p) ? ` style="width:${G.get(p)}ch"` : ''}>${cell(es, true)}${p === L ? ed ? `<button class="end${sel1(p) ? ' on' : ''}" data-a="at" data-l="${esc(l.id)}" data-p="${L}" aria-label="Adicionar depois da letra">+</button>` : x ? '<span></span>' : '' : '<span> </span>'}</span>`;
  const cuts = new Set(its.filter(e => !e.o).map(e => e.p)); if (ed) M.syllables(x).forEach(p => cuts.add(p));
  const seg = (a, b) => { const t = esc(x.slice(a, b)); return `<span class="s">${cell(here(a))}${ed ? `<button class="${sel1(a) && !pn.o ? 'on' : ''}" data-a="at" data-l="${esc(l.id)}" data-p="${a}">${t}</button>` : `<span>${t}</span>`}</span>`; };
  const holes = [...new Set([...its.filter(e => e.o && e.p < L).map(e => e.p), ...G.keys()])]; let out = '';
  let ult = ''; for (const w of x.matchAll(/^\s+|\S+\s*/g)) { out += ult; ult = ''; const a = w.index, b = a + w[0].length, at = [a, ...holes.filter(p => p > a && p < b).sort((i, j) => i - j)]; let q = '';
    at.forEach((g, k) => { const z = at[k + 1] ?? b, gap = holes.includes(g) ? hole(g, its.filter(e => e.p === g && e.o)) : ''; if (k) q += gap; else ult += gap;
      const c = [g, ...[...cuts].filter(p => p > g && p < z).sort((i, j) => i - j), z]; q += `<span class="w" data-w="${g}">${c.slice(0, -1).map((p, i) => seg(p, c[i + 1])).join('')}</span>`; });
    ult += at.length > 1 ? `<span class="wg">${q}</span>` : q; }
  // acorde depois do fim da letra fica preso à última palavra: sem lugar na linha, os dois descem juntos e o acorde nunca volta para cima da letra
  const end = its.filter(e => e.p === L), fim = ed || end.length ? hole(L, end) : ''; out += end.length && ult ? `<span class="wf">${ult}${fim}</span>` : ult + fim;
  return `<div class="cl${x.trim() ? '' : ' so'}${hit === l.id ? ' hit' : ''}" data-line="${esc(l.id)}">${out}${ed && l.ev.some(e => e.c) ? '<button class="grab" data-a="ponto" aria-label="Linha de acordes: toque para copiar, segure para mover"><i></i></button>' : ''}${ed && !x.trim() ? `<button class="nln" data-a="linha" data-l="${esc(l.id)}">Nova linha</button>` : ''}</div>`;
};
// zoom da edição: zm muda o tamanho da letra, das cifras e a largura da folha juntos, para a linha quebrar no mesmo lugar da leitura; acima de 1, a folha anda para os lados
let zm = 1, pz = null;
const fine = () => matchMedia('(hover:hover) and (pointer:fine)').matches, HOWTO = () => fine() ? 'Clique e arraste para mover' : 'Segure meio segundo e arraste para mover';
const zCss = () => `--z:${zm};--fs:${pref.fs * zm}px;width:${zm * 100}%`;
const asRow = x => [...x.matchAll(/\S+/g)].map(m => { const c = M.bare(m[0]); return c ? { p: m.index, c } : { p: m.index, t: m[0] }; });
const doubt = l => { if (!draft) return ''; if (!l.x) return isNew && l.ev.some(e => e.c) ? `<button class="plain fx" data-a="tolyric" data-l="${esc(l.id)}">É letra</button>` : ''; if (l.ev.some(e => e.c)) return ''; const t = asRow(l.x), c = t.filter(e => e.c); return c.length > 1 && c.length * 2 >= t.length || c.some(e => !/^(A|E|Em)$/.test(e.c)) ? `<button class="plain fx" data-a="tochord" data-l="${esc(l.id)}">É cifra</button>` : ''; };
const mix = (s, c, i, prev, btn) => !c.m || c.m === prev?.m ? '' : `<div class="mix"><div><b>${esc(c.m)}</b><small>Tom ${esc(M.move(baseOf(s, c), steps(s) + tr()))}</small></div>${btn && i ? `<button class="sm" data-a="medkey" data-s="${esc(c.of || c.id)}">Mudar tom daqui</button>` : ''}</div>`;
const linha1 = (s, c, l) => (l.v > 1 ? chordLine(s, l, baseOf(s, c)).replace(/<\/div>$/, vezes(l.v) + '</div>') : chordLine(s, l, baseOf(s, c))) + doubt(l);
const volta = (s, c) => (c.u && (f => f ? `<button class="plain fx" data-a="relink" data-s="${esc(c.id)}">Voltar a seguir ${f.S.n === c.n ? 'o primeiro' : '“' + esc(secName(f.S, s.sections)) + '”'}</button>` : '')(leader(draft, c))) || '';
const chords = s => `<div class="zb${draft && zm > 1 ? ' zi' : ''}"><div class="sheet ${draft ? 'ed' : ''}${drum() ? ' bat' : ''}${sx() && pref.sxc || semC() ? ' noc' : ''}${noO() ? ' noo' : ''}" ${draft ? `style="${zCss()}"` : ''}>` + (draft
  ? blocos(s).map((b, i, all) => maisP(b) + mix(s, b.segs[0].c, i, all[i - 1]?.segs.at(-1).c, false) + `<section class="sec">${etiq(b)}${nomesDe(b)}${cardTab(b)}${(so => b.segs.map(g => volta(s, g.c) + g.c.lines.slice(g.a + (g.par ? 1 : 0), g.z).filter(l => !so.has(l.id) && (!vaziaQ(l) || isNew || nasceu(l))).map(l => linha1(s, g.c, l)).join('')).join(''))(soTabs(b))}</section>`).join('') + maisP()
  : s.sections.map((c, i) => mix(s, c, i, s.sections[i - 1], boss()) + `<section class="sec">${h3(c)}${c.lines.map(l => linha1(s, c, l)).join('')}</section>`).join('')) + '</div></div>';

// Editar letra mostra só letra: linha sem letra e parte só instrumental ficam guardadas, fora da tela. typed2 = linhas mexidas aqui, que não somem se a pessoa apagar o texto
let typed2 = new Set();
const mute1 = l => !l.x.trim() && (l.ev.length > 0 || vaziaQ(l)) && !typed2.has(l.id), sung = c => !c.lines.length || c.lines.some(l => !mute1(l));
// duas abas na mesma edição: Frases (linha a linha) e Blocos (partes inteiras: ordem, repetir, tirar, voz)
let blk = false;
const shown = s => s.sections.filter(lk() ? c => c.f || c.lines.some(l => l.x.trim()) : c => c.f || sung(c));
const litLines = c => c.lines.filter(l => lk() ? l.x.trim() : !mute1(l)), secVo = c => { const w = new Set(litLines(c).map(l => l.who)); return w.size > 1 ? '' : [...w][0] || 'all'; };
const phrases = s => shown(s).map(c => maisP(c) + `<section class="sec" data-sec="${esc(c.id)}">${etiq(parteV(c))}${nomesDe(parteV(c))}${litLines(c).map(l => `<div class="el" data-ln="${esc(l.id)}"><button class="${l.who}" data-a="who" data-l="${esc(l.id)}" aria-label="Quem canta: ${VO[l.who]}. Toque para trocar">${SHORT[l.who]}</button>${lk() ? `<span class="lt">${esc(l.x)}</span>` : `<input id="l-${esc(l.id)}" data-i="line" data-l="${esc(l.id)}" value="${esc(l.x)}" aria-label="Linha da letra" autocomplete="off">`}</div>`).join('')}${lk() ? '' : `<div class="row"><button data-a="lineadd" data-s="${esc(c.id)}">Nova linha</button></div>`}</section>`).join('')
  + maisP();
const blocksEd = s => `<ol class="set sorting blk">${shown(s).map((c, n, all) => { const w = secVo(c); return `<li data-s="${esc(c.id)}" data-sec="${esc(c.id)}"><button class="grip" data-n="${n}" aria-label="Mover ${esc(secName(c, s.sections))}. Arraste, ou use as setas do teclado"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button><div class="go"><span><b>${esc(secName(c, s.sections))}</b><small>${esc(c.lines.find(l => l.x.trim())?.x || 'Sem letra')}</small></span></div><button class="vz ${w}" data-a="secwho" data-s="${esc(c.id)}" aria-label="Quem canta ${esc(secName(c, s.sections))}: ${w ? VO[w] : 'vozes diferentes'}. Toque para trocar a parte toda">${w ? SHORT[w] : 'Misto'}</button><button class="bin end" data-a="secdup" data-s="${esc(c.id)}" aria-label="Repetir ${esc(secName(c, s.sections))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 9h11v11H9zM5 15H4V4h11v1"/></svg></button><button class="bin end" data-a="secdel" data-s="${esc(c.id)}" aria-label="Tirar ${esc(secName(c, s.sections))}" ${all.length < 2 ? 'disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg></button></li>`; }).join('')}</ol>${lk() ? '' : '<button data-a="secadd">Adicionar parte</button>'}`;
const lyricEd = s => blk ? blocksEd(s) : phrases(s);

const nameOf = m => m === '*' ? fala('Só neste culto') : mins.find(x => x.id === m)?.n || '';
// ministro escolhido: no culto, o do culto; no banco, o que a pessoa escolheu no aparelho dela
const minOf = s => cid() ? inCult(s)?.m : my(s).m;
const minBar = s => { const i = inCult(s);
  if (pref.tab !== 'musicos') return ''; const vb = Object.keys(s.vs).length || i?.a ? `<div class="whob"><small>Versão</small><button class="who1 ver" data-a="ver">${vOf(s) ? esc(nameOf(vOf(s)) || 'Sem nome') : 'Original'}</button></div>` : '';
  return `${fala(`<div class="whos"><div class="whob"><small>Escolher ministro</small><button class="who1" data-a="minask">`)}${esc(nameOf(minOf(s))) || 'Selecionar'}</button></div>${pref.tab === 'musicos' ? `<div class="whob"><small>Instrumento</small><button class="who1 ver" data-a="ins">${esc(instName())}</button></div>` : ''}${vb}${pref.tab === 'musicos' && !drum() && !sx() && !semC() ? `<div class="whob"><small>Cifra</small><div class="sg">${[['', 'Avançado'], ['1', 'Simplificado']].map(([v, t]) => `<button data-a="sim" data-v="${v}" aria-pressed="${!!v === !!pref.sim}">${t}</button>`).join('')}</div></div>` : ''}</div>`; };
const walk = s => { if (!cid()) return ''; const c = cult(cid()), a = c.items.filter(i => songs.some(x => x.id === i.s)), n = a.findIndex(i => i.s === s.id); if (n < 0) return '';
  const b = (i, t) => `<button class="pri" ${i ? `data-a="open" data-v="c-${esc(c.id)}--${esc(i.s)}" aria-label="${t}: ${esc(titleOf(i))}"` : 'disabled'}>${t}</button>`;
  return `<div class="dock"><div class="in row walk">${b(a[n - 1], 'Anterior')}${b(a[n + 1], 'Próxima')}</div></div>`; };
const song = s => {
  const mus = pref.tab === 'musicos', n = steps(s), k = M.move(s.key, n), cp = capo(s), chip_ = !draft && (!mus || drum()), le = !mus && !boss() && !cid(), sax = !draft && sx(), wd = drum() ? 'Editar marcações' : semC() ? 'Editar' : 'Editar cifras';
  const bar = draft
    ? `<div class="row"><button class="back" data-a="cancel" aria-label="Sair da edição"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg></button><b class="g ttl">${isNew ? 'Música nova' : mus && inst() ? 'Editar ' + esc(instName().toLowerCase()) : mus ? dv === '*' ? fala('Só neste culto') : dv ? 'Versão de ' + esc(nameOf(dv) || fala('outro ministro')) : wd : 'Editar trechos'}</b>${mus || !lk() ? '<button data-a="more">Mais</button>' : ''}</div>${mus ? '' : `<div class="sg abas">${[['', 'Frases'], ['1', 'Blocos']].map(([v, n]) => `<button data-a="blk" data-v="${v}" aria-pressed="${!!v === blk}">${n}</button>`).join('')}</div>`}`
    : `<div class="row"><button class="back" data-a="home" aria-label="Voltar para a lista"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg></button><span class="g"></span>${chip_ ? `<span class="key tomv" aria-label="Tom ${k}"><small>Tom</small>${k}</span>` : ''}${sax ? `<span class="key tomv" aria-label="Banda em ${k}"><small>Banda</small>${k}</span><span class="key tomv on" aria-label="${instName()} em ${M.move(k, sax)}"><small>${saxOf()[0]}</small>${M.move(k, sax)}</span>` : mus && drum() ? '' : mus
      ? `<button data-a="tone" data-v="-1" aria-label="Baixar meio tom">−</button><button class="key" data-a="keys" aria-label="Tom ${k}. Escolher outro"><small>Tom</small>${k}</button><button data-a="tone" data-v="1" aria-label="Subir meio tom">+</button><button data-a="capo" data-on="${!!cp}">Capo${cp ? ' ' + cp : ''}</button>`
      : ['min', 'back'].map(v => `<button data-a="me" data-v="${v}" data-on="${pref.me === v}" aria-pressed="${pref.me === v}">${SHORT[v]}</button>`).join('')}<button data-a="fs" aria-label="Mudar tamanho da letra">Aa</button><button data-a="roll" data-on="${!!scrolling}">${scrolling ? 'Parar' : 'Rolar'}</button></div>${sp ? spd() : ''}`;
  const or = s.orig || s.key, info = [s.artist, s.bpm && s.bpm + ' bpm', s.time, 'Tom original ' + or, !mus && !chip_ && k !== or && 'Hoje em ' + k, draft && mus && k !== or && 'Cifras em ' + k, mus && cp && `Capo ${cp}, formas de ${M.move(s.key, n - cp)}`].filter(Boolean).map(esc).join(' · ');
  const hint = !draft ? '' : `<p class="hint">${mus ? isNew ? 'Toque no “+” ao lado do nome para mudar ou excluir a parte. Se uma linha saiu trocada, toque em “É cifra” ou “É letra”.' : drum() ? 'Toque na letra para colocar uma marcação. ' + HOWTO() + '.' : (inst() ? `Vale só para a aba ${esc(instName())}; o resto segue a Geral. ` : '') + 'Toque para mudar. ' + HOWTO() + '; no ponto azul, toque para copiar a linha ou segure para mover. Abaixe a cifra entre duas letras para abrir a palavra. ' + (fine() ? 'Ctrl + roda do mouse dá zoom.' : 'Use dois dedos para o zoom.') + (inCult(s)?.z ? fala(' As vozes mudaram esta música neste culto; aqui aparece a versão da banda, e o que elas mudaram volta depois de salvar.') : '') : blk ? 'Segure e arraste para mudar a ordem, que muda também para os músicos. Toque na voz para trocar a parte inteira.' + (lk() ? fala(' Vale só neste culto.') : '') : fala('Toque no nome da voz para trocar entre Ministro, Back e Todos.') + (lk() ? fala(' Vale só neste culto.') + (boss() ? ' Para corrigir a letra, abra a música pelo Banco.' : '') :  ' O que ficar entre parênteses numa linha aparece como back vocal.')}</p>`;
  return top_() + `<div class="bar"><div class="in">${bar}${draft || le ? '' : `<button class="fe" data-a="fe" tabindex="-1"><span>${mus ? wd : 'Editar letra'}</span></button>`}</div></div><main class="in song" style="--fs:${pref.fs}px"><h2>${esc(s.title)}</h2><p class="meta">${info}</p>${draft ? '' : minBar(s)}${hint}${draft && mus && sx() ? `<div class="chk">${[['c', 'Cifras', !pref.sxc], ['o', 'Observações', !pref.sxo]].map(([v, n, on]) => `<label><input type="checkbox" data-a="saxf" data-v="${v}" ${on ? 'checked' : ''}>${n}</label>`).join('')}</div>` : ''}${mus ? draft ? chords(view(s)) : cifra(s) : draft ? lyricEd(s) : lyrics(semTab(cut(s)))}${draft ? '' : `<div class="row"><button class="sm" id="ed0" data-a="${mus ? 'edit' : le ? 'mednew' : 'editask'}">${mus ? wd : le ? 'Criar medley' : 'Editar letra'}</button>${mus ? `${sax || drum() || semC() ? '' : `<button class="sm" data-a="dic" data-on="${!!pref.dic}" aria-pressed="${!!pref.dic}">Ver acordes</button>`}<button class="sm" data-a="apoio">Apoio</button>` : ''}${cid() ? '' : fala('<span class="g"></span><button class="pri" data-a="use">Usar em culto</button>')}</div>`}</main>`
    + (draft ? `<div class="dock">${mus && (pn || cop) ? panel() : ''}<div class="in row"><button data-a="undo" ${hist.length ? '' : 'disabled'}>Desfazer</button><button class="pri sv" data-a="save">Salvar</button></div></div>` : walk(s) + MIC());
};
// ---------- apoio ----------
// material geral da música, que só o editor anexa, em materiais/{idDaMusica}: ord = partes na ordem da música; it = [{id, i: instrumento (só nos antigos), g: parte, k: 'tab'|'foto'|'audio', n: nome, key, x | a:{id,n,m,t,name,em}}]
const KIND = { tab: 'Tablatura', foto: 'Foto', audio: 'Áudio' };
let mats = new Map(), apEd = false, apF = null, apY = 0;
const onAp = () => /\/apoio$/.test(hash()) && !draft && !form && pref.tab === 'musicos' && !!cur();
const cleanM = d => ({ ord: (Array.isArray(d?.ord) ? d.ord : []).map(String), it: (Array.isArray(d?.it) ? d.it : []).filter(x => x?.id && KIND[x.k] && (x.k === 'tab' || x.a?.id)) });
const mat = sid => mats.get(sid) || { ord: [], it: [] };
const partNames = s => { const own = [...new Set(s.sections.map(c => c.n.trim()).filter(Boolean))], has = r => own.some(n => r.test(n)); return [...(has(/^intro/i) ? [] : ['Introdução']), ...own, ...[['Riff', /^riff/i], ['Interlúdio', /^interl/i], ['Solo', /^solo/i], ['Ponte', /^ponte/i], ['Final', /^final/i]].filter(([, r]) => !has(r)).map(([n]) => n)]; };
const placeG = (d, s, g) => { if (d.ord.includes(g)) return; const L = partNames(s), r = n => { const i = L.indexOf(n); return i < 0 ? L.length - 1.5 : i; }, i = d.ord.findIndex(n => r(n) > r(g)); d.ord.splice(i < 0 ? d.ord.length : i, 0, g); };
const matGroups = d => { const it = d.it, g = [...new Set(it.map(x => x.g))].sort((a, b) => d.ord.indexOf(a) - d.ord.indexOf(b)); return g.map(n => ({ n, it: it.filter(x => x.g === n) })); };
const BIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>';
const matItem = (s, x) => { const now = M.move(s.key, steps(s)), up = x.k === 'tab' && KEY.test(x.key) ? casasDe(M.dist(x.key, now)) : 0, ko = 'ap:' + x.id, orig = tabOp === ko, tp = up ? transp(x.x, orig ? 0 : up).partes : [], foi = tp.some(p => p.tab), nm = x.n || (x.k === 'audio' ? x.a.name : '');
  return `<div class="mi">${nm || INST[x.i] ? `<b>${esc([INST[x.i], nm].filter(Boolean).join(': '))}</b>` : ''}${foi ? `<div class="tbop">${btOrig(ko)}</div><small>${orig ? `Como foi escrita, em ${esc(x.key)}. A música está em ${esc(now)}` : `Escrita em ${esc(x.key)}, mostrada em ${esc(now)}`}</small>${tabAviso(tp)}${tp.some(p => p.ruim) ? '<small>Trecho incompleto: ficou como foi escrito</small>' : ''}` : KEY.test(x.key) && x.key !== now ? `<small>Material no tom ${esc(x.key)}; a música está em ${esc(now)}</small>` : ''}${x.k === 'tab' ? foi ? tp.map(p => p.tab ? tabPre(p) : `<pre>${esc(p.ls.join('\n'))}</pre>`).join('') : `<pre tabindex="0">${esc(x.x)}</pre>` : x.k === 'foto' ? `<button class="fot" data-a="apbig" data-v="${esc(x.id)}" style="aspect-ratio:${+x.a.w || 4}/${+x.a.h || 3}" aria-label="Ampliar foto"><img data-ph="${esc(x.id)}" alt="${esc(x.n || 'Foto de ' + x.g)}"></button>` : `<button class="pri" data-a="play" data-v="${esc(x.a.id)}">Ouvir (${clock(x.a.t)})</button>`}${apEd ? `<div class="row nw"><button class="sm" data-a="apedit" data-v="${esc(x.id)}">Editar</button><button class="bin" data-a="apdel" data-v="${esc(x.id)}" aria-label="Apagar">${BIN}</button></div>` : ''}</div>`; };
// cada pedaço ocupa até 240 KB no banco, que tem 100 MB
const used = () => { let n = 0; for (const s of songs) for (const a of audios(s).values()) n += a.n; for (const d of mats.values()) for (const x of d.it) n += x.a?.n || 0; return Math.ceil(n * .24); };
const apoio = s => { const G = matGroups(mat(s.id)), bar = t => top_() + `<div class="bar"><div class="in row"><button class="back" data-a="home" aria-label="Voltar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg></button><b class="g ttl">${t}</b></div></div>`;
  return bar('Apoio') + `<main class="in song apm"><h2>${esc(s.title)}</h2><p class="meta">Material de consulta para todos</p>${G.map((g, n) => `<section class="sec"><div class="gh"><h3>${esc(g.n)}</h3>${apEd && n ? `<button class="sm" data-a="apup" data-v="${esc(g.n)}">Subir</button>` : ''}</div>${g.it.map(x => matItem(s, x)).join('')}</section>`).join('') || '<p>Nenhum material nesta música ainda.</p>'}${apEd ? `<p class="meta">Fotos e áudios do app: ${used()} de 100 MB</p>` : ''}</main>${!boss() ? '' : `<div class="dock"><div class="in row">${G.length ? `<button data-a="aped" data-on="${apEd}">${apEd ? 'Pronto' : 'Editar'}</button>` : ''}<button class="pri" data-a="apadd">Adicionar</button></div></div>`}`; };
const photos = () => { for (const im of document.querySelectorAll('img[data-ph]:not([src])')) { const x = mat(id()).it.find(x => x.id === im.dataset.ph); if (x && db) Sound.url(db, x.a).then(u => im.src = u).catch(() => { im.alt = 'Não consegui abrir a foto. Veja a internet.'; }); } };
const putMat = async (sid, fn) => { const ref = db.doc('materiais/' + sid), d = cleanM(clone((await ref.get()).data() || {})); fn(d); d.ord = d.ord.filter(g => d.it.some(x => x.g === g)); if (d.it.length) await ref.set(d); else await ref.delete(); mats.set(sid, d); render(); };
const dropMat = async sid => { const ref = db.doc('materiais/' + sid), d = (await ref.get()).data(); if (!d) return; for (const x of d.it || []) if (x.a) await Sound.drop(db, x.a).catch(() => {}); await ref.delete(); mats.delete(sid); };
const apForm = () => { const f = apF, s = cur(), L = partNames(s), other = f.g === '*'; for (const n of mat(s.id).ord) if (!L.includes(n)) L.push(n);
  open_(`<h3>${f.id ? 'Editar material' : 'Adicionar ao Apoio'}</h3><label>Parte da música<select id="ap-g">${L.map(n => `<option ${n === f.g ? 'selected' : ''}>${esc(n)}</option>`).join('')}<option value="*" ${other ? 'selected' : ''}>Outro nome</option></select></label>${other ? `<label>Nome da parte<input id="ap-gn" value="${esc(f.gn || '')}" placeholder="Ex.: Riff do pré-refrão"></label>` : ''}<label>Título, se quiser<input id="ap-n" value="${esc(f.n || '')}"></label><label>Tom deste material<select id="ap-key">${[...M.MAJ, ...M.MIN].map(k => `<option ${k === f.key ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
${f.id ? '' : `<div class="sg3">${Object.entries(KIND).map(([k, n]) => `<button data-a="apk" data-v="${k}" data-on="${f.k === k}" aria-pressed="${f.k === k}">${n}</button>`).join('')}</div>`}<div id="ap-b">${f.busy ? `<p role="status">${esc(f.busy)}</p>` : f.k === 'tab' ? `<label>Tablatura ou notas<textarea id="ap-x" rows="8" spellcheck="false" autocapitalize="off" autocorrect="off">${esc(f.x || '')}</textarea></label>` : f.id ? '' : `<label class="fbtn pri">${f.k === 'foto' ? 'Escolher foto' : 'Escolher áudio'}<input id="ap-f" type="file" accept="${f.k === 'foto' ? 'image/*' : 'audio/*,video/mp4,.m4a,.mp3,.wav,.aac'}"></label>${f.k === 'audio' ? '<p>Até 2 minutos.</p>' : ''}`}</div>
<div class="row mt"><button data-a="shut">Voltar</button>${!f.busy && f.k === 'tab' && !f.id && true ? '<button data-a="apmod">Usar modelo</button>' : ''}${!f.busy && (f.k === 'tab' || f.id) ? '<button class="pri g" data-a="apok">Salvar</button>' : ''}</div>`); };
const apRead = () => { const f = apF, v = q => $(q)?.value; f.g = v('#ap-g') ?? f.g; f.gn = v('#ap-gn') ?? f.gn; f.n = (v('#ap-n') ?? f.n ?? '').trim(); f.key = v('#ap-key') ?? f.key; f.x = v('#ap-x') ?? f.x; const g = (f.g === '*' ? f.gn || '' : f.g).trim().slice(0, 60); return { ...(f.i && { i: f.i }), g, k: f.k, n: f.n.slice(0, 80), key: f.key }; };
const apFile = async file => { const f = apF, s = cur(), o = apRead(); if (!o.g) return toast('Escreva o nome da parte'); if (!db) return toast('Sem conexão com as músicas salvas.'); if (file.size > 60e6) return toast('Arquivo grande demais. Use um menor.');
  const say = t => { f.busy = t; if (apF === f && dlg.open) apForm(); }, foto = f.k === 'foto'; say(foto ? 'Preparando a foto…' : 'Preparando o áudio…');
  let e; try { e = await (foto ? Sound.photo(file) : Sound.encode(file)); } catch { say(''); return toast(foto ? 'Não consegui abrir essa foto.' : 'Não consegui abrir esse áudio. Tente m4a, mp3 ou wav.'); }
  say('Guardando…'); let a = null;
  try { const k = 'a-' + M.uid() + M.uid(), n = await Sound.save(db, e.blob, k); a = { id: k, n, em: iso(new Date()), ...(foto ? { m: 'image/jpeg', w: e.w, h: e.h } : { t: e.t, name: file.name.replace(/\.[^.]+$/, '').slice(0, 60) || 'Áudio' }) };
    await putMat(s.id, d => { d.it.push({ id: 'i-' + M.uid(), ...o, a }); placeG(d, s, o.g); }); if (apF === f) { apF = null; shut(); } toast(e.cut ? 'Guardado, só os 2 primeiros minutos' : foto ? 'Foto guardada' : 'Áudio guardado');
  } catch (x) { if (a) Sound.drop(db, a).catch(() => {}); say(''); toast(x?.code === 'quota_exceeded' ? 'O espaço do app encheu. Apague algum áudio ou foto antes.' : NOPE); } };
// pé da tela inicial, igual em todos os perfis: autoria e a entrada de "Descobrir o tom"
const PE = '<footer class="base"><p class="dev"><small>Desenvolvedor</small><b>Josué Soares</b><span><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5.2"/><circle cx="12" cy="12" r="4.2"/><path d="M17.2 6.8h.01"/></svg>@omusi.co</span></p></footer>';
// ---------- descobrir o tom ----------
// O microfone só aparece na música aberta pelo Banco (Josue, 31/12), nas duas abas; no culto e na edição, não. Não mexe na música nem no tom dela. No alto mostra o nome; ao rolar fica só o círculo.
const MIC = () => draft || cid() ? '' : `<button class="voce${scrollY > 40 ? ' so' : ''}" data-a="tom" aria-label="Descubra o seu tom"><i><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5M8.5 21.5h7"/></svg></i><span>Descubra o seu tom</span></button>`;
addEventListener('scroll', () => $('.voce')?.classList.toggle('so', scrollY > 40), { passive: true });
// Só informa, não salva nada (nem o áudio). O cálculo está em audio.js; aqui ficam a tela e os três graus. tm = {st: ''|'mic'|'le'|'ok', r, on, msg, v}
// Ao vivo só no site: dentro do Claude o microfone não é liberado, e fica o arquivo gravado.
const NOTAS = ['Dó', 'Ré bemol', 'Ré', 'Mi bemol', 'Mi', 'Fá', 'Fá sustenido', 'Sol', 'Lá bemol', 'Lá', 'Si bemol', 'Si'], NOTAC = ['Dó', 'Dó#', 'Ré', 'Mi♭', 'Mi', 'Fá', 'Fá#', 'Sol', 'Lá♭', 'Lá', 'Si♭', 'Si'], tomN = n => NOTAS[n] + ' maior';
let tm = null;
const aoVivo = () => !!window.LOUVOR?.firebase && !!navigator.mediaDevices?.getUserMedia;
const tomTela = () => { if (!tm) return; const { st, r } = tm, mic = aoVivo(), arq = (t, c = '') => `<label class="fbtn ${c}">${t}<input id="tm-f" type="file" accept="audio/*,video/mp4,.m4a,.mp3,.wav,.aac"></label>`;
  const acoes = de => (mic ? `<button class="pri sv" data-a="tomouve">${de ? 'Cantar de novo' : 'Cantar agora'}</button>` : '') + arq(mic ? 'Usar um áudio gravado' : de ? 'Tentar outro áudio' : 'Escolher o áudio', mic ? '' : 'sv'), ouvir = n => `<button data-a="tomplay" data-v="${n}" aria-label="Ouvir o acorde de ${tomN(n)}">Ouvir</button>`;
  let h = '';
  if (st === 'mic') h = `<div class="tmo"><i></i></div><p class="tmg" id="tm-p" role="status">Ligando o microfone…</p><button data-a="tompara">Parar</button>`;
  else if (st === 'le') h = '<p class="tmg" role="status">Ouvindo a melodia…</p>';
  else if (st === 'ok' && r.g === 1) h = `<div role="status"><p>Você está cantando em</p><p class="tmt">${M.MAJ[r.l[0]]}<small>(${tomN(r.l[0])})</small></p></div>${ouvir(r.l[0])}${acoes(1)}`;
  else if (st === 'ok' && r.g === 2 && r.l.length) h = `<div role="status"><p>Pode ser</p><div class="toms">${r.l.map((n, i) => `<div class="${i ? '' : 'top'}"><b>${M.MAJ[n]}<small>(${tomN(n)})</small></b><span>${i ? '' : 'Mais provável'}</span>${ouvir(n)}</div>`).join('')}</div><p>Cante um trecho maior, que fica mais fácil.</p></div>${acoes(1)}`;
  else if (st === 'ok') h = `<p class="tmg" role="status">${r.g === 3 ? 'Você semitonou bastante, e não deu para identificar o tom com precisão. Cante novamente.' : r.g === 2 ? 'Ainda não dá para saber. Cante um trecho maior, que fica mais fácil.' : 'Não consegui ouvir bem. Cante mais perto do microfone, sem instrumento.'}</p>${acoes(1)}`;
  else h = `<p>${tm.msg || (mic ? 'Cante ou cantarole qualquer melodia, sem instrumento. O app avisa quando descobrir.' : 'Grave um trecho de 15 a 30 segundos no Gravador do celular, cantando sem instrumento, e escolha o áudio aqui.')}</p>${acoes()}`;
  open_(`<div class="mtop row"><h3 class="g">Descobrir o tom</h3><button data-a="shut">Fechar</button></div><div class="tmx">${h}</div>`); };
const tomFim = r => { if (!tm) return; tm.on = null; tm.st = 'ok'; tm.r = r; tomTela(); };
const tomLe = async file => { const t = tm; if (!t) return; if (file.size > 60e6) return toast('Arquivo grande demais. Use um trecho menor.'); Sound.hush(); t.st = 'le'; tomTela();
  try { const r = await Sound.key(file); if (tm === t) tomFim(r); } catch { if (tm !== t) return; t.st = ''; t.msg = 'Não consegui abrir esse áudio. Tente m4a, mp3 ou wav.'; tomTela(); } };
const tomOuve = async () => { const t = tm; if (!t || t.st === 'mic') return; Sound.hush(); t.st = 'mic'; t.r = null; tomTela(); const diz = x => { const p = $('#tm-p'); if (p && p.textContent !== x) p.textContent = x; };
  // a bolinha mostra a nota ouvida; a partir de 3 segundos o tom que parece ser já aparece, enquanto confirma
  try { const on = await Sound.ouve((r, s) => diz(r.g === 0 ? 'Cante mais perto do microfone' : s >= 3 && r.l.length && r.p > .5 ? `Parece ${M.MAJ[r.l[0]]} (${tomN(r.l[0])}). Continue…` : 'Continue cantando'), (v, n) => { const o = $('.tmo i'); if (!o) return; o.style.transform = `scale(${(1 + Math.min(.35, v * 4)).toFixed(2)})`; if (n != null) o.textContent = NOTAC[n]; }, r => { if (tm === t) tomFim(r); });
    if (tm === t && t.st === 'mic') { t.on = on; diz('Pode cantar'); } else on.solta();
  } catch (e) { if (tm !== t) return; t.st = ''; t.msg = e?.name === 'NotAllowedError' ? 'O microfone não foi liberado. Libere nos ajustes do navegador ou use um áudio gravado.' : 'Não consegui usar o microfone. Use um áudio gravado.'; tomTela(); } };
const tomSai = () => { if (!tm) return; tm.on?.solta(); tm = null; Sound.hush(); };
dlg.addEventListener('close', tomSai);
document.addEventListener('visibilitychange', () => { if (document.hidden && tm?.st === 'mic') { tm.on?.solta(); tm.on = null; tm.st = ''; tomTela(); } });
// ---------- medley ----------
const shiftSec = (c, base, n, also) => { const b = c.k || base, k = M.move(b, n); M.rekey({ key: b, sections: also ? [c, also] : [c] }, k); if (k === base) delete c.k; else c.k = k; return c; };
const rekeyAll = (s, k) => { s.orig ||= s.key; const n = M.dist(s.key, k), go = c => { const b = c.k || s.key, t = M.move(b, n); M.rekey({ key: b, sections: [c, twin(s, c)] }, t); if (c.k) c.k = t; }; s.sections.forEach(go); for (const v of layersOf(s)) v.add.forEach(x => go(x.s)); s.key = k; };
// tom em que a música entra: o do medley, ou o relativo quando uma é maior e a outra menor
const enterKey = (k, base) => { const n = M.dist('C', base); return M.isMinor(k) === M.isMinor(base) ? base : M.isMinor(k) ? M.MIN[(n + 9) % 12] : M.MAJ[(n + 3) % 12]; };
const partsOf = (s, base) => { const n = M.dist(s.key, enterKey(s.key, base)); return clone(s.sections).map(c => { const b = c.k || s.key, k = M.move(b, n); M.rekey({ key: b, sections: [c] }, k); delete c.k; if (k !== base) c.k = k; c.m ||= s.title; c.id = M.uid(); c.lines.forEach(l => l.id = M.uid()); return c; }); };
const first = c => c.lines.find(l => l.x)?.x || 'Só instrumental';
const medView = () => { const m = form.med;
  return top_() + `<main class="in song"><h2>Criar medley</h2><p class="meta">Tudo no tom ${esc(m.key)}. As músicas originais não mudam.</p><p class="hint">Tire as partes que não quer e arraste para mudar a ordem.</p>
<ol class="set sorting">${m.parts.map((c, n) => `<li data-s="${esc(c.id)}"><button class="grip" data-n="${n}" aria-label="Mover ${esc(c.n || 'Sem nome')}. Arraste, ou use as setas do teclado"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button><div class="go"><span><b>${esc(c.n || 'Sem nome')}</b><span>${esc(c.m)}</span><small>${esc(first(c))}</small></span></div><button class="bin end" data-a="medout" data-v="${esc(c.id)}" aria-label="Tirar ${esc(c.n || 'Sem nome')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg></button></li>`).join('')}</ol>${m.parts.length ? '' : '<p>Nenhuma parte. Adicione uma música do banco.</p>'}
<button data-a="medbank">Adicionar do banco</button></main><div class="dock"><div class="in row"><button data-a="medoff">Descartar</button><button class="pri" data-a="medsave">Salvar medley</button></div></div>`; };
const medBlocks = () => { const p = form.med.pick, s = songs.find(x => x.id === p.s), ps = form.med.parts, k = enterKey(s.key, form.med.key);
  open_(`<h3>${esc(s.title)}</h3><p>Escolha as partes que entram. A música vai para o tom ${esc(k)}.</p><div class="old blocks">${s.sections.map((c, i) => `<button data-a="medtog" data-v="${i}" data-on="${p.on.includes(i)}" aria-pressed="${p.on.includes(i)}"><b>${esc(secName(c, s.sections))}</b><small>${esc(first(c))}</small></button>`).join('')}</div>
<label>Onde emendar<select id="md-w">${['No começo do medley', ...ps.map((c, i) => `Depois de ${i + 1}. ${c.n || '“' + first(c) + '”'} (${c.m})`)].map((t, i) => `<option value="${i}" ${i === (p.w ?? ps.length) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label><div class="row"><button data-a="medbank">Outra música</button><button class="pri g" data-a="medadd">Emendar</button></div>`); };
const render = () => {
  if (drag || mv || pz || tq) return; if (!draft) typed2.clear(); follow(); const zx = $('.zb')?.scrollLeft; if (telaPerfil()) return;
  if (!draft || pn && !draft.sections.some(s => s.lines.some(l => l.id === pn.l))) pn = null;
  if (form) app.innerHTML = form.med ? medView() : newForm();
  else if (cur()) app.innerHTML = onAp() ? apoio(cur()) : song(cur());
  else if (cid()) app.innerHTML = cultView(cult(cid()));
  else app.innerHTML = hash() === 'banco' ? list() : home();
  exMostra(); photos(); fit(); if (zx && $('.zb')) $('.zb').scrollLeft = zx;
};
// depois de desenhar: riff comprido recua para caber, itens que se encostam sobem um degrau, e o ponto da linha vai para o lado livre
// linha só de acordes = compasso: fica inteira. Primeiro encurta os vazios, depois diminui a letra só dela (até 70%); se ainda não couber, quebra e a continuação vem recuada, com marca
const inteira = (cl, box, ed) => { const its = [...cl.querySelectorAll('.gap .c>span')]; if (!its.length) return; const x2 = cl.querySelector('.x2'), W = box.width - (ed ? 32 : 0) - (x2 ? x2.getBoundingClientRect().width + 8 : 0);
  const i0 = cl.querySelector('.c>i'), w = its.map(s => { const b = s.firstElementChild.getBoundingClientRect().width, f = parseFloat(getComputedStyle(s).fontSize) * (s === its.at(-1) ? 0 : .7), r = s.getBoundingClientRect().width; return { s, n: b + f, x: Math.max(0, r - b - f) }; }), n = w.reduce((a, x) => a + x.n, 0), extra = w.reduce((a, x) => a + x.x, i0?.getBoundingClientRect().width || 0);
  if (n + extra <= W + .5) return; const q = Math.max(0, Math.min(1, (W - n) / (extra || 1))), k = Math.min(1, W / n); if (i0) i0.style.width = i0.getBoundingClientRect().width * q + 'px'; for (const x of w) x.s.style.minWidth = x.n + x.x * q + 'px';
  if (k >= 1) return; for (const x of w) x.s.style.minWidth = 0; cl.style.fontSize = Math.max(.7, Math.floor(k * 200) / 200) + 'em'; if (k >= .7) return;
  if (n * .85 < W * 1.75) cl.style.fontSize = '.85em'; // em duas linhas dá para ler maior
  cl.classList.add('qb'); let y = its[0].offsetTop; for (const s of its) if (s.offsetTop > y + 4) { y = s.offsetTop; s.classList.add('ct'); } };
// acordes que não cabem lado a lado, nesta ordem: andam para a direita (no fim da linha, pela faixa livre ao lado da letra); abre-se um espaço entre duas palavras, nunca dentro delas; a palavra desce com os acordes dela. Só exibição: nada disso é salvo
const FORA = 12; // quanto o acorde pode entrar na margem da tela
const emFila = (cl, box, so) => {
  const ed = !!cl.closest('.ed'), els = [...cl.querySelectorAll(ed ? '.c .mv' : '.c b')], lim = box.right + (ed ? FORA - 16 : FORA), ini = box.left + (ed ? 16 : 0); if (!els.length) return;
  const fs = parseFloat(getComputedStyle(els[0].querySelector('b') || els[0]).fontSize), gap = Math.round(fs * (so ? .5 : .6)), D = fs * .8, S = [...cl.querySelectorAll('.s')], word = q => q.closest('.w'), topo = q => { while (q.parentElement !== cl) q = q.parentElement; return q; }, solto = new Set();
  const abre = (q, d) => { if (q.dataset.ab == null) q.dataset.ab = q.style.marginRight; q.style.marginRight = (parseFloat(q.style.marginRight) || 0) + Math.ceil(d) + 'px'; };
  let rows; for (let volta = 0; volta < 60; volta++) { rows = new Map(); let mexeu = false;
    for (const el of els) { const r = el.getBoundingClientRect(), s = el.closest('.s'), k = so ? Math.round(r.top) : s.offsetTop; if (!rows.has(k)) rows.set(k, []); rows.get(k).push({ el, s, x: r.left, w: r.width, h: r.height }); }
    for (const [k, v] of rows) { let end = -1e9; const ult = so ? null : word(S.filter(q => q.offsetTop === k && !q.matches('.gap')).at(-1) || cl);
      for (const [n, x] of v.entries()) { x.to = Math.max(x.x, end + gap); const d = x.to - x.x, a = v[n - 1];
        if (!so && d > D && a && a.s !== x.s && !solto.has(x.el) && !(ult && word(x.s) === ult) && !(x.s.matches('.gap') && x.s === S.at(-1))) { const i = S.indexOf(a.s), j = S.indexOf(x.s); let m = j - 1; while (m >= i && word(S[m]) && word(S[m]) === word(S[m + 1])) m--;
          if (m >= i) { abre(S[m], d); mexeu = true; break; } solto.add(x.el); } // dentro de uma palavra a letra não se separa: o acorde anda
        if (solto.has(x.el)) { let q = S.indexOf(x.s); while (word(S[q + 1]) === word(x.s) && S[q + 1]) q++; const z = S[q + 1], fim = word(x.s).getBoundingClientRect().right; // passou do fim da palavra: a próxima abre lugar para ele
          if (z && z.offsetTop === k && x.to > fim - gap) { const e = x.to + x.w + gap / 2 - z.getBoundingClientRect().left; if (e > 1) { abre(S[q], e); mexeu = true; break; } } }
        end = x.to + x.w; }
      if (mexeu) break; let R = lim; for (const x of [...v].reverse()) { x.to = Math.min(x.to, R - x.w); R = x.to - gap; }
      if (so) continue; // não coube nem com a faixa da direita: a palavra do acorde que ficaria fora do lugar desce com ele
      const f = v.filter(x => x.x - x.to > D || x.to < ini - 1).at(-1); if (!f) continue; const T = topo(f.s), first = T.getBoundingClientRect().left <= ini + 2; let alvo = first ? null : T;
      if (!alvo) { const z = topo(v.at(-1).s); if (z !== T) alvo = z; } if (alvo && !alvo.previousElementSibling?.matches('.qbl')) { const b = document.createElement('i'); b.className = 'qbl'; alvo.before(b); mexeu = true; break; } }
    if (!mexeu) break; }
  for (const v of rows.values()) { const falta = ini - v[0].to; // mais acordes do que a tela comporta em uma palavra só: diminuem juntos
    if (falta > 1 && !so) { const W = v.reduce((a, x) => a + x.w + gap, -gap), q = Math.max(.55, (lim - ini) / W); let at = ini; for (const x of v) { const c = x.el.matches('b') ? x.el : x.el.querySelector('b') || x.el; x.el.dataset.fs = 1; c.style.fontSize = Math.floor(fs * q * 10) / 10 + 'px'; const r = x.el.getBoundingClientRect(); x.x = r.left; x.w = r.width; x.to = at; at += x.w + gap * q; } }
    for (const x of v) { const d = Math.round(x.to - x.x); if (d) x.el.style.left = d + 'px'; }
    // área de toque: cresce até a metade do caminho para a vizinha, sem encobrir
    if (ed) v.forEach((x, i) => { const css = (n, d) => x.el.style.setProperty(n, Math.max(0, Math.min(16, d)) + 'px'); css('--hl', i ? (x.to - v[i - 1].to - v[i - 1].w) / 2 : 16); css('--hr', v[i + 1] ? (v[i + 1].to - x.to - x.w) / 2 : 16); }); } };
const semFila = cl => { cl.querySelectorAll('.qbl').forEach(e => e.remove()); for (const q of cl.querySelectorAll('[data-ab]')) { q.style.marginRight = q.dataset.ab; delete q.dataset.ab; } for (const q of cl.querySelectorAll('.c .mv,.c b')) { q.style.left = ''; q.style.fontSize = ''; } };
// cada linha que se vê na tela trabalha sozinha, mesmo quando a frase quebrou: ponto, copiar e arrastar pegam só os acordes dela. Só na edição; a letra salva não muda. Linha só de acordes é um compasso e fica inteira
const filas = cl => { const out = []; for (const s of cl.querySelectorAll('.s')) { const r = s.getBoundingClientRect(), z = out.at(-1); if (z && (cl.matches('.so') || r.top < z.bottom - 4)) { z.top = Math.min(z.top, r.top); z.bottom = Math.max(z.bottom, r.bottom); z.s.push(s); } else out.push({ n: out.length, top: r.top, bottom: r.bottom, s: [s] }); } return out; };
const filaAt = (cl, y) => { const d = f => y < f.top ? f.top - y : y > f.bottom ? y - f.bottom : 0; return filas(cl).reduce((a, f) => d(f) < d(a) ? f : a); };
const cifrasDe = f => f.s.flatMap(s => [...s.querySelectorAll('.c .mv')]);
// o "+" fica na altura dos acordes, no fim de cada linha que se vê: depois da letra ou do último acorde, o que for mais longe. Sem lugar ali, desce para a altura da letra, na faixa livre da direita
const tailP = (l, p) => { const es = l.ev.filter(e => e.p === p && e.o && !e.r); return es.length ? Math.max(...es.map(e => e.o + wide(e))) : 1; };
const mais = (cl, box, so) => { cl.querySelectorAll('.maisf').forEach(b => b.remove()); if (so) return; const fs = filas(cl), W = box.width, fim = cl.querySelector('.end'); if (!fim) return; fim.style.left = fim.style.top = '';
  for (const f of fs) { const ult = f.s.at(-1), last = ult.contains(fim), w = f.s.filter(s => s.dataset.g == null).at(-1), cs = cifrasDe(f).map(b => b.getBoundingClientRect()), c0 = f.s[0].querySelector('.c').getBoundingClientRect(); let b = fim;
    if (!last) { const z = w?.lastElementChild; if (!z || fs[f.n + 1]?.s.every(s => s.contains(fim))) continue; b = document.createElement('button'); b.className = 'maisf'; b.textContent = '+'; b.setAttribute('aria-label', 'Adicionar no fim desta linha'); Object.assign(b.dataset, { a: 'atf', l: cl.dataset.line, p: +z.dataset.p + z.textContent.trimEnd().length }); cl.append(b); }
    const r = b.getBoundingClientRect(), hi = Math.max(box.left, ...cs.map(c => c.right + 8)), x = Math.min(Math.max(hi, f.s[0].getBoundingClientRect().left, w ? w.getBoundingClientRect().right : 0), box.right - r.width), cheio = x < hi, base = cheio ? f.bottom - 14 * Math.min(1, zm) : cs.length ? Math.max(...cs.map(c => c.top + c.height / 2)) : c0.bottom - 13 * Math.min(1, zm);
    if (last) { b.style.left = x - r.left + 'px'; b.style.top = base - r.top - r.height / 2 + 'px'; } else { b.style.left = x - box.left + 'px'; b.style.top = base - box.top - r.height / 2 + 'px'; } } };
const fit = () => { lado();
  for (const cl of document.querySelectorAll('.sheet .cl')) { semFila(cl);
    const box = cl.getBoundingClientRect(), its = [...cl.querySelectorAll('.n>*')];
    // observação mais larga que a letra embaixo dela abre o mesmo espaço da leitura: lá o trecho vai até a próxima cifra, aqui é cortado por sílaba
    if (cl.closest('.ed:not(.bat)')) for (const n of cl.querySelectorAll('.n.solo')) { const s = n.closest('.s'), k = [...n.children].filter(e => !e.matches('.rf')), w = [...n.children].reduce((a, e) => a + (e.matches('.rf') ? 0 : e.getBoundingClientRect().width), 0) + 6 * n.children.length; if (!k.length) continue;
      let z = s, t = s.getBoundingClientRect().width; while (z.nextElementSibling?.matches('.s:not(.gap)') && !z.nextElementSibling.querySelector('.c>*,.n')) { z = z.nextElementSibling; t += z.getBoundingClientRect().width; } if (w > t) z.style.marginRight = w - t + 'px'; }
    // uma cifra nunca fica em cima da outra: todas na mesma altura e na ordem (emFila)
    const so = cl.matches('.so') && !cl.closest('.bat'); if (so) inteira(cl, box, !!cl.closest('.ed'));
    if (!cl.closest('.bat')) emFila(cl, box, so);
    for (const r of cl.querySelectorAll('.rf')) { const b = r.firstElementChild, over = b.getBoundingClientRect().right - box.right + (cl.closest('.ed') ? 16 : 0); if (over > 0) b.style.marginLeft = -over + 'px'; }
    if (cl.closest('.bat')) for (const x of its) { const v = x.getBoundingClientRect().right - box.right + (cl.closest('.ed') ? 16 : 0); if (v > 0) x.style.marginLeft = -v + 'px'; }
    if (its.length > 1) { const put = []; its.map(el => { const c = el.matches('.mv') ? el : el.querySelector('.riff,.rf>span,.mv,em') || el, r = c.getBoundingClientRect(); return { el, row: el.closest('.s').offsetTop, a: r.left, b: r.right, h: r.height + 3 }; }).sort((x, y) => x.row - y.row || x.a - y.a).forEach(x => { let up = 0; for (const y of put) if (y.row === x.row && y.b > x.a - 2 && y.a < x.b + 2) up = Math.max(up, y.up + y.h); x.up = up; put.push(x); }); put.forEach(x => { if (x.up) x.el.style.marginBottom = x.up + 'px'; }); }
    cl.querySelectorAll('.grab.gfila').forEach(g => g.remove()); if (cl.closest('.ed:not(.bat)')) mais(cl, box, so); if (cop && cl.dataset.line === cop.l) for (const b of cop.so1 ? cl.querySelectorAll(`.mv[data-e="${cop.item.i}"]`) : cifrasDe(filas(cl)[cop.f] || { s: [] })) b.classList.add('on'); const g0 = cl.querySelector('.grab'); if (!g0) continue; let g = null;
    for (const f of filas(cl)) { const all = cifrasDe(f); if (!all.length) continue; if (g) { g = g.cloneNode(true); g.classList.add('gfila'); g0.after(g); } else g = g0; g.dataset.f = f.n;
    // o ponto fica perto da cifra da ponta, no lado com mais espaço livre
    const row = all[0].closest('.s').offsetTop, cs = all.filter(b => b.closest('.s').offsetTop === row).map(b => b.getBoundingClientRect()), lo = Math.min(...cs.map(r => r.left)) - box.left, hi = Math.max(...cs.map(r => r.right)) - box.left, W = box.width, left = lo > W - hi;
    g.classList.toggle('gl', left);
    const mb = so ? null : [...cl.querySelectorAll('.maisf,.end')].map(b => b.getBoundingClientRect()).find(r => r.top < f.bottom && r.bottom > f.top), bate = x => mb && x + 36 > mb.left - box.left && x < mb.left - box.left + 20;
    // linha cheia dos dois lados: o ponto vai para o maior vazio entre duas cifras
    const o = [...cs].sort((a, b) => a.left - b.left), hole = o.slice(1).map((r, i) => ({ x: o[i].right - box.left, w: r.left - o[i].right })).sort((a, b) => b.w - a.w)[0], low = cs.reduce((a, r) => r.top > a.top ? r : a);
    g.style.left = (Math.max(lo, W - hi) < 42 && hole?.w > 44 ? hole.x + hole.w / 2 - 18 : left ? Math.max(0, lo - 46) : Math.min(W - 36, hi + 10)) + 'px'; if (bate(parseFloat(g.style.left))) { const q = mb.left - box.left + 20, v = [lo - 46, q, hole?.w > 44 ? hole.x + hole.w / 2 - 18 : -1, mb.left - box.left - hi > 40 ? hi + 2 : -1].find(x => x >= -8 && x <= W - 34 && !bate(x)); if (v != null) g.style.left = Math.max(0, v) + 'px'; } g.style.top = low.top + low.height / 2 - box.top - g.offsetHeight / 2 + 'px';
    if (!so) { const x = parseFloat(g.style.left); if (cs.some(r => x + 30 > r.left - box.left && x + 6 < r.right - box.left)) { const q = f.s.filter(s => !s.matches('.gap')).at(-1); g.style.left = Math.min(W - 70, (q ? q.getBoundingClientRect().right - box.left : 16) + 8) + 'px'; g.style.top = f.bottom - box.top - 14 * Math.min(1, zm) - g.offsetHeight / 2 + 'px'; } }
    if (so && Math.max(lo, W - hi) < 42 && !(hole?.w > 44)) g.style.top = low.bottom - box.top - 6 + 'px'; // linha cheia só de acordes: o ponto desce, sem encobrir
    }
  }
};

const unfit = () => { for (const [q, p] of [['.mv', ['left', 'bottom', '--hl', '--hr', '--ht']], ['.c', ['min-height']], ['.s', ['margin-right']], ['.rf>*', ['margin-left']], ['.n>*', ['margin-bottom', 'margin-left']]]) for (const e of document.querySelectorAll('.sheet.ed ' + q)) p.forEach(x => e.style.removeProperty(x)); };
// pinça: o ponto entre os dois dedos continua no lugar
const pinch = (p = pz) => { if (!p || !p.el.isConnected) return; p.raf = 0; let z = Math.max(.6, Math.min(2, p.z0 * p.d / p.d0)); if (Math.abs(z - 1) < .05) z = 1; z = Math.round(z * 50) / 50;
  if (z !== zm) { zm = z; unfit(); p.el.style.cssText = zCss(); p.box.classList.toggle('zi', zm > 1); fit(); }
  const r = p.cl.getBoundingClientRect(); scrollBy(0, r.top + p.fy * r.height - p.y); if (zm > 1) { const q = p.el.getBoundingClientRect(); p.box.scrollLeft += q.left + p.fx * q.width - p.x; } };
const two = e => { const [a, b] = e.touches; return { d: Math.max(20, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)), x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 }; };
document.addEventListener('touchstart', e => { const el = $('.sheet.ed'); if (te || e.touches.length !== 2 || !el || mv?.on || drag || dlg.open || [...e.touches].some(t => t.target.closest?.('.pn,.dock,.bar,header'))) return; if (e.cancelable) e.preventDefault(); if (mv) mvEnd(false); eat = true;
  const t = two(e), cl = lineAt(t.y), r = cl.getBoundingClientRect(), q = el.getBoundingClientRect(); pz = { ...t, d0: t.d, z0: zm, el, cl, box: $('.zb'), fy: (t.y - r.top) / r.height, fx: (t.x - q.left) / q.width }; }, { passive: false });
document.addEventListener('touchmove', e => { if (!pz || e.touches.length < 2) return; if (e.cancelable) e.preventDefault(); Object.assign(pz, two(e)); pz.raf ||= requestAnimationFrame(() => pinch()); }, { passive: false });
for (const t of ['touchend', 'touchcancel']) document.addEventListener(t, e => { if (!pz || e.touches.length > 1) return; if (pz.raf) { cancelAnimationFrame(pz.raf); pinch(); } pz = null; eat = true; });
// no computador, Ctrl + roda do mouse faz o mesmo que a pinça
let wz = null;
document.addEventListener('wheel', e => { const el = $('.sheet.ed'); if (!e.ctrlKey || !el || dlg.open || e.target.closest?.('.pn,.dock')) return; e.preventDefault(); if (mv?.on || pz) return;
  if (!wz) { const cl = lineAt(e.clientY), r = cl.getBoundingClientRect(), q = el.getBoundingClientRect(); wz = { x: e.clientX, y: e.clientY, d0: 1, d: 1, z0: zm, el, cl, box: $('.zb'), fy: (e.clientY - r.top) / r.height, fx: (e.clientX - q.left) / q.width }; }
  clearTimeout(wz.t); wz.t = setTimeout(() => wz = null, 250); wz.d = Math.max(.6 / wz.z0, Math.min(2 / wz.z0, wz.d * Math.exp(-(e.deltaMode ? e.deltaY * 33 : e.deltaY) * .0015))); pinch(wz); }, { passive: false });
document.addEventListener('gesturestart', e => { if ($('.sheet.ed')) e.preventDefault(); });

// ---------- janelas ----------
const open_ = (h, c = '') => { dlg.className = c; dlg.innerHTML = h; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; };
const shut = () => { if (dlg.open) dlg.close(); };
dlg.addEventListener('click', e => { if (e.target === dlg) shut(); });
const pick = (arr, a, on) => `<div class="pick chs">${arr.map(c => `<button data-a="${a}" data-v="${esc(c)}" data-on="${c === on}">${esc(c)}</button>`).join('')}</div>`;
// menu pequeno, aberto colado ao botão
const menu = (b, l, head = '') => { let m = $('#mn'); if (!m) { m = document.createElement('div'); m.id = 'mn'; document.body.append(m); } menu.b = b; m.innerHTML = head + l.map(([a, v, n, on]) => `<button data-a="${a}" data-v="${esc(v)}" data-on="${on}" aria-pressed="${on}">${esc(n)}</button>`).join(''); m.hidden = false;
  const r = b.getBoundingClientRect(), up = r.bottom + 6 + m.offsetHeight > innerHeight - 8 && r.top - 6 - m.offsetHeight > 0; m.style.left = Math.max(8, Math.min(r.left, innerWidth - m.offsetWidth - 8)) + scrollX + 'px'; m.style.top = (up ? r.top - 6 - m.offsetHeight : r.bottom + 6) + scrollY + 'px'; };
menu.off = () => { const m = $('#mn'); if (m) m.hidden = true; };
document.addEventListener('pointerdown', e => { if (!e.target.closest('#mn,[data-a=ins],[data-a=conta]')) menu.off(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') menu.off(); });
addEventListener('hashchange', () => menu.off());
// ---------- painel de cifras ----------
// pn: l = linha, p = posição, e = acorde escolhido, t = observação escolhida (índices em l.ev), tab 'ac'|'ob', kind 'rec'|'riff'
const sel = (lid, p, e, o = 0) => {
  if (noC()) pn = { ...pn, tab: 'ob' }; else if (noO()) pn = { ...pn, tab: 'ac' }; const { l } = find(lid), L = l.x.length, one = e == null ? null : l.ev[e], end = p >= L; if (one) o = one.o || 0;
  const idx = f => { const i = l.ev.findIndex(x => Math.min(x.p, L) === p && (x.o || 0) === o && f(x)); return i < 0 ? null : i; };
  const tab = one ? one.c ? 'ac' : 'ob' : pn?.tab || 'ac', kind = one?.r ? 'riff' : one?.t ? 'rec' : pn?.tab === 'ob' ? pn.kind : 'rec';
  pn = { l: lid, p, o, tab, kind, more: false, e: one?.c ? e : end ? null : idx(x => x.c), t: one && !one.c ? e : end ? null : idx(x => kind === 'riff' ? x.r && !soTab(x) : x.t) };
  if (!one && pn.t == null && !end) { const i = idx(x => x.t || x.r && !soTab(x)); if (i != null) { pn.t = i; pn.kind = l.ev[i].r ? 'riff' : 'rec'; } }
};
// observação do tipo escolhido, na posição escolhida
// linha de acordes: criar embaixo e quebrar. A linha existe em todas as abas; os acordes, só onde foram postos
const lugar = e => e.p + (e.o || 0), ordemEv = l => l.ev.filter(e => !soTab(e)).sort((a, b) => a.p - b.p || (a.o || 0) - (b.o || 0));
const nasceu = l => (draft.op || []).some(o => o.lin === bare(l.id)) || pn?.l === l.id;
const criaL = lid => { const { s, l } = find(lid), b = bare(lid), id = `q_${M.uid()}_${b}`, root = raizDe(s); for (const c of draft.sections) if (raizDe(c) === root) { const i = c.lines.findIndex(x => bare(x.id) === b); if (i >= 0) c.lines.splice(i + 1, 0, { ...M.line('', l.who), g: [], id: id + c.lines[i].id.slice(b.length) }); } anota({ id: root, lin: id }); return id + lid.slice(b.length); };
const obsAt = () => { const { l } = find(pn.l), i = l.ev.findIndex(x => Math.min(x.p, l.x.length) === pn.p && (x.o || 0) === pn.o && (pn.kind === 'riff' ? x.r && !soTab(x) : x.t)); pn.t = i < 0 ? null : i; };
// fim da frase: o próximo acorde entra depois do último
const wide = e => (e.c || e.t).length + 1;
const tail = l => { const L = l.x.length, es = l.ev.filter(e => e.p >= L && !e.r); return es.length ? Math.max(...es.map((e, i) => (e.o || 0) + wide(e)), es.reduce((n, e) => n + wide(e), 0)) : L ? 1 : 0; };
const show = () => { // a sílaba escolhida nunca fica atrás do painel
  render(); const b = $('.ed .s>.on') || $('.ed .on'), d = $('.dock'); if (!b || !d) return;
  const r = b.getBoundingClientRect(), z = d.getBoundingClientRect().top, t = $('.bar').getBoundingClientRect().bottom;
  const fim = Math.max(r.bottom, b.closest('.cl.so')?.getBoundingClientRect().bottom || 0); // linha de acordes: o + e Nova linha também ficam à vista
  if (fim > z - 14 || r.top < t + 60) scrollBy({ top: r.top - (t + z) / 2, behavior: 'smooth' });
};
const has = () => (pn.tab === 'ac' ? pn.e : pn.t) != null;
// ---------- partes repetidas: o que muda na primeira muda nas outras com a mesma letra. c.u = parte alterada direto, não segue mais
let snap = null, told = new Set();
const words = c => c.lines.flatMap((l, li) => [...l.x.matchAll(/\S+/g)].map(m => ({ w: norm(m[0]).replace(/[^a-z0-9]/g, ''), li, a: m.index, b: m.index + m[0].length })).filter(w => w.w));
const kind = c => norm(c.n).replace(/[^a-z]+/g, ' ').replace(/\b(final|x)\b/g, '').trim();
// linhas de S cuja letra aparece inteira em T: {linha de S: palavras de T}
const pairs = (S, T) => { const p = words(S), q = words(T), n = p.length, m = q.length, d = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)), hit = new Map(), out = new Map();
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) d[i][j] = p[i].w === q[j].w ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]);
  for (let i = 0, j = 0; i < n && j < m;) if (p[i].w === q[j].w) hit.set(i++, j++); else if (d[i + 1][j] >= d[i][j + 1]) i++; else j++;
  S.lines.forEach((l, li) => { const is = p.map((w, i) => w.li === li ? i : -1).filter(i => i >= 0); if (is.length && is.every((i, k) => hit.has(i) && hit.get(i) === hit.get(is[0]) + k)) out.set(li, { s: is.map(i => p[i]), t: is.map(i => q[hit.get(i)]) }); });
  return { out, part: n && m ? hit.size / Math.max(n, m) : 0 }; };
const leader = (d, T) => { for (const S of d.sections) { if (S === T) return null; if ((S.m || '') !== (T.m || '') || baseOf(d, S) !== baseOf(d, T)) continue; const r = pairs(S, T); if (r.out.size && (kind(S) === kind(T) || r.part >= .8)) return { S, out: r.out }; } return null; };
const copyRun = (l, { s, t }, T) => { const all = words(T), L = l.x.length, isLast = w => !all.some(q => q.li === w.li && q.a > w.a), next = w => all.find(q => q.li === w.li && q.a > w.a);
  for (const li of new Set(t.map(w => w.li))) { const ws = t.filter(w => w.li === li), lo = all.some(q => q.li === li && q.a < ws[0].a) ? ws[0].a : 0, end = ws.at(-1), hi = isLast(end) ? 1e9 : next(end).a, z = T.lines[li], keep = e => { const p = Math.min(e.p, z.x.length); return p < lo || p >= hi; }; z.ev = z.ev.filter(keep); z.g = (z.g || []).filter(keep); }
  const at = (p, o) => { p = Math.min(p, L); let k = s.findLastIndex(w => w.a <= p); if (k < 0) { k = 0; p = s[0].a; } const v = s[k], w = t[k], z = T.lines[w.li]; if (p < v.b) return [z, w.a + Math.min(p - v.a, w.b - w.a - 1), o]; return isLast(w) ? [z, z.x.length, k < s.length - 1 ? Math.max(1, o) : o] : [z, Math.min(w.b + p - v.b, next(w).a - 1), p === L ? Math.max(1, o) : o]; };
  for (const e of l.ev) { const { p, o, ...v } = clone(e), [z, q, r] = at(p, o || 0); z.ev.push({ ...v, ...at0(q, r) }); }
  for (const v of l.g || []) { const [z, q] = at(v.p, 0); z.g.push({ p: q, n: v.n }); } };
const shot = d => new Map(d.sections.map(c => [c.id, { x: c.lines.map(l => l.id + l.x).join('\n'), l: c.lines.map(l => JSON.stringify([l.ev, l.g || []])) }]));
const follow = () => { if (!draft || pref.tab !== 'musicos') { snap = null; return; }
  const now = shot(draft), names = []; if (snap) { const ch = new Map(); for (const c of draft.sections) { const w = snap.get(c.id), n = now.get(c.id); if (w && w.x === n.x) { const li = n.l.map((v, i) => v !== w.l[i] ? i : -1).filter(i => i >= 0); if (li.length) ch.set(c, li); } }
    if (ch.size) for (const T of draft.sections) { if (T.u) continue; const f = leader(draft, T); if (!f) continue; if (ch.has(T)) { if ([...f.out.values()].some(r => r.t.some(w => ch.get(T).includes(w.li)))) T.u = 1; continue; } const li = (ch.get(f.S) || []).filter(i => f.out.has(i)); if (li.length) { li.forEach(i => copyRun(f.S.lines[i], f.out.get(i), T)); names.push(T.n); } } }
  snap = names.length ? shot(draft) : now; const t = [...new Set(names)].join(', '); if (t && !told.has(t)) { told.add(t); toast('Mudou também em: ' + t); } };
const paint = () => { if (mv) return; follow(); $('.sheet').outerHTML = chords(draft); fit(); $('[data-a=undo]').disabled = !hist.length; };
const drop = i => { find(pn.l).l.ev.splice(i, 1); for (const k of ['e', 't']) pn[k] = pn[k] === i ? null : pn[k] > i ? pn[k] - 1 : pn[k]; };
const grid = (arr, on) => `<div class="pick chs gr">${arr.map(c => `<button data-a="put" data-v="${esc(c)}" data-on="${c === on}">${esc(c)}</button>`).join('')}</div>`;
const COPY = '<button class="ico" data-a="cop" aria-label="Copiar" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15H4.500A1.500 1.500 0 0 1 3 13.500v-9A1.500 1.500 0 0 1 4.500 3h9A1.500 1.500 0 0 1 15 4.500V5"/></svg></button>';
const QUICK = () => drum() ? ['Crescer', 'Pausa', 'Ponte', 'Solo', 'Tribal', 'Só batera'] : ['Parada', 'Segura'];
const panel = () => {
  if (cop) { const it = cop.item, nm = it?.e.c ? 'acorde' : it?.e.r ? 'riff' : 'recado', q = !!cop.so1; return `<div class="in pn cbar"><div class="row nw"><span class="g"><b>${q ? `Toque na letra onde o ${nm} entra` : 'Linha copiada. Toque na linha onde quer colar'}</b><small>${q ? '' : 'Troca só os acordes daquela linha. '}Dá para colar em várias.</small></span><button class="pri pok" data-a="poff">Pronto</button></div>${it && cop.its.length ? `<div class="row nw mt"><button data-a="copq" data-v="" data-on="${!q}" aria-pressed="${!q}">Linha toda</button><button data-a="copq" data-v="1" data-on="${q}" aria-pressed="${q}">Só este ${nm}</button></div>` : ''}</div>`; }
  const { l, s: sc } = find(pn.l), tk = baseOf(draft, sc), f = M.field(tk), c = l.ev[pn.e]?.c, sev = f.ext.filter(x => !x.includes('/')), bs = M.bass(tk);
  const tabs = drum() ? '<b class="mk">Marcação</b>' : [['ac', pn.e == null ? 'Adicionar acorde' : 'Acorde'], ['ob', 'Observação']].filter(([v]) => v === 'ac' ? !noC() : !noO()).map(([v, t]) => `<button data-a="ptab" data-v="${v}" data-on="${pn.tab === v}" aria-pressed="${pn.tab === v}">${t}</button>`).join('');
  let body, more = '';
  if (pn.tab === 'ac') {
    const used = [...new Set(draft.sections.flatMap(s => s.lines.flatMap(l => l.ev.map(e => e.c).filter(Boolean))))].filter(x => ![...f.tri, ...sev, ...bs].includes(x)).slice(0, 7);
    body = `<div class="t">Simples</div>${grid(f.tri, c)}<div class="t">Com baixo invertido</div>${grid(bs, c)}<div class="t">Com sétima e nona</div>${grid(sev, c)}
<div class="t">Outro acorde</div><div class="row nw"><input id="s-ch" class="g" autocapitalize="characters" autocomplete="off" enterkeyhint="done" aria-label="Outro acorde" placeholder="Ex.: F#m7(b5)"><button data-a="putch">Colocar</button></div>${used.length ? `<div class="mt us">${grid(used, c)}</div>` : ''}`;
    if (pn.e != null) more = '<button data-a="again">Mais um acorde aqui</button>';
  } else {
    const r = l.ev[pn.t]?.r, rf = pn.kind === 'riff', t = l.ev[pn.t]?.t || '';
    body = `<div class="${drum() ? 'mks' : 'row nw obs'}">${QUICK().map(v => `<button data-a="quick" data-v="${v}" data-on="${!rf && t.toLowerCase() === v.toLowerCase()}">${v}</button>`).join('')}${drum() ? '' : `<button data-a="kind" data-on="${rf}" aria-pressed="${rf}">Riff</button>${podeTab() ? '<button data-a="tabaqui">Tablatura</button>' : ''}`}</div>
${rf ? ehTab(r) ? '' : `<textarea id="ob-x" data-i="obs" rows="2" spellcheck="false" autocapitalize="characters" aria-label="Notas do riff" placeholder="Notas do riff. Ex.: D E F# A">${esc(r?.x)}</textarea><p class="t">As notas mudam junto com o tom.</p>` : `<input id="ob-x" data-i="obs" maxlength="80" autocomplete="off" enterkeyhint="done" aria-label="${drum() ? 'Marcação' : 'Observação'}" placeholder="${drum() ? 'Escreva o que quiser' : 'Escreva a observação'}" value="${esc(t)}">`}<div id="r-a">${audioBox()}</div>`;
    more = rf ? `<label class="ins"${inst() ? ' hidden' : ''}>Instrumento<select id="ob-i"><option value="">Qualquer um</option>${['Guitarra', 'Violão', 'Teclado', 'Baixo', 'Bateria', ...insL().map(([, x]) => x.n), 'Banda toda', 'Outro'].map(o => `<option ${o === r?.i ? 'selected' : ''}>${o}</option>`).join('')}</select></label>` : '';
  }
  return `<div class="in pn"><div class="row nw ptop">${tabs}${COPY}<span class="g"></span>${has() ? '<button class="ico del" data-a="pdel" aria-label="Remover"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg></button>' : ''}<button class="ico" data-a="poff" aria-label="Fechar painel">✕</button></div>${has() ? '<div class="row nw fino"><button data-a="nudge" data-v="-1" aria-label="Mover um pouco para a esquerda"><svg viewBox="0 0 24 24" width="20" aria-hidden="true"><path fill="currentColor" d="M16 5 7 12l9 7z"/></svg></button><span>Ajuste fino</span><button data-a="nudge" data-v="1" aria-label="Mover um pouco para a direita"><svg viewBox="0 0 24 24" width="20" aria-hidden="true"><path fill="currentColor" d="M8 5l9 7-9 7z"/></svg></button></div>' : ''}${pn.p >= l.x.length && pn.e == null && pn.t == null ? '<button class="sm del ldel" data-a="linedel">Excluir linha</button>' + (l.x.trim() && !noC() ? '<button class="sm ldel" data-a="linha">Nova linha de acordes embaixo</button>' : '') : ''}${pn.tab === 'ac' && pn.e != null && !l.x.trim() && ordemEv(l).indexOf(l.ev[pn.e]) > 0 ? '<button class="sm ldel qbr" data-a="quebra">Quebrar a linha aqui</button>' : ''}${!sc.of && !abreB(l) ? '<button class="sm ldel" data-a="corta">Começa outra parte aqui</button>' : ''}${body}${more ? pn.more ? `<div class="row mt">${more}</div>` : '<button class="plain" data-a="pmore">Mais opções</button>' : ''}</div>`;
};
const TABS = { Baixo: 'G|----------------|\nD|----------------|\nA|----------------|\nE|----------------|', Guitarra: 'e|----------------|\nB|----------------|\nG|----------------|\nD|----------------|\nA|----------------|\nE|----------------|' };
const audioBox = () => { if (busy) return `<p>${busy}</p>`; const r = find(pn.l).l.ev[pn.t]?.r?.a; return r ? `<div class="row nw au1"><b class="g">Áudio: ${esc(r.name)} (${clock(r.t)})</b><button class="del" data-a="audel">Tirar</button></div>` : ''; };
const audios = s => new Map([...(s?.sections || []).flatMap(c => c.lines), ...layersOf(s).flatMap(v => [...Object.values(v.l), ...v.add.flatMap(x => x.s.lines)])].flatMap(l => l.ev.map(e => e.r?.a)).filter(Boolean).map(a => [a.id, a]));
let added = new Map();
const sweep = (from, to) => { if (db) for (const [k, a] of from) if (!to.has(k) && !songs.some(s => audios(s).has(k)) && !cults.some(c => c.items.some(i => i.a && audios({ vs: { a: i.a } }).has(k)))) Sound.drop(db, a).catch(() => {}); };
const obsText = v => { // o que se digita na observação já entra na música
  const { l, s } = find(pn.l), on = v.trim();
  if (pn.kind === 'riff') { const r = l.ev[pn.t]?.r || { i: '', k: 'notas', x: '', key: baseOf(draft, s) }; if (!on && !r.a) { if (pn.t != null) drop(pn.t); return; } const k = /\||-{3,}/.test(v) ? 'tab' : 'notas'; const w = { ...r, x: on ? v.replace(/\s+$/, '') : '', k, key: k === 'tab' && r.k === 'tab' && r.x ? r.key : baseOf(draft, s) }; if (pn.t == null) pn.t = l.ev.push({ ...at0(pn.p, pn.o), r: w }) - 1; else l.ev[pn.t] = { ...l.ev[pn.t], r: w }; }
  else if (!on) { if (pn.t != null) drop(pn.t); }
  else if (pn.t == null) pn.t = l.ev.push({ ...at0(pn.p, pn.o), t: v }) - 1; else l.ev[pn.t] = { ...l.ev[pn.t], t: v };
};
const ask = (t, p, a, b, attr = '') => open_(`<h3>${t}</h3><p>${p}</p><div class="row"><button data-a="shut">Voltar</button><button class="pri g" data-a="${a}" ${attr}>${b}</button></div>`);

// ---------- ações ----------
const go = h => { if (hash() !== h) location.hash = h; else render(); };
// balão de editar: aparece ao tocar ou rolar, some depois de 3 s parado ou quando o botão do fim está na tela
let spot = null, feT = 0;
const lineEl = id => document.querySelector(`[data-line="${CSS.escape(id)}"],[data-ln="${CSS.escape(id)}"]`);
const here = () => { const y = $('.bar').getBoundingClientRect().bottom, el = [...document.querySelectorAll('main [data-line],main [data-ln]')].find(e => e.getBoundingClientRect().top >= y - 2), t = el?.getBoundingClientRect().top; return el && t < innerHeight && scrollY > 40 ? { id: el.dataset.line || el.dataset.ln, top: t } : null; };
const float = () => { const f = $('.fe'), e = $('#ed0'); clearTimeout(feT); if (!f || !e) return; const w = $('.walk')?.getBoundingClientRect().top || innerHeight, on = !scrolling && !sp && e.getBoundingClientRect().top > w - 20; f.classList.toggle('on', on); if (on) feT = setTimeout(() => $('.fe')?.classList.remove('on'), 3000); };
addEventListener('scroll', float, { passive: true });
document.addEventListener('pointerdown', e => { if (!e.target.closest('dialog')) float(); });
const begin = s => { etq = null; zm = 1; blk = false; dv = vOf(s); isNew = false; semZ = pref.tab === 'musicos'; s = semZ ? openI(s, dv) : vozOpen(s, dv); semZ = false; act.mute(); added = new Map(); pn = busy = null; cop = false; snap = null; told = new Set(); draft = clone(s); dh = hash(); hist = []; isNew = false; stop(); render(); scrollTo(0, 0); if (spot) { const el = lineEl(spot.id); if (el) scrollTo(0, el.getBoundingClientRect().top - spot.top); spot = null; } };
const stop = () => { cancelAnimationFrame(scrolling); scrolling = 0; lock?.release?.().catch(() => {}); lock = null; };
let lock = null;
// velocidade da rolagem, em pontos por segundo, guardada no aparelho; segurar 1 segundo em "Rolar" abre o ajuste
let sp = false;
const SPD = 11, spd = () => `<div class="spd"><label for="sp">Velocidade da rolagem</label><input id="sp" type="range" min="3" max="45" step="1" value="${pref.sp || SPD}"><div><span>Mais lenta</span><span>Mais rápida</span></div></div>`;
const spOff = () => { sp = false; $('.spd')?.remove(); };
const spOn = b => { navigator.vibrate?.(12); sp = true; if (!$('.spd')) $('.bar .row').insertAdjacentHTML('afterend', spd()); $('.fe')?.classList.remove('on'); if (!scrolling) roll(); b.textContent = 'Parar'; b.dataset.on = true; };
let rl = null;
const rlOff = () => { if (!rl) return; clearTimeout(rl.time); rl.b.classList.remove('hold'); if (performance.now() - rl.t > TAP) eat = true; rl = null; };
document.addEventListener('pointerdown', e => { const b = e.target.closest('[data-a=roll]'); rlOff(); if (!b) { if (sp && !e.target.closest('.spd')) spOff(); return; } if (e.button) return; b.classList.add('hold'); rl = { b, x: e.clientX, y: e.clientY, t: performance.now(), time: setTimeout(() => { b.classList.remove('hold'); spOn(b); }, HOLD) }; });
document.addEventListener('pointermove', e => { if (rl && Math.hypot(e.clientX - rl.x, e.clientY - rl.y) > 14) rlOff(); });
for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, rlOff);
document.addEventListener('contextmenu', e => { if (e.target.closest('[data-a=roll]')) e.preventDefault(); });
document.addEventListener('input', e => { if (e.target.id === 'sp') { pref.sp = +e.target.value; keep(); if (!scrolling) { roll(); const b = $('[data-a=roll]'); b.textContent = 'Parar'; b.dataset.on = true; } } });
const roll = () => {
  let t0 = 0, acc = 0;
  const f = t => { if (t0) acc += Math.min(100, t - t0) * (pref.sp || SPD) / 1000; t0 = t; if (acc >= 1) { scrollBy(0, acc | 0); acc %= 1; }
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) { stop(); render(); return; } scrolling = requestAnimationFrame(f); };
  scrolling = requestAnimationFrame(f);
  navigator.wakeLock?.request('screen').then(l => lock = l).catch(() => {});
};
const putEv = v => { mark(); const { l } = find(pn.l); if (pn.e == null) pn.e = l.ev.push({ ...at0(pn.p, pn.o), ...v }) - 1; else l.ev[pn.e] = { ...at0(l.ev[pn.e].p, l.ev[pn.e].o), ...v }; show(); };
const write = async s => {
  if (!db) { toast('Sem conexão com as músicas salvas. Tente de novo.'); return false; }
  const d = { ...clone(s), rev: M.uid() }; delete d.id;
  try { const ref = db.doc('songs/' + s.id), raw = !boss() && (await ref.get()).data();
    if (raw) { const old = songs.find(x => x.id === s.id), put = f => { const o = { ...raw[f] }, a = old?.[f] || {}, b = d[f] || {}; for (const k in b) if (JSON.stringify(b[k]) !== JSON.stringify(a[k])) o[k] = b[k]; for (const k in a) if (!(k in b)) delete o[k]; return o; }; const vs = put('vs'), mt = put('mt'), own = put('in'), { rev } = d; for (const k in d) delete d[k]; Object.assign(d, clone(raw), { vs, mt, rev, ...((raw.in || Object.keys(own).length) && { in: own }) }); }
    await ref.set(d); const o = clean({ ...d, id: s.id }), i = songs.findIndex(x => x.id === s.id); i < 0 ? songs.push(o) : songs[i] = o; return true; }
  catch (e) { toast('Não salvou. Você precisa de permissão para editar, ou a internet caiu.'); return false; }
};
// no máximo 2 versões por música, além da geral; quem já passou disso não perde nada, só não ganha outra
const MAXV = 2, comV = s => Object.keys(s?.vs || {}).filter(m => nameOf(m)), cheia = s => comV(s).length >= MAXV;
const minNow = s => { const m = inCult(s)?.m || (cid() ? '' : my(s).m) || dv; return mins.some(x => x.id === m) ? m : ''; };
const save = async (force, who) => {
  if (busy) return toast('Espere o áudio terminar');
  const now = songs.find(s => s.id === draft.id);
  if (!force && boss() && !isNew && now && now.rev !== draft.rev) return ask('Outra pessoa salvou esta música', 'Se você salvar agora, a sua versão fica no lugar da dela.', 'saveforce', 'Salvar a minha');
  if (!isNew && !hist.length) return act.cancelok();
  // N = música guardada já com os títulos e partes desta tela: o resto da conta só enxerga o que mudou nas cifras, na letra ou nas vozes
  if (!isNew && now) for (const c of draft.sections.filter(c => c.f === 2 && !c.n.trim() && c.lines.every(l => !l.x.trim() && !l.ev.length))) { draft.sections = draft.sections.filter(x => x !== c); (draft.op ||= []).push({ fora: c.id }); }
  if (!isNew && draft.op) { const tem = new Set(linesOf(draft).filter(l => l.x.trim() || l.ev.length).map(l => bare(l.id))), sai = new Set(draft.op.filter(o => o.lin && !tem.has(o.lin)).map(o => o.lin)); if (sai.size) { for (const c of draft.sections) c.lines = c.lines.filter(l => !sai.has(bare(l.id))); draft.op = draft.op.filter(o => !sai.has(o.lin)); if (draft.h) draft.h = draft.h.filter(k => !sai.has(bare(k))); } }
  if (!isNew && now && cid() && pref.tab !== 'musicos') return salvaZ(now);
  const op = !isNew && now && draft.op?.length ? draft.op : null, T = !isNew && now ? juntaTT([...(rawV(now, dv)?.tt || []), ...(op || [])]) : [], N = now && T.length ? { ...now, sections: poeTT(now.sections, T) } : now;
  const mus = pref.tab === 'musicos', to = !isNew && mus ? minNow(draft) : '', F = `data-f="${force ? 1 : ''}"`, item = inCult(draft), open0 = !isNew && now && (mus ? openI(N, dv) : vozOpen(N, dv));
  const same = who == null && !op && !isNew && now && JSON.stringify(draft.sections) === JSON.stringify(open0.sections); // só mudou nome, tom original, bpm...
  if (same && !boss()) return act.cancelok();
  const lyr = !mus && !isNew && now && newText(draft, open0); // a letra mudou
  if (!mus && !isNew && !same) who = ''; // na Voz, pelo Banco: vale para todos
  if (who == null && !same && !isNew) return open_(`<h3>Salvar para quem?</h3>${inst() ? `<p>${op ? 'Títulos e partes mudam em todas as abas. As cifras, só na aba ' + esc(instName()) + '.' : `Só a aba ${esc(instName())}. As outras não mudam.`}</p>` : ''}<div class="role"><button data-a="saveto" ${F}${fala(`><b>Criar versão para ministro</b>Escolha um ou mais ministros</button>`)}${mus && inst() && !op ? `<button data-a="savefor" data-v="" ${F}><b>${origName()}</b>Vira o padrão desta aba, sem mexer na Geral</button>` : boss() ? `<button data-a="savefor" data-v="" ${F}><b>Alterar para todos</b>Muda a música do banco</button>` : ''}${item ? `<button data-a="savefor" data-v="*" ${F}${fala(`><b>Alterar só neste culto</b>Ajuste rápido, some na virada da semana</button>`)}` : ''}</div><button data-a="shut">Voltar</button>`, 'mid');
  if (!who && !same && !boss() && (!inst() || op)) return;
  if (op && !draft.fz) { shut(); if (!await salvaTT(now, who, T, op)) return render(); const z = songs.find(s => s.id === draft.id); draft.rev = z.rev; draft.fz = 1; if (!mudouMais(z, T)) { sweep(added, new Map()); added = new Map(); return pronto(who); } return save(true, who || ''); }
  if (!mus && !isNew && now && !same) return saveVoz(now, lyr, N);
  if (inst() && now && !same) return saveIns(now, who, N);
  const trim = v => { for (const x of [...Object.values(v.l), ...v.add.flatMap(x => x.s.lines)]) x.ev = x.ev.map(e => e.t ? { ...e, t: e.t.trim() } : e); return v; }, META = ['title', 'artist', 'key', 'orig', 'bpm', 'time'];
  if (who === '*') { const base = now || draft, v = { ...trim(takeV(draft, N || draft)), ...keepV(op ? inCult(draft)?.a : own(base, dv)), k: base.key, x: Object.fromEntries((N || base).sections.flatMap(c => c.lines.map(l => [l.id, l.x]))) }, old = item?.a; let ok = false; shut();
    await setCult(cid(), a => { ok = true; return a.map(x => x.s === draft.id ? { ...x, v: '*', a: v } : x); });
    if (!ok || JSON.stringify(inCult(draft)?.a?.l) !== JSON.stringify(v.l)) return; pn = null; cop = false; sweep(new Map([...audios({ vs: old ? { a: old } : {} }), ...added]), new Map()); added = new Map(); draft = null; dv = ''; hist = []; pend = null; toast(fala('Alterado só neste culto')); return render(); }
  const list = who ? [].concat(who) : null;
  shut(); let d = draft; pn = null; cop = false;
  if (list || same) { d = clone(now); for (const k of META) d[k] = draft[k]; if (list) { const v = trim(takeV(draft, N)); d.vs = { ...d.vs, ...Object.fromEntries(list.map(m => { const o = now.vs[m] || own(now, dv); return [m, clone({ ...v, ...keepV(o) })]; })) }; } }
  else { d = clone(draft); if (mus && now) unorder(d, N, dv); delete d.h; delete d.op; delete d.fz; if (now) { d.vs = clone(now.vs); if (mus) for (const m of [dv, to]) if (d.vs[m]) { const { tt, ...o } = keepV(d.vs[m]); if (Object.keys(o).length) d.vs[m] = { em: iso(new Date()), l: Object.fromEntries(Object.entries(m === dv ? takeV(draft, N).l : d.vs[m].l).filter(([k]) => k.includes('~'))), add: [], ...o }; else delete d.vs[m]; } } syncV(d, now); }
  if (!who && !same) for (const s of d.sections) s.lines = s.lines.map(l => ({ ...l, ev: l.ev.map(e => e.t ? { ...e, t: e.t.trim() } : e) })).filter((l, i, a) => l.x.trim() || l.ev.length || s.f === 2 && a.length === 1 || usaQ(now, l));
  if (!who && !same) d.sections = d.sections.filter(s => s.lines.length && (s.n.trim() || s.lines.some(l => l.x.trim() || l.ev.length)));
  if (await write(d)) { sweep(new Map([...audios(now), ...added]), audios(d)); added = new Map(); if (isNew) delete my(d).n; const fresh = isNew, p = pend; draft = null; dv = '';
    if (same) {} else if (cid()) { const i = inCult(d), mine = list && i?.m && list.includes(i.m), show = list && !i?.m;
      if (i && (!list || mine || show) && (i.v != null || i.a || show)) await setCult(cid(), a => a.map(x => { if (x.s !== d.id) return x; const { v, a: _, ...o } = x; return show ? { ...o, v: list[0] } : o; })); }
    else if (!list || list.includes(my(d).m)) delete my(d).v; else if (!my(d).m) my(d).v = list[0]; keep(); isNew = false; hist = []; pend = null;
    if (fresh && p) { await setCult(p.c, a => placed(a, d.id, p.swap), fala('Salva no banco e colocada no culto')); bank = false; swap = ''; go('c-' + p.c + '--' + d.id); render(); if (cult(p.c).items.some(i => i.s === d.id)) minAsk(p.c, d.id); return; } else { if (fresh) go(d.id); toast(list ? `Versão de ${list.map(nameOf).join(' e ')} salva` : 'Salvo para voz e instrumentistas'); }
    render(); } else render();
};
// títulos e partes: gravados antes do resto, no lugar escolhido (música, versão do ministro ou só este culto)
const fora = T => T.filter(o => o.fora).map(o => o.fora);
const comTT = (v, T) => { v = clone(v); const rm0 = v.rm || [], ja = new Set((v.tt || []).map(o => o.novo)), x = fora(T); if (x.length) { v.rm = [...new Set([...(v.rm || []), ...x])]; if (v.q) v.q = v.q.filter(y => !x.includes(y.i)); T = T.filter(o => !o.fora); } const q = v.q; v.tt = clone(T); if (!T.length) delete v.tt; if (q) { const D = draft.sections, tem = new Set(q.map(x => x.i)); for (let k = D.length - 1; k >= 0; k--) { const c = D[k]; if (tem.has(c.id) || c.of || !T.some(o => o.novo === c.id)) continue; const z = D.slice(k + 1).find(x => tem.has(x.id)), j = z ? q.findIndex(x => x.i === z.id) : q.length; q.splice(j, 0, { i: c.id }); tem.add(c.id); } } if (v.rm) for (const o of T) if (o.lid && !ja.has(o.novo) && rm0.includes(o.id) && !v.rm.includes(o.novo)) v.rm.push(o.novo); v.em = iso(new Date()); return v; };
const salvaTT = async (now, who, T, op) => { const meu = () => { const { k, x, ...o } = clone(own(now, dv) || { l: {}, add: [] }); return o; }, item = inCult(now), limpo = v => { const { tt, ...o } = v; return o; };
  if (who === '*') { let ok = false; const a = { ...comTT(meu(), T), k: now.key, x: textOf({ sections: poeTT(now.sections, T) }) }; await setCult(cid(), l => l.map(x => { if (x.s !== now.id) return x; ok = true; return { ...x, v: '*', a: clone(a) }; })); return ok && JSON.stringify(inCult(now)?.a?.tt || []) === JSON.stringify(cleanQ({ tt: a.tt }).tt || []) && fora(T).every(k => inCult(now).a.rm?.includes(k)); }
  const d = clone(now), list = who ? [].concat(who) : null, soma = v => comTT(v, juntaTT([...(v.tt || []), ...T]));
  if (list) { for (const m of list) d.vs[m] = soma(d.vs[m] || meu()); if (!await write(d)) return false; await afterList(now, list, v => ({ ...soma(v), k: v.k, x: v.x })); return true; }
  d.sections = poeTT(d.sections, T).map(clone); for (const v of layersOf(d)) { if (v.add) v.add = v.add.filter(a => !fora(T).includes(a.s.id)); for (const a of v.add || []) a.s = poeTT([a.s], T.filter(o => !o.l && !o.lid && !o.lin))[0] || a.s; for (const f of ['rm', 'u']) if (v[f]) for (const o of T) if (o.lid && v[f].includes(o.id)) v[f].push(o.novo); }
  if (d.vs[dv]) d.vs[dv] = limpo(comTT(d.vs[dv], T)); syncV(d, now); if (!await write(d)) return false; sweep(audios(now), new Map([...audios(d), ...audios(draft)]));
  if (dv === '*' && item?.a?.tt) await setCult(cid(), l => l.map(x => x.s === now.id && x.a ? { ...x, a: limpo(comTT(x.a, T)) } : x)); return true; };
// além dos títulos, mudou cifra, letra, voz, ordem ou dados da música?
const mudouMais = (z, T) => { const mus = pref.tab === 'musicos', b = { ...z, sections: poeTT(z.sections, T) }, x = mus ? openI(b, dv) : vozOpen(b, dv), f = s => { const o = s.sections.map(c => JSON.stringify([c.id, c.of || '', c.u || 0, c.lines.filter(l => l.x.trim() || l.ev.length).map(l => [l.id, l.x, l.who, sig(l)])])); return (mus ? o.sort() : o).join(); };
  return f(x) !== f(draft) || ['title', 'artist', 'key', 'orig', 'bpm', 'time'].some(k => (x[k] || '') !== (draft[k] || '')); };
const pronto = who => { const l = who && who !== '*' ? [].concat(who) : null; draft = null; dv = ''; hist = []; isNew = false; pend = null; pn = null; cop = false; toast(who === '*' ? fala('Alterado só neste culto') : l ? `Versão de ${l.map(nameOf).join(' e ')} salva` : 'Salvo para todos'); render(); };
// o que a versão guarda além das cifras da Geral
const keepV = o => clone(Object.fromEntries(['w', 'in', 'q', 'rm', 'tt'].filter(k => o?.[k]).map(k => [k, o[k]])));
// depois de salvar para ministros: no culto, a tela passa a mostrar a versão; o ajuste do culto, se está em uso, recebe a mesma mudança
const afterList = async (now, list, mod) => { const c = cid(), item = inCult(now);
  if (c && item) { if (item.v === '*' && item.a) await setCult(c, l => l.map(x => x.s === now.id && x.a ? { ...x, a: mod(x.a) } : x)); else if (!item.m || list.includes(item.m) && item.v != null) await setCult(c, l => l.map(x => { if (x.s !== now.id) return x; const { v, ...o } = x; return item.m ? o : { ...o, v: list[0] }; })); }
  else if (!c) { const p = my(now); if (list.includes(p.m)) delete p.v; else if (!p.m) p.v = list[0]; keep(); } };
const textOf = s => Object.fromEntries(linesOf(s).map(l => [l.id, l.x]));
// instrumento: guarda, dentro da versão, só as linhas que ele mudou; a Geral e os outros instrumentos ficam como estavam
const usaQ = (s, l) => vaziaQ(l) && layersOf(s).some(v => v.l[l.id]?.ev?.length);
const saveIns = async (now, who, N) => {
  const op = draft.op?.length, i = inst(), nm = instName(), was = withI(N, dv, i), D = backI(draft, N, dv), c = cid(), item = inCult(now), list = who && who !== '*' ? [].concat(who) : null, old = item?.a; shut();
  for (const l of linesOf(D)) l.ev = l.ev.map(e => e.t ? { ...e, t: e.t.trim() } : e);
  const mod = (v, s = now) => ({ ...putIn(v, i, takeI(D, baseI({ ...s, vs: { ...s.vs, _: { ...v, em: '' } } }, '_', i), was)), em: iso(new Date()) }), seed = () => { const { k, x, ...o } = clone((op && who === '*' ? inCult(now)?.a : own(now, dv)) || { l: {}, add: [] }); return o; };
  const star = v => ({ ...v, k: now.key, x: textOf(N) }), done = t => { sweep(new Map([...audios(now), ...audios({ vs: old ? { a: old } : {} }), ...added]), new Map()); added = new Map(); draft = null; dv = ''; hist = []; pend = null; pn = null; cop = false; toast(t); render(); };
  const putA = async v => { let ok = false; await setCult(c, l => l.map(x => { if (x.s !== now.id) return x; ok = true; return { ...x, v: '*', a: clone(star(v)) }; })); const f = o => JSON.stringify(cleanV(clone(o || {}), new Map()).in || {}); return ok && f(inCult(now)?.a) === f(v); };
  if (who === '*') return await putA(mod(seed())) ? done(fala('Alterado só neste culto')) : render();
  const d = clone(now);
  if (list) for (const m of list) d.vs[m] = mod(now.vs[m] ? clone(now.vs[m]) : seed());
  else { const L = takeI(D, i === 'bateria' ? noChord(now) : now, was);
    if (dv) { const g = withV(now, dv), open = new Map(linesOf(was).map(l => [l.id, sig(l)])), had = now.in?.[i]?.l || {}, mine = new Map(linesOf(D).map(l => [l.id, sig(l)])), hid = own(now, dv)?.h || [], ids = new Set(linesOf(now).map(l => l.id));
      L.add = L.add.filter(x => !g.sections.some(s => s.id === x.s.id)); if (L.h && !(L.h = L.h.filter(k => !hid.includes(k))).length) delete L.h;
      L.l = { ...had, ...Object.fromEntries(Object.entries(L.l).filter(([k]) => ids.has(k) && open.get(k) !== mine.get(k))) }; }
    const { in: x } = putIn({ in: d.in }, i, L); if (x) d.in = x; else delete d.in; if (dv && dv !== '*') d.vs[dv] = mod(d.vs[dv], d); }
  if (!await write(d)) return render();
  if (list) await afterList(now, list, v => star(mod(adj(now) || v))); else if (dv === '*') await putA(mod(seed(), d));
  done(list ? `${nm}: versão de ${list.map(nameOf).join(' e ')} salva` : `${origName()} salva`); };
// Voz pelo Banco (editor): vale para todos
const saveVoz = async (now, lyr, N) => {
  const open = vozOpen(N, dv), moved = seqOf(draft) !== seqOf(open), z = vocalOf(draft, N, open), done = t => { draft = null; dv = ''; hist = []; isNew = false; pend = null; pn = null; toast(t); render(); }; shut();
  let d = clone(now); const was = new Map(linesOf(open).map(l => [l.id, l.who])), orig = new Map(linesOf(now).map(l => [l.id, l.who])), mine = new Map(linesOf(draft).filter(l => was.get(l.id) !== l.who).map(l => [l.id, l.who]));
  if (lyr) { d = clone(draft); d.vs = clone(now.vs); delete d.h; delete d.op; delete d.fz; for (const l of linesOf(d)) if (!mine.has(l.id) && orig.has(l.id)) l.who = orig.get(l.id); }
  else { if (moved) d.sections = clone(order(d.sections, z)); for (const l of linesOf(d)) if (mine.has(l.id)) l.who = mine.get(l.id); }
  solid(d); for (const s of d.sections) s.lines = s.lines.filter((l, i, a) => l.x.trim() || l.ev.length || s.f === 2 && a.length === 1 || usaQ(now, l)); d.sections = d.sections.filter(s => s.lines.length); syncV(d, now);
  if (!await write(d)) return render(); sweep(audios(now), audios(d)); done('Salvo para voz e instrumentistas'); };
// Voz por um culto: guarda em z só a diferença para a versão da banda
const salvaZ = async now => { const z0 = inCult(now)?.z || {}, o = rawV0(now, dv), tt = juntaTT([...(z0.tt || []), ...(draft.op || [])]).filter(x => !x.fora), base = cutO(now, comZ(o, { tt })), D = draft.sections, fica = new Set(D.map(c => c.id));
  const ids = base.sections.map(c => c.id), sai = ids.filter(k => !fica.has(k)), igual = JSON.stringify(ids.filter(k => fica.has(k))) === JSON.stringify(D.map(c => c.id)), rm = [...sai, ...(z0.rm || []).filter(k => !ids.includes(k) && !fica.has(k))], q = igual ? null : D.map(c => ({ i: c.id, ...(c.of && { c: c.of }) }));
  const era = new Map(linesOf(base).map(l => [l.id, l.who])), meu = new Map(linesOf(draft).map(l => [l.id, l.who])), w = Object.fromEntries(Object.entries(z0.w || {}).filter(([k]) => !meu.has(k)));
  for (const [k, v] of meu) { const b = bare(k), de = k === b ? era.get(k) : o?.w?.[k] ?? meu.get(b) ?? z0.w?.[b] ?? era.get(b); if (de !== v) w[k] = v; }
  const z = cleanZ({ w, rm, q, tt }), tem = Object.keys(z).length; shut(); let ok = false;
  await setCult(cid(), l => l.map(({ z: _, ...x }) => x.s === now.id ? (ok = true, { ...x, ...(tem && { z: clone(z) }) }) : { ...x, ...(_ && { z: _ }) }));
  if (!ok || JSON.stringify(inCult(now)?.z || {}) !== JSON.stringify(z)) return render(); draft = null; dv = ''; hist = []; pend = null; pn = null; toast(fala('Salvo só neste culto, para todos')); render(); };
const placed = (a, s, old) => a.some(i => i.s === s) ? a : old && a.some(i => i.s === old) ? a.map(i => i.s === old ? { s } : i) : [...a, { s }];
const setCult = async (c, f, msg) => {
  if (!db) return toast('Sem conexão com as músicas salvas. Tente de novo.');
  try { const ref = db.doc('cultos/' + c), old = (await ref.get()).data(), v = cleanC({ ...(old ? clone(old) : cult(c)), id: c }); v.items = f(v.items);
    const { id: _, ...n } = v, d = old ? { ...clone(old), items: n.items } : n; await ref.set(d); const i = cults.findIndex(x => x.id === c); i < 0 ? cults.push(v) : cults[i] = v; if (msg) toast(msg); }
  catch { toast('Não salvou. Você precisa de permissão para editar, ou a internet caiu.'); }
  render();
};
const byName = (a, b) => a.n.localeCompare(b.n, 'pt');
const secOf = b => draft.sections.findIndex(s => s.id === b.dataset.s);
const NEXT = { min: 'back', back: 'all', all: 'min' };
const setN = (s, n) => { const v = ((n % 12) + 12) % 12, i = inCult(s); if (!i) { my(s).n = v; keep(); return render(); }
  // no culto, o tom é da banda toda: junta os toques seguidos e guarda uma vez
  const own = i.m && s.mt[i.m] || s.key, p = kp = { s: s.id, c: cid(), k: M.dist(own, M.move(s.key, v)) ? M.move(s.key, v) : '' }; render(); clearTimeout(kt);
  kt = setTimeout(async () => { await setCult(p.c, a => a.map(x => { if (x.s !== p.s) return x; const { k, ...o } = x; return p.k ? { ...o, k: p.k } : o; })); if (kp === p) { kp = null; render(); } }, 350); };

const moveTo = (sid, to) => setCult(cid(), a => { const i = a.findIndex(x => x.s === sid); if (i >= 0) a.splice(to, 0, ...a.splice(i, 1)); return a; });
// quem ministra: ctx.c = culto ('' quando é a música aberta no banco), ctx.s = música
let ctx = null;
const minAsk = (c, sid) => { if (semCantor()) return; ctx = { c, s: sid }; const s = songs.find(x => x.id === sid); if (!s) return; const now = c ? cult(c).items.find(i => i.s === sid)?.m : my(s).m;
  open_(`<h3>${c ? `${fala(`Quem vai ministrar “`)}${esc(s.title)}”?` : fala('Selecionar ministro')}</h3><div class="old">${mins.map(m => `<button data-a="minpick" data-v="${esc(m.id)}" data-on="${m.id === now}"><b>${esc(m.n)}</b><span ${s.mt[m.id] ? `class="tn" data-tone="${esc(m.id)}"` : ''}>${s.mt[m.id] ? 'Tom ' + esc(s.mt[m.id]) : 'Escolher o tom'}</span></button>`).join('')}${fala(`</div><p>Para mudar o tom de um ministro, segure 2 segundos em cima do tom.</p>`)}${boss() ? fala(addMin0) : ''}<button style="width:100%" data-a="${now ? 'minnone' : 'shut'}">${now ? fala('Tirar o ministro') : c ? 'Decidir depois' : 'Voltar'}</button>${boss() ? '<button class="plain" style="width:100%" data-a="minlist">Editar nomes</button>' : ''}`); };
const addMin0 = ('<label>Novo ministro<span class="row"><input id="m-n" class="g" style="width:auto" maxlength="40" autocomplete="off" placeholder="Nome"><button data-a="minadd">Adicionar</button></span></label>');
const minTone = m => { const s = songs.find(x => x.id === ctx.s); ctx.m = m; open_(`<div class="row nw mtop"><h3 class="g">Tom de ${esc(nameOf(m))} em “${esc(s.title)}”</h3>${s.mt[m] ? `<button class="bin" data-a="mintoff" aria-label="Tirar o tom e deixar em aberto">${BIN}</button>` : ''}</div>${pick(M.keys(s.key), 'minkey', s.mt[m])}<p>Fica salvo na música, para as próximas vezes. O original é ${esc(s.orig || s.key)}.${s.mt[m] ? ' A lixeira deixa o tom em aberto.' : ''}</p><div class="row"><button data-a="shut">Voltar</button>${s.mt[m] ? '' : '<button data-a="minopen">Deixar em aberto</button>'}</div>`); };
const insL = () => Object.entries(pref.insx || {}).sort((a, b) => a[1].o - b[1].o), insF = (off = 0) => Object.entries(INST).filter(([k]) => !!pref.insoff?.[k] === !!off);
// adicionar (ou corrigir) instrumento: nome e o que ele puxa da Geral
const insForm = (k = '') => { const x = pref.insx?.[k] || { n: '', c: 1 }; open_(`<h3>${k ? 'Editar' : 'Adicionar'} instrumento</h3><label>Nome do instrumento<input id="in-n" maxlength="24" autocomplete="off" enterkeyhint="done" placeholder="Flauta" value="${esc(x.n)}"></label><fieldset class="inp"><legend>Este instrumento vai puxar</legend>${[['c', 'Cifra'], ['t', 'Tablatura'], ['p', 'Partitura']].map(([v, n]) => `<label><input type="checkbox" id="in-${v}" ${x[v] ? 'checked' : ''}><span>${n}${v === 'p' ? '<small>Em desenvolvimento</small>' : ''}</span></label>`).join('')}</fieldset><button class="pri" style="width:100%" data-a="insgrava" data-v="${esc(k)}">${k ? 'Salvar' : 'Adicionar'}</button><button style="width:100%;margin-top:8px" data-a="insger">Voltar</button>`); if (!k) $('#in-n').focus(); };
// "Editar", no fim da lista de instrumentos (só o editor). Os que já vêm no app não são apagados: saem da lista e podem voltar, com as cifras deles. Ficam em instrumentos/padrao = {off: {sax: 1}}
const insGer = () => { const bin = (a, k, n) => `<button class="bin" data-a="${a}" data-v="${esc(k)}" aria-label="Excluir ${esc(n)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg></button>`, f = insF(), l = insL(), o = insF(1); open_(`<h3>Editar instrumentos</h3><div class="names">${f.map(([k, n]) => `<div class="row"><b class="g inn">${n}</b>${bin('insoff', k, n)}</div>`).join('')}${l.map(([k, x]) => `<div class="row"><button class="g inn" data-a="insed" data-v="${esc(k)}">${esc(x.n)}<small>Editar</small></button>${bin('insdel', k, x.n)}</div>`).join('')}</div><button class="pri" style="width:100%" data-a="insnovo">Adicionar instrumento</button>${o.length ? `<h4 class="inh">Fora da lista</h4><div class="names">${o.map(([k, n]) => `<div class="row"><span class="g inn">${n}</span><button data-a="inson" data-v="${k}">Voltar para a lista</button></div>`).join('')}</div>` : ''}<button style="width:100%;margin-top:8px" data-a="shut">Pronto</button>`); };
const insPoe = async (k, v) => { const off = { ...pref.insoff }; if (v) off[k] = 1; else delete off[k]; if (!db) return toast('Sem conexão com as músicas salvas.'); try { await db.doc('instrumentos/padrao').set({ off }); } catch { return toast('Não salvou. Veja a internet ou sua permissão.'); } pref.insoff = off; if (off[pref.inst]) { pref.inst = ''; act.mute(); } keep(); render(); insGer(); };
const minList = () => open_(`${fala(`<h3>Ministros</h3><div class="names">`)}${mins.map(m => `<div class="row"><span class="g">${esc(m.n)}</span><button class="bin" data-a="mindel" data-v="${esc(m.id)}" aria-label="Apagar ${esc(m.n)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg></button></div>`).join('') || '<p>Nenhum nome ainda.</p>'}</div>${fala(addMin0)}<button style="width:100%" data-a="shut">Pronto</button>`);
const setMin = async m => { const s = songs.find(x => x.id === ctx.s), k = m && s.mt[m], c = ctx.c; shut();
  if (!c) { const p = my(s); p.m = m; delete p.v; p.n = k ? M.dist(s.key, k) : 0; keep(); return render(); }
  const p = pref.songs[c + '/' + s.id]; if (p) { delete p.n; keep(); }
  await setCult(c, a => a.map(i => i.s === s.id ? { s: i.s, ...(m && { m }), ...(i.z && { z: i.z }), ...(i.a && { a: i.a, ...(i.v === '*' && { v: '*' }) }) } : i), m ? `${nameOf(m)}${fala(` ministra, `)}${k ? 'tom ' + k : 'tom em aberto'}` : fala('Sem ministro definido')); };
// ---------- grade dos cultos ----------
// gr: mudança em andamento. t = add | mod | del; k, w, h = culto; nw, nh = dia e horário novos; when = now | next | id do culto (ou data, ao adicionar)
let gr = null;
const monNow = () => iso(week().a), dm = d => noon(d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }), wk = f => (f.w + 6) % 7;
const gName = (f, m = monNow()) => svc(plus(m, wk(f)), f.h, gridOn(m).some(x => x.k === f.k) ? gridOn(m) : [...gridOn(m), f]) + ', ' + hour(f);
const rowsG = () => { const m = monNow(), a = gridOn(m), b = gridOn(plus(m, 7)); return [...a.map(f => { const n = b.find(x => x.k === f.k); return { ...f, note: !n ? 'Sai na próxima semana' : n.w !== f.w || n.h !== f.h ? 'Na próxima semana: ' + gName(n, plus(m, 7)) : '' }; }), ...b.filter(f => !a.some(x => x.k === f.k)).map(f => ({ ...f, note: 'Entra na próxima semana' }))].sort((x, y) => wk(x) - wk(y) || (x.h < y.h ? -1 : 1)); };
const gradeDlg = () => { const m = monNow(), undo = (v, t) => `<div class="row"><span class="g">${esc(t)}</span><button data-a="grundo" data-v="${esc(v)}">Desfazer</button></div>`;
  const once = [...Object.keys(grade.off).filter(c => c >= m && gridOn(c.slice(0, 10)).some(f => f.k === c.slice(11))).map(c => [c, undo('off|' + c, `${fala(`Sem culto: `)}${cult(c).o}, ${dm(cult(c).d)}`)]), ...cults.filter(c => !/-e-/.test(c.id) && c.id >= m && live(c)).filter(c => { const f = gridOn(c.id.slice(0, 10)).find(x => x.k === c.id.slice(11)); return c.d !== c.id.slice(0, 10) || c.h !== f.h; }).map(c => [c.id, undo('mod|' + c.id, `Só uma vez: ${c.o}, ${dm(c.d)}, ${hour(c)}`)])].sort((x, y) => x[0] < y[0] ? -1 : 1).map(x => x[1]);
  const later = grade.v.filter(x => x.from > m).map(x => undo('v|' + x.from, `Grade nova a partir de ${dm(x.from)}`));
  open_(`${fala(`<h3>Alterar grade</h3><p>Toque num culto para mudar ou tirar.</p><div class="old gl">`)}${rowsG().map(f => `<button data-a="grsvc" data-v="${esc(f.k)}"><b>${esc(gName(f, gridOn(m).some(x => x.k === f.k) ? m : plus(m, 7)))}</b>${f.note ? `<span>${esc(f.note)}</span>` : ''}</button>`).join('')}${fala(`</div><button class="pri" style="width:100%" data-a="gradd">Adicionar culto</button>`)}${once.length || later.length ? `<div class="names" style="margin-top:14px">${[...later, ...once].join('')}</div>` : ''}<button style="width:100%;margin-top:8px" data-a="shut">Pronto</button>`); };
const gForm = t => open_(`<h3>${esc(t)}</h3><label>Dia<select id="g-w">${[1, 2, 3, 4, 5, 6, 0].map(w => `<option value="${w}" ${w === gr.w ? 'selected' : ''}>${DAYS[w]}</option>`).join('')}</select></label><label>Horário<input id="g-h" type="time" value="${gr.h}"></label><div class="row"><button data-a="grade">Voltar</button><button class="pri g" data-a="grform">Continuar</button></div>`);
const gKind = () => open_(`<h3>É fixo ou esporádico?</h3><div class="role"><button data-a="grfix"><b>Fixo</b>Vale para todas as semanas</button><button data-a="gronce"><b>Esporádico</b>Vale só uma vez</button></div><button data-a="grade">Cancelar</button>`, 'mid');
// próximas datas em que a mudança pode valer uma vez só
const datesG = () => { const m = monNow(), out = []; for (let i = 0; i < 8; i++) { const a = plus(m, 7 * i), f = gr.t === 'add' ? gr : gridOn(a).find(x => x.k === gr.k); if (!f) continue; const d = plus(a, wk(f)), c = gr.t === 'add' ? { d, h: f.h } : cult(d + '-' + gr.k); if (over(c) || gr.t !== 'add' && grade.off[c.id]) continue; out.push({ v: gr.t === 'add' ? d : c.id, d: c.d, now: !i, next: i === 1 }); } return out; };
// culto desta semana, ainda por acontecer e com músicas, que a mudança tira da tela
const goneG = () => { if (gr.t !== 'del') return null; const m = monNow(), f = gridOn(m).find(x => x.k === gr.k), c = f && cult(plus(m, wk(f)) + '-' + f.k); return c && (gr.when === 'now' || gr.when === c.id) && live(c) && !over(c) && c.items.length ? c : null; };
const NOPE = 'Não salvou. Você precisa de permissão para editar, ou a internet caiu.';
const saveG = async f => { if (!db) { toast('Sem conexão com as músicas salvas. Tente de novo.'); return false; } try { const ref = db.doc('cultos/grade'), g = cleanG(clone((await ref.get()).data() || {})); if (f(g) === false) return false; await ref.set(clone(g)); grade = g; cults = cults.map(cleanC); return true; } catch { toast(NOPE); return false; } };
const putC = async (c, p) => { if (!db) { toast('Sem conexão com as músicas salvas. Tente de novo.'); return false; } try { const ref = db.doc('cultos/' + c), old = (await ref.get()).data(), v = cleanC({ ...(old ? clone(old) : cult(c)), ...p, id: c }), { id: _, ...d } = v; await ref.set(d); const i = cults.findIndex(x => x.id === c); i < 0 ? cults.push(v) : cults[i] = v; return true; } catch { toast(NOPE); return false; } };
const same_ = (l, w, h, k) => l.some(f => f.w === w && f.h === h && f.k !== k);
const runG = async (b, to) => { b.disabled = true; const { t, k, when } = gr, m = monNow(), w = t === 'mod' ? gr.nw : gr.w, h = t === 'mod' ? gr.nh : gr.h, fixed = when === 'now' || when === 'next', gone = goneG(); let ok = false, msg = '';
  if (gone && to) { await setCult(to, a => [...a, ...gone.items.filter(i => !a.some(x => x.s === i.s))]); if (!gone.items.every(i => cult(to).items.some(x => x.s === i.s))) { b.disabled = false; return; } }
  const f0 = gridOn(m).find(x => x.k === k), c0 = f0 && clone(cult(plus(m, wk(f0)) + '-' + k));
  if (fixed) { const from = when === 'now' ? m : plus(m, 7);
    ok = await saveG(g => { const base = gridOn(from, g).map(({ k, w, h }) => ({ k, w, h }));
      if (t !== 'del' && same_(base, w, h, k)) { toast(fala('Já existe um culto nesse dia e horário')); return false; } if (t === 'del' && base.length < 2) { toast(fala('A grade precisa de pelo menos um culto')); return false; }
      // culto que volta no mesmo dia e horário recupera o lugar antigo, com as músicas
      const nk = t === 'add' && ([...g.v.flatMap(x => x.l), ...FIXED].find(f => f.w === w && f.h === h && !g.v.some(x => x.from >= from && x.l.some(y => y.k === f.k)) && !base.some(y => y.k === f.k))?.k || 'g' + M.uid());
      const op = l => t === 'del' ? l.filter(f => f.k !== k) : t === 'mod' ? l.map(f => f.k === k ? { k, w, h } : f) : [...l, { k: nk, w, h }];
      const later = g.v.filter(x => x.from > from).map(x => ({ from: x.from, l: op(x.l) })); g.v = [...g.v.filter(x => x.from < from), { from, l: op(base) }, ...later]; if (nk) delete g.off[plus(from, wk({ w })) + '-' + nk]; });
    // já nesta semana: as músicas do culto acompanham o dia novo
    if (ok && t === 'mod' && when === 'now' && c0 && !over(c0)) { const n = plus(m, wk({ w })) + '-' + k; if (n === c0.id ? cults.some(c => c.id === n) : c0.items.length) await putC(n, { d: n.slice(0, 10), h, items: c0.items }); if (n !== c0.id && c0.items.length) await putC(c0.id, { items: [] }); }
    msg = when === 'now' ? 'Grade alterada já nesta semana' : 'Grade alterada a partir de ' + dm(from); }
  else if (t === 'add') { const c = `${when}-e-${M.uid()}`; ok = await putC(c, { d: when, h, o: svc(when, h), items: [] }); msg = fala('Culto adicionado em ') + dm(when); }
  else if (t === 'del') { ok = await saveG(g => { g.off[when] = 1; }); msg = fala('Culto cancelado só em ') + dm(when.slice(0, 10)); }
  else { const d = plus(monOf(when), wk({ w })); ok = await putC(when, { d, h }); msg = 'Alterado só nessa semana'; }
  if (ok && gone && to) await setCult(gone.id, () => []);
  b.disabled = false; if (!ok) return; gr = null; render(); gradeDlg(); toast(msg); };
const roleAsk = v => open_(`<h3>Voz ou instrumentista?</h3><div class="role"><button data-a="role" data-r="cantores" data-v="${esc(v)}${fala(`"><b>Voz</b>Letra com ministro e back</button><button data-a="role" data-r="musicos" data-v="`)}${esc(v)}${fala(`"><b>Instrumentista</b>Letra com cifras e riffs</button></div><p>Para mudar, volte e toque no culto de novo.</p>`)}`, 'mid');
const act = {
  editask: b => { spot = b?.dataset?.a === 'fe' ? here() : null; open_(`<h3>Editar letra</h3><div class="role"><button data-a="edittr"><b>Editar trechos</b>Frases ou blocos: quem canta e a ordem das partes${cid() ? fala('. Vale só neste culto') : ''}</button>${inCult(cur())?.z ? fala('<button data-a="zoff"><b>Desfazer as mudanças das vozes</b>Neste culto, volta à versão da banda</button>') : ''}<button data-a="mednew"><b>Criar medley</b>Juntar partes desta e de outras músicas</button></div>`, 'mid'); },
  edittr: () => { shut(); act.edit(); },
  zoff: () => ask('Desfazer as mudanças das vozes?', fala('Ordem, repetições, partes e quem canta voltam à versão que a banda escolheu, só neste culto.'), 'zoffok', 'Desfazer'),
  zoffok: async () => { const s = cur(); shut(); if (s) await setCult(cid(), a => a.map(({ z, ...x }) => x.s === s.id ? x : { ...x, ...(z && { z }) }), 'De volta à versão da banda'); },
  mednew: () => { const s = cur(), key = M.move(s.key, steps(s)); shut(); stop(); act.mute(); pend = null; form = { med: { from: s.id, c: cid(), key, parts: partsOf(s, key) } }; render(); scrollTo(0, 0); },
  medoff: () => ask('Descartar este medley?', 'As músicas do banco continuam como estão.', 'medoffok', 'Descartar'),
  medoffok: () => { shut(); form = null; render(); scrollTo(0, 0); },
  medout: b => { form.med.parts = form.med.parts.filter(c => c.id !== b.dataset.v); render(); },
  medbank: () => open_(`<h3>Adicionar do banco</h3><input id="mq" type="search" placeholder="Nome ou artista" aria-label="Buscar música no banco" style="margin-bottom:12px"><div class="old">${songs.map(s => `<button data-a="medpick" data-v="${esc(s.id)}" data-q="${esc(norm(s.title + ' ' + s.artist))}"><b>${esc(s.title)}</b><small>${esc(s.artist)}</small></button>`).join('')}</div><button data-a="shut">Voltar</button>`),
  medpick: b => { const s = songs.find(x => x.id === b.dataset.v); form.med.pick = { s: s.id, on: s.sections.map((_, i) => i) }; medBlocks(); },
  medtog: b => { const p = form.med.pick, i = +b.dataset.v; p.w = +$('#md-w').value; p.on = p.on.includes(i) ? p.on.filter(x => x !== i) : [...p.on, i]; const y = dlg.scrollTop; medBlocks(); dlg.scrollTop = y; },
  medadd: () => { const m = form.med, p = m.pick, s = songs.find(x => x.id === p.s), add = partsOf(s, m.key).filter((_, i) => p.on.includes(i)); if (!add.length) return toast('Escolha pelo menos uma parte'); m.parts.splice(+$('#md-w').value, 0, ...add); shut(); render(); toast(`“${s.title}” entrou no medley`); },
  medsave: () => { const m = form.med; if (!m.parts.length) return toast('Adicione pelo menos uma parte'); open_(`<h3>Salvar medley</h3><label>Nome do medley<input id="md-t" maxlength="90" value="${esc([...new Set(m.parts.map(c => c.m))].join(' + '))}${fala(`"></label><label>Ministro criador<select id="md-m"><option value="">Escolher</option>`)}${mins.map(x => `<option value="${esc(x.id)}">${esc(x.n)}</option>`).join('')}</select></label><p>O medley entra no banco como música nova, com letra e cifras.</p><div class="row"><button data-a="shut">Voltar</button><button class="pri g" data-a="medsaveok">Salvar</button></div>`); },
  medsaveok: async b => { const m = form.med, t = $('#md-t').value.trim(), by = $('#md-m').value, o = songs.find(x => x.id === m.from); if (!t) return toast('Escreva o nome do medley'); if (!by && mins.length) return toast(fala('Escolha o ministro criador')); b.disabled = true;
    const s = clean({ id: 'm-' + M.uid(), title: t, artist: by ? 'Medley de ' + nameOf(by) : 'Medley', key: m.key, bpm: o?.bpm, time: o?.time, mt: by ? { [by]: m.key } : {}, by, sections: m.parts });
    if (!await write(s)) { b.disabled = false; return; } form = null; shut();
    if (!m.c) { go(s.id); render(); scrollTo(0, 0); return toast('Medley salvo no banco'); }
    render(); open_(`<h3>Medley salvo no banco</h3><p>Colocar “${esc(t)}${fala(`” neste culto, no lugar de “`)}${esc(o?.title)}”?</p><div class="row"><button data-a="shut">Deixar só no banco</button><button class="pri g" data-a="medput" data-v="${esc(s.id)}${fala(`">Colocar no culto</button></div>`)}`); },
  medput: async b => { const c = cid(), old = id(), n = songs.find(x => x.id === b.dataset.v); shut(); await setCult(c, a => placed(a, n.id, old).map(i => i.s === n.id && n.by ? { ...i, m: n.by } : i), fala('Medley colocado no culto')); if (cult(c).items.some(i => i.s === n.id)) { go('c-' + c + '--' + n.id); scrollTo(0, 0); } },
  medkey: b => { const s = cur(), c = s.sections.find(x => x.id === b.dataset.s), k = M.move(baseOf(s, c), steps(s)); open_(`<h3>Mudar o tom a partir de “${esc(c.m)}”</h3>${M.keys(k) && `<div class="pick chs">${M.keys(k).map(x => `<button data-a="medkeyok" data-s="${esc(c.id)}" data-v="${esc(x)}" data-on="${x === k}">${esc(x)}</button>`).join('')}</div>`}<p>Vale para todos, desta parte até o fim. Se o medley mudar de tom depois, a distância continua a mesma.</p><button data-a="shut">Voltar</button>`); },
  medkeyok: async b => { const v = draft || clone(cur()), i = v.sections.findIndex(x => x.id === b.dataset.s), n = M.dist(M.move(baseOf(v, v.sections[i]), steps(v)), b.dataset.v); shut(); if (!n) return; if (draft) { mark(); snap = null; } v.sections.slice(i).forEach(c => shiftSec(c, v.key, n, twin(v, c))); for (const o of layersOf(v)) o.add.forEach(x => { const at = v.sections.findIndex(c => c.id === x.b); if (at < 0 || at > i) shiftSec(x.s, v.key, n, twin(v, x.s)); }); if (draft) return render(); if (await write(v)) toast('Tom mudado a partir daqui: ' + b.dataset.v); render(); },
  minask: () => minAsk(cid(), cur().id),
  minlist: () => { ctx = { ...ctx, list: 1 }; minList(); },
  minpick: b => songs.find(x => x.id === ctx.s).mt[b.dataset.v] ? setMin(b.dataset.v) : minTone(b.dataset.v),
  minnone: () => setMin(''), minopen: () => setMin(ctx.m),
  // tira só o tom do ministro nesta música; a versão de cifra dele e a escolha no culto ficam
  mintoff: async b => { const s = clone(songs.find(x => x.id === ctx.s)), m = ctx.m, { c } = ctx; b.disabled = true; delete s.mt[m]; if (!await write(s)) { b.disabled = false; return; }
    if (!c && my(s).m === m) { my(s).n = 0; keep(); } const i = c && cult(c).items.find(i => i.s === s.id); if (i?.m === m) { const p = pref.songs[c + '/' + s.id]; if (p) { delete p.n; keep(); } if (i.k) await setCult(c, a => a.map(x => { if (x.s !== s.id) return x; const { k, ...o } = x; return o; })); }
    render(); minAsk(c, s.id); toast(`Tom de ${nameOf(m)} ficou em aberto`); },
  minkey: async b => { const s = clone(songs.find(x => x.id === ctx.s)), m = ctx.m; b.disabled = true; s.mt[m] = b.dataset.v; if (await write(s)) { if (!ctx.ed || (ctx.c ? cult(ctx.c).items.find(i => i.s === s.id)?.m : my(s).m) === m) return setMin(m); toast(`Tom de ${nameOf(m)} agora é ${s.mt[m]}`); render(); return minAsk(ctx.c, ctx.s); } b.disabled = false; },
  minadd: async () => { const n = $('#m-n').value.trim(); if (!n) return toast('Escreva o nome'); if (mins.some(m => norm(m.n) === norm(n))) return toast('Esse nome já está na lista'); if (!db) return toast('Sem conexão com as músicas salvas.'); const i = 'p-' + M.uid();
    try { await db.doc('ministros/' + i).set({ n }); if (!mins.some(m => m.id === i)) mins.push({ id: i, n }); mins.sort(byName); if (ctx.list) { minList(); render(); } else minAsk(ctx.c, ctx.s); } catch { toast('Não salvou. Veja a internet ou sua permissão.'); } },
  mindel: b => ask(`Apagar ${esc(nameOf(b.dataset.v))}?`, 'Os tons salvos com esse nome deixam de aparecer nas músicas.', 'mindelok', 'Apagar', `data-v="${esc(b.dataset.v)}"`),
  mindelok: async b => { const i = b.dataset.v; try { await db.doc('ministros/' + i).delete(); mins = mins.filter(m => m.id !== i); render(); minList(); } catch { toast('Não apagou. Veja a internet ou sua permissão.'); } },
  sim: b => { pref.sim = b.dataset.v ? 1 : 0; keep(); render(); },
  tab: b => { pn = null; pref.tab = b.dataset.v; keep(); render(); },
  side: b => { swap = ''; q = ''; bank = b.dataset.v === 'banco'; render(); scrollTo(0, 0); },
  // o perfil é escolhido antes de abrir o culto e vale para todas as músicas dele
  cult: b => roleAsk(b.dataset.v),
  enter: b => pref.cult === cid() ? act.open(b) : roleAsk(b.dataset.v),
  role: b => { pref.tab = b.dataset.r; pref.cult = b.dataset.v.slice(2).split('--')[0]; pref.inst = ''; keep(); shut(); act.open(b); },
  nav: b => { q = ''; go(b.dataset.v); scrollTo(0, 0); },
  sort: () => { sorting = !sorting; render(); },
  swap: b => { swap = b.dataset.v; bank = true; q = ''; stop(); act.mute(); go('c-' + cid()); scrollTo(0, 0); },
  noswap: () => { swap = ''; bank = false; render(); },
  put2: async b => { const c = cid(), n = songs.find(s => s.id === b.dataset.v), o = songs.find(s => s.id === swap), w = swap; b.disabled = true; bank = false; swap = ''; q = ''; await setCult(c, a => placed(a, n.id, w), o ? `“${n.title}” entrou no lugar de “${o.title}”` : `“${n.title}${fala(`” entrou no culto`)}`); scrollTo(0, 0); if (cid() === c && cult(c).items.some(i => i.s === n.id)) minAsk(c, n.id); },
  out: b => ask(`Tirar “${esc(titleOf({ s: b.dataset.v }))}${fala(`” deste culto?`)}`, 'A música continua no banco.', 'outok', 'Tirar', `data-v="${esc(b.dataset.v)}"`),
  outok: b => { shut(); return setCult(cid(), a => a.filter(i => i.s !== b.dataset.v), fala('Tirada do culto')); },
  evt: () => open_(`${fala(`<h3>Culto especial</h3><label>Nome<input id="e-o" maxlength="60" placeholder="Ex.: Vigília"></label><label>Data<input id="e-d" type="date" value="`)}${iso(today())}" min="${iso(week().a)}" max="${porData() ? '' : iso(week().z)}"></label><label>Horário<input id="e-h" type="time" value="20:00"></label><div class="row"><button data-a="shut">Voltar</button><button class="pri g" data-a="evtok">Criar</button></div>`),
  evtok: async () => { const o = $('#e-o').value.trim(), d = $('#e-d').value, h = $('#e-h').value || '20:00'; if (!o || !d) return toast('Escreva o nome e a data'); { const w = week(); if (d < iso(w.a) || !porData() && d > iso(w.z)) return toast(porData() ? 'Escolha uma data a partir desta semana' : 'Escolha um dia desta semana: ' + span(w)); } if (!db) return toast('Sem conexão com as músicas salvas.'); const c = `${d}-e-${M.uid()}`, v = { d, h, o, items: [] };
    try { await db.doc('cultos/' + c).set(v); if (!cults.some(x => x.id === c)) cults.push(cleanC({ ...v, id: c })); shut(); go('c-' + c); } catch { toast('Não consegui criar. Veja a internet ou sua permissão.'); } },
  grade: () => { gr = null; gradeDlg(); },
  grsvc: b => { const f = rowsG().find(x => x.k === b.dataset.v); gr = { t: '', k: f.k, w: f.w, h: f.h, was: gName(f) }; open_(`<h3>${esc(gr.was)}</h3><div class="role"><button data-a="grmod"><b>Mudar dia ou horário</b></button><button data-a="grdel"><b>Tirar da lista</b>Cancelar uma vez ou tirar de vez</button></div><button data-a="grade">Voltar</button>`, 'mid'); },
  gradd: () => { gr = { t: 'add', w: 3, h: '20:00' }; gForm(fala('Adicionar culto')); },
  grmod: () => { gr.t = 'mod'; gForm('Mudar ' + gr.was); },
  grdel: () => { gr.t = 'del'; gKind(); },
  grform: () => { const w = +$('#g-w').value, h = $('#g-h').value; if (!h) return toast('Escolha o horário'); if (gr.t === 'mod' && w === gr.w && h === gr.h) return toast('Escolha outro dia ou horário'); gr[gr.t === 'mod' ? 'nw' : 'w'] = w; gr[gr.t === 'mod' ? 'nh' : 'h'] = h; gKind(); },
  grfix: () => open_(`<h3>A partir de quando?</h3><div class="role"><button data-a="grgo" data-v="next"><b>Da próxima semana</b>A partir de ${dm(plus(monNow(), 7))}</button><button data-a="grgo" data-v="now"><b>Já nesta semana</b>Muda a tela agora</button></div><button data-a="grade">Cancelar</button>`, 'mid'),
  gronce: () => { const l = datesG(); open_(`<h3>Em qual dia?</h3><div class="old gl">${l.map(x => `<button data-a="grgo" data-v="${esc(x.v)}"><b>${dm(x.d)}</b><span>${x.now ? 'Nesta semana' : x.next ? 'Na próxima semana' : ''}</span></button>`).join('')}</div><button data-a="grade">Cancelar</button>`); },
  grgo: async b => { gr.when = b.dataset.v; const c = goneG(); if (c) { const to = porOrdem(week()).filter(x => x.id !== c.id && !over(x)); if (to.length) return open_(`${fala(`<h3>Levar as músicas para qual culto?</h3><p>`)}${esc(c.o)} tem ${c.items.length} ${c.items.length > 1 ? 'músicas' : 'música'}.</p><div class="old gl">${to.map(x => `<button data-a="grto" data-v="${esc(x.id)}"><b>${esc(x.o)}</b><span>${day(x).slice(0, 5)}, ${hour(x)}</span></button>`).join('')}</div><button data-a="grto" data-v="">Não levar</button>`); } await runG(b); },
  grto: b => runG(b, b.dataset.v),
  grundo: async b => { b.disabled = true; const [t, v] = b.dataset.v.split('|'); if (t === 'mod') { const f = gridOn(v.slice(0, 10)).find(x => x.k === v.slice(11)); await putC(v, { d: v.slice(0, 10), h: f.h }); } else await saveG(g => { if (t === 'off') delete g.off[v]; else g.v = g.v.filter(x => x.from !== v); }); render(); gradeDlg(); },
  evtdel: b => { menu.off(); ask('Você tem certeza que deseja fazer isso?', `A escala de “${esc(cult(b.dataset.v).o)}” será excluída permanentemente.`, 'evtdelok', 'Excluir', `data-v="${esc(b.dataset.v)}"`); },
  evtdelok: async b => { const c = b.dataset.v; shut(); try { await db.doc('cultos/' + c).delete(); cults = cults.filter(x => x.id !== c); render(); } catch { toast('Não consegui apagar.'); } },
  open: b => { stop(); act.mute(); if (!cid() && !b.dataset.v.startsWith('c-')) { pref.inst = ''; keep(); } bank = sorting = false; swap = ''; go(b.dataset.v); scrollTo(0, 0); }, home: () => { stop(); act.mute(); if (onAp()) { apEd = false; go(hash().replace(/\/apoio$/, '')); setTimeout(() => scrollTo(0, apY), 60); return; } if (bank && cid()) { bank = false; swap = ''; q = ''; return render(); } go(cid() ? id() ? 'c-' + cid() : '' : id() ? 'banco' : ''); scrollTo(0, 0); }, shut,
  // só a letra: o editor concorda antes, porque a cifra terá de ser posta à mão
  letra: b => open_(`<h3>Buscar só a letra?</h3><p>Use só para música nova ou que ainda não tem cifra publicada. Buscando apenas a letra, você vai precisar colocar as cifras manualmente.</p><p>Copie a letra no site e cole no campo da cifra.</p><div class="web">${web(b.dataset.v, true)}</div><button data-a="shut">Voltar</button>`),
  letraok: () => setTimeout(() => { shut(); if (!form) act.newq(); }),
  newq: () => { pend = cid() ? { c: cid(), swap } : null; form = { title: q.trim().replace(/^./, c => c.toUpperCase()), artist: '', raw: '' }; render(); scrollTo(0, 0); $('#f-raw').focus(); },
  new: () => { pend = cid() ? { c: cid(), swap } : null; form = { title: '', artist: '', raw: '' }; render(); scrollTo(0, 0); }, formoff: () => { form = null; render(); },
  tom: () => { menu.off(); tomSai(); tm = { st: '' }; tomTela(); }, tomouve: tomOuve, tompara: () => tm?.on?.para(),
  tomplay: b => Sound.chord(+b.dataset.v)?.catch?.(() => toast('O celular não deixou tocar. Toque de novo.')),
  formok: () => {
    if (!form.title.trim()) return toast('Escreva o nome da música');
    form.raw = arruma(form.raw); const secs = M.parse(form.raw);
    if (!secs.length) return toast('Cole a cifra para continuar');
    const all = secs.flatMap(s => s.lines.flatMap(l => l.ev.filter(e => e.c).map(e => e.c))), real = M.written(form.raw), form1 = M.shape(form.raw), key = real && form1 || real || M.detect(all);
    secs.forEach(s => s.lines.forEach(l => { if (l.r) l.r.key = key; }));
    secs.forEach(s => s.lines = s.lines.map(cleanL));
    { const z = abreLetra({ sections: secs }).sections; z.forEach(c => { if (c.id.includes('~')) c.id = M.uid(); }); secs.splice(0, secs.length, ...z); } etq = null;
    draft = { id: 'm-' + M.uid(), title: form.title.trim(), artist: form.artist.trim(), key, bpm: '', time: '', rev: '', mt: {}, vs: {}, sections: secs };
    if (real && real !== key) { rekeyAll(draft, real); draft.orig = ''; } // cifra escrita na forma do capotraste: passa para o tom que soa
    if (all.length) pref.tab = 'musicos';
    isNew = true; blk = false; dv = ''; added = new Map(); pn = busy = null; hist = []; form = null; render(); scrollTo(0, 0); toast(all.length ? 'Confira as cifras e salve' : 'Confira as vozes e salve');
  },
  // linha lida errado: um toque troca entre letra e cifra
  tochord: b => { mark(); const { s, i, l } = find(b.dataset.l), ev = asRow(l.x), n = s.lines[i + 1]; if (n?.x && !n.ev.some(e => e.c)) { n.ev = [...[...ev, ...l.ev].map(e => ({ ...e, p: Math.min(e.p, n.x.length) })), ...n.ev]; s.lines.splice(i, 1); } else { l.x = ''; l.g = []; l.ev = [...ev, ...l.ev].map(e => ({ ...e, p: 0 })); } render(); },
  tolyric: b => { mark(); const { l } = find(b.dataset.l); l.x = l.ev.filter(e => !e.r).map(e => e.c || e.t).join(' '); l.ev = l.ev.filter(e => e.r); render(); },
  me: b => { pref.me = pref.me === b.dataset.v ? '' : b.dataset.v; keep(); render(); },
  fs: () => { const z = [16, 19, 22, 26, 31]; pref.fs = z[(z.indexOf(pref.fs) + 1) % z.length]; keep(); render(); },
  roll: () => { sp = false; scrolling ? stop() : roll(); render(); },
  tone: b => { const s = cur(); setN(s, steps(s) + +b.dataset.v); },
  keys: () => { const s = cur(), k = M.move(s.key, steps(s)); open_(`<h3>Escolher o tom</h3>${pick(M.keys(s.key), 'setkey', k)}<p>${inCult(s) ? fala('Muda para a banda toda, só neste culto.') : 'O tom muda só no seu aparelho.' + (boss() ? ' Para mudar o de todo mundo, fixe.' : '')}</p><div class="row"><button data-a="setkey" data-v="${(i => i?.m && s.mt[i.m])(inCult(s)) || s.key}">${(i => i?.m && s.mt[i.m])(inCult(s)) ? fala('Voltar ao tom do ministro') : 'Voltar ao original'}</button>${boss() ? `<button class="pri g" data-a="fix" ${steps(s) ? '' : 'disabled'}>${cid() ? `Fixar ${k}${fala(` em todos os cultos`)}` : `Fixar ${k} para todos`}</button>` : '<button class="g" data-a="shut">Pronto</button>'}</div>`); },
  setkey: b => { const s = cur(); shut(); setN(s, M.dist(s.key, b.dataset.v)); },
  fix: async () => { const s = clone(cur()), k = M.move(s.key, steps(s)); shut(); rekeyAll(s, k); if (await write(s)) { delete my(s).n; keep(); if (inCult(s)?.k || inCult(s)?.m) await setCult(cid(), a => a.map(i => i.s === s.id ? { ...i, k } : i)); toast('Tom de todos agora é ' + k); } render(); },
  capo: () => { const s = cur(), k = steps(s); open_(`<h3>Capotraste</h3><p>O som continua em ${M.move(s.key, k)}. As cifras mudam para as formas que você toca.</p><div class="pick" style="grid-template-columns:repeat(auto-fill,minmax(92px,1fr))">${[0, 1, 2, 3, 4, 5, 6, 7].map(c => `<button style="height:58px" data-a="setcapo" data-v="${c}" data-on="${capo(s) === c}">${c ? 'Casa ' + c : 'Sem capo'}<br>${M.move(s.key, k - c)}</button>`).join('')}</div>`); },
  setcapo: b => { my(cur()).capo = +b.dataset.v; keep(); shut(); render(); },
  use: () => { const s = cur(); open_(`${fala(`<h3>Usar em qual culto?</h3><div class="old">`)}${(l => l.length ? l.map(c => { const h = c.items.some(i => i.s === s.id); return `<button data-a="useok" data-v="${esc(c.id)}" ${h ? 'disabled' : ''}><b>${esc(c.o)}</b>, ${day(c).slice(0, 5)}${h ? fala('<br>Já está neste culto') : ''}</button>`; }).join('') : fala('<p>Os cultos desta semana já passaram.</p>'))(porOrdem(week()).filter(c => !over(c)))}</div><button data-a="shut">Voltar</button>`); },
  useok: async b => { const s = cur(), c = b.dataset.v; shut(); await setCult(c, a => placed(a, s.id), 'Colocada em ' + cult(c).o); if (pref.tab === 'musicos' && cult(c).items.some(i => i.s === s.id)) minAsk(c, s.id); },
  edit: b => { if (pref.tab !== 'musicos' && !boss() && !cid()) return toast(fala('Para mudar vozes e ordem, abra a música por um culto')); spot = b?.dataset?.a === 'fe' ? here() : null; begin(cur()); },
  fe: b => act[pref.tab === 'musicos' ? 'edit' : 'editask'](b),
  cancel: () => hist.length || isNew ? ask('Descartar o que você mudou?', 'A música volta para a última versão salva.', 'cancelok', 'Descartar') : act.cancelok(),
  cancelok: () => { shut(); sweep(added, new Map()); added = new Map(); pn = busy = null; draft = null; dv = ''; isNew = false; hist = []; render(); },
  save: () => save(false), saveforce: () => teVai(() => save(true)), savefor: b => teVai(() => save(!!b.dataset.f, b.dataset.v)),
  saveto: b => { const s = songs.find(x => x.id === draft.id), tem = comV(s), cheio = cheia(s), L = cheio ? mins.filter(m => tem.includes(m.id)) : mins;
    open_(`${fala(`<h3>Versão de qual ministro?</h3><p>`)}${cheio ? `Esta música já tem ${tem.length} versões: ${esc(tem.map(nameOf).join(' e '))}. Ajuste uma delas${inCult(s) ? fala(' ou salve só neste culto') : ''}.` : tem.length ? `Já existe a de ${esc(nameOf(tem[0]))}. Cabe mais uma.` : 'Cada música pode ter até 2 versões.'}</p><div class="old vto" data-n="${MAXV - tem.length}">${L.map(m => `<button data-a="vtog" data-v="${esc(m.id)}" data-tem="${tem.includes(m.id)}" data-on="false" aria-pressed="false"><b>${esc(m.n)}</b><span>${tem.includes(m.id) ? inst() ? 'Muda só esta aba' : 'Troca a cifra atual' : ''}</span></button>`).join('') || fala('<p>Nenhum ministro cadastrado.</p>')}</div>${cheio && inCult(s) ? `<button data-a="savefor" data-v="*" data-f="${b.dataset.f}${fala(`">Alterar só neste culto</button>`)}` : ''}<div class="row"><button data-a="save">Voltar</button><button class="pri g" data-a="saveok" data-f="${b.dataset.f}" disabled>Salvar versão</button></div>`); },
  vtog: b => { const on = b.dataset.on !== 'true'; if (on && b.dataset.tem !== 'true' && document.querySelectorAll('.vto [data-on=true][data-tem=false]').length >= +$('.vto').dataset.n) return toast('Cada música pode ter até 2 versões'); b.dataset.on = on; b.setAttribute('aria-pressed', on); $('[data-a=saveok]').disabled = !$('.vto [data-on=true]'); },
  saveok: b => { const l = [...document.querySelectorAll('.vto [data-on=true]')].map(x => x.dataset.v); if (l.length) teVai(() => save(!!b.dataset.f, l)); },
  ver: () => { const s = cur(), on = vOf(s), adj = inCult(s)?.a, l = [...(adj ? ['*'] : []), ...Object.keys(s.vs)]; open_(`<h3>Versão</h3>${nameOf(minOf(s)) ? fala('<p>Muda só o arranjo. O tom continua o de quem ministra.</p>') : ''}<div class="old">${[['', 'Original', ''], ...l.map(k => [k, nameOf(k) || 'Sem nome', (k === '*' ? adj : s.vs[k]).em])].map(([k, n, em]) => `<button data-a="verpick" data-v="${esc(k)}" data-on="${k === on}" aria-pressed="${k === on}"><b>${esc(n)}</b>${/^\d{4}-\d\d-\d\d$/.test(em) ? `<span>${em.split('-').reverse().join('/')}</span>` : ''}</button>`).join('')}</div><div class="row"><button data-a="shut">Voltar</button>${on && (on === '*' || boss()) ? `<span class="g"></span><button class="del" data-a="verdel" data-v="${esc(on)}">${on === '*' ? 'Apagar ajuste' : 'Apagar versão de ' + esc(nameOf(on) || 'Sem nome')}</button>` : ''}</div>`); },
  verpick: async b => { const s = cur(), v = b.dataset.v; shut(); act.mute(); if (!cid()) { my(s).v = v; keep(); return render(); } await setCult(cid(), a => a.map(i => i.s === s.id ? { ...i, v } : i), v === '*' ? fala('Ajuste deste culto') : v ? 'Versão de ' + nameOf(v) : 'Versão original'); },
  verdel: b => ask(b.dataset.v === '*' ? fala('Apagar o ajuste deste culto?') : `Apagar a versão de ${esc(nameOf(b.dataset.v) || 'Sem nome')}?`, 'A música original e as outras versões continuam.', 'verdelok', 'Apagar', `data-v="${esc(b.dataset.v)}"`),
  verdelok: async b => { if (b.dataset.v === '*') { const s = cur(), old = inCult(s)?.a; shut(); act.mute(); await setCult(cid(), a => a.map(x => { if (x.s !== s.id) return x; const { v, a: _, ...o } = x; return o; }), 'Ajuste apagado'); return sweep(audios({ vs: old ? { a: old } : {} }), new Map()); }
    if (!boss()) return shut(); const o = cur(), s = clone(o); delete s.vs[b.dataset.v]; shut(); act.mute(); if (await write(s)) { sweep(audios(o), audios(s)); toast('Versão apagada'); } render(); },
  relink: b => { const T = draft.sections.find(c => c.id === b.dataset.s), f = T && leader(draft, T); if (!f) return; mark(); delete T.u; for (const [i, r] of f.out) copyRun(f.S.lines[i], r, T); snap = null; render(); toast('Igual a “' + f.S.n + '” de novo'); },
  undo: () => { snap = null; const h = JSON.parse(hist.pop()); draft = h.d || h; typed = ''; if (pn) { pn = h.pn || { ...pn, e: null, t: null }; show(); } else render(); },
  who: b => { mark(); const { l } = find(b.dataset.l); l.who = NEXT[l.who]; render(); },
  // troca de aba sem sair do lugar: a parte que estava no alto continua na tela
  blk: b => { const on = !!b.dataset.v; if (on === blk) return; const top = $('.bar').getBoundingClientRect().bottom, at = scrollY > 40 && [...document.querySelectorAll('[data-sec]')].find(e => e.getBoundingClientRect().bottom > top + 20)?.dataset.sec; blk = on; render(); const el = at && document.querySelector(`[data-sec="${CSS.escape(at)}"]`); scrollTo(0, el ? el.getBoundingClientRect().top + scrollY - $('.bar').offsetHeight - 12 : 0); },
  secwho: b => { mark(); const s = draft.sections[secOf(b)], v = secVo(s), w = v ? NEXT[v] : 'min'; s.lines.forEach(l => l.who = w); render(); },
  lineadd: b => { mark(); const s = draft.sections[secOf(b)], l = M.line('', s.lines.at(-1)?.who || 'min'); s.lines.push(l); render(); $('#l-' + l.id).focus(); },
  secadd: () => { mark(); blk = false; const z = draft.sections.at(-1), s = { id: M.uid(), n: 'Nova parte', ...(z?.m && { m: z.m }), ...(z?.k && { k: z.k }), lines: [M.line()] }; draft.sections.push(s); etq = { id: s.id, v: 'n' }; render(); $(`[data-a=etq][data-s="${s.id}"]`)?.scrollIntoView({ block: 'center' }); },
  secdup: b => { mark(); const i = secOf(b), c = clone(draft.sections[i]), n = M.uid(); if (isNew) c.lines.forEach(l => l.id = M.uid()); else { c.of ||= c.id; c.lines.forEach(l => l.id = bare(l.id) + '~' + n); } c.id = n; draft.sections.splice(i + 1, 0, c); render(); toast('Parte repetida logo abaixo'); },
  // tirar a parte de origem quando há repetição: a primeira repetição assume o lugar dela
  secdel: b => { mark(); const a = draft.sections, i = secOf(b), [c] = a.splice(i, 1), j = c.of ? -1 : a.findIndex(x => x.of === c.id); if (j >= 0) a[j] = c; render(); toast('Parte retirada. Toque em Desfazer para voltar.'); },
  atf: b => { const p = +b.dataset.p, { l } = find(b.dataset.l); sel(l.id, p, null, tailP(l, p)); pn.e = pn.t = null; show(); },
  ponto: b => copia(b.closest('.cl'), +b.dataset.f),
  copq: b => { cop.so1 = !!b.dataset.v; render(); },
  at: b => { const p = +b.dataset.p, { l } = find(b.dataset.l); sel(l.id, p, null, p >= l.x.length ? tail(l) : 0); show(); },
  ev: b => { const { l } = find(b.dataset.l), i = +b.dataset.e; sel(b.dataset.l, Math.min(l.ev[i].p, l.x.length), i); show(); },
  cop: () => { const i = pn.tab === 'ac' ? pn.e : pn.t, cl = document.querySelector(`.ed .cl[data-line="${CSS.escape(pn.l)}"]`), b = i != null && cl.querySelector(`.mv[data-e="${i}"]`) || cl.querySelector('.on,.maisf') || cl.querySelector('.s'); copia(cl, b.closest('.s') ? filas(cl).find(f => f.s.includes(b.closest('.s'))).n : 0, i); },
  poff: () => { pn = null; cop = false; render(); },
  ptab: b => { pn.tab = b.dataset.v; pn.more = false; render(); },
  pmore: () => { pn.more = true; render(); const p = $('.pn'); p.scrollTop = p.scrollHeight; },
  pdel: () => { mark(); drop(pn.tab === 'ac' ? pn.e : pn.t); render(); },
  put: b => putEv({ c: b.dataset.v }),
  putch: () => { let v = $('#s-ch').value.trim(); v = v.charAt(0).toUpperCase() + v.slice(1); M.isChord(v) ? putEv({ c: v }) : toast('Não reconheci esse acorde. Ex.: Bm7, D/F#'); },
  again: () => { pn.e = null; { const { l } = find(pn.l); if (pn.p >= l.x.length) pn.o = tail(l); else if (pn.o && l.x[pn.p] === ' ') pn.o = tailP(l, pn.p); } pn.more = false; render(); toast('Agora toque no acorde que entra ao lado'); },
  quick: b => { mark(); pn.kind = 'rec'; obsAt(); const { l } = find(pn.l), t = l.ev[pn.t]?.t.trim() || '', v = b.dataset.v; obsText(!t || QUICK().some(x => x.toLowerCase() === t.toLowerCase()) ? v : t + ', ' + v.toLowerCase()); render(); },
  kind: () => { pn.kind = pn.kind === 'riff' ? 'rec' : 'riff'; pn.more = false; obsAt(); render(); if (!has()) $('#ob-x').focus(); },
  // anda uma letra; no espaço entre palavras e no fim da frase, abre ou fecha o vazio
  nudge: b => { mark(); const { l } = find(pn.l), k = pn.tab === 'ac' ? pn.e : pn.t, e = l.ev[k], L = l.x.length; let p = Math.min(e.p, L), o = e.o || 0;
    if (+b.dataset.v > 0) o || p >= L || l.x[p] === ' ' ? o = Math.min(40, o + 1) : p++; else if (o) o = Math.max(0, o - 1); else p = Math.max(0, p - 1);
    const { o: _, ...z } = e; l.ev[k] = { ...z, ...at0(p, o) }; pn.p = p; pn.o = o; const y = $('.pn').scrollTop; render(); $('.pn').scrollTop = y; },
  linedel: () => { if (busy) return toast('Espere o áudio terminar'); const { s, i, l } = find(pn.l); if (draft.sections.length < 2 && s.lines.length < 2) return toast('A música precisa ter pelo menos uma linha');
    mark(); const tb = l.ev.filter(soTab), viz = s.lines[i - 1] || s.lines[i + 1]; if (viz) viz.ev.push(...tb.map(e => ({ p: viz.x.length, r: e.r }))); s.lines.splice(i, 1); (draft.h ||= []).push(l.id); if (!s.lines.length) draft.sections.splice(draft.sections.indexOf(s), 1); pn = null; render(); toast('Linha excluída. Toque em Desfazer para voltar.'); },
  linha: b => { mark(); const id = criaL(b.dataset.l || pn.l); pn = null; sel(id, 0); show(); },
  quebra: () => { const { l } = find(pn.l), e = ordemEv(l), k = e.indexOf(l.ev[pn.e]); if (k < 1) return; mark(); const id = criaL(l.id), n = find(id).l, vao = new Set(e.slice(k)), o0 = lugar(e[k]); n.ev = e.slice(k).map(({ p, o, ...v }, i) => ({ ...v, ...at0(0, Math.max(0, lugar(e[k + i]) - o0)) })); l.ev = l.ev.filter(x => !vao.has(x)); pn = null; render(); toast('Linha quebrada. Toque em Desfazer para voltar.'); },
  audel: () => { mark(); const { l } = find(pn.l), e = l.ev[pn.t], { a: _, ...r } = e.r; if (r.x) l.ev[pn.t] = { ...e, r }; else drop(pn.t); render(); },
  // só no site: acesso atual e sair. A conta fica em nuvem.js
  conta: b => { if (menu.b === b && !$('#mn').hidden) return menu.off(); menu(b, [['sair', '', 'Sair', false]], `<p>${boss() ? 'Editor' : 'Grupo'}</p>`); },
  sair: () => { menu.off(); ask('Sair do app?', 'Para entrar de novo, será preciso digitar a senha.', 'sairok', 'Sair'); },
  sairok: async b => { b.disabled = true; try { await window.LOUVOR.sair(); } catch { b.disabled = false; toast('Não consegui sair. Tente de novo'); } },
  ins: b => { if (menu.b === b && !$('#mn').hidden) return menu.off(); menu(b, [...[['', 'Geral'], ...insF(), ...insL().map(([k, x]) => [k, x.n])].map(([k, n]) => ['insok', k, n, k === inst()]), ...(boss() ? [['insger', '', 'Editar', false]] : [])]); },
  insger: () => { menu.off(); insGer(); }, insnovo: () => insForm(),
  insoff: b => ask(`Excluir ${INST[b.dataset.v]} da lista?`, 'A aba some para todos. As cifras feitas nela ficam guardadas e voltam se você colocar o instrumento de novo.', 'insoffok', 'Excluir', `data-v="${esc(b.dataset.v)}"`), insoffok: b => insPoe(b.dataset.v, 1), inson: b => insPoe(b.dataset.v, 0), insed: b => insForm(b.dataset.v),
  insgrava: async b => { const n = $('#in-n').value.trim().replace(/\s+/g, ' '), k = b.dataset.v, m = v => +$('#in-' + v).checked; if (!n) return toast('Escreva o nome do instrumento'); if (insF(1).some(([, x]) => norm(x) === norm(n))) return toast('Esse está em “Fora da lista”. Toque em Voltar para a lista'); if (['Geral', 'Sax', ...Object.values(INST), ...insL().filter(([q]) => q !== k).map(([, x]) => x.n)].some(x => norm(x) === norm(n))) return toast('Esse instrumento já está na lista');
    const x = { n, c: m('c'), t: m('t'), p: m('p'), o: pref.insx?.[k]?.o || Date.now() }, id_ = k || 'i-' + M.uid(); if (!x.c && !x.t && !x.p) return toast('Marque pelo menos uma opção'); if (!db) return toast('Sem conexão com as músicas salvas.'); b.disabled = true;
    try { await db.doc('instrumentos/' + id_).set(x); } catch { b.disabled = false; return toast('Não salvou. Veja a internet ou sua permissão.'); }
    pref.insx = { ...pref.insx, [id_]: x }; if (!k) { pref.inst = id_; act.mute(); } keep(); shut(); render(); toast(k ? 'Instrumento salvo' : n + ' adicionado'); },
  insdel: b => ask(`Excluir ${esc(pref.insx[b.dataset.v]?.n)}?`, 'A aba some para todos, com as mudanças feitas só nela. A Geral não muda.', 'insdelok', 'Excluir', `data-v="${esc(b.dataset.v)}"`),
  insdelok: async b => { const k = b.dataset.v; try { await db.doc('instrumentos/' + k).delete(); } catch { return toast('Não apagou. Veja a internet ou sua permissão.'); } const { [k]: _, ...o } = pref.insx; pref.insx = o; if (pref.inst === k) pref.inst = ''; keep(); render(); insGer(); },
  insok: b => { if (b.dataset.v === 'sax') return menu(menu.b, Object.entries(SAX).map(([k, [n]]) => ['saxok', k, 'Sax ' + n.toLowerCase(), inst() === 'sax' && saxOf() === SAX[k]])); pref.inst = b.dataset.v; keep(); menu.off(); act.mute(); render(); },
  saxok: b => { pref.inst = 'sax'; pref.sax = b.dataset.v; keep(); menu.off(); act.mute(); render(); },
  saxf: b => { pref[b.dataset.v === 'c' ? 'sxc' : 'sxo'] = b.checked ? 0 : 1; keep(); pn = null; render(); },
  geral: () => { shut(); mark(); const s = songs.find(x => x.id === draft.id), g = drum() ? noChord(withV(s, dv)) : withV(s, dv); draft.sections = poeTT(clone(sx() ? shiftAll(g, sx()) : g).sections, draft.op); pn = null; snap = null; render(); toast('Igual à Geral. Salve para valer.'); },
  more: () => open_(`<h3>Mais opções</h3><div class="old">${pref.tab === 'musicos' && inst() ? '<button data-a="geral"><b>Voltar a seguir a Geral</b><small>Tira o que esta aba mudou</small></button>' : boss() ? '<button data-a="meta"><b>Dados da música</b><small>Nome, artista, tom, andamento</small></button>' : ''}${pref.tab === 'musicos' ? '<button data-a="intro"><b>Adicionar introdução ou solo</b><small>Uma parte só com cifras ou riff</small></button>' : ''}</div><button data-a="shut">Voltar</button>`),
  // ver acordes: ao ligar, pergunta o instrumento; o painel mostra só ele
  dic: () => { if (!pref.dic) return open_('<h3>Ver acordes em qual?</h3><div class="row two2"><button data-a="dicok" data-v="teclado">Teclado</button><button data-a="dicok" data-v="violao">Violão</button></div>', 'mid'); pref.dic = ''; keep(); render(); toast('Desenho dos acordes desligado'); },
  dicok: b => { pref.dic = b.dataset.v; keep(); shut(); render(); toast('Toque em um acorde para ver o desenho'); },
  chd: b => { const v = b.dataset.v, k = b.dataset.k, cp = capo(cur()), vio = pref.dic === 'violao'; open_(`<h3>${esc(v)}</h3><div class="acs"><div><small>${vio ? `Violão${cp ? `, capo ${cp}` : ''}` : `Teclado${cp ? `, som de ${esc(k)}` : ''}`}</small>${vio ? Chords.guitarSvg(v) || '<p>Sem forma que caiba na mão para este acorde.</p>' : Chords.pianoSvg(k)}</div></div>`, 'acd'); },
  apoio: () => { stop(); act.mute(); apY = scrollY; apEd = false; go(hash() + '/apoio'); setTimeout(() => scrollTo(0, 0), 0); },
  aped: () => { apEd = !apEd; render(); },
  apadd: () => { const s = cur(); apF = { k: apF?.k || 'tab', g: partNames(s)[0], key: M.move(s.key, steps(s)) }; apForm(); },
  apedit: b => { const x = mat(id()).it.find(x => x.id === b.dataset.v); if (!x) return; apF = { ...clone(x) }; apForm(); },
  apk: b => { if (apF.busy) return; apRead(); apF.k = b.dataset.v; apForm(); },
  apmod: () => { apRead(); if (apF.x?.trim()) return toast('Apague o texto antes de usar o modelo'); apF.x = TABS.Guitarra; apForm(); },
  apok: async b => { const f = apF, s = cur(), o = apRead(), x = (f.x || '').replace(/\s+$/, ''); if (!o.g) return toast('Escreva o nome da parte'); if (f.k === 'tab' && !x.trim()) return toast('Escreva a tablatura ou as notas'); if (x.length > 20000) return toast('Texto grande demais'); if (!db) return toast('Sem conexão com as músicas salvas.');
    b.disabled = true; try { await putMat(s.id, d => { const w = { ...o, ...(f.k === 'tab' && { x }) }, i = d.it.findIndex(y => y.id === f.id); if (i >= 0) d.it[i] = { ...d.it[i], ...w }; else d.it.push({ id: 'i-' + M.uid(), ...w }); placeG(d, s, o.g); }); apF = null; shut(); toast('Guardado no Apoio'); } catch { b.disabled = false; toast(NOPE); } },
  apup: async b => { const g = b.dataset.v; try { await putMat(id(), d => { const L = matGroups(d).map(x => x.n), p = L[L.indexOf(g) - 1]; if (!p) return; d.ord = d.ord.filter(n => n !== g); d.ord.splice(d.ord.indexOf(p), 0, g); }); } catch { toast(NOPE); } },
  apdel: b => ask('Apagar este material?', 'Apaga para todos e não dá para recuperar.', 'apdelok', 'Apagar', `data-v="${esc(b.dataset.v)}"`),
  apdelok: async b => { let a; b.disabled = true; try { await putMat(id(), d => { a = d.it.find(x => x.id === b.dataset.v)?.a; d.it = d.it.filter(x => x.id !== b.dataset.v); }); if (!mat(id()).it.length) { apEd = false; render(); } shut(); if (a) { act.mute(); Sound.drop(db, a).catch(() => {}); } } catch { shut(); toast(NOPE.replace('salvou', 'apagou')); } },
  apbig: b => { const x = mat(id()).it.find(x => x.id === b.dataset.v); open_(`<div class="row nw"><b class="g">${esc(x.n || x.g)}</b><button data-a="shut">Fechar</button></div><div class="bigw"><button class="bigi" data-a="apzoom" aria-label="Aumentar ou diminuir"><img data-ph="${esc(x.id)}" alt="${esc(x.n || x.g)}"></button></div>`, 'big'); photos(); },
  apzoom: b => { b.classList.toggle('x2'); },
  play: async b => {
    const w = onAp() && mat(id()).it.map(x => x.a).find(a => a?.id === b.dataset.v) || audios(view(cur())).get(b.dataset.v) || audios(cur()).get(b.dataset.v), au = $('#au'); if (!w) return; b.disabled = true;
    try { const u = await Sound.url(db, w); if (au.src !== u) au.src = u; $('#pl-n').textContent = w.name; $('#player').hidden = false; act.slow(null, true); await au.play().catch(() => {}); }
    catch { toast('Não consegui abrir o áudio. Veja a internet.'); }
    b.disabled = false;
  },
  slow: (b, same) => { const au = $('#au'), k = $('#pl-s'); if (!same) k.dataset.on = k.dataset.on !== 'true'; const on = k.dataset.on === 'true'; k.setAttribute('aria-pressed', on); au.preservesPitch = au.webkitPreservesPitch = true; au.defaultPlaybackRate = au.playbackRate = on ? .7 : 1; },
  loop: b => { const au = $('#au'); au.loop = !au.loop; b.dataset.on = au.loop; b.setAttribute('aria-pressed', au.loop); },
  mute: () => { $('#au').pause(); $('#player').hidden = true; },
  intro: () => { shut(); pref.tab = 'musicos'; mark(); const s = { id: M.uid(), n: draft.sections.some(c => /^intro/i.test(c.n)) ? 'Instrumental' : 'Intro', lines: [M.line('', 'all')] }; s.n === 'Intro' ? draft.sections.unshift(s) : draft.sections.push(s); pn = null; sel(s.lines[0].id, 0); show(); },
  copy: b => { const B = blocos(draft); etq = null; open_(`<h3>Copiar cifras de qual parte?</h3><p>As cifras entram nas mesmas sílabas e trocam as que já estão aqui.</p><div class="row">${B.filter(x => x.id !== b.dataset.s).map(x => `<button data-a="copyok" data-s="${esc(b.dataset.s)}" data-v="${esc(x.id)}">${esc(secName(x, B))}</button>`).join('')}</div>`); },
  copyok: b => { mark(); const T = blocoDe(b.dataset.s), F = blocoDe(b.dataset.v), to = { k: T.cab.k, lines: linhasB(T) }, from = { k: F.cab.k, lines: linhasB(F) }; to.lines.forEach((l, i) => { if (from.lines[i]) l.ev = [...l.ev.filter(e => e.r), ...M.copyChords({ ...from.lines[i], ev: from.lines[i].ev.filter(e => !e.r) }, l)].map(e => e.c ? { ...e, c: M.chord(e.c, M.dist(baseOf(draft, from), baseOf(draft, to)), baseOf(draft, to)) } : e); }); shut(); render(); },
  meta: () => open_(`<h3>Dados da música</h3><label>Nome<input id="m-title" value="${esc(draft.title)}"></label><label>Artista ou autor<input id="m-artist" value="${esc(draft.artist)}"></label><label${pref.tab === 'musicos' ? '' : ' style="display:none"'}>Tom em que as cifras estão escritas<select id="m-key">${[...M.MAJ, ...M.MIN].map(k => `<option ${k === draft.key ? 'selected' : ''}>${k}</option>`).join('')}</select></label><label>Tom original da música<select id="m-orig"><option value="">${pref.tab === 'musicos' ? 'O mesmo das cifras' : esc(draft.key)}</option>${[...M.MAJ, ...M.MIN].map(k => `<option ${k === draft.orig ? 'selected' : ''}>${k}</option>`).join('')}</select></label><label>Andamento (bpm)<input id="m-bpm" inputmode="numeric" value="${esc(draft.bpm)}"></label><label>Compasso<input id="m-time" placeholder="4/4" value="${esc(draft.time)}"></label><div class="row">${isNew ? '' : '<button class="del" data-a="songdel">Apagar música</button>'}<button class="pri g" data-a="metaok">Pronto</button></div>`),
  metaok: () => { mark(); for (const k of ['title', 'artist', 'key', 'orig', 'bpm', 'time']) draft[k] = $('#m-' + k).value.trim(); draft.title ||= 'Sem título'; shut(); render(); },
  songdel: () => ask('Apagar esta música para todos?', 'A letra, as cifras e os riffs somem e não dá para recuperar.', 'songdelok', 'Apagar para todos'),
  // pelo Banco, sem abrir a edição: sai também dos cultos desta semana
  bankdelok: async b => { const s = songs.find(x => x.id === b.dataset.v); if (!s) return shut(); if (!db) return toast('Sem conexão com as músicas salvas. Tente de novo.'); b.disabled = true;
    try { await db.doc('songs/' + s.id).delete(); } catch { shut(); return toast(NOPE.replace('salvou', 'apagou')); }
    songs = songs.filter(x => x.id !== s.id); sweep(audios(s), new Map()); dropMat(s.id).catch(() => {}); shut(); render(); for (const c of nowIn(s.id)) await setCult(c.id, l => l.filter(i => i.s !== s.id)); toast(`“${s.title}” foi apagada`); },
  songdelok: async () => { try { await db.doc('songs/' + draft.id).delete(); dropMat(draft.id).catch(() => {}); songs = songs.filter(s => s.id !== draft.id); sweep(new Map([...audios(draft), ...added]), new Map()); shut(); draft = null; hist = []; go('banco'); render(); } catch { shut(); toast('Não consegui apagar.'); } },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; if (ONLY.has(b.dataset.a) && !boss()) return toast('Só o editor pode fazer isso'); act[b.dataset.a]?.(b); });

let typed = '';
document.addEventListener('focusin', e => { if (e.target.dataset?.i) typed = ''; });
document.addEventListener('input', e => {
  const t = e.target, k = t.dataset?.i;
  if (t.id === 'q') { q = t.value; $('.songs').innerHTML = rows(); }
  if (k === 'form') { form[t.id.slice(2)] = t.value; if (t.id === 'f-title' || t.id === 'f-artist') $('#f-web').innerHTML = form.title.trim() ? web(form.title + ' ' + form.artist) : ''; }
  if ((k === 'line' || k === 'sec' || k === 'obs') && typed !== t.id) { typed = t.id; mark(); $('[data-a=undo]').disabled = false; }
  if (k === 'obs') { obsText(t.value); paint(); }
  if (k === 'sec') draft.sections[secOf(t)].n = nameOut(t.value);
  if (k === 'line') { const { l } = find(t.dataset.l); typed2.add(l.id); l.ev = M.reanchor(l.ev, l.x, t.value); l.g = M.reanchor(l.g || [], l.x, t.value); l.x = t.value; }
});
const focus = (l, p) => { const i = $('#l-' + l.id); i.focus(); i.setSelectionRange(p, p); };
const split = (t, extra) => {
  mark(); typed2.add(t.dataset.l); const { s, i, l } = find(t.dataset.l), a = t.selectionStart, z = t.selectionEnd, x = l.x;
  const parts = extra || ['', ''], first = x.slice(0, a) + parts[0], last = parts.at(-1) + x.slice(z);
  const tail = M.line(last, l.who, l.ev.filter(e => e.p >= z && e.p > 0).map(e => ({ ...e, p: e.p - z + parts.at(-1).length })));
  l.ev = l.ev.filter(e => !(e.p >= z && e.p > 0)).map(e => ({ ...e, p: Math.min(e.p, first.length) })); l.g = (l.g || []).filter(v => v.p < first.length); l.x = first;
  s.lines.splice(i + 1, 0, ...parts.slice(1, -1).map(p => M.line(p, l.who)), tail); render(); focus(tail, parts.at(-1).length);
};
// arrastar, depois de segurar meio segundo (dedo) ou direto (mouse). how: 'item' (acorde, recado, riff), 'row' (todas as cifras da linha) ou 'word' (abre espaço na letra)
const HOLD = 1000, HE = 500, TAP = 450; // na edição: toque de até TAP abre o painel; depois de HE, só arrasta. Com o mouse, clicar abre e arrastar move, sem segurar. HOLD vale para o Rolar
const lineAt = y => { let cl = null, best = 1e9; for (const c of document.querySelectorAll('.ed .cl')) { const r = c.getBoundingClientRect(), d = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0; if (d < best) { best = d; cl = c; } } return cl; };
// posição livre mais perto de (x, y) na linha
const target = (x, y, cl = lineAt(y)) => {
  if (!cl) return null;
  const lid = cl.dataset.line, L = find(lid).l.x.length, segs = [...cl.querySelectorAll('.s')].map(s => ({ s, r: s.getBoundingClientRect() }));
  const far = r => y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0, near = Math.min(...segs.map(s => far(s.r))), row = segs.filter(s => far(s.r) <= near + 1);
  const out = (p, o, left, r) => ({ lid, cl, p, o: Math.max(0, Math.min(40, o)), left, top: r.top, bottom: r.bottom });
  let pick = null, d = 1e9;
  for (const { s, r } of row) {
    if (s.dataset.g != null) { const p = +s.dataset.g, o = Math.round((x - r.left) / mv.ch); if (x >= r.left - mv.ch / 2 && (p === L || x <= r.right)) return out(p, p === L ? o : Math.max(.2, Math.round((x - r.left) / mv.ch * 2) / 2), r.left + Math.max(0, o) * mv.ch, r); continue; }
    const b = s.lastElementChild, t = b.firstChild, p = +b.dataset.p; if (!t) continue; const q = document.createRange();
    for (let i = 0; i < t.length; i++) { q.setStart(t, i); q.setEnd(t, i + 1); const c = q.getBoundingClientRect(), space = t.data[i] === ' ', e = Math.abs(c.left - x); if (space && mv.how === 'row') continue; if (e < d) { d = e; pick = out(p + i, space ? 1 : 0, c.left, r); } }
  }
  const last = row.at(-1); // fim de uma linha que quebrou na tela: o vazio abre depois da última palavra dela
  if (last && last.s.dataset.g == null && x > last.r.right) { const b = last.s.lastElementChild, t = b.textContent, k = t.trimEnd().length; return out(+b.dataset.p + k, Math.max(1, Math.round((x - last.r.right) / mv.ch) + 1), x, last.r); }
  return pick;
};
const chOf = cl => { const u = document.createElement('span'); u.style.cssText = 'position:absolute;width:20ch;visibility:hidden'; cl.append(u); const w = u.getBoundingClientRect().width / 20; u.remove(); return w; };
// copiar com um toque e colar com outro. cop: l = linha, f = linha da tela, its = acordes dela com a posição, item = só o que foi escolhido, so1 = colar só ele
const copia = (cl, f, i = null) => { const { l, s } = find(cl.dataset.line), r = cl.getBoundingClientRect(), its = cifrasDe(filas(cl)[f]).map(b => { const q = b.getBoundingClientRect(); return { e: clone(l.ev[+b.dataset.e]), x: q.left - r.left, y: q.top + q.height / 2 - r.top }; });
  if (!its.length && i == null) return toast('Esta linha não tem acordes para copiar'); cop = { l: l.id, x: l.x, f, its, key: baseOf(draft, s), item: i == null ? null : { i, e: clone(l.ev[i]) }, so1: i != null && (!its.length || !l.ev[i].c) }; pn = null; const y = scrollY; render(); scrollTo(0, y); };
const colar = (cl, x, y, nova) => { const lid = cl.dataset.line, { l, s } = find(lid), so = !l.x.trim(), f = filaAt(cl, y), k = baseOf(draft, s), r = cl.getBoundingClientRect(), Y = scrollY;
  const leva = (e, p, o) => { const { p: _, o: __, ...v } = clone(e); if (v.c && k !== cop.key) v.c = M.chord(v.c, M.dist(cop.key, k), k); return { ...v, ...at0(p, o) }; };
  if (!nova && !cop.so1 && lid === cop.l && f.n === cop.f) return toast('Esta é a linha copiada. Toque em outra');
  mv = { how: cop.so1 ? 'item' : 'row', ch: chOf(cl) }; let add, out = [];
  try { if (nova) add = cop.so1 ? [leva(cop.item.e, 0, 0)] : cop.its.map(t => leva(t.e, 0, cop.x.trim() ? Math.max(0, Math.min(40, Math.round((t.x - cop.its[0].x) / mv.ch))) : t.e.o));
    else if (cop.so1) { const t = target(x, y, cl); if (!t) return; if (t.p >= l.x.length) freeze(l, cl); add = [leva(cop.item.e, t.p, t.o)]; if (cop.item.e.c) out = l.ev.filter(e => e.c && e.p === t.p && (e.o || 0) === t.o); }
    else { out = cifrasDe(f).map(b => l.ev[+b.dataset.e]); const seen = new Map(), igual = cop.x === l.x && f.n === cop.f || so && !cop.x.trim();
      add = cop.its.map(t => { if (igual) return leva(t.e, t.e.p, t.e.o); const q = target(r.left + t.x, yDe(null, t, cl, f), cl); let o = q.o; if (q.p >= l.x.length || o) { o = Math.max(o, seen.get(q.p) ?? 0); seen.set(q.p, o + wide(t.e)); } return leva(t.e, q.p, o); }); }
  } finally { mv = null; }
  mark(); if (nova) { const id = criaL(lid); find(id).l.ev = add; hit = id; } else { l.ev = [...l.ev.filter(e => !out.includes(e)), ...add]; hit = lid; }
  render(); scrollTo(0, Y); hit = ''; toast('Colado'); };
const mvStart = () => { const m = mv, { b } = m, r = b.getBoundingClientRect(), cl = m.cl = b.closest('.cl'); m.ch = chOf(cl);
  m.w.classList.remove('hold'); m.on = true; m.top = scrollY; navigator.vibrate?.(12); document.body.classList.add('moving');
  if (m.how === 'word') { m.w.classList.add('lift'); const q = m.w.previousElementSibling || m.w.parentElement.matches('.wg') && m.w.parentElement.previousElementSibling; m.gap = q && q.matches(`.gap[data-g="${m.w.dataset.w}"]`) ? q : null; m.n = m.n0 = m.gap ? Math.round(m.gap.getBoundingClientRect().width / m.ch) : 0; }
  else { m.g = document.createElement('div'); m.g.className = 'ghosts'; const top = cl.getBoundingClientRect().top;
    m.f = m.how === 'row' ? +b.dataset.f : -1; m.its = (m.how === 'row' ? cifrasDe(filas(cl)[m.f]) : [b]).map(el => { const q = el.getBoundingClientRect(), g = el.cloneNode(true); g.className = 'ghost'; const fs = Math.max(14, parseFloat(getComputedStyle(el.querySelector('b,em') || el).fontSize)); g.style.cssText = `left:${q.left - 9}px;top:${m.how === 'row' ? q.top - 5 : q.top - 50}px;font-size:${fs}px`; m.g.append(g); if (!cop) el.classList.add('from'); return { i: +el.dataset.e, left: q.left, right: q.right, y: q.top + q.height / 2 - top }; });
    document.body.append(m.g); m.bars = m.its.map(() => { const d = document.createElement('div'); d.className = 'drop'; document.body.append(d); return d; }); }
  mvTo(); const loop = () => { if (mv !== m) return; const t = $('.bar').getBoundingClientRect().bottom + 45, z = $('.dock').getBoundingClientRect().top - 45, v = m.how === 'word' ? 0 : m.y < t && m.y < m.y0 + 4 ? -6 : m.y > z && m.y > m.y0 - 4 ? 6 : 0; const zb = $('.zi'), hx = !zb || !m.far || m.how === 'word' || m.op ? 0 : m.x < 36 ? -6 : m.x > innerWidth - 36 ? 6 : 0; if (hx) zb.scrollLeft += hx; if (v && m.far) scrollBy(0, v); if (v && m.far || hx) mvTo(); requestAnimationFrame(loop); }; loop(); };
// abaixar a cifra até a letra e parar entre duas letras abre a palavra ali; a abertura acompanha o dedo
const shutOpen = m => { clearTimeout(m.dw); m.cand = null; if (!m.op) return; const p = m.op.el.parentNode; m.op.el.remove(); p.normalize(); m.op = null; };
const OPEN = 2000; // 1 s parado no mesmo lugar + 1 s com o card enchendo (animação lup no index.html)
// a palavra grande ao lado do dedo, com o ponto do corte
const lupa = (m, X, p, cut) => {
  if (X == null) { m.lp?.remove(); m.lp = null; m.lk = ''; return; }
  let s = p, z = p; while (s > 0 && X[s - 1] !== ' ') s--; while (z < X.length && X[z] !== ' ') z++; if (s === z) return lupa(m);
  const n = m.op?.n, k = [s, p, cut, n].join();
  if (n && m.lk && m.lp?.matches('.go')) { m.lk = k; m.lp.querySelector('u').style.width = Math.min(n, 9) * .3 + 'em'; }
  lupaPut(m, k, 'lupa' + (n ? ' go' : ' wait'), `${esc(X.slice(s, p))}<u${n ? ` class="ab" style="width:${Math.min(n, 9) * .3}em"` : ''}></u><s>${esc(X.slice(p, z))}</s><small>${n ? 'Dividida. Arraste para o lado' : 'Segure para dividir'}</small>`); };
const lupaPut = (m, k, cls, html) => {
  if (!m.lp) { m.lp = document.createElement('div'); document.body.append(m.lp); }
  const g = m.g.firstChild.getBoundingClientRect(), W = innerWidth, R = W - g.right > g.left, room = (R ? W - g.right : g.left) - 22;
  if (k !== m.lk) { m.lk = k; const el = m.lp.cloneNode(); el.className = cls; el.innerHTML = html; m.lp.replaceWith(el); m.lp = el; }
  const el = m.lp; el.style.fontSize = '34px'; const w0 = el.offsetWidth; if (w0 > room) el.style.fontSize = Math.max(22, Math.floor(34 * (room - 32) / (w0 - 32))) + 'px';
  const w = el.offsetWidth, hh = el.offsetHeight, fits = w <= room + 2, top = $('.bar').getBoundingClientRect().bottom + 4;
  el.style.left = Math.max(6, Math.min(W - w - 6, R ? g.right + 14 : g.left - 14 - w)) + 'px'; el.style.top = Math.max(top, fits ? g.bottom - hh : g.top - hh - 10) + 'px'; };
const opening = m => { const { x, y, op } = m;
  if (op) { const d = scrollY - op.sy; if (y > op.top - d - 8 && y < op.bot - d + 14) { op.n = Math.max(1, Math.min(40, 2 + Math.round((x - op.x) / m.ch))); op.el.style.width = op.n + 'ch'; lupa(m, op.X, op.p, true); return true; } shutOpen(m); }
  let c = null; const cl = lineAt(y), inGap = [...cl?.querySelectorAll('.gap.wide0') || []].some(g => { const r = g.getBoundingClientRect(); return x > r.left && x < r.right && y > r.top && y < r.bottom; });
  if (!inGap) for (const b of cl?.querySelectorAll('[data-a=at]:not(.end)') || []) { const r = b.getBoundingClientRect(); if (y < r.top + 4 || y > r.bottom || x < r.left - m.ch || x > r.right + m.ch) continue; const t = b.firstChild, X = find(b.dataset.l).l.x, q = document.createRange();
    for (let i = 0; i < t.length; i++) { const p = +b.dataset.p + i; if (X[p] === ' ') continue; q.setStart(t, i); q.setEnd(t, i + 1); const z = q.getBoundingClientRect(), e = Math.abs(z.left - x); if (!p || X[p - 1] === ' ' || !i && b.closest('.w').dataset.w == p) continue; if (e < m.ch * 1.1 && (!c || e < c.e)) c = { b, i, p, e, r, X }; } }
  if (c?.p !== m.cand?.p || c?.b !== m.cand?.b || c && Math.hypot(x - m.cx, y - m.cy) > 8) { clearTimeout(m.dw); m.cand = c; m.cx = x; m.cy = y; m.lk = ''; if (c) m.dw = setTimeout(() => { if (mv !== m || m.cand?.p !== c.p || !c.b.isConnected) return; const el = document.createElement('i'), q = document.createRange(); el.className = 'opn'; q.setStart(c.b.firstChild, c.i); q.insertNode(el); m.op = { el, X: c.X, p: c.p, lid: c.b.dataset.l, x: m.x, n: 2, top: c.r.top, bot: c.r.bottom, sy: scrollY }; m.cand = null; navigator.vibrate?.(8); mvTo(); }, OPEN); }
  m.cut = !!c; if (c) lupa(m, c.X, c.p, true);
  return false; };
const yDe = (m, x, cl, f) => { if (!cl.matches('.so')) return (f.top + f.bottom) / 2; const r = cl.getBoundingClientRect(); return r.top + Math.min(x.y, r.height - 6); };
const mvTo = () => { const m = mv, dx = m.x - m.x0, dy = m.y - m.y0; if (Math.hypot(dx, dy) > 6) m.far = true;
  if (m.how === 'word') { m.n = Math.max(0, Math.min(40, Math.round(m.n0 + dx / m.ch))); if (m.gap) { m.gap.classList.add('wide0'); m.gap.style.width = m.n + 'ch'; } else m.w.style.marginLeft = m.n + 'ch'; return; }
  const cl = lineAt(m.y), fl = cl && filaAt(cl, m.y), over = m.how === 'row' && (cl !== m.cl || fl.n !== m.f); m.dx = over && Math.abs(dx) < 26 ? 0 : dx;
  if (m.how === 'row') { const r = m.cl.getBoundingClientRect(), lo = Math.min(0, r.left + 16 - Math.min(...m.its.map(x => x.left))), hi = Math.max(0, r.right - 16 - Math.max(...m.its.map(x => x.right))); m.dx = Math.max(lo, Math.min(hi, m.dx)); }
  if (m.how === 'item') m.g.style.transform = `translate(${dx}px,${dy}px)`;
  if (m.how === 'item' && m.b.closest('.c') && opening(m)) { m.bars[0].style.display = 'none'; return; }
  const nv = (m.how === 'item' || cop) && cl?.matches('.so') && !cl.nextElementSibling && m.y > cl.getBoundingClientRect().bottom + 4 && m.y < cl.getBoundingClientRect().bottom + 90; document.querySelectorAll('.cl.desce').forEach(c => (!nv || c !== cl) && c.classList.remove('desce'));
  if (nv) { cl.classList.add('desce'); document.querySelectorAll('.cl.over').forEach(c => c.classList.remove('over')); m.bars.forEach(d => d.style.display = 'none'); lupa(m); m.to = { cl, nova: true }; m.g.style.transform = `translate(${m.dx}px,${dy}px)`; return; }
  m.to = m.how === 'row' ? { cl, f: fl.n } : target(m.its[0].left + dx, m.y, cl);
  m.g.style.transform = `translate(${m.dx}px,${dy}px)`;
  document.querySelectorAll('.cl.over').forEach(c => c !== m.to?.cl && c.classList.remove('over')); if (!m.to) { lupa(m); return; } m.to.cl.classList.add('over'); { const r = cl.getBoundingClientRect(), q = filas(cl), u = q.length > 1; cl.classList.toggle('fila', u); if (u) { cl.style.setProperty('--ft', fl.top - r.top + 'px'); cl.style.setProperty('--fh', fl.bottom - fl.top + 'px'); } }
  if (m.how === 'item') { guide(m, 0, m.to); if (!m.cut) lupaAt(m, m.to); }
  else m.its.forEach((x, i) => guide(m, i, m.far && target(x.left + m.dx, yDe(m, x, cl, fl), cl))); };
// linha fina da cifra que está no dedo até o ponto da letra onde ela vai ficar
const guide = (m, i, t) => { const d = m.bars[i]; if (!t) { d.style.display = 'none'; return; } const y = Math.min(m.g.children[i].getBoundingClientRect().bottom, t.bottom - 12); d.style.cssText = `left:${t.left}px;top:${y}px;height:${t.bottom - y}px`; };
// a lupa mostra a palavra com a letra exata marcada; no vazio, a palavra de antes e a distância
const lupaAt = (m, t) => { const X = find(t.lid).l.x, w = (a, b) => esc(X.slice(a, b)); if (!X) return lupa(m);
  let s = t.p, z = t.p, h; if (!t.o && X[t.p] && X[t.p] !== ' ') { while (s > 0 && X[s - 1] !== ' ') s--; while (z < X.length && X[z] !== ' ') z++; h = w(s, t.p) + `<mark>${w(t.p, t.p + 1)}</mark>` + w(t.p + 1, z); }
  else { while (s > 0 && X[s - 1] === ' ') s--; let a = s; while (a > 0 && X[a - 1] !== ' ') a--; h = w(a, s) + `<u style="margin-left:${(Math.min(12, t.o) * .28 + .06).toFixed(2)}em"></u>`; }
  lupaPut(m, [t.lid, t.p, t.o].join(), 'lupa', h); };
// os acordes que já estão no fim da frase guardam a distância que se vê, para não escorregarem
const freeze = (l, cl) => { const g = cl && cl.querySelector(`.gap[data-g="${l.x.length}"]`); if (!g) return; const x0 = g.getBoundingClientRect().left; g.querySelectorAll('[data-a=ev]').forEach(b => { const i = +b.dataset.e, o = Math.round((b.getBoundingClientRect().left - x0) / mv.ch); l.ev[i] = { ...l.ev[i], p: l.x.length, o }; }); };
// devolve true quando algo mudou
const dropIt = m => {
  const a = draft && find(m.cl.dataset.line); if (!a) return false;
  if (m.how === 'word') { if (m.n === m.n0) return false; const p = +m.w.dataset.w; mark(); a.l.g = [...(a.l.g || []).filter(v => v.p !== p), ...(m.n ? [{ p, n: m.n }] : [])]; a.l.ev = a.l.ev.map(e => { if (e.p !== p || !e.o) return e; const { o, ...v } = e; return { ...v, ...at0(p, Math.min(o, m.n)) }; }); hit = a.l.id; return true; }
  if (m.op) { const { p, n, lid } = m.op, z = find(lid), i = m.its[0].i; mark(); const { p: _, o: __, ...v } = clone(a.l.ev[i]), w = { ...v, ...at0(p, Math.max(.2, Math.round(n - m.b.offsetWidth / m.ch) / 2)) };
    if (cop) z.l.ev.push(w); else if (a.l === z.l) a.l.ev[i] = w; else { a.l.ev.splice(i, 1); z.l.ev.push(w); } z.l.g = [...(z.l.g || []).filter(v => v.p !== p), { p, n }]; hit = z.l.id; return true; }
  const t = m.to, z = t && find(t.cl.dataset.line); if (!z) return false;
  if (t.nova) { const evs = m.its.map(x => a.l.ev[x.i]), x0 = t.cl.getBoundingClientRect().left + 16, o0 = Math.max(0, Math.min(30, Math.round((m.its[0].left + m.dx - x0) / m.ch))), l0 = lugar(evs[0]); mark(); const id = criaL(z.l.id); if (!cop) a.l.ev = a.l.ev.filter(e => !evs.includes(e)); find(id).l.ev = evs.map(e => { const { p, o, ...v } = clone(e); return { ...v, ...at0(0, Math.max(0, Math.min(40, o0 + lugar(e) - l0))) }; }); hit = id; return true; }
  if (m.how === 'row') {
    const f = filas(t.cl)[t.f], mesma = z.l === a.l && t.f === m.f; if (mesma && !cop && Math.abs(m.dx) < 4) return false;
    if (mesma && cop) { toast('Solte em outra linha'); return false; }
    const seen = new Map(), src = m.its.map(x => a.l.ev[x.i]), dst = cifrasDe(f).map(b => z.l.ev[+b.dataset.e]), to = m.its.map(x => { const q = target(x.left + m.dx, yDe(m, x, t.cl, f), t.cl), e = a.l.ev[x.i], at = q.p >= z.l.x.length || q.o; let o = q.o; if (at) { o = Math.max(o, seen.get(q.p) ?? 0); seen.set(q.p, o + wide(e)); } const { p: _, o: __, ...v } = clone(e); return { ...v, ...at0(q.p, o) }; });
    mark(); if (!cop) a.l.ev = a.l.ev.filter(e => !src.includes(e)); z.l.ev = [...z.l.ev.filter(e => !dst.includes(e)), ...to]; hit = z.l.id; return true;
  }
  const i = m.its[0].i; mark(); if (t.p >= z.l.x.length) freeze(z.l, t.cl); if (a.l !== z.l && !cop) freeze(a.l, m.cl);
  const { p, o, ...v } = clone(a.l.ev[i]), w = { ...v, ...at0(t.p, t.o) }; if (w.r?.k === 'notas') w.r.key = baseOf(draft, z.s);
  if (cop) z.l.ev.push(w); else if (a.l === z.l) a.l.ev[i] = w; else { a.l.ev.splice(i, 1); z.l.ev.push(w); }
  hit = z.l.id; return true; };
const mvEnd = ok => { const m = mv; if (!m) return; clearTimeout(m.time); m.w.classList.remove('hold'); if (m.on || !m.ms && performance.now() - m.t > TAP) eat = true; if (!m.on) { mv = null; return; }
  const done = ok && m.far && dropIt(m); if (done) { if (cop && m.how !== 'word') toast('Copiado'); if (m.how !== 'word') cop = false; pn = cop ? pn : null; }
  shutOpen(m); lupa(m); m.g?.remove(); m.bars?.forEach(d => d.remove()); document.body.classList.remove('moving'); mv = null; const y = scrollY; render(); scrollTo(0, y); hit = ''; };
// eat: o clique que o celular manda no fim de um toque demorado ou de um arrasto é ignorado. Só o toque rápido vale como toque
let eat = false, tone = null, tap = null;
document.addEventListener('click', e => { const twice = tap && e.target.closest('.pn') && performance.now() - tap.t < 350 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 30; if (eat || twice) { eat = false; e.stopPropagation(); e.preventDefault(); return; }
  if (e.target.closest('.ed [data-a=ev],.ed [data-a=at]') && e.detail) tap = { t: performance.now(), x: e.clientX, y: e.clientY }; }, true);
document.addEventListener('pointerdown', () => { eat = false; }, true);
document.addEventListener('click', e => { const cl = cop && draft && !e.defaultPrevented && e.target.closest('.ed .cl'); if (!cl) return; e.stopPropagation(); e.preventDefault(); const r = e.target.getBoundingClientRect(); colar(cl, e.detail ? e.clientX : r.left, e.detail ? e.clientY : r.top + r.height / 2, !!e.target.closest('.nln')); }, true);
// excluir pelo Banco: segurar 2 segundos; um balão acima do dedo enche de laranja (não aparece em toque rápido). Só para o editor
const nowIn = sid => { const w = week(); return [...w.fixed, ...w.extra].filter(c => !over(c) && c.items.some(i => i.s === sid)); };
const bankDel = sid => { const s = songs.find(x => x.id === sid); if (!s || cid()) return; const l = nowIn(sid).map(c => c.o); ask(`Excluir “${esc(s.title)}”?`, `${l.length ? `Ela está em ${esc(l.join(' e '))} desta semana e sai de lá também. ` : ''}Apaga para todos, com as versões, os áudios e o Apoio. Não dá para desfazer.`, 'bankdelok', 'Excluir', `data-v="${esc(sid)}"`); };
let bk = null;
const balao = () => { if (!bk) return; const d = bk.bal = document.createElement('div'); d.className = bk.cd ? 'balao tres' : 'balao'; d.setAttribute('aria-hidden', 'true'); d.textContent = 'Segure para excluir'; document.body.append(d);
  const w = d.offsetWidth, h = d.offsetHeight, x = Math.max(10, Math.min(innerWidth - w - 10, bk.x - w / 2)), up = bk.y - h - 34 > 8; d.style.left = x + 'px'; d.style.top = (up ? bk.y - h - 34 : bk.y + 34) + 'px'; d.style.setProperty('--px', Math.max(18, Math.min(w - 18, bk.x - x)) + 'px'); if (!up) d.classList.add('dn'); };
const bkOff = () => { if (!bk) return; clearTimeout(bk.time); clearTimeout(bk.show); bk.bal?.remove(); if (performance.now() - bk.t > TAP) eat = true; bk = null; };
document.addEventListener('pointerdown', e => { const b = e.target.closest('.songs [data-a=open],.cards button'), cd = b?.closest('.cards'); bkOff(); if (!b || e.button || !boss() || cd && !avulso(b)) return; bk = { cd, show: setTimeout(balao, 400), x: e.clientX, y: e.clientY, t: performance.now(), time: setTimeout(() => { navigator.vibrate?.(12); bk?.bal?.remove(); cd ? cardMenu(b) : bankDel(b.dataset.v); }, cd ? 3000 : 2000) }; });
document.addEventListener('pointermove', e => { if (bk && Math.hypot(e.clientX - bk.x, e.clientY - bk.y) > 8) bkOff(); });
addEventListener('scroll', () => bkOff(), { passive: true }); // descer a lista nunca conta
for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, bkOff);
document.addEventListener('contextmenu', e => { const b = e.target.closest('.cards button'); if (b || e.target.closest('.songs')) e.preventDefault(); if (b && !/touch|pen/.test(e.pointerType)) cardMenu(b); });
// culto especial, show, evento, apresentação: segurar 3 segundos o card abre "Excluir" (no computador, também o botão direito). Culto fixo sai por "Alterar grade"
const avulso = b => boss() && /-e-/.test(b.dataset.v), cardMenu = b => { if (avulso(b)) menu(b, [['evtdel', b.dataset.v.slice(2), 'Excluir', false]]); };
// segurar 2 segundos em cima do tom do ministro abre a troca
const toneOff = () => { if (!tone) return; clearTimeout(tone.time); tone.el.classList.remove('hold', 'two'); if (performance.now() - tone.t > TAP) eat = true; tone = null; };
document.addEventListener('pointerdown', e => { const el = e.target.closest('[data-tone]'); toneOff(); if (!el || e.button) return; el.classList.add('hold', 'two'); tone = { el, x: e.clientX, y: e.clientY, t: performance.now(), time: setTimeout(() => { navigator.vibrate?.(12); ctx.ed = 1; minTone(el.dataset.tone); }, 2000) }; });
document.addEventListener('pointermove', e => { if (tone && Math.hypot(e.clientX - tone.x, e.clientY - tone.y) > 12) toneOff(); });
for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, toneOff);
document.addEventListener('pointerdown', e => { if (mv || e.button || !e.target.closest('.ed')) return; const b = e.target.closest(cop ? '.mv,.grab' : '.mv,.grab,.w [data-a=at]'); if (!b) return; const how = b.matches('.mv') ? 'item' : b.matches('.grab') ? 'row' : 'word', w = how === 'word' ? b.closest('.w') : b;
  mv = { b, w, how, t: performance.now(), id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, ms: e.pointerType === 'mouse' }; if (!mv.ms) { w.classList.add('hold'); mv.time = setTimeout(mvStart, HE); } });
document.addEventListener('pointermove', e => { if (!mv || e.pointerId !== mv.id) return; mv.x = e.clientX; mv.y = e.clientY; if (mv.on) { e.preventDefault(); mvTo(); } else { const d = Math.hypot(mv.x - mv.x0, mv.y - mv.y0); if (mv.ms) d > 4 && mvStart(); else if (d > 12) mvEnd(false); } });
document.addEventListener('pointerup', e => { if (mv && e.pointerId === mv.id) mvEnd(true); });
document.addEventListener('pointercancel', e => { if (mv && e.pointerId === mv.id) mvEnd(false); });
// ajuste fino pelo teclado: setas para os lados andam a cifra escolhida
document.addEventListener('keydown', e => { if (!draft || !pn || cop || mv || dlg.open || !/^Arrow(Left|Right)$/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,textarea,select')) return; const b = $(`.fino [data-v="${e.key === 'ArrowLeft' ? -1 : 1}"]`); if (b) { e.preventDefault(); act.nudge(b); } });
// organizar: segurar a música e arrastar (na alça começa na hora)
let hold = 0, press = null;
const dragOn = () => { const { li, y } = press, all = [...li.parentNode.children], from = all.indexOf(li);
  drag = { li, all, from, to: from, y, top: scrollY, h: li.offsetHeight + parseFloat(getComputedStyle(li).marginBottom), mid: all.map(e => e.offsetTop + e.offsetHeight / 2), cy: y };
  li.classList.add('drag'); navigator.vibrate?.(10); const loop = () => { if (!drag) return; const a = 110, b = innerHeight - 120, v = drag.cy < a ? -6 : drag.cy > b ? 6 : 0; if (v) { scrollBy(0, v); dragTo(); } requestAnimationFrame(loop); }; loop(); };
const dragTo = () => { const d = drag, dy = d.cy - d.y + scrollY - d.top, m = d.mid[d.from] + dy; d.li.style.transform = `translateY(${dy}px)`;
  d.to = d.mid.filter((x, i) => i !== d.from && (i < d.from ? x < m : x <= m)).length;
  d.all.forEach((e, i) => { if (i !== d.from) e.style.transform = i > d.from && i <= d.to ? `translateY(${-d.h}px)` : i < d.from && i >= d.to ? `translateY(${d.h}px)` : ''; }); };
// arrastar um bloco: as partes escondidas (só instrumentais) ficam onde estão
const secMove = (from, to) => { const l = shown(draft), c = l[from], z = l[to]; if (!c || !z || c === z) return false; mark(); const a = draft.sections; a.splice(a.indexOf(c), 1); a.splice(a.indexOf(z) + (to > from ? 1 : 0), 0, c); return true; };
const dragEnd = ok => { clearTimeout(hold); press = null; if (!drag) return; const { li, from, to } = drag; drag = null; const c = cults.find(x => x.id === cid());
  if (draft) { if (ok) secMove(from, to); return render(); }
  if (form?.med) { const a = form.med.parts; if (ok) a.splice(to, 0, ...a.splice(from, 1)); return render(); }
  if (ok && to !== from) { const sid = li.dataset.s; c?.items.splice(to, 0, ...c.items.splice(from, 1)); render(); moveTo(sid, to); } else render(); };
document.addEventListener('input', e => { if (e.target.id === 'mq') { const v = norm(e.target.value); dlg.querySelectorAll('[data-q]').forEach(x => x.hidden = !x.dataset.q.includes(v)); } });
document.addEventListener('pointerdown', e => { const li = e.target.closest('.sorting li'); if (!li || drag || e.button || e.target.closest('[data-a]')) return; press = { li, y: e.clientY, x: e.clientX, id: e.pointerId };
  if (e.target.closest('.grip')) dragOn(); else hold = setTimeout(() => press && dragOn(), 230); });
document.addEventListener('pointermove', e => { if (!press || e.pointerId !== press.id) return; if (drag) { drag.cy = e.clientY; dragTo(); } else if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 8) { clearTimeout(hold); press = null; } });
document.addEventListener('pointerup', e => { if (press && e.pointerId === press.id) dragEnd(true); });
document.addEventListener('pointercancel', () => dragEnd(false));
document.addEventListener('touchmove', e => { if (drag || mv?.on || tq?.on) e.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', e => { if (e.target.closest('.sorting li,.ed')) e.preventDefault(); });
document.addEventListener('keydown', async e => { const g = e.target.closest?.('.grip'), d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!g || !d) return; e.preventDefault(); const n = +g.dataset.n + d; if (draft) { if (secMove(n - d, n)) render(); return $(`.grip[data-n="${n}"]`)?.focus(); } const a = form?.med ? form.med.parts : cult(cid()).items; if (!a[n]) return; if (form?.med) { a.splice(n, 0, ...a.splice(n - d, 1)); render(); } else await moveTo(a[n - d].s, n); $(`.grip[data-n="${n}"]`)?.focus(); });
document.addEventListener('keydown', e => {
  const t = e.target; if (t.dataset?.i !== 'line' || e.isComposing) return;
  if (e.key === 'Enter') { e.preventDefault(); split(t); }
  if (e.key === 'Backspace' && !t.selectionStart && !t.selectionEnd) {
    const { s, i, l } = find(t.dataset.l), up = s.lines.slice(0, i).findLast(l => !mute1(l)); if (!up) return;
    e.preventDefault(); mark(); const n = up.x.length; up.ev.push(...l.ev.map(v => ({ ...v, p: v.p + n }))); up.g = [...(up.g || []), ...(l.g || []).map(v => ({ ...v, p: v.p + n }))]; up.x += l.x; s.lines.splice(i, 1); render(); focus(up, n);
  }
});
document.addEventListener('change', e => { if (e.target.id === 'ap-g') { apRead(); apForm(); } if (e.target.id === 'ap-f' && e.target.files[0]) apFile(e.target.files[0]); if (e.target.id === 'tm-f' && e.target.files[0]) tomLe(e.target.files[0]);
  if (e.target.id === 'ob-i') { const { l, s } = find(pn.l); mark(); if (pn.t == null) pn.t = l.ev.push({ ...at0(pn.p, pn.o), r: { i: '', k: 'notas', x: '', key: baseOf(draft, s) } }) - 1; l.ev[pn.t] = { ...l.ev[pn.t], r: { ...l.ev[pn.t].r, i: e.target.value } }; paint(); } });
document.addEventListener('keydown', e => { if (e.key !== 'Enter') return; if (e.target.id === 'in-n') { e.preventDefault(); return e.target.blur(); } if (e.target.matches?.('.dc')) return act.chd(e.target); if (e.target.id === 's-ch') { e.preventDefault(); act.putch(); } else if (e.target.id === 'ob-x' && e.target.tagName === 'INPUT') e.target.blur(); });
document.addEventListener('paste', e => {
  const t = e.target; if (t.dataset?.i !== 'line') return;
  const x = e.clipboardData.getData('text').replace(/\r/g, '').split('\n').map(s => s.trim()).filter(Boolean);
  if (x.length > 1) { e.preventDefault(); split(t, x); }
});
// a tela inicial acompanha o relógio: destaca o próximo culto e vira a semana sozinha
// ajuste "só neste culto" de semanas passadas: sai do banco, com os áudios que eram só dele
let tidied = false;
const tidyOld = async () => { if (tidied || !boss() || !db || !cultsOk || !songs.length) return; tidied = true; const m = today(); m.setDate(m.getDate() - (m.getDay() + 6) % 7); const mon = iso(m);
  for (const c of cults.filter(c => c.d < mon && c.items.some(i => i.a || i.z))) try { const { id: _, ...d } = clone(c), gone = c.items.filter(i => i.a).map(i => i.a); d.items = d.items.map(({ a: _, z: __, v, ...i }) => ({ ...i, ...(v != null && v !== '*' && { v }) })); await db.doc('cultos/' + c.id).set(d); c.items = d.items; gone.forEach(g => sweep(audios({ vs: { a: g } }), new Map())); } catch { return; } };
const weekSig = () => { const w = week(); return porOrdem(w).map(c => c.id + over(c)).join(); };
let seen = weekSig();
const tick = () => { const n = weekSig(); if (n === seen || document.hidden || hash() !== '' || draft || form || document.querySelector('dialog[open]')) return; seen = n; render(); };
setInterval(tick, 30000); document.addEventListener('visibilitychange', tick);
addEventListener('hashchange', () => { if (hash() !== 'personalizar' && sujo()) { location.hash = 'personalizar'; toast('Salve ou descarte antes de sair'); return; } stop(); sp = false; drag = press = null; clearTimeout(hold); if (draft && !isNew && hash() !== dh) { if (hist.length) { location.hash = dh; toast('Salve ou descarte antes de sair'); return; } draft = null; } render(); });

// ---------- buscar cifra ----------
// Funciona com qualquer navegador: a pessoa busca, copia a cifra (ou a página inteira), volta e cola. A leitura é a mesma do app; LerPagina está em ler.js, usado também pelo favorito (site-proprio/receber.js).
const copiaDe = () => /iPhone|iPad/.test(navigator.userAgent) || navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent);
function newForm() { return top_() + `<main class="in song buscar"><h2>Buscar cifra</h2>
<label>Nome da música<input id="f-title" data-i="form" value="${esc(form.title)}" autocomplete="off"></label><label>Artista<input id="f-artist" data-i="form" value="${esc(form.artist)}" autocomplete="off"></label>
<div class="web" id="f-web">${form.title.trim() ? web(form.title + ' ' + form.artist) : ''}</div>
<section class="cola"><h3>Copie e volte</h3><p>Abra a cifra em qualquer navegador e <b>desça até o fim da música</b>. Depois segure o dedo na letra, toque em Selecionar Tudo e em Copiar.</p>
<button class="pri" data-a="colar">Colar cifra</button><p id="f-dica" class="dica" role="status"></p>
<textarea id="f-raw" data-i="form" rows="6" spellcheck="false" autocapitalize="off" aria-label="Cifra com a letra" placeholder="A cifra entra aqui">${esc(form.raw)}</textarea></section></main><div class="dock"><div class="in row"><button data-a="formoff">Voltar</button><button class="pri sv" data-a="formok">Continuar</button></div></div>`; }
// página inteira copiada traz menu, propaganda e desenhos de acorde: fica só a música. Cifra copiada sozinha passa como veio
const soCifra = t => { const L = window.LerPagina, cheio = x => x.split('\n').filter(s => s.trim()).length, c = L.crop(t); return c && cheio(t) - cheio(c) > 6 ? (x => { if (!x) return t; const [a, b] = pontas(t, c); return [a, x, b].filter(y => y.trim()).join('\n'); })(L.read({ v: 2, b: t }).x) : t; };
// nome e artista, quando a pessoa não escreveu: no Cifra Club ficam logo acima de "Principal"
const donos = t => { const l = t.replace(/[\u200b-\u200f\u2060\ufeff]/g, '').split('\n').map(s => s.trim()).filter(Boolean), i = l.findIndex(s => /^principal$/i.test(s)); return i > 1 && l[i - 1].length < 90 && l[i - 2].length < 90 ? [l[i - 2], l[i - 1]] : null; };
const colou = t => { if (!form || form.med || !t.trim()) return; t = t.replace(/\r/g, ''); const d = !form.title.trim() && donos(t); if (d) { [form.title, form.artist] = [d[0], form.artist.trim() || d[1]]; }
  form.raw = arruma(soCifra(t)); const s = M.parse(form.raw), n = s.flatMap(c => c.lines).filter(l => l.ev.some(e => e.c)).length, y = scrollY; guardaBusca();
  if (n && form.title.trim()) { act.formok(); if (n < 6) toast('Veio pouca cifra. Desça até o fim da música antes de copiar'); return; }
  render(); scrollTo(0, y); if (!n) { $('#f-dica').textContent = 'Não achei cifra no que foi colado. Se for só a letra, toque em Continuar.'; return; } toast('Cifra colada. Falta o nome da música'); scrollTo(0, 0); $('#f-title').focus(); };
document.addEventListener('paste', e => { if (e.target.id !== 'f-raw' || form?.raw?.trim()) return; const t = e.clipboardData?.getData('text/plain') || ''; if (!t.includes('\n')) return; e.preventDefault(); colou(t); });
Object.assign(act, { colar: async () => { const f = form, c = $('#f-raw'), d = $('#f-dica'); if (c.value.trim()) { c.value = ''; form.raw = ''; } c.focus(); c.scrollIntoView({ block: 'center' });
  // onde o navegador não deixa o app ler o que foi copiado, a pessoa cola no campo, que já está aberto
  let t = null; try { t = await navigator.clipboard.readText(); } catch {} if (form !== f || !f) return; if (t?.trim()) return colou(t);
  $('#f-dica').textContent = t === '' ? 'Nada copiado ainda. Copie a cifra e volte aqui.' : copiaDe() || /Android/.test(navigator.userAgent) ? 'Segure o dedo no campo abaixo e toque em Colar.' : 'Aperte Ctrl + V.'; } });
ONLY.add('colar');
// sair para o navegador pode recarregar o app: o que foi digitado volta (até 12 horas)
const casa = () => ig; let voltou = false;
const guardaBusca = () => { if (!casa() || !voltou) return; const k = 'busca:' + casa(); try { const f = form && !form.med ? { title: form.title, artist: form.artist, raw: form.raw } : null; f && (f.title || f.artist || f.raw) || q && !draft ? localStorage.setItem(k, JSON.stringify({ f, q, pend, em: Date.now() })) : localStorage.removeItem(k); } catch {} };
document.addEventListener('input', e => { if (e.target.id === 'q' || e.target.dataset?.i === 'form') guardaBusca(); }); document.addEventListener('click', () => setTimeout(guardaBusca, 0)); document.addEventListener('visibilitychange', guardaBusca);
const voltaBusca = () => { voltou = true; if (!casa() || form || draft) return; try { const b = JSON.parse(localStorage.getItem('busca:' + casa())); if (!b || Date.now() - b.em > 12 * 36e5) return; q = String(b.q || ''); if (b.f && boss()) { form = { title: String(b.f.title || ''), artist: String(b.f.artist || ''), raw: String(b.f.raw || '') }; pend = b.pend || null; render(); } else if (q && !hash()) location.hash = 'banco'; } catch {} };

// ---------- tablaturas ----------
// Tablatura é estudo de ensaio, não leitura ao vivo: sai do meio da cifra e vai para um campo fechado no fim, só no Avançado. A música salva não muda; tudo aqui é feito ao mostrar.
const LT = /^\s*[EADGBe]\s*\|[-\dhpbrstv^*=.<>/\\~x|() ]*$/, NOTA = /^\s*(H\.?N\.?|P\.?M\.?|let ring)[\s.\-_|]*$/i;
const ehTab = r => r?.k === 'tab' && !!r.x && (/\n/.test(r.x) || LT.test(r.x));
const abre1 = l => l.replace(/^\s*([EADGBe])\s*\|/, '$1|').trimEnd(), corda = l => l.trim()[0];
// o celular quebra o fim do compasso em um bloquinho ("E|--|"): volta para a ponta da tablatura de cima
const emenda = bs => { const out = []; for (const b of bs) { const a = out.at(-1), l = b.l.map(abre1); if (a && !b.c && !a.u && !b.u && a.l.length === l.length && l.every((x, i) => corda(x) === corda(a.l[i]) && x.length <= 8) && a.l.every(x => !x.endsWith('|'))) { const w = Math.max(...a.l.map(x => x.length)); a.l = a.l.map((x, i) => x.padEnd(w, '-') + l[i].slice(2)); if (b.t) a.t = b.t; } else out.push({ ...b, l }); } return out; };
// ONDE A LETRA COMEÇA (vale para qualquer música): acorde na linha encostada na letra é cifra da letra, mesmo antes ou depois dela; acorde ou tablatura sem letra antes do primeiro verso é introdução.
const PAR = /^\s*\(\s*((?:intro(?:du[cç][aã]o)?|in[ií]cio|verso|estrofe|pr[eé][- ]?refr[aã]o|refr[aã]o|coro|ponte|final|solo|interl[uú]dio|instrumental|(?:primeira|segunda|terceira) parte)(?:\s+\d+)?(?:\s*\d*x\d*)?)\s*\)\s*$/i;
const VOCAL = /^(?:[^\p{L}]*(?:[oôóuaáeêé]+h*|h+[uma]+h*|(?:la|na|ye|uo|wo|le|ie)+[ahu]*|hey|yeah)[^\p{L}]*)+$/iu;
const verso = l => /\p{L}/u.test(l.x) && !LT.test(l.x) && !NOTA.test(l.x) && !AVISO.test(l.x) && !PAR.test(l.x);
// "(Refrão)" solto e "[Refrão]" sem nada embaixo querem dizer tocar de novo: ficam só como título (vt)
const titulos = s => { const ja = new Set(), secs = s.sections.flatMap(c => { if (!c.lines.some(l => PAR.test(l.x) && !l.ev.length)) return [c]; const out = [{ ...c, lines: [] }]; c.lines.forEach((l, i) => { const m = !l.ev.length && PAR.exec(l.x); if (m) out.push({ ...c, id: c.id + '~' + i, n: m[1][0].toUpperCase() + m[1].slice(1), lines: [], vt: 1, px: 0 }); else { out.at(-1).lines.push(l); delete out.at(-1).vt; } }); return out[0].lines.length || out[0].n.trim() ? out : out.slice(1); });
  return { ...s, sections: secs.map(c => { const n = txt(c.n); if (c.lines.length) { if (n) ja.add(n); return c; } return n && ja.has(n) && !(c.f && extra(c.n)) ? { ...c, vt: 1 } : c; }) }; };
const inicio = s0 => abreLetra(titulos(s0));
const abreLetra = s => { let abriu = false; const secs = s.sections.flatMap((c, i) => { const k = c.lines.findIndex(verso), n = c.n.trim(), corta = k > 0 && !abriu && (!n && !i || INI.test(n) && !c.f && !VOCAL.test(c.lines[k].x)); if (k >= 0) abriu = true; return corta ? [{ ...c, lines: c.lines.slice(0, k) }, { ...c, id: c.id + '~v', n: '', px: 0, lines: c.lines.slice(k) }] : [c]; });
  const c = secs[0]; if (secs.some(c => c.lines.some(verso)) && c && !c.n.trim() && c.lines.length && !c.lines.some(verso)) secs[0] = { ...c, n: 'Intro' }; return { ...s, sections: secs }; };
// blocos de acordes sem letra e sem nome, um depois do outro, são um só
const juntaBlocos = secs => secs.reduce((o, c) => { const a = o.at(-1); if (a && !c.n.trim() && !c.tb && c.lines.length && !canta(c) && a.lines.length && !canta(a) && (a.m || '') === (c.m || '') && (a.k || '') === (c.k || '')) o[o.length - 1] = { ...a, lines: [...a.lines, ...c.lines] }; else o.push(c); return o; }, []);
const seq = c => ' ' + c.lines.flatMap(l => l.ev.filter(e => e.c).map(e => e.c)).join(' ') + ' ';
// separa a música em cifra limpa e tablaturas por parte
const separa = s0 => { const s = inicio(semVazia(s0)), partes = [], secs = []; let ult = ''; let p = null, solto = null;
  for (const c of s.sections) { const n = c.n.trim(), lines = [], bs = []; let ac = '', t = '', tem = false, blk = null; if (n || !p) p = null; if (n) ult = n;
    const linha = x => { blk ||= bs[bs.push({ c: ac, t, l: [] }) - 1]; ac = ''; t = ''; blk.l.push(...x); tem = true; }, fecha = () => { if (blk && blk.l.length >= 4) blk = null; };
    for (const [i, l] of c.lines.entries()) { const mine = l.ev.filter(e => ehTab(e.r)), ev = l.ev.flatMap(e => !ehTab(e.r) ? [e] : e.r.a ? [{ ...e, r: { ...e.r, x: '' } }] : []); let x = l.x;
      for (const e of mine) { const ls = e.r.x.split('\n'); if (blk && (e.r.u || blk.l.length + ls.length > 6)) blk = null; if (e.r.i && e.r.i !== 'Guitarra') t = [e.r.i, t].filter(Boolean).join(' · '); linha(ls); bs.key ||= e.r.key; (bs.src ||= []).push({ l: l.id, r: e.r, v: JSON.stringify(e.r) }); if (e.r.u) { Object.assign(blk, { u: 1, key: e.r.key }); blk = null; } }
      if (LT.test(x) && x.includes('|')) { linha([x]); x = ''; } else if (NOTA.test(x) && c.lines[i + 1]?.ev.some(e => ehTab(e.r))) { t = x.trim(); x = ''; }
      else if (x.trim() || ev.length) { fecha(); blk = null; } if (!x.trim() && l.x.trim() && !ev.length) continue;
      if (!mine.length || x.trim() || ev.length) lines.push({ ...l, x, ev }); if (!x.trim() && ev.some(e => e.c)) ac = ev.filter(e => e.c).map(e => e.c).join(' '); }
    const tocada = tem && lines.every(l => !l.x.trim());
    if (tem) { if (!p) { p = { id: c.id, n: n || ult || partes.at(-1)?.n || 'Tablatura', c, bs: [] }; partes.push(p); } p.bs.push(...bs); (p.src ||= []).push(...(bs.src || [])); p.key ||= bs.key; }
    // acordes soltos entre uma tablatura e outra viram uma linha só, dentro da mesma parte
    if (tocada && !n && solto) { const all = lines.flatMap(l => l.ev), u = solto.lines.at(-1); if (all.length) { if (u && !u.x.trim()) solto.lines[solto.lines.length - 1] = { ...u, ev: [...u.ev, ...all] }; else solto.lines.push({ ...lines[0], ev: all }); } if (!solto.lines.length) solto.tb = p.id; else delete solto.tb; continue; }
    const novo = { ...c, lines, ...(tocada && { tt: 1 }) }; if (!lines.length && !n && tem) continue; if (tocada && !lines.length) novo.tb = p.id; secs.push(novo); solto = tocada ? novo : null; if (!tem) p = null; }
  // repetido em seguida vira "2 vezes"; parte igual a uma anterior vira um aviso com o nome dela
  const igual = b => JSON.stringify([b.c, b.t, b.l, b.u ? b.key : '']), vistas = new Map(); for (const q of partes) { q.bs = emenda(q.bs).reduce((o, b) => { const a = o.at(-1); if (a && igual(a) === igual(b)) a.v++; else o.push({ ...b, v: 1 }); return o; }, []); const k = JSON.stringify([q.key, q.c.k || '', q.bs.map(b => [igual(b), b.v])]); if (vistas.has(k)) { q.ig = vistas.get(k).n; (vistas.get(k).eco ||= []).push(q.src || []); } else vistas.set(k, q); } return { s: { ...s, sections: secs }, partes }; };
let tabAberta = ''; const comTab = () => !easy() && !drum() && !semT();
const semTab = s => avisos(separa(s).s);
// a tablatura acompanha o tom: o motor (tabtom.js) refaz as casas ao mostrar; a salva não muda. tabOp = onde o botão "Original" está ligado: mostra a tablatura como foi escrita, sem mexer no tom da cifra (Josue, 31/12)
let tabOp = ''; const tabMemo = new Map();
const casasDe = up => up > 6 ? up - 12 : up, transp = (bs, n, vi) => { const k = JSON.stringify([bs, n, vi]); if (!tabMemo.has(k)) { if (tabMemo.size > 80) tabMemo.clear(); let r; try { r = TabTom.transpoe(bs, n, vi ? { max: 19, bom: 9 } : { max: 22, bom: 12 }); } catch { r = { partes: bs.map(ls => ({ ls, ruim: true })) }; } tabMemo.set(k, r); } return tabMemo.get(k); };
// grupos de notas (Josue, 31/12): cada um leva um traço embaixo e, onde a tela deixa, um respiro antes do próximo
const barras = cs => cs.map(([a, n]) => `<i class="tgr" style="left:${a}ch;width:${n}ch"></i>`).join('');
const gruposDe = l => { const c = TabTom.celulas(l); return c.map((k, i) => { const z = c[i + 1] ?? l.length; return { a: l[k].a, z: l[z - 1].z, n: z - k, bar: i && l[k].bar !== l[k - 1].bar, ac: l.slice(k, z).every(e => e.ss.length > 2) }; }); };
const traco = g => g.n > 1 && g.n <= 10 && !g.ac;
const tabPre = p => { let ls = p.ls, ms = p.marcas || [], ps = [], gs = []; const b = TabTom.leBloco(ls);
  if (b) { gs = gruposDe(b.ev.map(e => ({ a: e.a, z: e.fim, ss: e.ns.map(n => n.s), lig: e.ns.some(n => n.de), bar: e.bar }))); const cabe = Math.floor((Math.min(innerWidth, 860) - 64) / 7.5), on = gs.filter((g, i) => i && !g.bar); for (let k = 0; k < 2 && on.length && b.W + 2 + on.length * (k + 1) <= cabe; k++) ps.push(...on.map(g => g.a)); }
  const an = c => ps.filter(x => x <= c).length, cab = 2; if (ps.length) { ls = ls.map(l => { let o = ''; [...l].forEach((ch, i) => { const n = ps.filter(x => x + cab === i).length; o += (n ? '-'.repeat(n) : '') + ch; }); return o; }); ms = ms.map(m => m.s == null ? m : { ...m, o: m.o + an(m.o - cab) }); }
  const topo = [...new Set(ms.filter(m => m.s == null).map(m => { const c = p.col(m.a); return c + an(c) + cab; }))].sort((a, b) => a - b).reduce((t, c) => t.padEnd(c) + '▾', '');
  const linhas = ls.map((l, s) => { let o = '', c = 0; for (const m of ms.filter(m => m.s === s).sort((a, b) => a.o - b.o)) { o += esc(l.slice(c, m.o)) + `<mark>${esc(l.slice(m.o, m.o + m.l))}</mark>`; c = m.o + m.l; } return o + esc(l.slice(c)); }).join('\n');
  return `<pre tabindex="0">${topo ? `<i>${topo}</i>\n` : ''}${linhas}<span class="grs" aria-hidden="true">${barras(gs.filter(traco).map(g => [g.a + an(g.a) + cab, g.z + an(g.z - 1) - g.a - an(g.a)]))}</span></pre>`; };
const tabAviso = ps => { const ms = ps.flatMap(p => p.marcas || []), q = (...t) => ms.filter(m => t.includes(m.tipo)).length, o = q('cima', 'baixo'), f = q('dobra', 'fora'), h = q('harm'); return [o && `${o > 1 ? o + ' notas marcadas mudaram' : 'Uma nota marcada mudou'} de oitava, porque nessa altura não cabe no braço.`, f && `${f > 1 ? f + ' notas saíram' : 'Uma nota saiu'} do acorde onde há ▾, porque não cabe na mão.`, h && 'Harmônico marcado virou nota comum.'].filter(Boolean).map(t => `<p>${t}</p>`).join(''); };
const toqueTab = (k, up) => `<p>Escrita em ${esc(k)}. Neste tom, toque ${Math.abs(up)} casa${Math.abs(up) > 1 ? 's' : ''} ${up > 0 ? 'acima' : 'abaixo'}.</p>`;
const btOrig = k => `<button data-a="tabop" data-k="${esc(k)}" aria-pressed="${tabOp === k}">Original</button>`;
act.tabop = b => { tabOp = tabOp === b.dataset.k ? '' : b.dataset.k; const y = scrollY; render(); scrollTo(0, y); };
// cada bloco parte do tom em que foi escrito: numa mesma parte pode haver tablatura colada e tablatura feita no app em outro tom
const campoTab = (s, partes) => { if (!comTab()) return ''; const nova = '<button class="tbn" data-a="tabnova">+ Tablatura</button>'; if (!partes.length) return `<div class="tabm">${nova}</div>`; const n = steps(s) - capo(s);
  const tomDe = (q, b) => b.key || q.key || baseOf(s, q.c), alvo = (q, b) => M.dist(tomDe(q, b), M.move(baseOf(s, q.c), n)), muda = partes.some(q => q.bs.some(b => alvo(q, b))), orig = muda && tabOp === s.id;
  // junta blocos vizinhos que mudam igual, para a mão andar pouco entre um e outro
  const faz = (q, vs) => { const ps = []; let i = 0, nt = 0, ok = 0; while (i < q.bs.length) { let j = i + 1; while (j < q.bs.length && vs[j] === vs[i]) j++; const l = q.bs.slice(i, j), r = transp(l.map(b => b.l), vs[i], l.some(b => /^Viol/.test(b.t))); ps.push(...r.partes); nt += r.st?.notas || 0; ok += r.st?.exatas || 0; i = j; } return { ps, vs, perde: nt ? 1 - ok / nt : 0 }; };
  // lado: o mais perto do tom escrito; só vai para a outra oitava se o mais perto perder mais de um quarto das notas da parte e o outro lado não perder nenhuma
  const lado = (q, us) => { const a = faz(q, us.map(casasDe)); if (a.perde <= .25) return a; const b = faz(q, us.map(u => u && casasDe(u) + (casasDe(u) > 0 ? -12 : 12))); return b.perde ? a : b; };
  return `<details class="tabs" data-s="${esc(s.id)}" ${tabAberta === s.id ? 'open' : ''}><summary>Ver tablaturas</summary><div class="tbop">${muda ? btOrig(s.id) : ''}${partes.some(q => !q.ig && q.src) ? '<button class="tbe" data-a="tabeds">Editar tablatura</button>' : ''}</div>${partes.map(q => { const base = baseOf(s, q.c), us = q.bs.map(b => alvo(q, b)), { ps, vs } = q.ig ? { ps: [] } : orig ? faz(q, us.map(() => 0)) : lado(q, us); let dito = '';
    return `<section id="tb-${esc(q.id)}"><h4>${esc(q.n)}</h4>${q.ig ? `<p>Igual a ${esc(q.ig)}.</p>` : tabAviso(ps) + q.bs.map((b, i) => { const de = tomDe(q, b), av = !us[i] ? '' : orig ? `<p>Como foi escrita, em ${esc(de)}. A cifra continua em ${esc(M.move(base, n))}.</p>` : ps[i].ruim ? '<p>Trecho incompleto, com as casas do tom em que foi escrito.</p>' + toqueTab(de, casasDe(us[i])) : '', novo = av !== dito ? av : ''; dito = av;
      const [cn, ck] = orig ? [M.dist(base, de), de] : [n, M.move(base, n)], tit = b.c || b.t || b.v > 1 ? `<b>${esc([b.c.split(' ').filter(Boolean).map(c => M.chord(c, cn, ck)).join('  '), b.t, b.v > 1 ? b.v + ' vezes' : ''].filter(Boolean).join('  '))}</b>` : ''; return novo + tit + tabPre(ps[i]); }).join('')}</section>`; }).join('')}${nova}</details>`; };
// ---------- criar tablatura ----------
// Tela inteira só para escrever tablatura (Josue, 31/12): pauta em cima, que desce em linhas como partitura; teclado de casas embaixo; nada da música.
// te = tablatura aberta no editor. te.dr = aberta de dentro de Editar cifras: entra na edição em curso e é salva junto com ela. te.txt = tablatura colada com sinais que a pauta não escreve: mesma tela, em texto.
// Ela vira um riff {i, k:'tab', x: texto, key: tom em que foi escrita, u: 1} na última linha da parte (ou numa parte nova) e é salva pelo mesmo caminho das cifras: versão, culto ou todos.
let te = null; const teEl = () => { let e = $('#te'); if (!e) { e = document.createElement('div'); e.id = 'te'; e.hidden = true; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Editor de tablatura'); document.body.append(e); } return e; };
const teAbre = s => { const v = vOf(s); semZ = true; try { return openI(s, v); } finally { semZ = false; } };
const teRasc = f => { try { if (!te) return; if (f) localStorage.removeItem('tabRasc'); else { if (te.src) return; const { hist, fut, lin, go, toca, cfg, dr, bl, gs, ...o } = te; localStorage.setItem('tabRasc', JSON.stringify(o)); } } catch {} };
const teNotaI = () => { const [c, r] = te.cur; for (let k = Math.min(c, te.g.length - 1); k >= 0; k--) if (!te.g[k].b && te.g[k].n[r]) return k; return -1; }, teNota = () => te.g[teNotaI()]?.n[te.cur[1]] || null;
const teMuda = f => { te.hist.push(JSON.stringify([te.g, te.cur])); if (te.hist.length > 100) te.hist.shift(); te.fut = []; f(); te.mexeu = 1; tePara(); teRasc(); teDraw(1); };
const teCol = c => { while (te.g.length <= c) te.g.push({ n: {} }); return te.g[c]; };
// A grade segue o texto da tablatura letra por letra: cada tempo tem a sua largura e cada vazio é um traço. Mudar uma nota come ou devolve traços, para as outras não saírem do lugar.
const teVz = c => !!c && !c.b && TabEd.vazio(c), teMede = i => tePos(i) + TabEd.larg(te.g, i), teAcerta = (i, w0) => { let d = teMede(i) - w0; for (; d > 0 && teVz(te.g[i + 1]); d--) te.g.splice(i + 1, 1); for (; d < 0; d++) te.g.splice(i + 1, 0, { n: {} }); };
const teIni = c => { while (c > 0 && !te.g[c - 1].q) c--; return c; }, tePos = c => { let p = 0; for (let i = teIni(c); i < c; i++) p += TabEd.larg(te.g, i); return p; };
const teTira = (c, r) => { const w = teMede(c); delete te.g[c].n[r]; teAcerta(c, w); };
// põe a nota x na corda r, p letras depois do começo do trecho que começa em a. Em cima de outra corda, as duas soam juntas
const tePoe1 = (a, p, r, x) => { let i = a, q = 0; for (;; i++) { const k = te.g[i]; if (!k || k.q) { te.g.splice(i, 0, ...Array.from({ length: p - q + 1 }, () => ({ n: {} }))); i += p - q; break; } const w = TabEd.larg(te.g, i); if (p < q + w) break; q += w; }
  if (te.g[i].b || te.g[i].n[r]) te.g.splice(++i, 0, { n: {} }); const w = teMede(i); te.g[i].n[r] = x; teAcerta(i, w); te.cur = [i, r]; };
// não cabe ali sem empurrar as outras: vai para o lugar mais perto em que nenhuma sai do lugar
const teFoto = (a, i, r) => { const l = []; for (let k = a, p = 0; te.g[k] && !te.g[k].q; k++) { const c = te.g[k]; if (c.b) l.push('|' + p); else for (const s in c.n) if (k !== i || +s !== r) l.push(s + ':' + p); p += TabEd.larg(te.g, k); } return l.join(); };
const teInsere = (a, p, r, x) => { const g0 = JSON.stringify(te.g), f0 = teFoto(a, -1, -1); for (let d = 0; d < 9; d++) for (const q of d ? [p + d, p - d] : [p]) { if (q < 0) continue; te.g = JSON.parse(g0); tePoe1(a, q, r, x); if (teFoto(a, te.cur[0], r) === f0) return; } te.g = JSON.parse(g0); tePoe1(a, p, r, x); };
// onde fica o próximo número escrito: dois traços adiante, como numa tablatura comum
const teProx = c => { const j = c + 1; if (te.g[j] && !te.g[j].b && !teVz(te.g[j])) return j; if (!te.g[j] || te.g[j].b) te.g.splice(j, 0, { n: {} }); if (!te.g[j + 1] || te.g[j + 1].b) te.g.splice(j + 1, 0, { n: {} }); return j + 1; };
const tePara = () => { if (te?.toca) { cancelAnimationFrame(te.toca); te.toca = 0; Sound.hush(); } };
const BOLT = d => `<svg viewBox="0 0 24 24" width="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
// pauta com a cara da leitura: F = letras por linha. Trecho {b: 1, q: k} começa sempre em linha nova. Aqui cada trecho ganha traços vazios até o fim da linha, para sempre haver onde tocar; ao salvar eles saem.
const teArruma = F => { const S = [[]]; let cs = 0, co = 0; te.g.forEach((c, i) => { if (c.q) { S.push([]); S.at(-1).q = c; } if (i === te.cur[0]) { cs = S.length - 1; co = S.at(-1).length; } if (!c.q) S.at(-1).push(c); }); if (te.cur[0] >= te.g.length) { cs = S.length - 1; co = S.at(-1).length + te.cur[0] - te.g.length; }
  te.g = []; te.lin = []; S.forEach((s, k) => { const min = k === cs ? co + 1 : 1; while (s.length < min) s.push({ n: {} }); while (s.length > min && teVz(s.at(-1))) s.pop(); if (s.q) te.g.push(s.q); const a = te.g.length; let l = [], w = 0, u = 0; const nova = () => { te.lin.push(l = []); l.k = k; w = 0; }; nova(); if (k) l.q = s.q.q;
    const poe = i => { const x = TabEd.larg(s, i); if (w + x > F) nova(); l.push({ i: a + i, x: w, w: x }); w += x; if (!teVz(s[i])) u = w; }; s.forEach((_, i) => { if (w >= F) u = 0; poe(i); });
    const enche = () => { while (w < F) { s.push({ n: {} }); poe(s.length - 1); } }; enche(); if (u > F - 6 || S.length === 1 && te.lin.length < 2) { nova(); enche(); } te.g.push(...s); if (k === cs) te.cur[0] = a + co; }); };
// grupos do trecho k, em letras desde o começo dele
const teGrupos = l0 => { const l = []; let bar = 0, liga = {}; for (const { i, p, w } of l0) { const c = te.g[i]; if (c.b) { bar++; continue; } if (teVz(c)) continue; const ss = Object.keys(c.n).map(Number); l.push({ a: p, z: p + w - 1, ss, lig: ss.some(s => liga[s]), bar }); for (const s of ss) liga[s] = /^[h/]$/.test(c.n[s].e); } return gruposDe(l).filter(traco); };
const teOnde = () => te.nome || (te.c ? te.secs.find(x => x[0] === te.c)?.[1] : te.n.trim()) || 'Tablatura';
const teCfg = () => { const opt = (v, t, s) => `<option value="${esc(v)}" ${v === s ? 'selected' : ''}>${esc(t)}</option>`, onde = !te.src && !te.dr;
  return `<div class="tecf"><div class="tecc"><h3>${te.cfg === 2 ? 'Onde entra esta tablatura?' : 'Ajustes'}</h3>${te.txt != null ? '' : `<label>Instrumento<select id="te-i">${[['guitarra', 'Guitarra'], ['violao', 'Violão'], ['baixo', 'Baixo, 4 cordas'], ['baixo5', 'Baixo, 5 cordas']].map(([v, t]) => opt(v, t, te.i)).join('')}</select></label>`}${onde ? `<label>Parte da música<select id="te-c">${opt('', 'Parte nova', te.c)}${te.secs.map(([v, t]) => opt(v, t, te.c)).join('')}</select></label>${te.c ? '' : `<label>Nome da parte nova<input id="te-n" value="${esc(te.n)}" maxlength="40" autocomplete="off"></label><label>Onde ela entra<select id="te-d">${opt('', 'No fim', te.d)}${te.secs.map(([v, t]) => opt(v, 'Depois de ' + t, te.d)).join('')}</select></label>`}` : ''}<div class="row">${te.src ? '<button class="del" data-a="teexclui">Excluir tablatura</button>' : ''}${te.cfg === 2 ? '<button data-a="tecfg" data-v="0">Voltar</button><button class="pri g" data-a="tesalva">Continuar</button>' : '<button class="pri g" data-a="tecfg" data-v="0">Pronto</button>'}</div></div></div>`; };
const teDraw = segue => { const e = teEl(), T = TabEd.TIPOS[te.i], [c, r] = te.cur, top = $('#te-g')?.scrollTop || 0, CD = { E: 'Mi', B: 'Si', G: 'Sol', D: 'Ré', A: 'Lá' }, on = v => `aria-pressed="${!!v}"`, txt0 = te.txt != null;
  const cab = `<div class="teh"><button class="back" data-a="tefecha" aria-label="Sair da tablatura">${BOLT('M19 12H5m6-6-6 6 6 6')}</button><button class="tett" data-a="tecfg" data-v="1" aria-label="Ajustes da tablatura"><b>${esc(teOnde())} <i>▾</i></b></button>${txt0 ? '' : `<button class="teic" data-a="teundo" aria-label="Desfazer" ${te.hist.length ? '' : 'disabled'}>${BOLT('M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3')}</button><button class="teic" data-a="terefaz" aria-label="Refazer" ${te.fut?.length ? '' : 'disabled'}>${BOLT('m15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3')}</button><button class="teic" data-a="teouve" id="te-o" aria-label="Ouvir">${BOLT('M7 4.500 19 12 7 19.500z')}</button>`}<button class="pri" data-a="tesalva">${te.dr ? 'Pronto' : 'Salvar'}</button></div>`;
  const faixa = `<div class="tefx"><b>Editando</b><span>${txt0 ? '' : ({ baixo: 'Baixo', baixo5: 'Baixo, 5 cordas' }[te.i] || T.n) + ' · '}Tom ${esc(te.key)}</span>${txt0 ? '' : `<button data-a="tezoom" id="te-z" aria-label="Zoom. Toque para voltar ao tamanho normal">${Math.round((te.z || 1) * 100)}%</button>`}</div>`, gs = [...new Set([...(te.gs || []), ...(te.bl ? [txt0 ? 'texto' : te.i] : [])])], cab2 = gs.length > 1 ? `<div class="tegr">${gs.map(v => `<button data-a="tegrupo" data-v="${v}" ${on(v === (txt0 ? 'texto' : te.i))}>${{ guitarra: 'Guitarra', violao: 'Violão', baixo: 'Baixo', baixo5: 'Baixo 5', texto: 'Em texto' }[v]}</button>`).join('')}</div>` : ''; e.classList.toggle('tx', txt0); e.hidden = false; document.documentElement.classList.add('temj');
  if (txt0) { e.innerHTML = cab + faixa + cab2 + `<p class="avt">Esta tablatura tem sinais que a pauta não escreve. Mude aqui como texto.</p><textarea id="te-x" spellcheck="false" autocapitalize="off" autocorrect="off" wrap="off" aria-label="Tablatura">${esc(te.txt)}</textarea>` + (te.cfg ? teCfg() : ''); return; }
  const nt = teNota(), cel = te.g[c], left = $('#te-g')?.scrollLeft || 0, ef = nt?.f === 'x' ? '' : nt?.e || '', casas = te.alto ? [...Array(T.max - 12).keys()].map(i => i + 13) : [...Array(13).keys()];
  const deitado = innerHeight < 500 && innerWidth > innerHeight, W = Math.min(innerWidth, 1100) * (deitado ? .56 : 1) - 30, L = Math.max(40, ...(m => { let w = 0; te.g.forEach((c, i) => { if (c.q) w = 0; else { w += TabEd.larg(te.g, i); if (!teVz(c)) m.push(Math.min(w, 60)); } }); return m; })([])), fz = Math.max(12.5, Math.min(16, W / (L + 3) / .6)); teArruma(Math.floor(W / fz / .6) - 3); te.fz = fz; const cT = te.cur[0], aviso = TabEd.aperto(te.g[cT]) || TabEd.aperto(te.g[cT - 2]) || TabEd.aperto(te.g[cT - 1]);
  e.innerHTML = cab + faixa + cab2 + `<div class="tew"><div class="teg" id="te-g"><div class="tepg">${tePauta(T)}</div></div>
<div class="tepad"><p class="avt${aviso ? ' al' : ''}" role="status">${aviso || (te.ac ? 'Acorde: as notas ficam juntas. Toque em Acorde de novo para seguir.' : TabEd.temNota(te.g) ? '' : 'Toque numa corda e escolha a casa.')}</p>
<div class="tet">${[['h', 'Ligado', ef === 'h'], ['/', 'Slide', ef === '/'], ['b', ef === 'b1' ? 'Bend ½' : 'Bend', ef[0] === 'b'], ['~', 'Vibrato', ef === '~']].map(([v, t, o]) => `<button data-a="teef" data-v="${v}" ${on(o)}>${t}</button>`).join('')}<button data-a="tecasa" data-v="x">Abafado</button></div>
<div class="tek">${casas.map(v => `<button data-a="tecasa" data-v="${v}" ${on(cel && !cel.b && cel.n[r]?.f === v)}>${v}</button>`).join('')}<button class="alt" data-a="tealto" ${on(te.alto)}>${te.alto ? '0-12' : '13+'}</button></div>
<div class="tet u"><button data-a="teac" ${on(te.ac)}>Acorde</button><button data-a="teesp">Espaço</button><button data-a="tecomp">Compasso</button><button class="del" data-a="teapaga">Apagar</button></div></div></div>` + (te.cfg ? teCfg() : '');
  const g = $('#te-g'); g.style.fontSize = fz * (te.z || 1) + 'px'; g.scrollTop = top; g.scrollLeft = left; if (segue) teVe(te.cur[0]); };
const tePauta = T => { const p0 = {}, nomes = [...T.c].map((x, i) => i || T.c[0] !== 'E' ? x : 'e'), trechos = new Map(), CD = { E: 'Mi', B: 'Si', G: 'Sol', D: 'Ré', A: 'Lá' }, [c, r] = te.cur;
  for (const l of te.lin) { l.p = p0[l.k] || 0; for (const x of l) (trechos.get(l.k) || trechos.set(l.k, []).get(l.k)).push({ i: x.i, p: l.p + x.x, w: x.w }); p0[l.k] = l.p + l.reduce((a, x) => a + x.w, 0); } const gr = new Map([...trechos].map(([k, l]) => [k, teGrupos(l)]));
  return te.lin.map((l, n) => { const fim = l.p + l.reduce((a, x) => a + x.w, 0), cs = gr.get(l.k).flatMap(g => { const a = Math.max(g.a, l.p), z = Math.min(g.z, fim); return z > a ? [[a - l.p + 2, z - a]] : []; });
    return `${l.q && te.segs[l.q].r.key !== te.key ? `<p class="avt">Escrito em ${esc(te.segs[l.q].r.key)}</p>` : ''}<div class="tesis${l.q ? ' q' : ''}" data-n="${n}">${nomes.map((x, s) => `<div class="tl"><i>${x}|</i>${l.map(({ i, w }) => { const k = te.g[i], y = !k.b && k.n[s], at = i === c && s === r ? ' at' : ''; return `<span class="tc${y ? ' nt' : ''}${at}" data-c="${i}" data-r="${s}">${k.b ? '|-' : y ? (t => `<b role="button" aria-label="Corda ${s + 1}, ${CD[T.c[s]]}, ${y.f === 'x' ? 'abafada' : 'casa ' + y.f}">${t}</b>${'-'.repeat(Math.max(0, w - t.length))}`)(TabEd.escrito(te.g, i, s)) : '-'.repeat(w)}</span>`; }).join('')}</div>`).join('')}<span class="grs" aria-hidden="true">${barras(cs)}</span></div>`; }).join(''); };
const teCl = i => document.querySelectorAll(`#te-g .tc[data-c="${i}"]`);
const teVe = i => { const g = $('#te-g'), x = [...teCl(i)].find(y => +y.dataset.r === te.cur[1]) || teCl(i)[0]; if (!x) return; const G = g.getBoundingClientRect(), a = x.closest('.tesis').getBoundingClientRect(), b = x.getBoundingClientRect(), alto = a.height > G.height ? b : a; if (alto.top < G.top) g.scrollTop -= G.top - alto.top + 8; else if (alto.bottom > G.bottom) g.scrollTop += alto.bottom - G.bottom + 8; if (b.left < G.left + 20) g.scrollLeft -= G.left - b.left + 60; else if (b.right > G.right - 20) g.scrollLeft += b.right - G.right + 60; };
// ---------- gestos na pauta ----------
// um toque escolhe; dois toques na corda põem uma nota ali; segurar o número e andar aproxima ou afasta; dois dedos dão zoom
let tg = null, tgA = null, tz = null; const teEm = (x, y) => { let m = null; for (const s of document.querySelectorAll('#te-g .tesis')) { const b = s.getBoundingClientRect(), d = y < b.top ? b.top - y : y > b.bottom ? y - b.bottom : 0; if (!m || d < m.d) m = { s, d }; } if (!m || m.d > 30) return null; const ls = [...m.s.querySelectorAll('.tl')], b0 = ls[0].getBoundingClientRect(), r = Math.max(0, Math.min(ls.length - 1, Math.floor((y - b0.top) / b0.height))), l = te.lin[+m.s.dataset.n], ch = ls[r].querySelector('.tc').getBoundingClientRect(), W = ch.width / l[0].w;
  let nt = null; for (const n of ls[r].querySelectorAll('.nt b')) { const b = n.getBoundingClientRect(), d = x < b.left ? b.left - x : x > b.right ? x - b.right : 0; if (d <= 10 && (!nt || d < nt.d)) nt = { d, el: n, c: +n.parentElement.dataset.c }; } const p = Math.max(0, Math.floor((x - ch.left) / W)), q = l.findLast(t => t.x <= p) || l[0]; return { r, W, p: l.p + p, ini: teIni(l[0].i), c: nt ? nt.c : te.g[q.i].b ? Math.max(0, q.i - 1) : q.i, nt, l }; };
// até onde o número anda: não passa por cima das vizinhas da mesma corda nem sai da linha da tela
const teLimite = (c, r, l) => { const x0 = l.find(t => t.i === c), w = String(te.g[c].n[r].f).length; let lo = -x0.x, hi = l.at(-1).x + l.at(-1).w - x0.x - w - 1; for (const t of l) { if (t.i === c || te.g[t.i].b || !te.g[t.i].n[r]) continue; if (t.i < c) lo = Math.max(lo, t.x + t.w - x0.x); else hi = Math.min(hi, t.x - x0.x - w - 1); } return [Math.min(0, lo), Math.max(0, hi)]; };
document.addEventListener('pointerdown', e => { if (!te || !e.isPrimary || e.button || !e.target.closest('#te-g') || te.cfg) return; const h = teEm(e.clientX, e.clientY); tg = h && { ...h, x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId, pega: !!e.target.closest('.nt') && h.nt }; });
document.addEventListener('pointermove', e => { if (!tg || !te || e.pointerId !== tg.id) return; const dx = e.clientX - tg.x, dy = e.clientY - tg.y; if (!tg.on) { if (Math.hypot(dx, dy) < 6) return; if (!tg.pega) { if (Math.hypot(dx, dy) > 12) tg = null; return; } tePara(); tg.on = 1; tg.lim = teLimite(tg.c, tg.r, tg.l); tg.pega.el.classList.add('anda'); }
  tg.d = Math.max(tg.lim[0], Math.min(tg.lim[1], Math.round(dx / tg.W))); tg.pega.el.style.transform = `translateX(${tg.d * tg.W}px)`; });
document.addEventListener('touchmove', e => { if (tg?.on && e.cancelable) e.preventDefault(); }, { passive: false });
document.addEventListener('pointercancel', () => { if (tg?.on && te) teDraw(); tg = null; });
document.addEventListener('pointerup', e => { const t = tg; tg = null; if (!t || !te || e.pointerId !== t.id) return;
  if (t.on) { tgA = null; if (!t.d) { te.cur = [t.c, t.r]; return teDraw(); } return teMuda(() => { const x = te.g[t.c].n[t.r], p = tePos(t.c) + t.d; teTira(t.c, t.r); teInsere(t.ini, p, t.r, x); }); }
  if (e.timeStamp - t.t > 500) return; if (te.toca) tePara(); const dois = tgA && e.timeStamp - tgA.t < 400 && Math.hypot(t.x - tgA.x, t.y - tgA.y) < 24; tgA = dois ? null : { x: t.x, y: t.y, t: e.timeStamp };
  if (dois && !t.nt && !tgAnota(t)) { teMuda(() => teInsere(t.ini, t.p, t.r, { f: te.ult ?? 0, e: '' })); return; } te.cur = [t.c, t.r]; teDraw(); });
const tgAnota = t => !!te.g[t.c]?.n?.[t.r];
const teZoom = (z, x, y) => { const g = $('#te-g'); if (!g) return; const a = te.z || 1, b = g.getBoundingClientRect(), fx = x - b.left, fy = y - b.top; z = Math.max(1, Math.min(3, z)); if (z < 1.04) z = 1; if (z === a) return; const X = (g.scrollLeft + fx) / a, Y = (g.scrollTop + fy) / a; te.z = z; g.style.fontSize = te.fz * z + 'px'; g.scrollLeft = X * z - fx; g.scrollTop = Y * z - fy; $('#te-z').textContent = Math.round(z * 100) + '%'; };
document.addEventListener('touchstart', e => { if (!te || te.txt != null || e.touches.length !== 2 || !e.target.closest?.('#te-g')) return; if (e.cancelable) e.preventDefault(); if (tg?.on) teDraw(); tg = tgA = null; tz = { d: two(e).d, z: te.z || 1 }; }, { passive: false });
document.addEventListener('touchmove', e => { if (!tz || !te || e.touches.length < 2) return; if (e.cancelable) e.preventDefault(); const t = two(e); teZoom(tz.z * t.d / tz.d, t.x, t.y); }, { passive: false });
for (const t of ['touchend', 'touchcancel']) document.addEventListener(t, e => { if (e.touches.length < 2) { if (tz) tg = tgA = null; tz = null; } });
document.addEventListener('wheel', e => { if (!te || !e.ctrlKey || !e.target.closest?.('#te-g')) return; e.preventDefault(); teZoom((te.z || 1) * Math.exp(-e.deltaY / 200), e.clientX, e.clientY); }, { passive: false });
addEventListener('resize', () => { if (te && te.txt == null && !te.cfg && !te.toca) teDraw(1); });
const teFecha = () => { tePara(); te = null; teEl().hidden = true; teEl().innerHTML = ''; document.documentElement.classList.remove('temj'); };
const teSolta = () => { pn = busy = null; draft = null; dv = ''; hist = []; pend = null; render(); };
// salvar passa pelas janelas de sempre ("Salvar para quem?"); se a pessoa voltar ou falhar, a tablatura continua aberta
const teVai = f => { if (!te) return f(); te.go = 1; return Promise.resolve(f()).catch(() => {}).then(() => { if (!te) return; te.go = 0; if (!draft) { tabAberta = te.s; teRasc(1); teFecha(); render(); } else if (!dlg.open) teSolta(); }); };
dlg.addEventListener('close', () => { if (te && !te.dr && draft && !te.go) teSolta(); });
// põe (ou tira) a tablatura na edição aberta. Devolve o aviso quando não dá
const tePoe = tira => { const D = draft.sections, novo = { i: TabEd.TIPOS[te.i].n, k: 'tab', x: TabEd.texto(te.g, te.i), key: te.key, u: 1 };
  // bloco: cada trecho volta para a linha de onde veio; o que não mudou fica como estava e o que ficou vazio sai
  if (te.segs) { let xs; if (te.txt != null) { xs = te.txt.split(/\n[ \t]*\n/).map(x => x.replace(/^\n+|\s+$/g, '')).filter(Boolean); if (xs.length > te.segs.length) xs.push(xs.splice(te.segs.length - 1).join('\n')); }
    else { const ps = te.segs.map(() => []); let k = 0; for (const c of te.g) if (c.q) k = c.q; else ps[k].push(c); xs = ps.map(p => TabEd.temNota(p) ? TabEd.texto(p, te.i) : ''); }
    const us = te.segs.map(q => { const l = linesOf(draft).find(l => l.id === q.l); return [l, l?.ev.find(e => e.r && JSON.stringify(e.r) === q.v)]; }); if (us.some(([, e]) => !e)) return 'Esta tablatura mudou. Feche e abra de novo';
    us.forEach(([l, e], k) => { const x = tira ? '' : xs[k] || '', i = l.ev.indexOf(e); if (i < 0) return; if (!x) e.r.a ? l.ev[i] = { ...e, r: { ...e.r, k: 'notas', x: '' } } : l.ev.splice(i, 1); else if (x !== te.segs[k].x0 || te.i !== te.i0) l.ev[i] = { ...e, r: { ...e.r, x: x === te.segs[k].x0 ? e.r.x : x, ...(te.i !== te.i0 && { i: novo.i }) } };
      // parte igual a esta muda junto
      for (const t of te.eco || []) for (const y of t) if (y.v === te.segs[k].v && (y.l !== l.id)) { const m = linesOf(draft).find(l => l.id === y.l), n = m ? m.ev.findIndex(e => e.r && JSON.stringify(e.r) === y.v) : -1; if (n >= 0) x ? m.ev[n] = { ...m.ev[n], r: clone(l.ev[i].r) } : m.ev.splice(n, 1); } }); return ''; }
  if (te.dr) { const l = linesOf(draft).find(l => l.id === te.dr.l); if (!l) return 'Esta linha não existe mais'; l.ev.push({ p: l.x.length, r: novo }); return ''; }
  let c = te.c && D.find(c => c.id === te.c); if (te.c && !c) return 'Esta parte não existe mais. Escolha outra';
  if (!c) { const d = te.d ? D.findIndex(c => c.id === te.d) : D.length - 1, v = D[d]; c = { id: M.uid(), n: te.n.trim(), ...(v?.m && { m: v.m }), ...(v?.k && { k: v.k }), lines: [cleanL(M.line('', 'all'))] }; D.splice(d < 0 ? D.length : d + 1, 0, c); }
  if (!c.lines.length) c.lines.push(cleanL(M.line('', 'all'))); const l = c.lines.at(-1); l.ev.push({ p: l.x.length, r: novo }); return ''; };
const teGrava = tira => { tePara(); if (te.dr) { mark(); const no = tePoe(tira); if (no) { hist.pop(); return toast(no); } teRasc(1); teFecha(); pn = null; render(); return toast(tira ? 'Tablatura excluída. Toque em Desfazer para voltar.' : 'Tablatura no bloco. Falta salvar as cifras.'); }
  const s = songs.find(x => x.id === te.s); if (!s) return toast('Música não encontrada'); te.cfg = 0; teDraw(); const z = teAbre(s); dv = vOf(s); isNew = false; added = new Map(); pn = busy = null; cop = false; snap = null; draft = clone(z); dh = hash(); hist = []; pend = null; mark();
  const no = tePoe(tira); if (no) { teSolta(); return toast(no); } return teVai(() => save(false)); };
const teVolta = s => { let o = null; try { o = JSON.parse(localStorage.getItem('tabRasc')); } catch {} return o?.s === s && !o.src && Array.isArray(o.g) && TabEd.TIPOS[o.i] && KEY.test(o.key) && TabEd.temNota(o.g) ? o : null; };
// pauta que combina com a aba: um "Baixo acústico" ou "Violão 2" adicionado também abre na pauta certa
const tipoI = () => { const n = norm(nomeI(inst()) || ''); return /violao/.test(n) ? 'violao' : /baixo/.test(n) ? 'baixo' : ''; };
const teNova = x => { act.mute(); const o = teVolta(x.s); te = { h: hash(), secs: [], c: '', n: '', d: '', i: tipoI() || 'guitarra', g: [], cur: [0, 0], ...x, ...(o && (!x.i || x.i === o.i) && { g: o.g, i: o.i, key: o.key, cur: o.cur, mexeu: 1 }), hist: [] }; teDraw(1); const v = o && (!x.i || x.i === o.i); if (v) toast('Continuando a tablatura que você não salvou'); return v && o; };
// de dentro de Editar cifras: a tablatura é do bloco (Josue, 31/12 07:32). Um card só, que abre tudo o que o bloco tem, um instrumento por vez
const podeTab = () => !!draft && pref.tab === 'musicos' && !sx() && !drum() && !semT(), tomEd = c => M.move(baseOf(draft, c), steps(draft) - capo(draft) + tr());
const tabsB = b => linhasB(b).flatMap(l => l.ev.filter(e => ehTab(e.r)).map(e => ({ l: l.id, r: e.r, v: JSON.stringify(e.r) }))), soTabs = b => { const L = linhasB(b), v = L.filter(l => !l.x.trim() && l.ev.length && l.ev.every(soTab)); return new Set((v.length === L.length ? v.slice(1) : v).map(l => l.id)); };
const cardTab = b => podeTab() && tabsB(b).length ? `<button class="tbk" data-a="tabbl" data-s="${esc(b.id)}" aria-label="Abrir a tablatura de ${esc(b.n.trim() || 'parte sem nome')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/><circle cx="8" cy="6" r="2.6"/><circle cx="15" cy="12" r="2.6"/><circle cx="10" cy="18" r="2.6"/></svg>Tablatura</button>` : '';
// abre os trechos de uma parte: x.bl = de dentro de Editar cifras; sem ele, vem de Ver tablaturas. eco = partes iguais, que mudam junto
const teTrechos = (l0, x, gr, fim, novo, base) => { const ts = l0.map(t => { const g = TabEd.le(t.r.x); return { ...t, g, t: !g ? 'texto' : g.tipo === 'guitarra' && t.r.i === 'Violão' ? 'violao' : g.tipo }; }), gs = [...new Set(ts.map(t => t.t))], meu = tipoI(); gr ||= meu && (fim || gs.includes(meu)) ? meu : gs[0] || 'guitarra';
  const q = ts.filter(t => t.t === gr); if (!q.length) return novo?.(gr, gs);
  act.mute(); te = { h: hash(), secs: [], c: '', n: '', g: [], cur: [0, 0], hist: [], ...x, gs, i: gr === 'texto' ? 'guitarra' : gr, key: q[0].r.key || base(q[0].l), src: ['bloco'], segs: q.map(t => ({ l: t.l, v: t.v, r: { ...t.r, key: t.r.key || base(t.l) }, x0: t.g ? TabEd.texto(t.g.g, gr) : t.r.x })) }; te.i0 = te.i;
  if (gr === 'texto') te.txt = q.map(t => t.r.x).join('\n\n'); else { te.g = q.flatMap((t, k) => [...(k ? [{ b: 1, q: k }] : []), ...t.g.g]); if (fim) te.cur = [te.g.length, 0]; } teDraw(1); };
const teBloco = (b, lid, gr, fim) => { const x = { s: draft.id, bl: b.id, dr: { l: lid || linhasB(b).at(-1)?.id }, nome: b.n.trim() || 'Tablatura' }; if (!x.dr.l) return toast('Esta parte não tem linha. Use + Parte');
  teTrechos(tabsB(b), x, gr, fim, (i, gs) => teNova({ ...x, gs, i, key: tomEd(find(x.dr.l).s) }), l => baseOf(draft, find(l).s)); };
// Ver tablaturas: as partes que têm tablatura, menos as iguais a uma anterior
const tePartes = s => { const n = {}; return separa(view(s)).partes.filter(q => !q.ig && q.src).map(q => { n[q.n] = (n[q.n] || 0) + 1; return { ...q, n: n[q.n] > 1 ? `${q.n} (${n[q.n]})` : q.n }; }); };
Object.assign(act, {
  tabnova: () => { const s = cur(), z = teAbre(s), n = {}, nm = z.sections.filter(c => c.n.trim()).map(c => { const t = c.n.trim(); n[t] = (n[t] || 0) + 1; return [c.id, n[t] > 1 ? `${t} (${n[t]})` : t]; });
    const o = teNova({ s: s.id, secs: nm, n: 'Solo', key: M.move(s.key, steps(s) - capo(s)) }); if (o) { te.n = o.n || 'Solo'; for (const k of ['c', 'd']) if (nm.some(x => x[0] === o[k])) te[k] = o[k]; teDraw(1); } },
  // ao lado de Original (Josue, 31/12 07:35): abre a tablatura pronta. Quem pode salvar o quê segue a janela de sempre
  tabeds: () => { const ps = tePartes(cur()); if (ps.length < 2) return act.tabedit({ dataset: { v: 0 } }); open_(`<h3>Editar qual tablatura?</h3><div class="old">${ps.map((q, i) => `<button data-a="tabedit" data-v="${i}"><b>${esc(q.n)}</b></button>`).join('')}</div><button data-a="shut">Voltar</button>`); },
  tabedit: b => { shut(); const s = cur(), q = tePartes(s)[+b.dataset.v]; if (q) teTrechos(q.src, { s: s.id, pt: +b.dataset.v, eco: q.eco || [], nome: q.n }, b.dataset.g, false, null, () => baseOf(s, q.c)); },
  tabbl: b => { if (cop) return toast('Segure e arraste para copiar'); if (ocupado()) return; const x = blocoDe(b.dataset.s); pn = etq = null; render(); teBloco(x); },
  // ao lado de Riff (Josue, 31/12 07:30): abre a tablatura do bloco onde a pessoa está; se já houver, continua no fim dela
  tabaqui: () => { if (ocupado()) return; const l = pn.l, b = blocos(draft).find(b => linhasB(b).some(x => x.id === l)); pn = null; render(); teBloco(b, l, '', true); },
  // troca de instrumento dentro do bloco: guarda na edição o que foi escrito e abre o outro
  tegrupo: b => { const v = b.dataset.v, { bl, dr } = te; if (v === (te.txt != null ? 'texto' : te.i)) return; tePara(); if (!bl) return te.mexeu ? toast('Salve antes de trocar de instrumento') : act.tabedit({ dataset: { v: te.pt, g: v } }); if (te.mexeu && (te.segs || TabEd.temNota(te.g))) { mark(); const no = tePoe(); if (no) { hist.pop(); return toast(no); } } teRasc(1); teFecha(); render(); teBloco(blocoDe(bl), dr.l, v); },
  tecfg: b => { te.cfg = +b.dataset.v; teDraw(); },
  tefecha: () => te.mexeu ? ask('Descartar esta tablatura?', 'O que você escreveu se perde.', 'tefora', 'Descartar') : teFecha(), tefora: () => { shut(); if (!te.src) teRasc(1); teFecha(); },
  tecasa: b => teMuda(() => { let [c, r] = te.cur; while (te.g[c]?.b) c++; const k = teCol(c), w = teMede(c), f = b.dataset.v === 'x' ? 'x' : +b.dataset.v; if (f !== 'x') te.ult = f; k.n[r] = { f, e: f === 'x' ? '' : k.n[r]?.e || '' }; teAcerta(c, w); te.cur = [te.ac ? c : /^[h/]$/.test(k.n[r].e) ? c + 1 : teProx(c), r]; }),
  tealto: () => { te.alto = !te.alto; teDraw(); }, teac: () => { te.ac = !te.ac; const [c, r] = te.cur; if (!te.ac && te.g[c] && !te.g[c].b && !TabEd.vazio(te.g[c])) te.cur = [teProx(c), r]; teDraw(1); },
  teef: b => { const x = teNota(), v = b.dataset.v; if (!x || x.f === 'x') return toast('Escreva a nota primeiro'); teMuda(() => { const y = teNota(), i = teNotaI(), w = teMede(i), l = te.g.length; y.e = v === 'b' ? y.e === 'b2' ? 'b1' : y.e === 'b1' ? '' : 'b2' : y.e === v ? '' : v; teAcerta(i, w); if (te.cur[0] > i) te.cur[0] = Math.max(i + 1, te.cur[0] + te.g.length - l); if (/^[h/]$/.test(y.e) && te.cur[0] > i) te.cur = [i + 1, te.cur[1]]; }); },
  tevai: b => { te.cur[0] = Math.max(0, te.cur[0] + +b.dataset.v); while (te.g[te.cur[0]]?.b && te.cur[0]) te.cur[0] += +b.dataset.v; teDraw(1); },
  teesp: () => teMuda(() => { const [c, r] = te.cur; teCol(c); te.g.splice(c, 0, { n: {} }, { n: {} }); te.cur = [c + 2, r]; }),
  tecomp: () => { const [c, r] = te.cur, k = te.g[c] && !te.g[c].b && !teVz(te.g[c]) ? c + 1 : c; let a = k - 1; while (teVz(te.g[a])) a--; if (a < 0 || te.g[a].b || te.g[k]?.b && !te.g[k].q) return toast('Escreva uma nota antes da barra'); teMuda(() => { te.g.splice(k, 0, { b: 1 }, { n: {} }); te.cur = [k + 1, r]; }); },
  // apaga a nota escolhida; no vazio, apaga a última coisa escrita antes dali
  teapaga: () => { let [c, r] = te.cur; if (te.g[c]?.n?.[r]) return teMuda(() => teTira(c, r)); let a = c - 1; while (teVz(te.g[a])) a--; const k = te.g[a]; if (!k || k.q) return; if (k.b) return teMuda(() => { te.g.splice(a, 1); te.cur = [a, r]; }); const ss = Object.keys(k.n); if (!k.n[r]) { if (ss.length > 1) { te.cur = [a, +ss[0]]; return teDraw(1); } r = +ss[0]; } teMuda(() => { teTira(a, r); te.cur = [a, r]; }); },
  teundo: () => { if (!te.hist.length) return; tePara(); (te.fut ||= []).push(JSON.stringify([te.g, te.cur])); [te.g, te.cur] = JSON.parse(te.hist.pop()); teRasc(); teDraw(1); },
  terefaz: () => { if (!te.fut?.length) return; tePara(); te.hist.push(JSON.stringify([te.g, te.cur])); [te.g, te.cur] = JSON.parse(te.fut.pop()); teRasc(); teDraw(1); },
  tezoom: () => { te.z = 1; teDraw(1); },
  teouve: () => { if (te.toca) { tePara(); return teDraw(); } if (!TabEd.temNota(te.g)) return toast('Escreva uma nota primeiro'); const { f, RT, at } = TabEd.som(te.g, te.i), fim = () => { if (te?.toca) { cancelAnimationFrame(te.toca); te.toca = 0; teDraw(); } }, au = Sound.toca(f, RT, fim), me = te; let v = -1; $('#te-o').innerHTML = BOLT('M7 6h10v12H7z'); $('#te-o').ariaLabel = 'Parar';
    const anda = () => { if (te !== me || !te.toca) return; const k = at.findLastIndex((t, i) => !te.g[i].b && t <= au.currentTime); if (k !== v) { v = k; document.querySelectorAll('#te-g .tc.v').forEach(x => x.classList.remove('v')); teCl(k).forEach(x => x.classList.add('v')); if (!teVz(te.g[k])) teVe(k); } te.toca = requestAnimationFrame(anda); }; te.toca = requestAnimationFrame(anda); au.play().catch(() => { fim(); toast('Não consegui tocar o som'); }); },
  tesalva: () => { if (te.src && !te.mexeu) return teFecha(); if (te.txt != null ? !te.txt.trim() : !TabEd.temNota(te.g)) return toast('Escreva uma nota primeiro'); if (!te.src && !te.dr) { if (te.cfg !== 2) { te.cfg = 2; return teDraw(); } if (!te.c && !te.n.trim()) return toast('Escreva o nome da parte'); } return teGrava(); },
  teexclui: () => teGrava(true) });
document.addEventListener('input', e => { if (te && e.target.id === 'te-x') { te.txt = e.target.value; te.mexeu = 1; } else if (te && e.target.id === 'te-n') { te.n = e.target.value; te.mexeu = 1; teRasc(); } });
document.addEventListener('change', e => { if (!te) return; const v = e.target.value; if (e.target.id === 'te-c') te.c = v; else if (e.target.id === 'te-d') te.d = v; else if (te.bl && e.target.id === 'te-i' && v !== te.i && (te.gs.includes(v) || TabEd.TIPOS[v].c !== TabEd.TIPOS[te.i].c && TabEd.temNota(te.g))) return act.tegrupo({ dataset: { v } }); else if (e.target.id === 'te-i') { const a = TabEd.TIPOS[te.i].c, b = TabEd.TIPOS[v].c, igual = a.startsWith(b) || b.startsWith(a), fica = igual && te.g.every(c => c.b || Object.keys(c.n).every(s => +s < b.length)); if (!fica && TabEd.temNota(te.g)) toast('Apague as notas antes de mudar o número de cordas'); else { te.i = v; te.mexeu = 1; te.cur[1] = Math.min(te.cur[1], b.length - 1); } } else return; teRasc(); teDraw(); });
addEventListener('hashchange', () => { if (!te || hash() === te.h) return; if (te.mexeu) { location.hash = te.h; toast('Salve ou descarte antes de sair'); } else teFecha(); });
document.addEventListener('keydown', e => { if (!te || te.txt != null || te.cfg || dlg.open || e.target.closest('input,select') || e.ctrlKey || e.metaKey || e.altKey) return; const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); te.cur = [Math.max(0, te.cur[0] + d[0]), Math.max(0, Math.min(TabEd.TIPOS[te.i].c.length - 1, te.cur[1] + d[1]))]; teDraw(1); } else if (/^[0-9x]$/i.test(e.key)) act.tecasa({ dataset: { v: e.key.toLowerCase() } }); else if (e.key === 'Backspace') { e.preventDefault(); act.teapaga(); } else if (e.key === 'Escape') act.tefecha(); });
// Simplificado: a música vai direta. Partes extras sem letra (passagem, solo, riff...) não aparecem; introdução, final e o que se canta ficam. No sax e na bateria nada some.
const EX = '(?:passage[mn]s?|solos?|riffs?|interl[uú]dios?|instrumental|varia[cç](?:[aã]o|[oõ]es)|dedilhados?|frases?|viradas?)(?![\\p{L}])', EXTRA = new RegExp('(?:^|[^\\p{L}])' + EX, 'iu'), EX0 = new RegExp('^[^\\p{L}]*' + EX, 'iu'), RAIZ = /intro|in[ií]cio|estrofe|verso|refr[aã]o|coro|ponte|final|parte/i;
const extra = n => EX0.test(n) || EXTRA.test(n) && !RAIZ.test(n), AVISO = new RegExp('^\\s*(?:[A-G][^\\s(\\[]*\\s+)*[(\\[][^)\\]]*' + EX + '[^)\\]]*[)\\]]\\s*$', 'iu');
const SOEX = new RegExp('^[^\\p{L}]*' + EX + '[^\\p{L}]*$', 'iu');
const direta = s => { let ext = false, ant = ''; const secs = juntaBlocos(s.sections.filter(c => { const n = txt(c.n), rep = !c.f && c.tt && !canta(c) && (VARI.test(c.n) || n && (n === ant || INI.test(ant) && INI.test(n))); if (n && !rep) ant = n; return !rep; }).map(c => ({ ...c, lines: c.lines.filter(l => !(AVISO.test(l.x) && !l.ev.some(e => e.c))).map(l => ({ ...l, ev: l.ev.filter(e => !e.r && !(e.t && SOEX.test(e.t))) })).filter(l => l.x.trim() || l.ev.length) })).filter(c => { const canta = c.lines.some(l => /\p{L}/u.test(l.x) && !NOTA.test(l.x)); if (c.n.trim()) ext = extra(c.n); else if (canta) ext = false; return canta || !ext && (c.lines.length || c.vt || c.f && c.n.trim()); })); return secs.length ? { ...s, sections: resume(s, secs) } : s; };
// repetição no Simplificado: o que vem igual em seguida aparece uma vez, com "2x". Qualquer diferença na letra ou nos acordes mantém as duas
const txt = x => x.toLowerCase().replace(/[^\p{L}\d ]/gu, '').replace(/\s+/g, ' ').trim(), canta = c => c.lines.some(l => /\p{L}/u.test(l.x));
const lin = l => { const its = [...l.ev].sort((a, b) => a.p - b.p || (a.o || 0) - (b.o || 0)); return JSON.stringify([txt(l.x), its.map(e => [e.c ? M.simple(e.c) : 't:' + e.t, l.x.trim() ? l.x.slice(0, e.p).split(/\s+/).length : 0])]); };
const corpo = c => JSON.stringify([c.m || '', c.k || '', c.lines.map(l => [lin(l), l.v || 1])]), jaX = n => /\d\s*x|\bbis\b/i.test(n);
const resume = (s, secs) => { const I = /^\W*(intro|in[ií]cio)/i;
  secs = secs.map(c => ({ ...c, lines: c.lines.reduce((o, l) => { const a = o.at(-1); if (a && !l.x.trim() && !a.x.trim() && lin(a) === lin(l)) o[o.length - 1] = { ...a, v: (a.v || 1) + 1 }; else o.push(l); return o; }, []) }));
  // título de estrofe que só tinha os acordes da tablatura passa para a letra que vem logo abaixo
  secs = secs.flatMap((c, i) => { const d = secs[i + 1]; if (c.tt && c.n.trim() && !I.test(c.n) && d && !d.n.trim() && canta(d) && (d.m || '') === (c.m || '')) { d.n = c.n; return []; } return [c]; });
  const bl = []; for (const c of secs) { if (c.n.trim() || !bl.length) bl.push([c]); else bl.at(-1).push(c); }
  const igual = (a, b) => a.length === b.length && !jaX(b[0].n) && !jaX(a[0].n) && a.every((c, i) => corpo(c) === corpo(b[i])) && (txt(a[0].n) === txt(b[0].n) || a.some(canta)), out = [];
  for (let b of bl) { const a = out.at(-1); if (a && a.b.length === 1 && b.length === 1 && b[0].vt && !b[0].lines.length && txt(a.b[0].n) === txt(b[0].n) && !jaX(b[0].n)) { a.v++; continue; } if (a && igual(a.b, b)) { a.v++; continue; }
    // segunda introdução em seguida, diferente: fica só a primeira
    if (a && !a.b.slice(1).some(canta) && I.test(a.b[0].n) && I.test(b[0].n) && (a.b[0].m || '') === (b[0].m || '')) { b = b.filter(canta); if (b.length) out.push({ b, v: 1 }); continue; }
    out.push({ b, v: 1 }); }
  return out.flatMap(({ b, v }) => { const r = []; for (const c of b) { const a = r.at(-1); if (a && !c.n.trim() && (r.length > 1 || !a.n.trim()) && corpo({ ...a, v: 0 }) === corpo(c)) a.v++; else r.push({ ...c, v: 1 }); } if (v > 1) { if (r.length === 1 || r[0].n.trim()) r[0].v = v * (r.length === 1 ? r[0].v : 1); } return r; }); };
const vezes = (v, c = '') => v > 1 ? `<i class="x2${c}" aria-label="${v} vezes">${v}x</i>` : '';
// aviso solto com acorde ("Bm (passagem)") que veio lido como letra: o acorde vai para o verso de baixo, o rótulo sai
const avisos = s => ({ ...s, sections: s.sections.map(c => { const o = []; let q = null; const solta = () => { if (q) o.push(q); q = null; };
  for (const l of c.lines) { if (AVISO.test(l.x) && !l.ev.length) { solta(); const cs = l.x.replace(/[(\[].*/, '').trim().split(/\s+/).filter(M.isChord); if (cs.length) q = { ...l, x: '', ev: cs.map((c, i) => ({ p: 0, ...(i && { o: i * 4 }), c })) }; continue; }
    const m = { ...l, ev: l.ev.filter(e => !(e.t && SOEX.test(e.t))) }; if (q && m.x.trim() && !m.ev.length) { m.ev = q.ev; q = null; } else solta(); if (m.x.trim() || m.ev.length || !l.ev.length) o.push(m); }
  solta(); return { ...c, lines: o }; }) });
// Avançado: um título por parte. Nada de acorde se perde: o que sai da cifra está em Tablaturas; onde esse campo não existe (sax, bateria), só os títulos se juntam
const INI = /^\W*(intro|in[ií]cio)/i, VARI = /^\W*(varia[cç]|dedilhado|frase|base|batida|levada|ritmo|arranjo|viol[aã]o|guitarra|baixo|teclado)/i;
const umTitulo = s => { const tab = comTab(), out = []; let secs = s.sections.map(c => ({ ...c, lines: [...c.lines] })), ja = new Set(), ant = null;
  if (tab) secs = secs.filter(c => { const n = txt(c.n), rep = !c.f && c.tt && n && ant && ant.n === n && ant.sung; if (n && !rep) ant = { n, sung: canta(c) }; else if (!n && ant && canta(c)) ant.sung = true; return !rep; });
  if (tab) secs = secs.filter(c => c.f || !(c.tt && VARI.test(c.n) && !canta(c)));
  secs = secs.flatMap((c, i) => { const d = secs[i + 1], n = txt(c.n), vazia = !c.f && !c.lines.length && !c.tb && !c.vt, passa = n && !c.f && d && !d.n.trim() && (d.m || '') === (c.m || '') && (vazia || tab && c.tt && !c.tb && !INI.test(c.n) && !extra(c.n) && canta(d));
    if (passa) { d.n = c.n; return []; } if (vazia && !ja.has(n)) return []; if (n) ja.add(n); return [c]; });
  // "Refrão" vazio depois de um refrão escrito fica: quer dizer tocar de novo
  let dono = null; for (const c of juntaBlocos(secs)) { const a = dono, n = c.n.trim(), mesma = a && (a.m || '') === (c.m || '') && (a.k || '') === (c.k || '') && (n ? !c.f && INI.test(a.n) && INI.test(n) || !(c.f === 2) && txt(a.n) === txt(n) && !(canta(a) && canta(c)) && (c.lines.length || c.tb) : c.f !== 2 && INI.test(a.n) && !canta(a) && !canta(c));
    if (mesma) { const q = canta(a) || canta(c); // a cópia dos acordes que veio com a tablatura não entra de novo
      if (tab && c.tt && !q && seq(a).includes(seq(c))) continue; if (tab && a.tt && (canta(c) && !INI.test(n) || !q && seq(c).includes(seq(a)))) { a.lines = [...c.lines]; delete a.tt; delete a.tb; continue; }
      a.lines.push(...c.lines); if (a.lines.length) delete a.tb; continue; } out.push(c); if (n) dono = c; else if (canta(c) || !dono || out.at(-2) !== dono) dono = null; }
  return { ...s, sections: out }; };
const semVazia = s => ({ ...s, sections: s.sections.map(c => c.lines.some(vaziaQ) ? { ...c, lines: c.lines.filter(l => !vaziaQ(l)) } : c).map(c => c.f || c.n.trim() && c.lines.every(l => !l.x.trim() && !l.ev.length) ? { ...c, lines: c.lines.filter(l => l.x.trim() || l.ev.length) } : c) });
const cifra = s => { const r = separa(view(s)); r.s = avisos(r.s); if (easy() && !sx() && !drum()) return chords(direta(r.s)); if (!comTab()) r.s.sections.forEach(c => delete c.tb); return chords(umTitulo(r.s)) + campoTab(s, r.partes); };
document.addEventListener('toggle', e => { const d = e.target; if (d.classList?.contains('tabs')) { if (d.open) tabAberta = d.dataset.s; else if (tabAberta === d.dataset.s) tabAberta = ''; } }, true);
// ao colar: emenda os bloquinhos antes da leitura, para "B|10|" não virar letra
const juntaTab = raw => { const out = []; let g = null, prev = null, vazio = []; const lim = s => s.replace(/[\u200b-\u200f\u2060\ufeff]/g, '');
  const fim = () => { if (!g) return; const curto = prev && g.length === prev.n && g.every((x, i) => x.length <= 8 && corda(x) === corda(out[prev.i + i])) && prev.ls.every(x => !x.endsWith('|')); if (curto) { const w = Math.max(...prev.ls.map(x => x.length)); g.forEach((x, i) => { out[prev.i + i] = prev.ls[i] = prev.ls[i].padEnd(w, '-') + x.slice(2); }); } else { out.push(...vazio); prev = { i: out.length, n: g.length, ls: [...g] }; out.push(...g); } vazio = []; g = null; };
  for (const o of raw.split('\n')) { const s = lim(o); if (LT.test(s) && s.trim().length > 2) { if (g?.length === 6) fim(); (g ||= []).push(abre1(s)); continue; } fim(); if (!s.trim()) { vazio.push(o); continue; } out.push(...vazio, o); vazio = []; prev = null; }
  fim(); return [...out, ...vazio].join('\n'); };
// cópia com uma linha em branco entre todas as linhas: sem apertar, o acorde se separa da letra dele
const aperta = raw => { const L = raw.replace(/\r/g, '').split('\n').map(s => s.replace(/[\u200b\ufeff]/g, '').trim()), cheias = L.filter(Boolean).length; let pares = 0; for (let i = 1; i < L.length; i++) if (L[i] && L[i - 1]) pares++; const ac = s => s && !!M.chordRow(s), le = s => s && !ac(s) && s[0] !== '['; if (L.some((s, i) => ac(s) && le(L[i + 1])) || L.filter((s, i) => ac(s) && !L[i + 1] && le(L[i + 2])).length < 2) return raw; if (cheias < 6 || pares > Math.max(1, cheias * .1)) return raw;
  return raw.replace(/\r/g, '').replace(/\n([^\S\n]*\n)+/g, m => (m.match(/\n/g).length > 2 ? '\n\n' : '\n')); };
// desenho de acorde escrito em casas ("G 320003", "D = X X 0 2 3 2") não é letra
const semDesenho = raw => raw.split('\n').filter(s => !/^[\s\u200b]*[A-G][^\s:=]*\s*[:=]?\s*[xX\d](?:\s*[xX\d]){5}\s*$/.test(s)).join('\n');
// título que o leitor não conhece ("Solo de guitarra:", "Estribilho: C G") ganha colchetes; "[Refrão]" repetido sem nada embaixo vira "(Refrão)", que aparece como título com "repete"
const CAB = /^\s*((?:intro(?:du[cç][aã]o)?|in[ií]cio|abertura|verso|estrofe|(?:primeira|segunda|terceira|quarta) parte|p[oó]s[- ]refr[aã]o|pr[eé][- ]?refr[aã]o|refr[aã]o|estribilho|coro|ponte|final|encerramento|coda|solo|riff|interl[uú]dio|instrumental|passagem|vocalise|especial)(?!\p{L})[^:\[\]|]{0,30}):\s*(.*)$/iu;
const nomeia = raw => { const lim = s => s.replace(/[\u200b-\u200f\u2060\ufeff]/g, ''), T = s => { const m = /^\s*\[([^\]]{3,})\]\s*$/.exec(lim(s)); return m && !M.isChord(m[1].trim()) ? m[1].trim() : ''; };
  const L = raw.split('\n').map(o => { const m = CAB.exec(lim(o)); return m && (!m[2].trim() || M.chordRow(m[2])) ? `[${m[1].trim()}] ${m[2]}`.trimEnd() : o; }), ja = new Set();
  return L.flatMap((o, i) => { const n = T(o); if (!n) { const m = /^\s*\[([^\]]{3,})\]\s*\S/.exec(lim(o)); if (m) ja.add(txt(m[1])); return [o]; } const d = L.slice(i + 1).find(s => lim(s).trim()), so = d == null || !!T(d) || /^\s*\[[^\]]{4,}\]/.test(lim(d)); if (!so) ja.add(txt(n)); return so && ja.has(txt(n)) && PAR.test(`(${n})`) ? ['', `(${n})`, ''] : [o]; }).join('\n'); };
const arruma = raw => juntaTab(nomeia(semDesenho(aperta(raw))));
// ao tirar menus e anúncios, a leitura da página corta o que não tem letra perto; o que é da música (tablatura, acordes, título) e está encostado nas pontas volta
const pontas = (t, c) => { const i = t.indexOf(c); if (i < 0) return ['', '']; const lim = s => s.replace(/[\u200b-\u200f\u2060\ufeff]/g, ''), n = s => (M.chordRow(lim(s)) || []).filter(e => e.c).length, meu = s => { const x = lim(s); return !x.trim() || LT.test(x) && x.trim().length > 2 || NOTA.test(x) || n(s) > 1 || /^\s*\[[^\]]{3,}\]/.test(x) || PAR.test(`(${x.trim()})`) || (m => m && (!m[2].trim() || n(m[2])))(CAB.exec(x)); };
  const a = t.slice(0, i).split('\n'), b = t.slice(i + c.length).split('\n'), junto = (L, k) => meu(L[k]) || n(L[k]) === 1 && [L[k - 1], L[k + 1]].some(x => x != null && LT.test(lim(x)) && x.trim()); a.pop(); let j = a.length, k = 0; while (j > 0 && junto(a, j - 1)) j--; while (k < b.length && junto(b, k)) k++; return [a.slice(j).join('\n'), b.slice(0, k).join('\n')]; };

// ---------- nome das partes ----------
// Em toda edição (cifra, instrumento, Voz e conferência) o título é um botão que abre os nomes ali mesmo; "+ Parte" põe um título onde não há nada. draft.op guarda o que mudou; ao salvar vai para a música, a versão ou o culto (salvaTT)
let etq = null; // {id: bloco aberto, v: '' opções | 'n' nomes | 'o' escrevendo outro nome, nova: bloco que acabou de ser separado}
const NOMES = ['Intro', 'Início', 'Estrofe', 'Pré-refrão', 'Refrão', 'Ponte', 'Solo', 'Interlúdio', 'Final'];
// BLOCO = o que a leitura (Avançado) mostra embaixo de um título. A música guarda às vezes várias partes seguidas para um título só, ou uma parte que a leitura mostra em duas;
// a edição mostra e mexe sempre no bloco. segs = [{c: parte, a, z: linhas de a até z, par: título escrito como linha, "(Refrão)"}], cab = parte que dá o título
const leit = s => { const p = pref.sim; pref.sim = ''; try { const r = separa(s); r.s = avisos(r.s); if (!comTab()) r.s.sections.forEach(c => delete c.tb); return umTitulo(r.s).sections; } finally { pref.sim = p; } };
const blocos = s => { const R = leit(s), dono = new Map(), sid = new Map(R.map((c, k) => [c.id, k])), segs = []; R.forEach((c, k) => c.lines.forEach(l => dono.set(l.id, k)));
  for (const c of s.sections) { let g = null; const abre = (a, k, par) => { if (g) { if (a === g.a) segs.pop(); g.z = a; } segs.push(g = { c, a, z: c.lines.length, k, kz: k, par }); };
    abre(0, null); c.lines.forEach((l, i) => { const m = !l.ev.length && PAR.exec(l.x), k = dono.get(l.id); if (m) return abre(i, sid.get(c.id + '~' + i) ?? null, m[1][0].toUpperCase() + m[1].slice(1)); if (k == null || k === g.kz) return; if (g.k != null && R[k].id.endsWith('~v')) return abre(i, k); g.k ??= k; g.kz = k; });
    if (segs.at(-1).k == null && !g.par) g.k = g.kz = sid.get(c.id) ?? null; }
  const out = []; segs.forEach((g, i) => { const b = out.at(-1), n = g.c.n.trim(), nova = etq?.nova && etq.id === g.c.id && !g.a, d = segs[i + 1];
    // título guardado numa parte vazia, com o conteúdo na parte de baixo
    if (g.k == null && !g.par && n && !g.c.lines.length && d?.k != null && !d.par && txt(R[d.k].n) === txt(n)) g.k = g.kz = d.k;
    if (b && !g.par && !nova && (g.k != null ? g.k === b.kz : !g.a && g.c.f !== 2 && (!n || txt(n) === txt(b.n)))) { b.segs.push(g); if (g.kz != null) b.kz = g.kz; return; }
    const r = g.k == null || nova ? null : R[g.k]; out.push({ id: g.par ? g.c.id + '~' + g.a : g.a ? g.c.id + '~v' : g.c.id, kz: g.kz, segs: [g], r, n: r ? r.n : g.par || (g.a ? '' : g.c.n) }); });
  for (const b of out) { const g = b.r && b.segs.find(g => g.c.id === b.r.id) || b.segs[0]; b.cab = g.c; b.m = g.c.m; if (g.c.f && !g.par) b.f = g.c.f; if (!g.par && !g.a) b.px = g.c.px; } return out; };
// Voz: mostra a parte guardada inteira; os acordes sem letra do mesmo bloco acompanham
const parteV = c => ({ id: c.id, n: c.n, px: c.px, f: c.f, m: c.m, cab: c, segs: [{ c, a: 0, z: c.lines.length }] });
const blocoDe = id => { const B = blocos(draft); if (pref.tab !== 'musicos' && !isNew) { const c = draft.sections.find(c => c.id === id), m = B.filter(b => b.segs.some(g => g.c === c)); if (!c) return; return m.length === 1 && !pedaco(m[0]) ? { ...m[0], cab: c, n: c.n } : parteV(c); } return B.find(b => b.id === id) || B.find(b => b.segs.some(g => g.c.id === id)); };
const linhasB = b => b.segs.flatMap(g => g.c.lines.slice(g.a + (g.par ? 1 : 0), g.z)), abreB = l => blocos(draft).some(b => linhasB(b)[0]?.id === l.id);
// título: arrastar move para os lados; o "+" ao lado abre as opções do bloco
function etiq(b) { const n = b.n.trim(), ab = etq?.id === b.id; return `<div class="sh" data-px="${b.px || 0}"><h3><span class="tp">${n ? `<button class="etq" data-a="etqt" data-s="${esc(b.id)}" aria-label="${esc(n)}. Arraste, ou use as setas do teclado, para mover o título">${esc(n)}</button>` : `<button class="etq vz0" data-a="etq" data-s="${esc(b.id)}" aria-expanded="${ab}">+ Nomear</button>`}</span></h3>${n ? `<button class="eqm" data-a="etq" data-s="${esc(b.id)}" aria-expanded="${ab}" aria-label="Mudar ou excluir o bloco ${esc(n)}"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></i></button>` : ''}</div>${n && b.r === null && !etq?.nova && b.segs.some(g => g.c.lines.some(l => LT.test(l.x) || l.ev.some(e => ehTab(e.r)))) ? '<p class="sota">Aparece só em Tablaturas</p>' : ''}`; }
function nomesDe(b) { if (etq?.id !== b.id) return ''; const S = esc(b.id), n = b.n.trim(), varios = draft.sections.length > 1, del = varios ? `<button class="del" data-a="etqx" data-s="${S}">Excluir bloco</button>` : '';
  if (etq.v === 'o') return `<div class="nms"><div class="row nw"><input id="etq-n" class="g" maxlength="40" autocomplete="off" enterkeyhint="done" aria-label="Nome da parte" placeholder="Nome da parte" value="${esc(NOMES.includes(b.n) ? '' : b.n)}"><button class="pri" data-a="etqok" data-s="${S}">Pronto</button></div></div>`;
  if (n && etq.v !== 'n') return `<div class="nms"><button data-a="etqv" data-s="${S}">Mudar o nome</button>${pref.tab !== 'musicos' || drum() || !varios ? '' : `<button data-a="copy" data-s="${S}">Copiar cifras de outra parte</button>`}${del}</div>`;
  return `<div class="nms">${[...NOMES, ...(n && b.f !== 2 && b.cab.n.trim() ? ['Sem nome'] : [])].map(x => `<button data-a="etqn" data-s="${S}" data-v="${x === 'Sem nome' ? '' : x}" data-on="${x === b.n}">${x}</button>`).join('')}<button data-a="etqo">Outro</button>${n ? '' : del}</div>`; }
function maisP(b) { return `<button class="mais" data-a="parte" data-s="${b ? esc(b.id) : ''}" aria-label="Adicionar parte aqui">+ Parte</button>`; }
const raizDe = c => c.of || c.id, anota = o => { if (!isNew) { (draft.op ||= []).push(o); } };
// dividir muda a música em todas as abas; parte só da versão ou repetida não divide
const naoDivide = s => { const now = songs.find(x => x.id === draft.id);
  if (!isNew && layersOf(now).concat(inCult(now)?.a || []).some(v => v.add?.some(x => x.s.id === s.id))) return 'Esta parte só existe nesta versão e não dá para dividir';
  return s.of || !isNew && [...layersOf(now), ...cults.flatMap(c => c.items.filter(x => x.s === draft.id && x.a).map(x => x.a))].some(v => v.q?.some(x => x.c === s.id)) || draft.sections.some(c => c.of === s.id) ? 'Esta parte está repetida em uma versão. Tire a repetição para dividir' : ''; };
const divide = (c, i) => { const o = { id: c.id, lid: c.lines[i].id, novo: M.uid() }, p = poeTT([c], [o]); draft.sections.splice(draft.sections.indexOf(c), 1, ...p); anota(o); return p; };
const tiraP = c => { draft.sections = draft.sections.filter(x => x !== c); anota({ fora: c.id }); };
const novaP = z => { const o = { novo: M.uid(), l: M.uid(), b: z ? raizDe(z) : '' }, i = z ? draft.sections.indexOf(z) : draft.sections.length, c = z ? poeTT([{ ...z, id: raizDe(z) }], [o])[0] : poeTT(draft.sections.slice(-1), [o]).at(-1); draft.sections.splice(i, 0, c); anota(o); return c; };
// bloco que é só um pedaço de uma parte vira parte própria antes de mudar. Devolve o aviso quando não dá
const pedaco = b => b.segs.some(g => g.a || g.par || g.z < g.c.lines.length), impede = b => pedaco(b) && b.segs.map(g => g.a || g.par || g.z < g.c.lines.length ? naoDivide(g.c) : '').find(Boolean) || '';
const solta1 = (b, some) => { for (const g of b.segs) { let c = g.c; const cab = b.cab === c; if (g.z < c.lines.length) c = divide(c, g.z)[0]; if (g.a) c = divide(c, g.a)[1]; if (g.par && !some) { const p = c; if (c.lines.length > 1) c = divide(p, 1)[1]; else c = novaP(p); tiraP(draft.sections.find(x => x.id === p.id)); } g.c = c; if (cab) b.cab = c; } };
const nomear = (id, n) => { const b = blocoDe(id); if (!b || b.n === n && b.cab.n === n) { etq = null; return render(); } const no = impede(b); if (no) return toast(no); mark(); etq = null; solta1(b); const old = txt(b.n), W = new Map(b.segs.map(g => [raizDe(g.c), g.c === b.cab ? { n } : { n: g.c.lines.length ? n : '', j: '1' }]));
  // a mesma letra mais adiante recebe o mesmo nome, se estava sem nome ou com o nome antigo
  let q = 1; if (n && canta(b.cab)) for (const x of draft.sections) if (!W.has(raizDe(x)) && (!x.n.trim() || txt(x.n) === old) && canta(x) && pairs(b.cab, x).part >= .9) W.set(raizDe(x), { n });
  for (const [k, o] of W) { o.n = nameOut(o.n); const xs = draft.sections.filter(c => raizDe(c) === k); if (!o.j) q += xs.length - (k === raizDe(b.cab) ? 1 : 0); draft.sections = draft.sections.map(c => raizDe(c) === k ? nomeia1(c, o.n, o.j) : c); anota({ id: k, ...o }); }
  render(); if (q > 1) toast(`Nome trocado em ${q} partes com a mesma letra`); };
const mostraP = id => document.querySelector(`.etq[data-s="${CSS.escape(id)}"]`)?.scrollIntoView({ block: 'center' });
const ocupado = () => busy && (toast('Espere o áudio terminar'), true);
Object.assign(act, {
  etq: b => { const x = blocoDe(b.dataset.s); etq = etq?.id === b.dataset.s ? null : { id: b.dataset.s, v: x?.n.trim() ? '' : 'n' }; pn = null; render(); },
  etqt: () => toast(HOWTO() + ' o título'), etqv: () => { etq.v = 'n'; render(); },
  etqn: b => nomear(b.dataset.s, b.dataset.v), etqo: () => { etq.v = 'o'; render(); $('#etq-n')?.focus(); },
  etqok: b => { const n = $('#etq-n').value.trim(); if (!n) return toast('Escreva o nome da parte'); nomear(b.dataset.s, n[0].toUpperCase() + n.slice(1)); },
  // tira o bloco inteiro: título, cifras e letra. No geral sai da música; na versão ou no culto fica só escondido (rm)
  etqx: b => { const x = blocoDe(b.dataset.s); if (!x || ocupado()) return; if (draft.sections.some(c => x.segs.some(g => g.c.id === c.of))) return toast('Esta parte está repetida nesta versão. Exclua primeiro as repetições'); const no = impede(x), L = linhasB(x), tab = L.some(l => LT.test(l.x) || l.ev.some(e => ehTab(e.r))); if (no) return toast(no);
    const le = L.some(l => /\p{L}/u.test(l.x) && !LT.test(l.x)); le || tab ? ask(`Excluir “${esc(secName(x, blocos(draft)))}”?`, le ? `Saem o título, as cifras${tab ? ', as tablaturas' : ''} e a letra, também para o vocal.` : 'Saem o título, as cifras e as tablaturas deste bloco.', 'etqxok', 'Excluir', `data-s="${esc(x.id)}"`) : act.etqxok(b); },
  etqxok: b => { const x = blocoDe(b.dataset.s); shut(); if (!x) return; mark(); etq = null; pn = null; solta1(x, true); x.segs.forEach(g => tiraP(draft.sections.find(c => c.id === g.c.id))); render(); toast('Bloco excluído. Toque em Desfazer para voltar.'); },
  parte: b => { if (ocupado()) return; const x = b.dataset.s && blocoDe(b.dataset.s), g = x && x.segs[0], no = g?.a && naoDivide(g.c); if (no) return toast(no); mark(); const c = novaP(!g ? null : g.a ? divide(g.c, g.a)[1] : g.c); pn = null; etq = { id: c.id, v: 'n', nova: 1 }; render(); mostraP(c.id); },
  corta: () => { const { s, i } = find(pn.l); if (ocupado()) return; let id = s.id; if (i) { const no = naoDivide(s); if (no) return toast(no); mark(); id = divide(s, i)[1].id; } pn = null; etq = { id, v: 'n', nova: 1 }; render(); mostraP(id); } });
// lugar do título: na edição ele fica onde a leitura mostra; o "+" vai à direita dele ou, sem espaço, à esquerda
const lado = () => { for (const h of document.querySelectorAll('.sh')) { const t = h.querySelector('.tp'), m = h.querySelector('.eqm'); if (!m) continue; const W = h.clientWidth, w = t.offsetWidth, G = 58; let L = (W - w) * (+h.dataset.px || 0) / 100, x = L + w + 14; if (x + 44 > W) { if (L >= G) x = L - G; else { L = Math.max(0, W - w - G); x = L + w + 14; } } t.style.left = L + 'px'; m.style.left = x + 'px'; } };
const movePx = (id, px) => { const c = blocoDe(id)?.cab; if (!c || (c.px || 0) === px) return; mark(); const o = { id: raizDe(c), px: String(px) }; draft.sections = draft.sections.map(x => raizDe(x) === o.id ? muda(x, o) : x); anota(o); };
let tq = null; // título no dedo: mesmo gesto das cifras (segurar meio segundo; com o mouse, direto)
const tmOn = () => { const m = tq, h = m.h; m.b.classList.remove('hold'); m.on = true; m.b.classList.add('tmv'); document.body.classList.add('moving'); navigator.vibrate?.(12); m.L = m.b.parentNode.offsetLeft; m.F = h.clientWidth - m.b.parentNode.offsetWidth; tmTo(); };
const tmTo = () => { const m = tq, F = m.F; if (F < 4) return; let L = Math.max(0, Math.min(F, m.L + m.x - m.x0)); for (const z of [0, F / 2, F]) if (Math.abs(L - z) < 9) L = z; m.px = Math.round(L / F * 100); m.h.dataset.px = m.px; lado(); };
const tmEnd = ok => { const m = tq; if (!m) return; clearTimeout(m.time); m.b.classList.remove('hold', 'tmv'); if (m.on || !m.ms && performance.now() - m.t > TAP) eat = true; tq = null; if (!m.on) return; document.body.classList.remove('moving'); if (ok && m.px != null && Math.abs(m.x - m.x0) > 3) movePx(m.b.dataset.s, m.px); const y = scrollY; render(); scrollTo(0, y); };
document.addEventListener('pointerdown', e => { const b = e.target.closest('.etq[data-a=etqt]'); if (!b || e.button || mv || tq) return; tq = { b, h: b.closest('.sh'), t: performance.now(), id: e.pointerId, x: e.clientX, x0: e.clientX, y0: e.clientY, ms: e.pointerType === 'mouse' }; if (!tq.ms) { b.classList.add('hold'); tq.time = setTimeout(tmOn, HE); } });
document.addEventListener('pointermove', e => { if (!tq || e.pointerId !== tq.id) return; tq.x = e.clientX; if (tq.on) { e.preventDefault(); return tmTo(); } const d = Math.hypot(tq.x - tq.x0, e.clientY - tq.y0); if (tq.ms) d > 4 && tmOn(); else if (d > 12) tmEnd(false); });
document.addEventListener('pointerup', e => { if (tq && e.pointerId === tq.id) tmEnd(true); });
document.addEventListener('pointercancel', e => { if (tq && e.pointerId === tq.id) tmEnd(false); });
document.addEventListener('keydown', e => { const b = e.target.closest?.('.etq[data-a=etqt]'); if (!b || tq || !/^Arrow(Left|Right)$/.test(e.key)) return; e.preventDefault(); e.stopImmediatePropagation(); const id = b.dataset.s; movePx(id, Math.max(0, Math.min(100, (+b.closest('.sh').dataset.px || 0) + (e.key === 'ArrowLeft' ? -5 : 5)))); render(); document.querySelector(`.etq[data-s="${CSS.escape(id)}"]`)?.focus(); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'etq-n') { e.preventDefault(); e.target.nextElementSibling.click(); } });

// ---------- modo exibição ----------
// Dois toques em campo vazio, com uma música aberta para ler: some tudo menos a cifra; dois toques de novo mostram os menus. Um toque ou arrastar nunca traz o menu.
// exb guarda o endereço da música: ao trocar de música ele não bate mais e a próxima abre com os menus.
let exb = '', exSobra = '', exT = 0, exSaiu = -1e9, toque = null, antes = null;
const lendo = () => !draft && !form && !!cur() && !onAp(), exOn = () => !!exb && exb === hash() && lendo();
const SETA = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`;
// vizinhas no repertório aberto (culto, show, evento...); no Banco não há
const vizinhas = () => { if (!cid()) return []; const c = cult(cid()), a = c.items.filter(i => songs.some(x => x.id === i.s)), n = a.findIndex(i => i.s === id()); return n < 0 ? [] : [a[n - 1], a[n + 1]].map(i => i && { v: `c-${c.id}--${i.s}`, t: titleOf(i) }); };
// chamado no fim de cada render()
const exMostra = () => { if (exb && !exOn()) exb = ''; const on = !!exb; document.body.classList.toggle('exib', on); document.body.classList.toggle('lendo', lendo()); let f = $('#exf'); if (!on) { exSobra = ''; f?.remove(); return; }
  if (exSobra) $('main.song')?.style.setProperty('--exsobra', exSobra); // redesenhar não pode mexer na folga
  if (!f) { f = document.createElement('div'); f.id = 'exf'; document.body.append(f); }
  const [a, p] = vizinhas(), b = (x, d, t) => x ? `<button data-a="exvai" data-v="${esc(x.v)}" aria-label="${t}: ${esc(x.t)}">${SETA(d)}</button>` : '<i></i>', h = b(a, -1, 'Música anterior') + '<span>2 toques: mostrar menu</span>' + b(p, 1, 'Próxima música');
  f.classList.toggle('so', !a && !p); if (f.dataset.h !== h) { f.innerHTML = h; f.dataset.h = h; } };
const exAcende = () => { const f = $('#exf'); if (!f) return; f.classList.add('on'); clearTimeout(exT); exT = setTimeout(() => $('#exf')?.classList.remove('on'), 2000); };
const exTroca = () => { if (!exb && !lendo()) return; if (sp) spOff(); const folha = $('.sheet'); if (!folha) return; const topo = exb ? 0 : $('.bar').getBoundingClientRect().bottom, L = [...folha.querySelectorAll('[data-line],[data-ln],h3'), ...document.querySelectorAll('main.song>.tabs summary,main.song>.tabs[open] :is(h4,pre)')], el = L.find(e => e.getBoundingClientRect().top >= topo - 2) || L.at(-1), y = el?.getBoundingClientRect().top;
  exb = exb ? '' : hash(); exSobra = ''; exMostra(); const m = $('main.song'), anda = () => el ? el.getBoundingClientRect().top - y : 0; m?.style.removeProperty('--exsobra');
  // nada se move ao entrar nem ao sair: só os menus somem. No fim da música, a folga de baixo cresce o que faltar
  scrollBy({ top: anda(), behavior: 'instant' }); const f = anda(); if (exb && f > 1) { m.style.setProperty('--exsobra', exSobra = f + 'px'); scrollBy({ top: anda(), behavior: 'instant' }); } if (exb) exAcende(); getSelection()?.removeAllRanges(); };
const vazio = t => !t.closest?.('button,a,input,select,textarea,label,summary,pre,audio,[role=button],[data-a],dialog,.dock,.bar,header,#mn,#toast,#exf');
document.addEventListener('pointerdown', e => { if (!e.isPrimary) { toque = antes = null; return; } if (exOn() && !e.target.closest?.('dialog')) exAcende(); toque = !e.button && lendo() && !dlg.open && vazio(e.target) ? { x: e.clientX, y: e.clientY, t: e.timeStamp, s: scrollY } : null; if (!toque) antes = null; });
document.addEventListener('pointercancel', () => { toque = antes = null; });
document.addEventListener('pointerup', e => { const p = toque; toque = null; if (!p || !e.isPrimary) return; if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > 12 || e.timeStamp - p.t > 350) { antes = null; return; }
  if (antes && p.t - antes.t < 350 && Math.hypot(p.x - antes.x, p.y - antes.y) < 40) { antes = null; exTroca(); } else antes = { x: p.x, y: p.y, t: e.timeStamp }; });
document.addEventListener('mousedown', e => { if (e.detail > 1 && lendo() && vazio(e.target)) e.preventDefault(); }); // no computador, dois cliques não marcam a palavra
document.addEventListener('keydown', e => { if (e.key === 'Escape' && exOn() && !dlg.open) exTroca(); });
// logo depois da seta, um segundo toque no mesmo lugar cairia em "Próxima": não pula duas músicas
act.exvai = b => { exSaiu = performance.now(); act.open(b); };
document.addEventListener('click', e => { if (performance.now() - exSaiu < 500 && e.target.closest('[data-a]')) { e.stopPropagation(); e.preventDefault(); } }, true);


// ---------- perfis ----------
// Um app só, vários perfis (igreja, banda, coral...). Tudo de cada um fica em igrejas/{id}/..., e a marca (tipo, nome, logo, capa e cores) no próprio documento igrejas/{id}.
// PROTÓTIPO: a tela de escolha (escolha) e "Ver como" ficam no lugar da senha. Na etapa de acesso, o login decide ig e ed; o resto não muda.
const IGS = ['agape'], MARCA0 = {"c1": "#0e5a73", "c2": "#ff8a3d", "capa": "", "forma": "circulo", "logo": "data:image/png;base64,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", "n": "Ágape", "pos": 50, "s": "Louvor", "t": "igreja"};
const CRU = { t: 'igreja', va: '', vq: '', n: '', s: '', c1: '#2f343b', c2: '#cfd5db', logo: '', logoT: '', lt: 1, forma: 'circulo', capa: '', pos: 50 };
const PALS = [['Limpo', '#2f343b', '#cfd5db'], ['Petróleo e laranja', '#0e5a73', '#ff8a3d'], ['Azul e amarelo', '#1d2f6f', '#ffc23d'], ['Vinho e pêssego', '#6d1a36', '#f2b28c'], ['Verde e dourado', '#1f5a43', '#e8c268'], ['Preto e dourado', '#161616', '#d9a441'], ['Roxo e rosa', '#4a2a7a', '#ff9fb2'], ['Terra e areia', '#8a3a20', '#ffd08a']];
const HEX = /^#[0-9a-f]{6}$/i, IMG = /^data:image\/(png|jpeg|webp);base64,[\w+/=]+$/;
let ig = '', ed = true, raiz = null, marcas = new Map([['agape', MARCA0]]), marcasOk = true, semBanco = false, pb = null, cad = 0, vez = 0, lida = null, corte = null, ref = null, qual = 'c1';

const limpa = (x, n) => String(x || '').slice(0, n);
const cleanB = d => ({ t: TIPOS[d?.t] ? d.t : 'igreja', va: limpa(d?.va, 24), vq: limpa(d?.vq, 24), n: limpa(d?.n, 32), s: limpa(d?.s, 24), c1: HEX.test(d?.c1) ? d.c1 : CRU.c1, c2: HEX.test(d?.c2) ? d.c2 : CRU.c2, logo: IMG.test(d?.logo) ? d.logo : '', logoT: IMG.test(d?.logoT) ? d.logoT : '', lt: d?.lt ? 1 : 0, forma: d?.forma === 'inteira' ? 'inteira' : 'circulo', capa: IMG.test(d?.capa) ? d.capa : '', pos: Math.min(100, Math.max(0, Number(d?.pos ?? 50) || 0)) });
const memo = new WeakMap(), marcaDe = i => { const d = marcas.get(i); if (!d) return { ...CRU }; if (!memo.has(d)) memo.set(d, cleanB(d)); return { ...memo.get(d) }; }, marca = () => pb || marcaDe(ig);

// cores: a pessoa escolhe duas; os outros tons e o texto que fica legível em cima saem daqui
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = a => '#' + a.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');
const mix2 = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t)), far = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
const lum = h => { const [r, g, b] = rgb(h).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const cont = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const hue = (M, m, r, g, b) => { const d = M - m; return d ? (60 * (M === r ? (g - b) / d : M === g ? (b - r) / d + 2 : (r - g) / d + 4) + 360) % 360 : 0; };
const hsl = h => { const [r, g, b] = rgb(h).map(v => v / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2; return [hue(M, m, r, g, b), M - m ? (M - m) / (1 - Math.abs(2 * l - 1)) : 0, l]; };
const hsv = h => { const [r, g, b] = rgb(h).map(v => v / 255), M = Math.max(r, g, b), m = Math.min(r, g, b); return [hue(M, m, r, g, b), M ? (M - m) / M : 0, M]; };
const tom2 = (h, s, l) => { const f = n => { const k = (n + h / 30) % 12; return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }; return hex([f(0), f(8), f(4)]); };
const deHsv = (h, s, v) => { const f = n => { const k = (n + h / 60) % 6; return 255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))); }; return hex([f(5), f(3), f(1)]); };
const ate = (c, alvo, sobre, min) => { for (let t = 0; t <= 1; t += .04) { const x = mix2(c, alvo, t); if (cont(x, sobre) >= min) return x; } return alvo; };
const texto = c => cont('#ffffff', c) >= 4.5 || cont('#ffffff', c) >= cont('#10151a', c) ? '#ffffff' : '#10151a';
// topo claro (logo de fundo branco, por exemplo): botões e cards usam um tom escuro da mesma família, senão sumiriam na página
// pé da tela inicial (assinatura e microfone): o texto que mais contrasta com todo o degradê do perfil (se o degradê atrapalhar, fica liso); se as duas cores forem parecidas, o microfone usa a cor do texto
const pe = (c1, a, b) => { const pior = t => Math.min(...[c1, a, b].map(f => cont(t, f))), t = ['#ffffff', '#101418'].sort((x, y) => pior(y) - pior(x))[0]; const liso = pior(t) < 4.5; // "Desenvolvedor" é laranja em todos os perfis; só clareia ou escurece onde o fundo não deixa ler
  let dv = '#ff8a3d'; for (let k = 0; k <= 1 && Math.min(cont(dv, c1), cont(dv, liso ? c1 : b)) < 3.2; k += .04) dv = mix2('#ff8a3d', t, k); return { '--dv': dv, '--pea': liso ? c1 : a, '--peb': liso ? c1 : b, '--pe': t }; };
const cores = m => { const claro = lum(m.c1) > .5, b0 = hsl(m.c2)[1] > .15 ? hsl(m.c2) : hsl(m.c1), top = claro ? tom2(b0[0], Math.min(b0[1], .5), .2) : m.c1, [h, s] = hsl(top), k = Math.min(s, .7), dk = tom2(h, k, .085), ds = tom2(h, k * .8, .15), ls = tom2(h, k * .35, .952), ld = (a, b) => `light-dark(${a},${b})`, pri = ld(ate(top, '#000000', ls, 4.5), ate(top, '#ffffff', ds, 5));
  return { ...pe(m.c1, mix2(m.c1, '#ffffff', claro ? 0 : .1), mix2(m.c1, '#000000', claro ? 0 : .2)), '--c1': m.c1, '--c1a': mix2(m.c1, '#ffffff', claro ? 0 : .1), '--c1b': mix2(m.c1, '#000000', claro ? 0 : .2), '--on1': texto(m.c1), '--c2': m.c2, '--on2': texto(m.c2), '--top': top, '--ont': texto(top), '--bg': ld('#ffffff', dk), '--ink': ld(tom2(h, k * .7, .1), tom2(h, k * .3, .94)), '--dim': ld(tom2(h, k * .25, .36), tom2(h, k * .25, .7)), '--soft': ld(ls, ds), '--line': ld(tom2(h, k * .3, .86), tom2(h, k * .7, .24)),
    '--pri': pri, '--back': pri, '--ch': ld(ate(m.c2, '#000000', ls, 4.6), ate(m.c2, '#ffffff', ds, 4.6)), '--note': ld(mix2(m.c2, '#ffffff', .7), mix2(m.c2, '#000000', .65)) }; };
const pinta = () => { const m = ig ? marca() : CRU, t = TIPOS[m.t]; const de0 = m.c1 === MARCA0.c1 && m.c2 === MARCA0.c2; for (const [k, v] of Object.entries(cores(m))) de0 ? document.documentElement.style.removeProperty(k) : document.documentElement.style.setProperty(k, v); document.title = [m.s, m.n].filter(Boolean).join(' ');
  P = { ...t, id: m.t, ...(m.t === 'outro' && { a: m.va.trim().toLowerCase() || t.a, q: m.vq.trim().toLowerCase() }) }; VO.min = SHORT.min = voz(); document.body.dataset.agenda = P.fixo ? 'fixa' : 'data'; document.body.dataset.cantor = P.q ? 1 : 0; };

// logo com duas versões: logo = no círculo; logoT = solta, sem fundo. Solta só quando dá para ler em cima da cor (ou da foto escurecida)
const solta = m => m.forma === 'inteira' && (m.logoT || m.logo) && !(m.capa && m.logoT && !m.lt);
const logo = m => m.logo ? `<span class="av ${solta(m) ? 'inteira' : 'circulo'}"><img src="${solta(m) && m.logoT || m.logo}" alt=""></span>` : '';
// o tamanho acompanha a palavra mais comprida: nenhum nome quebra no meio
const nome = (m, z = 1) => { const L = Math.max(1, ...m.n.split(/\s+/).map(x => x.length)), f = Math.max(13, Math.min(m.n.length > 20 ? 23 : 31, Math.floor((!m.logo ? 280 : solta(m) ? 146 : 178) / (L * .84)))) * z; return `<h1 style="--nf:${f}px">${m.s ? `<small>${esc(m.s)}</small> ` : ''}${esc(m.n)}</h1>`; };
const marcaTopo = () => logo(marca()) + nome(marca());
const fundo = m => m.capa ? `background-image:linear-gradient(#0008,#0006 45%,#000a),url(${m.capa});background-position:center,center ${m.pos}%` : '';
const topoAttr = small => { const m = marca(); return small ? 'class="mini"' : m.capa ? `class="foto" style="--cap:url(${m.capa});--capy:${m.pos}%"` : 'class=""'; };
const convite = w => w.fixed.length || w.extra.length ? '' : `<p class="nada">${fem(P.a) ? 'Nenhuma' : 'Nenhum'} ${esc(P.a)} ${fem(P.a) ? 'marcada' : 'marcado'} ainda.</p>${boss() ? `<button class="pri" data-a="${porData() ? 'evt' : 'gradd'}">${porData() ? 'Marcar ' + esc(P.a) : 'Escolher os dias de ' + esc(P.a)}</button>` : ''}`;
// quem marca por data vê todos os próximos, não só os da semana
function week() { const w = semana(); return porData() ? { ...w, fixed: cults.filter(c => /-e-/.test(c.id) && c.d >= iso(w.a)).sort((x, y) => at(x) - at(y)), extra: [] } : w; }

const escolha = () => `<main class="in escolha"><h1>Escolha o perfil</h1><p>Protótipo. No app final, a senha leva cada pessoa direto para o seu perfil.</p>${semBanco ? OFF : !marcasOk ? '<p>Abrindo…</p>' : IGS.map(i => { const m = marcaDe(i); return marcas.has(i) ? `<button data-a="igok" data-v="${i}" style="background:${m.c1};color:${texto(m.c1)};--c2:${m.c2}">${m.logo ? logo(m) : `<span class="av">${esc(m.n.trim()[0] || '?')}</span>`}<span><b>${esc([m.s, m.n].filter(Boolean).join(' '))}</b>${esc(TIPOS[m.t].t)}</span></button>` : `<button class="novo" data-a="igok" data-v="${i}"><span class="av">+</span><span><b>Novo perfil</b>Toque para montar</span></button>`; }).join('')}</main>`;

// ---------- imagem ----------
const abre = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const cabe = (c, max, jpg) => { for (let k = 1; k > .15; k *= .8) { const s = tela(c.width * k, c.height * k); s.getContext('2d').drawImage(c, 0, 0, s.width, s.height); for (const q of jpg ? [.86, .72, .6] : [1]) { const u = s.toDataURL(jpg ? 'image/jpeg' : 'image/png', q); if (u.length < max) return u; } } throw new Error('imagem'); };
// cores que mais aparecem; as vivas pesam mais que cinza, branco e preto
const achaCores = px => { const m = new Map(); for (const [r, g, b] of px) { const s = Math.max(r, g, b) - Math.min(r, g, b), k = [r >> 5, g >> 5, b >> 5].join(), o = m.get(k) || { w: 0, n: 0, c: [0, 0, 0] }; o.w += .12 + s / 255; o.n++; o.c[0] += r; o.c[1] += g; o.c[2] += b; m.set(k, o); }
  const l = [...m.values()].filter(o => o.n > px.length * .004).sort((a, b) => b.w - a.w).map(o => hex(o.c.map(v => v / o.n))), out = []; for (const c of l) if (out.length < 6 && out.every(x => far(x, c) > 48)) out.push(c); return out; };
const pontos = d => { const px = [], st = Math.max(1, Math.floor(d.length / 4 / 9000)); for (let i = 0; i < d.length; i += 4 * st) if (d[i + 3] > 200) px.push([d[i], d[i + 1], d[i + 2]]); return px; };
// lê a logo: sem fundo, fundo liso (tirado, para a logo se fundir na cor) ou fundo com foto/desenho (vai no círculo)
const lerLogo = im => { const k = Math.min(1, 360 / Math.max(im.naturalWidth, im.naturalHeight)), c = tela(im.naturalWidth * k, im.naturalHeight * k), W = c.width, H = c.height, x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, W, H);
  const I = x.getImageData(0, 0, W, H), d = I.data, orig = tela(W, H), at4 = n => [d[n * 4], d[n * 4 + 1], d[n * 4 + 2]], edge = []; orig.getContext('2d').drawImage(c, 0, 0);
  for (let i = 0; i < W; i++) edge.push(i, (H - 1) * W + i); for (let j = 1; j < H - 1; j++) edge.push(j * W, j * W + W - 1);
  const op = edge.filter(n => d[n * 4 + 3] > 40); let fundo = 'foto', bg = null;
  if (op.length < edge.length * .65) fundo = 'nada'; else { const med = i => op.map(n => d[n * 4 + i]).sort((a, b) => a - b)[op.length >> 1], b = [med(0), med(1), med(2)], dist = n => Math.hypot(d[n * 4] - b[0], d[n * 4 + 1] - b[1], d[n * 4 + 2] - b[2]);
    if (op.filter(n => dist(n) < 34).length > op.length * .9) { fundo = 'liso'; bg = hex(b); const seen = new Uint8Array(W * H), q = [...edge]; edge.forEach(n => seen[n] = 1); let cut = 0;
      while (q.length) { const n = q.pop(), t = dist(n); if (t >= 120) continue; if (t < 42) { d[n * 4 + 3] = 0; cut++; const i = n % W; for (const y of [i && n - 1, i < W - 1 && n + 1, n - W, n + W]) if (y !== false && y > 0 && y < W * H && !seen[y]) { seen[y] = 1; q.push(y); } } else { const a = (t - 42) / 78 * .85 + .15; for (let j = 0; j < 3; j++) d[n * 4 + j] = Math.min(255, Math.max(0, (d[n * 4 + j] - b[j] * (1 - a)) / a)); d[n * 4 + 3] = a * 255; } }
      if (cut > W * H * .985) { fundo = 'foto'; bg = null; } else x.putImageData(I, 0, 0); } }
  const px = fundo === 'foto' ? pontos(orig.getContext('2d').getImageData(0, 0, W, H).data) : pontos(d), D = achaCores(px); if (!D.length) D.push(bg || '#2f343b');
  const leg = c1 => { const L = lum(c1); let n = 0; for (const [r, g, b] of px) { const y = lum(hex([r, g, b])); if ((Math.max(y, L) + .05) / (Math.min(y, L) + .05) >= 1.9) n++; } return n >= px.length * .6; };
  let logoT = '', uma;
  if (fundo === 'foto') { const s = Math.min(W, H), q = tela(260, 260); const y = q.getContext('2d'); y.fillStyle = '#fff'; y.fillRect(0, 0, 260, 260); y.drawImage(orig, (W - s) / 2, (H - s) / 2, s, s, 0, 0, 260, 260); uma = q; }
  else { let a = W, b = H, e = 0, f = 0; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (d[(j * W + i) * 4 + 3] > 24) { a = Math.min(a, i); b = Math.min(b, j); e = Math.max(e, i + 1); f = Math.max(f, j + 1); } if (e <= a) { a = b = 0; e = W; f = H; }
    const w = e - a, h = f - b, t = tela(w, h); t.getContext('2d').drawImage(c, a, b, w, h, 0, 0, w, h); logoT = cabe(t, 45000);
    const q = tela(260, 260), y = q.getContext('2d'), z = 236 / Math.hypot(w, h); y.fillStyle = bg || (leg('#ffffff') ? '#ffffff' : '#15191e'); y.fillRect(0, 0, 260, 260); y.drawImage(t, 130 - w * z / 2, 130 - h * z / 2, w * z, h * z); uma = q; }
  return { fundo, bg, D, leg, logo: cabe(uma, 45000, true), logoT, lt: leg('#1c1f24') ? 1 : 0 }; };
// três visuais prontos a partir do que foi lido
const visuais = r => { if (!r) return PALS.slice(0, 3).map(([t, c1, c2]) => ({ t, c1, c2, forma: 'circulo' }));
  const { D, bg, fundo, leg } = r, base = D.find(c => hsv(c)[1] > .35 && hsv(c)[2] > .3) || D.find(c => hsl(c)[1] > .2 && hsl(c)[2] > .08) || D[0], [h, s] = hsl(base), cor = c1 => { const l = [...D, ...(bg ? [bg] : [])].filter(c => cont(c, c1) >= 1.9 && far(c, c1) > 90).sort((a, b) => (hsv(b)[1] * hsv(b)[2] + .01) - (hsv(a)[1] * hsv(a)[2] + .01)); return l[0] || ate(base, lum(c1) > .35 ? '#000000' : '#ffffff', c1, 3); };
  const um = (t, c1) => ({ t, c1, c2: cor(c1), forma: r.logoT && (fundo === 'nada' || c1 === bg) && leg(c1) ? 'inteira' : 'circulo' }), escuro = tom2(h, Math.min(s, .55), .13), claro = tom2(h, Math.min(s, .45), .94), out = [];
  const add = (t, c) => { if (out.length < 3 && out.every(o => far(o.c1, c) > 42)) out.push(um(t, c)); };
  if (bg) add('Fundo da logo', bg); add('Cor forte', base); add('Escuro', escuro); add('Claro', claro); D.forEach(c => add('Outra cor da logo', c)); add('Limpo', CRU.c1); return out; };

// ---------- roda de cores ----------
let hv = [0, 0, 0]; const achadas = () => ref ? ref.D : lida ? [...new Set([...(lida.bg ? [lida.bg] : []), ...lida.D])] : [];
const poe = (c, manter) => { pb[qual] = c; if (!manter) hv = hsv(c); if (qual === 'c1' && pb.forma === 'inteira' && lida?.logoT && !lida.leg(c)) pb.forma = 'circulo'; rodaPinta(); previa(); marcaVis(); };
const roda = () => `<div class="rodas"><div class="duas" role="group" aria-label="Qual cor mudar">${[['c1', 'Principal'], ['c2', 'Destaque']].map(([k, t]) => `<button data-a="rqual" data-v="${k}"><i></i>${t}</button>`).join('')}</div>
<div class="roda" tabindex="0" role="slider" aria-label="Roda de cores" aria-valuemin="0" aria-valuemax="359"><canvas width="180" height="180"></canvas>${achadas().map(c => { const [h, s] = hsv(c), a = h * Math.PI / 180; return `<button class="ach" data-a="rcor" data-v="${c}" aria-label="Cor da imagem ${c}" style="background:${c};left:${50 + Math.cos(a) * s * 47}%;top:${50 + Math.sin(a) * s * 47}%"></button>`; }).join('')}<u></u></div>
<label>Mais escura ou mais clara<input id="rd-v" type="range" min="4" max="100"></label>
${achadas().length ? `<p class="t">Cores que achei na imagem</p><div class="chips">${achadas().map(c => `<button data-a="rcor" data-v="${c}" aria-label="Usar ${c}" style="background:${c}"></button>`).join('')}</div>` : ''}
${ref || pb.logo ? '<p class="t">Toque na imagem para pegar uma cor</p><div class="gota"><canvas></canvas><b hidden></b></div>' : ''}
<div class="fbtn"><span>${ref || pb.logo ? 'Usar outra foto como referência' : 'Pegar as cores de uma foto'}</span><input id="rd-f" type="file" accept="image/*" aria-label="Foto de referência para as cores"></div>
<label class="mt">Código da cor<input id="rd-h" maxlength="7" autocapitalize="off" autocomplete="off" spellcheck="false"></label></div>`;
const rodaPinta = () => { const r = $('.roda'); if (!r || !pb) return; const c = r.querySelector('canvas'), x = c.getContext('2d'), R = 90, I = x.createImageData(180, 180), [h, s, v] = hv;
  if (c.v !== v) { c.v = v; for (let j = 0; j < 180; j++) for (let i = 0; i < 180; i++) { const a = i - R + .5, b = j - R + .5, q = Math.hypot(a, b); if (q > R) continue; const H = ((Math.atan2(b, a) * 180 / Math.PI + 360) % 360) / 60, S = Math.min(1, q / (R * .94)), n = (j * 180 + i) * 4; for (const [o, t] of [[0, 5], [1, 3], [2, 1]]) { const k = (t + H) % 6; I.data[n + o] = 255 * (v - v * S * Math.max(0, Math.min(k, 4 - k, 1))); } I.data[n + 3] = q > R - 1 ? 255 * (R - q) : 255; } x.putImageData(I, 0, 0); }
  const a = h * Math.PI / 180, u = r.querySelector('u'); u.style.cssText = `left:${50 + Math.cos(a) * s * 47}%;top:${50 + Math.sin(a) * s * 47}%;background:${pb[qual]}`; r.setAttribute('aria-valuenow', Math.round(h) % 360); r.setAttribute('aria-valuetext', pb[qual]);
  document.querySelectorAll('.rodas .duas button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === qual); b.firstChild.style.background = pb[b.dataset.v]; }); $('#rd-v').value = Math.round(v * 100); if (document.activeElement?.id !== 'rd-h') $('#rd-h').value = pb[qual]; };
const rodaMonta = async () => { if (!$('.roda')) return; hv = hsv(pb[qual]); rodaPinta(); const c = $('.gota canvas'), src = ref?.src || pb.logoT || pb.logo; if (!c || !src) return; try { const im = await abre(src), k = Math.min(1, 640 / Math.max(im.naturalWidth, im.naturalHeight)); if (!c.isConnected) return; c.width = im.naturalWidth * k; c.height = im.naturalHeight * k; c.getContext('2d', { willReadFrequently: true }).drawImage(im, 0, 0, c.width, c.height); } catch {} };
const rodaNova = () => { const o = $('.rodas'); if (o) { o.outerHTML = roda(); rodaMonta(); } };
const naRoda = e => { const r = $('.roda').getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; hv = [(Math.atan2(y, x) * 180 / Math.PI + 360) % 360, Math.min(1, Math.hypot(x, y) / (r.width * .47)), hv[2] < .12 ? .7 : hv[2]]; poe(deHsv(...hv), true); };
const naGota = e => { const c = $('.gota canvas'), b = $('.gota b'), r = c.getBoundingClientRect(), X = Math.round((e.clientX - r.left) / r.width * c.width), Y = Math.round((e.clientY - r.top) / r.height * c.height); if (X < 0 || Y < 0 || X >= c.width || Y >= c.height) return; const d = c.getContext('2d').getImageData(Math.max(0, X - 1), Math.max(0, Y - 1), 3, 3).data, s = [0, 0, 0]; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 120) { n++; for (let j = 0; j < 3; j++) s[j] += d[i + j]; } if (!n) return; const q = hex(s.map(v => v / n)); b.hidden = false; b.style.cssText = `left:${e.clientX - r.left + c.offsetLeft}px;top:${e.clientY - r.top + c.offsetTop}px;background:${q}`; poe(q); };
let gesto = null;
document.addEventListener('pointerdown', e => { if (!pb) return; const t = e.target;
  if (t.closest('.roda') && !t.closest('.ach')) { gesto = naRoda; e.preventDefault(); $('.roda').focus({ preventScroll: true }); naRoda(e); } else if (t.closest('.gota')) { gesto = naGota; e.preventDefault(); naGota(e); } });
document.addEventListener('pointermove', e => { if (gesto) gesto(e); }); for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, () => { if (gesto === naGota) { const b = $('.gota b'); setTimeout(() => { if (b) b.hidden = true; }, 500); } if (gesto) guarda(); gesto = null; });
document.addEventListener('keydown', e => { if (!pb || !e.target.classList?.contains('roda')) return; const m = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, .05], ArrowDown: [0, -.05] }[e.key]; if (!m) return; e.preventDefault(); hv = [(hv[0] + m[0] + 360) % 360, Math.min(1, Math.max(0, hv[1] + m[1])), hv[2]]; poe(deHsv(...hv), true); });

// ---------- capa: arrastar e pinça ----------
const quadro = () => `<div class="corte"><img alt="" src="${corte.im.src}"><div class="cima"><div class="brand">${logo(pb)}${nome({ ...pb, n: pb.n.trim() || 'Nome' })}</div></div></div><label class="mt">Aproximar<input id="ct-z" type="range" min="100" max="400" value="${Math.round(corte.z * 100)}" aria-label="Aproximar a foto"></label><p class="t">Arraste a foto para posicionar. Com dois dedos, aproxima.</p>`;
const encaixa = () => { const f = $('.corte'); if (!f || !corte) return; const w = f.clientWidth, h = f.clientHeight, { im } = corte, b = Math.max(w / im.naturalWidth, h / im.naturalHeight) * corte.z, iw = im.naturalWidth * b, ih = im.naturalHeight * b; corte.x = Math.min(1 - w / iw / 2, Math.max(w / iw / 2, corte.x)); corte.y = Math.min(1 - h / ih / 2, Math.max(h / ih / 2, corte.y)); corte.r = [w / iw, h / ih]; corte.w = iw; corte.h = ih; f.firstChild.style.cssText = `width:${iw}px;height:${ih}px;left:${w / 2 - corte.x * iw}px;top:${h / 2 - corte.y * ih}px`; };
const recorta = () => { if (!corte?.r || !pb) return; const { im, x, y, r } = corte, W = im.naturalWidth, H = im.naturalHeight, c = tela(1140, 600); c.getContext('2d').drawImage(im, (x - r[0] / 2) * W, (y - r[1] / 2) * H, r[0] * W, r[1] * H, 0, 0, 1140, 600); pb.capa = cabe(c, 150000, true); pb.pos = 50; previa(); guarda(); };
const dedos = new Map(); let pz0 = null;
document.addEventListener('pointerdown', e => { if (!corte || !e.target.closest('.corte')) return; e.preventDefault(); dedos.set(e.pointerId, [e.clientX, e.clientY]); pz0 = null; });
document.addEventListener('pointermove', e => { const a = dedos.get(e.pointerId); if (!a || !corte) return; if (dedos.size === 1) { corte.x -= (e.clientX - a[0]) / corte.w; corte.y -= (e.clientY - a[1]) / corte.h; } dedos.set(e.pointerId, [e.clientX, e.clientY]);
  if (dedos.size === 2) { const [p, q] = [...dedos.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); pz0 ||= { d, z: corte.z }; corte.z = Math.min(4, Math.max(1, pz0.z * d / pz0.d)); $('#ct-z').value = corte.z * 100; } encaixa(); });
for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, e => { if (dedos.delete(e.pointerId)) { pz0 = null; if (!dedos.size) recorta(); } });
addEventListener('resize', () => encaixa());

// ---------- cadastro ----------
// perfil > nome > logo > visual > capa. Fica guardado no aparelho até terminar: o iPhone pode recarregar a página ao abrir as fotos
const guarda = () => { if (!cad || !pb) return; try { localStorage.setItem('cad:' + ig, JSON.stringify({ cad, pb })); } catch {} };
const comeca = m => { lida = corte = ref = null; qual = 'c1'; pb = m || { ...CRU, t: '' }; cad = 1; if (!m) try { const j = JSON.parse(localStorage.getItem('cad:' + ig)); if (j?.pb) { pb = { ...cleanB(j.pb), t: TIPOS[j.pb.t] ? j.pb.t : '' }; cad = pb.t ? Math.min(5, Math.max(1, +j.cad || 1)) : 1; if (cad > 2 && pb.logo) releia(); } } catch {} };
const releia = async () => { const p = pb; try { const r = lerLogo(await abre(p.logoT || p.logo)); if (pb !== p) return; lida = p.logoT ? { ...r, logo: p.logo, logoT: p.logoT } : r; if (cad === 4) cadDraw(); else rodaNova(); } catch {} };
const mini = (m, v, on) => `<button class="mini" data-a="cvis" data-v="${v}" aria-pressed="${on}" style="${Object.entries(cores(m)).map(([k, x]) => `${k}:${x}`).join(';')}"><span class="mh">${logo({ ...m, capa: '' })}<b>${esc(m.n)}</b></span><span class="mb"><i class="a">Próximo</i><i>Depois</i></span><em>${esc(m.vt)}</em></button>`;
const minis = () => visuais(lida).map((v, i) => mini({ ...pb, ...v, n: pb.n.trim() || 'Nome', vt: v.t }, i, pb.c1 === v.c1 && pb.c2 === v.c2)).join('');
const marcaVis = () => { const l = visuais(lida); document.querySelectorAll('.mini').forEach((b, i) => l[i] && b.setAttribute('aria-pressed', pb.c1 === l[i].c1 && pb.c2 === l[i].c2)); document.querySelectorAll('.pals button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === pb.c1 + '|' + pb.c2)); };
const tipos = () => Object.entries(TIPOS).map(([k, t]) => `<button data-a="ctipo" data-v="${k}" aria-pressed="${pb.t === k}"><b>${t.t}</b><span>${t.d}</span></button>`).join('');
const palavras = () => pb.t !== 'outro' ? '' : `<div class="suas"><label>Como você chama cada compromisso?<input id="pb-va" maxlength="24" value="${esc(pb.va)}" placeholder="Ex.: ensaio, gravação, encontro" autocapitalize="off"></label><label>Quem canta? (opcional)<input id="pb-vq" maxlength="24" value="${esc(pb.vq)}" placeholder="Ex.: cantor, intérprete" autocapitalize="off"></label></div>`;
const cadView = () => { const pri = (a, t) => `<button class="pri g" data-a="${a}">${t}</button>`, t = TIPOS[pb.t], um = [
    () => ['Para quem é este app?', 'As palavras do app mudam conforme a resposta.', `<div class="tipos">${tipos()}</div>${palavras()}`, pb.t === 'outro' ? pri('cvai', 'Continuar') : ''],
    () => ['Qual é o nome?', '', `<label>${t.nome}<input id="pb-n" maxlength="32" value="${esc(pb.n)}" autocomplete="off" enterkeyhint="next"></label>`, pri('cvai', 'Continuar')],
    () => ['Agora, a logo', 'Pode ser qualquer imagem, de qualquer tamanho. O app lê as cores dela.', `${pb.logo ? `<div class="vlogo"><img src="${pb.logo}" alt="Logo escolhida"></div>` : ''}<div class="fbtn grande"><span>${pb.logo ? 'Trocar a logo' : 'Escolher a logo'}</span><input id="pb-logo" type="file" accept="image/*" aria-label="Escolher a logo"></div>`, pb.logo ? pri('cvai', 'Continuar') : '<button class="g" data-a="cvai">Continuar sem logo</button>'],
    () => ['Escolha o visual', lida ? 'Montei três com as cores da sua logo.' : 'Escolha um para começar. Dá para mudar depois.', `<div class="minis">${minis()}</div><details class="amao"><summary>Escolher as cores à mão</summary>${roda()}</details>`, pri('cvai', 'Continuar')],
    () => ['Quer uma foto de capa?', 'Ela fica no topo do app. É opcional: sem foto, ficam as cores que você escolheu.', `${corte ? quadro() : pb.capa ? `<div class="previa solto" inert>${topoPers()}</div>` : ''}<div class="fbtn grande"><span>${pb.capa ? 'Trocar a foto' : 'Escolher a foto'}</span><input id="pb-capa" type="file" accept="image/*" aria-label="Escolher a foto de capa"></div>${pb.capa ? '<button class="del plain" data-a="pbtira" data-v="capa">Tirar a foto</button>' : ''}`, pri('cfim', pb.capa ? 'Abrir o app' : 'Abrir o app sem capa')]][cad - 1]();
  return `<div class="cad"><div class="in"><div class="row nw ctop"><button class="back" data-a="cvolta" aria-label="Voltar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg></button><div class="prog" role="img" aria-label="Passo ${cad} de 5">${[1, 2, 3, 4, 5].map(n => `<i class="${n <= cad ? 'on' : ''}"></i>`).join('')}</div></div><h1>${um[0]}</h1>${um[1] ? `<p class="sub">${um[1]}</p>` : ''}${um[2]}</div>${um[3] ? `<div class="dock"><div class="in row">${um[3]}</div></div>` : ''}</div>`; };
const cadDraw = () => { const ab = $('.amao')?.open; app.innerHTML = cadView(); pinta(); if (ab && $('.amao')) $('.amao').open = true; rodaMonta(); encaixa(); };
const cadVai = n => { if (cad === 4 && n !== 4) ref = null; cad = n; guarda(); cadDraw(); scrollTo(0, 0); if (n === 2) $('#pb-n')?.focus(); };

// ---------- personalizar ----------
const sujo = () => !!pb && !cad && JSON.stringify(pb) !== JSON.stringify(marcaDe(ig));
const foto = (id, t) => `<div class="fbtn g"><span>${t}</span><input id="${id}" type="file" accept="image/*" aria-label="${t}"></div>`;
const blocoLogo = () => `<div class="row nw">${foto('pb-logo', pb.logo ? 'Trocar logo' : 'Escolher logo')}${pb.logo ? '<button class="del" data-a="pbtira" data-v="logo">Tirar</button>' : ''}</div>${pb.logo ? `<div class="sg row nw">${[['circulo', 'No círculo'], ['inteira', 'Solta']].map(([k, t]) => `<button class="g" data-a="pbforma" data-v="${k}" aria-pressed="${pb.forma === k}">${t}</button>`).join('')}</div>` : ''}`;
const blocoCapa = () => `${corte ? quadro() : ''}<div class="row nw">${foto('pb-capa', pb.capa ? 'Trocar foto' : 'Escolher foto')}${pb.capa ? '<button class="del" data-a="pbtira" data-v="capa">Tirar</button>' : ''}</div>`;
const blocoCores = () => `${lida ? `<p>Prontos, com as cores da logo</p><div class="minis">${minis()}</div>` : ''}<details class="amao"><summary>Escolher as cores à mão</summary>${roda()}</details><details class="amao"><summary>Combinações prontas</summary><div class="pals">${PALS.map(([t, a, b]) => `<button data-a="pbpal" data-v="${a}|${b}" aria-pressed="${pb.c1 === a && pb.c2 === b}"><i style="background:linear-gradient(90deg,${a} 62%,${b} 62%)"></i>${t}</button>`).join('')}</div></details>`;
const coresNova = () => { const e = $('#pb-c'); if (!e) return; const o = [...e.querySelectorAll('details')].map(d => d.open); e.innerHTML = blocoCores(); e.querySelectorAll('details').forEach((d, i) => d.open = o[i]); rodaMonta(); };
const pers = () => { if (!pb) { pb = marcaDe(ig); lida = corte = ref = null; qual = 'c1'; if (pb.logo) releiaP(); }
  return `<div class="previa" inert>${topoPers()}</div><main class="in song pers"><h2>Personalizar</h2><p class="meta">O topo mostra como fica. Só muda para o grupo depois de salvar.</p>
<section><h3>Perfil</h3><label>Tipo<select id="pb-t">${Object.entries(TIPOS).map(([k, t]) => `<option value="${k}" ${pb.t === k ? 'selected' : ''}>${t.t}</option>`).join('')}</select></label><div id="pb-w">${palavras()}</div></section>
<section><h3>Nome</h3><label><span id="pb-nl">${TIPOS[pb.t].nome}</span><input id="pb-n" maxlength="32" value="${esc(pb.n)}"></label><label>Linha pequena em cima (opcional)<input id="pb-s" maxlength="24" value="${esc(pb.s)}"></label></section>
<section><h3>Logo</h3><div id="pb-l">${blocoLogo()}</div></section><section><h3>Capa</h3><p>Foto no fundo do topo da tela inicial. Sem foto, fica a cor principal.</p><div id="pb-k">${blocoCapa()}</div></section>
<section><h3>Cores</h3><div id="pb-c">${blocoCores()}</div></section>${ig === 'agape' ? '' : '<button class="plain" data-a="refaz">Refazer o cadastro do começo</button>'}</main><div class="dock"><div class="in row"><button data-a="persoff">Descartar</button><button class="pri" data-a="persok">Salvar</button></div></div>`; };
const releiaP = async () => { const p = pb; try { const r = lerLogo(await abre(p.logoT || p.logo)); if (pb === p) { lida = { ...r, logo: p.logo, logoT: p.logoT, lt: p.lt }; coresNova(); } } catch {} };
const topoPers = () => { const n = pb.n; if (!n.trim()) pb.n = marcaDe(ig).n || 'Nome'; const h = `<header ${topoAttr(false)}><div class="in"><div class="brand">${marcaTopo()}</div>${seg([['', cap(plural(P.a))], ['banco', 'Banco']], '', 'x')}</div></header>`; pb.n = n; return h; };
const previa = () => { pinta(); const p = $('.previa'); if (p) p.innerHTML = topoPers(); };
document.addEventListener('input', e => { if (!pb) return; const i = e.target.id, v = e.target.value;
  if (i === 'pb-n') pb.n = v; else if (i === 'pb-s') pb.s = v; else if (i === 'pb-va') pb.va = v; else if (i === 'pb-vq') pb.vq = v; else if (i === 'pb-t') { pb.t = v; $('#pb-w').innerHTML = palavras(); $('#pb-nl').textContent = TIPOS[v].nome; }
  else if (i === 'rd-v') { hv[2] = v / 100; poe(deHsv(...hv), true); return; } else if (i === 'rd-h') { const h = '#' + v.trim().replace('#', '').toLowerCase(); if (HEX.test(h)) poe(h); return; } else if (i === 'ct-z') { corte.z = v / 100; encaixa(); return; } else return; previa(); guarda(); });
document.addEventListener('keydown', e => { if (e.target.id === 'pb-n' && e.key === 'Enter' && cad === 2) act.cvai(); });
document.addEventListener('change', async e => { const i = e.target.id, f = e.target.files?.[0], p = pb; if (i === 'ct-z') return recorta(); if (!p || !f || !['pb-logo', 'pb-capa', 'rd-f'].includes(i)) return; const u = URL.createObjectURL(f);
  try { const im = await abre(u); if (pb !== p) return;
    if (i === 'rd-f') { const k = Math.min(1, 640 / Math.max(im.naturalWidth, im.naturalHeight)), c = tela(im.naturalWidth * k, im.naturalHeight * k), x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height); ref = { D: achaCores(pontos(x.getImageData(0, 0, c.width, c.height).data)), src: c.toDataURL('image/jpeg', .9) }; rodaNova(); return; }
    if (i === 'pb-logo') { lida = lerLogo(im); ref = null; const v = visuais(lida)[0]; Object.assign(pb, { logo: lida.logo, logoT: lida.logoT, lt: lida.lt }); if (cad) { Object.assign(pb, { c1: v.c1, c2: v.c2, forma: v.forma }); return cadVai(4); } pb.forma = lida.logoT && lida.leg(pb.c1) && (lida.fundo === 'nada' || far(lida.bg, pb.c1) < 12) ? 'inteira' : 'circulo'; $('#pb-l').innerHTML = blocoLogo(); coresNova(); previa(); return; }
    // foto grande demais trava o celular ao arrastar: trabalha com uma cópia de até 1800
    const k = Math.min(1, 1800 / Math.max(im.naturalWidth, im.naturalHeight)); let m = im; if (k < 1) { const c = tela(im.naturalWidth * k, im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); m = await abre(c.toDataURL('image/jpeg', .9)); } else m = await abre(await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(f); })); if (pb !== p) return;
    corte = { im: m, x: .5, y: .5, z: 1 }; if (cad) cadDraw(); else $('#pb-k').innerHTML = blocoCapa(); encaixa(); recorta(); if (cad) cadDraw();
  } catch { toast('Não consegui abrir essa imagem. Tente outra'); } finally { URL.revokeObjectURL(u); e.target.value = ''; } });

const sai = () => { pb = lida = corte = ref = null; cad = 0; go(''); render(); scrollTo(0, 0); };
const gravaMarca = async b => { const i = ig, d = cleanB({ ...pb, n: pb.n.trim() || marcaDe(i).n, s: pb.s.trim(), va: pb.va.trim(), vq: pb.vq.trim() }); b.disabled = true; try { await raiz.doc('marca/' + i).set(d); marcas.set(i, d); return ig === i; } catch { b.disabled = false; toast(NOPE); return false; } };
Object.assign(act, {
  conta: b => { if (menu.b === b && !$('#mn').hidden) return menu.off(); menu(b, [...(boss() ? [['pers', '', 'Personalizar o app', false]] : []), ['sair', '', 'Sair', false]], `<p>${boss() ? 'Editor' : 'Grupo'}</p>`); },
  vercomo: () => { menu.off(); ed = !ed; render(); toast(ed ? 'Você está vendo como editor' : 'Assim o grupo vê o app'); },
  igok: b => troca(b.dataset.v),
  ctipo: b => { pb.t = b.dataset.v; if (pb.t !== 'outro') { if (!pb.s || pb.s === TIPOS.igreja.s) pb.s = TIPOS[pb.t].s || ''; return cadVai(2); } if (pb.s === TIPOS.igreja.s) pb.s = ''; guarda(); cadDraw(); $('#pb-va').focus(); },
  cvai: () => { if (cad === 1 && !pb.va.trim()) return toast('Escreva como você chama cada compromisso'); if (cad === 2 && !pb.n.trim()) return toast('Escreva o nome'); cadVai(cad + 1); },
  cvolta: () => { if (cad > 1) return cadVai(cad - 1); if (marcas.has(ig)) return sai(); troca(''); },
  cvis: b => { const v = visuais(lida)[+b.dataset.v]; Object.assign(pb, { c1: v.c1, c2: v.c2, forma: v.forma }); hv = hsv(pb[qual]); rodaPinta(); marcaVis(); previa(); guarda(); if ($('#pb-l')) $('#pb-l').innerHTML = blocoLogo(); },
  cfim: async b => { const i = ig; if (await gravaMarca(b)) { try { localStorage.removeItem('cad:' + i); } catch {} sai(); toast('Pronto, o app é seu'); } },
  refaz: () => { comeca(marcaDe(ig)); if (pb.logo) releia(); go(''); cadDraw(); scrollTo(0, 0); },
  rqual: b => { qual = b.dataset.v; hv = hsv(pb[qual]); rodaPinta(); }, rcor: b => { poe(b.dataset.v); guarda(); },
  pers: () => { menu.off(); go('personalizar'); scrollTo(0, 0); },
  pbpal: b => { [pb.c1, pb.c2] = b.dataset.v.split('|'); poe(pb[qual]); poe(pb.c1 && pb[qual]); if (pb.forma === 'inteira' && lida?.logoT && !lida.leg(pb.c1)) { pb.forma = 'circulo'; previa(); } $('#pb-l').innerHTML = blocoLogo(); },
  pbforma: b => { pb.forma = b.dataset.v; $('#pb-l').innerHTML = blocoLogo(); previa(); },
  pbtira: b => { if (b.dataset.v === 'logo') { pb.logo = pb.logoT = ''; lida = ref = null; $('#pb-l').innerHTML = blocoLogo(); coresNova(); } else { pb.capa = ''; corte = null; if (cad) { guarda(); return cadDraw(); } $('#pb-k').innerHTML = blocoCapa(); } previa(); },
  persoff: () => sujo() ? ask('Descartar as mudanças?', 'O app volta a ficar como estava.', 'persoffok', 'Descartar') : sai(),
  persoffok: () => { shut(); sai(); },
  persok: async b => { if (pb.t === 'outro' && !pb.va.trim()) return toast('Escreva como você chama cada compromisso'); if (await gravaMarca(b)) { sai(); toast('App personalizado'); } },
});
for (const a of ['pers', 'pbpal', 'pbforma', 'pbtira', 'persok', 'refaz', 'cfim']) ONLY.add(a);
// chamado no começo do render: devolve true quando a tela é dos perfis, e não do app
const telaPerfil = () => { const pz = hash() === 'personalizar'; if (!pz && !cad) pb = null; pinta();
  if (!ig) { app.innerHTML = escolha(); return true; } if (!marcasOk && !semBanco) { app.innerHTML = '<p class="in">Abrindo…</p>'; return true; }
  if (hash() === 'importar') { cad = 0; app.innerHTML = ''; return true; } // a tela de trazer os dados (nuvem.js) fica por cima; o cadastro inicial espera
  if (!cad && marcasOk && !marcas.has(ig)) { if (hash()) location.hash = ''; comeca(); cadDraw(); return true; } if (cad) { if (!$('.cad')) cadDraw(); return true; }
  if (pz && !boss()) { go(''); return true; } if (pz && !draft && !form) { if (!pb || !$('.pers')) { app.innerHTML = pers(); pinta(); rodaMonta(); } return true; } return false; };

// ---------- banco de cada perfil ----------
// mesma interface do banco, presa à pasta do perfil; fechada, não entrega mais nada do que ainda estava chegando
const daIgreja = (base, i) => { const p = ''; let on = true; const offs = []; return { doc: x => base.doc(p + x), collection: x => ({ onSnapshot: (ok, no) => { const u = base.collection(p + x).onSnapshot(s => { if (on) ok(s); }, e => { if (on) no?.(e); }); offs.push(u); } }), fecha: () => { on = false; offs.forEach(u => typeof u === 'function' && u()); } }; };
const troca = i => { stop(); act.mute(); shut(); db?.fecha?.(); db = null; vez++; ig = i; ed = true; pb = lida = corte = ref = null; cad = 0; ctx = gr = kp = null; songs = []; cults = []; mins = []; mats = new Map(); grade = { v: [], off: {} }; cultsOk = tidied = bank = sorting = false; swap = q = ''; state = 'load';
  try { i ? localStorage.setItem('igreja', i) : localStorage.removeItem('igreja'); } catch {} prefs(); if (hash()) location.hash = ''; render(); scrollTo(0, 0); if (i) liga(); };
const abreRaiz = async () => { raiz ||= await window.claude?.use?.('db') ?? null; if (!raiz) { semBanco = true; if (!ig) render(); return null; } semBanco = false; if (!abreRaiz.on) { abreRaiz.on = true; raiz.collection('marca').onSnapshot(s => { if (!s.docs.length && s.metadata?.fromCache) return; const um = !marcasOk; marcasOk = true; marcas = new Map([['agape', MARCA0], ...s.docs.map(x => [x.id, clone(x.data())])]); if (um || !pb && !draft && !form && document.activeElement?.id !== 'q') render(); }, () => { if (!marcasOk) { semBanco = true; render(); } }); } return raiz; };

// ---------- início ----------
const start = async d => {
  ig = 'agape'; if (!IGS.includes(ig)) ig = ''; prefs();
  if (d?.draft) { draft = d.draft; draft.vs ||= {}; dv = d.dv || ''; dh = d.dh || hash(); pend = d.pend || null; added = new Map(d.added || []); isNew = d.isNew; hist = d.hist || []; } if (d?.form) { form = d.form; pend = d.pend || null; }
  render(); if (ig) liga(); else abreRaiz().catch(() => {});
};
const liga = async () => { const t = ++vez;
  const late = setTimeout(() => { if (t === vez && state === 'load') { state = 'off'; if (!draft && !form) render(); } }, 15000);
  const fail = () => { clearTimeout(late); if (t === vez && state !== 'ok') { state = 'off'; if (!draft && !form) render(); } };
  try {
    const r = await abreRaiz(); if (t !== vez) return clearTimeout(late); if (!r) return fail(); db = daIgreja(r, ig);
    voltaBusca();
    const rec = window.LOUVOR?.recebe?.(); // cifra vinda do favorito "Enviar para o app"
    if (rec === 'grupo') toast('Para receber a cifra, saia e entre com a senha de editor');
    else if (rec) { form = { title: rec.t, artist: rec.a, raw: rec.x }; if (rec.t && M.parse(rec.x).length) { act.formok(); if (rec.few) toast('Veio pouca cifra: o site só mostrou parte da música'); } else { render(); toast(rec.x ? 'Complete o que faltou e continue' : 'Não achei a cifra nessa página. Copie e cole aqui'); } }
    db.collection('cultos').onSnapshot(snap => {
      if (!snap.docs.length && snap.metadata?.fromCache) return;
      cultsOk = true; grade = cleanG(clone(snap.docs.find(x => x.id === 'grade')?.data() || {})); cults = snap.docs.filter(x => x.id !== 'grade').map(x => cleanC({ ...clone(x.data()), id: x.id })); if (!draft && !form && document.activeElement?.id !== 'q') render();
    }, fail);
    db.collection('ministros').onSnapshot(snap => { if (!snap.docs.length && snap.metadata?.fromCache) return; mins = snap.docs.map(x => ({ id: x.id, n: String(x.data().n || '') })).filter(m => m.n).sort(byName); if (!draft && !form && document.activeElement?.id !== 'q') render(); }, () => {});
    db.collection('instrumentos').onSnapshot(snap => { if (!snap.docs.length && snap.metadata?.fromCache) return; const o = Object.fromEntries(snap.docs.map(x => [x.id, x.data()]).filter(([k, x]) => /^i-/.test(k) && x?.n).map(([k, x]) => [k, { n: String(x.n), c: +!!x.c, t: +!!x.t, p: +!!x.p, o: +x.o || 0 }]));
      if (draft && pref.insx?.[pref.inst] && !o[pref.inst]) o[pref.inst] = pref.insx[pref.inst]; /* apagado por outra pessoa no meio de uma edição: a aba fica até sair, para nada cair na Geral */ const off = Object.fromEntries(Object.keys(INST).filter(k => snap.docs.find(x => x.id === 'padrao')?.data()?.off?.[k] && !(draft && k === pref.inst)).map(k => [k, 1])); if (JSON.stringify([o, off]) === JSON.stringify([pref.insx || {}, pref.insoff || {}])) return; pref.insx = o; pref.insoff = off; if (/^i-/.test(pref.inst) && !o[pref.inst] || off[pref.inst]) pref.inst = ''; keep(); if (!draft && !form && document.activeElement?.id !== 'q') render(); }, () => {});
    db.collection('materiais').onSnapshot(snap => { if (!snap.docs.length && snap.metadata?.fromCache) return; mats = new Map(snap.docs.map(x => [x.id, cleanM(clone(x.data()))])); if (onAp()) render(); }, () => {});
    db.collection('songs').onSnapshot(snap => {
      if (!snap.docs.length && snap.metadata?.fromCache) return;
      clearTimeout(late); state = 'ok';
      songs = snap.docs.map(x => clean({ ...clone(x.data()), id: x.id })).sort((a, b) => a.title.localeCompare(b.title, 'pt')); setTimeout(tidyOld, 1500);
      if (draft || form) return;
      const s = document.activeElement?.id === 'q'; if (s) $('.songs').innerHTML = rows(); else render();
    }, fail);
  } catch { fail(); }
};
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ ig, added: [...added], dv, dh, pend, draft, isNew, hist: hist.slice(-10), form }));
hot?.ready ? hot.ready(start) : start(hot?.data);
}
