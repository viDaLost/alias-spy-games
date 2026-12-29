// Browser regression run against controls rendered by the game. Only in qa/test.html.
const qs=new URLSearchParams(location.search),routeId=+qs.get('run')||0,slow=+qs.get('slow')||0;
autoKey='forty.strategy.qa.'+routeId+'.';
const sleep=t=>new Promise(r=>setTimeout(r,t)),box=document.createElement('output');
box.style='position:fixed;left:2px;bottom:1px;color:white;background:#202033ef;z-index:20;font-size:12px;max-width:90%';
if(!slow)document.body.appendChild(box);
const markTest=t=>{box.innerText=t;document.title=t};
let clicks=0,problems=[],metrics=[];
addEventListener('error',e=>{problems.push(e.message);markTest(e.message+' at '+e.lineno)});
async function playUI(){
 const short=routeId===4;Math.random=(()=>{let r=rng(10299341);return ()=>r()})();
 const get=(s,sel)=>[...document.querySelectorAll(sel||(page?'#overlay button':'#hud button'))].filter(b=>!b.disabled).find(b=>s instanceof RegExp?s.test(b.innerText.trim()):b.innerText.trim().startsWith(s)||b.getAttribute('aria-label')===s);
 async function press(s,sel){
 let b=get(s,sel);if(!b)throw Error('Missing ['+s+'] '+G.stage+' '+page+' '+day());
 b.scrollIntoView({block:'nearest'});if(slow)await sleep(slow*.35);b.click();clicks++;
 if(document.body.scrollWidth>innerWidth+2||document.querySelector('.body')?.scrollWidth>document.querySelector('.body')?.clientWidth+2)problems.push('overflow '+page);
 if(Object.values(R()).some(n=>n<0||!Number.isFinite(n)))throw Error('invalid stock');
 if(clicks%15===0)markTest('Test '+routeId+' · '+day()+' · '+clicks);
 if(slow)await sleep(slow);else if(clicks%10===0)await sleep(1)
 }
 function verify(t,msg){if(!t)throw Error(msg)}
 async function wait(){if(!slow)return press('Завершить');for(let i=0;i<120&&['walk','work','rescue','gale'].includes(G.stage);i++)await sleep(100)}
 async function orderIt(k){await press(k);await press('В план')}
 const resumeFlag=qs.has('resume');
 if(!resumeFlag){
 localStorage.removeItem(autoKey+'auto');show();await press('Другие режимы','.launch button');await press('Свободная стратегия');
 if(routeId===4)await press('Обучение включено');await press(routeId===2?'Испытание':'Семейная история');verify(G.lesson.on!==(routeId===4),'onboard');
 if(!routeId){await press('Шатёр');await press('Открыть сундук');await press('К Яиру')}else await press('Решить');verify(document.querySelectorAll('.panel .tile:enabled').length===5,'night choices');await press(nightChoices[routeId]);
 if(routeId===3)await press('Попросить Хаглу');
 await wait();await press('Встретить рассвет');await press('Закрыть');
 if(routeId===3){await press('Меню');await press('Сохранить вручную');location.replace(location.href+'&resume=1');return}
 }else{show();await press('Продолжить','.launch button');verify(F().promise&&fetchLocal('manual').flags.promise,'reload promise')}
 if(!slow)speed=1;else speed=2;
 for(let d=1;d<=10;d++){
 verify(day()===d,'day mismatch');if(page==='today')await press('Закрыть');
 while(G.pending.length){
 await press('К событию');let list=[...document.querySelectorAll('.panel .tile:enabled')];let t=list[short?list.length-1:0];await press(t.innerText.split('\n')[0])
 }
 if(d===3)metrics.push({day:d,trust:G.neighbors.map(n=>n.trust),tent:G.tent,cloth:R().cloth,rope:R().rope});
 if(d!==7){
 await press('Сбор манны');
 while(temp.amount!==target()){let left=target()-(temp.amount||0);if(left<0)await press('Вернуть меру');else await press(left>=2&&get('2 гом.')?'2 гом.':get('1 гом.')?'1 гом.':'2 гом.')}
 await press('Выбрать сборщика');if(d===5&&!short)await press('Тирца');await press('В план');
 if(d===1){
 await press('Дела');await press('Отменить');verify(!G.queue.length,'cancel');await press('Сбор манны');while(temp.amount!==target()){let left=target()-(temp.amount||0);await press(left<0?'Вернуть меру':left===1&&get('1 гом.')?'1 гом.':get('2 гом.')?'2 гом.':'1 гом.')}await press('Выбрать сборщика');await press('В план')
 }
 }else verify(!get('Сбор манны')&&R().manna===N(),'Sabbath');
 await press('Вода');
 if(F().poured)await press('Разлить по норме');else{await press('До нормы');await press('Семья','.measure');await press('Стадо','.measure')}
 if((d===5||short&&d%2===0)||d===7||!get('Принести воду'))await press('Готово');else await orderIt('Принести воду');
 if(d===1&&!short&&routeId!==2){
 await press('Шатёр');await press('Осмотреть и починить');await press('Осмотреть разрыв');await press('Кожаная накладка');await press('+');await press('+');await press('−','.panel .body .row:last-of-type button');await press('Проверить порывом');await orderIt('Устойчиво');
 }
 await press('К полудню');if(G.stage==='work')await wait();
 if(d!==7)verify(R().manna===target(),'manna day '+d);
 if(slow&&d===1){await press('Цели');await sleep(1400);await press('Закрыть')}
 if(d===1&&G.rank>=2&&!short){
 await press('Улучшения','#hud .rail button');if(slow)await sleep(1600);await press(routeId===1?'Щит от ветра':'Коромысло');await press('Построить');await press('Повернуть');if(slow)await sleep(1300);await press('Работники');await press('Надав');await press('Начать стройку')
 }
 if(d===2&&routeId===1){await press('Дела');await press('Собрать хворост');await press('Надав');await press('В план')}
 if(d===2&&G.rank>=3&&!short){await press('Разведка','#hud .rail button');if(slow)await sleep(1500);await press('Сухое русло');await press('Тирца');await press('Отправить группу')}
 if(d===3&&!short&&routeId===1){
 await press('Улучшения','#hud .rail button');await press('Кормушки');if(get('Построить')){await press('Построить');await press('Работники');await press('Тирца');await press('Начать стройку')}else await press('Закрыть')
 }
 if(d===3&&!short){
 await press('Стадо');await press('Искать по следам');for(let i of (G.layout===1?[8,9,5,6,2,3]:[13,9,10,6,7,3]))await press('След '+i);await orderIt('Козлёнок найден')
 }
 if(d===5&&!short){
 await press('Дела');await press('Ученичество');await press('Запланировать урок')
 }
 if(d>2&&!short&&G.rank>=4&&d!==7){
 await press('Совет семей','#hud .rail button[aria-label]');if(!G.plan.water&&R().water>=3){let pool=G.social.pool;await press(/^Общая очередь/);verify(G.plan.water===1&&G.social.pool===pool+3,'council vote')}
 if(G.rank===5&&G.plan.duty==null)await press(/^Яир$/);
 if(get('Нести воду соседям')&&d<7){await orderIt('Нести воду соседям')}else await press('Закрыть')
 }
 if(d===2&&!short){await press('Вода');if(get('Зашить бурдюк'))await orderIt('Зашить бурдюк');else await press('Готово')}
 if(d!==7&&!short&&d!==3){await press('Стадо');if(get('Пасти у камней'))await orderIt('Пасти у камней');else await press('Закрыть')}
 await press('К ужину');if(page==='alert')await press('Начать смену');if(page==='confirm')await press('Продолжить');if(G.stage==='work')await wait();
 if(page==='finding')await press('Проложить короткую');
 if(G.stage==='gale')await wait();
 if(d===6)await press('Испечь и отложить');await press('Разделить ужин');
 if(!short)await press(answers[d][0]);
 if(d===8){
 await press('Начать сборы');await press('Свернуть шатёр');let count=0;
 while(!get('Закрепить поклажу')&&count++<15){
 let s=['Вьюк','Надав','Тирца','Оставить'].find(n=>get(n));await press(s)}
 await press('Закрепить поклажу');await press(short?'Держаться общего шага':'Дочь пойдёт рядом');await press(short?'Идти без остановки':'Увязать вещи вместе');await wait();await press(short?'За каменной грядой':'На открытом песке')
 }else await press(d===10?'Спустя годы':'Встретить утро');
 }
 verify(G.stage==='end'&&G.events.filter(e=>e[1]==='wind'+routeId).length===1,'end or duplicate');
 if(routeId===3)verify(F().kept,'promise');if(routeId===1)verify(G.built>=2,'second building');if(!short)verify(F().taught,'teaching');if(!short)verify(G.rank===5,'rank '+G.rank+' '+JSON.stringify(G.plan)+' '+G.known.duty);
 metrics.push({rank:G.rank,built:G.built,chart:G.chart,plan:G.plan,storm:F().stormResult,end:ending(),tasks:G.tasks,relations:G.neighbors.map(n=>n.trust),res:R(),loss:G.loss,goat:F().found,taught:F().taught,events:G.events.length,site:G.site});
 if(!slow){await press('Моя летопись');await press('Закрыть');await press('Пройти иначе');let seed=G.seed;await press('Продолжить');verify(seed===G.seed&&G.stage==='storm','replay')}
 markTest('PASS '+routeId+' '+clicks+' · '+JSON.stringify(metrics)+' '+[...new Set(problems)].join(' '));
}
playUI().catch(e=>{if(!box.isConnected)document.body.appendChild(box);markTest('FAIL '+routeId+' '+e.message+' '+e.stack.slice(0,200))})
