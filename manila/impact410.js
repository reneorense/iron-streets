// Visual response is independent of the AI stun timer. A new hit adds velocity.
window.Impact410=(()=>{
 const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
 const blade=k=>['knife','dagger','katana','bolo','blade','cleaver'].includes(k);
 const sound=k=>blade(k)?'edge':k==='pipe'?'steel':k==='bottle'?'glass':k==='bat'?'wood':null;
 function hit(e,p,knock,heavy,move){
  const r=e.recoil410??={x:0,v:0,fall:0,age:1,dir:1};
  const dir=-e.facing*Math.sign(knock||p.facing);
  if(r.age>.42&&!['hurt','knockdown','dead','getup'].includes(e.state)){
   r.before={...e,recoil410:null};r.mix=0;
  }
  Balance420.hit(e,p,r,move||p.state);r.age=0;
  if(r.fall<.1)r.dir=dir;
  r.v=clamp(r.v+dir*(heavy?56:39)*(e.isBoss?.56:1),-55,55);
 }
 function tick(e,dt){
  const r=e.recoil410;if(!r)return;
  r.age+=dt;
  if(r.before){r.mix+=dt/.105;if(r.mix>=1)r.before=null}
  const down=e.state==='knockdown'||e.state==='dead';
  r.fall=clamp(r.fall+dt*(down?1/(e.isBoss?.37:.335):-1/.32));
  const n=Math.ceil(dt*120);
  for(let i=0;i<n;i++){
   r.v-=((e.isBoss?30:26)*r.v+440*r.x)*dt/n;
   r.x+=r.v*dt/n;
  }
  Balance420.tick(r,dt,down);if(!down&&!r.fall&&r.age>.62)delete e.recoil410;
 }
 function apply(c,e){
  const r=e.recoil410;
  if(!r)return false;
  if(Balance420.sample(e))return true;
  const f=smooth(r.fall),w=clamp(r.x,-1.18,1.18)*(1-f);
  c.translate(-4*w+32*r.dir*f,-f*21);
  c.rotate(-r.dir*f*Math.PI*.5);
  c.transform(1,0,.185*w,1-.066*Math.abs(w)-.12*Math.sin(f*Math.PI),0,0);
  return true;
 }
 function art(c,e,g,draw){
  if(["idle","hurt","knockdown","dead","getup"].includes(e.state)){const m=Balance420.sample(e);if(m){
   const last=e.recoil410;
   c.save();
   if(last?.before&&last.mix<.68){
    const weight=smooth(last.mix/.68);c.save();c.globalAlpha*=1-weight;draw(last.before);c.restore();c.globalAlpha*=weight;
   }
   Balance420.draw(c,e,g,m);c.restore();return;
  }}
  const r=e.recoil410;
  if(!r||!['hurt','dead','knockdown','getup'].includes(e.state))return draw(e);
  const stance={...e,state:'idle',flash:0,stateTimer:0,weapon:e.state==='dead'?null:e.weapon};
  if(!r.before)return draw(stance);
  const a=smooth(r.mix);
  c.save();c.globalAlpha*=1-a;draw(r.before);c.restore();
  c.save();c.globalAlpha*=a;draw(stance);c.restore();
 }
 // Grip targets relative to hips, in the two-link rig's source coordinates.
 // Each row is time, x, y, tool angle, body lean, hip travel, crouch, depth scale.
 const paths={
  wood:[[0,86,-159,-1,.04,0,0,1],[.25,24,-203,-2.56,-.26,-32,30,.82],[.38,96,-189,-1.77,-.05,-6,26,.42],[.50,220,-136,-.08,.31,53,16,1],[.68,154,-120,.84,.42,64,28,.38],[.81,76,-142,1.46,.23,34,22,.72],[1,86,-159,-1,.04,0,0,1]],
  steel:[[0,96,-151,-1,.04,0,0],[.29,5,-290,-2.39,-.2,-29,22],[.4,149,-273,-1.27,.06,11,9],[.5,204,-142,.09,.29,48,17],[.69,135,-42,1.13,.44,57,49],[1,96,-151,-1,.04,0,0]],
  edge:[[0,97,-172,-.84,.06,0,0],[.26,28,-253,-2.09,-.18,-18,14],[.5,210,-141,.03,.32,58,19],[.68,128,-30,1.23,.4,54,34],[1,97,-172,-.84,.06,0,0]],
  back:[[0,97,-172,-.84,.06,0,0],[.26,45,-28,1.65,-.12,-22,53],[.5,226,-140,-.11,.33,56,15],[.72,128,-283,-1.71,.08,31,0],[1,97,-172,-.84,.06,0,0]],
  glass:[[0,88,-155,-.95,.06,0,0],[.27,66,-273,-2.11,-.13,-15,28],[.5,203,-120,.17,.35,52,31],[.66,148,-38,1.29,.42,55,52],[1,88,-155,-.95,.06,0,0]]
 };
 function swing(p,opts){
  if(!p.weapon||(p.state!=='idle'&&!p.state.startsWith('weapon_')))return;
  const k=sound(p.weapon);if(!k)return;
  const t=p.state==='idle'?0:clamp(1-p.stateTimer/opts.attackSpec(p.state,p.style).dur);
  const path=paths[k==='edge'&&p.reverse410?'back':k];
  let i=1;while(i<path.length-1&&path[i][0]<t)i++;
  const a=path[i-1],b=path[i],u=(t-a[0])/(b[0]-a[0]);
  const f=i===1||i===path.length-1?smooth(u):u;
  const val=j=>(a[j]??1)*(1-f)+(b[j]??1)*f;
  // Project a near-level baseball swing around the torso. The barrel shortens
  // as it swings through the view axis, then travels past the contact point.
  let angle=val(3),depth=val(7);
  if(k==='wood'&&t>=.25&&t<=.81){
    const phase=t<.50?(t-.25)*4:(t-.50)/.31+1;
    const dx=-Math.cos(Math.PI*phase),dy=-.24+.27*phase;
    const blend=smooth((t-.25)/.095)*(1-smooth((t-.67)/.14));
    angle+=(Math.atan2(dy,dx)-angle)*blend;
    depth+=(Math.hypot(dx,dy)-depth)*blend;
  }
  return {x:val(1),y:val(2),angle,lean:val(4),hipX:val(5),hipY:-251+val(6),depth,two:k==='wood'||k==='steel'||p.weapon==='katana',w:0,sit:0,kick:false,t,k};
 }
 return {hit,tick,apply,art,swing,sound,blade};
})();
