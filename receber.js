// Recebe a cifra do favorito "Enviar para o app" (teste pedido por Josue em 31/12/2026).
// Para retirar: apagar botao.js, receber.js, enviar.html, as linhas marcadas em montar.py e o trecho "recebe" em app.js.
(() => {
  const K = 'receber', S = '#receber=';
  const take = () => { if (!location.hash.startsWith(S)) return false;
    try { const d = JSON.parse(decodeURIComponent(location.hash.slice(S.length))); if (typeof d.x === 'string') sessionStorage.setItem(K, JSON.stringify({ t: String(d.t || '').slice(0, 120), a: String(d.a || '').slice(0, 120), x: d.x.slice(0, 60000) })); } catch {}
    history.replaceState(null, '', location.pathname + '#banco'); return true; };
  take();
  addEventListener('hashchange', () => { if (take()) location.reload(); });
  // fica guardado até entrar com a senha de editor; depois de aberto, some
  LOUVOR.recebe = () => { const v = sessionStorage.getItem(K); if (!v) return null; if (!LOUVOR.edita()) return 'grupo'; sessionStorage.removeItem(K); return JSON.parse(v); };
})();
