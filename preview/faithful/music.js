let ac,buses,noise
function audio(){
 if(ac){if(ac.state==='suspended')ac.resume();return}
 try{
 ac=new (window.AudioContext||window.webkitAudioContext)()
 buses=[0,1,2,3].map(()=>{let g=ac.createGain();g.connect(ac.destination);return g});volume()
 noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);let v=noise.getChannelData(0);for(let i=0;i<v.length;i++)v[i]=Math.random()*2-1
 let j=0,seq=[293.66,440,523.25,493.88,440,349.23,329.63,293.66,261.63,329.63,392,440,392,349.23,329.63,220]
 setInterval(()=>{
 if(document.hidden)return
 let n=seq[j%16],l=s?.map||0
 if(j%4===0){tone(0,n/2,2.4,.085,'triangle');tone(0,98,.24,.065,'sine',0,42)}
 if(j%8!==7){tone(0,n,1.3,.07,'triangle');tone(0,n*2,.55,.018)}
 if(j%32>=16&&j%2===0)tone(0,n*1.5,1.15,.048,'sine',.09,n*1.51,.18)
 if(!(j%2))tone(1,240+l*27,1.9,.13,'noise',0,180,.55)
 if(s?.weather===2)tone(1,4100,1.5,.05,'noise')
 if(j%11===1||j%11===2)tone(1,1580+l*30,.19,.04,'sine',0,2310)
 if(j%4===1&&s?.phase===1)for(let k=0;k<4;k++)tone(1,180+Math.random()*110,.24,.028,'triangle',k*.14,133)
 j++
 },560)
 }catch{}
}
function volume(){buses?.forEach((b,i)=>b.gain.value=prefs.vol[i]/100)}
function tone(bus,hz,d,v,w='sine',delay=0,end=hz,attack=.012){
 if(!ac||!buses)return
 let t=ac.currentTime+delay,g=ac.createGain(),o
 if(w==='noise'){o=ac.createBufferSource();o.buffer=noise;let f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=hz;o.connect(f);f.connect(g)}
 else{o=ac.createOscillator();o.type=w;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+d);o.connect(g)}
 g.connect(buses[bus]);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d)
}
function sound(k){
 if(['coin','pay','buy','finish'].includes(k)){tone(3,1250,.3,.1);tone(3,1875,.27,.07,'sine',.065)}
 else if(k==='goods'){tone(3,3400,.48,.21,'noise');if(liquid(s.deal.x.i))for(let i=0;i<5;i++)tone(3,320+i*70,.1,.065,'sine',i*.053,810)}
 else if(k==='weight'||k==='light'){tone(3,660,.48,.08,'triangle');tone(3,125,.09,.16)}
 else if(k==='place'||k==='open'){for(let i=0;i<3;i++)tone(3,170+i*35,.18,.2,'noise',i*.16)}
 else if(['book','doc','wrap'].includes(k))tone(3,3200,.36,.19,'noise')
 else tone(2,400,.07,.07,'sine',0,270)
}
