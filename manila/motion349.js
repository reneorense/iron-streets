/* Iron Streets 3.4.9: render-only weight transfer, preserving simulation and hit timing. */
(() => {
'use strict';
const state = new WeakMap();
const unit = x => Math.min(1,Math.max(0,x));
const smooth = x => {x=unit(x);return x*x*(3-2*x);};
const mix=(a,b,t)=>a+(b-a)*t;
const gait=a=>(((a.gait28||0)%1)+1)%1;
const walking=s=>s==='walk'||s==='run'||s==='stageexit'||s==='retreat';
const attack=s=>/^punch|^kick|^weapon_|^special$|^groundsmash$/.test(s);
function tick(a,x,y,dt){
 if(!a||dt<=0)return;
 const prev=state.get(a), reset=!prev||prev.st!==a.state||
  (Number.isFinite(a.stateTimer)&&a.stateTimer>(prev.timer||0)+.05);
 const speed=Math.min(420,Math.hypot(a.x-x,a.y-y)/dt);
 state.set(a,{st:a.state,t:reset?0:prev.t+dt,timer:a.stateTimer,
   v:mix(prev?.v||0,speed,1-Math.exp(-dt*22))});
}
function age(a){const s=state.get(a);return s?.st===a.state?s.t:0;}
function measure(a){return state.get(a)?.v||0;}
function strike(t,on,end,dur){
 if(t<on)return -.64*Math.sin(unit(t/Math.max(.001,on))*Math.PI*.72);
 if(t<end)return mix(-.49,1,smooth((t-on)/Math.min(.048,Math.max(.01,(end-on)*.45)))) *
  (1-.14*smooth((t-on)/Math.max(.02,end-on)));
 return .86*(1-smooth((t-end)/Math.max(.025,dur-end)));
}
function ren(a,opts){
 const st=a.state,t=age(a),g=gait(a)*2*Math.PI;
 let lean=0,sink=0,inhale=0;
 if(walking(st)){
  const sprint=st==='run',drive=unit(measure(a)/(sprint?260:150));
  lean=(sprint?-.072:-.033)*drive-.028*Math.sin(g);
  sink=(sprint?1.7:2.6)*(1-Math.cos(g*2))*.5*drive;
 }else if(attack(st)){
  const s=opts.attackSpec(st,a.style), e=Math.max(0,s.dur-(a.stateTimer||0));
  const w=strike(e,s.ant,s.ant+s.str+s.imp,s.dur);
  lean=-.081*w;sink=Math.abs(w)*2.1;
 }else if(st==='autocombo'){
  const s=opts.auto[a.autoComboStep];if(s){const w=strike(a.autoComboElapsed||0,s.impact,s.impact+.075,s.dur);lean=-.07*w;sink=Math.abs(w)*1.9;}
 }else if(st==='hurt'){
  const w=Math.sin(smooth(t/.21)*Math.PI);lean=.10*w;sink=3.4*w;
 }else if(st==='land'||st==='getup'){
  const u=unit((a.stateTimer||0)/(st==='land'?.16:.36));sink=(st==='land'?3.1:4.8)*u;lean=-.035*u;
 }else if(st==='jump'||st==='jumpkick'){
  lean=-.065*Math.max(-1,Math.min(1,(a.vz||0)/250));
 }else if(st==='idle'){
  const v=unit(measure(a)/145);
  lean=-.033*v;inhale=.006*Math.sin((a.animTime||0)*4.4);sink=1.6*v;
 }
 return [lean,1-Math.min(.055,sink/128)+inhale];
}
function foe(a){
 const st=a.state,t=age(a),g=gait(a)*2*Math.PI,heavy=a.isBoss||a.type==='wrestler'||a.type==='armored'||a.type==='brawler';
 if(a.type==='biker'||a.type==='crocBoss')return [0,1];
 let lean=0,sink=0;
 if(walking(st)){
  const v=unit(measure(a)/(heavy?95:150));
  lean=-(heavy?.022:.046)*v+Math.sin(g)*(heavy?.025:.044);
  sink=(heavy?2.7:3.3)*v*(1-Math.cos(g*2))*.5;
 }else if(st==='telegraph'){
  const p=smooth(t/.18);lean=.082*p;sink=4.3*p;
 }else if(st==='attack'||st==='special'){
  const p=smooth(t/.061), q=unit(t/.30);lean=mix(.067,-.092,p)*(1-smooth(q));sink=2.1*Math.sin(q*Math.PI);
 }else if(st==='hurt'){
  const p=Math.sin(Math.PI*smooth(t/.29));lean=.126*p;sink=4.5*p;
 }else if(st==='getup'){
  const p=unit((a.stateTimer||0)/.35);lean=-.054*p;sink=8.5*p;
 }else if(st==='idle'){
  sink=unit(measure(a)/110)*1.5;lean=.009*Math.sin((a.animTime||0)*4.1);
 }
 return [lean,1-sink/130];
}
function apply(ctx,profile){const [lean,y]=profile;if(lean!==0||y!==1)ctx.transform(1,0,lean,y,0,0);}
window.IronMotion349=Object.freeze({tick,ren,foe,apply,age,strike});
})();
