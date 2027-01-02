'use strict';
// Share the wallet only with the same-origin application hosting this frame.
const paintHost=(()=>{
  try{
    const host=window.parent;
    if(!host||host===window||host.location.origin!==location.origin||
      host.document.body.dataset.currentGame!=='paint'||
      host.document.querySelector('#game-container iframe.game-frame')?.contentWindow!==window)return null;
    return host;
  }catch{return null}
})();
const sharedStars=paintHost?.GameWallet;
const paintPlayer=sharedStars?.accountId();
const accountScope=paintPlayer?'app:'+paintPlayer+':':'';
const playerCurrent=()=>!sharedStars||sharedStars.accountId()===paintPlayer;
if(paintHost){
  const params=new URLSearchParams(location.search);
  const insets=(top,bottom)=>{
    const style=document.documentElement.style;
    style.setProperty('--shell-top',Math.max(0,Number(top)||0)+'px');
    style.setProperty('--shell-bottom',Math.max(0,Number(bottom)||0)+'px');
  };
  insets(params.get('chromeTop'),params.get('chromeBottom'));
  window.addEventListener('message',e=>{
    if(e.origin===location.origin&&e.source===paintHost&&e.data?.type==='game-frame:insets')
      insets(e.data.top,e.data.bottom);
  });
  paintHost.postMessage({type:'game-frame:need-insets'},location.origin);
}
