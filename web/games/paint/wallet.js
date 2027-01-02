'use strict';
// An award belongs to the biblical subject, across both board sizes.
// Each subject has its own persistent marker. Replays cannot mint a second award.
const grades=['Мини','Средние','Большие'], hintCost=10;
const bySubject=new Map(paintings.map(x=>[x.id,x]));
const subjectOf=item=>item.original||(item.classic?bySubject.get(item.storageId):item);
const gradeOf=item=>{const w=subjectOf(item).w;return w===64?0:w===112?1:2};
const prize=item=>(gradeOf(item)+1)*10;
const prefix='scripture-pixels-awards-v1:'+accountScope,spendKey=prefix+'used';
const claimed=new Set();
let spent=0,walletReady=true;
function readWallet(){
  try{
    const next=new Set(paintings.filter(x=>localStorage.getItem(prefix+x.id)==='1').map(x=>x.id));
    const used=Number(localStorage.getItem(spendKey)||0);
    if(!Number.isSafeInteger(used)||used<0)throw Error('Unknown balance');
    claimed.clear();next.forEach(id=>claimed.add(id));spent=used;walletReady=playerCurrent()
  }catch{walletReady=false}
}
function balance(){
  if(sharedStars)return playerCurrent()?sharedStars.balance():0;
  let total=0;
  for(const id of claimed)total+=prize(bySubject.get(id));
  return Math.max(0,total-spent*hintCost)
}
function award(item){
  if(!finished(item)||!playerCurrent())return 0;
  const id=subjectOf(item).id;
  if(claimed.has(id))return 0;
  try{
    if(localStorage.getItem(prefix+id)==='1'){claimed.add(id);return 0}
    localStorage.setItem(prefix+id,'1');
    try{sharedStars?.add(prize(item),'paint-complete-'+id)}
    catch(error){localStorage.removeItem(prefix+id);throw error}
    claimed.add(id);return prize(item)
  }catch{walletReady=false;return 0}
}
function renderWallet(){
  const value=balance();
  $('#starCount').textContent=value;
  $('#score').setAttribute('aria-label','Баланс звёзд: '+value);
  $('#gameBalance').innerHTML=icon('star',18)+value;
  $('#gameBalance').setAttribute('aria-label','Баланс звёзд: '+value)
}
function walletBox(){
  readWallet();renderWallet();
  box('<h2 id="boxTitle">Мои звёзды</h2><div class="purse">'+icon('star',28)+' '+balance()+'</div><p>За первое прохождение каждого сюжета в любом режиме ты получаешь звёзды.</p>'+
    '<div class="costs"><span>Мини <b>+10 ★</b></span><span>Средняя <b>+20 ★</b></span><span>Большая <b>+30 ★</b></span></div>'+
    '<p>Одна подсказка стоит 10 звёзд. Она приблизит и обведёт нужную клетку. '+
    (sharedStars?'Звёзды общие с другими играми приложения.':'Звёзды общие для двух режимов раскраски в этом браузере.')+'</p>'+
    '<aside>Получено наград · '+claimed.size+' из 30<br>Куплено подсказок · '+spent+'</aside><button class="primary" onclick="modal.close()">Понятно</button>')
}
let offer=null;
function offerHint(){
  if(!pic||finished(pic)||pointers.size||!remaining[color])return;
  if(focusCell>=0&&valid(focusCell)){
    pointAt(focusCell);return
  }
  readWallet();renderWallet();offer=null;
  const total=balance(),allowed=walletReady&&total>=hintCost;
  if(allowed)offer={item:pic,number:color,used:spent};
  const description=!playerCurrent()?'Профиль изменился. Открой раскраску заново.':
    !walletReady?'Не удалось открыть хранилище браузера. Звёзды не списаны.':
    allowed?'Приблизить и обвести одну незакрашенную клетку цвета № '+(color+1)+'?':
    claimed.size===paintings.length?'Для подсказки нужно 10 звёзд. Все награды уже получены. Можно бесплатно приблизить картину и найти нужный номер.':
    'Для подсказки нужно 10 звёзд. За каждый новый раскрашенный сюжет ты получишь от 10 до 30 звёзд.';
  box('<h2 id="boxTitle">'+(allowed?'Купить подсказку?':walletReady?'Не хватает звёзд':'Подсказка недоступна')+'</h2><p>'+description+'</p>'+
    '<div class="purse">'+icon('star',22)+' '+total+(allowed?' → '+(total-hintCost):'')+'</div>'+
    (allowed?'<button id="buy" class="primary" onclick="buyHint()">Купить за 10 ★</button>':'')+
    '<button class="secondary" onclick="modal.close()">'+(allowed?'Отмена':'К раскраске')+'</button>')
}
function buyHint(){
  const request=offer;
  if(!request||!modal.open)return;
  offer=null;
  const buy=()=>{
    if(!modal.open||request.item!==pic||request.number!==color||finished(pic))return;
    readWallet();
    const target=nextCell();
    if(target<0||!walletReady||request.used!==spent||balance()<hintCost){modal.close();renderWallet();toast('Баланс изменился. Покупка отменена');return}
    try{
      localStorage.setItem(spendKey,String(spent+1));
      if(sharedStars){
        try{if(!sharedStars.spend(hintCost,'paint-hint').ok)throw Error('Insufficient stars')}
        catch(error){localStorage.setItem(spendKey,String(spent));throw error}
      }
    }
    catch{modal.close();toast('Не удалось сохранить покупку. Звёзды не списаны');return}
    spent++;modal.close();renderWallet();pointAt(target);toast('−10 ★ · Цвет № '+(color+1),1250)
  };
  if(window.navigator?.locks?.request)return window.navigator.locks.request(prefix+'lock',buy).catch(()=>{modal.close();toast('Покупка не выполнена')});
  return buy()
}
window.addEventListener('storage',e=>{
  if(e.key===null||e.key.startsWith(prefix)){readWallet();renderWallet();if(!gallery.hidden)showGallery()}
});
