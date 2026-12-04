/* Neutral-looking world actors do not enter the combat roster until Ren reaches
   their encounter. One selection per indexed slot so no enemy is duplicated. */
const Lookouts338=(()=>{
'use strict';
const placements={
 1:{0:[0,1],1:[1,2],3:[1,0]},
 2:{0:[2,0],2:[3,2],3:[2,1]},
 4:{0:[0,1],1:[2]},
 7:{0:[1],2:[2]},
 8:{0:[1,2]},
 10:{0:[3],2:[2]},
 13:{0:[0,1],1:[0]},
 14:{0:[0,1],2:[0,1]}
};
const kindsForSeat=['crew','denim'];
let chairs=null,stands=null;
function setup(g,l,anchor,route,spawn,width){
 const info=g.lookouts338={actors:[],benches:[],triggered:new Set()};
 if(!g.manilaCampaign)return;
 for(const [wi,slots] of Object.entries(placements[l.id]||{})){
   const wave=Number(wi);
   for(const [j,slot] of slots.entries()){
     const type=l.waves[wave]?.[slot];if(!type||type==='BOSS'||type==='BOSSRUSH')continue;
     const gx=anchor(l,wave),laneX=Math.min(l.length-38,gx+width*(j===0?.47:.59));
     const lane=route(l,laneX);
     // A rear verge deliberately separates bystanders from the normal entry lane.
     const y=lane.center-lane.half*(j===0?.96:.74);
     const actor=spawn(type,laneX,y);
     actor.facing=j===0?1:-1;actor.z=0;actor.state='idle';
     const seat=j===0&&kindsForSeat.includes(type);
     const posed=kindsForSeat.includes(type)?type:null;
     const row={wave,slot,actor,pose:posed,seat,joined:false,stand:0};
     if(row.pose&&seat)info.benches.push({x:laneX-20,y:y-5});
     info.actors.push(row);
   }
 }
}
function onWave(g,w){const a=g.lookouts338;if(a)a.triggered.add(w);}
function exists(g,w,slot){return !!g.lookouts338?.actors.some(r=>r.wave===w&&r.slot===slot);}
function waiting(g,w){return !!g.lookouts338?.actors.some(r=>r.wave===w&&!r.joined);}
function tick(g,l,dt,h){
 const b=g.lookouts338,p=g.player;if(!b||!g.manilaCampaign||g.story23||g.bossIntroTimer>0||!g.waveActive||p.state==='defeat')return;
 const w=g.waveIdx;if(!b.triggered.has(w))return;
 const rows=b.actors.filter(r=>r.wave===w&&!r.joined);
 const center=(g.lockX??g.cameraX)+h.width*.421;
 const near=p.x>=center || rows.some(r=>Math.abs(r.actor.x-p.x)<92);
 if(!near&&!rows.some(r=>r.stand))return;
 for(const [i,r] of rows.entries()){
   if(r.stand===0)r.stand=.001;
   r.stand+=dt;
   r.actor.facing=p.x<r.actor.x?-1:1;
   if(r.stand<.45+r.slot*.075)continue;
   r.joined=true;
   r.actor.attackCd=.36+i*.14;
   r.actor.state='idle';
   h.weapon(r.actor,l.id,w*3+r.slot);
   g.enemies.push(r.actor);
 }
}
function projectedBench(ctx,b,q){
 const s=q.scale||1,x=q.sx,y=q.sy;
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 const metal='#343638';
 // a cast-iron frame plus shaded, beveled boards; fixed aspect and lane depth
 ctx.fillStyle='#0c0b0a44';ctx.beginPath();ctx.ellipse(0,0,65,5,0,0,7);ctx.fill();
 ctx.strokeStyle=metal;ctx.lineWidth=5;
 for(const u of [-52,51]){ctx.beginPath();ctx.moveTo(u+1,-64);ctx.lineTo(u,-33);ctx.lineTo(u+6,0);ctx.moveTo(u,-33);ctx.lineTo(u-5,0);ctx.stroke();}
 const bark=ctx.createLinearGradient(0,-39,0,-10);bark.addColorStop(0,'#836953');bark.addColorStop(.56,'#685141');bark.addColorStop(1,'#47382c');
 ctx.fillStyle=bark;
 for(const [h,v] of [[-65,10],[-53,8],[-42,8]]){ctx.fillRect(-59,h,117,v);ctx.fillStyle='#ac938033';ctx.fillRect(-57,h,113,1);ctx.fillStyle=bark;}
 ctx.fillStyle='#332824';ctx.fillRect(-63,-34,126,4);ctx.fillStyle='#b0937566';ctx.fillRect(-63,-35,126,2);
 ctx.restore();
}
function draw(ctx,g,project,drawEnemy,items,width){
 const b=g.lookouts338;
 if(!b||!g.manilaCampaign)return;
 if(!chairs){
  chairs={};stands={};
  for(const k of kindsForSeat){const i=new Image();i.src='manila/art/lookout-'+k+'338.webp';chairs[k]=i;}
  for(const k of ['thug',...kindsForSeat]){const i=new Image();i.src='manila/art/lookout-stand-'+k+'338.webp';stands[k]=i;}
 }
 for(const bench of b.benches){
   const q=project(bench.x,bench.y,0);if(q.sx < -160||q.sx>width+160)continue;
   items.push({d:q.depth,fn:()=>projectedBench(ctx,bench,q)});
 }
 for(const r of b.actors){
  if(r.joined)continue;
  const e=r.actor,q=project(e.x,e.y,0);if(q.sx < -130||q.sx>width+130)continue;
  items.push({d:q.depth,fn:()=>{
    const seated=r.seat&&r.stand<.16;
    const body=seated?chairs[r.pose]:stands[e.type];
    if(r.stand>=.30||!body?.naturalWidth){drawEnemy(e);return;}
    const k=(q.scale||1)*(seated?.59:.68*e.scale);
    const w=body.naturalWidth*k,h=body.naturalHeight*k;
    ctx.save();ctx.translate(q.sx,q.sy);ctx.scale(seated?1:e.facing,1);
    ctx.drawImage(body,-w*.52,-h,w,h);ctx.restore();
  }});
 }
}
return Object.freeze({setup,onWave,exists,waiting,tick,draw});
})();
