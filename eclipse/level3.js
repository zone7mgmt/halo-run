// Halo Run / Crimson Eclipse. Classic script, loaded after map.js.
const Eclipse=(()=>{
 const cfg={cost:3,recharge:30,paceReset:20},button={x:449,y:484,r:40};
 const images=['form0.webp','form1.webp','form2.webp','tails.webp','wave.png'].map(file=>{let im=new Image();im.src='eclipse/'+file;return im});
 const ready=im=>im.complete&&im.naturalWidth>0;
 const video=document.createElement('video');video.muted=true;video.playsInline=true;video.preload='metadata';video.src='eclipse/intro.mp4';
 function ascend(){
  S.elapsed=cfg.paceReset;S.walkFired=false;
  if(S.eclipse)return;
  S.eclipse={intro:true,age:0,cd:0,fx:0,clock:0,teach:0};
  video.currentTime=0;video.play().catch(()=>{});
 }
 function skip(){
  const l=S.eclipse;if(!l?.intro)return;
  l.intro=false;video.pause();l.teach=5;
  S.halo.protectT=Math.max(S.halo.protectT||0,1);
 }
 function film(dt){
  const l=S.eclipse;l.age+=dt;
  ctx.save();ctx.fillStyle='black';ctx.fillRect(0,0,W,H);
  if(video.readyState>=2&&!video.paused)ctx.drawImage(video,0,(H-W*720/1558)/2,W,W*720/1558);
  else{ctx.fillStyle='#ff2840';ctx.font='italic 900 52px Arial';ctx.textAlign='center';ctx.fillText('CRIMSON ECLIPSE',480,268);ctx.font='bold 19px Arial';ctx.fillStyle='white';ctx.fillText('CONTAINMENT FAILED',480,310)}
  ctx.textAlign='right';ctx.fillStyle='#ddd';ctx.font='bold 12px Arial';ctx.fillText('TAP TO SKIP',935,522);ctx.restore();
  if(video.ended||l.age>9||(video.paused&&l.age>2))skip()
 }
 function live(){return S.eclipse&&!S.eclipse.intro&&(S.mode==='playing'||S.mode==='overdrive')&&!S.paused&&!(S.dyingT>0)}
 function fire(){
  if(!live())return;
  const h=S.halo,l=S.eclipse;
  if(l.cd>0||h.charges<cfg.cost||S.walkT>0||S.spinT>0||S.pair||!h.grounded||h.slideT>0||h.dodgeT>0){
   floater(h.x,h.y-135,l.cd>0?'WAVE RECHARGING':h.charges<cfg.cost?'NEED 3 RED':'WAIT FOR FOOTING','#ff5566');return
  }
  h.charges-=cfg.cost;h.chargeT=0;l.cd=cfg.recharge;l.fx=.54;l.teach=0;l.x=h.x;
  const inFront=e=>e&&!e.dead&&e.x>h.x&&e.x<=W&&e.y>=0&&e.y<=H;
  for(const e of S.enemies)if(inFront(e)){e.dead=true;disintegrate(e,S.mode==='overdrive');startDeath(e,e.sky?'sky':'cut')}
  for(const p of S.projectiles)if(!p.reflected&&inFront(p))p.dead=true;
  if(inFront(S.pursuit?.ronin))roninDefeated(false);
  S.shake=Math.max(4,S.shake);SFX.slash();SFX.boom()
 }
 function tick(dt){
  const l=S.eclipse;if(!l||l.intro)return;
  l.clock+=dt;l.fx=Math.max(0,l.fx-dt);l.cd=Math.max(0,l.cd-rdt(dt));l.teach=Math.max(0,l.teach-dt)
 }
 function form(id,x,y,hip){
  const j=eclipseIDs.indexOf(id),im=images[Math.floor(j/18)];
  if(j<0||!ready(im))return false;
  ctx.drawImage(im,j%6*448,Math.floor(j%18/6)*448,448,448,x+4-320*DW_SCALE,hip?hip-320*DW_SCALE:y-481*DW_SCALE,DW_PX,DW_PX);return true
 }
 function tails(){
  if(!S.eclipse||S.mode==='gameover'||S.mode==='title'||!ready(images[3]))return;
  let h=S.halo,j=Math.floor(S.eclipse.clock*16)%24;
  let y=h.y-(h.slideT>0||h.slamImpactT>0||h.dodgeT>0?30:63);
  if(S.pair)y-=Math.max(0,(pairFrame()?.[3]||0)*GS);
  ctx.save();ctx.globalAlpha=S.pair?.6:.94;
  ctx.drawImage(images[3],j%6*384,Math.floor(j/6)*320,384,320,h.x-161,y-100,184,153);ctx.restore()
 }
 function swing(){
  let l=S.eclipse,h=S.halo;if(!l||l.fx<=.11||!ready(images[4])||S.pair||!h.grounded||h.dodgeT>0||h.shieldT>0||S.spinT>0||h.slideT>0)return false;
  let j=l.fx>.48?0:l.fx>.405?1:l.fx>.24?2:3;
  ctx.drawImage(images[4],j%2*627,Math.floor(j/2)*627,627,627,h.x-75,h.y-142,148,148);return true
 }
 function wave(){
  const l=S.eclipse;if(!l||!l.fx)return;
  const p=(.54-l.fx-.12)/.38;if(p<0||p>1)return;
  const x=l.x+42+(W-l.x+75)*p;
  ctx.save();ctx.beginPath();ctx.rect(l.x+10,0,W,H);ctx.clip();ctx.globalAlpha=Math.min(1,5*(1-p));
  let g=ctx.createLinearGradient(x-238,0,x,0);g.addColorStop(0,'#ff001100');g.addColorStop(1,'#ff00194a');ctx.fillStyle=g;ctx.fillRect(x-238,0,238,452);
  for(let [w,col] of [[36,'#ff001635'],[15,'#ff0023'],[4,'#fff5de']]){
   ctx.beginPath();ctx.moveTo(x-155,0);ctx.quadraticCurveTo(x+56,196,x-22,458);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()
  }
  ctx.restore()
 }
 function hud(){
  const l=S.eclipse;if(!l||l.intro)return;
  let color=l.cd>0||S.halo.charges<cfg.cost?'#a58c9e':'#ff2442';
  ctx.save();Finish.dial({b:button,color});ctx.textAlign='center';ctx.fillStyle='#fff';ctx.font='italic 900 11px Arial';ctx.fillText('WAVE',449,506);
  if(l.cd>0){ctx.font='bold 21px Arial';ctx.fillText(Math.ceil(l.cd),449,487)}
  else{ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(435,494);ctx.quadraticCurveTo(464,480,451,460);ctx.quadraticCurveTo(478,487,435,494);ctx.fill()}
  if(l.teach>0){ctx.fillStyle='#090512eb';ctx.fillRect(225,82,510,61);ctx.fillStyle='#ff3e54';ctx.font='italic 900 19px Arial';ctx.fillText('CRIMSON WAVE    /    TAP WAVE OR PRESS R',480,106);ctx.fillStyle='white';ctx.font='bold 14px Arial';ctx.fillText('Stand clear of duels. Spend 3 red to sweep everything ahead.',480,129)}
  ctx.restore()
 }
 return {ascend,skip,film,fire,button,tick,form,tails,swing,wave,hud,images,video,cfg}
})();
