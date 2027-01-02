// Halo Run | Presentation layer. All positions use the original 960 x 540 stage.
const Finish=(()=>{
 const assets={},cache=new WeakMap(),deaths=new WeakMap();
 for(const k of ['cover','eclipse','impact','stride']){
  const im=new Image();assets[k]=im;im.src='art/'+k+'.png';
 }
 const ready=i=>i&&i.complete&&i.naturalWidth;
 const snap=()=>S.pair&&S.pair.beat===4;
 const hit=()=>snap()&&S.pair.route.hit;
 function setup(){
  const scale=Math.min(1.5,Math.max(1,Math.ceil(canvas.getBoundingClientRect().width*devicePixelRatio/960*4)/4));
  if(canvas.width!==960*scale){canvas.width=960*scale;canvas.height=540*scale;}
  ctx.setTransform(scale,0,0,scale,0,0);ctx.imageSmoothingEnabled=true;
 }
 const fifo=[];let pixels=0;
 function lit(im,type='hero'){
  if(!ready(im))return im;
  let variants=cache.get(im);if(!variants){variants={};cache.set(im,variants)}
  if(variants[type])return variants[type];
  const o=document.createElement('canvas'),w=o.width=im.naturalWidth,h=o.height=im.naturalHeight,c=o.getContext('2d');
  const hero=type==='hero',tone=type==='fang'?'#ff6132':hero?'#ff3542':type==='duel'?'#ca96ff':'#78c9ff';
  c.filter=hero?'brightness(1.16) contrast(1.13) saturate(1.21)':type==='fang'?'brightness(1.28) sepia(.4) saturate(2)':'brightness(1.12) contrast(1.1) saturate(.8)';
  c.drawImage(im,0,0);c.filter='none';
  const rim=document.createElement('canvas');rim.width=w;rim.height=h;let r=rim.getContext('2d');
  r.drawImage(im,0,0);r.globalCompositeOperation='destination-out';r.drawImage(im,(hero?1:-1)*w*.004,h*.008);
  r.globalCompositeOperation='source-in';r.fillStyle=tone;r.fillRect(0,0,w,h);
  c.globalCompositeOperation='source-atop';c.globalAlpha=.82;c.drawImage(rim,0,0);
  rim.width=1;rim.height=1;variants[type]=o;
  pixels+=w*h;fifo.push([variants,type,w*h]);
  while(pixels>8*1024*1024 && fifo.length>1){const [v,k,n]=fifo.shift();pixels-=n;delete v[k]}
  return o
 }
 function line(x,y,a,b,color,width){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()
 }
 function air(){
  ctx.save();
  const g=ctx.createLinearGradient(0,0,0,452);
  for(const [a,col] of [[0,'#020413aa'],[.28,'#02031000'],[.59,'#18092320'],[.82,'#7295ca3f'],[1,'#100d27a0']])g.addColorStop(a,col);
  ctx.fillStyle=g;ctx.fillRect(0,0,960,452);
  if(snap()&&S.pair.route.f[4][1]){
   ctx.fillStyle='rgba(3,3,18,.34)';ctx.fillRect(-80,-60,1120,660);
   let x=S.halo.x+35,y=S.halo.y-68;
   let v=ctx.createRadialGradient(x,y,10,x,y,190);v.addColorStop(0,'#c9deff64');v.addColorStop(1,'#afcdff00');ctx.fillStyle=v;ctx.fillRect(x-190,y-190,380,380)
  }
  ctx.restore()
 }
 function dial(d){
  let {x,y,r}=d.b;
  ctx.save();ctx.translate(x,y);const circle=(rad,paint,width)=>{ctx.beginPath();ctx.arc(0,0,rad,0,7);if(width){ctx.strokeStyle=paint;ctx.lineWidth=width;ctx.stroke()}else{ctx.fillStyle=paint;ctx.fill()}};
  const steel=ctx.createLinearGradient(-12,-42,16,42);
  ['#f8f9ff','#615c70','#151422','#af9a96','#181321','#e6ced0'].forEach((v,i)=>steel.addColorStop(i/5,v));
  circle(r+1,'#05030d');circle(r-1,steel,2.4);circle(36,'#211c29');
  let glass=ctx.createRadialGradient(-8,-18,1,0,0,42);glass.addColorStop(0,'#303340');glass.addColorStop(.6,'#111423');glass.addColorStop(1,'#040510');circle(34,glass);
  circle(32,d.color+'58',.85);
  ctx.strokeStyle=d.color;ctx.shadowColor=d.color;ctx.shadowBlur=5;ctx.lineWidth=2.4;
  for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(0,0,36,i*Math.PI/2+.09,(i+1)*Math.PI/2-.09);ctx.stroke()}
  ctx.shadowBlur=0;
  for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);ctx.fillStyle='#fff2dc';ctx.fillRect(-1,35,2,3)}
  ctx.restore()
 }
 function hud(){
  ctx.save();
  const g=ctx.createLinearGradient(0,0,0,104);g.addColorStop(0,'#030513ed');g.addColorStop(1,'#08091600');ctx.fillStyle=g;ctx.fillRect(0,0,960,104);
  line(9,39,345,39,'#fb2338',1.3);line(775,39,948,39,'#fb2338',1.3);
  ctx.restore()
 }
 function calls(){
  ctx.save();ctx.textBaseline='middle';ctx.textAlign='center';
  const slots=[0,0];let n=0;
  for(const f of [...S.floaters].reverse()){
   const col=n++%2,x=[844,113][col],y=(col?137:109)+slots[col]++*24;
   if(y>230)continue;
   ctx.save();ctx.globalAlpha=Math.min(1,f.life*2);ctx.translate(x,y);
   ctx.font='italic 900 '+(f.big?17:13)+'px Arial';const w=Math.min(102,ctx.measureText(f.text).width/2+16);
   ctx.beginPath();ctx.moveTo(-w+7,-10);ctx.lineTo(w,-10);ctx.lineTo(w-7,10);ctx.lineTo(-w,10);ctx.closePath();ctx.fillStyle='#080915ec';ctx.fill();
   line(-w,10,-w+7,-10,f.color,3);line(-w,10,w-7,10,f.color,1);ctx.fillStyle='#fff';ctx.fillText(f.text,0,1,w*2-18);ctx.restore()
  }
  ctx.restore()
 }
 // Pose-space calibration in stage pixels: x,y of blade intersection, opponent x,y, hero height.
 const marks={
  Block:[14,-81,83,0,134],Parry:[14,-81,83,0,134],
  'Ground attack':[71,-84,94,0,134],'Air attack':[71,-84,91,-101,134],
  'Air block':[36,-78,116,-69,134],Slide:[0,0,42,-9,77],Roll:[0,0,55,-12,81],
  'Air dodge':[0,0,56,-114,93],Slam:[22,-65,36,0,134],
  'Triple finisher':[51,-99,83,0,134],Reflect:[51,-90,292,0,134],
  'Ronin counter':[-54,-76,-82,0,134],'The Walk':[58,-63,83,0,134]
 };
 function staged(){return snap()&&marks[S.pair.name]&&(S.mode==='lab'||!S.pair.solo)}
 function opponent(im,x,y,h){
  if(!staged())return drawPose(im,.5,x,y,h,{tone:'duel'});
  const a=marks[S.pair.name],base=S.halo;
  return drawPose(im,.5,base.x+a[2],GROUND_Y+a[3],im===VICTIM.l2?132:h,{tone:'duel'})
 }
 function hero(im,f){
  let h=S.halo,a=staged()?marks[S.pair.name]:null;
  let y=(a?GROUND_Y:h.y)-(f[3]||0)*GS;
  if(a && S.dual && dw8Ready() && dwReady()){
   const k=S.pair.name;
   if(k==='Slam')return drawDW('DW-SD1',h.x+10,0,GROUND_Y-133);
   if(k==='Slide')return drawDW('DW-F2',h.x,h.y,0);
   if(k==='Ground attack'||k==='Air attack'||k==='The Walk')return drawDW('DW-C1',h.x+4,y,0);
   if(k==='Block'||k==='Parry')return drawDW('DW-B1',h.x,GROUND_Y+1,0);
  }
  if(a&&S.pair.name==='Slam')y=GROUND_Y-58;
  if(a&&S.pair.name==='Slide')y=GROUND_Y;
  return drawPose(im,.5,h.x,y,a?a[4]:134,{})
 }
 function point(){
  const p=S.pair,h=S.halo,a=marks[p.name];
  let x=h.x+a[0],y=GROUND_Y+a[1]-(p.name==='Slam'?0:p.route.f[4][3]*GS);
  if(S.dual && p.name==='The Walk')y=GROUND_Y-83;
  if(S.dual && p.name==='Slam')return [h.x+34,GROUND_Y-59];
  return [x,y]
 }
 function rays(x,y,amt,angle){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  ctx.globalAlpha=amt;ctx.globalCompositeOperation='lighter';
  const g=ctx.createRadialGradient(0,0,0,0,0,21);g.addColorStop(0,'#fff9de');g.addColorStop(.2,'#ff8030aa');g.addColorStop(1,'#ff103000');ctx.fillStyle=g;ctx.fillRect(-21,-21,42,42);
  for(let i=0;i<15;i++){
   let a=i*2.4,r=10+(i*31%37),l=3+(1-amt)*r*.69;
   line(l*Math.cos(a),l*Math.sin(a),r*Math.cos(a),r*Math.sin(a),i%2?'#ffac4f':'#fff4d8',i%4===0?1.45:.72)
  }
  line(-43,0,43,0,'#fff9c9',1.2);ctx.restore()
 }
 function shock(x,t,dual){
  ctx.save();ctx.translate(x,GROUND_Y);ctx.globalAlpha=Math.min(1,(1-t)*2);
  for(let s of [-1,1]){
   ctx.save();ctx.scale(s,1);let w=28+125*Math.sqrt(t);
   ctx.beginPath();ctx.moveTo(0,1);ctx.quadraticCurveTo(w*.7,4,w,-5);ctx.quadraticCurveTo(w*.4,-1,0,-4);ctx.fillStyle='#ff1236';ctx.shadowColor='#f01239';ctx.shadowBlur=10;ctx.fill();ctx.shadowBlur=0;
   line(0,-1,w,-3,'#fff6d6',2);
   for(let i=1;i<13;i++){
    let dx=i*(4+8*t),dy=-Math.sin(t*3.14)*(9+i*23%42);
    line(dx,dy,dx+2,dy-3,i%3?'#ff6838':'#ffecae',1.6)
   }
   ctx.restore()
  }
  ctx.restore();if(t<.65){rays(x+(dual?43:39),GROUND_Y-1,1-t*1.5,-.13);if(dual)rays(x-43,GROUND_Y-1,1-t*1.5,.13)}
 }
 function effects(){
  const h=S.halo;
  if(staged()&&hit()){
   const [x,y]=point(),p=S.pair,u=Math.min(1,p.t/pairBeatDur(p,pairSpeed()));
   if(p.name==='Slam'&&S.dual)rays(x-41,y,.55-u*.4,1.7);
   rays(x,y,1-u*.7,p.name==='Slam'?1.57:-.19);
  }
  for(const d of S.dying)if(d.route===DEATH_ROUTES.slam && d.t<.14 && !staged())rays(d.x,d.y-75,1-d.t/.14,1.57);
  if(h.slamImpactT>0)shock(h.x+3,1-h.slamImpactT/.4,S.dual);
 }
 return {assets,ready,setup,lit,air,dial,hud,calls,deaths,staged,hero,opponent,effects,hit,point}
})();
// Calibrated stride cells use separate foot lines and overlapping horizontal bounds.
Finish.walk=function(h){
 const im=Finish.assets.stride,i=Math.floor(h.walkPhase)%4;
 const [l,r,c,b]=[[0,211,117,338],[178,361,297,338],[363,578,491,338],[545,739,669,338]][i];
 const s=im.naturalWidth/740, q=134/300;
 ctx.save();ctx.translate(h.x,h.y);ctx.scale(q,q);ctx.translate(-c,-b);
 ctx.beginPath();ctx.moveTo(l,19);ctx.lineTo(i===0?178:i===2?545:r,19);ctx.lineTo(i===0?178:i===2?545:r,298);ctx.lineTo(r,301);ctx.lineTo(r,348);ctx.lineTo(i===1?216:i===3?580:l,348);ctx.lineTo(i===1?216:i===3?580:l,298);ctx.lineTo(l,296);ctx.closePath();ctx.clip();
 ctx.drawImage(im,0,0,im.naturalWidth/s,im.naturalHeight/s);ctx.restore();return true;
}
