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
  const RT = 11025, W = 700, HOP = 256, DT = HOP / RT, LO = Math.floor(RT / 1000), HI = Math.ceil(RT / 70), NEED = W + HI + 1, D = new Float32Array(HI + 1), pc = n => (n % 12 + 12) % 12;
  // altura de um instante (YIN), em semitons, e o volume; p null onde não há nota clara
  const frame = (f, i) => {
    let e = 0, sum = 0, t = 0; for (let j = 0; j < W; j += 2) e += f[i + j] ** 2; e = e * 2 / W; if (e < 1e-8) return { p: null, e };
    for (let l = 1; l <= HI; l++) { let v = 0; for (let j = 0; j < W; j++) { const x = f[i + j] - f[i + j + l]; v += x * x; } sum += v; D[l] = sum ? v * l / sum : 1; }
    for (let l = LO; l < HI; l++) if (D[l] < .18) { while (l + 1 < HI && D[l + 1] < D[l]) l++; t = l; break; }
    if (!t) return { p: null, e }; const a = D[t - 1], b = D[t], c = D[t + 1], q = a + c - 2 * b; return { p: 69 + 12 * Math.log2(RT / (t + (q ? (a - c) / 2 / q : 0)) / 440), e };
  };
  // Quanto cada grau da escala maior natural costuma soar numa melodia (juntando a relativa menor) e quanto costuma encerrar a frase. Nota fora da escala quase não conta;
  // entre tons vizinhos, quem separa é o quarto e o sétimo grau. Tabelas em décimos de semitom, com folga para a voz humana (vibrato, ataque, desafinação leve).
  const GRAU = [18, .35, 15, .35, 17, 8.5, .45, 18.5, .6, 14, .45, 7], REPOUSO = [34, .5, 13, .5, 15, 3, .5, 20, .5, 12, .5, 3], ESC = [0, 2, 4, 5, 7, 9, 11, 12];
  const tabela = w => { const s = w.reduce((a, b) => a + b); return Array.from({ length: 120 }, (_, i) => { let v = 0; for (let d = 0; d < 12; d++) { let x = Math.abs(i / 10 - d); x = Math.min(x, 12 - x); v += w[d] / s * Math.exp(-x * x / .0968) / .5515; } return Math.log(.94 * v + .005); }); }, LG = tabela(GRAU), LR = tabela(REPOUSO);
  // Todas as notas cantadas votam nas 12 escalas maiores ao mesmo tempo; o resultado é a chance de cada tom. Devolve g (grau) e l (tons, 0 = Dó, o mais provável primeiro):
  // 1 = tom definido; 2 = dúvida entre dois; 3 = semitonou, sem precisão; 0 = não ouviu bem. p: chance do primeiro; voz: segundos de nota firme
  const decide = fr => {
    const es = fr.map(x => x.e).sort((a, b) => a - b), top = es[es.length * .95 | 0] || 0, p = fr.map(x => x.e > top * .01 ? x.p : null);
    const m = p.map((x, i) => { if (x == null) return null; let s = 0, n = 0; for (let j = i - 3; j <= i + 3; j++) if (p[j] != null && Math.abs(p[j] - x) < 1.6) { s += p[j]; n++; } return n >= 4 ? s / n : null; });
    const O = []; let c = []; const fim = () => { if (c.length >= 3) { const k = Math.min(1, .5 / (c.length * DT)); for (const j of c) O.push([m[j], DT * k, j * DT]); } c = []; }; // trechos firmes; nota longa conta até meio segundo, repetição conta de novo
    m.forEach((x, i) => { if (x == null || !(Math.abs((m[i + 2] ?? 99) - (m[i - 2] ?? -99)) <= .35)) return fim(); if (c.length && Math.abs(x - m[c[Math.max(0, c.length - 6)]]) > .55) fim(); c.push(i); }); fim();
    const tot = O.reduce((a, x) => a + x[1], 0), T = fr.length * DT; if (tot < .6) return { g: 0, l: [], p: 0, voz: tot };
    const R = []; O.forEach(([x, , t], i) => { if (O[i + 1] && O[i + 1][2] - t <= .45) return; let a = 0, n = 0; for (let j = i; j >= 0 && t - O[j][2] < .35 && Math.abs(O[j][0] - x) < .6; j--) { a += O[j][0]; n++; } R.push([a / n, t]); });
    // quem canta sem referência pode subir ou descer aos poucos: testa também essa deriva
    const all = []; let mx = -1e9; for (const an of T > 8 ? [-.8, -.4, 0, .4, .8] : [0]) { const H = new Float64Array(120), Q = new Float64Array(120), b = (x, t) => ((Math.round((x - an * (t / T - .5)) * 10) % 120) + 120) % 120; for (const [x, w, t] of O) H[b(x, t)] += w; for (const [x, t] of R) Q[b(x, t)]++;
      for (let k = 0; k < 120; k++) { let s = -Math.abs(an) * 1.5; for (let i = 0; i < 120; i++) { const j = (i - k + 120) % 120; if (H[i]) s += 3 * H[i] * LG[j]; if (Q[i]) s += .4 * Q[i] * LR[j]; } all.push([s, k, an]); if (s > mx) mx = s; } }
    const [, k0, an] = all.reduce((a, b) => b[0] > a[0] ? b : a), pr = Array(12).fill(0); for (const [s, k] of all) pr[pc(Math.round((k - k0) / 10))] += Math.exp(s - mx);
    const z = pr.reduce((a, b) => a + b), l = pr.map((v, d) => [v / z, pc(Math.round(k0 / 10) + d)]).sort((a, b) => b[0] - a[0]);
    // q7: o sétimo grau foi ouvido? Ele é o que descarta o quarto grau do vizinho (Si em Dó ou Si bemol em Fá). Sem ele, fica a dúvida entre os dois; a falta do quarto grau já pesa na conta
    let fora = 0, q7 = 0; for (const [x, w, t] of O) { const y = pc(x - an * (t / T - .5) - k0 / 10), g = pc(y - pc(l[0][1] - Math.round(k0 / 10))); if (Math.abs(g - 11) < .45) q7 += w; else if (Math.abs(g - 10) < .45) q7 -= w; if (Math.min(...ESC.map(e => Math.abs(e - y))) > .45) fora += w / tot; }
    return { g: tot >= 1.5 && fora > .22 ? 3 : tot > 1.5 && l[0][0] >= 0.75 && (q7 > 0.08 || l[0][0] > .98) && fora < .15 ? 1 : 2, l: fora > .22 || tot < 1.5 ? [] : [l[0][1], l[1][1]], p: l[0][0], p2: l[0][0] + l[1][0], voz: tot, fora };
  };
  // Ao vivo: responde assim que o tom se confirma; no máximo 14 segundos depois da primeira nota, diz o que tem. r: resposta de agora; s: segundos desde a primeira nota
  const MAXV = 14, juiz = () => { let n = null, v = 0; return (r, s) => { v = r.g === 1 && r.l[0] === n ? v + 1 : 0; n = r.g === 1 ? r.l[0] : null; return s >= MAXV || s >= 4 && v >= 1 && r.p >= .95 || s >= 6 && v >= 2 && r.p >= .85; }; };
  // a mesma análise serve ao arquivo e ao microfone: recebe o som aos pedaços
  const escuta = () => { let f = new Float32Array(0); const fr = [];
    return { fr, mais(x) { const n = new Float32Array(f.length + x.length); n.set(f); n.set(x, f.length); let at = 0; for (; at + NEED < n.length; at += HOP) fr.push(frame(n, at)); f = n.slice(at); }, ve: () => decide(fr) }; };
  const keyOf = async f => { const e = escuta(); for (let i = 0; i < f.length; i += RT) { e.mais(f.subarray(i, i + RT)); if (i % (RT * 4) === 0) await new Promise(r => setTimeout(r)); } return e.ve(); };
  const filtro = (ctx, src) => { const a = ctx.createBiquadFilter(), b = ctx.createBiquadFilter(); a.type = 'highpass'; a.frequency.value = 70; b.type = 'lowpass'; b.frequency.value = 1200; src.connect(a); a.connect(b); return b; };
  const key = async file => {
    const ctx = new (window.AudioContext || webkitAudioContext)(); let buf; try { buf = await ctx.decodeAudioData(await file.arrayBuffer()); } finally { ctx.close(); }
    const off = new OfflineAudioContext(1, Math.ceil(Math.min(60, buf.duration) * RT), RT), src = off.createBufferSource(); src.buffer = buf; filtro(off, src).connect(off.destination); src.start();
    return keyOf((await off.startRendering()).getChannelData(0));
  };
  // microfone ao vivo: diz(resposta, segundos) a cada meio segundo, nota(volume, nota ouvida ou null) o tempo todo, fim(resposta) uma vez. Nada é gravado
  let vivo = null;
  const ouve = async (diz, nota, fim) => {
    const AC = window.AudioContext || webkitAudioContext; let ctx = new AC(), st; ctx.resume?.(); // aberto ainda no toque, como o iPhone pede
    try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } }); } catch (e) { ctx.close(); throw e; }
    // ligar o microfone pode mudar a taxa do aparelho, e o contexto antigo entregaria o som na altura errada: abre outro já com o microfone ligado
    try { const novo = new AC(); await Promise.race([novo.resume(), new Promise(r => setTimeout(r, 700))]); if (novo.state === 'running') { ctx.close(); ctx = novo; } else novo.close(); } catch {}
    const e = escuta(), no = ctx.createScriptProcessor(2048, 1, 1), src = ctx.createMediaStreamSource(st), passo = ctx.sampleRate / RT, fecha = juiz(); let pos = 0, ant = 0, on = true, t = 0, t0 = null, prox = 0;
    filtro(ctx, src).connect(no); no.connect(ctx.destination); vivo = { no, src }; // guardados para o navegador não descartar no meio
    const solta = () => { on = false; vivo = no.onaudioprocess = null; st.getTracks().forEach(x => x.stop()); ctx.close(); }, acaba = () => { if (!on) return; solta(); fim(e.ve()); };
    no.onaudioprocess = ev => { if (!on) return; const x = ev.inputBuffer.getChannelData(0), o = []; let v = 0; for (; pos < x.length - 1; pos += passo) { const i = Math.floor(pos), a = i < 0 ? ant : x[i], y = a + (x[i + 1] - a) * (pos - i); o.push(y); v += y * y; } pos -= x.length; ant = x[x.length - 1];
      e.mais(o); t += x.length / ctx.sampleRate; const u = e.fr.slice(-4), h = u.filter(q => q.p != null).map(q => q.p).sort((a, b) => a - b), firme = h.length >= 3 && h.at(-1) - h[0] < .9; if (firme && t0 == null) t0 = t; nota(Math.sqrt(v / (o.length || 1)), firme ? pc(Math.round(h[h.length >> 1])) : null);
      if (t0 == null) { if (t > 8) acaba(); return; } if (t - t0 < 2 || t < prox) return; prox = t + .5; const r = e.ve(); if (fecha(r, t - t0)) return acaba(); diz(r, t - t0); };
    st.getTracks()[0].onended = acaba; return { para: acaba, solta: () => on && solta() };
  };
  // acorde do tom, para conferir de ouvido. Vai como arquivo, que toca mesmo com o iPhone no silencioso
  let au = null;
  const chord = (n, min) => {
    const RT = 22050, N = RT * 2.4 | 0, f = new Float32Array(N), base = n > 7 ? 48 + n - 12 : 48 + n;
    [0, 7, 12, 12 + (min ? 3 : 4), 19].forEach((x, k) => { const w = 2 * Math.PI * 440 * 2 ** ((base + x - 69) / 12) / RT, s = k * .035 * RT | 0; for (let i = s; i < N; i++) { const t = (i - s) / RT, e = Math.min(1, t * 120) * Math.exp(-1.7 * t); f[i] += e * (Math.sin(w * (i - s)) + .45 * Math.sin(2 * w * (i - s)) + .2 * Math.sin(3 * w * (i - s))) * .13; } });
    return toca(f, RT).play();
  };
  const toca = (f, RT, fim) => { const N = f.length;
    const v = new DataView(new ArrayBuffer(44 + N * 2)), str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    str(0, 'RIFF'); v.setUint32(4, 36 + N * 2, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, RT, true); v.setUint32(28, RT * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, N * 2, true);
    for (let i = 0; i < N; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, f[i] * Math.min(1, (N - i) / 2000))) * 32767, true);
    hush(); au = new Audio(URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' }))); au.onended = () => { hush(); fim?.(); }; return au;
  };
  const hush = () => { if (!au) return; au.pause(); URL.revokeObjectURL(au.src); au = null; };
  return { key, keyOf, decide, juiz, ouve, chord, toca, hush, photo, encode, save, url, drop, MAX };
})();
