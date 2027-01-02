'use strict';
const $=q=>document.querySelector(q), gallery=$('#gallery'), game=$('#game'), modal=$('#modal'), board=$('#board'), ctx=board.getContext('2d');
const paths={
  smile:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 14q4 5 8 0M8 9v1M16 9v1',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  moon:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
  grid:'M3 3h18v18H3zM9 3v18m6-18v18M3 9h18M3 15h18',
  palette:'M12 3a9 9 0 1 0 0 18c5 0-1-6 4-6h2c5 0 4-12-6-12ZM7 11v.1M10 7v.1M15 8v.1M18 11v.1',
  back:'M20 12H4m7-7-7 7 7 7',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2.2Q12 12 12 14m0 3v.1',
  x:'M6 6l12 12M6 18 18 6',undo:'M9 5 3 11l6 6m-6-6h11a6 6 0 0 1 6 6v2',
  fit:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
  light:'M9 18c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9zm1 3h4',check:'M4 12l5 5L20 6',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',down:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  brush:'M9 14 19 3a1.5 1.5 0 0 1 2 2L11 16m-2-2c-5-1-3 5-6 6 7 2 10-3 6-6Z',
  hand:'M7 12V6a1.75 1.75 0 1 1 3.5 0v5-7a1.75 1.75 0 1 1 3.5 0v7-5a1.75 1.75 0 1 1 3.5 0v6-3a1.75 1.75 0 1 1 3.5 0v6a7 7 0 0 1-7 7h-1c-4 0-5-2-7-5l-3-5q0-3 4 0l1 2'
};
function icon(id,s=22){
  const special={
    star:'<path fill="#f3a347" d="M10 1h4v5h3v2h6v5h-3v3h-3v6h-4v-2h-2v2H6v-6H4v-3H1V8h6V6h3z"/><path fill="#ffdf61" d="M10 1h4v5h3v2h6v3h-4v3h-3v5h-2v-2h-4v2H7v-5H5v-3H1V8h6V6h3z"/><path fill="#fff5bb" d="M10 6h2v3h-2zM6 9h4v2H6z"/>',
    play:'<path fill="currentColor" d="M6 3h3v2h3v2h3v2h3v2h3v3h-3v2h-3v2h-3v2H9v2H6z"/>'
  };
  return '<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24">'+(special[id]||'<path stroke="currentColor" stroke-width="2.1" fill="none" stroke-linecap="round" stroke-linejoin="round" d="'+paths[id]+'"/>')+'</svg>'
}
document.querySelectorAll('[data-icon]').forEach(b=>b.innerHTML=icon(b.dataset.icon));
function applyTheme(dark){
  document.documentElement.classList.toggle('theme-dark',dark);
  const control=$('#theme');
  control.innerHTML=icon(dark?'sun':'moon');
  control.setAttribute('aria-label',dark?'Светлая тема':'Тёмная тема');
  $('meta[name="theme-color"]').setAttribute('content',dark?'#151b37':'#eaf3ff')
}
function toggleTheme(){
  const dark=!document.documentElement.classList.contains('theme-dark');
  applyTheme(dark);
  if(paintHost?.AppTheme)return paintHost.AppTheme.set(dark?'dark':'light');
  try{localStorage.setItem('theme_choice_v1',dark?'dark':'light')}catch{}
}
let preference;
try{preference=localStorage.getItem('theme_choice_v1')}catch{}
applyTheme(preference==='dark'||(!preference&&window.matchMedia?.('(prefers-color-scheme: dark)').matches));
const fmt=n=>n.toLocaleString('ru-RU'), fraction=(n,total)=>n===total?100:Math.min(99,Math.floor(100*n/total));
const key=pic=>'scripture-pixels-v1-'+accountScope+pic.storageId;
let catalogue=paintings;
let squares=false, side=8, pageNumber=0, previousColor=-1;
const pageSize=16;
function toggleSquares(){
  if(!pic||pointers.size||finished(pic))return;
  squares=!squares;
  updatePanel();drawSoon();
  toast(squares?'Коснись своего номера, чтобы залить его в одном квадрате':'Веди по своему номеру до границы другого цвета')
}
function showPage(n){
  pageNumber=n;
  [...$('#pages').children].forEach((b,i)=>b.setAttribute('aria-pressed',n===i));
  [...$('#palette').children].forEach((b,i)=>b.hidden=Math.floor(i/pageSize)!==n)
}
let storageOK=true, tab=0, homeScroll=0, toastTimer;
function load(pic){
  pic.done=new Uint8Array(pic.cells.length);pic.count=0;pic.stamp=0;pic.chosen=0;
  try{
    const v=JSON.parse(localStorage.getItem(key(pic)));
    if(!v||typeof v.bits!=='string'||v.bits.length!==pic.cells.length)return;
    for(let i=0;i<v.bits.length;i++)if(v.bits[i]==='1'){pic.done[i]=1;pic.count++}
    pic.stamp=v.stamp;pic.chosen=v.chosen||0
  }catch{storageOK=false}
}
function save(){
  if(!pic)return;
  pic.chosen=color;
  try{localStorage.setItem(key(pic),JSON.stringify({bits:pic.done.join(''),stamp:pic.stamp,chosen:color}))}
  catch{storageOK=false;toast('Браузер не смог сохранить прогресс')}
}
function toast(msg,delay=2300){
  let t=$('#toast');t.hidden=false;t.textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,delay)
}
function preview(pic,scale=1,mono=false){
  const c=document.createElement('canvas'),g=c.getContext('2d');
  c.width=pic.w*scale;c.height=pic.h*scale;
  const colors=mono?pic.colors.map(hex=>{
    const v=Math.round(lum(hex));
    return 'rgb('+v+','+v+','+v+')'
  }):pic.colors;
  pic.cells.forEach((v,i)=>{g.fillStyle=colors[v];g.fillRect((i%pic.w)*scale,Math.floor(i/pic.w)*scale,scale,scale)});
  c.setAttribute('aria-hidden','true');return c
}
let kidsMode=false;
try{kidsMode=localStorage.getItem('scripture-pixels-mode'+accountScope)==='kids'}catch{}
const childById=new Map(childBoards.map(x=>[x.original.id,x]));
function switchMode(kids){
  kidsMode=kids;
  try{localStorage.setItem('scripture-pixels-mode'+accountScope,kids?'kids':'normal')}catch{}
  tab=0;showGallery()
}
function jumpToGrade(g){
  const block=$('#grade'+g);
  if(block)block.scrollIntoView({block:'start'})
}
$('#normalMode').innerHTML=icon('grid',22)+'Обычный';
$('#kidsMode').innerHTML=icon('smile',24)+'Для детей';
const tabs=document.querySelectorAll('nav button');
tabs.forEach((b,i)=>b.onclick=()=>{tab=i;showGallery()});
const finished=pic=>pic.count===pic.cells.length, active=pic=>pic.count>0&&!finished(pic);
const plural=new Intl.PluralRules('ru');
function colorCount(n){return n+' '+({one:'цвет',few:'цвета'}[plural.select(n)]||'цветов')}
function showGallery(){
  const boards=kidsMode?paintings.map(x=>childById.get(x.id)):paintings;
  const wins=boards.filter(finished).length;
  if(playerCurrent())paintHost?.AppPresenceContext?.setGameState?.('paint',{
    phase:'menu',kids:kidsMode,completed:wins
  });
  $('#normalMode').setAttribute('aria-pressed',!kidsMode);
  $('#kidsMode').setAttribute('aria-pressed',kidsMode);
  $('#modeNote').hidden=!kidsMode;
  $('#sizes').hidden=tab!==0;
  renderWallet();
  $('#summaryText').textContent=wins+' из '+paintings.length;
  const count=boards.reduce((n,x)=>n+x.count,0);
  const total=boards.reduce((n,x)=>n+x.cells.length,0);
  $('#overall').style.width=(100*count/total)+'%';
  $('#overall').parentElement.title=fmt(count)+' из '+fmt(total)+' клеток';
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===tab));
  const cards=$('#cards'),spot=$('#spotlight');
  cards.replaceChildren();spot.replaceChildren();
  spot.hidden=true;
  if(!tab){
    grades.forEach((name,g)=>{
      const list=boards.filter(item=>gradeOf(item)===g);
      group(name,list,'shelf',g)
    })
  }else{
    const list=catalogue.filter(x=>!!x.kids===kidsMode).filter(tab===1?active:finished).sort((a,b)=>b.stamp-a.stamp);
    if(list.length)group(tab===1?'Продолжить раскрашивание':'Готовые картины',list,'saved');
    else cards.innerHTML='<div class="empty">'+icon(tab===1?'brush':'star',40)+'<p>'+(tab===1?'Здесь появятся начатые картины.':'Закончи первую картину, чтобы получить звезду.')+'</p><button class="primary" onclick="tabs[0].click()">Выбрать картину</button></div>'
  }
  function group(title,list,layout,g){
    const block=document.createElement('section'),grid=document.createElement('div');
    if(g!=null)block.id='grade'+g;
    block.innerHTML='<div class="row heading"><h2>'+title+'</h2>'+(g==null?'':'<span>'+list.filter(finished).length+' / '+list.length+'</span><b>+'+prize(list[0])+' ★</b>')+'</div>';
    grid.className='cards '+layout;
    list.forEach(item=>{
      if(item.w>item.h)block.append(cardFor(item,true));
      else grid.append(cardFor(item,false))
    });
    if(list.some(x=>x.w>x.h))grid.className+=' withHero';
    block.append(grid);cards.append(block)
  }
}
function cardFor(item,hero){
  const b=document.createElement('button'),pct=fraction(item.count,item.cells.length);
  const status=finished(item)?icon('star',17)+' Готово':active(item)?(pct?pct+'%':'&lt;1%'):'';
  const earned=claimed.has(subjectOf(item).id);
  const badge=(item.classic?'Ранний вариант · ':'')+status;
  b.className=hero?'feature':'card'+(item.w>item.h?' panorama':'');
  if(hero){
    b.innerHTML='<figure></figure><div class="copy"><small>'+icon('grid',15)+' '+item.w+' × '+item.h+' · '+colorCount(item.colors.length)+'</small><b>'+item.title+'</b><span class="play">'+(finished(item)?'Открыть':active(item)?'Продолжить':'Раскрасить')+' '+icon('play',17)+'</span></div>';
  }else{
    const tag=badge||(earned?'★ Получено':'');
    b.innerHTML='<figure>'+(tag?'<span class="tag '+(item.w<100?'mini':'')+'">'+tag+'</span>':'')+'</figure><div class="info"><b>'+item.title+'</b><div class="meta"><span>'+icon('grid',14)+item.w+' × '+item.h+'</span><span aria-label="'+colorCount(item.colors.length)+'">'+icon('palette',15)+item.colors.length+'</span></div></div>'
  }
  b.querySelector('figure').prepend(preview(item.original||item,1,!finished(item)));
  if(active(item)){
    const meter=document.createElement('div');meter.className='track';
    meter.innerHTML='<div style="width:'+100*item.count/item.cells.length+'%"></div>';b.append(meter)
  }
  b.onclick=()=>openGame(item);return b
}
function box(content){
  modal.querySelector('article').innerHTML=content;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0
}
function help(){
  const rules=[
    ['grid','Выбери цвет. В режиме «Квадраты» коснись клетки с этим номером. Закрасятся все такие клетки только внутри одного квадрата. Проведи пальцем, чтобы сдвинуть картину.'],
    ['brush','Нажми на сетку, чтобы перейти к кисти. Веди по своему номеру. На другом цвете мазок остановится. Чтобы продолжить, подними палец и начни новый мазок.'],
    ['brush','В режиме кисти удерживай палец на нужной клетке, чтобы залить соседние клетки того же номера, соединённые сторонами.'],
    ['palette','В галерее картина станет цветной, когда ты закрасишь её полностью. Обычный и детский режимы сохраняют прогресс отдельно.'],
    ['plus','Увеличь картину двумя пальцами или кнопкой «+», чтобы увидеть мелкие номера.'],
    ['hand','Перемещай картину двумя пальцами или тяни за место, где нет выбранного цвета. Номера под счётчиком переключают страницы палитры.'],
    ['light','Подсказка стоит 10 звёзд. Подтверди покупку, чтобы найти незакрашенную клетку выбранного цвета. Приближение бесплатно.'],
    ['star','За первое прохождение сюжета получишь 10, 20 или 30 звёзд в зависимости от размера. Награда одна на оба режима.'],
    ['book','Нажми на название над картиной, чтобы прочесть библейскую историю.']
  ];
  box('<h2 id="boxTitle">Как играть</h2>'+rules.map(([k,t])=>'<p class="row">'+icon(k,24)+t+'</p>').join('')+'<aside>'+(storageOK?'Прогресс сохраняется в этом браузере.':'Сохранение в этом браузере недоступно.')+'</aside><button class="primary" onclick="modal.close()">Понятно</button>')
}
function storyBox(added=0){
  let win=finished(pic);
  box('<h2 id="boxTitle">'+(win?'Картина готова!':pic.title)+'</h2><aside class="row">'+(win?icon('star')+pic.title+' · ':'')+pic.ref+'</aside><p>'+pic.story+'</p><p><b>'+pic.question+'</b></p>'+(win?'<button class="primary" onclick="download()">'+icon('down')+'Сохранить PNG</button><button class="secondary" onclick="goHome()">К картинам</button>':'<button class="primary" onclick="modal.close()">Продолжить</button>')+(pic.count?'<button class="secondary" onclick="confirmReset()">Начать заново</button>':''));
  if(win){
    const summary=document.createElement('div');summary.className='prize';
    summary.textContent=added?'+'+added+' ★   ·   Баланс '+balance()+' ★':claimed.has(subjectOf(pic).id)?'Награда уже получена · '+balance()+' ★':'Звёзды не сохранены. Проверь хранилище браузера.';
    const content=modal.querySelector('article');content.prepend(summary);content.prepend(preview(pic.original||pic));
    if(pic.kids){
      const gift=document.createElement('button');gift.className='secondary';gift.textContent='Сохранить подробную картину';gift.onclick=()=>download(pic.original);content.append(gift)
    }
  }
}
function confirmReset(){
  box('<h2 id="boxTitle">Начать заново?</h2><p>Только картина «'+pic.title+'» будет очищена. Это действие нельзя отменить.</p><button class="primary" onclick="modal.close()">Отмена</button><button class="secondary" onclick="resetPicture()">Очистить картину</button>')
}
function resetPicture(){
  modal.close();pic.count=0;pic.done.fill(0);pic.chosen=0;pic.stamp=0;startBoard();save()
}
function download(image=pic){
  const a=document.createElement('a');a.href=preview(image,Math.ceil(1600/image.w)).toDataURL('image/png');a.download=image.id+'-pixel.png';modal.append(a);a.click();a.remove()
}
let pic=null,color=0,remaining=[],historyStack=[],stroke=[],focusCell=-1,highlightEnd=0;
function openGame(item,push=true){
  if(gallery.hidden===false)homeScroll=window.scrollY;
  if(push)history.pushState({paint:item.id},'','#'+item.id);
  pic=item;kidsMode=!!item.kids;game.dataset.mode=kidsMode?'kids':'normal';gallery.hidden=true;game.hidden=false;window.scrollTo(0,0);
  $('#name').textContent=pic.title;$('#ref').innerHTML=icon('book',15)+pic.ref;
  startBoard();
  if(finished(pic))storyBox();
  else if(pic.kids&&!pic.count)toast('Найди синие клетки с цифрой '+(color+1),2600)
  else if(squares)toast('Нажми на № '+(color+1)+' · заливка в одном квадрате',3000)
  else if(!pic.count)toast('Веди по клеткам № '+(color+1)+' или удерживай для заливки',3400)
}
function goHome(){
  if(modal.open)modal.close();
  if(history.state?.paint)history.back();
  else{history.replaceState(null,'',location.pathname+location.search);leave()}
}
function leave(){
  if(modal.open)modal.close();
  endGesture();save();pic=null;game.hidden=true;gallery.hidden=false;$('#toast').hidden=true;
  showGallery();window.scrollTo(0,homeScroll)
}
window.addEventListener('popstate',()=>{
  let next=catalogue.find(x=>'#'+x.id===location.hash);
  leave();if(next)openGame(next,false)
});
function startBoard(){
  pointers.clear();gesture=null;historyStack=[];stroke=[];focusCell=-1;
  $('#squareMark').hidden=true;
  remaining=pic.colors.map(()=>0);
  pic.cells.forEach((v,i)=>{if(!pic.done[i])remaining[v]++});
  color=remaining[pic.chosen]?pic.chosen:Math.max(0,remaining.findIndex(n=>n>0));
  squares=!pic.classic&&!pic.kids;
  side=pic.kids?4:pic.w<=64?8:pic.w===112?14:16;
  previousColor=-1;
  const pages=$('#pages');pages.replaceChildren();pages.hidden=pic.colors.length<=pageSize;
  for(let i=0;i<pic.colors.length;i+=pageSize){
    const b=document.createElement('button');
    b.textContent=(i+1)+'–'+Math.min(i+pageSize,pic.colors.length);
    b.onclick=()=>showPage(i/pageSize);
    pages.append(b)
  }
  const palette=$('#palette');palette.replaceChildren();
  palette.style.gridTemplateColumns=pic.kids?'repeat('+Math.ceil(pic.colors.length/2)+',minmax(0,1fr))':'';
  pic.colors.forEach((hex,i)=>{
    const b=document.createElement('button');b.className='swatch';b.style.backgroundColor=hex;
    b.style.color=lum(hex)>147?'#151426':'#fff';b.onclick=()=>select(i);palette.append(b)
  });
  prepareOverview();updatePanel();resize(true)
}
function select(i){
  if(pointers.size||!remaining[i])return;
  color=i;focusCell=-1;$('#toast').hidden=true;updatePanel();drawSoon();save()
}
function updatePanel(){
  const done=finished(pic),pct=fraction(pic.count,pic.cells.length);
  if(playerCurrent())paintHost?.AppPresenceContext?.setGameState?.('paint',{
    phase:done?'finished':'playing',kids:!!pic.kids,subject:subjectOf(pic).id,
    percent:pct,completed:(pic.kids?childBoards:paintings).filter(finished).length
  });
  $('#bar').style.width=100*pic.count/pic.cells.length+'%';$('#percent').textContent=pic.count&&pct===0?'<1%':pct+'%';
  $('#undo').disabled=!historyStack.length;$('#hint').disabled=done;
  $('#squares').setAttribute('aria-pressed',squares);
  $('#squares').disabled=done;$('#paintPanel').hidden=done;$('#finish').hidden=!done;
  if(done)return;
  if(color!==previousColor){showPage(Math.floor(color/pageSize));previousColor=color}
  $('#current').textContent=(squares?'Квадраты':'Кисть')+' · № '+(color+1);
  $('#remaining').textContent=squares?'Осталось квадратов · '+countSquares():'Осталось клеток · '+fmt(remaining[color]);
  [...$('#palette').children].forEach((b,i)=>{
    b.setAttribute('aria-pressed',i===color);
    b.setAttribute('aria-label','Цвет '+(i+1)+', осталось '+remaining[i]);
    b.disabled=!remaining[i];
    if(b.dataset.complete!==String(b.disabled)){b.innerHTML=b.disabled?icon('check',18):i+1;b.dataset.complete=b.disabled}
  })
}
function lum(s){return [0.299,.587,.114].reduce((n,k,i)=>n+k*parseInt(s.substr(i*2+1,2),16),0)}
// Camera uses CSS pixels. Render only visible cells on the physical pixel grid.
let W=0,H=0,dpr=1,z=1,min=1,max=64,X=0,Y=0,raf=0,gray=[];
function resize(reset=false){
  if(!pic)return;
  const w=board.clientWidth,h=board.clientHeight;
  if(!w||!h)return;
  if(w===W&&h===H&&!reset)return;
  let cx=(W/2-X)/z,cy=(H/2-Y)/z,wasFit=z<=min+.01;
  W=w;H=h;dpr=Math.min(window.devicePixelRatio||1,3);
  board.width=Math.round(W*dpr);board.height=Math.round(H*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  min=Math.min((W-20)/pic.w,(H-20)/pic.h);max=Math.max(min,66);
  gray=pic.colors.map(s=>{const v=Math.round(134+lum(s)*.47);return 'rgb('+v+','+v+','+Math.min(255,v+3)+')'});
  if(reset||wasFit)fit();else{z=Math.max(min,z);X=W/2-cx*z;Y=H/2-cy*z;clamp()}
}
function fit(){z=min;X=(W-pic.w*z)/2;Y=(H-pic.h*z)/2;clamp()}
function clamp(){
  const bound=(x,width,size)=>size<=width?(width-size)/2:Math.min(16,Math.max(width-16-size,x));
  X=bound(X,W,pic.w*z);Y=bound(Y,H,pic.h*z);drawSoon()
}
function zoom(f,x=W/2,y=H/2){
  let old=z;z=Math.min(max,Math.max(min,z*f,f>1&&z<11?16:0));X=x-(x-X)*z/old;Y=y-(y-Y)*z/old;clamp()
}
function nextCell(){
  const {w,cells,done}=pic;
  let best=Infinity,index=-1;
  cells.forEach((v,i)=>{
    if(v!==color||done[i])return;
    const d=Math.hypot(X+(i%w+.5)*z-W/2,Y+(Math.floor(i/w)+.5)*z-H/2);
    if(d<best){best=d;index=i}
  });
  return index
}
function pointAt(index){
  const {w}=pic;
  $('#toast').hidden=true;
  z=Math.max(z,Math.min(26,Math.min(W,H)/9));
  X=W/2-(index%w+.5)*z;Y=H/2-(Math.floor(index/w)+.5)*z;
  focusCell=index;highlightEnd=performance.now()+2400;clamp()
}
function drawSoon(){if(!raf)raf=requestAnimationFrame(draw)}
// At overview scale a grid line could cover the entire pixel. Draw the
// indexed image into a small offscreen canvas, avoiding 50,000 fill calls.
const overview=document.createElement('canvas'), tiny=overview.getContext('2d');
let imageBuffer, tones, neutral;
function prepareOverview(){
  overview.width=pic.w;overview.height=pic.h;
  imageBuffer=tiny.createImageData(pic.w,pic.h);
  tones=pic.colors.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));
  neutral=pic.colors.map(c=>{let v=108+lum(c)*.56;return [v,v,v+4]})
}
function drawOverview(){
  const target=imageBuffer.data,marked=[52,52,159],{cells,done,w,h}=pic;
  for(let i=0,j=0;i<cells.length;i++,j+=4){
    const c=cells[i],rgb=done[i]?tones[c]:c===color?marked:neutral[c];
    target[j]=rgb[0];target[j+1]=rgb[1];target[j+2]=rgb[2];target[j+3]=255
  }
  tiny.putImageData(imageBuffer,0,0);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(overview,X,Y,w*z,h*z)
}
function draw(){
  raf=0;if(!pic||!W||!H)return;
  const {cells,done,colors,w,h}=pic;
  ctx.clearRect(0,0,W,H);
  if(z<=min+.01){
    ctx.save();ctx.fillStyle='#fff';ctx.shadowColor='rgba(36,52,131,.24)';ctx.shadowBlur=14;ctx.shadowOffsetY=5;
    ctx.fillRect(X-4,Y-4,pic.w*z+8,pic.h*z+8);ctx.restore()
  }
  $('#numberZoom').hidden=z>=11||finished(pic)||H-pic.h*z<93;
  if(z<7||finished(pic)){drawOverview();drawSquares();return}
  let size=Math.min(26,Math.round(z*(pic.kids ? .66 : .56))),labels=z>=(pic.kids?8:11),grid=finished(pic)?0:1/dpr;
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='600 '+size+'px Arial,sans-serif';
  let sx=Math.max(0,Math.floor(-X/z)),sy=Math.max(0,Math.floor(-Y/z));
  const round=v=>Math.round(v*dpr)/dpr;
  ctx.fillStyle='#a5afc7';ctx.fillRect(round(X),round(Y),round(w*z),round(h*z));
  for(let y=sy;y<Math.min(h,(H-Y)/z);y++){
    let top=round(Y+y*z),bottom=round(Y+(y+1)*z);
    for(let x=sx;x<Math.min(w,(W-X)/z);x++){
      const i=y*w+x,v=cells[i],hi=v===color&&!done[i];
      let left=round(X+x*z),right=round(X+(x+1)*z);
      ctx.fillStyle=done[i]?colors[v]:hi?(pic.kids?'#375ada':'#403bad'):(pic.kids?'#f5f8ff':gray[v]);
      const gap=done[i]?0:grid;
      ctx.fillRect(left,top,right-left-gap,bottom-top-gap);
      if(!done[i]&&labels){
        ctx.fillStyle=hi?'#fff':'#434051';
        ctx.fillText(v+1,(left+right-gap)/2,(top+bottom-gap)/2+.45,z-1)
      }
    }
  }
  drawSquares();
  if(focusCell>=0&&!done[focusCell]){
    const t=Math.max(0,(highlightEnd-performance.now())/180);
    let x=X+(focusCell%w)*z,y=Y+Math.floor(focusCell/w)*z;
    ctx.strokeStyle='#ffb51e';ctx.lineWidth=3;ctx.strokeRect(x,y,z,z);
    ctx.beginPath();ctx.arc(x+z/2,y+z/2,z*(.95+.19*Math.sin(t)),0,2*Math.PI);ctx.stroke();if(t>0)drawSoon()
  }
}
function hit(x,y){
  let a=Math.floor((x-X)/z),b=Math.floor((y-Y)/z);
  return a<0||b<0||a>=pic.w||b>=pic.h?-1:b*pic.w+a
}
function valid(i){return i>=0&&!pic.done[i]&&pic.cells[i]===color}
function paint(i){
  if(!valid(i))return;
  pic.done[i]=1;pic.count++;remaining[color]--;stroke.push(i);drawSoon()
}
// Board coordinates keep the same square boundaries at every zoom level.
function squareOrigin(index){
  const col=index%pic.w,row=Math.floor(index/pic.w);
  return [col-col%side,row-row%side]
}
function countSquares(){
  const columns=Math.ceil(pic.w/side);
  const seen=new Set();
  for(let i=0;i<pic.cells.length;i++)if(valid(i)){
    seen.add(Math.floor(i/(pic.w*side))*columns+Math.floor((i%pic.w)/side))
  }
  return seen.size
}
function fillSquare(index){
  if(!valid(index))return;
  const [col,row]=squareOrigin(index);
  for(let y=row;y<Math.min(row+side,pic.h);y++)
    for(let x=col;x<Math.min(col+side,pic.w);x++)paint(y*pic.w+x)
}
function showSquareResult(x,y){
  const mark=$('#squareMark');
  if(!mark.animate||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
  mark.getAnimations().forEach(animation=>animation.cancel());
  mark.textContent='✓ '+stroke.length;
  mark.style.left=Math.max(36,Math.min(W-36,x))+'px';
  mark.style.top=Math.max(54,y-18)+'px';
  mark.hidden=false;
  mark.animate([{opacity:1,translate:'0 0'},{opacity:1,offset:.55},{opacity:0,translate:'0 -20px'}],
    {duration:650,easing:'ease-out'}).onfinish=()=>{mark.hidden=true}
}
function drawSquares(){
  if(!squares||finished(pic))return;
  ctx.save();
  ctx.fillStyle='rgba(29,34,98,.38)';
  for(let x=side;x<pic.w;x+=side)ctx.fillRect(X+x*z-.75,Y,1.5,pic.h*z);
  for(let y=side;y<pic.h;y+=side)ctx.fillRect(X,Y+y*z-.75,pic.w*z,1.5);
  if(gesture?.mode==='pending'&&valid(gesture.index)){
    const [x,y]=squareOrigin(gesture.index);
    ctx.strokeStyle='#ffbb2a';ctx.lineWidth=3;
    ctx.strokeRect(X+x*z,Y+y*z,Math.min(side,pic.w-x)*z,Math.min(side,pic.h-y)*z)
  }
  ctx.restore()
}
function fillArea(index){
  if(!valid(index))return;
  const stack=[index],w=pic.w;
  while(stack.length){
    const i=stack.pop();
    if(!valid(i))continue;
    paint(i);
    if(i%w>0)stack.push(i-1);
    if(i%w<w-1)stack.push(i+1);
    if(i>=w)stack.push(i-w);
    if(i<pic.done.length-w)stack.push(i+w)
  }
}
function finishStroke(){
  if(!stroke.length||!pic)return;
  historyStack.push({color,indices:stroke});stroke=[];
  if(historyStack.length>120)historyStack.shift();
  pic.stamp=Date.now();
  if(!remaining[color]&&!finished(pic)){
    do{color=(color+1)%remaining.length}while(!remaining[color]);
    toast('Цвет готов! Дальше № '+(color+1),1500)
  }
  save();updatePanel();drawSoon();
  if(finished(pic)){focusCell=-1;$('#toast').hidden=true;const added=award(pic);renderWallet();storyBox(added)}
}
function undoStroke(){
  if(pointers.size||!historyStack.length)return;
  const last=historyStack.pop();color=last.color;
  last.indices.forEach(i=>{pic.done[i]=0;pic.count--;remaining[color]++});
  $('#toast').hidden=true;save();updatePanel();drawSoon()
}
// A pending touch becomes either a brush stroke or a pinch without a stray dot.
const pointers=new Map();
let gesture=null,holdTimer;
function pos(e){const rect=board.getBoundingClientRect();return {x:e.clientX-rect.left,y:e.clientY-rect.top}}
function pair(){
  const [a,b]=pointers.values();
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(3,Math.hypot(a.x-b.x,a.y-b.y))}
}
board.onpointerdown=e=>{
  if(e.button!==0||pointers.size>=2)return;
  e.preventDefault();board.setPointerCapture(e.pointerId);
  $('#toast').hidden=true;
  const point=pos(e);pointers.set(e.pointerId,point);
  clearTimeout(holdTimer);
  if(pointers.size===2){
    finishStroke();gesture={mode:'pinch',...pair()};drawSoon();return
  }
  let index=hit(point.x,point.y);
  gesture={mode:'pending',index,...point};
  const pending=gesture;
  if(squares){drawSoon();return}
  if(valid(index))holdTimer=setTimeout(()=>{
    if(gesture!==pending||gesture.mode!=='pending'||!valid(index))return;
    gesture.mode='filled';fillArea(index);
    toast('Залито клеток · '+stroke.length,1000)
  },430)
};
function move(e){
  if(!gesture||!pointers.has(e.pointerId))return;
  const pt=pos(e),g=gesture;pointers.set(e.pointerId,pt);
  if(g.mode==='filled'||g.mode==='stopped')return;
  if(g.mode==='pinch'){
    let next=pair(),old=z;
    z=Math.min(max,Math.max(min,z*next.d/g.d));
    X=next.x-(g.x-X)*z/old;Y=next.y-(g.y-Y)*z/old;
    Object.assign(g,next);clamp();return
  }
  const dx=pt.x-g.x,dy=pt.y-g.y,dist=Math.hypot(dx,dy);
  if(g.mode==='pending'){
    if(dist<(squares?7:3))return;
    clearTimeout(holdTimer);
    g.mode=!squares&&valid(g.index)?'draw':'pan'
  }
  if(g.mode==='pan'){X+=dx;Y+=dy;clamp()}
  else{
    // Interpolate fast swipes. The first foreign number ends this stroke,
    // even if the pointer subsequently comes back to the selected colour.
    const n=Math.max(1,Math.ceil(dist/(z*.25)));
    for(let i=0;i<=n;i++){
      const index=hit(g.x+dx*i/n,g.y+dy*i/n);
      if(index<0||pic.cells[index]!==color){g.mode='stopped';break}
      paint(index)
    }
  }
  Object.assign(g,pt)
}
board.onpointermove=move;
function release(e){
  if(!pointers.has(e.pointerId))return;
  clearTimeout(holdTimer);
  if(e.type==='pointerup'){
    move(e);
    if(gesture.mode==='pending'){
      const {x,y,index}=gesture;
      if(valid(index)){
        if(squares){fillSquare(index);showSquareResult(x,y)}
        else paint(index)
      }else if(index>=0&&!pic.done[index]){
        if(z<14)zoom(19/z,x,y);
        else toast('Здесь нужен цвет № '+(pic.cells[index]+1),1100)
      }
    }
  }
  pointers.delete(e.pointerId);finishStroke();drawSoon();
  gesture=pointers.size?{mode:'pan',...pointers.values().next().value}:null
}
function endGesture(){clearTimeout(holdTimer);pointers.clear();gesture=null;finishStroke()}
board.onpointercancel=board.onpointerup=board.onlostpointercapture=release;
board.addEventListener('wheel',e=>{
  e.preventDefault();const {x,y}=pos(e);zoom(Math.exp(-e.deltaY*.002),x,y)
},{passive:false});
board.oncontextmenu=e=>e.preventDefault();
new ResizeObserver(()=>resize()).observe(board);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&pic){endGesture();save()}});
window.addEventListener('pagehide',()=>{endGesture();save()});
paintings.forEach(load);childBoards.forEach(load);
originals.forEach(load);
catalogue=paintings.concat(childBoards,originals.filter(item=>item.count>0));
readWallet();
if(sharedStars){
  const refresh=()=>renderWallet();
  paintHost.addEventListener('app:stars-changed',refresh);
  window.addEventListener('pagehide',()=>paintHost.removeEventListener('app:stars-changed',refresh),{once:true});
}
catalogue.filter(finished).forEach(award);
showGallery();
let initial=catalogue.find(x=>'#'+x.id===location.hash);
if(initial)openGame(initial,false);
if(!storageOK)toast('Сохранение в этом браузере недоступно');
