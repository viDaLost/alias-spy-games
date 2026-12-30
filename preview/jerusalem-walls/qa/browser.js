// Standalone QA fixture. No debug paths are included in the published file.
(()=>{
 let n=0,ops=0,reloads=0,memos=[],stop=false;
 function fail(t){stop=true;document.title='FAIL • '+t;openTab('pause')}
 function check(b,t){if(!b)throw Error(t)}
 function named(re){let target=[...$('modal').querySelectorAll('button')].find(e=>re.test(e.innerText));check(target,'missing '+re);target.click()}
 function report(){document.title='QA • '+count()+' / 12 • '+n+' • '+ops+' • '+reloads}
 function batch(){
 try{
 for(let j=0;j<65;j++){
 if(G.story){if(!menu)storytelling();named(/Продолжить|Выехать ночью|Развивать город/)}
 if(G.free){menu='';openTab('map');check(count()===12,'walls');document.title='PASS • '+count()+' / 12 • '+ops+' actions • '+reloads+' reloads';return}
 check(!menu,'modal '+menu);
 updateHud();let q=command();
 if(!G.parade&&!G.task&&G.r.aim==null&&(q.verb!=='Идёт доставка'||!at(q.x))){
 $('do').click();ops++
 }
 for(let stepNo=0;stepNo<24&&!G.story;stepNo++)step(1/60);
 if(n%55===0||G.parade)paint(ctx,W,H);
 let job=projects()[0];
 if(job&&job.job.loaded&&!memos.includes(G.jobs)){
 memos.push(G.jobs);persist();let v=loadGame();
 check(v&&v.jobs===G.jobs,'save');restore(v);reloads++
 }
 check(!/NaN|undefined|Infinity/.test($('game').innerText),'label');
 n++;if(n>6200)throw Error('timeout '+q.title)
 }
 mark=performance.now();report();setTimeout(batch,4)
 }catch(e){fail(e.message)}
 }
 music=false;begin();openTab('help');named(/Выключить обучение/);
 check(!G.coach,'skip');
 openTab('help');named(/Включить обучение/);check(G.coach,'replay');
 batch()
})();
