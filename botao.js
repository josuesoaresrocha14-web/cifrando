// Código do favorito "Enviar para o app": só manda o texto da página aberta; quem acha a cifra é receber.js, no app.
// Assim, ajuste de leitura não exige instalar o favorito de novo. Sem % nem # no código: o Safari estraga ao colar.
// q = texto da cifra com o que ainda não foi desenhado na tela (innerText pula); n = estrutura do bloco, para investigar erro.
// O texto vai depois do # do endereço, que fica no navegador e não é enviado a servidor nenhum.
// O Cifra Club só monta o resto da música conforme a página desce: o botão desce até o fim da cifra e então envia (até 15 s).
window.BOTAO = app => "javascript:(function(){var d=document,h=d.querySelector('h1'),P=function(){return[].slice.call(d.querySelectorAll('pre'),0,20)},T=function(){return P().map(function(e){return e.textContent})},n=0,z=0,l=0,m=d.createElement('div');if(window.__env)return;window.__env=1;m.textContent='Lendo a cifra...';m.style.cssText='position:fixed;left:16px;right:16px;top:40vh;z-index:2147483647;padding:20px;border-radius:14px;background:rgb(14,90,115);color:white;font:bold 18px sans-serif;text-align:center';" +
  "function go(){m.remove();window.__env=0;location.href='" + app + "\\x23receber='+encodeURIComponent(JSON.stringify({v:3,d:d.title,h:h?h.innerText:'',s:S,p:P().map(function(e){return e.innerText||e.textContent}),q:T(),k:n,b:d.body.innerText.slice(0,60000)}))}" +
  "var S=String(getSelection());if(S.trim().length>40||!P().length)return go();d.body.appendChild(m);" +
  "(function f(){var c=T().join('').length,e=P().pop(),r=e.getBoundingClientRect().bottom;z=c==l&&r<=innerHeight?z+1:0;l=c;if(z>5||++n>100)return go();window.scrollBy({top:Math.max(0,Math.min(innerHeight*0.7,r-innerHeight+80)),behavior:'instant'});setTimeout(f,150)})()})()";
