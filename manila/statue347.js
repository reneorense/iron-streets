/* Stage 16: private preview. Same world projection and boss defeat path. */
const Statue347=(()=>{
 const art=new Image(),horn=new Image();
 art.src='manila/art/boar-statue347.webp';horn.src='manila/art/boar-horn347.webp';
 const REQ=5,IMPACT=.64;
 const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 const active=()=>game.levelIdx===15&&!game.previewMode&&!game.manilaPractice&&!game.downtownTest;
 function reset(lvl){
  game.statue347=null;
  if(lvl.id!==16)return;
  const x=lvl.length-W+W*.55,y=route23(lvl,x).center-24;
  game.statue347={x,y,hits:0,phase:'upright',t:0,dir:1,shake:0,boss:null,resolved:false,result:null};
 }
 function arm(boss){
  const b=game.statue347;
  if(!active()||!b||boss.type!=='crocBoss')return;
  b.boss=boss;
 }
 function hit(spec){
  const s=game.statue347,p=game.player;
  if(!active()||!s||!s.boss||s.boss.state==='dead'||s.boss.hp<=0||game.bossIntroTimer>0||s.phase!=='upright'||p.z>51||p.hasHitThisSwing.has(s))return false;
  const dx=s.x-p.x,dy=Math.abs(s.y-p.y);
  if(dy>40||(spec.aoe?Math.abs(dx)>spec.reach+20:dx*p.facing< -17||Math.abs(dx)>spec.reach+26))return false;
  p.hasHitThisSwing.add(s);s.hits++;s.shake=.23;
  audio.sfx('metal_hit',s.x-game.cameraX);
  addParticles(s.x,s.y,39,'#b7aaa0',5,96);
  if(s.hits===3)addFloatText(s.x,s.y,110,'CRACK!', '#dfc9b3',14);
  if(s.hits>=REQ){
   s.dir=p.facing<0?-1:1;s.phase='fall';s.t=0;
   audio.sfx('heavy',s.x-game.cameraX);
   addDustCloud(s.x,s.y,0,5,.66);
  }
  return true;
 }
 function footprint(s){
  const left=s.x+s.dir*33,right=s.x+s.dir*226;
  return {min:Math.min(left,right),max:Math.max(left,right),near:s.y-37,far:s.y+37};
 }
 function tick(dt){
  const s=game.statue347;if(!active()||!s)return;
  s.shake=Math.max(0,s.shake-dt);
  if(s.phase!=='fall'||s.resolved)return;
  s.t+=dt;
  if(s.t<IMPACT)return;
  const f=footprint(s),e=s.boss;
  s.resolved=true;s.phase='fallen';
  const at=s.x+s.dir*153;
  audio.sfx('metal_break',at-game.cameraX);
  addDustCloud(at,s.y,s.dir*69,11,1.22);
  addParticles(at,s.y,14,'#b5aaa4',19,165);
  addShockwave(at,s.y,117,'#ead4b2');
  if(!BossDefeat346.isReduced())addShake(7,.22);
  const caught=e&&game.enemies.includes(e)&&e.type==='crocBoss'&&e.state!=='dead'&&e.hp>0
     &&e.x>=f.min&&e.x<=f.max&&e.y>=f.near&&e.y<=f.far&&e.z<61;
  s.result=caught?'hit':'miss';
  if(!caught)return;
  // Only this floor trap bypasses guard/invulnerability, not a normal hit.
  e.hp=0;game.lastTarget=e;game.lastTargetTimer=2.7;
  if(!BossDefeat346.start(e,s.dir*312)){e.state='dead';e.stateTimer=1.0;}
  game.score+=e.score;
  audio.sfx('grunt',e.x-game.cameraX);
  addFloatText(e.x,e.y,126,'STONEFALL!', '#f2deb9',19);
 }
 function draw(s){
  if(!active()||!s||!art.complete||!art.naturalWidth)return;
  const base=project3D(s.x,s.y,0),sz=base.scale;
  if(base.sx<-275||base.sx>W+275)return;
  const tilt=s.phase==='upright'?(.024*s.hits+(BossDefeat346.isReduced()?0:Math.sin(s.shake*49)*s.shake*.16))*(s.dir)
    :s.phase==='fallen'?s.dir*1.51:s.dir*(.12+ease(s.t/IMPACT)*1.39);
  const fall=s.phase==='fallen'?1:s.phase==='fall'?ease(s.t/IMPACT):0;
  if(s.phase==='fall'){
   const f=footprint(s);
   const poly=[[f.min,f.near],[f.max,f.near],[f.max,f.far],[f.min,f.far]].map(([x,y])=>project3D(x,y,0));
   polygon22(poly,'rgba(189,129,77,.18)','#c5ab82',1.15);
  }
  groundShadow22(s.x+s.dir*105*fall,s.y,52+fall*50,14+fall*5,.48);
  const hx=s.x-96,hy=s.y+4,frag=project3D(hx,hy,0);
  if(horn.complete&&horn.naturalWidth)ctx.drawImage(horn,frag.sx-38*sz,frag.sy-45*sz,75*sz,47*sz);
  const h=219*sz,w=h*art.naturalWidth/art.naturalHeight,pivot=.515;
  ctx.save();ctx.translate(base.sx,base.sy-fall*w*.40);
  ctx.rotate(tilt);
  ctx.drawImage(art,-w*pivot,-h,h*art.naturalWidth/art.naturalHeight,h);
  ctx.restore();
 }
 return {reset,arm,hit,tick,draw,footprint,active,REQ,IMPACT,art,horn};
})();
