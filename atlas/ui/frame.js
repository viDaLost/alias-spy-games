;(() => {
 function fps(){try{return localStorage.getItem('atlas.eco')==='true'?30:([30,60,90,120].includes(+localStorage.getItem('atlas.fps'))?+localStorage.getItem('atlas.fps'):60)}catch{return 60}}
 function release(){
  for(const m of document.querySelectorAll('audio,video')){m.pause();m.srcObject?.getTracks?.().forEach(t=>t.stop())}
  for(const c of document.querySelectorAll('canvas')){
   if(!c.width)continue;
   const gl=c.getContext('webgl2')||c.getContext('webgl');gl?.getExtension('WEBGL_lose_context')?.loseContext();c.width=0;c.height=0
  }
 }
 window.AtlasFrame={fps,release};
 document.addEventListener('visibilitychange',()=>document.documentElement.classList.toggle('a-paused',document.hidden));
})();
