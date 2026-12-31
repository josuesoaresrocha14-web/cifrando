// Desenho dos acordes: notas a partir do nome; no violão, formas conhecidas primeiro e busca automática para o resto.
const Chords = (() => {
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, mod = n => (n % 12 + 12) % 12, pc = s => mod(PC[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0));
  const LET = 'CDEFGAB';
  // iv: intervalos do acorde (sem inversão), na ordem do teclado; opt: notas que podem faltar no violão
  const read = name => {
    const m = /^([A-G][#b]?)(.*?)(?:\/([A-G][#b]?))?$/.exec(name); if (!m) return null;
    const x = m[2].replace(/[()\/\s,]/g, ' ').trim(), has = new Set(), T = x.match(/maj|7M|M7|7\+(?!\d)|min|m(?!aj)|M|dim|aug|sus|add|alt|º|°|ø|[#b+-]?(?:13|11|10|[2-9])[+-]?(?!\d)|[#b+-]?(?:13|11|[2-9])|[+-]/g) || [];
    let third = 4, fifth = 7, sev = null, dim = false, sus = false; const ext = {};
    T.forEach((t, i) => {
      if (/^(maj|7M|M7|M|7\+)$/.test(t)) { if (t !== 'M' || i) sev = 11; if (t === 'maj') { sev = /\d/.test(T[i + 1] || '') ? 11 : null; has.add('maj'); } return; }
      if (t === 'm' || t === 'min' || t === '-' && !i) { third = 3; return; }
      if (t === 'dim' || t === 'º' || t === '°') { third = 3; fifth = 6; dim = true; return; }
      if (t === 'ø') { third = 3; fifth = 6; sev = 10; return; }
      if (t === 'aug' || t === '+') { fifth = 8; return; }
      if (t === 'sus') { sus = true; return; }
      if (t === 'add') return;
      if (t === 'alt') { sev = 10; fifth = 8; ext[9] = 13; return; }
      const d = +t.match(/\d+/)[0], a = /[#+]/.test(t) ? 1 : /[b-]/.test(t) ? -1 : 0;
      if (d === 5) { if (a) fifth = 7 + a; else if (T.length === 1) third = null; }
      else if (d === 7) sev = sev ?? (has.has('maj') ? 11 : 10);
      else if (d === 4) { if (a) ext[11] = 17 + a; else ext[4] = 5; }
      else if (d === 2) { if (sus) ext[4] = 2; else ext[9] = 14; }
      else if (d === 6) ext[6] = 9 + a;
      else if (d === 9) ext[9] = 14 + a; else if (d === 11) ext[11] = 17 + a; else if (d === 13) ext[13] = 21 + a;
      else if (d === 3) third = 4 + a; });
    if (dim && sev == null) sev = 9; if (sus && ext[4] == null) ext[4] = 5; if (ext[4] != null) third = null;
    const iv = [0, ext[4] ?? third, fifth, ext[6], sev, ext[9], ext[11], ext[13]].filter(v => v != null), root = pc(m[1]), opt = new Set();
    if (iv.length > 3 && fifth === 7) opt.add(7); if (iv.length > 5) { if (ext[13] != null) opt.add(mod(ext[11] ?? 5)), opt.add(mod(ext[9] ?? 2)); else if (ext[11] != null) opt.add(mod(ext[9] ?? 2)); }
    if (ext[11] === 17 && third === 4) opt.add(4);
    return { name, r: m[1], root, iv, opt, bass: m[3] ? pc(m[3]) : root, bn: m[3] || m[1], loose: ext[9] === 14 && sev == null && ext[6] == null && third === 4 };
  };
  // nome da nota pela função dela no acorde: a terça de D é F#, a de Db é F
  const DEG = { 0: 0, 1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 4, 7: 4, 8: 4, 9: 5, 10: 6, 11: 6 };
  const label = (c, p) => { const i = mod(p - c.root); if (p === c.bass && !c.iv.some(v => mod(v) === i)) return c.bn; const v = c.iv.find(v => mod(v) === i) ?? i;
    let d = DEG[i]; if (v === 13 || v === 15) d = 1; else if (v === 18) d = 3; else if (v === 20) d = 5; else if (i === 9 && c.iv.includes(6) && v === 9 && c.iv.includes(3)) d = 6; else if (i === 6) d = 4;
    const L = LET[(LET.indexOf(c.r[0]) + d) % 7], k = mod(p - PC[L]), a = k > 6 ? k - 12 : k; return Math.abs(a) < 2 ? L + (a === 1 ? '#' : a === -1 ? 'b' : '') : (c.r[1] === 'b' ? ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'] : ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])[mod(p)]; };
  const TUN = [40, 45, 50, 55, 59, 64], pcOf = (s, f) => mod(TUN[s] + f), hx = s => [...s].map(c => c === 'x' ? -1 : parseInt(c, 36));
  // abertas (posição fixa) e móveis (casa 0 = casa da fundamental)
  const OPEN = 'x32010 x32310 x32000 x32030 x33010 xx0232 xx0212 xx0222 xx0231 xx0211 xx0233 xx0230 022100 022000 020100 022030 021100 022200 020200 022102 x02220 x02210 x02020 x02010 x02120 x02230 x02030 x02200 320003 320001 320002 320203 3x0013 133211 xx3210 xx3213 x21202 x20202 032010 332010 2x0232 x20003 x42220 4x2400 x03211 302210 x00232 x24400 xx0221 xx0210 x02423 x02413 020102 020002'.split(' ').map(hx);
  const MOVE = ['022100', '022000', '020100', '020000', '0x110x', '022200', '020200', 'x02220', 'x02210', 'x02020', 'x02010', 'x02120', 'x02230', 'x02030', '0x112x', '0x012x', '0x011x'].map(hx).concat([
    [-9, 0, -1, 0, 0, 0], [-9, 0, -2, 0, 0, 0], [-9, 0, -1, 1, 0, -9], [-9, 0, 1, -1, 1, -9], [-9, 0, 1, 0, 1, -9], [0, -9, -1, 1, 0, -9], [0, -9, -1, 0, 0, -9], [-9, 0, -1, -1, 0, 0], [-9, 0, -1, 0, -1, -9], [-9, 0, -1, 0, 1, -9], [-9, 0, -1, -2, -2, -9], [-9, 0, 2, 2, 0, 0], [-9, 0, 2, 1, 2, 0], [0, 2, 2, -9, -9, -9], [-9, 0, 2, 2, -9, -9], [0, -9, 0, 0, -1, -9]].map(v => v.map(f => f === -9 ? null : f))).map(v => v.map(f => f === -1 && v.includes(0) && v[0] !== null && v[1] === -1 ? null : f));
  const MV = MOVE.map(v => v.includes(null) ? v : v.map(f => f < 0 ? null : f)); // null = corda que não toca
  // dedos: uma pestana conta como um; não pode ter corda solta debaixo dela
  const hand = v => { const f = v.filter(x => x > 0); if (!f.length) return { n: 0 }; const lo = Math.min(...f), at = v.map((x, i) => x === lo ? i : -1).filter(i => i >= 0), a = at[0], z = at.at(-1);
    if (at.length > 1 && v.slice(a, z + 1).every(x => x >= lo || x < 0) && !v.slice(a).includes(0)) return { n: 1 + f.filter(x => x > lo).length, bar: [a, z, lo] }; const hi = v[5]; let k = 0; if (hi > lo) for (let i = 5; i >= 0 && v[i] === hi; i--) k++; return { n: f.length - (k > 2 ? k - 1 : 0) }; }; // três cordas finas na mesma casa: um dedo deitado
  const fits = (v, c) => { const on = v.map((f, s) => f < 0 ? -1 : pcOf(s, f)).filter(p => p >= 0), all = new Set(c.iv.map(i => mod(i + c.root))); if (on.length < 3 || on[0] !== c.bass) return false; if (on.some((p, i) => !all.has(p) && !(p === c.bass && !i))) return false;
    const got = new Set(on); return [...all].every(p => got.has(p) || c.opt.has(mod(p - c.root)) || c.loose && mod(p - c.root) === 4 && v.known); };
  const cost = v => { const f = v.filter(x => x > 0), lo = f.length ? Math.min(...f) : 0, hi = f.length ? Math.max(...f) : 0, h = hand(v), n = v.filter(x => x >= 0).length, a = v.findIndex(x => x >= 0), z = 5 - [...v].reverse().findIndex(x => x >= 0), hole = v.slice(a, z + 1).filter(x => x < 0).length;
    return (hi > 3 ? lo * .9 : 0) + (hi - lo) * 1.2 + h.n * .8 + hole * 1.6 + (5 - z) * .9 - n * .9 - v.filter(x => x === 0).length * .35 + (h.n > 4 ? 99 : 0) + (hi - lo > 3 ? 99 : 0) + (hi > 4 && v.includes(0) ? 3 : 0); };
  const memo = new Map();
  const guitar = name => {
    if (memo.has(name)) return memo.get(name); const c = read(name); if (!c) return null; let best = null, top = 1e9;
    const take = (v, k) => { v.known = k > 0; if (!fits(v, c)) return; const p = cost(v) - k; if (p < top) { top = p; best = v; } };
    OPEN.forEach(v => take([...v], 9));
    for (const m of MV) { const s = m.findIndex(f => f !== null); for (const o of [0, 12]) { const f = mod(c.root - TUN[s]) + o, v = m.map(x => x === null ? -1 : x + f); if (v.every((x, i) => m[i] === null || x >= 0) && Math.max(...v) < 15) take(v, 4); } }
    if (!best) for (let lo = 1; lo < 12; lo++) { const opts = TUN.map((_, s) => { const o = [-1]; for (const f of [0, lo, lo + 1, lo + 2, lo + 3]) { const p = pcOf(s, f); if (p === c.bass || c.iv.some(i => mod(i + c.root) === p)) o.push(f); } return o; });
      const go = (s, v) => { if (s === 6) { if (v.some(x => x >= lo) || lo === 1) take([...v], 0); return; } for (const f of opts[s]) { if (f >= 0 && v.every(x => x < 0) && pcOf(s, f) !== c.bass) continue; v.push(f); if (v.filter(x => x > 0).length < 6 || hand(v).n < 5) go(s + 1, v); v.pop(); } }; go(0, []); }
    memo.set(name, best); return best;
  };
  const keys = name => { const c = read(name); if (!c) return null; const on = c.iv.map(i => c.root + i).sort((a, b) => a - b), inv = c.bass !== c.root; if (inv) { let b = c.bass; while (b >= c.root) b -= 12; on.unshift(b); } const up = on[0] < 0 ? 12 : 0; return { c, on: on.map(x => x + up), bass: on[0] + up }; };
  const WH = [0, 2, 4, 5, 7, 9, 11];
  const pianoSvg = name => { const k = keys(name); if (!k) return ''; let a = k.on[0], z = k.on.at(-1); a -= mod(a) >= 5 ? mod(a) - 5 : mod(a); z += (mod(z) <= 4 ? 4 : 11) - mod(z); while (z - a < 16) z += mod(z) === 4 ? 7 : 5;
    const ws = []; for (let n = a; n <= z; n++) if (WH.includes(mod(n))) ws.push(n); const W = 28, H = 104, dot = (x, y, n) => `<g class="${n === k.bass ? 'ba' : ''}"><circle cx="${x}" cy="${y}" r="10.5" class="d"/><text x="${x}" y="${y + 4}" class="t">${label(k.c, mod(n))}</text></g>`;
    let o = '', t = ''; ws.forEach((n, i) => { o += `<rect x="${i * W + .7}" y=".7" width="${W - 1.4}" height="${H - 1.4}" rx="4" class="w"/>`; if (k.on.includes(n)) t += dot(i * W + W / 2, H - 17, n); });
    ws.forEach((n, i) => { if (WH.includes(mod(n + 1)) || n === z) return; const x = (i + 1) * W; o += `<rect x="${x - 9}" y="0" width="18" height="62" rx="3" class="b"/>`; if (k.on.includes(n + 1)) t += dot(x, 46, n + 1); });
    return `<svg class="pno" viewBox="0 0 ${ws.length * W} ${H}" role="img" aria-label="Teclado: ${k.on.map(n => label(k.c, mod(n))).join(', ')}">${o}${t}</svg>`; };
  const guitarSvg = name => { const v = guitar(name); if (!v) return ''; const c = read(name), f = v.filter(x => x > 0), hi = Math.max(0, ...f), lo = f.length ? Math.min(...f) : 1, st = hi <= 4 ? 1 : lo, R = Math.max(4, hi - st + 1), X = s => 30 + s * 24, Y = r => 24 + r * 27, h = hand(v);
    let o = ''; for (let s = 0; s < 6; s++) o += `<path d="M${X(s)} ${Y(0)}V${Y(R)}" class="l"/>`; for (let r = 0; r <= R; r++) o += `<path d="M${X(0)} ${Y(r)}H${X(5)}" class="l${!r && st === 1 ? ' nut' : ''}"/>`;
    if (st > 1) o += `<text x="20" y="${Y(.5) + 4}" class="fr">${st}ª</text>`; if (h.bar) o += `<rect x="${X(h.bar[0]) - 9}" y="${Y(h.bar[2] - st + .5) - 9}" width="${X(h.bar[1]) - X(h.bar[0]) + 18}" height="18" rx="9" class="d"/>`;
    const b = v.findIndex(x => x >= 0); v.forEach((x, s) => { o += x < 0 ? `<path d="M${X(s) - 4} 8l8 8m0-8l-8 8" class="mx"/>` : x === 0 ? `<circle cx="${X(s)}" cy="12" r="5" class="op${s === b ? ' ba' : ''}"/>` : `<circle cx="${X(s)}" cy="${Y(x - st + .5)}" r="9.5" class="d"/>`; if (x >= 0) o += `<text x="${X(s)}" y="${Y(R) + 17}" class="nt">${label(c, pcOf(s, x))}</text>`; });
    return `<svg class="gtr" viewBox="0 0 164 ${Y(R) + 22}" role="img" aria-label="Violão, da corda mais grave para a mais aguda: ${v.map(x => x < 0 ? 'não toca' : x ? x : 'solta').join(', ')}">${o}</svg>`; };
  return { read, guitar, keys, guitarSvg, pianoSvg, hand, fits, pcOf, label };
})();
if (typeof module !== 'undefined') module.exports = Chords;
