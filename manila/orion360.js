/* Orion: custom arcade fighter. Uses whole-body sprite cels, not the reference photos. */
(() => {
'use strict';
const STYLE={id:'orion',name:'Orion',tag:'Planet Trickster • Solar Spin',
 desc:'Planet tosses ricochet and briefly stun. Land two close hits to chain a planet volley into a dropkick and backward rebound, or face a nearby crate and Attack to kick it open. Picked-up weapons hit enemies for double base damage. Full SP: Solar Spin. Stand still five seconds to see his idle trick.',
 stats:{power:64,speed:100,reach:92},speed:306,laneSpeed:189,dmgMult:.92,critChance:.14,specialName:'ORBIT BURST',specialColor:'#80eadb',specialRange:123,specialDmg:31};
const SUPER_END=3.78, FINISH=3.25;
const BEATS=[...Array.from({length:18},(_,i)=>.45+i*.151),FINISH];
const CHAIN_WINDOW=.85, VOLLEY=[.077,.178,.279], JUMP_AT=.36, KICK_AT=.62, COMBO_END=1.10;
const IN_CLOSE=89, LANE=35;
const PALETTES=[['#daffec','#299f9c','#153758'],['#fff4b7','#c87749','#59274b'],['#eae8ff','#886ac2','#283563'],['#e9f4ff','#5bb4dd','#1f426f'],['#fff3d9','#deaa67','#563947'],['#fff4a9','#d87a4b','#813437'],['#d5fff4','#55a995','#255467'],['#f6deff','#978abf','#403360']];
const limit=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=limit(x);return x*x*(3-2*x);};
const is=p=>p?.style?.id==='orion';
function data(p){return p.orion360??={idle:0,elapsed:0,slot:0,target:null,beat:0,move:0,sprint:0,hits:0,chain:0,chainFor:0};}
function toss(p){let d=data(p);d.elapsed=0;d.beat=0;d.slot=1-d.slot;d.idle=0;p.state='orionToss';p.vx=p.vy=0;}
function beginSuper(p){let d=data(p);d.elapsed=0;d.beat=0;d.idle=0;}
function fire(g,p,volley=-1){
 const d=data(p),r=g.orionShots??=[],isVolley=volley>=0;
 r.push({x:p.x+p.facing*21,y:p.y,z:(isVolley?52+volley*8:61)+p.z,vx:p.facing*(isVolley?740:690),vy:0,
  speed:isVolley?740:690, life:isVolley?.54:.35,age:0,c:isVolley?[2,0,5][volley]:d.slot,owner:p,seen:new Set(),
  remaining:isVolley?1:2,seeking:null,isVolley});
 if(r.length>10)r.shift();
}
function available(e){return e.hp>0&&!['dead','knockdown','getup','bossDefeat'].includes(e.state)&&!(e.invuln>0);}
function shots(g,p,dt,api){
 const r=g.orionShots??[];
 if(!is(p)||['victory','defeat','stageexit'].includes(p.state)){r.length=0;return;}
 for(let i=r.length-1;i>=0;i--){
  const b=r[i],x0=b.x,y0=b.y;b.age+=dt;b.life-=dt;
  if(b.owner!==p||b.life<=0){r.splice(i,1);continue;}
  const goal=b.seeking;
  if(goal){
   if(!available(goal)||!g.enemies.includes(goal)){r.splice(i,1);continue;}
   const dx=goal.x-x0,dy=goal.y-y0,dist=Math.max(.01,Math.hypot(dx,dy));
   const v=Math.min(b.speed,dist/dt);
   b.vx=dx/dist*v;b.vy=dy/dist*v;
  }
  (b.tail370??=[]).push([b.x,b.y,b.z]);if(b.tail370.length>8)b.tail370.shift();
  b.x+=b.vx*dt;b.y+=b.vy*dt;
  const distAlong=(x,y,tolerance)=>{
   const vx=b.x-x0,vy=b.y-y0,t=limit(((x-x0)*vx+(y-y0)*vy)/Math.max(.0001,vx*vx+vy*vy));
   return Math.hypot(x-x0-vx*t,y-y0-vy*t)<=tolerance?t:Infinity;
  };
  const hits=(goal?[goal]:g.enemies).filter(e=>available(e)&&!b.seen.has(e)&&Math.abs((e.z||0)+54-b.z)<58)
   .map(e=>({e,t:distAlong(e.x,e.y,25)})).filter(o=>Number.isFinite(o.t)).sort((a,c)=>a.t-c.t||Math.hypot(a.e.x-x0,a.e.y-y0)-Math.hypot(c.e.x-x0,c.e.y-y0));
  if(!goal&&!b.isVolley){
   const box=(g.breakables||[]).filter(c=>!c.broken).map(c=>({c,t:distAlong(c.x,c.y,23)}))
    .filter(o=>Number.isFinite(o.t)).sort((a,c)=>a.t-c.t||Math.hypot(a.c.x-x0,a.c.y-y0)-Math.hypot(c.c.x-x0,c.c.y-y0))[0];
   if(box&&box.t<=(hits[0]?.t??Infinity)){api.prop(box.c,9,Math.sign(b.vx));r.splice(i,1);continue;}
  }
  if(!hits.length)continue;
  const e=hits[0].e,stop=g.hitStop||0;
  const meter=p.sp,result=api.damage(e,4,Math.sign(b.vx||p.facing)*8,0,false,false,false,false);
  p.sp=Math.min(p.maxSp,meter+(result==='hit'&&!goal&&!b.isVolley?2:0));
  b.seen.add(e);
  if(result==='hit'){
   g.hitStop=Math.max(stop,.006);
   // Brief hitstun for ordinary enemies. Boss guards and special attacks retain their rules.
   if(e.state==='hurt')e.stateTimer=Math.min(e.stateTimer,e.isBoss?.13:(b.isVolley?.24:.23));
  }
  const next=result==='hit'&&b.remaining>0&&g.enemies.filter(n=>available(n)&&!b.seen.has(n)&&
   Math.abs(n.y-e.y)<=79&&Math.hypot(n.x-e.x,n.y-e.y)<=151&&Math.abs((n.z||0)-(e.z||0))<45)
   .sort((a,c)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(c.x-e.x,c.y-e.y))[0];
  if(!next){r.splice(i,1);continue;}
  b.x=e.x;b.y=e.y;b.seeking=next;b.remaining--;b.life=Math.max(b.life,.28);
  api.wave(e.x,e.y,24,'#91f2de');
 }
}
function idleAfter(p,g,dt){
 const d=data(p);
 d.idle=p.state==='idle'&&p.z===0&&!g.story23&&!p.inputBuffer?d.idle+dt:0;
 // Ease into/away from the gait without changing the physical acceleration.
 const moving=['walk','run','stageexit'].includes(p.state), velocity=Math.hypot(p.vx||0,p.vy||0);
 d.move+=( (moving?limit(velocity/125,.35,1):0)-d.move)*(1-Math.exp(-dt*(moving?19:15)));
 d.sprint+=((p.state==='run'?1:0)-d.sprint)*(1-Math.exp(-dt*13));
}
function front(g,p){
 let pick=null,best=Infinity;
 for(const e of g.enemies){
  if(!available(e))continue;
  const dx=(e.x-p.x)*p.facing,dy=Math.abs(e.y-p.y);
  if(dx< -9||dx>IN_CLOSE||dy>LANE||Math.abs((e.z||0)-p.z)>48)continue;
  const score=Math.abs(dx)+dy*1.2;
  if(score<best){best=score;pick=e;}
 }
 return pick;
}
function startCombo(p,d,target){
 p.state='autocombo';p.autoComboStep=0;p.vx=p.vy=p.vz=0;p.inputBuffer=null;
 d.target=target;d.elapsed=0;d.beat=0;d.idle=0;d.hits=0;d.rebound=false;d.launchX=p.x;
 d.chain=0;d.chainFor=0;p.invuln=Math.max(p.invuln,.16);
}
function nearbyProp(p,g){
 let out=null,dist=Infinity;
 for(const b of g.breakables||[]){
  const dx=(b.x-p.x)*p.facing,dy=Math.abs(b.y-p.y),a=Math.hypot(dx,dy);
  if(!b.broken&&dx>=-9&&dx<=72&&dy<=36&&a<dist){out=b;dist=a;}
 }
 return out;
}
function attack(p,g){
 const e=front(g,p),d=data(p);
 if(e){
  d.target=e;d.elapsed=0;d.beat=0;d.idle=0;
  p.state='orionLink';p.vx=p.vy=0;p.isRunning=false;return;
 }
 const b=nearbyProp(p,g);
 if(!b)return toss(p);
 d.crate=b;d.elapsed=0;d.beat=0;d.idle=0;
 p.state='orionCrate';p.vx=p.vy=0;p.isRunning=false;
}
function tick(p,g,dt,api){
 if(!is(p))return false;
 const d=data(p),s=p.state;
 d.chainFor=Math.max(0,d.chainFor-dt);
 if(d.chainFor<=0||['hurt','knockdown','defeat','stageexit','victory','supercombo'].includes(s))d.chain=0;
 if(s==='orionLink'){
  d.elapsed+=dt;
  const e=d.target;
  if(!d.beat&&d.elapsed>=.105){
   d.beat=1;
   if(e&&available(e)&&g.enemies.includes(e)&&Math.abs(e.x-p.x)<=IN_CLOSE+3&&(e.x-p.x)*p.facing>=-13&&Math.abs(e.y-p.y)<=LANE+3&&Math.abs((e.z||0)-p.z)<48){
    if(Math.abs(e.x-p.x)>54)p.x+=p.facing*Math.min(15,Math.abs(e.x-p.x)-54);
    api.sfx(d.chain?'kick':'punch');
    const result=api.damage(e,d.chain?15:13,p.facing*11,0,false,false,false,false);
    if(result==='hit'){
     if(++d.chain>=2){startCombo(p,d,e);return true;}
     d.chainFor=CHAIN_WINDOW;
    }else{d.chain=0;d.chainFor=0;}
   }else{d.chain=0;d.chainFor=0;}
  }
  if(d.elapsed>=.19){
   const next=api.consume(p,p.sp>=99.5?['punch','kick','special']:['punch','kick']);
   if(next==='special'&&p.sp>=99.5){api.super();return true;}
   if(next){attack(p,g);return true;}
  }
  if(d.elapsed>=.23)p.state='idle';
  return true;
 }
 if(s==='orionCrate'){
  d.elapsed+=dt;
  if(!d.beat){
   const b=d.crate,dx=(b.x-p.x)*p.facing;
   const gap=Math.max(0,dx-39);
   p.x+=p.facing*Math.min(gap,146*dt);
   if(d.elapsed>=.115){
    d.beat=1;
    if(!b.broken&&Math.abs(b.x-p.x)<=70&&dx>=-9&&Math.abs(b.y-p.y)<=38){api.sfx('kick');api.prop(b,28,p.facing);}
   }
  }
  if(d.elapsed>=.29){d.crate=null;p.state='idle';}
  return true;
 }
 if(s==='orionToss'){
   d.elapsed+=dt;
   if(!d.beat&&d.elapsed>=.075){d.beat=1;fire(g,p);api.sfx('punch');}
   const next=d.elapsed>=.15?api.consume(p,p.sp>=99.5?['punch','kick','special']:['punch','kick']):null;
   if(next==='special'&&p.sp>=99.5){api.super();return true;}
   if(next==='punch'||next==='kick'){attack(p,g);return true;}
   if(d.elapsed>=.235)p.state='idle';
   return true;
 }
 if(s==='autocombo'){
   d.elapsed+=dt;const t=d.elapsed;
   while(d.beat<VOLLEY.length&&t>=VOLLEY[d.beat]){
    fire(g,p,d.beat++);p.autoComboStep=1;api.sfx('punch');
   }
   if(t>=JUMP_AT&&d.beat===VOLLEY.length){
    d.beat++;p.autoComboStep=2;d.launchX=p.x;
    const live=d.target&&available(d.target)&&g.enemies.includes(d.target)?d.target:front(g,p);
    if(live&&Math.abs(live.x-p.x)>9)p.facing=Math.sign(live.x-p.x);
    d.airDir=p.facing;d.airY=live?.y??p.y;
    d.airRange=live?limit(Math.abs(live.x-p.x)-30,22,79):49;
   }
   if(t>=JUMP_AT&&d.beat===VOLLEY.length+1){
    const f=limit((t-JUMP_AT)/(KICK_AT-JUMP_AT));
    p.z=49*Math.sin(f*Math.PI*.84);p.vz=0;
    p.x=d.launchX+d.airDir*d.airRange*smooth(f);
    p.y+=limit(d.airY-p.y,-106*dt,106*dt);
    if(t>=KICK_AT){
     d.beat++;p.autoComboStep=0;api.sfx('kick');
     let landed=false;
     for(const e of g.enemies){
      if(!available(e)||Math.abs(e.y-p.y)>47||Math.abs((e.z||0)-p.z)>64)continue;
      const dx=(e.x-p.x)*p.facing;
      if(dx>=-9&&dx<=62&&api.damage(e,33,p.facing*194,155,true,false,false,false)==='hit')landed=true;
      if(p.state!=='autocombo')return true;
     }
     d.rebound=landed;d.kickX=p.x;d.kickZ=p.z;p.autoComboStep=3;
     if(landed)api.wave(p.x+p.facing*26,p.y,54,'#f0e6b9');
    }
   }
   if(d.beat===VOLLEY.length+2){
    const f=limit((t-KICK_AT)/(COMBO_END-KICK_AT));
    p.x=d.kickX-(d.rebound?d.airDir*105*smooth(f):0);
    p.z=d.kickZ*(1-f)+(d.rebound?36*Math.sin(f*Math.PI):0);p.vz=0;
    if(d.rebound)p.invuln=Math.max(p.invuln,.14);
    if(t>=COMBO_END){p.z=0;p.state='land';p.stateTimer=.095;p.invuln=Math.max(p.invuln,.09);d.target=null;api.sfx('land');}
   }
   return true;
 }
 if(s==='supercombo'){
   const t=p.superTime+=dt;
   p.invuln=.35;p.superPhase=t<.32?'charge':t<FINISH?'combo':t<3.63?'recover':'exit';
   g.camZoomHold=.14;g.camOrbitTarget=t<3.25?.52:.08;g.camYawTarget=0;g.envDarkenTarget=t<3.25?.31:.1;
   const goal=d.target;
   if(goal?.hp>0&&g.enemies.includes(goal)&&t>.32&&t<2.91){
     const dx=goal.x-p.x;p.x+=Math.sign(dx)*Math.min(Math.max(0,Math.abs(dx)-66),205*dt);p.y+=limit(goal.y-p.y,-112*dt,112*dt);
   }
   while(d.beat<BEATS.length&&t>=BEATS[d.beat]){
    const fin=++d.beat===BEATS.length,r=fin?190:127;
    p.superStep=d.beat;
    if(fin||d.beat%3===1){api.wave(p.x,p.y,r,fin?'#ffd89c':'#75ddde');api.sfx(fin?'special':'kick');if(fin)api.sfx('f410_nova');}
    const stop=g.hitStop||0;
    for(const e of g.enemies){const dx=e.x-p.x;
      if(e.state!=='dead'&&Math.abs(dx)<r&&Math.abs(e.y-p.y)<65)
       api.damage(e,fin?32:6,Math.sign(dx||p.facing)*(fin?280:10),fin?260:0,fin,true,true,false);
    }
    // Extra ticks shouldn't stretch the move by adding a new freeze at every light hit.
    if(!fin&&g.hitStop>stop)g.hitStop=d.beat%3===0?stop:Math.max(stop,.004);
   }
   if(t>=SUPER_END){p.state='idle';p.superPhase='none';p.invuln=.5;g.camZoomHold=0;g.envDarkenTarget=0;d.target=null;if(g.previewMode)p.sp=p.maxSp;}
   return true;
 }
 return false;
}
function startSuperTarget(p,target){beginSuper(p);data(p).target=target;}
function strikeSpec(st,spec){if(st.startsWith('weapon_'))return {...spec,dmg:spec.dmg*2};return st==='kick3'?{...spec,dur:.248,ant:.042,str:.08,imp:.035,dmg:20,reach:92,knockX:245}:spec;}
function poly(c,points,fill,stroke='#171b2e',w=1){
 c.beginPath();for(let i=0;i<points.length;i++){const a=points[i];i?c.lineTo(...a):c.moveTo(...a);}c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.lineJoin='round';c.stroke();}
}
function oval(c,x,y,w,h,fill,stroke,rot=0){
 c.beginPath();c.ellipse(x,y,w,h,rot,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}
}
function line(c,x,y,x2,y2,color,w){
 c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=w;c.stroke();
}
const skin=['#a66248','#bd8060','#f3bd91'];
function orb(c,x,y,r,i,a=1){
 c.save();c.globalAlpha*=a;c.translate(x,y);const p=PALETTES[i%PALETTES.length];
 if(i===1||i===5){c.strokeStyle=p[1];c.lineWidth=r*.26;c.beginPath();c.ellipse(0,0,r*1.53,r*.38,-.33,0,Math.PI*2);c.stroke();}
 oval(c,0,0,r,r,p[2],p[0]);
 oval(c,-r*.14,-r*.12,r*.79,r*.73,p[1]);
 c.save();c.beginPath();c.arc(0,0,r*.93,0,Math.PI*2);c.clip();
 if(i===0){poly(c,[[-.83*r,-.40*r],[-.30*r,-.52*r],[-.10*r,-.20*r],[.26*r,-.1*r],[.17*r,.27*r],[-.25*r,.44*r],[-.54*r,.12*r]],'#95cc89',null);poly(c,[[.52*r,.02*r],[.91*r,.2*r],[.65*r,.51*r],[.3*r,.4*r]],'#8ad1a0',null);}
 else{line(c,-r,-r*.11,r,r*.10,p[0],r*.22);line(c,-r,r*.29,r,r*.40,p[2],r*.24);}
 c.restore();oval(c,-r*.34,-r*.35,r*.21,r*.115,p[0]);
 if(i===1||i===5){c.strokeStyle=p[0];c.lineWidth=r*.14;c.beginPath();c.ellipse(0,0,r*1.53,r*.38,-.33,0,Math.PI);c.stroke();}
 c.restore();
}

// Orion now uses whole, uniformly scaled authored cels. The previous jointed
// bitmap rig is deliberately not bundled, even as a fallback.
const CEL364=new Image(), CEL=window.OrionFrames364;
CEL364.src='manila/orion364/poses.webp';
// One-time costume palette swap. The hand-authored torso regions and warm-color
// guard keep face, arms, watch, cargo fabric, boots and gold trim unchanged.
let WHITE365=null;
const JERSEY365=[
 // Coordinates on the 3x authoring grid; the masks stop at each garment hem.
 [[105,111],[135,111],[181,125],[190,167],[175,176],[173,213],[184,215],[183,252],[147,264],[65,256],[75,218],[117,213],[118,193],[99,186],[117,160],[117,133]],
 [[457,105],[488,89],[513,92],[547,116],[547,154],[528,194],[500,213],[452,211],[409,218],[411,192],[436,173],[441,150],[469,152],[490,136],[495,108]],
 [[732,330],[766,317],[796,347],[838,391],[881,421],[919,438],[939,421],[933,377],[949,377],[971,406],[981,459],[983,563],[989,640],[962,652],[742,654],[710,637],[724,583],[755,544],[778,529],[800,483],[808,430],[793,384],[767,354]],
 [[1097,104],[1120,95],[1164,112],[1174,125],[1173,178],[1164,207],[1169,230],[1134,235],[1089,235],[1093,200],[1098,163],[1121,148],[1128,119]],
 [[1315,100],[1354,109],[1377,110],[1378,158],[1377,215],[1374,230],[1339,230],[1298,235],[1302,202],[1307,170],[1328,156],[1338,131]],
 [[101,758],[119,754],[153,782],[157,839],[153,855],[134,846],[119,841],[116,821],[115,791],[106,776],[93,773],[79,842],[79,867],[95,858],[146,874],[149,902],[69,898]],
 [[366,779],[383,755],[402,750],[443,770],[447,801],[435,831],[427,857],[402,849],[349,857],[357,837],[360,810],[378,803],[398,789],[403,767]],
 [[623,788],[651,740],[668,746],[702,757],[711,783],[704,813],[695,838],[680,857],[623,865],[604,854],[612,826],[621,811],[642,795],[663,783],[666,757]],
 [[784,763],[800,753],[848,759],[862,784],[853,793],[846,813],[865,817],[872,888],[782,890],[782,837],[794,809],[799,780]]
];
function white365(){
 if(WHITE365)return WHITE365;
 const can=document.createElement('canvas');can.width=CEL364.naturalWidth;can.height=CEL364.naturalHeight;
 const c=can.getContext('2d',{willReadFrequently:true});c.drawImage(CEL364,0,0);
 const im=c.getImageData(0,0,can.width,can.height),d=im.data;
 for(const polygon of JERSEY365){
  const mask=new Path2D();polygon.forEach(([x,y],k)=>k?mask.lineTo(x/3,y/3):mask.moveTo(x/3,y/3));mask.closePath();
  const xs=polygon.map(q=>q[0]/3),ys=polygon.map(q=>q[1]/3);
  for(let y=Math.floor(Math.min(...ys));y<=Math.ceil(Math.max(...ys));y++)
   for(let x=Math.floor(Math.min(...xs));x<=Math.ceil(Math.max(...xs));x++){
    const i=4*(y*can.width+x),r=d[i],g=d[i+1],b=d[i+2];
    if(!d[i+3])continue;
    const inside=(Number(c.isPointInPath(mask,x+.25,y+.25))+Number(c.isPointInPath(mask,x+.75,y+.25))+
                  Number(c.isPointInPath(mask,x+.25,y+.75))+Number(c.isPointInPath(mask,x+.75,y+.75)))/4;
    if(!inside)continue;
    const tint=inside*(1-limit((r-b*.98-4)/15));
    const lum=r*.26+g*.56+b*.18,value=limit(120+1.42*lum,120,249);
    d[i]=Math.round(r+(value-3-r)*tint);d[i+1]=Math.round(g+(value-g)*tint);d[i+2]=Math.round(b+(value+2-b)*tint);
   }
 }
 c.putImageData(im,0,0);WHITE365=can;return can;
}
const artReady=()=>CEL364.complete&&CEL364.naturalWidth>0;
const GRIP364={guard:[.59,.435],runA:[.26,.45],runB:[.19,.49],runPass:[.2,.46],
 strideA:[.14,.60],pass:[.12,.60],strideB:[.66,.53],watch:[.78,.34]};
function section(c,f,x,y,w,h){c.drawImage(white365(),f[0],f[1],f[2],f[3],x,y,w,h);}
function fit364(c){const a=c?.[0]||1,b=c?.[1]||1;return [a,b];}
function cel364(p){
 const s=p.state,d=p.orion360||{},u=d.elapsed||0,phase=((p.gait28||0)%1+1)%1;
 let key='guard',shift=0,up=0,tilt=0,swish=0,juggle=false;
 const ease=(at,before,after)=>smooth((u-at+before)/before)*(1-smooth((u-at)/after));
 if(s==='walk'||s==='stageexit')key=['strideA','pass','strideB','pass'][Math.floor(phase*4)];
 else if(s==='run'){key=['runA','runPass','runB','runPass'][Math.floor(phase*4)];up=-.75*Math.abs(Math.sin(phase*2*Math.PI));}
 else if(s==='idle'){
  if((d.idle||0)>5&&!p.weapon){
   const a=(d.idle-5)%5.2;
   key=a<.92?'watch':'guard';juggle=a>=1.04&&a<4.92;
  }
  tilt=.006*Math.sin((p.animTime||0)*3.65);
 }else if(s==='orionToss'){
  const a=ease(.075,.075,.15);
  key=u<.054?'watch':'guard';shift=7*a;tilt=-.10*a;swish=.32*a;
 }else if(s==='orionCrate'||s==='kick3'){
  const t=s==='orionCrate'?u:Math.max(0,.248-p.stateTimer);
  const a=smooth((t-.024)/.093)*(1-smooth((t-.16)/.12));
  key=a>.47?'runB':'guard';tilt=-.15*a;shift=10*a;swish=.85*a;
 }else if(s==='orionLink'){
  const a=ease(.105,.083,.11);
  key=a>.55?(d.chain?'runB':'strideB'):'guard';shift=7*a;tilt=-.14*a;swish=.57*a;
 }else if(s==='autocombo'){
  const a=Math.max(...VOLLEY.map(t=>ease(t,.07,.11)));
  if(u<JUMP_AT){key=a>.4?'strideB':'guard';shift=9*a;tilt=-.12*a;swish=.3*a;}
  else if(u<KICK_AT+.072){
   const k=smooth((u-JUMP_AT)/(KICK_AT-JUMP_AT));
   key=k>.48?'runB':'runPass';tilt=-.13-.75*k;shift=5+16*k;up=-2*k;swish=k*.92;
  }else if(d.rebound){
   const k=smooth((u-KICK_AT-.072)/.24);key='runPass';tilt=-.75+.98*k;shift=8*(1-k);swish=.39*(1-k);
  }else{key='runPass';tilt=-.31*(1-smooth((u-KICK_AT)/.30));}
 }else if(s==='supercombo'){
  const t=p.superTime||0,v=smooth((t-.27)/.37)*(1-smooth((t-3.12)/.5)),phase=t*25.3;
  key=v>.3?(['runA','runPass','runB','guard'][Math.floor(phase*1.26)%4]):'guard';
  tilt=v*.22*Math.sin(phase);shift=v*7*Math.cos(phase);up=-v*3*Math.abs(Math.sin(phase));
  swish=.7*v;
 }else if(s==='jump'||s==='jumpkick'){
  key='runPass';tilt=limit((p.vz||0)/370,-.70,.70)*-.16;
 }else if(s==='knockdown'||s==='defeat'){
  key='strideA';tilt=-1.39;shift=5;up=-11;
 }else if(s==='hurt')tilt=.21*smooth((p.stateTimer||0)/.18);
 else if(s==='getup'||s==='land'){key='runPass';tilt=-.16*smooth((p.stateTimer||0)/.24);}
 else if(s.startsWith('weapon_')){
  const a=Math.sin(Math.PI*limit((p.stateTimer||0)/.33));shift=5*a;tilt=.12*a;swish=.55*a;
 }else if(s==='special')tilt=-.13*smooth((p.stateTimer||0)/.2);
 if(p.weapon&&s!=='jump'&&s!=='jumpkick'&&s!=='run'&&s!=='walk'&&s!=='stageexit')key='guard';
 return {key,shift,up,tilt,swish,juggle,age:u};
}
// Three planets in a crossing cascade. One turn takes three beats,
// including a short dip in the catching hand before the next throw.
function juggle432(c,t){
 const beat=.32,flight=.80,start=.22,turn=beat*3,n=9;
 const img=white365();
 c.save();c.scale(86/145,86/145);c.translate(-89*.48,-145);
 const hand=(i,time)=>{
  const a=(time-start-i*beat)/(2*beat);
  const angle=-.10-.38*Math.cos(a*2*Math.PI);
  const x=i?58:27,y=i?65:64,L=i?13:24;
  return {angle,x,y,u:x+L*Math.cos(angle),v:y+L*Math.sin(angle)-6};
 };
 function forearm(i){
  const {x,y,angle}=hand(i,t);
  c.save();c.translate(x,y);c.rotate(angle);c.translate(-x,-y);
  if(i){
   c.drawImage(img,58,54,18,16,54,54,21,16);
  }else{
   c.beginPath();c.moveTo(20,60);c.lineTo(26,58);c.lineTo(39,60);c.lineTo(47,56);
   c.lineTo(52,56);c.lineTo(55,59);c.lineTo(54,68);c.lineTo(51,69);c.lineTo(36,69);
   c.lineTo(23,68);c.lineTo(19,65);c.closePath();c.clip();
   c.drawImage(img,20,56,39,17,18,54,39,17);
  }
  c.restore();
 }
 forearm(1);
 // Mask just the bent forearms. Keep the shirt, stance and face together.
 c.save();c.beginPath();c.moveTo(0,0);c.lineTo(89,0);c.lineTo(89,50);
 c.lineTo(58,50);c.lineTo(56,70);c.lineTo(89,71);c.lineTo(89,145);c.lineTo(0,145);c.closePath();c.clip();
 c.drawImage(img,2,2,89,145,0,0,89,145);
 c.save();c.beginPath();c.moveTo(33,58);c.quadraticCurveTo(50,52,55,55);c.lineTo(55,70);c.quadraticCurveTo(38,73,30,70);c.closePath();c.clip();
 const knit=c.createLinearGradient(30,60,56,60);knit.addColorStop(0,"#969696");knit.addColorStop(.48,"#d4d5d8");knit.addColorStop(1,"#a1a3a7");c.fillStyle=knit;c.fillRect(27,54,29,18);c.restore();c.restore();
 forearm(0);
 for(let j=0;j<n;j++){
  const age=t-start-j*beat,i=j%2;
  if(age<-.14||age>turn)continue;
  const h=hand(age<0?i:1-i,t);
  const a=hand(i,start+j*beat),b=hand(1-i,start+j*beat+flight);
  const z=limit(age/flight);
  let X=age<0||age>flight?h.u:a.u+(b.u-a.u)*z+(i?33:21)*Math.sin(Math.PI*z);
  const Y=age<0||age>flight?h.v:a.v+(b.v-a.v)*z-4*z*(1-z)*(50+i*6);
  // Carry the rising planet outside the cheek before it clears eye level.
  X+=(i?7:10)*smooth((49-Y)/18);
  if(age<0&&j>=3)continue;
  const fade=smooth((age+.14)/.14)*(j>=n-3?1-smooth((age-flight)/.16):1);
  orb(c,X,Y,5.7+.35*(j%3),j%3,fade);
 }
 c.restore();
}
function body364(c,g,opts){
 const f=CEL[g.key],h=f[5],w=h*f[2]/f[3],x=-w*f[4],y=-h;
 c.save();c.translate(g.shift,g.up);c.rotate(g.tilt);
 if(g.swish>.12&&opts.effects!==false){
  c.save();c.globalAlpha=g.swish*.29;c.strokeStyle='#dcdeb9';c.lineWidth=1.35;c.beginPath();
  c.ellipse(14,-35,27+g.swish*10,9,-.18,-.7,1.35);c.stroke();c.restore();
 }
 if(g.juggle)juggle432(c,(opts.idle-5)%5.2-1.04);
 else section(c,f,x,y,w,h);
 if(opts.w&&opts.carry){
  const [ax,ay]=GRIP364[g.key]||GRIP364.guard;
  const dx=x+w*ax,dy=y+h*ay,angle=g.key.startsWith('run')?1.98:['strideA','pass','strideB'].includes(g.key)?.88:-.58;
  opts.carry(opts.w,{x:dx,y:dy,angle},.76);
  c.save();c.beginPath();c.arc(dx,dy,3,0,Math.PI*2);c.clip();section(c,f,x,y,w,h);c.restore();
 }
 c.restore();
}
function draw(c,p,pr,opts={}){
 if(!artReady())return;
 const g=cel364(p),[cx,cy]=fit364(opts.aspect);
 c.save();c.translate(pr.sx,pr.sy);c.scale(p.facing*pr.scale*cx,pr.scale*cy);
 if(['walk','stageexit','run'].includes(p.state)){
 const angle=(p.gait28||0)*Math.PI*2;
 g.shift+=2.4-4.8*((angle*2/Math.PI)%1);g.tilt+=.021*Math.sin(angle);
 if(p.state==='run')g.up=-2.6*Math.abs(Math.sin(angle*2));
}
if(!Stride371.draw(c,p,white365(),opts,true)&&!Street370.action(c,p,opts,true))body364(c,g,{w:p.weapon,carry:opts.carry,idle:p.orion360?.idle,effects:true});
 c.restore();
}
function hud(c,x,y,w,h,aspect){
 if(!artReady())return;
 const [cx,cy]=fit364(aspect),f=CEL.hud;
 const fit=Math.min(w/(f[2]*cx),h/(f[3]*cy)),dw=f[2]*fit*cx,dh=f[3]*fit*cy;
 c.save();
 section(c,f,x+(w-dw)*.5,y+h-dh,dw,dh);
 c.restore();
 return [dw,dh];
}
function portrait(c,x,y,sc,close=false){
 if(!artReady())return;
 if(close){hud(c,x-14*sc,y-23*sc,30*sc,32*sc);return;}
 const h=76*sc;
 hud(c,x-40*sc,y-h*1.48,80*sc,h);
}
let cardCache364='';
function card(){
 if(cardCache364)return cardCache364;
 if(!artReady())return '';
 const c=document.createElement('canvas');c.width=168;c.height=140;
 const t=c.getContext('2d');t.translate(83,130);t.scale(1.27,1.27);
 body364(t,cel364({state:'idle'}),{effects:false});
 cardCache364=c.toDataURL('image/png');return cardCache364;
}
function refreshCard(grid){
 if(artReady())return;
 CEL364.addEventListener('load',()=>{const i=grid.querySelector('[aria-label="Orion"] img');if(i)i.src=card();},{once:true});
}
function effects(c,g,p,project,reduce,back=false){
 if(!is(p))return;
 if(!back)for(const b of g.orionShots||[]){
  const a=project(b.x,b.y,b.z),s=a.scale,r=6.7*s;
  c.save();c.globalAlpha=.33;
  const fade=Math.min(1,b.age*16);
  if(reduce)for(let i=1;i<=3;i++)oval(c,a.sx-i*b.vx*.009*s,a.sy-i*(b.vy||0)*.006*s,r*(1-i*.2),r*.42,PALETTES[b.c][1]);
  c.restore();orb(c,a.sx,a.sy,r,b.c,fade+.15>1?1:fade+.15);
 }
 if(!back||p.state!=='supercombo')return;
 const t=p.superTime||0,q=project(p.x,p.y,61),s=q.scale,a=smooth((t-.10)/.45)*(1-smooth((t-3.22)/.55));
 if(a<.006)return;
 // Entire miniature solar system: small warm sun and eight distinct animated orbital tracks.
 const ringTilt=reduce?-.06:-.12;
 c.save();c.translate(q.sx,q.sy);c.rotate(ringTilt);c.globalAlpha*=a;
 for(let i=0;i<8;i++){
  const rx=(39+i*15)*s,ry=rx*(.29+i*.013),theta=(t*(reduce?1.9:7.25)/(1+i*.25)+i*2.39);
  c.beginPath();c.ellipse(0,0,rx,ry,0,0,Math.PI*2);c.lineWidth=1.0;c.strokeStyle=i%2?'#97c8d654':'#e9bf9861';c.stroke();
  orb(c,Math.cos(theta)*rx,Math.sin(theta)*ry,(3.7+(i%5)*.53)*s,i);
 }
 const sun=c.createRadialGradient(0,0,0,0,0,23*s);
 sun.addColorStop(0,'#fffbd6');sun.addColorStop(.25,'#ffce7f');sun.addColorStop(1,'#ffb65300');
 oval(c,0,0,23*s,23*s,sun);
 if(!reduce){
  for(let i=0;i<13;i++){
   const phase=i*2.399+t*1.95, r=(35+((t*65+i*23)%98))*s;
   const x=Math.cos(phase)*r,y=Math.sin(phase)*r*.43-5;
   const d=(1+Math.sin(t*12+i))*1.45+.5;
   line(c,x-d,y,x+d,y,i%2?'#ddf7e9':'#ffd48d',.85);
   line(c,x,y-d,x,y+d,i%2?'#ddf7e9':'#ffd48d',.85);
  }
 }
 c.restore();
}
window.Orion360=Object.freeze({STYLE,SUPER_END,is,toss,attack,tick,idleAfter,startSuperTarget,shots,strikeSpec,draw,portrait,hud,card,refreshCard,artReady,cel364,effects});
})();
