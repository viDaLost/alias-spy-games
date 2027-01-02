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
assert.equal(paintings.length,30);
assert.equal(childBoards.length,30);
assert.equal(catalogue.length,61);
assert.equal(catalogue[60].count,1);
assert.equal(catalogue[60].id,'classic-dove');
assert.equal(new Set(catalogue.map(key)).size,61);
for(const items of [paintings,childBoards]){
  for(let g=0;g<3;g++)assert.equal(items.filter(x=>gradeOf(x)===g).length,10);
  assert(items.every(x=>x.title&&x.story&&x.question&&x.ref));
}
assert.equal(balance(),0);
openGame(childBoards[0],false);offerHint();assert.equal(offer,null);assert.equal(balance(),0);modal.close();
switchMode(true);switchMode(false);
tab=1;showGallery();tab=2;showGallery();tab=0;showGallery();
let total=0;
for(const item of childBoards.concat(paintings)){
  const before=balance();
  openGame(item,false);draw();
  const point=(id,x,y)=>({pointerId:id,clientX:x,clientY:y,button:0,type:'pointerup',preventDefault(){}});
  board.onpointerdown(point(1,50,45));board.onpointerdown(point(2,180,120));
  move(point(2,290,240));assert(z>min);release(point(1,50,45));release(point(2,290,240));assert.equal(pic.count,0);fit();
  const no=pic.cells.findIndex(x=>x!==color);paint(no);assert.equal(pic.count,0);
  assert.equal(new Set(pic.cells).size,pic.colors.length);
  assert.equal(pic.cells.length,pic.w*pic.h);
  for(const bulk of [true,false]){
    if(squares!==bulk)toggleSquares();
    const i=pic.cells.findIndex((k,i)=>valid(i));
    const finger=point(10,X+(i%pic.w+.5)*z,Y+(Math.floor(i/pic.w)+.5)*z);
    const wrong=point(10,X+(no%pic.w+.5)*z,Y+(Math.floor(no/pic.w)+.5)*z);
    board.onpointerdown(wrong);release(wrong);assert.equal(pic.count,0);fit();
    const chosen=color;
    if(bulk){
      board.onpointerdown(finger);move(point(10,finger.clientX+60,finger.clientY));
      release(finger);assert.equal(pic.count,0);fit()
    }
    board.onpointerdown(finger);release(finger);assert(pic.done[i]);
    if(!bulk)assert.equal(pic.count,1);
    else {
      const [x,y]=squareOrigin(i);
      pic.done.forEach((value,k)=>{
        const col=k%pic.w,row=Math.floor(k/pic.w);
        assert.equal(!!value,pic.cells[k]===chosen&&col>=x&&col<x+side&&row>=y&&row<y+side)
      })
    }
    assert(pic.done.every((t,k)=>!t||pic.cells[k]===chosen));
    undoStroke();assert.equal(pic.count,0);
  }
  // A fast swipe across another number cannot resume on the far side.
  const start=pic.cells.findIndex((v,i)=>i%pic.w+2<pic.w&&v!==pic.cells[i+1]&&v===pic.cells[i+2]);
  if(start>=0){
    const saved=color;select(pic.cells[start]);pointAt(start);
    const px=X+(start%pic.w+.5)*z,py=Y+(Math.floor(start/pic.w)+.5)*z;
    const from=point(11,px,py),to=point(11,px+z*2,py);
    board.onpointerdown(from);move(to);release(to);
    assert.equal(pic.count,1);assert(pic.done[start]);assert(!pic.done[start+2]);
    undoStroke();select(saved);fit()
  }
  toggleSquares();
  fillArea(pic.cells.indexOf(color));finishStroke();undoStroke();assert.equal(pic.count,0);
  for(let turn=0;turn<pic.colors.length;turn++){
    const c=color;
    assert.equal(pageNumber,Math.floor(c/pageSize));
    assert(!$('#palette').children[c].hidden);
    for(let i=0;i<pic.cells.length;i++){
      if(valid(i))fillSquare(i)
    }
    assert.equal(remaining[c],0);
    assert(stroke.every(i=>pic.cells[i]===c));
    finishStroke();draw();
    if(turn===4){const n=pic.count;load(pic);startBoard();assert.equal(pic.count,n)}
    assert.equal(pic.count+remaining.reduce((x,y)=>x+y,0),pic.cells.length);
  }
  assert.equal(pic.count,pic.w*pic.h);assert(modal.open);assert.equal($('#percent').textContent,'100%');
  load(pic);assert(finished(pic));total+=pic.count;
  const newBalance=before+(item.kids?prize(item):0);
  assert.equal(balance(),newBalance);assert.equal(award(pic),0);
  modal.close();undoStroke();assert(!finished(pic));assert.equal(balance(),newBalance);
  for(let i=0;i<pic.cells.length;i++)paint(i);
  finishStroke();assert(finished(pic));assert.equal(balance(),newBalance);
  console.log(pic.title,pic.count,'cells',pic.colors.length,'colors');
  resetPicture();assert.equal(pic.count,0);
  assert.equal(JSON.parse(localStorage.getItem(legacy)).bits[0],'1')
}
assert.equal(balance(),600);
openGame(paintings[0],false);offerHint();modal.close();buyHint();assert.equal(balance(),600);
offerHint();buyHint();buyHint();assert.equal(balance(),590);assert(valid(focusCell));
offerHint();assert.equal(balance(),590);readWallet();assert.equal(balance(),590);
for(let n=0;n<59;n++){paint(focusCell);offerHint();buyHint()}
assert.equal(balance(),0);paint(focusCell);offerHint();buyHint();assert.equal(balance(),0);assert.equal(spent,60);
console.log('PASS',total,'cells; earned 600, spent 600, no double award');
clearTimeout(toastTimer)
`)
