// Recebe a página do favorito "Enviar para o app" e acha a cifra nela (teste pedido por Josue em 31/12/2026).
// Para retirar: apagar botao.js, receber.js, enviar.html, as linhas marcadas em montar.py e o trecho "recebe" em app.js.
(() => {
  const K = 'receber', S = '#receber=';
  const take = () => { if (!location.hash.startsWith(S)) return false;
    try { const d = JSON.parse(decodeURIComponent(location.hash.slice(S.length))); if (d && typeof d === 'object') sessionStorage.setItem(K, JSON.stringify(d)); } catch {}
    history.replaceState(null, '', location.pathname + '#banco'); return true; };
  take();
  addEventListener('hashchange', () => { if (take()) location.reload(); });

  // fica guardado até entrar com a senha de editor; depois de aberto, some
  LOUVOR.recebe = () => { const v = sessionStorage.getItem(K); if (!v) return null; if (!LOUVOR.edita()) return 'grupo'; sessionStorage.removeItem(K); try { localStorage.setItem('recebido', v); } catch {} // último envio, para copiar em enviar.html e investigar erro
    window.claude.use('db').then(b => b.doc('diag/recebido').delete()).catch(() => {}); // apaga o envio guardado durante o teste de 31/12; tirar esta linha depois
    const { read, rows } = window.LerPagina, r = read(JSON.parse(v)); r.few = !!r.x && rows(r.x) < 8; return r; };
})();
