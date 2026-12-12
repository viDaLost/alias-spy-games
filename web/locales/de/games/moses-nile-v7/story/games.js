(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const stage = byId('activity'), river = byId('river-play');
  const svg = (paths, box = '0 0 100 100') =>
    '<svg aria-hidden="true" viewBox="' + box + '">' + paths + '</svg>';
  const hand = svg('<path d="M37 53V17a8 8 0 0 1 16 0v24c1-10 15-10 15 0v5c2-9 13-7 13 1v6c4-7 12-4 12 4 0 19-9 24-10 33H42C35 76 25 68 13 56c-6-7 3-17 11-11z" fill="#fff5ce" stroke="#573424" stroke-width="5" stroke-linejoin="round"/><path d="M40 89h43" stroke="#49c6bb" stroke-width="11" stroke-linecap="round"/>');
  const heart = svg('<path d="M50 89C-40 29 28-14 50 26 74-14 140 29 50 89" fill="#ff6883" stroke="#ffead5" stroke-width="5"/>');
  const foot = svg('<g transform="rotate(18 50 50)" fill="#fff2b0"><ellipse cx="46" cy="50" rx="19" ry="23"/><ellipse cx="40" cy="74" rx="13" ry="12"/><circle cx="61" cy="17" r="9"/><circle cx="44" cy="16" r="6"/><circle cx="32" cy="21" r="5"/><circle cx="23" cy="29" r="4"/></g>');
  const butterfly = svg('<g fill="#ff9846" stroke="#582949" stroke-width="3"><path d="M49 52C-8-28-8 46 25 55 0 94 52 98 49 52Z"/><path d="M51 52C108-28 108 46 75 55 100 94 48 98 51 52Z"/></g><g fill="#ffdd6b"><circle cx="23" cy="33" r="9"/><circle cx="77" cy="33" r="9"/><circle cx="31" cy="67" r="7"/><circle cx="69" cy="67" r="7"/></g><path d="M42 25Q50 34 50 40T58 25" fill="none" stroke="#40263b" stroke-width="3"/><ellipse cx="50" cy="55" rx="5" ry="20" fill="#40263b"/>');
  const duck = svg('<ellipse cx="50" cy="84" rx="44" ry="7" stroke="#fff9cd" stroke-width="3" fill="#28849380"/><path fill="#ffe172" stroke="#b86014" stroke-width="3" d="M29 56C4 19 70 3 62 48Q74 59 92 44C92 90 45 93 29 78Q16 68 29 56Z"/><path d="M39 59Q60 66 77 57Q57 91 39 69" fill="#ffb430"/><path d="M1 43L25 38 26 51Q13 54 1 43" fill="#ff7a24"/><circle cx="34" cy="34" r="5" fill="#241733"/><circle cx="33" cy="32" r="2" fill="#fff"/>');
  const star = svg('<path d="M50 5 64 34 96 39 73 62 79 94 50 78 21 94 27 62 4 39 36 34Z" fill="#ffcf4f" stroke="#fff5b0" stroke-width="5" stroke-linejoin="round"/><path fill="#fff5ba" d="M50 12V54L13 42 39 38Z"/>');
  const flower = svg('<ellipse cx="50" cy="78" rx="48" ry="14" fill="#248860" stroke="#a9d57d" stroke-width="3"/><g stroke="#fff5d5" stroke-width="2.5" fill="currentColor"><path d="M50 80Q10 46 50 6Q90 46 50 80"/><path d="M50 80Q9 75 12 24Q52 36 50 80M50 80Q91 75 88 24Q48 36 50 80"/><path d="M50 80Q10 89 3 50Q33 49 50 80M50 80Q90 89 97 50Q67 49 50 80"/></g><ellipse cx="50" cy="69" rx="14" ry="9" fill="#ffe378"/>');
  const assets = [flower,butterfly,duck,star,flower];
  const point = (el,x,y) => {
    el.style.left = x+'%';
    el.style.top = y+'%';
  };
  function add(parent, cls, html, x, y, label) {
    const node = document.createElement(label ? 'button' : 'span');
    node.className = cls;
    node.innerHTML = html;
    if (label) { node.type='button'; node.setAttribute('aria-label',label); }
    point(node,x,y);
    parent.append(node);
    return node;
  }
  function burst(root,x,y,shape=star) {
    for(let i=0;i<6;i++) {
      const spark = add(root,'sparkle',shape,x,y);
      const angle = Math.PI*i/3;
      spark.style.setProperty('--dx',Math.cos(angle)*64+'px');
      spark.style.setProperty('--dy',Math.sin(angle)*58-20+'px');
      setTimeout(()=>spark.remove(),760);
    }
  }
  function reeds(side) {
    const colors=['#255e3d','#398354','#608d27','#83a52f','#467a35'];
    let paths='';
    for(let i=0;i<12;i++){
      const left = 2+(i*29)%65, tip = (i*37+53)%97, top = (i*13)%49;
      paths += '<g transform="translate('+left+' 112)"><path d="M0 0Q-25 -50 '+(tip-left)+' '+(top-112)+'Q-2 -40 9 0" fill="'+colors[i%5]+'" stroke="#2e6326" stroke-width=".5"/><path d="M4 0Q-11 -50 '+(tip-left)+' '+(top-112)+'" stroke="#daea73" fill="none" opacity=".8" stroke-width=".9"/></g>';
    }
    return svg('<g transform="'+(side?'translate(100 0) scale(-1 1)':'')+'">'+paths+'</g>','0 0 100 110');
  }
  let timer, cue, solved, step, actions, page, finish, prompt, drawTile;
  function cancel() {
    clearTimeout(timer);
    stage.replaceChildren();
    stage.hidden=true;
    river.onpointermove=null;
    river.replaceChildren();
    river.hidden=true;
    cue=null;
  }
  function hint() {
    clearTimeout(timer);
    if (!cue || solved) return;
    stage.querySelector('.little-hand')?.remove();
    const [x,y,gesture] = cue;
    add(stage,'little-hand '+gesture,hand,x,y);
  }
  function guide(x,y,gesture='tap',delay=2600) {
    clearTimeout(timer);
    stage.querySelector('.little-hand')?.remove();
    cue=[x,y,gesture];
    timer=setTimeout(hint,delay);
  }
  function complete(x,y,icon) {
    if(solved) return;
    solved=true;
    clearTimeout(timer);
    stage.querySelector('.little-hand')?.remove();
    stage.classList.add('celebrate');
    burst(stage,x,y,icon);
    finish();
  }
  function hit(x,y,w,h,label,callback) {
    const node=add(stage,'hit', '',x,y,label);
    node.style.width=w+'%'; node.style.height=h+'%';
    node.onclick=callback;
    guide(x,y);
    return node;
  }
  function buildBasket() {
    const frame=add(stage,'weave-frame','',59,82);
    const fill=[0,0,0];
    fill.forEach((_,i)=>{
      const band=add(frame,'reed-row','<span></span>',50,(i+.5)*100/3,'Вплести полоску '+(i+1));
      let start=null;
      function paint(amount) {
        if(solved || fill[i]===1) return;
        fill[i]=Math.min(1,amount);
        band.style.setProperty('--filled',fill[i]*100+'%');
        if(fill[i]!==1) return;
        band.classList.add('woven');
        band.disabled=true;
        const missing=fill.findIndex(v=>v!==1);
        if(missing<0) complete(59,79);
        else { burst(stage,78,72+i*10); guide(36,72+missing*10,'sweep',550); }
      }
      band.onpointerdown=e=>{
        if(!e.isPrimary) return;
        start=e.clientX;
        band.setPointerCapture(e.pointerId);
      };
      band.onpointermove=e=>{
        if(start===null) return;
        const width=band.getBoundingClientRect().width;
        paint(Math.max(fill[i],Math.abs(e.clientX-start)/(width*.62)));
      };
      band.onpointerup=()=>{start=null;paint(1);};
      band.onpointercancel=()=>{start=null;};
      band.onclick=()=>paint(1);

    });
    guide(36,72,'sweep',900);
  }
  function partReeds() {
    let count=0;
    for(let i=0;i<2;i++){
      const leaves=add(stage,'leaves side'+i,reeds(i),i?77:23,55,'Раздвинуть тростник '+(i+1));
      let start;
      const open=()=>{
        if(leaves.disabled) return;
        leaves.disabled=true;
        leaves.classList.add('parted');
        if(++count===2) {
          stage.querySelector('.little-hand')?.remove();
          complete(46,45,heart);
        } else guide(i?26:74,56,i?'left':'right',400);
      };
      leaves.onpointerdown=e=>{if(e.isPrimary){start=e.clientX;leaves.setPointerCapture(e.pointerId);}};
      leaves.onpointermove=e=>{
        if(start!=null && Math.abs(start-e.clientX)>20) open();
      };
      leaves.onpointercancel=()=>{start=null;};
      leaves.onclick=open;
      leaves.onpointerup=()=>{start=null;open();};
    }
    guide(32,56,'left',1100);
  }
  function watch() {
    const sister=hit(29,46,54,76,'Schwester',()=>{
      if(step) return;
      step++;
      sister.disabled=true;
      burst(stage,32,39,heart);
      prompt('Куда она смотрит?','Найди корзинку у берега.',25);
      add(stage,'gaze','',62,56);
      hit(83,68,31,29,'Корзинка у берега',()=>complete(83,68));
    });
  }
  function openBasket() {
    const lid=add(stage,'lid','<span></span>',37,72,'Поднять крышку');
    let start;
    const open=()=>{
      if(step) return;
      step++;
      lid.classList.add('lifted');
      lid.disabled=true;
      prompt('Успокой малыша','Малыш плачет. Погладь его, чтобы успокоить.',26);
      const baby=hit(30,64,50,43,'Погладить малыша',e=>{if(!e.detail) complete(30,63,heart);});
      baby.onpointerup=()=>complete(30,63,heart);
      baby.onpointermove=e=>{if(e.buttons && !lid.hasPointerCapture(e.pointerId)) complete(30,63,heart);};
      guide(26,63,'stroke',1400);
    };
    lid.onpointerdown=e=>{ if(e.isPrimary){start=e.clientY;lid.setPointerCapture(e.pointerId);} };
    lid.onpointermove=e=>{if(start!=null && start-e.clientY>18)open();};
    lid.onpointercancel=()=>{start=null;};
    lid.onpointerup=()=>{start=null;open();};
    lid.onclick=open;
    guide(37,76,'lift',1400);
  }
  function trail() {
    const route=[[12,82],[31,70],[50,83],[68,70],[87,82]];
    add(stage,'path-shade','',50,80);
    const token=add(stage,'portrait runner','<span class="tile"></span>',...route[0]);
    drawTile(token.firstChild,4,true);
    const steps=route.slice(1).map(([x,y],i)=>{
      const el=add(stage,'step-stone '+(i===3?'portrait':''),i===3?'<span class="tile"></span>':foot,x,y,i===3?'Мама':'След '+(i+1));
      if(i===3)drawTile(el.firstChild,5,true);
      return el;
    });
    function walk(i) {
      if(solved || step!==i) return;
      steps[i].disabled=true;
      steps[i].classList.add('crossed');
      point(token,...route[++step]);
      if(step===4) return complete(84,75,heart);
      steps[step].classList.add('lit');
      guide(...route[step+1],'tap',1500);
    }
    steps[0].classList.add('lit');
    steps.forEach((s,i)=>s.onclick=()=>walk(i));
    stage.onpointermove=e=>{
      if(!e.buttons || solved) return;
      const rect=stage.getBoundingClientRect();
      const [x,y]=route[step+1];
      if(Math.hypot((e.clientX-rect.x)/rect.width*100-x,(e.clientY-rect.y)/rect.height*100-y)<14) walk(step);
    };
    guide(...route[1],'tap',1100);
  }
  function puzzle() {
    const pieces=[0,1,2,3], slots=[];
    const first=Math.floor(Math.random()*4);
    const other=(first+1+Math.floor(Math.random()*3))%4;
    [pieces[first],pieces[other]]=[other,first];
    let choice=null;
    const place=i=>[25+(i%2)*50,25+Math.floor(i/2)*50];
    function paint() {
      slots.forEach((el,i)=>{
        const id=pieces[i];
        el.firstChild.style.backgroundPosition=((2+id%2)/3*100)+'% '+((4+Math.floor(id/2))/5*100)+'%';
        el.classList.toggle('picked',i===choice);
        el.classList.toggle('fitted',id===i);
        el.disabled=id===i;
      });
      const missing=pieces.findIndex((v,i)=>i!==v);
      if(missing<0) return complete(50,50,heart);
      guide(...place(choice===null?missing:pieces[choice]),'tap',choice===null?2000:900);
    }
    function select(i) {
      if(solved || pieces[i]===i) return;
      if(choice===null) choice=i;
      else {
        [pieces[i],pieces[choice]]=[pieces[choice],pieces[i]];
        choice=null;
      }
      paint();
    }
    for(let i=0;i<4;i++){
      const part=add(stage,'piece','<span class="tile"></span>',...place(i),'Часть картинки '+(i+1));
      slots.push(part);
      part.onpointerdown=e=>{if(e.isPrimary)part.setPointerCapture(e.pointerId);};
      part.onpointerup=e=>{
        if(!e.isPrimary) return;
        const r=stage.getBoundingClientRect();
        const dest=Number(e.clientX>r.left+r.width/2)+2*Number(e.clientY>r.top+r.height/2);
        if(dest!==i && pieces[dest]!==dest) {choice=i;select(dest);}
        else select(i);
      };
      part.onclick=e=>{if(!e.detail) select(i);};
    }
    paint();
  }
  const builders=[buildBasket,partReeds,watch,openBasket,trail,puzzle];
  function mount(n,done,ask,tile) {
    cancel();
    stage.hidden=false;
    stage.className='game'+n;
    stage.onpointermove=null;
    stage.onclick=e=>{if(e.target===stage && !solved) hint();};
    solved=false; step=0;
    finish=done; prompt=ask; drawTile=tile;
    builders[n]();
  }
  // River actors live in the runner's clock so pause and resume preserve their positions.
  const calls=[
    'Нажимай на птичку и собирай цветы!',
    'Коснись трёх бабочек, чтобы они взлетели!',
    'Помоги утятам добраться до мамы. Нажимай на утят.',
    'Зажги звёздочки! Проведи пальчиком от одной звезды к другой.',
    'Сыграй мелодию! Нажимай на цветы, которые светятся.',
  ];
  const progress=byId('voyage-meter').querySelector('.blooms');
  const melodies=[[0,1,2,1,0],[0,2,1,2,0],[0,1,0,2,1]];
  let tune;
  const positions=[[],[[18,33],[78,42],[41,19]],[[30,83],[70,81],[52,68]],[[10,48],[29,24],[50,44],[70,22],[89,46]],[[20,53],[50,38],[80,53]]];
  let total, count, doneAt, clock, skip, last, layer;
  const paused=()=>river.hidden || document.body.classList.contains('is-paused') || doneAt!==null;
  function light() {
    progress.children[count].classList.add('lit');
    count++;
    last=clock;
    if(count===total) {
      doneAt=clock;
      window.gameAudio?.playPowerup?.();
      burst(river,50,45);
    }
  }
  function choose(i) {
    if(paused() || actions[i].disabled) return;
    if((page===3 && i!==count) || (page===4 && i!==tune[count])) return;
    const node=actions[i];
    node.classList.remove('lit','suggest');
    if(page!==4) node.disabled=true;
    if(page===2) point(node,39+count*11,58+Math.abs(1-count)*3);
    if(page===3 && count>0) {
      const [x,y]=positions[page][count-1];
      const [u,v]=positions[page][count];
      const line=document.createElementNS('http://www.w3.org/2000/svg','line');
      for(const [key,value] of Object.entries({x1:x,y1:y,x2:u,y2:v})) line.setAttribute(key,value+'%');
      layer.querySelector('.constellation').append(line);
    }
    if(page===4) {
      const note=add(layer,'music-note','♪',...positions[page][i]);
      setTimeout(()=>note.remove(),900);
    }
    window.gameAudio?.playCollect?.(page===4?[0,2,4][i]:count+1);
    light();
    if(count===total) return;
    if(page===3) actions[count].classList.add('lit');
    if(page===4) actions[tune[count]].classList.add('lit');
  }
  function sail(n, say) {
    cancel();
    page=n;
    count=clock=last=0;
    doneAt=null;
    total=page===1 || page===2 ? 3 : 5;
    river.hidden=false;
    river.className='river'+n;
    progress.replaceChildren();
    for(let i=0;i<total;i++) {
      const mark=document.createElement('span');
      mark.innerHTML=assets[page];
      progress.append(mark);
    }
    layer=add(river,'playfield','',50,50);
    if(page===2) add(layer,'mother-duck',duck,50,45);
    if(page===3) layer.innerHTML='<svg class="constellation" aria-hidden="true"></svg>';
    if(page===4) tune=melodies[Math.floor(Math.random()*melodies.length)];
    actions=positions[page].map(([x,y],i)=>{
      const label=['','Schmetterling','Утёнок','Stern','Нота'][page];
      const btn=add(layer,'actor actor'+i,assets[page],x,y,label+' '+(i+1));
      btn.onclick=()=>choose(i);
      if(page===3) btn.onpointerdown=e=>{if(e.isPrimary){layer.setPointerCapture(e.pointerId);choose(i);}};
      return btn;
    });
    river.onpointermove=e=>{
      if(!e.buttons || page!==3 || paused())return;
      const r=actions[count].getBoundingClientRect();
      if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<r.width*.72)choose(count);
    };
    if(page>=3) actions[0].classList.add('lit');
    skip=add(river,'skip-river',byId('next').innerHTML,50,80,'Продолжить рассказ');
    skip.hidden=true;
    skip.onclick=()=>{if(!paused()) doneAt=clock-.7;};
    const repeatCall=()=>say(page===0?12:20+page,calls[page]);
    const listen=add(river,'listen-river',byId('repeat').innerHTML,0,0,'Повторить задание');
    listen.onclick=()=>{if(!paused())repeatCall();};
    repeatCall();
  }
  function tick(state) {
    clock=state.runTime;
    if(page===0) while(count<Math.min(total,state.lotuses)) light();
    if(doneAt!==null) return clock>doneAt+1 && (page!==0 || clock>=6);
    if(clock-last>4 && page>0) {
      const focus=page===4?actions[tune[count]]:actions.find(a=>!a.disabled);
      focus?.classList.add('suggest');
    }
    if(clock>=10)skip.hidden=false;
    return page===0 && clock>=13;
  }
  window.NileActivities={mount,hint,cancel,sail,tick};
})();
