/* Manila 3.3.8: regular-enemy routing. No input reads, teleporting, or hitbox changes. */
(() => {
 'use strict';
 const walkTall=new Set(['brawler','armored','wrestler','shield','patrol','pipe']);
 const quick=new Set(['crew','runner','thug','acrobat','ninja','knife','denim','leather','martial']);
 const attack=/^(?:punch\d*|kick\d*|jumpkick|special|groundsmash|flurry|weapon_.+|autocombo|supercombo)$/;
 const free=new Set(['idle','walk','run']);
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const alive=e=>e.hp>0&&e.state!=='dead';
 const has=e=>!e.isBoss&&e.type!=='biker';
 const heavy=e=>walkTall.has(e.type)||e.ai==='heavy'||e.ai==='wrestler'||e.ai==='shield';
 const wrap=e=>e.tactics338??={clock:0,plan:null,nextFlank:.48,nextRush:.18,nextDodge:0,age:0,seen:'',spent:false,stamina:0,vx:0,vy:0,sprint:0,flanks:0,rears:0,sidesteps:0,bursts:0};
 const lean=(v,t,dt)=>v+(t-v)*(1-Math.exp(-13*dt));
 function tick(e,dt){
  if(!has(e))return;
  const m=wrap(e);
  m.clock+=dt;
  m.stamina=Math.max(0,m.stamina-dt);
  if(!free.has(e.state)||e.z>0){
   m.vx=m.vy=0;m.sprint=0;
   if(m.plan){m.plan=null;m.nextFlank=Math.max(m.nextFlank,m.clock+.85);}
  }
 }
 function plan(e,p,dt,laneAt,xMin,xMax,group,active,max){
  if(!has(e)||e.z>0)return null;
  const m=wrap(e),dx=p.x-e.x,dy=p.y-e.y,dist=Math.abs(dx),f=p.facing<0?-1:1,inFront=(e.x-p.x)*f>25;
  const seen=inFront&&dist<e.reach+56&&Math.abs(dy)<34&&p.z<48&&attack.test(p.state||'')?p.state:'';
  if(m.seen!==seen){m.seen=seen;m.age=seen?dt:0;m.spent=false;}else if(seen)m.age+=dt;
  const offsetAt=(x,y)=>y-laneAt(x).center;
  const lanePoint=(x,offset)=>{const a=laneAt(x);return a.center+clamp(offset,-a.half+5,a.half-5);};
  const heroOffset=offsetAt(p.x,p.y);
  const friends=group.filter(a=>a!==e&&!a.isBoss&&alive(a)&&Math.abs(a.x-p.x)<305);
  const lane=laneAt(p.x);
  let side=(heroOffset>0?-1:1);
  if(Math.abs(heroOffset)<10)side=e.y>=lane.center?1:-1;
  const off=clamp(heroOffset+side*(heavy(e)?36:48),-lane.half+7,lane.half-7);
  const sideRoom=Math.abs(off-heroOffset)>=29;
  const rear=clamp(p.x-f*Math.max(47,e.reach*.76),xMin,xMax);
  const rearRoom=(rear-p.x)*f<=-38;
  let intent=m.plan;
  if(intent&&(m.clock>intent.end||Math.abs(p.x-intent.px)>145||Math.abs(p.y-intent.py)>110||
    intent.kind==='flank'&&(f!==intent.face||!rearRoom))){
   m.plan=null;intent=null;m.nextFlank=m.clock+1.2;
  }
  if(!intent&&seen&&!m.spent&&m.age>=(heavy(e)?.19:.118)){
   m.spent=true;
   if(sideRoom&&m.clock>=m.nextDodge&&m.sprint<.30){
    m.plan=intent={kind:'dodge',px:p.x,py:p.y,x:e.x+Math.sign(e.x-p.x)*(heavy(e)?5:11),
      off,end:m.clock+(heavy(e)?.27:.29)};
    m.sidesteps++;m.nextDodge=m.clock+(heavy(e)?3.4:2.6);
    m.nextFlank=Math.max(m.nextFlank,m.clock+.5);
   }
  }
  if(!intent&&!seen&&inFront&&sideRoom&&rearRoom&&dist>=36&&dist<=218&&m.clock>=m.nextFlank
     &&(friends.length>0||active>0)&&!friends.some(a=>a.tactics338?.plan?.kind==='flank')){
   const order=group.indexOf(e),faster=e.type==='crew'?1.30:quick.has(e.type)?1.12:heavy(e)?.8:1;
   const candidate=friends.some(a=>{
     if(!has(a)||!free.has(a.state)||a.z>0||(a.x-p.x)*f<=25)return false;
     const am=a.tactics338;
     if(am?.plan||(am?.clock||0)<(am?.nextFlank??.48))return false;
     const ad=Math.abs(a.x-p.x);
     if(ad<36||ad>218)return false;
     const aq=a.type==='crew'?1.30:quick.has(a.type)?1.12:heavy(a)?.8:1;
     return aq>faster||(aq===faster&&group.indexOf(a)<order);
   });
   if(!candidate){
    m.plan=intent={kind:'flank',stage:'out',px:p.x,py:p.y,face:f,x:e.x,off,
      end:m.clock+(heavy(e)?2.25:1.78)};
    m.flanks++;m.nextFlank=m.clock+3.6;
   }
  }
  if(intent?.kind==='dodge'){
   return {x:clamp(intent.x,xMin,xMax),y:lanePoint(e.x,intent.off),block:true,run:false,kind:'dodge'};
  }
  if(intent?.kind==='flank'){
   if(intent.stage==='out'&&Math.abs(e.y-lanePoint(e.x,intent.off))<12)intent.stage='cross';
   if(intent.stage==='cross'&&((e.x-p.x)*f<-37||Math.abs(e.x-rear)<13))intent.stage='close';
   if(intent.stage==='close'&&Math.abs(e.y-p.y)<18&&Math.abs(e.x-p.x)<e.reach*.92){
    m.plan=null;m.rears++;m.nextFlank=m.clock+3.6;e.attackCd=Math.max(e.attackCd||0,.10);
   }else{
    const x=intent.stage==='out'?intent.x:rear;
    const offNow=intent.stage==='close'?heroOffset:intent.off;
    return {x:clamp(x,xMin,xMax),y:lanePoint(e.x,offNow),block:true,run:!heavy(e)&&intent.stage==='cross',kind:intent.stage};
   }
  }
  const sideNow=e.x<p.x?-1:1;
  const stand=e.reach*(active>=max?.99:.71);
  const x=clamp(p.x+sideNow*stand,xMin,xMax);
  const avoidCrowd=active>=max&&friends.length>0&&dist<112;
  const y=lanePoint(e.x,avoidCrowd&&sideRoom?heroOffset+side*24:heroOffset);
  const eligible=quick.has(e.type)&&!heavy(e)&&!seen&&dist>(e.type==='crew'?84:124)&&Math.abs(dy)<96;
  if(eligible&&m.clock>=m.nextRush&&m.stamina===0){
   m.stamina=e.type==='crew'?.64:.47;m.nextRush=m.clock+(e.type==='crew'?1.18:1.68);m.bursts++;
  }
  const run=eligible&&m.stamina>0&&dist>Math.max(72,e.reach*1.32);
  return {x,y,block:false,run,kind:'pressure'};
 }
 function step(e,p,dt,t,speed){
  const m=wrap(e),run=!!t.run,heavyBody=heavy(e),dx=t.x-e.x,dy=t.y-e.y;
  const ratio=run?(e.type==='crew'?1.54:1.36):heavyBody?.88:1.03;
  const xMax=speed*ratio, yMax=speed*(t.kind==='dodge'?1.0:t.kind==='out'?.94:.79);
  let vx=clamp(dx/(run?39:26),-1,1)*xMax,vy=clamp(dy/16,-1,1)*yMax;
  const mag=Math.hypot(vx,vy),cap=Math.max(xMax,yMax); if(mag>cap){vx*=cap/mag;vy*=cap/mag;}
  m.vx=lean(m.vx,vx,dt);m.vy=lean(m.vy,vy,dt);
  if(Math.abs(dx)<2.8&&Math.abs(m.vx)<28)m.vx=0;
  if(Math.abs(dy)<2.8&&Math.abs(m.vy)<28)m.vy=0;
  const moving=Math.hypot(m.vx,m.vy)>7;
  m.sprint=lean(m.sprint,run&&Math.abs(m.vx)>speed*.87?1:0,dt);
  if(moving){e.x+=m.vx*dt;e.y+=m.vy*dt;}
  e.state=moving?(run&&m.sprint>.20?'run':'walk'):'idle';
  if(t.kind==='cross'&&Math.abs(m.vx)>24)e.facing=m.vx<0?-1:1;
 }
 function posture(e,m) {
  if(e.isBoss||e.type==='biker'||!['walk','run'].includes(e.state))return 0;
  if(heavy(e))return e.state==='walk'?-.052:0;
  if(e.state==='run')return (e.m337?.mode==='scatter'?.105:.135)*(.83+.17*Math.cos(((e.gait28||0)%1)*Math.PI*4));
  return 0;
 }
 window.ManilaRegular338=Object.freeze({has,tick,plan,step,posture,heavy});
})();
