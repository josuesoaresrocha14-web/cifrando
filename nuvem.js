// Liga o app ao Firebase: entrada por senha e banco. O app em si é o mesmo da pasta app-louvor.
(() => {
  const C = window.LOUVOR, local = C.teste;
  firebase.initializeApp(C.firebase);
  const auth = firebase.auth(), fs = firebase.firestore();
  if (local) { auth.useEmulator('http://localhost:9099', { disableWarnings: true }); fs.settings({ host: 'localhost:8080', ssl: false, ignoreUndefinedProperties: true, merge: true }); }
  else fs.settings({ ignoreUndefinedProperties: true, merge: true });
  fs.enablePersistence({ synchronizeTabs: true }).catch(() => {});

  // o Firestore não aceita lista dentro de lista: vira {_l: [...]} na ida e volta ao normal na leitura
  const isO = x => x && typeof x === 'object';
  const enc = (x, inn) => Array.isArray(x) ? (inn ? { _l: x.map(y => enc(y, true)) } : x.map(y => enc(y, true))) : isO(x) ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, enc(v)])) : x;
  const dec = x => Array.isArray(x) ? x.map(dec) : isO(x) ? (Array.isArray(x._l) ? x._l.map(dec) : Object.fromEntries(Object.entries(x).map(([k, v]) => [k, dec(v)]))) : x;
  // sem internet a gravação ficaria esperando para sempre: avisa logo
  const wr = f => { if (!navigator.onLine) return Promise.reject(new Error('offline')); let t; return Promise.race([f(), new Promise((_, no) => t = setTimeout(() => no(new Error('tempo')), 30000))]).finally(() => clearTimeout(t)); };
  const snap = s => ({ id: s.id, exists: s.exists, data: () => { const d = s.data(); return d && dec(d); } });
  // áudio enviado pelo grupo leva g: 1; o grupo só apaga os que têm essa marca
  const db = {
    doc: p => { const r = fs.doc(p); return { get: async () => snap(await r.get()), set: d => wr(() => r.set(enc(p.startsWith('audios/') && !editor() ? { ...d, g: 1 } : d))), delete: () => wr(() => r.delete()) }; },
    collection: p => ({ onSnapshot: (ok, no) => fs.collection(p).onSnapshot(s => ok({ docs: s.docs.map(snap), metadata: s.metadata }), no) }),
  };

  const box = document.createElement('div'), foot = document.createElement('p'); box.id = 'entrar'; foot.id = 'conta'; box.hidden = foot.hidden = true;
  box.innerHTML = '<form><svg aria-hidden="true"><use href="#logo"/></svg><h1><small>Louvor</small>Ágape</h1><label for="senha">Senha</label><input id="senha" type="password" autocomplete="current-password" required><p role="alert"></p><button>Entrar</button></form>';
  document.body.append(foot, box);
  const pass = box.querySelector('input'), msg = box.querySelector('[role=alert]'), btn = box.querySelector('button'), app = document.getElementById('app');
  const editor = C.edita = () => auth.currentUser?.email === C.editor; // o app pergunta aqui o que mostrar; quem trava são as regras do banco
  const paint = () => { const u = auth.currentUser; app.inert = !u; box.hidden = !!u; foot.hidden = !u || location.hash.length > 1; foot.innerHTML = u ? `${editor() ? 'Entrou como editor' : 'Entrou com a senha do grupo'} · <button>Trocar senha de acesso</button>` : ''; };
  addEventListener('hashchange', () => { paint(); imp(); });
  foot.onclick = async e => { if (e.target.tagName === 'BUTTON') { await auth.signOut(); location.reload(); } };

  box.querySelector('form').onsubmit = async e => {
    e.preventDefault(); btn.disabled = true; msg.textContent = '';
    let err; for (const m of [C.grupo, C.editor]) try { await auth.signInWithEmailAndPassword(m, pass.value); err = null; break; } catch (x) { err = x; if (x.code === 'auth/network-request-failed') break; }
    btn.disabled = false; if (!err) { pass.value = ''; return; }
    msg.textContent = err.code === 'auth/network-request-failed' ? 'Sem internet. Tente de novo.' : err.code === 'auth/too-many-requests' ? 'Muitas tentativas. Espere alguns minutos.' : 'Senha incorreta.'; pass.select();
  };

  // endereço #importar: traz a cópia das músicas feita no app antigo (só quem edita)
  let imd; const imp = () => {
    if (location.hash !== '#importar' || !editor()) { imd?.remove(); imd = null; return; } if (imd) return;
    imd = document.createElement('div'); imd.id = 'importar'; imd.innerHTML = '<form><h1>Trazer as músicas</h1><p>Escolha o arquivo da cópia. O que tiver o mesmo nome interno será substituído.</p><input type="file"><p role="status"></p><a href="#">Voltar ao app</a></form>'; document.body.append(imd);
    const st = imd.querySelector('[role=status]'); imd.querySelector('input').onchange = async e => {
      try { const j = JSON.parse(await e.target.files[0].text()); if (j.app !== 'louvor-agape') throw 0; let n = 0; const all = Object.entries(j.docs);
        for (const [p, d] of all) { await db.doc(p).set(d); st.textContent = `Trazendo ${++n} de ${all.length}`; } st.textContent = `Pronto: ${n} itens trazidos.`;
      } catch { st.textContent = 'Não consegui trazer tudo. Confira o arquivo e a internet, e tente de novo.'; } };
  };

  const ready = new Promise(ok => auth.onAuthStateChanged(u => { paint(); if (u) { imp(); ok(db); } else pass.focus(); }));
  window.claude = { use: async n => n === 'db' ? ready : null };
})();
