const policies=[
 ['water','Водоносы','Общая очередь','Сразу отдать 3 воды. По утрам +2 семье и +2 в запас. В ходке +1, но напряжение растёт на 2.','Свои сосуды','Забрать до 2 из общего запаса. Дальше каждый носит воду себе.'],
 ['hours','Распорядок','Удлинить смену','Четвёртая тяжёлая работа, усталость +8 и напряжение +4 за смену.','Перерыв в тени','Только две тяжёлые работы. Усталость ниже на 6, напряжение ниже на 2.'],
 ['dinner','Хлеб','Общая трапеза','Каждое утро отдаём лепёшку, если есть. Согласие +3, напряжение −4.','Дорожная мука','Сохраняем хлеб. Соседи просят одну связанную верёвку для дороги. Согласие +2.']
];
function familyVote(k,a,i){
 let s=G.social;
 G.plan[k]=a;F().session=G.clock;
 if(k==='water'){if(a>0){add({water:-3});s.pool+=3;change(2,-3,'Внесли воду')}else{let q=Math.min(2,s.pool,cap()-R().water);add({water:q});s.pool-=q;change(-1,2,'Каждый носит сам')}}
 if(k==='dinner'&&a<0){add({rope:-1});change(2,0,'Верёвка для обоза')}
 note('Решение семей • '+policies[i][a>0?2:4]);progress();grant('vote')
 }
function council(){
 let s=G.social,act=G.stage==='camp'&&!isRest(),n=G.neighbors,busy=F().session===G.clock;
 let report=(t,v,d)=>line(sub(t+' · '+v,d)+meter(v));
 let canMeet=G.rank>=4&&act;
 const vote=(k,a,i)=>{familyVote(k,a,i);show('council',{scroll:true})};
 panel('Совет семей',line('Общий запас · '+s.pool+' мер. При нехватке к вечеру его разделят между шатрами.')+
 (canMeet?((busy?muted('Следующее решение после смены.'):muted('Один вопрос за смену. Решение действует до пересмотра.'))+
 policies.map(([k,t,u,a,v,b],i)=>'<b>'+t+'</b>'+grid([1,-1].map(z=>tile((G.plan[k]===z?'✓ ':'')+(z===1?u:v),z===1?a:b,()=>vote(k,z,i),G.plan[k]===z?'selected':'',busy||G.plan[k]===z||k==='water'&&z===1&&R().water<3||k==='dinner'&&z<0&&!R().rope||k==='hours'&&z<0&&(reserved()+(G.trip?.crew.length||0)+(G.building?.crew.length||0)>2))).join(''))).join('')+grid(offer('duty')+offer('guard'))+B('Общие проекты',()=>show('tree'),'brand')):muted(G.rank<4?'Участвовать можно с четвёртой ступени. '+gates[3]:'Сегодня совет отдыхает.'))+
 (G.rank===5&&act?muted('Каждую смену дозор добавит +2 защиты до 24, но утомит дом на 5. При усталости 82 дозор прекратится.')+row(n.map((a,i)=>B(a.name,()=>{G.plan.duty=G.plan.duty===i?null:i;show('council',{scroll:true})},G.plan.duty===i?'selected':'')).join(''),'wrap'):'')+
 grid(report('Согласие',s.accord,'Помощь и общие трапезы')+report('Напряжение',s.stress,'Нехватка и переработки')+report('Усталость',round(sum(n.map(h=>h.strain))/3),'Средняя у трёх домов')+report('Безопасность',round(sum(n.map(neighbourGuard))/3),'Средняя защита'))+
 n.map((a,i)=>tile(a.name+' · доверие '+a.trust+' · вода '+a.stock.water,a.job+' · здоровье '+a.health+' · усталость '+a.strain+' · защита '+neighbourGuard(a)+' / '+(riskLevel()-9),()=>show('neighbor',{i}))).join('')+s.reason.slice(0,6).map(t=>line(t)).join(''),'Четыре дома · '+phases[G.rank],true)
}
const calendar=['Буря','После бури','Течь','Следы','Зной','Ветер','Две доли','Покой','Сборы','Дофка','Буря'];
const headlines=['','Приготовьте воду и закройте прореху, пока не поднялся ветер.','Течь съедает две меры каждую ночь. Проверьте бурдюк.','До зноя одна ночь. Наполните кувшины и верните козлёнка.','Водоносы приносят на четыре меры меньше. Проверьте соседей.','Проверьте прочность шатра. Две ветреные ночи подряд.','Соберите на два дня. Отложите часть за ужином и наполните сосуды.','Сегодня суббота. Разделите вчерашнюю пищу и воду.','К ночи нужны лямка или верёвки. Оставьте воду для перехода.','Новая стоянка. Укрепите полог и организуйте дозор.','После полуденной смены поднимется песчаная буря. Проверьте четыре дома.'];
function outlook(){
 let d=day(),end=d<=4?4:d<=7?7:d===8?9:10,a=0;
 for(let k=d;k<=end;k++)a+=sum(needs(k));
 let left=R().water+sum(G.water),delta=Math.max(0,a-left);
 return '<div class="timeline">'+calendar.slice(1).map((t,i)=>'<div class="'+(i+1===d?'now':i+1<d?'past':'')+'"><b>'+(i+1)+'</b>'+t+'</div>').join('')+'</div>'+line(headlines[d]+'<small>Сейчас с розданным '+left+' из '+a+' мер до конца дня '+end+'. '+(delta?'Нужно ещё '+delta+'.':'Есть запас.')+' Вместимость '+cap()+' · в зной на 4-й день нужно '+sum(needs(4))+'.</small>')+
 line('Защита дома · '+defence()+' / '+riskLevel()+meter(defence()/riskLevel()*100)+'<small>Полог '+round(G.tent*.55)+' · укрепления и место '+hazardPower()+' · стадо '+round(G.herd*.12)+' · урок плетения '+(F().taught?6:0)+' · запас '+(G.social.pool>=3?4:0)+'</small>')+
 line('Защита соседей · цель '+(riskLevel()-9)+'<small>'+G.neighbors.map(n=>n.name+' '+neighbourGuard(n)).join(' · ')+'<br>Влияют здоровье, доверие, согласие, напряжение, общий запас и дозор.</small>')
}
function goals(){
 let f=forecast(),r=G.rank,d=day();
 let task=(ok,t,p,x={})=>tile((ok?'✓  ':'◇  ')+t,ok?'Выполнено':'Открыть',()=>inspectOr(p,x));
 grant('forecast');
 panel('Путь семьи',outlook()+currentOrders()+line(phases[r]+' · '+r+' из 5'+meter(r*20)+gates[r])+
 grid(task(!f.thirst&&!f.animals,'Вода к ужину','water')+task(!f.missing||has('manna'),'Пища на всех',!can('manna')?'manna':'chest')+task(G.queue.length||G.phase||isRest(),'Назначить дела','tasks')+task(G.tent>=65,'Шатёр от 65%','home'))+
 '<b>До конца главы</b>'+grid(task(F().heatOK,'Пережить зной · 4','water')+task(F().graduate,'Научить родных',r>=2?'mentor':'family')+task(!!G.site,'Дойти до Дофки · 9','chest')+task(F().common,'Общий проект','tree')+task(friendly()>=2,'Два дружественных дома','neighbors')+task(defence()>=riskLevel(),'Укрытие в бурю · 10','tree'))+
 (F().lost||F().found?task(F().found,'Козлёнок · до 4-го дня','goat'):'')+(F().promise||F().kept?task(F().kept,'Обжиг · до 3-го дня','neighbor',{i:1}):'')+
 B('Что делать дальше?',()=>show('lessons'),'brand')+B('Семейная летопись',()=>show('log')),'Прогноз и задания · день '+d,true)
}
function inspectOr(k,x={}){if(['manna','home','chest','water','goat'].includes(k))inspect(k);else show(k,x)}
const lessons=[
 ['look','Осмотрите полог','Коснитесь нашего шатра. Ветер тянет за шов.','home'],
 ['chest','Откройте сундук','Проверьте ткань и верёвки перед решением.','chest'],
 ['decision','Помощь Яиру','Сравните пять способов пережить ночь.','storm'],
 ['assign','Поручение близкому','Выберите родственника и дело. Его можно отменить в списке «Дела» до смены.','family'],
 ['manna','Манна до полудня','По гомору на человека, в шестой день вдвое больше. Выберите россыпи и сборщика.','manna'],
 ['water','Разлейте воду','Нажмите «До нормы», затем «Семья» и «Стадо». До ужина выдачу можно изменить.','water'],
 ['work','Начните смену','Завершите встречи в стане. В «Делах» отмените лишнее, затем нажмите «К полудню» или «К ужину».','tasks'],
 ['build','Первое улучшение','Выберите чертёж, место и работника. Коромысло у сосудов принесёт больше воды.','tree',2],
 ['forecast','Запас на завтра','Проверьте потребность в воде и прогноз до следующего испытания.','goals'],
 ['mentor','Научите близкого','Урок занимает мастера и ученика. Надав может научить дочь плести.','mentor',2],
 ['scout','Ближняя тропа','Выберите маршрут, носильщиков и провизию. В пути они не смогут работать.','scout',2],
 ['visit','Два дома','Совместная работа и помощь открывают дорогу на совет.','neighbors',3],
 ['vote','Голос семьи','Обсудите рабочий день или общий запас. Каждую смену можно решить один вопрос.','council',4],
 ['watch','Общий дозор','Поручите соседям защиту, меняйте уставших.','council',5]
];
function accomplished(k){
 let v=G.lesson.done;
 return !!(v[k]||k==='water'&&F().poured||k==='manna'&&has('manna')||k==='visit'&&G.known.visit||k==='watch'&&G.plan.duty!=null||day()&&['look','chest','decision'].includes(k))
}
function hint(){
 if(!G.lesson?.on||!['camp','storm'].includes(G.stage))return;
 let a=lessons.find(([k,t,s,p,r])=>!accomplished(k)&&(!r||G.rank>=r)&&(day()?p!=='storm':!['family','manna','water','tasks','goals'].includes(p))&&(!isRest()||['water','forecast'].includes(k))&&(k!=='manna'||!can('manna'))&&(k!=='build'||!has('build')&&!G.building)&&(k!=='mentor'||!has('mentor'))&&(k!=='scout'||!has('scout')&&!G.trip));
 if(!day()&&a?.[0]==='decision')return a;
 if(G.queue.length&&!G.lesson.done.work&&day()&&(G.phase||has('manna'))&&F().poured)return lessons[6];
 return a
}
function lessonIndex(){
 let a=hint()||lessons.find(l=>l[0]==='forecast');
 panel('Что делать дальше?',line('<b>'+a[1]+'</b><small>'+a[2]+'</small>')+B(G.lesson.on?'Пропустить обучение':'Включить подсказки',()=>{G.lesson.on=!G.lesson.on;show()},'brand')+grid(lessons.map(([k,t,s,p,r])=>B((accomplished(k)?'✓ ':'')+t,()=>show('repeat',{k,t,s,p,r}))).join(''))+B('Основы управления',()=>show('guide')),'Уроки · без повторной оплаты',true)
}
function repeatView(){
 let {k,t,s,p,r}=temp,done=accomplished(k);
 panel(t,muted(s)+(done?line('Урок пройден. Повторять действие не требуется.'):'')+(r>G.rank?line('Откроется на этапе «'+phases[r]+'».'):(day()||['home','chest','storm'].includes(p))&&(!day()||p!=='storm')&&!(p==='manna'&&can('manna'))?B('Показать',()=>inspectOr(p),'gold'):'')+B('К урокам',()=>show('lessons')),'Обучение')
}
function strategyBar(){
 if(!['camp','storm'].includes(G.stage))return '';
 let d=day(),a=hint(),next=[4,6,7,8,9,10].find(i=>i>=d);
 return '<div class="rail">'+(d?B(sub('Этап '+G.rank+' · '+(G.rank===4?'Совет':phases[G.rank]),calendar[next]+(d===next?' сегодня':' через '+(next-d)+' дн.')),()=>show('goals'),'plate flag',false,'aria-label="Этап и прогноз"')+
 (G.rank>=2?I('work','Улучшения',()=>show('tree'),'plate')+I('pin','Разведка',()=>show('scout'),'plate'):'')+
 (G.rank>=3?I('people','Совет семей',()=>show('council'),'plate'):''):'')+
 B('?',()=>show('lessons'),'icon plate',false,'aria-label="Что делать дальше?"')+'</div>'
}
function nextHint(m){
 let h=hint();
 if(G.pending.length||!h||G.stage==='camp'&&G.phase&&G.queue.length||day()>1&&(m[2]==='manna'||m[2]==='water'||isRest()))return m;
 if(has('manna')&&h[0]==='assign')return m;
 if(h[0]==='work')return [h[1],G.phase?'План готов. Нажмите «К ужину»':'Проверьте план и нажмите «К полудню»','tasks'];
 return [h[1],h[2],h[3]]
}
Object.assign(views,{goals,council,lessons:lessonIndex,repeat:repeatView,
 modes:()=>panel('Выберите путь',tile('Семейная история','Спокойнее. Когда сил мало, близкие могут восстановиться у соседей.',()=>start(0,false,!!temp.skip),'brand')+tile('Испытание','Меньше запасов. Два тяжёлых вечера подряд завершат историю. Можно вернуться к началу дня.',()=>start(0,true,!!temp.skip))+B(temp.skip?'Подсказки выключены':'Обучение включено',()=>show('modes',{skip:!temp.skip}))+B('К заставке',()=>show(),'bare'),'Когда поднимается ветер · 10 дней',false,false,true),
 failed:()=>panel('Под чужим пологом',muted(G.reason+' Соплеменники приняли вас в свой шатёр. Отдельное хозяйство пока пришлось оставить.')+B('Вернуться к рассвету',()=>resume(fetchLocal('dawn')),'gold',!fetchLocal('dawn'))+B('Открыть летопись',()=>show('log'))+B('Новая семья',()=>askStart(false)),'Испытание · день '+day(),false,false)
});
function highlightLesson(){
 if(!playing||!G.lesson.on)return;
 let v=hint(),targetText={
 home:!day()?'Открыть сундук':'Осмотреть и починить',
 chest:!day()?'К Яиру':'',family:'Надав',person:'Назначить дело',
 tasks:v?.[0]==='build'?'Улучшения':v?.[0]==='mentor'?'Ученичество':!has('manna')&&!can('manna')?'Сбор манны':'Принести воду',
 water:temp.n!==99?'До нормы':forecast().thirst?'Семья':forecast().animals?'Стадо':'Готово',
 manna:(temp.amount||0)>=target()?'Выбрать сборщика':'',assign:'В план',tree:!G.built?'Коромысло':'',project:'Построить',builders:'Начать стройку',scout:'Отправить группу'
 }[page];
 if(!targetText)return;
 let btn=[...document.querySelectorAll('.panel button:not(:disabled)')].find(el=>el.textContent.startsWith(targetText));
 if(btn)btn.classList.add('tip')
}
views.alert=()=>{let heat=day()===3,next=sum(needs(4)),water=R().water,ready=defence()>=riskLevel();
 panel(heat?'Завтра сильный зной':'Ветер поворачивает',muted(heat?'Тирца проводит рукой по стенке сосуда. Даже в тени глина горячая. За ходку завтра принесём на четыре меры меньше.':'Яир обходил стоянку. Завтра после полуденной смены все четыре дома встретят бурю.')+
 (heat?line('Запас '+water+' / '+next+' мер на завтра'+meter(water/next*100)+'<small>Помогут коромысло, короткая тропа, тень и запасы у соседей.</small>'):line('Дом '+defence()+' / '+riskLevel()+meter(defence()/riskLevel()*100)+'<small>'+(ready?'Проверьте соседей.':'Сначала проверьте шов и щит от ветра.')+' Соседям помогут навес и дозор.</small>'))+
 B('Проверить план',()=>show('tasks'),'brand')+B('Начать смену',()=>advance(),'gold'),'Последняя смена перед испытанием')
}
