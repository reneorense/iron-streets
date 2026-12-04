/* Campaign support and segmented boss HP convention for Iron Streets 3.3.8. */
(function(root){
'use strict';
const FINAL=1/3;
const GROUP_PAUSE=1.15;
const inYellow=r=>r<=FINAL+Number.EPSILON;
const cap=(v,a,b)=>Math.min(b,Math.max(a,v));
function ratio(boss){return cap(boss.hp/Math.max(1,boss.maxHp),0,1);}
function band(boss){const r=ratio(boss);return inYellow(r)?'yellow':r<=2*FINAL?'green':'blue';}
function close(boss){
  const c=boss.crew338;
  if(c){c.closed=true;c.delay=null;}
}
function addGroup(g,boss,lvl,env){
  const c=boss.crew338;
  if(!c||c.closed||inYellow(ratio(boss))||c.members.length)return false;
  const left=g.lockX??g.cameraX??0;
  const W=env.width;
  const side=c.group%2===0?(boss.x>=left+W*.5?1:-1):(c.firstSide||1)*-1;
  if(c.group===0)c.firstSide=side;
  const src=c.group%2===0?c.firstSide:-c.firstSide;
  const playerX=g.player.x,laneOffsets=[-.65,0,.68];
  c.group++;
  for(let i=0;i<3;i++){
    const dist=93+i*46;
    let x=left+(src>0?W-dist:dist);
    if(Math.abs(x-playerX)<124){
      const near=playerX-left<W*.5;
      x=left+(near?W-dist:dist);
    }
    x=cap(x,left+58,left+W-58);
    const e=env.spawn('thug',x,laneOffsets[i],lvl,c.group,i);
    e.crewBoss338=boss.id;
    e.crewGroup338=c.group;
    e.attackCd=.78+i*.24;
    e.specialCd=99;
    // Regular thugs should supply pressure rather than turn boss HP cycles into a grind.
    e.hp=e.maxHp=Math.min(e.maxHp,Math.round(53+2.6*lvl.id));
    e.score=Math.min(e.score||180,120);
    g.enemies.push(e);
    c.members.push(e);
  }
  if(c.group>1)env.announce?.(boss,'THREE MORE THUGS!');
  return true;
}
function register(g,boss,lvl,env){
  if(!g.manilaCampaign||!boss.isBoss||boss.crew338)return;
  boss.crew338={members:[],group:0,closed:false,delay:null,firstSide:1};
  if(inYellow(ratio(boss)))close(boss);
  else addGroup(g,boss,lvl,env);
}
function tick(g,lvl,dt,env){
  if(!g.manilaCampaign||g.state!=='playing'||!g.waveActive||g.bossIntroTimer>0)return;
  const boss=g.enemies.find(e=>e.isBoss&&e.crew338);
  if(!boss)return;
  const c=boss.crew338;
  if(boss.state==='dead'||boss.hp<=0||inYellow(ratio(boss)))close(boss);
  if(c.closed)return;
  c.members=c.members.filter(e=>g.enemies.includes(e));
  if(c.members.length){c.delay=null;return;}
  if(c.delay===null)c.delay=GROUP_PAUSE;
  c.delay-=dt;
  if(c.delay<=0){c.delay=null;addGroup(g,boss,lvl,env);}
}
function drawBar(ctx,boss,x,y,w,h){
 const r=ratio(boss), cols=['#ffd155','#77b68a','#589fcb'];
 const slot=w/3;
 ctx.save();
 for(let i=0;i<3;i++){
   const xx=x+i*slot, fill=cap((r-i/3)*3,0,1)*slot;
   ctx.fillStyle='#271f21';
   ctx.fillRect(xx,y,slot,h);
   ctx.fillStyle=cols[i];
   ctx.globalAlpha=.17;ctx.fillRect(xx,y,slot,h);ctx.globalAlpha=1;
   if(fill>0){
     ctx.fillRect(xx,y,fill,h);
     ctx.fillStyle='rgba(255,255,255,.22)';ctx.fillRect(xx,y,fill,2);
   }
   if(i>0){ctx.fillStyle='#20191b';ctx.fillRect(xx-1,y,2,h);}
 }
 ctx.strokeStyle='rgba(255,245,222,.56)';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,h-1);
 ctx.restore();return band(boss);
}
const api={FINAL,GROUP_PAUSE,band,ratio,register,tick,drawBar};
if(typeof module==='object'&&module.exports)module.exports=api;else root.ManilaBossCrew338=api;
})(typeof window!=='undefined'?window:globalThis);
