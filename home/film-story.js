/* Home film story: plays the scene in view, thins the fog veil scene by scene. */
(function(){
  var fs=document.querySelector('.fs');if(!fs)return;
  var scenes=[].slice.call(fs.querySelectorAll('.sc'));
  var meter=document.getElementById('fsMeter');
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var current=null;var bar=document.querySelector('.shell-bar.is-float');
  function load(v){if(v&&!v.src&&v.dataset.src){v.src=v.dataset.src;}}
  function activate(sc){
    if(current===sc)return;current=sc;
    var f=parseFloat(sc.dataset.fog);
    fs.style.setProperty('--fog',f);
    if(meter)meter.textContent=Math.round(f*100)+'%';
    scenes.forEach(function(s,i){
      var on=s===sc;s.classList.toggle('is-on',on);if(on)s.classList.add('is-seen');
      var v=s.querySelector('video');if(!v)return;
      if(on){load(v);if(!reduce){var p=v.play();if(p&&p.catch)p.catch(function(){});}
        var nx=scenes[i+1]&&scenes[i+1].querySelector('video');if(nx){load(nx);nx.preload='auto';}}
      else if(!v.paused)v.pause();
    });
  }
  function tick(){
    var mid=innerHeight*0.55,best=null;
    scenes.forEach(function(s){var r=s.getBoundingClientRect();if(r.top<=mid&&r.bottom>mid)best=s;});
    var fr=fs.getBoundingClientRect();
    var past=fr.bottom<innerHeight*0.6;fs.classList.toggle('is-past',past);
    if(bar){bar.classList.toggle('is-solid',fr.bottom<80);bar.classList.toggle('is-light',fr.bottom<80);}
    if(best)activate(best);
  }
  var queued=false;
  addEventListener('scroll',function(){if(!queued){queued=true;requestAnimationFrame(function(){queued=false;tick();});}},{passive:true});
  addEventListener('resize',tick);
  tick();
})();
