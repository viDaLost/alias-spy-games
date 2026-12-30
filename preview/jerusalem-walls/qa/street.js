function streetSample(){
 let r={x:22,dir:1,v:86};W=558;H=268;Y=192;
 let m=create(2*W,2*H),out=m.getContext('2d');
 for(let i=0;i<4;i++){
 let b=create(W,H);c=b.getContext('2d');c.imageSmoothingEnabled=false;G.hour=[6,12,17.8,22][i];T=i+3;
 horizon(i*22);streetGround(i*22);
 draw(wallArt(0,[0,3,6,8][i],true,1),20,Y-150);
 draw(facade('mill',[0,3,5,8][i],2,1),252,Y-128);
 local(500,Y-2,()=>leafTree(0,0,1.35,175));atmosphere();
 torch(323,Y-32);
 roadPerson({i:0,x:312,dir:-1,act:'hammer'},{age:48,color:sea,role:'Отец'},Y+3);
 for(let j=0;j<12;j++)gait(r,86*.04,.04);
 donkey(r,188+i*17,Y+13);waterLine(i*22);
 out.drawImage(b,i%2*W,Math.floor(i/2)*H)
 }
 png(m,'street')
}
streetSample();
let sheet=create(920,450),out=sheet.getContext('2d');out.imageSmoothingEnabled=false;
for(let i=0;i<15;i++){
 let b=create(92,75);c=b.getContext('2d');c.imageSmoothingEnabled=false;T=i*.08;night=false;
 rect(0,0,92,75,'#bf7854');
 let r={v:i<10?63:120,cycle:i%10/10,weight:1,dir:1};
 gait(r,0,0);donkey(r,43,69);out.drawImage(b,i%5*184,Math.floor(i/5)*150,184,150)
}
png(sheet,'stride')
