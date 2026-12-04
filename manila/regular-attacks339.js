/* Fictional arcade presentation and attack schedules; does not read controller input. */
(() => {
'use strict';
// Wind-up, impact phase length, hit begin/end, reach multiplier, lane half-width,
// move nudge, damage multiplier, hit shove, knockdown, recovery, contact cue.
const rows={
 'rush-kick':[.22,.38,.09,.21,1.13,20,17,.90,159,false,.66,'kick'],
 'quick-jab':[.18,.29,.07,.14,1,20,6,.85,130,false,.60,'punch'],
 'shoulder-shove':[.32,.42,.15,.22,1.01,25,14,1.07,195,true,.86,'heavy'],
 'denim-counter':[.23,.36,.11,.17,1.08,20,9,.98,146,false,.73,'punch'],
 'short-check':[.28,.34,.12,.17,.92,21,4,1,147,false,.68,'block'],
 'keyboard-swipe':[.30,.39,.14,.22,1.11,25,7,1.06,174,false,.82,'kick'],
 'laptop-thump':[.37,.46,.19,.27,1.07,23,6,1.15,185,true,.93,'heavy'],
 'apron-grab':[.42,.49,.21,.28,.86,21,7,1.10,230,true,1.01,'heavy'],
 'brace-hit':[.34,.44,.19,.26,1.02,26,8,1.1,210,true,.94,'heavy'],
 'long-reach':[.31,.41,.15,.25,1.10,25,8,1.03,173,false,.82,'kick'],
 'cleaver-beat':[.38,.46,.20,.27,1.07,22,8,1.08,187,true,.96,'heavy'],
 'blade-check':[.27,.38,.13,.20,1.05,20,7,1,164,false,.79,'kick'],
 'shield-check':[.36,.40,.15,.24,.95,24,5,1.02,181,false,.86,'block'],
 'slant-kick':[.25,.39,.13,.20,1.04,25,12,.96,170,false,.75,'kick'],
 'patrol-check':[.33,.40,.14,.23,1.01,25,5,1.05,179,false,.87,'block'],
 'heavy-cross':[.36,.45,.18,.28,1.05,25,10,1.12,217,true,.91,'heavy'],
 'stagger-step':[.27,.35,.12,.18,1,24,8,.98,155,false,.74,'punch']
};
const profile=Object.freeze(Object.fromEntries(Object.entries(rows).map(([name,[tell,duration,on,off,reach,lane,travel,damage,push,down,rest,fx]])=>[name,Object.freeze({name,tell,duration,on,off,reach,lane,travel,damage,push,down,rest,fx})])));
const byType={
 crew:['rush-kick','quick-jab'], leather:['shoulder-shove'], denim:['denim-counter','stagger-step'], suit:['short-check'],
 wrestler:['apron-grab','heavy-cross'], runner:['quick-jab','rush-kick'], thug:['stagger-step','shoulder-shove'],
 brawler:['heavy-cross','shoulder-shove'], martial:['slant-kick','denim-counter'], acrobat:['slant-kick','quick-jab'],
 knife:['blade-check'], bat:['long-reach'], pipe:['long-reach','heavy-cross'], shield:['shield-check'],
 armored:['brace-hit','heavy-cross'], elite:['short-check','denim-counter'], samurai:['blade-check','long-reach'],
 ninja:['quick-jab','slant-kick'], patrol:['patrol-check','brace-hit']
};
const kickMoves=new Set(['rush-kick','slant-kick']);
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
function choose(e,p){
 if(e.isBoss||e.type==='biker')return null;
 const a=byType[e.type];
 if(!a)return null;
 let i=(e.attacks339||0)%a.length,key=a[i];
 if(['keyboard','laptop','cleaver','bolo'].includes(e.weapon))key={keyboard:'keyboard-swipe',laptop:'laptop-thump',cleaver:'cleaver-beat',bolo:'cleaver-beat'}[e.weapon];
 else if(e.type==='crew'&&(e.state==='run'||e.tactics338?.sprint>.36))key='rush-kick';
 else if(e.type==='denim'&&e.tactics338?.seen)key='denim-counter';
 return profile[key];
}
function begin(e,p,fallback,move=choose(e,p)){
 if(!move)return false;
 e.attack339={move,wind:Math.max(fallback,move.tell),travel:0};
 e.attacks339=(e.attacks339||0)+1;
 e.state='telegraph';e.stateTimer=e.attack339.wind;
 return true;
}
function release(e){
 const s=e.attack339;if(!s)return null;
 e.state='attack';e.stateTimer=s.move.duration;e.hasHit=false;
 return s.move;
}
function step(e,p,dt,clampActor,impact){
 const s=e.attack339;if(!s)return false;
 const m=s.move,t0=m.duration-e.stateTimer;e.stateTimer-=dt;
 const t=m.duration-e.stateTimer;
 const u=clamp(t/m.on,0,1),nudge=m.travel*u*(2-u);
 e.x+=(nudge-s.travel)*e.facing;s.travel=nudge;clampActor(e);
 if(!e.hasHit&&t>=m.on&&t0<=m.off&&p.z<42&&Math.abs(p.y-e.y)<=m.lane){
  const d=(p.x-e.x)*e.facing;
  if(d>=-9&&d<=e.reach*m.reach){
   e.hasHit=true;
   impact(e,m,Math.max(1,Math.round(e.dmg*m.damage)));
  }
 }
 if(e.stateTimer<=0){
  e.state='idle';e.attackCd=m.rest+(e.hasHit?0:.10);
  e.attack339=null;e.didFollowUp=false;
 }
 return true;
}
function idle(e){
 if(e.attack339&&!['telegraph','attack'].includes(e.state))e.attack339=null;
}
function visual(e){
 const s=e.attack339;if(!s)return null;
 const m=s.move;
 if(e.state==='telegraph'){
  const u=clamp(1-e.stateTimer/s.wind,0,1);
  return {phase:'wind',pose:2,lean:(m.name==='apron-grab'?-.09:kickMoves.has(m.name)?-.11:-.063)*u,bob:(m.name==='apron-grab'?6:1.8)*u};
 }
 if(e.state!=='attack')return null;
 const t=m.duration-e.stateTimer,u=clamp((t-m.on)/Math.max(.01,m.off-m.on),0,1);
 const arc=t>=m.on&&t<=m.off?Math.sin(Math.PI*(.16+.70*u)):0;
 const kick=kickMoves.has(m.name);
 return {phase:t<m.on?'load':t<=m.off?'impact':'reset',pose:t<m.on?2:t<=m.off?3:0,
   lean:arc*(kick?.14:m.name==='shoulder-shove'?.10:m.name==='apron-grab'?.065:.042),
   bob:-arc*(kick?5:1.8),stride:kick&&arc>0?Math.floor(5+arc*3):null};
}
window.ManilaRegularAttacks339=Object.freeze({profile,byType,choose,begin,release,step,idle,visual});
})();
