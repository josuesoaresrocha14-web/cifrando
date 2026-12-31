// Código do favorito "Enviar para o app": só manda o texto da página aberta; quem acha a cifra é receber.js, no app.
// Assim, ajuste de leitura não exige instalar o favorito de novo. Sem % nem # no código: o Safari estraga ao colar.
// O texto vai depois do # do endereço, que fica no navegador e não é enviado a servidor nenhum.
window.BOTAO = app => "javascript:(function(){var d=document,h=d.querySelector('h1');location.href='" + app + "\\x23receber='+encodeURIComponent(JSON.stringify({v:2,d:d.title,h:h?h.innerText:'',s:String(getSelection()),p:[].map.call(d.querySelectorAll('pre'),function(e){return e.innerText||e.textContent}).slice(0,20),b:d.body.innerText.slice(0,60000)}))})()";
