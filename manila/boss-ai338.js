/* Iron Streets 3.3.8 encounter logic. World units: pixels; times: seconds.
   No new damage types or player controls; uses the original combat engine hooks. */
(function(root){
'use strict';
const cap=(v,a,b)=>Math.min(b,Math.max(a,v));
const hue={line:'#ffd386',arc:'#f2a6a0',ring:'#f6ba73',leap:'#8bdfd1',shot:'#a5cee8',call:'#c4b4ea'};
const moves={
  jab:{name:'QUICK JAB',kind:'line',wind:.38,end:.19,recover:.55,reach:86,lane:19,hits:[.085],damage:.72,knock:95,sfx:'punch'},
  double:{name:'JAB • CROSS',kind:'line',wind:.48,end:.52,recover:.89,reach:100,lane:22,hits:[.095,.41],damage:.77,knock:145,sfx:'punch'},
  hook:{name:'DELAYED HOOK',kind:'arc',wind:.62,end:.34,recover:.93,reach:116,lane:34,hits:[.235],damage:1.35,knock:230,kd:true,sfx:'heavy'},
  shoulder:{name:'SHOULDER CHECK',kind:'line',wind:.52,end:.46,recover:.88,reach:72,lane:23,travel:136,damage:1.07,knock:205,kd:true,sfx:'heavy'},
  shove:{name:'TWO-HAND SHOVE',kind:'arc',wind:.47,end:.24,recover:.77,reach:106,lane:29,hits:[.12],damage:.84,knock:230,sfx:'block'},
  stomp:{name:'RING STOMP',kind:'ring',wind:.68,end:.30,recover:1.00,reach:123,lane:52,hits:[.18],damage:1.19,knock:235,kd:true,sfx:'heavy'},
  press:{name:'HYDRAULIC PRESS',kind:'arc',wind:.66,end:.37,recover:1.00,reach:145,lane:37,hits:[.255],damage:1.24,knock:260,kd:true,sfx:'heavy'},
  rupture:{name:'FLOOR RUPTURE',kind:'ring',wind:.75,end:.40,recover:1.11,reach:155,lane:57,hits:[.26],damage:1.27,knock:265,kd:true,sfx:'heavy'},
  gearRush:{name:'RIVET CHARGE',kind:'line',wind:.64,end:.57,recover:1.12,reach:83,lane:27,travel:173,damage:1.14,knock:248,kd:true,sfx:'heavy'},
  dart:{name:'SHADOW DASH',kind:'line',wind:.45,end:.37,recover:.78,reach:65,lane:18,travel:169,damage:.95,knock:158,sfx:'kick'},
  ambush:{name:'CROSS-LANE DIVE',kind:'leap',wind:.58,end:.59,recover:.97,reach:101,lane:42,hits:[.51],damage:1.21,knock:207,kd:true,sfx:'jump'},
  slash:{name:'RETURNING SWIPE',kind:'arc',wind:.51,end:.42,recover:.88,reach:104,lane:32,hits:[.26],damage:1.04,knock:180,sfx:'kick'},
  volley:{name:'LANE VOLLEY',kind:'shot',wind:.68,end:.56,recover:.95,reach:440,lane:18,hits:[.10,.32],damage:.64,knock:155,sfx:'punch'},
  shieldBash:{name:'GUARD BREAK',kind:'arc',wind:.57,end:.28,recover:.85,reach:125,lane:31,hits:[.14],damage:1.20,knock:230,kd:true,sfx:'heavy'},
  advance:{name:'FORMATION BREAK',kind:'line',wind:.57,end:.41,recover:.91,reach:78,lane:24,travel:113,damage:1.02,knock:175,sfx:'heavy'},
  rally:{name:'CALLING BACKUP',kind:'call',wind:.80,end:.25,recover:1.12,reach:0,lane:0,hits:[.13],sfx:'boss'},
  pulse:{name:'ARMOR SHOCKWAVE',kind:'ring',wind:.72,end:.36,recover:1.01,reach:151,lane:61,hits:[.21],damage:1.25,knock:250,kd:true,sfx:'heavy'},
  bull:{name:'IRON CHARGE',kind:'line',wind:.57,end:.53,recover:1.00,reach:90,lane:25,travel:166,damage:1.10,knock:252,kd:true,sfx:'heavy'},
  crush:{name:'PISTON DROP',kind:'leap',wind:.78,end:.66,recover:1.16,reach:137,lane:49,hits:[.58],damage:1.39,knock:265,kd:true,sfx:'jump'},
  tail:{name:'LOW TAIL SWEEP',kind:'ring',wind:.60,end:.44,recover:.96,reach:170,lane:52,hits:[.235],damage:1.10,knock:246,kd:true,sfx:'heavy',safeZ:27},
  dragTail:{name:'DELAYED TAIL SWEEP',kind:'ring',wind:.82,end:.61,recover:1.03,reach:178,lane:54,hits:[.385],damage:1.18,knock:248,kd:true,sfx:'heavy',safeZ:27},
  snap:{name:'SNAP LUNGE',kind:'line',wind:.58,end:.52,recover:.93,reach:101,lane:22,travel:188,damage:1.23,knock:275,kd:true,sfx:'heavy'},
  breach:{name:'FLOODWAY BREACH',kind:'leap',wind:.83,end:.73,recover:1.12,reach:134,lane:51,hits:[.64],damage:1.34,knock:268,kd:true,sfx:'jump'},
  wake:{name:'DOUBLE WAKE',kind:'ring',wind:.75,end:.85,recover:1.18,reach:153,lane:62,hits:[.17,.66],damage:.92,knock:197,kd:false,sfx:'heavy',safeZ:33},
  crocChomp:{name:'CLOSE SNAP',kind:'arc',wind:.44,end:.23,recover:.74,reach:120,lane:32,hits:[.13],damage:1.08,knock:220,kd:true,sfx:'heavy'}
};
const defs={
  veteran:{close:[['jab',4],['double',3],['hook',2]],medium:[['double',3],['hook',2]],ranged:[],approach:.82,spacing:58,drift:.28},
  brawler:{close:[['shove',4],['stomp',2],['shoulder',2]],medium:[['shoulder',5],['stomp',2]],ranged:[['shoulder',3]],approach:.66,spacing:60,drift:.18},
  heavy:{close:[['press',5],['rupture',3],['gearRush',2]],medium:[['gearRush',4],['rupture',3],['press',2]],ranged:[['gearRush',4]],approach:.61,spacing:80,drift:.12},
  assassin:{close:[['slash',5],['dart',2],['ambush',2]],medium:[['dart',4],['ambush',4]],ranged:[['ambush',5],['dart',3]],approach:1.04,spacing:76,drift:.73},
  commander:{close:[['shieldBash',4],['volley',2],['advance',2]],medium:[['volley',4],['shieldBash',1],['advance',3],['rally',1]],ranged:[['volley',4],['rally',2]],approach:.68,spacing:89,drift:.55},
  overlord:{close:[['pulse',4],['bull',2],['crush',2]],medium:[['crush',3],['bull',4],['pulse',2]],ranged:[['bull',4],['crush',3]],approach:.79,spacing:83,drift:.35},
  crocodile:{close:[['tail',4],['crocChomp',3],['snap',2],['dragTail',4],['wake',3]],medium:[['snap',4],['breach',3],['tail',3],['dragTail',3],['wake',3]],ranged:[['breach',4],['snap',4]],approach:.84,spacing:92,drift:.54}
};
const aliases={
  streetking:'brawler',boxer:'veteran',veteran:'veteran',veteranBoxer:'veteran',boxerBoss:'veteran',
  enforcer:'heavy',undergroundBrawler:'brawler',brawlerBoss:'brawler',streetBrawler:'brawler',streetbrawler:'brawler',
  assassin:'assassin',commander:'commander',overlord:'overlord',overseer:'overlord',
  crocBoss:'crocodile',crocodile:'crocodile',crocodileBoss:'crocodile'
};
function styleFor(e){return e&&e.isBoss&&defs[aliases[e.type]]?aliases[e.type]:null;}
function phase(e,style){
  const q=e.hp/Math.max(1,e.maxHp);
  return style==='crocodile'?(q<=.28?3:q<=.61?2:1):style==='overlord'?(e.phase||1):q<=.34?2:1;
}
function select(e,p,a,style,env){
  const d=defs[style], dx=Math.abs(e.x-p.x), dy=Math.abs(e.y-p.y), stage=phase(e,style);
  const bucket=dx<=100&&dy<=42?d.close:dx<=207&&dy<=63?d.medium:d.ranged;
  let candidates=bucket.filter(([id])=>{
    const m=moves[id];
    if((id==='wake'||id==='dragTail')&&stage<2)return false;
    if(id==='rally')return !a.rally&&(env.canRally?.(e)??true)&&dx>=112&&dx<=350&&dy<=90;
    if(id==='breach'&&stage===1&&dx<179)return false;
    if(m.kind==='leap')return dx<=327&&dy<=91;
    if(m.kind==='ring')return Math.hypot(dx/m.reach,dy/m.lane)<=1.10;
    if(m.kind==='arc')return dx<=m.reach*.97&&dy<=m.lane+3;
    if(m.kind==='shot')return dx<=390&&dy<=m.lane+5;
    return dx<=(m.reach+(m.travel||0)*.88)&&dy<=m.lane+3;
  });
  if(candidates.length>1)candidates=candidates.filter(([id])=>id!==a.last);
  if(candidates.length===1&&candidates[0][0]===a.last&&a.run>=2&&a.ready>-.58)return null;
  let r=(env.rand?.()??Math.random())*candidates.reduce((n,[,w])=>n+w,0);
  for(const [id,w] of candidates){r-=w;if(r<0)return id;}
  return null;
}
function begin(e,p,a,id,stage,env){
  const m=moves[id];
  a.move=id;a.t=0;a.originX=e.x;a.originY=e.y;
  a.face=p.x<e.x?-1:1;
  a.wind=Math.max(.35,m.wind-(stage===3?.075:stage===2?.025:0));
  a.landX=e.x+cap(p.x-e.x,-175,175);a.landY=e.y+cap(p.y-e.y,-61,61);
  if(env.clampTarget){const dst=env.clampTarget(a.landX,a.landY);a.landX=dst.x;a.landY=dst.y;}
  a.done=0;a.connected=false;a.mode='wind';a.phase=stage;
  a.run=a.last===id?(a.run||1)+1:1;a.last=id;
  e.facing=a.face;e.state='telegraph';e.stateTimer=a.wind;e.bossMove=id;
  e.vx=0;e.vy=0;
}
function end(e,a,m,env){
  e.state='idle';e.stateTimer=0;e.bossMove=null;e.z=0;e.vz=0;e.vx=0;e.vy=0;
  a.mode='rest';a.move=null;a.hold=.27;a.plan=null;a.ready=m.recover+(env.rand?.()??Math.random())*.23;
  e.attackCd=a.ready;
}
function inShape(m,a,e,p){
  const x=m.kind==='leap'?a.landX:m.kind==='ring'?a.originX:e.x;
  const y=m.kind==='leap'?a.landY:a.originY;
  const dx=p.x-x,dy=p.y-y;
  if(m.kind==='ring'||m.kind==='leap') return Math.hypot(dx/m.reach,dy/m.lane)<=1;
  return dx*a.face>=-12&&Math.abs(dx)<=m.reach&&Math.abs(dy)<=m.lane;
}
function hit(e,p,a,m,env){
  if(p.z>=(m.safeZ??(m.kind==='line'?48:36))||!inShape(m,a,e,p))return false;
  // Existing damage system owns invulnerability, parries, health and knockdown.
  env.damage(e.dmg*m.damage,(m.kind==='ring'||m.kind==='leap'?(p.x>=e.x?1:-1):a.face)*m.knock,!!m.kd);
  return true;
}
function effects(e,a,m,env,i){
  if(m.kind==='call'){if(!a.rally&&env.canRally?.(e)!==false){a.rally=true;env.rally?.(e);}return;}
  if(m.kind==='shot'){env.shot?.(e,a.face,m.damage);return;}
  if(m.kind==='ring'||m.kind==='leap')env.ring?.(e,m.reach,m.kind==='leap'?a.landX:a.originX,m.kind==='leap'?a.landY:a.originY);
  env.sfx?.(m.kind==='leap'?'heavy':m.sfx,e);
}
function loop(e,p,a,dt,env){
  const m=moves[a.move];if(!m)return false;
  e.facing=a.face;
  if(a.mode==='wind'){
    if(e.state!=='telegraph')return false;
    a.t+=dt;
    e.stateTimer=Math.max(0,a.wind-a.t);
    if(a.t<a.wind)return true;
    a.mode='active';a.t=0;
    e.state='special';e.stateTimer=m.end;
    if(m.kind==='leap'||m.travel)env.sfx?.(m.sfx,e);
    return true;
  }
  if(e.state!=='special')return false;
  a.t+=dt;e.stateTimer=Math.max(0,m.end-a.t);
  if(m.kind==='leap'){
    const q=cap(a.t/(m.hits[0]-.005),0,1);
    const qx=q*q*(3-2*q);
    e.x=a.originX+(a.landX-a.originX)*qx;e.y=a.originY+(a.landY-a.originY)*qx;
    e.z=Math.sin(Math.PI*q)*(a.move==='breach'?96:a.move==='crush'?81:70);e.vz=0;
  }else if(m.travel){
    const q=cap((a.t-.078)/(m.end-.145),0,1);
    e.x=a.originX+a.face*m.travel*q*q*(3-2*q);
    e.y=a.originY;
  }
  env.clamp?.(e);
  if(m.travel&&a.t>=.095&&a.t<=m.end-.05&&!a.connected)a.connected=hit(e,p,a,m,env);
  while(a.done<(m.hits?.length||0)&&a.t>=m.hits[a.done]){
    effects(e,a,m,env,a.done);
    if(m.kind!=='shot'&&m.kind!=='call')hit(e,p,a,m,env);
    a.done++;
  }
  if(a.t>=m.end)end(e,a,m,env);
  return true;
}
// Approach to a flank slot, then close the diagonal. Kept separate from
// committed attack facing so nothing chases the player during its warning.
const tactics={
 veteran:{side:[30,49],hold:[49,68],turn:.35,angle:.64,bias:0},
 brawler:{side:[27,48],hold:[56,75],turn:.37,angle:.57,bias:.08},
 heavy:{side:[36,57],hold:[68,88],turn:.40,angle:.65,bias:.15},
 assassin:{side:[53,74],hold:[70,92],turn:.35,angle:.82,bias:.18},
 commander:{side:[40,63],hold:[88,116],turn:.37,angle:.67,bias:.23},
 overlord:{side:[38,60],hold:[74,98],turn:.40,angle:.62,bias:.13},
 crocodile:{side:[45,73],hold:[70,102],turn:.40,angle:.75,bias:.27}
};
function newPlan(e,p,a,style,env){
  const d=tactics[style], r=env.rand||Math.random;
  const mag=d.side[0]+r()*(d.side[1]-d.side[0]);
  const ox=p.x+(e.x>=p.x?1:-1)*(d.hold[0]+22);
  const plus=env.clampTarget?.(ox,p.y+mag)?.y??p.y+mag;
  const minus=env.clampTarget?.(ox,p.y-mag)?.y??p.y-mag;
  const topRoom=Math.abs(minus-p.y),bottomRoom=Math.abs(plus-p.y);
  const bias=cap((bottomRoom-topRoom)*.011+(p.vy||0)*.0004+d.bias,-.38,.38);
  const sign=bottomRoom<15?-1:topRoom<15?1:r()<.5+bias?1:-1;
  a.plan={side:sign,mag,dist:d.hold[0]+r()*(d.hold[1]-d.hold[0]),
    sideTime:.30+r()*.45,age:0,opened:false};
}
function drive(e,p,a,dt,style,env){
  const d=defs[style], tact=tactics[style], phaseNow=phase(e,style), prevX=e.x,prevY=e.y;
  const dx=p.x-e.x,dy=p.y-e.y,face=dx<0?-1:1;
  a.ready-=dt;
  e.facing=face;
  if(a.hold>0){a.hold-=dt;e.state='idle';return;}
  if(!a.plan)newPlan(e,p,a,style,env);
  const plan=a.plan;
  plan.age+=dt;
  if(plan.age>1.85&&Math.abs(dy)>60&&a.ready>-.65)newPlan(e,p,a,style,env);
  const engaged=Math.abs(dx)<270;
  const orbit=engaged&&plan.age<plan.sideTime&&a.ready>-.67;
  if(!orbit)plan.opened=true;
  // Boss pacing varies, but a landed warning always keeps its original facing.
  if(e.z<=1&&a.ready<=0&&(!orbit||Math.abs(dx)<75&&Math.abs(dy)<26)&&(env.mayAttack?.(e)??true)){
    const next=select(e,p,a,style,env);
    if(next){begin(e,p,a,next,phaseNow,env);return;}
  }
  const lead=orbit?cap((p.vx||0)*.09,-18,18):0;
  const hold=plan.dist+(style==='commander'&&orbit?24:0);
  const xGap=Math.abs(dx)-hold+(face*lead);
  const wantedX=cap(xGap*3.1,-e.spd*tact.turn,e.spd*d.approach);
  const yLead=orbit?cap((p.vy||0)*.115,-19,19):0;
  const yGoal=p.y+(orbit?plan.mag*plan.side+yLead:0);
  const wantedY=cap((yGoal-e.y)*3.9,-e.spd*tact.angle,e.spd*tact.angle);
  const pace=phaseNow===3?1.09:1;
  e.x+=face*wantedX*dt*pace*(orbit?.54:1);
  e.y+=wantedY*dt*pace;
  env.clamp?.(e);
  if(Math.hypot(e.x-prevX,e.y-prevY)>.022){e.state='walk';env.gait?.(e,prevX,prevY);}else e.state='idle';
}
function interrupt(e){
  const a=e.boss337;
  if(!a||a.mode==='rest')return;
  a.move=null;a.mode='rest';a.plan=null;a.hold=0;a.ready=Math.max(a.ready||0,.43);e.bossMove=null;
}
function step(e,p,dt,env={}){
  const style=styleFor(e);if(!style)return false;
  if(['dead','hurt','knockdown','getup'].includes(e.state)){interrupt(e);return false;}
  const a=e.boss337||=( {mode:'rest',move:null,ready:Math.max(.18,Math.min(1.2,Number(e.attackCd)||.54)),last:null,run:0,rally:false} );
  if(a.mode!=='rest'){
    if(loop(e,p,a,dt,env))return true;
    interrupt(e);
  }
  drive(e,p,a,dt,style,env);return true;
}
function cue(e){
  const a=e.boss337,m=a&&moves[a.move];
  if(!m||a.mode!=='wind'||e.state!=='telegraph')return null;
  return {text:m.name,kind:m.kind,t:1-a.t/a.wind,color:hue[m.kind],
    x:m.kind==='leap'?a.landX:a.originX,y:m.kind==='leap'?a.landY:a.originY,
    dir:a.face,reach:m.reach+(m.travel||0),lane:m.lane};
}
function drawCue(c,e,g,scale,project){
  const q=cue(e);if(!q)return false;
  c.save();
  const at=project(q.x,q.y,0), s=at.scale||1;
  const late=1-cap(q.t,0,1);
  c.lineWidth=late>.73?2.8:1.8;c.strokeStyle=q.color;c.fillStyle=q.color;
  c.globalAlpha=.48+.29*late;
  c.setLineDash([5,3]);c.beginPath();
  if(q.kind==='ring'||q.kind==='leap'){
    c.ellipse(at.sx,at.sy,Math.max(1,q.reach*s),Math.max(1,q.lane*s),0,0,Math.PI*2);
  }else if(q.kind!=='call'){
    const far=project(q.x+q.dir*q.reach,q.y,0);
    const height=Math.max(4,q.lane*.72*s), sign=q.dir;
    c.moveTo(at.sx,at.sy-height);c.lineTo(far.sx-sign*13,far.sy-height);c.lineTo(far.sx,far.sy);
    c.lineTo(far.sx-sign*13,far.sy+height);c.lineTo(at.sx,at.sy+height);c.closePath();
  }else{
    c.ellipse(at.sx,at.sy,39*s,15*s,0,0,Math.PI*2);
  }
  c.stroke();c.setLineDash([]);c.restore();return true;
}
function drawLabel(c,e,g,scale){
  const q=cue(e);if(!q)return false;
  c.save();
  const x=g.sx,y=g.sy-135*scale-12;
  c.font='900 11px Inter, system-ui, sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.lineWidth=3.5;c.lineJoin='round';c.strokeStyle='#17151c';c.fillStyle=q.color;
  c.strokeText(q.text,x,y);c.fillText(q.text,x,y);
  c.fillStyle='#191822';c.fillRect(x-26,y+9,52,4);c.fillStyle=q.color;c.fillRect(x-26,y+9,52*cap(q.t,0,1),4);
  c.restore();return true;
}
// Attached tail rendering for Croc only: rear coil, floor-level swing, return.
// Caller is already translated to the planted feet and mirrored to face right.
// The long visual section moves behind the sprite, leaving the matching floor
// footprint and jump threshold in the gameplay telegraph, not in a hitbox here.
function crocTailPose(e){
  const a=e?.boss337,m=a&&moves[a.move];
  if(e?.type!=='crocBoss'||!m||!['tail','dragTail'].includes(a.move)||!['wind','active'].includes(a.mode))return null;
  const alt=a.move==='dragTail',wind=a.mode==='wind';
  const q=wind?cap(a.t/a.wind,0,1):cap(a.t/m.end,0,1);
  const impact=m.hits[0]/m.end;
  let bend,flip,duck;
  if(wind){bend=.22+q*.52;flip=-1+q*.13;duck=3.5+q*4.0;}
  else if(q<impact){const t=q/impact, arc=t*t*(3-2*t);bend=.75+Math.sin(Math.PI*arc)*.28;flip=-.87+arc*1.87;duck=7.5+arc*1.6;}
  else{const t=(q-impact)/(1-impact);bend=.75-t*.53;flip=1-t*1.70;duck=(1-t)*9;}
  return {q,flip,bend,duck,alt,wind,flick:wind?0:Math.max(0,1-Math.abs(q-impact)*6.4)};
}
function drawCrocTail(c,e){
  const pose=crocTailPose(e);
  if(!pose)return false;
  c.save();
  const sign=pose.alt?-1:1;
  const spine=[];
  for(let i=0;i<=18;i++){
    const u=i/18, t=pose.flip;
    const x=-25+u*(18+105*t)+Math.sin(Math.PI*u)*(-24+14*t);
    const y=-59+u*(47+8*pose.bend)+sign*Math.sin(Math.PI*u)*6.0*pose.bend+pose.duck;
    const radius=(15.4*(1-u)**1.18+1.25)*(1-.12*pose.flick);
    spine.push([x,y,radius]);
  }
  const outline=[];
  for(let i=0;i<spine.length;i++){
    const a=spine[Math.max(0,i-1)],b=spine[Math.min(spine.length-1,i+1)],p=spine[i];
    const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;
    const nx=-dy/d,ny=dx/d;
    outline.push([p[0]+p[2]*nx,p[1]+p[2]*ny,p[0]-p[2]*nx,p[1]-p[2]*ny]);
  }
  const grad=c.createLinearGradient(-44,-57,26,-3);
  grad.addColorStop(0,'#494335');grad.addColorStop(.33,'#91825e');grad.addColorStop(.69,'#5b5a3b');grad.addColorStop(1,'#26291f');
  c.fillStyle=grad;c.strokeStyle='#191f25';c.lineWidth=1.65;c.lineJoin='round';c.beginPath();
  c.moveTo(outline[0][0],outline[0][1]);
  for(const v of outline.slice(1))c.lineTo(v[0],v[1]);
  for(const v of outline.slice().reverse())c.lineTo(v[2],v[3]);
  c.closePath();c.fill();c.stroke();
  if(typeof window!=='undefined')window.CrocPolish339?.tailTexture(c,outline);
  for(let i=2;i<outline.length-2;i+=2){
    const v=outline[i],j=outline[i+1];
    c.lineWidth=.9;c.strokeStyle='rgba(32,39,32,.67)';c.beginPath();
    c.moveTo(v[0]*.87+v[2]*.13,v[1]*.87+v[3]*.13);c.lineTo(j[2]*.78+j[0]*.22,j[3]*.78+j[1]*.22);c.stroke();
    c.fillStyle=i%4===0?'#9d8f63':'#716849';
    c.beginPath();c.moveTo(v[0]+.5,v[1]+.4);c.lineTo(v[0]-.5,v[1]-Math.max(1,3.5-i*.14));c.lineTo(j[0],j[1]+.7);c.closePath();c.fill();
  }
  if(pose.flick>.1){
    c.globalAlpha=pose.flick*.48;c.strokeStyle='#e3c485';c.lineWidth=1.45;c.beginPath();c.moveTo(-85,-5);c.quadraticCurveTo(-13,17,80,-7);c.stroke();
    c.globalAlpha=pose.flick*.28;c.strokeStyle='#eee3b2';c.lineWidth=.8;c.beginPath();c.moveTo(-64,-3);c.quadraticCurveTo(0,12,70,-1);c.stroke();
  }
  c.restore();
  c.translate(0,pose.duck*.60);
  c.rotate(pose.wind?-.050*pose.bend:pose.flip*.09);
  return true;
}
const api={step,interrupt,styleFor,cue,drawCue,drawLabel,drawCrocTail,crocTailPose};
if(typeof module==='object'&&module.exports)module.exports=api;else root.ManilaBossAI337=api;
})(typeof window!=='undefined'?window:globalThis);
