// Áudio de referência: comprime no aparelho e guarda no banco em pedaços (limite de 256 KiB por documento).
const Sound = (() => {
  const MAX = 120, RATE = 22050, KBPS = 64, PART = 180000, urls = new Map();
  let lib;
  const load = () => lib ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lame.min.js'; s.onload = ok; s.onerror = () => { lib = null; no(new Error('lib')); }; document.head.append(s); });
  const encode = async file => {
    await load();
    const ctx = new (window.AudioContext || webkitAudioContext)();
    let buf; try { buf = await ctx.decodeAudioData(await file.arrayBuffer()); } finally { ctx.close(); }
    const t = Math.min(MAX, buf.duration), off = new OfflineAudioContext(1, Math.ceil(t * RATE), RATE), src = off.createBufferSource();
    src.buffer = buf; src.connect(off.destination); src.start();
    const f = (await off.startRendering()).getChannelData(0), pcm = new Int16Array(f.length);
    for (let i = 0; i < f.length; i++) pcm[i] = Math.max(-1, Math.min(1, f[i])) * 32767;
    const enc = new lamejs.Mp3Encoder(1, RATE, KBPS), out = [];
    for (let i = 0; i < pcm.length; i += 1152) {
      const b = enc.encodeBuffer(pcm.subarray(i, i + 1152)); if (b.length) out.push(b);
      if (i % (1152 * 200) === 0) await new Promise(r => setTimeout(r));
    }
    const end = enc.flush(); if (end.length) out.push(end);
    return { blob: new Blob(out, { type: 'audio/mpeg' }), t: Math.round(t), cut: buf.duration > MAX + 1 };
  };
  // foto do Apoio: diminui até uns 300 KB, ainda legível para cifra e partitura
  const photo = async file => {
    const src = URL.createObjectURL(file), im = new Image(); try { im.src = src; await im.decode(); } finally { setTimeout(() => URL.revokeObjectURL(src), 1000); }
    let out = null; for (const [side, q] of [[1600, .74], [1600, .58], [1300, .55], [1100, .5]]) {
      const k = Math.min(1, side / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
      out = { blob: await new Promise(r => c.toBlob(r, 'image/jpeg', q)), w: c.width, h: c.height }; if (!out.blob) throw new Error('foto'); if (out.blob.size < 340000) break; }
    return out;
  };
  const drop = async (db, a) => { for (let i = 0; i < a.n; i++) await db.doc(`audios/${a.id}-${i}`).delete(); };
  const save = async (db, blob, id) => {
    const u = new Uint8Array(await blob.arrayBuffer()), n = Math.ceil(u.length / PART);
    try {
      for (let i = 0; i < n; i++) {
        const c = u.subarray(i * PART, (i + 1) * PART); let s = '';
        for (let j = 0; j < c.length; j += 8192) s += String.fromCharCode(...c.subarray(j, j + 8192));
        await db.doc(`audios/${id}-${i}`).set({ b: btoa(s), d: new Date().toISOString().slice(0, 10) });
      }
    } catch (e) { drop(db, { id, n }).catch(() => {}); throw e; }
    urls.set(id, URL.createObjectURL(blob)); return n;
  };
  const url = async (db, a) => {
    if (urls.has(a.id)) return urls.get(a.id);
    const parts = await Promise.all(Array.from({ length: a.n }, async (_, i) => {
      const d = (await db.doc(`audios/${a.id}-${i}`).get()).data(); if (!d) throw new Error('falta');
      return Uint8Array.from(atob(d.b), c => c.charCodeAt(0));
    }));
    const u = URL.createObjectURL(new Blob(parts, { type: a.m || 'audio/mpeg' })); urls.set(a.id, u); return u;
  };
  // ---------- tom pelo canto ----------
  // altura de cada instante (YIN), em semitons; null onde não há voz clara
  const pitches = async (f, rate) => {
    const W = 700, HOP = 256, lo = Math.floor(rate / 1000), hi = Math.ceil(rate / 70), out = [], d = new Float32Array(hi + 1); let top = 0; const e = [];
    for (let i = 0; i + W + hi < f.length; i += HOP) { let v = 0; for (let j = 0; j < W; j += 2) v += f[i + j] ** 2; e.push(v); if (v > top) top = v; }
    for (let k = 0; k < e.length; k++) {
      if (k % 150 === 149) await new Promise(r => setTimeout(r));
      if (e[k] < top * .004) { out.push(null); continue; }
      const i = k * HOP; let sum = 0, t = 0;
      for (let l = 1; l <= hi; l++) { let v = 0; for (let j = 0; j < W; j++) { const x = f[i + j] - f[i + j + l]; v += x * x; } sum += v; d[l] = sum ? v * l / sum : 1; }
      for (let l = lo; l < hi; l++) if (d[l] < .18) { while (l + 1 < hi && d[l + 1] < d[l]) l++; t = l; break; }
      if (!t) { out.push(null); continue; }
      const a = d[t - 1], b = d[t], c = d[t + 1], q = a + c - 2 * b, p = t + (q ? (a - c) / 2 / q : 0); out.push(69 + 12 * Math.log2(rate / p / 440));
    }
    return { m: out, dt: HOP / rate };
  };
  const PMAJ = [5, 2, 3.5, 2, 4.5, 4, 2, 4.5, 2, 3.5, 1.5, 4], PMIN = [5, 2, 3.5, 4.5, 2, 4, 2, 4.5, 3.5, 2, 1.5, 4];
  const corr = (a, b) => { const u = a.reduce((x, y) => x + y) / 12, v = b.reduce((x, y) => x + y) / 12; let n = 0, p = 0, q = 0; for (let i = 0; i < 12; i++) { n += (a[i] - u) * (b[i] - v); p += (a[i] - u) ** 2; q += (b[i] - v) ** 2; } return n / Math.sqrt(p * q || 1); };
  // devolve os 3 tons mais prováveis: {l: [{n: 0 a 11, min}], weak}
  const keyOf = async (f, rate) => {
    const { m, dt } = await pitches(f, rate), ok = m.map((x, i) => x != null && [i - 2, i - 1, i + 1, i + 2].every(j => m[j] != null && Math.abs(m[j] - x) < .7)); // só notas firmes, sem os escorregões
    let sx = 0, sy = 0; m.forEach((x, i) => { if (ok[i]) { sx += Math.cos(2 * Math.PI * x); sy += Math.sin(2 * Math.PI * x); } });
    const off = Math.atan2(sy, sx) / 2 / Math.PI, notes = []; let cur = null; // afinação de quem canta sem instrumento
    m.forEach((x, i) => { const n = ok[i] ? Math.round(x - off) : null; if (n == null) { if (cur && i - cur.e > 4) cur = null; return; } if (cur && cur.n === n) { cur.e = i; cur.c++; } else notes.push(cur = { n, e: i, c: 1 }); });
    const real = notes.filter(x => x.c * dt >= .09), h = Array(12).fill(0), pc = n => (n % 12 + 12) % 12;
    for (const x of real) h[pc(x.n)] += Math.min(1.2, x.c * dt); const last = real.length ? pc(real.at(-1).n) : -1, first = real.length ? pc((real.find(x => x.c * dt >= .35) || real[0]).n) : -1, total = h.reduce((a, b) => a + b, 0);
    if (total < 2 || real.length < 4) return { l: [], weak: true };
    const all = []; for (let n = 0; n < 12; n++) for (const min of [false, true]) { const r = h.map((_, i) => h[(i + n) % 12]), P = min ? PMIN : PMAJ, S = min ? [1, 4, 6, 9] : [1, 3, 6, 8, 10], out = S.reduce((a, i) => a + r[i], 0) / total;
      all.push({ n, min, p: corr(r, P) - out * 1.2 + (first === n ? 0.05 : first === (n + 7) % 12 ? 0.04000000000000001 : 0) + (last === n ? 0.14 : last === (n + 7) % 12 || last === (n + (min ? 3 : 4)) % 12 ? 0.08 : 0) }); }
    all.sort((a, b) => b.p - a.p); return { l: all.slice(0, 3).map(({ n, min }) => ({ n, min })), weak: total < 4 || h.filter(x => x > total * .03).length < 4 };
  };
  const key = async file => {
    const ctx = new (window.AudioContext || webkitAudioContext)(); let buf; try { buf = await ctx.decodeAudioData(await file.arrayBuffer()); } finally { ctx.close(); }
    const RT = 11025, t = Math.min(40, buf.duration), off = new OfflineAudioContext(1, Math.ceil(t * RT), RT), src = off.createBufferSource(), a = off.createBiquadFilter(), b = off.createBiquadFilter();
    a.type = 'highpass'; a.frequency.value = 70; b.type = 'lowpass'; b.frequency.value = 1200; src.buffer = buf; src.connect(a); a.connect(b); b.connect(off.destination); src.start();
    return keyOf((await off.startRendering()).getChannelData(0), RT);
  };
  // acorde do tom, para conferir de ouvido. Vai como arquivo, que toca mesmo com o iPhone no silencioso
  let au = null;
  const chord = (n, min) => {
    const RT = 22050, N = RT * 2.4 | 0, f = new Float32Array(N), base = n > 7 ? 48 + n - 12 : 48 + n;
    [0, 7, 12, 12 + (min ? 3 : 4), 19].forEach((x, k) => { const w = 2 * Math.PI * 440 * 2 ** ((base + x - 69) / 12) / RT, s = k * .035 * RT | 0; for (let i = s; i < N; i++) { const t = (i - s) / RT, e = Math.min(1, t * 120) * Math.exp(-1.7 * t); f[i] += e * (Math.sin(w * (i - s)) + .45 * Math.sin(2 * w * (i - s)) + .2 * Math.sin(3 * w * (i - s))) * .13; } });
    const v = new DataView(new ArrayBuffer(44 + N * 2)), str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    str(0, 'RIFF'); v.setUint32(4, 36 + N * 2, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, RT, true); v.setUint32(28, RT * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, N * 2, true);
    for (let i = 0; i < N; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, f[i] * Math.min(1, (N - i) / 2000))) * 32767, true);
    hush(); au = new Audio(URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' }))); au.onended = hush; return au.play();
  };
  const hush = () => { if (!au) return; au.pause(); URL.revokeObjectURL(au.src); au = null; };
  return { key, keyOf, chord, hush, photo, encode, save, url, drop, MAX };
})();
