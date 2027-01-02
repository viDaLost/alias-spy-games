const assert=require('node:assert/strict'),fs=require('fs');
class Widget{
 constructor(){this.parentElement={};this.style={};this.dataset={};this.children=[];this.clientWidth=390;this.clientHeight=500}
 setAttribute(){} addEventListener(){} observe(){} getContext(){return this}
 append(b){this.children.push(b)} prepend(){} replaceChildren(){this.children=[]} querySelector(){return this} showModal(){this.open=true} close(){this.open=false} fillRect(){} setPointerCapture(){} getBoundingClientRect(){return {top:0,left:0}} setTransform(){} save(){} restore(){} clearRect(){} createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}} putImageData(){} drawImage(){} fillText(){}
}
const els=new Map(),storage=new Map(),localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}, document={documentElement:{classList:{toggle(){}}},querySelector:q=>{if(!els.has(q))els.set(q,new Widget());return els.get(q)},createElement:()=>new Widget(),querySelectorAll:()=>[],addEventListener(){}},window={scrollTo(){},addEventListener(){}},location={hash:''},ResizeObserver=Widget,requestAnimationFrame=()=>1;
// Run from web/games/paint with node tests/grid.cjs.
const scripts=[...fs.readFileSync('index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>fs.readFileSync(m[1],'utf8'));
const legacy='scripture-pixels-v1-dove';
localStorage.setItem(legacy,JSON.stringify({bits:'1'+'0'.repeat(575),chosen:1}));
eval(scripts.join('\n')+`
assert.equal(paintings.length,11);
assert.equal(catalogue.length,12);
assert.equal(catalogue[11].count,1);
assert.equal(catalogue[11].id,'classic-dove');
assert.equal(paintings.filter(x=>x.w===64).length,2);
assert.equal(paintings.filter(x=>x.w===160).length,8);
tab=1;showGallery();tab=2;showGallery();tab=0;showGallery();
let total=0;
for(const item of paintings){
  openGame(item,false);draw();
  const point=(id,x,y)=>({pointerId:id,clientX:x,clientY:y,button:0,type:'pointerup',preventDefault(){}});
  board.onpointerdown(point(1,50,45));board.onpointerdown(point(2,180,120));
  move(point(2,290,240));assert(z>min);release(point(1,50,45));release(point(2,290,240));assert.equal(pic.count,0);fit();
  const no=pic.cells.findIndex(x=>x!==color);paint(no);assert.equal(pic.count,0);
  assert.equal(new Set(pic.cells).size,pic.colors.length);
  assert.equal(pic.cells.length,pic.w*pic.h);
  for(const broad of [true,false]){
    if(wide!==broad)toggleBrush();
    const i=pic.cells.findIndex((k,i)=>valid(i));
    const finger=point(10,X+(i%pic.w+.5)*z,Y+(Math.floor(i/pic.w)+.5)*z);
    board.onpointerdown(finger);release(finger);assert(pic.done[i]);
    if(!broad)assert.equal(pic.count,1);
    assert(pic.done.every((t,k)=>!t||pic.cells[k]===color));
    undoStroke();assert.equal(pic.count,0);
  }
  toggleBrush();
  fillArea(pic.cells.indexOf(color));finishStroke();undoStroke();assert.equal(pic.count,0);
  for(let turn=0;turn<pic.colors.length;turn++){
    const c=color;
    assert.equal(pageNumber,Math.floor(c/pageSize));
    assert(!$('#palette').children[c].hidden);
    for(let i=0;i<pic.cells.length;i++){
      if(valid(i))dab(X+(i%pic.w+.5)*z,Y+(Math.floor(i/pic.w)+.5)*z,true)
    }
    assert.equal(remaining[c],0);
    assert(stroke.every(i=>pic.cells[i]===c));
    finishStroke();draw();
    if(turn===7){const n=pic.count;load(pic);startBoard();assert.equal(pic.count,n)}
    assert.equal(pic.count+remaining.reduce((x,y)=>x+y,0),pic.cells.length);
  }
  assert.equal(pic.count,pic.w*pic.h);assert(modal.open);assert.equal($('#percent').textContent,'100%');
  load(pic);assert(finished(pic));total+=pic.count;
  console.log(pic.title,pic.count,'cells',pic.colors.length,'colors');
  resetPicture();assert.equal(pic.count,0);
  assert.equal(JSON.parse(localStorage.getItem(legacy)).bits[0],'1')
}
console.log('PASS',total);
clearTimeout(toastTimer)
`)
