/* Fair arcade boss defense. Input-blind, no invulnerability grants or blocked Super escapes. */
(() => {
'use strict';
const cfg={
 'streetking':[2,.22,.49,.34,.53,82],
 'boxerBoss':[2,.19,.46,.30,.56,85],
 'enforcer':[2,.27,.54,.40,.62,97],
 'assassin':[3,.19,.43,.30,.55,83],
 'commander':[2,.24,.48,.36,.58,89],
 'overlord':[2,.25,.54,.35,.59,98],
 'crocBoss':[2,.26,.52,.39,.61,104]
};
const fallback=[2,.23,.48,.35,.57,90], cool=3.15, counterLane=25;
const pack=e=>cfg[e.type]||fallback;
const neutralAttack=/^(punch[12]|kick3|autocombo|weapon_)/;
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
function store(e){return e.guard341??={clock:0,mode:'',left:0,total:0,face:e.facing||1,ready:0,last:-9,pressure:0,blocks:0,superBlocks:0,ripostes:0};}
function armed(e){return !!e?.guard341?.mode;}
function change(g,mode,time){g.mode=mode;g.left=g.total=time;}
function finish(e,g,recover=.30){
 change(g,'recover',recover);
 g.ready=Math.max(g.ready,g.clock+cool);
 g.pressure=0;e.vx=0;
}
function interrupt(e,g){g.mode='';g.left=0;g.pressure=0;g.ready=Math.max(g.ready,g.clock+cool);}
function observe(e,p,fromFront,heavy,special,breaks){
 if(!e.isBoss)return;
 const g=store(e);
 if(e.state==='dead'){if(g.mode)interrupt(e,g);return;}
 if(g.mode){
  // A normal frontal attack still deals damage while the guard is announced,
  // but only a rear, heavy, or powered beat can cancel that brief setup.
  if(!(g.mode==='tell'&&fromFront&&!heavy&&!special&&(!breaks||p.state==='autocombo')))interrupt(e,g);
  return;
 }
 if(!heavy&&!special&&e.state==='hurt'){
  g.stress=(g.clock-(g.stressAt??-5))<.72?(g.stress||0)+1:1;
  g.stressAt=g.clock;
  if(g.stress>=4)e.stateTimer=Math.min(e.stateTimer,.14);
 }
 if(heavy||special||e.z>1||e.state!=='hurt'||!fromFront||!neutralAttack.test(p.state)||Math.abs(p.y-e.y)>32||Math.abs(p.x-e.x)>105||g.mode||g.clock<g.ready)return;
 g.pressure=g.clock-g.last<1.23?g.pressure+1:1;g.last=g.clock;
 const [n,tell]=pack(e);
 if(g.pressure<n)return;
 g.face=e.facing;
 change(g,'tell',tell);
 g.ready=g.clock+cool;
 e.bossMove=null;
}
function attempt(e,p,info){
 if(!e.isBoss)return false;
 const g=e.guard341;
 if(g?.mode!=='held'||e.z>1||!info.fromFront||info.heavy||Math.abs(p.y-e.y)>37)return false;
 const inSuper=p.state==='supercombo';
 const early=inSuper&&p.superStep>=1&&p.superStep<=3;
 if(inSuper){
  if(!early)return false;
  g.blocks++;g.superBlocks++;
  finish(e,g,.26); // Exactly one early beat. The next nine beats, including the finisher, stay eligible.
  return 'super';
 }
 if(info.special||info.breaks&&p.state!=='autocombo')return false;
 g.blocks++;
 change(g,'counter',pack(e)[3]);
 e.vx=0;
 return 'normal';
}
function modeState(e,s){e.state=s;e.stateTimer=Math.max(0,e.guard341.left);e.bossMove=null;}
function step(e,p,dt,env){
 if(!e.isBoss)return false;
 const g=store(e);g.clock+=dt;
 if(!g.mode)return false;
 if(e.state==='dead'||e.state==='knockdown'||e.state==='getup'||e.z>1){
  interrupt(e,g);return false;
 }
 e.facing=g.face;e.vx=0;g.left-=dt;
 const R=pack(e);
 if(g.mode==='tell'){
  if(g.left>0){modeState(e,'guardtell341');return true;}
  change(g,'held',R[2]);modeState(e,'guard341');return true;
 }
 if(g.mode==='held'){
  if(g.left>0){modeState(e,'guard341');return true;}
  finish(e,g,.31);modeState(e,'guardrecover341');return true;
 }
 if(g.mode==='counter'){
  if(g.left>0){modeState(e,'counter341');return true;}
  const d=(p.x-e.x)*g.face, close=d>=0&&d<=R[5]&&Math.abs(p.y-e.y)<=counterLane&&p.z<35;
  if(close){
   env.damage(e.dmg*.78,g.face*152,false);
   g.ripostes++;
  }
  env.sfx?.('punch',e);
  change(g,'active',.12);modeState(e,'counterhit341');return true;
 }
 if(g.mode==='active'){
  if(g.left>0){modeState(e,'counterhit341');return true;}
  finish(e,g,R[4]);modeState(e,'guardrecover341');return true;
 }
 if(g.mode==='recover'){
  // If struck during recovery, let the ordinary hit reaction take over.
  if(e.state==='hurt'){interrupt(e,g);return false;}
  if(g.left>0){modeState(e,'guardrecover341');return true;}
  g.mode='';e.state='idle';e.attackCd=Math.max(e.attackCd||0,.25);
  return true;
 }
 return false;
}
function art(e){
 const mode=e.guard341?.mode;
 if(!mode||e.state==='hurt'||e.state==='dead')return e;
 if(mode==='counter')return {...e,state:'telegraph'};
 if(mode==='active')return {...e,state:'attack',stateTimer:.15};
 return {...e,state:'idle'};
}
function draw(ctx,e,ground,scale){
 const g=e.guard341;
 if(!g||!['tell','held','counter'].includes(g.mode))return false;
 const counter=g.mode==='counter',s=clamp(scale,.80,1.31),x=ground.sx,y=ground.sy;
 const color=counter?'#ffce82':g.mode==='held'?'#8fe4e5':'#a6c9ee';
 ctx.save();
 ctx.strokeStyle=color;ctx.lineWidth=2;
 ctx.beginPath();
 if(counter){ctx.setLineDash([5,4]);ctx.ellipse(x+g.face*pack(e)[5]*s*.53,y,pack(e)[5]*s*.51,counterLane*s*.56,0,0,Math.PI*2);}
 else ctx.ellipse(x,y,33*s,9*s,0,0,Math.PI*2);
 ctx.stroke();ctx.setLineDash([]);
 const label=counter?'COUNTER COMING':g.mode==='held'?'GUARD UP':'BRACING';
 ctx.font='900 11px Inter,system-ui,sans-serif';ctx.textAlign='center';ctx.strokeStyle='#10202d';ctx.lineWidth=4;
 const high=y-151*s;
 ctx.strokeText(label,x,high);ctx.fillStyle=color;ctx.fillText(label,x,high);
 ctx.fillStyle='#20303e';ctx.fillRect(x-23,high+5,46,3);ctx.fillStyle=color;
 ctx.fillRect(x-23,high+5,46*clamp(g.left/g.total,0,1),3);
 ctx.restore();return true;
}
window.ManilaBossGuard341=Object.freeze({attempt,observe,step,art,draw,armed,pack});
})();
