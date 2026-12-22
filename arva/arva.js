/* ArVA widget: chat plus voice (browser speech, no extra cost). One file, no dependencies. */
(function(){
if(window.__arva)return;window.__arva=1;
var API='/arva/api/chat',KEY='arva-chat',hist=[],busy=false,speak=false;
var SR=window.SpeechRecognition||window.webkitSpeechRecognition,rec=null,heard=false;
try{hist=JSON.parse(sessionStorage.getItem(KEY)||'[]')}catch(e){}
var css='#arva-b{position:fixed;z-index:60;right:18px;bottom:72px;height:52px;padding:0 22px;border-radius:999px;border:1px solid rgba(238,241,244,.35);background:#0e1a2b;color:#eef1f4;font:600 16px/1 Inter,system-ui,sans-serif;cursor:pointer;display:flex;align-items:center;gap:10px;box-shadow:0 6px 24px rgba(0,0,0,.35)}'+
'#arva-b i{width:9px;height:9px;border-radius:50%;background:#7fd1ae;display:block}'+
'#arva-p{position:fixed;z-index:61;right:18px;bottom:18px;width:min(400px,calc(100vw - 36px));height:min(600px,calc(100dvh - 36px));display:none;flex-direction:column;background:#0e1a2b;color:#eef1f4;border:1px solid rgba(238,241,244,.22);border-radius:20px;overflow:hidden;font:400 16px/1.45 Inter,system-ui,sans-serif;box-shadow:0 16px 60px rgba(0,0,0,.5)}'+
'#arva-p.o{display:flex}#arva-b.o{display:none}'+
'#arva-h{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid rgba(238,241,244,.14)}'+
'#arva-h b{font-weight:600}#arva-h small{display:block;font-size:12px;opacity:.7}#arva-h .sp{flex:1}'+
'#arva-h button,#arva-f button{all:unset;cursor:pointer;min-width:40px;height:40px;display:grid;place-items:center;border-radius:12px;font-size:15px}'+
'#arva-h button:hover,#arva-f button:hover{background:rgba(238,241,244,.1)}#arva-h button[aria-pressed=true]{background:rgba(127,209,174,.22)}'+
'#arva-m{flex:1;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:10px;-webkit-overflow-scrolling:touch}'+
'#arva-m div.t{max-width:86%;padding:10px 14px;border-radius:16px;white-space:pre-wrap;overflow-wrap:anywhere}'+
'#arva-m .a{background:rgba(238,241,244,.1);align-self:flex-start}#arva-m .u{background:#eef1f4;color:#0e1a2b;align-self:flex-end}'+
'#arva-c{display:flex;flex-wrap:wrap;gap:8px;padding:0 16px 10px}#arva-c button{all:unset;cursor:pointer;padding:8px 13px;border:1px solid rgba(238,241,244,.3);border-radius:999px;font-size:14px}#arva-c button:hover{background:rgba(238,241,244,.1)}'+
'#arva-f{display:flex;gap:6px;padding:10px;border-top:1px solid rgba(238,241,244,.14)}'+
'#arva-f input{flex:1;min-width:0;height:44px;border-radius:12px;border:1px solid rgba(238,241,244,.25);background:rgba(238,241,244,.06);color:#eef1f4;padding:0 14px;font:16px Inter,system-ui,sans-serif}'+
'#arva-f .go{background:#eef1f4;color:#0e1a2b;font-weight:600;padding:0 16px}#arva-f .mic[aria-pressed=true]{background:#e8756b;color:#fff}'+
'#arva-b:focus-visible,#arva-p button:focus-visible,#arva-f input:focus-visible{outline:2px solid #7fd1ae;outline-offset:2px}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var el=function(t,a,h){var e=document.createElement(t);for(var k in a||{})e.setAttribute(k,a[k]);if(h!=null)e.innerHTML=h;return e};
var b=el('button',{id:'arva-b','aria-label':'Ask ArVA'},'<i></i>Ask ArVA');
var p=el('div',{id:'arva-p',role:'dialog','aria-label':'ArVA chat'});
p.innerHTML='<div id="arva-h"><div><b>ArVA</b><small>Architected Voice Agent. An AI.</small></div><span class="sp"></span>'+
(window.speechSynthesis?'<button id="arva-s" aria-pressed="false" aria-label="Speak replies">&#128266;</button>':'')+
'<button id="arva-x" aria-label="Close">&#10005;</button></div><div id="arva-m" aria-live="polite"></div><div id="arva-c"></div>'+
'<form id="arva-f" autocomplete="off"><input id="arva-i" placeholder="Ask about a build" maxlength="500" aria-label="Message">'+
(SR?'<button type="button" class="mic" aria-pressed="false" aria-label="Speak">&#127908;</button>':'')+'<button class="go">Send</button></form>';
document.body.appendChild(b);document.body.appendChild(p);
var m=p.querySelector('#arva-m'),i=p.querySelector('#arva-i'),chips=p.querySelector('#arva-c');
// keep page-level scroll, swipe and key handlers out of the panel
['wheel','touchstart','touchend','touchmove','keydown','keyup','pointermove'].forEach(function(n){[p,b].forEach(function(x){x.addEventListener(n,function(e){e.stopPropagation()},{passive:true})})});
function add(role,text){var d=el('div',{class:'t '+(role=='user'?'u':'a')});d.textContent=text;m.appendChild(d);m.scrollTop=m.scrollHeight;return d}
function save(){try{sessionStorage.setItem(KEY,JSON.stringify(hist.slice(-16)))}catch(e){}}
function say(t){if(!speak||!window.speechSynthesis)return;speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.rate=1.02;speechSynthesis.speak(u)}
function open(){p.classList.add('o');b.classList.add('o');if(!m.children.length){if(hist.length)hist.forEach(function(h){add(h.role,h.content)});else{add('assistant',"I'm ArVA, an AI. Ask about any of the builds, or leave a message for erik.");
 ['What does the Reddit Growth Kit do?','Tell me about Body & Brain Reboot','What is the Voice Sales Assistant?','Leave a message for erik'].forEach(function(q){var c=el('button',{type:'button'});c.textContent=q;c.onclick=function(){send(q)};chips.appendChild(c)})}}i.focus()}
function close(){p.classList.remove('o');b.classList.remove('o');if(window.speechSynthesis)speechSynthesis.cancel();b.focus()}
function send(t){t=(t||'').trim();if(!t||busy)return;busy=true;chips.innerHTML='';add('user',t);hist.push({role:'user',content:t});save();i.value='';
 var w=add('assistant','...');
 fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({messages:hist.slice(-12)})})
 .then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){w.textContent=d.reply;hist.push({role:'assistant',content:d.reply});save();say(d.reply)})
 .catch(function(){w.textContent='ArVA is unavailable right now. Try again in a minute.';hist.pop();save()})
 .then(function(){busy=false;heard=false;m.scrollTop=m.scrollHeight})}
window.arvaOpen=function(q){open();if(q)send(q)};b.onclick=open;p.querySelector('#arva-x').onclick=close;
p.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
p.querySelector('#arva-f').onsubmit=function(e){e.preventDefault();send(i.value)};
var sb=p.querySelector('#arva-s');if(sb)sb.onclick=function(){speak=!speak;sb.setAttribute('aria-pressed',speak);if(!speak)speechSynthesis.cancel()};
var mic=p.querySelector('.mic');
if(mic)mic.onclick=function(){
 if(rec){rec.stop();return}
 rec=new SR();rec.lang='en-US';rec.interimResults=false;rec.maxAlternatives=1;mic.setAttribute('aria-pressed','true');
 rec.onresult=function(e){var t=e.results[0][0].transcript;heard=true;speak=!!window.speechSynthesis;if(sb)sb.setAttribute('aria-pressed',speak);send(t)};
 rec.onend=function(){mic.setAttribute('aria-pressed','false');rec=null};rec.onerror=function(){};
 try{rec.start()}catch(e){rec=null;mic.setAttribute('aria-pressed','false')}};
})();
