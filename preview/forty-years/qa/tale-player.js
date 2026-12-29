const query=new URLSearchParams(location.search),caseNo=Number(query.get('case')||0),stopAt=query.get('stop');
autoKey='forty.qa.intro.'+caseNo+'.';
const labelQA=msg=>{document.title=msg;document.querySelector('#qaResult').textContent=msg};
const qaOutput=document.createElement('output');qaOutput.id='qaResult';qaOutput.style.cssText='position:fixed;left:2px;bottom:2px;font:12px sans-serif;max-width:95%;background:#102039;color:white;pointer-events:none;z-index:500';document.body.appendChild(qaOutput);
let numberQA=0,problemsQA=[],checkpointQA='';
addEventListener('error',e=>labelQA('FAIL '+caseNo+' '+e.message+' '+e.lineno));
const clickQA=(q,k=0)=>{
 let l=[...document.querySelectorAll(q)].filter(b=>!b.disabled);
 if(!l[k])throw Error(q+' index '+k+' '+S()?.step+' '+page+' '+day());
 l[k].scrollIntoView({block:'nearest'});
 let r=l[k].getBoundingClientRect();if(r.left<-1||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1)problemsQA.push(S()?.step+' '+q);
 l[k].click();numberQA++;
 if(Object.values(R()).some(n=>n<0||!Number.isFinite(n)))throw Error('resource boundary')
}
async function testTrail(){
 if(!location.hash){localStorage.removeItem(autoKey+'auto');Math.random=rng(391018+caseNo*2477);show();clickQA('.launch button',1);clickQA('.tile',1)}
 else {show();clickQA('.launch button');if(!S()||(caseNo===3?S().grabbed.length!==2:!G.queue.some(q=>q.job==='build')))throw Error('save during harvest')}
 for(let n=0;n<185;n++){
 if(n%7===0)await new Promise(r=>setTimeout(r,5));
 let s=S(),a=s.step;
 if(stopAt&&a===stopAt){qaOutput.remove();return}
 if(page==='end'){if(s.days.length!==10||G.choice!==caseNo||!F().stormResult)throw Error('missing ending');labelQA('PASS '+caseNo+' '+numberQA+' clicks '+checkpointQA+' end '+ending()+' defence '+F().stormResult.self+' lost '+F().stormResult.lost+' rank '+G.rank+' size '+N()+' layout '+[...new Set(problemsQA)].join('/'));return}
 let pick=(sel,end=false)=>clickQA(sel,end?document.querySelectorAll(sel+':not(:disabled)').length-1:0);
 if(caseNo===1&&!location.hash&&G.stage==='work'&&G.queue.some(q=>q.job==='build')){history.replaceState(null,'','#building');location.reload();return}
 if(page==='finding'){clickQA('#overlay .tile');continue}
 if(page==='route'){clickQA('#overlay .tile',caseNo%2);continue}
 if(page==='site'){clickQA('#overlay .tile',caseNo%2);continue}
 if(['rescue','walk','gale','work'].includes(G.stage)){clickQA('.watching button');continue}
 if(numberQA%10===0)labelQA('Testing '+caseNo+' '+day()+' '+a);
 if(a==='rope')clickQA('.peg');
 else if(a==='dilemma'){if([2,3].includes(caseNo))clickQA('.storycard .quiet');else clickQA('.storycard .option',caseNo===4?2:caseNo)}
 else if(a==='other')clickQA('.storycard .option',caseNo===2?0:1);
 else if(a==='allies')clickQA('.storycard .option');
 else if(a==='saved'||a==='kidFound'||a==='bake')clickQA('.storycard .lead');
 else if(a==='grain'){
 if(day()===1&&caseNo===3&&!location.hash&&s.grabbed.length===2){history.replaceState(null,'','#resume');location.reload();return}
 if($('.sheaf'))clickQA('.sheaf');else clickQA('.fieldfoot .lead')
 }
 else if(a==='pour'||a==='divide'){if($('.fieldfoot .lead'))clickQA('.fieldfoot .lead');else clickQA('.drinkTarget:not(.poured)')}
 else if(a==='picker')clickQA('.face',caseNo%2);
 else if(a==='workshop'){if(caseNo===4)clickQA('.quiet');else pick('.face',caseNo%2)}
 else if(a==='sitePlan')pick('.planSpot',caseNo===2);
 else if(a==='sew')clickQA('.seam',G.seed%3);
 else if(a==='tracks')clickQA('.paw',s.path.length);
 else if(a==='braid')clickQA('.strand',braidPattern()[s.path.length]);
 else if(a==='bags'){if($('.lead:enabled'))clickQA('.lead');else clickQA('.homes .picked')}
 else if(a==='lastChoice'){if(sum(s.aid)<2)clickQA('.homes button',caseNo%4);else clickQA('.lead')}
 else if(a==='dinner'){if(day()===1)checkpointQA='day1='+numberQA;clickQA('.reply button',caseNo%2)}
 else pick('.storycard .choices button',caseNo===4||caseNo===2)
 }
 throw Error('too many actions '+S()?.step)
}
testTrail().catch(e=>labelQA('FAIL '+caseNo+' '+e.message+' '+e.stack.slice(0,170)));

