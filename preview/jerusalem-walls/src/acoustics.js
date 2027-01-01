// The same contact events and deterministic sound bank feed Web Audio and the offline replay.
const mixRate=24000,media=new Map(),sampleData=new Map();
const voices={
 soil:[.12,102,.46,.48],stone:[.098,346,.25,.58],board:[.15,148,.22,.59],step:[.1,74,.68,.32],
 wheel:[.36,294,.19,.25],timber:[.2,167,.36,.53],chisel:[.265,1377,.29,.35],
 wind:[3.9,0,1,.42],leaves:[1.6,0,1,.13],bird:[.5,1620,.022,.13],cricket:[.36,3360,.04,.066],
 fire:[.67,58,.93,.21],people:[1.35,165,.25,.11],oven:[.63,98,.64,.21],market:[1.66,215,.46,.115],
 gate:[.92,83,.52,.33],horn:[1.25,223,.035,.28],pay:[.37,904,.022,.22],tap:[.11,543,.14,.18]
};
const volumes=[.36,.63,.74,.58];
function sampleFor(key,v){
 let id=key+v;if(sampleData.has(id))return sampleData.get(id);
 let [dur,hz,hiss,amp]=voices[key],g=rng(hz+46*v+231),buf=new Float32Array(Math.ceil(dur*mixRate)),p=0,lo=0,hi=0;
 let rate=hz*(.952+v*.032),wide=['wind','leaves','cricket','bird','horn','people','market','wheel','gate'].includes(key);
 for(let i=0;i<buf.length;i++){
 let t=i/mixRate,f=t/dur,raw=g()*2-1;
 lo+=(raw-lo)*(key==='wind'?.019:.21);hi+=(lo-hi)*.12;
 let env=wide?sin(PI*f):Math.min(t*680,1)*(1-f)**4;
 let wave=raw*.3+lo;
 let tone=1;
 switch(key){
 case 'stone':case 'soil':case 'board':case 'step':tone=1-.56*f;env+=.37*Math.max(0,1-42*Math.abs(.24-f));break;
 case 'wind':wave=hi*(1.55+.6*sin(8*t));break;
 case 'leaves':wave=(raw-lo)*(.26+.2*sin(t*16));break;
 case 'fire':wave=lo*.32+(raw>.992?1.8:0);env=sin(PI*f);break;
 case 'bird':tone=1+.22*sin(t*24)+f*.27;env*=.48+.52*cos(34*t);break;
 case 'cricket':env*=sin(92*t)**4;break;
 case 'gate':case 'wheel':tone=.86+.19*sin(14*t)+.06*sin(t*79);env*=.6+.34*sin(t*22);break;
 case 'market':case 'people':tone=1+.19*sin(t*17)+.18*sin(t*6);env*=.2+.65*sin(13*t)**2;break;
 case 'horn':tone=.8+.24*clamp(t*6,0,1)+.008*sin(t*19);break;
 case 'chisel':tone=1-.016*f;break;
 default:tone=1-.075*f
 }
 p+=2*PI*rate*tone/mixRate;
 let ring=sin(p)*.71+.21*sin(p*2.013)+.14*sin(p*3.06);
 buf[i]=amp*env*(ring*(1-hiss)+wave*hiss)
 }
 sampleData.set(id,buf);return buf
}
let voiceCount=0;
function spatial(key,x,vol,channel){
 let dx=x-(typeof watchSeat!=='undefined'&&watchSeat?watchSeat.camera:G.r.x),dist=Math.abs(dx);
 if(dist>390)return;
 let v=voiceCount++%4,amp=vol*volumes[channel]/(1+(dist/101)**2);
 if(amp<.008)return;
 return {key,v,amp,pan:clamp(dx/208,-.96,.96)}
}
function outputSound(...a){
 if(!music||!sound||document.hidden||menu&&a[3]!==3)return;
 let s=spatial(...a);if(!s)return;
 let {key,v,amp,pan}=s,id=key+v;
 if(!media.has(id)){
 let buf=sampleFor(key,v),data=sound.createBuffer(1,buf.length,mixRate);data.getChannelData(0).set(buf);media.set(id,data)
 }
 let src=sound.createBufferSource(),gain=sound.createGain();
 src.buffer=media.get(id);gain.gain.value=amp;
 src.connect(gain);let out=gain;
 if(sound.createStereoPanner){let p=sound.createStereoPanner();p.pan.value=pan;gain.connect(p);out=p}
 out.connect(master);src.start()
}
function streetAudio(dt){
 let x=typeof watchSeat!=='undefined'&&watchSeat?watchSeat.camera:G.r.x,tm=G.time,b=G.audioClock??={};
 if(G.alert&&b.scare!==G.scare){b.scare=G.scare;cue('horn',x,.9)}
 if(tm>=(b.wind||0)){cue('wind',x,.8,1);b.wind=tm+3.16}
 if(tm>=(b.wing||0)){cue(G.hour>6&&G.hour<19?'bird':'cricket',x+sin(tm)*128,.65,1);b.wing=tm+3+2*sin(tm*.7)}
 if(tm>=(b.local||0)){
 b.local=tm+1.24;
 if(Math.abs(x)>1100)cue('leaves',x+sin(tm)*83,.68,1);
 for(let a of G.plots)if(a.l&&Math.abs(a.x-x)<175){
 if(a.t==='bake'||a.t==='kiln')cue('oven',a.x,.72,1);
 if(a.t==='market'&&G.hour>6&&G.hour<20)cue('market',a.x,.72,1);
 if(G.hour<6||G.hour>18)cue('fire',a.x,.94,1)
 }
 let family=G.country.find(a=>a.t==='family'&&!a.done&&unlocked(a)&&Math.abs(x-a.x)<110);
 if(family)cue('fire',family.x,1,1);
 let a=G.people.find(a=>a.until>tm&&Math.abs(a.x-x)<175);
 if(a)cue('people',a.x,.8,1)
 }
 if(G.task&&tm>(b.strike||0)){
 cue(['cut','quarry'].includes(G.task.type)?'chisel':G.task.type==='bake'?'oven':'timber',x,.7);
 b.strike=tm+.67
 }
}
