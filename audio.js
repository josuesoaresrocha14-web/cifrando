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
  // ---------- descobrir o tom pelo canto (sem IA, tudo no aparelho) ----------
  const RT = 11025, W = 700, HOP = 256, DT = HOP / RT, LO = Math.floor(RT / 1000), HI = Math.ceil(RT / 70), NEED = W + HI + 1, D = new Float32Array(HI + 1);
  // altura de um instante (YIN), em semitons, e o volume; p null onde não há nota clara
  const frame = (f, i) => {
    let e = 0, sum = 0, t = 0; for (let j = 0; j < W; j += 2) e += f[i + j] ** 2; e = e * 2 / W; if (e < 1e-7) return { p: null, e };
    for (let l = 1; l <= HI; l++) { let v = 0; for (let j = 0; j < W; j++) { const x = f[i + j] - f[i + j + l]; v += x * x; } sum += v; D[l] = sum ? v * l / sum : 1; }
    for (let l = LO; l < HI; l++) if (D[l] < .18) { while (l + 1 < HI && D[l + 1] < D[l]) l++; t = l; break; }
    if (!t) return { p: null, e }; const a = D[t - 1], b = D[t], c = D[t + 1], q = a + c - 2 * b; return { p: 69 + 12 * Math.log2(RT / (t + (q ? (a - c) / 2 / q : 0)) / 440), e };
  };
  // notas cantadas: trechos firmes, sem vibrato nem escorregão. {x: altura, t: duração, a: início}
  const notas = fr => {
    const es = fr.map(x => x.e).sort((a, b) => a - b), top = es[es.length * .95 | 0] || 0, ps = fr.map(x => x.e > top * .01 ? x.p : null), alto = fr.filter(x => x.e > top * .05).length, voz = fr.filter((x, i) => x.e > top * .05 && ps[i] != null).length;
    const sm = ps.map((x, i) => { if (x == null) return null; let s = 0, n = 0; for (let j = i - 4; j <= i + 4; j++) if (ps[j] != null && Math.abs(ps[j] - x) < 1.6) { s += ps[j]; n++; } return n >= 5 ? s / n : null; }).map((x, i, v) => x == null || Math.abs((v[i + 2] ?? x) - (v[i - 2] ?? x)) > .4 ? null : x); // a média de 0,2 s apaga o vibrato; o que ainda anda depressa é escorregão
    const l = []; let c = null; const poe = (v, a) => { // duas notas vizinhas ligadas (Si, Dó) viram duas, não uma no meio
      let k = 0, d = .55; for (let i = 5; i <= v.length - 5; i++) { const m = z => z.reduce((x, y) => x + y) / z.length, q = Math.abs(m(v.slice(0, i)) - m(v.slice(i))); if (q > d) { d = q; k = i; } } if (k) { poe(v.slice(0, k), a); return poe(v.slice(k), a + k); }
      if (v.length * DT >= .09) l.push({ x: [...v].sort((a, b) => a - b)[v.length >> 1], t: v.length * DT, a: a * DT }); };
    const fim = () => { if (c) poe(c.v, c.a); c = null; };
    sm.forEach((x, i) => { if (x == null) { if (c && i - c.e > 2) fim(); return; } if (c && Math.abs(x - c.m) > .55) fim(); if (!c) c = { v: [], m: x, a: i }; c.v.push(x); c.m += (x - c.m) / Math.min(8, c.v.length); c.e = i; }); fim();
    return { l, top, voz, limpo: alto ? voz / alto : 0 };
  };
  const PMAJ = [5, 2, 3.5, 2, 4.5, 4, 2, 4.5, 2, 3.5, 1.5, 4], PMIN = [5, 2, 3.5, 4.5, 2, 4, 2, 4.5, 3.5, 2, 1.5, 4], pc = n => (n % 12 + 12) % 12;
  const corr = (a, b) => { const u = a.reduce((x, y) => x + y) / 12, v = b.reduce((x, y) => x + y) / 12; let n = 0, p = 0, q = 0; for (let i = 0; i < 12; i++) { n += (a[i] - u) * (b[i] - v); p += (a[i] - u) ** 2; q += (b[i] - v) ** 2; } return n / Math.sqrt(p * q || 1); };
  // Compara as notas com as 12 escalas maiores naturais. Devolve g (grau) e l (tons, 0 = Dó, o mais provável primeiro):
  // 1 = tom definido; 2 = dúvida (l vazio: faltou nota para sugerir); 3 = semitonou, sem precisão; 0 = não ouviu bem
  const decide = fr => {
    const { l, top, voz, limpo } = notas(fr); if (top < 4e-6 || voz * DT < 1 || limpo < .4) return { g: 0, l: [], voz: voz * DT };
    const seg = l.reduce((a, x) => a + x.t, 0); for (const x of l) x.w = (x.t < .15 ? .05 : .15) + Math.min(1, x.t); // nota sustentada pesa mais que a de passagem
    // quem canta sem referência sobe ou desce aos poucos: a afinação é acompanhada ao longo do canto, e o que vale é a distância entre as notas
    const peso = l.reduce((a, x) => a + x.w, 0), T = Math.max(8, l.at(-1)?.a || 0); let conc = 0, anda = 0, base = 0, nota = -1;
    for (let v = -30; v <= 30; v++) { const k = v / 20; let a = 0, b = 0; for (const x of l) { const f = 2 * Math.PI * (x.x - k * x.a / T); a += x.w * Math.cos(f); b += x.w * Math.sin(f); } const c = Math.hypot(a, b) / (peso || 1); if (c - Math.abs(k) * .12 > nota) { nota = c - Math.abs(k) * .12; conc = c; anda = k; base = Math.atan2(b, a) / 2 / Math.PI; } }
    for (const x of l) { x.y = x.x - base - anda * x.a / T; x.n = Math.round(x.y); }
    if (l.length < 4 || seg < 2.5) return { g: 2, l: [], voz: seg };
    const giro = Math.round(base + anda * l.at(-1).a / T / 2), h = Array(12).fill(0); for (const x of l) h[pc(x.n)] += x.w;
    // mesmo caminho (mesma nota antes ou depois), chegando ora numa nota, ora na vizinha: vale a que se repete mais, a outra foi semitonada
    const via = {}, ch = (i, d, n) => l[i + d] ? d + ':' + (l[i + d].n) + ':' + n : ''; l.forEach((x, i) => { for (const d of [-1, 1]) { const k = ch(i, d, x.n); if (k) via[k] = (via[k] || 0) + x.w; } });
    const longe = y => { const z = (y % 12 + 12) % 12; return Math.min(...[0, 2, 4, 5, 7, 9, 11, 12].map(g => Math.abs(z - g))); }; // distância até a nota mais próxima da escala
    const acid = (i, v) => [-1, 1].some(d => { const a = ch(i, d, l[i].n); return a && (via[ch(i, d, v)] || 0) > via[a] * 1.3; });
    const ult = pc(l.findLast(x => x.t >= .2)?.n ?? l.at(-1).n), pri = pc((l.find(x => x.t >= .35) || l[0]).n);
    const all = Array.from({ length: 12 }, (_, k) => { let pen = 0, out = 0; l.forEach((x, i) => { const d = longe(x.y - k); if (d < .3) return; const p = x.w * Math.min(1, (d - .3) / .5); out += p; pen += p * (acid(i, x.n - 1) || acid(i, x.n + 1) ? .5 : 1); });
      const r = h.map((_, i) => h[(i + k) % 12]), m = h.map((_, i) => h[(i + k + 9) % 12]), rep = n => ({ 0: 1, 9: .8, 4: .45, 7: .45 })[pc(n - k)] || 0; // repouso: tônica, ou a tônica da relativa menor
      return { k, pen, out: out / peso, s: Math.max(corr(r, PMAJ), corr(m, PMIN)) + .18 * rep(ult) + .06 * rep(pri) }; });
    // lim: quanto a nota que decide precisa aparecer; voz afinada precisa de menos, voz que oscila precisa de mais
    // dois tons vizinhos só diferem numa nota (quarto grau de um, sétimo do outro). Ficam os que nenhuma nota firme descartou
    const min = Math.min(...all.map(x => x.pen)), lim = Math.max(.45, Math.min(.9, peso * .03)) * (2 - 1.6 * conc), fica = all.filter(x => x.pen - min < lim).sort((a, b) => b.s - a.s), um = fica[0];
    if (conc < .3 || um.out > .15) return { g: 3, l: [], voz: seg };
    return { g: fica.length === 1 ? 1 : 2, l: fica.slice(0, 2).map(x => pc(x.k + giro)), n: fica.length, voz: seg };
  };
  // a mesma análise serve ao arquivo e ao microfone: recebe o som aos pedaços
  const escuta = () => { let f = new Float32Array(0), at = 0; const fr = [];
    return { fr, async mais(x) { const n = new Float32Array(f.length - at + x.length); n.set(f.subarray(at)); n.set(x, f.length - at); f = n; at = 0; let c = 0; for (; at + NEED < f.length; at += HOP) { fr.push(frame(f, at)); if (++c % 100 === 0) await new Promise(r => setTimeout(r)); } }, ve: () => decide(fr) }; };
  const keyOf = async f => { const e = escuta(); await e.mais(f); return e.ve(); };
  const filtro = (ctx, src) => { const a = ctx.createBiquadFilter(), b = ctx.createBiquadFilter(); a.type = 'highpass'; a.frequency.value = 70; b.type = 'lowpass'; b.frequency.value = 1200; src.connect(a); a.connect(b); return b; };
  const key = async file => {
    const ctx = new (window.AudioContext || webkitAudioContext)(); let buf; try { buf = await ctx.decodeAudioData(await file.arrayBuffer()); } finally { ctx.close(); }
    const off = new OfflineAudioContext(1, Math.ceil(Math.min(60, buf.duration) * RT), RT), src = off.createBufferSource(); src.buffer = buf; filtro(off, src).connect(off.destination); src.start();
    return keyOf((await off.startRendering()).getChannelData(0));
  };
  // microfone ao vivo: avisa a cada passo (diz) e para sozinho quando o tom se confirma. Nada é gravado
  const ouve = async (diz, nivel, fim) => {
    const ctx = new (window.AudioContext || webkitAudioContext)(); ctx.resume?.(); let st; // aberto ainda no toque, como o iPhone pede
    try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch (e) { ctx.close(); throw e; }
    await ctx.resume?.(); const e = escuta(), no = ctx.createScriptProcessor(4096, 1, 1), passo = ctx.sampleRate / RT; let fila = [], pos = 0, on = true, t = 0, igual = 0, ultimo = null, lendo = false;
    filtro(ctx, ctx.createMediaStreamSource(st)).connect(no); no.connect(ctx.destination);
    const solta = () => { on = false; no.onaudioprocess = null; st.getTracks().forEach(x => x.stop()); ctx.close(); };
    const acaba = () => { if (!on) return; solta(); fim(e.ve()); };
    no.onaudioprocess = ev => { const x = ev.inputBuffer.getChannelData(0), o = []; let v = 0; for (; pos < x.length - 1; pos += passo) { const i = pos | 0, y = x[i] + (x[i + 1] - x[i]) * (pos - i); o.push(y); v += y * y; } pos -= x.length; if (pos < 0) pos = 0; fila.push(...o); t += x.length / ctx.sampleRate; nivel(Math.sqrt(v / (o.length || 1))); if (fila.length > RT * 1.2 && !lendo) le(); };
    const le = async () => { lendo = true; const x = Float32Array.from(fila); fila = []; await e.mais(x); lendo = false; if (!on) return; const r = e.ve(); igual = r.g === 1 && r.l[0] === ultimo ? igual + 1 : 0; ultimo = r.g === 1 ? r.l[0] : null;
      if (igual >= 2 && r.voz >= 6 || t > 60) return acaba(); diz(r); };
    st.getTracks()[0].onended = acaba; return { para: acaba, solta: () => on && solta() };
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
  return { key, keyOf, ouve, chord, hush, photo, encode, save, url, drop, MAX };
})();
