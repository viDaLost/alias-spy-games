function levels(){song.volume=prefs.music*.005;if(wind)wind.gain.setTargetAtTime(prefs.amb*.00045*(G.stage==='storm'?2:1),sound.currentTime,.25)}
function initSound(){
 if(!sound)try{
 sound=new (window.AudioContext||window.webkitAudioContext)();
 noise=sound.createBuffer(1,sound.sampleRate*3,sound.sampleRate);let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 let src=sound.createBufferSource(),f=sound.createBiquadFilter();src.buffer=noise;src.loop=true;wind=sound.createGain();wind.gain.value=0;f.type='lowpass';f.frequency.value=680;src.connect(f).connect(wind).connect(sound.destination);src.start();let lfo=sound.createOscillator(),amp=sound.createGain();lfo.frequency.value=.134;amp.gain.value=312;lfo.connect(amp).connect(f.frequency);lfo.start();levels();song.loop=true;
 }catch(e){}
 if(sound?.state==='suspended')sound.resume().catch(()=>{});if(song.paused&&prefs.music)song.play().catch(()=>{})
}
function sfx(k){
 if(!sound||document.hidden)return;
 let t=sound.currentTime,isAmbient=['goat','cloth','crackle','chat','step'].includes(k),volume=(isAmbient?prefs.amb:prefs.sfx)*.00055;
 let [hz,length,count,filter]=({click:[595,.065,1,1],water:[650,.12,7,0],sand:[1800,.13,2,1],cloth:[680,.49,3,1],goat:[380,.28,2,0],step:[550,.17,2,1],crackle:[2400,.062,4,1],work:[980,.14,3,1],chat:[174,.25,5,0]})[k]||[332,.1,1,1];
 for(let i=0;i<count;i++){
 let src=filter?sound.createBufferSource():sound.createOscillator(),f=sound.createBiquadFilter(),g=sound.createGain(),st=t+i*(k==='water'?.054:k==='step'?.29:k==='crackle'?.18:.14),a=hz*(.87+.34*Math.random());
 if(filter){src.buffer=noise;f.type='bandpass';f.frequency.value=a;f.Q.value=k==='work'?6:1}else{src.type=k==='water'?'sine':'triangle';src.frequency.setValueAtTime(a,st);src.frequency.exponentialRampToValueAtTime(k==='water'?a*1.72:a*.78,st+length);f.frequency.value=620}
 src.connect(f).connect(g).connect(sound.destination);g.gain.setValueAtTime(0,st);g.gain.linearRampToValueAtTime(volume*(k==='chat'?.21:1),st+.012);g.gain.exponentialRampToValueAtTime(.00001,st+length);src.start(st,filter?Math.random():0);src.stop(st+length+.02)
 }}
let lastAmbient=0,frames=0,measured=0,mark=0;
// Some embedded browsers stop sending smooth animation frames even while the document is visible.
let lastPaintRequest=0;
function advanceRider(now){
 const elapsed=Math.max(0,(now-lastTime)/1000);
 lastTime=now;
 if(page==='campTalk'&&ridge().mode==='final'&&!document.hidden&&!prefs.reduce){
 G.time+=Math.min(.2,elapsed);drawRider();return
 }
 if(!page&&!document.hidden){
 let duration=Math.min(.3,elapsed),n=Math.max(1,Math.ceil(duration/.04));
 for(let step=0;step<n&&!page&&onRoad();step++){G.time+=duration/n;rideStep(duration/n)}
 if(onRoad())drawRider();
 if(G.time>lastAmbient||lastAmbient>G.time+10){lastAmbient=G.time+3+Math.random()*5;levels();sfx(night?'crackle':'cloth')}
 frames++;if(now-mark>2000){measured=frames*1000/(now-mark);mark=now;frames=0}
 }
}
function tick(now){
 lastPaintRequest=performance.now();
 if(onRoad()){
 if(lastPaintRequest-lastTime>5)advanceRider(lastPaintRequest);
 requestAnimationFrame(tick);return
 }
 let dt=Math.min(.09,Math.max(0,(now-lastTime)/1000));lastTime=now;
 if(playing&&!paused&&!document.hidden&&(!page||['night','end','after','storm','evening'].includes(page))){
 G.time+=dt*speed;let anim=['rescue','walk','work','gale'].includes(G.stage);
 if(anim&&!page){G.animation+=dt*speed/((inTale()?{gale:4.7,work:2.9,rescue:3.3,walk:5.2}:{gale:7,work:6.5,rescue:5,walk:8})[G.stage]);if(G.animation>=1)complete()}
 if(G.time>lastAmbient||lastAmbient>G.time+10){lastAmbient=G.time+1.6+Math.random()*4;levels();sfx(anim?G.stage==='work'&&G.animation>.5?'work':'step':G.phase>=2?Math.random()<.54?'crackle':'cloth':Math.random()>.8?'goat':Math.random()<.46?'chat':'step')}
 if(day()&&['camp','work','evening','night','gale'].includes(G.stage))simulate(dt*speed);if(!prefs.reduce||anim||frames%8===0){draw();if(inTale()&&!page)paintStory()}if(anim&&!page){let bar=$('.prompt .meter div');if(bar)bar.style.width=G.animation*100+'%'}
 frames++;if(now-mark>2000){measured=frames*1000/(now-mark);mark=now;frames=0}
 }else{mark=now;frames=0}
 requestAnimationFrame(tick)
}
addEventListener('pagehide',()=>save());document.addEventListener('visibilitychange',()=>{lastTime=performance.now();if(document.hidden){save();song.pause();sound?.suspend()}else if(sound&&playing)initSound()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&playing)show(page?'':'menu');if(!onRoad()&&e.code==='Space'&&playing&&!page&&e.target===document.body){paused=true;show('pause')}});
// Keep simulation, holds and controls responsive if frame callbacks stall. Sleep in menus and background.
function guardFrames(){
 let now=performance.now(),fallback=onRoad()&&(!page||page==='campTalk'&&ridge().mode==='final'&&!prefs.reduce)&&!document.hidden&&now-lastPaintRequest>130;
 if(fallback&&now-lastTime>=22)advanceRider(now);
 setTimeout(guardFrames,fallback?28:100)
}
freshStrategy(false);resize();show();requestAnimationFrame(tick);guardFrames();

