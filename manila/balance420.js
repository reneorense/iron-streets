// Pose angles in radians, lengths in 180px character space. Physics stays upstream.
window.Balance420=(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x)),s=x=>clamp(x)**2*(3-2*clamp(x)),mix=(a,b,t)=>a+(b-a)*t;
 const cache=new Map();
 function hit(e,p,r,move){
  r.chain=r.age<.39?(r.chain||1)+1:1;
  const low=/low|bottle/.test(move),up=/upper/.test(move),edge=/knife|dagger|katana|bolo|cleaver/.test(move);
  const body=low||edge||/kick|pipe|planet/.test(move)||(Orion360.is(p)&&p.state==='supercombo'&&r.chain%3!==2||r.chain%3===0);
  r.fold=up?-.44:body?.46:-.24;
  r.neck=up?-.38:body?.16:-.24;
  r.twist=(edge?(p.reverse410?-1:1):r.chain%2?1:-1)*(/hook|bat/.test(move)?.27:.13);
  r.dip=up?-3:low?18:body?8:4;
  r.mass=e.isBoss?(/boxer/.test(e.type)?.68:.57):/heavy|brawler|armored/.test(e.type)?.76:1;
  r.load=Math.min(1,(r.load||0)+.16);
 }
 function tick(r,dt,down){
  if(r.age>.23)r.load=Math.max(0,(r.load||0)-dt*2.7);
  const q=Math.min(1,Math.abs(r.x)*1.45)*(r.mass||1);
  const a=1-Math.exp(-dt*30),d=r.dir;
  for(const [k,v] of [['bend',d*((r.fold||0)*q+.24*(r.load||0))],['nod',(r.neck||0)*q],['turn',(r.twist||0)*q],['drop',(r.dip||0)*q+8*(r.load||0)]]){
   r[k]=mix(r[k]||0,v,a);
  }
 }
 function rig(m){
  if(cache.has(m.k))return cache.get(m.k);
  const [x,y,w,h,ax,ay]=m.f;
  const W=w*180/h,X=ax*180/h,H=ay*180/h;
  const boxer=m.k==='downtown-boxer',cx=X+(boxer?-2:3);
  // Canvas pieces overlap at the joints to keep seams covered in flexion.
  function piece(poly){
   const a=document.createElement('canvas');a.width=w;a.height=h;
   const b=a.getContext('2d');b.scale(h/180,h/180);b.beginPath();
   for(let j=0;j<poly.length;j+=2)b.lineTo(poly[j],poly[j+1]);
   b.closePath();b.clip();b.drawImage(m.im,x,y,w,h,0,0,W,180);return a;
  }
  const neck=boxer?29:30;
  const head=piece([cx-22,0,W,0,W,29,cx+9,34,cx-12,30]);
  const body=piece([0,22,cx-7,24,cx+8,30,W,24,W,87,cx+22,98,cx+8,105,cx-11,105,cx-23,96,0,86]);
  const ex=cx-(boxer?14:28),ey=boxer?53:59;
  const arm=piece([ex-9,ey-6,ex+9,ey-11,cx-6,36,cx+1,31,cx+11,35,cx+11,46,ex+9,ey+7,ex-7,ey+9]);
  // Restore a patch of fabric under the forearm.
  const b=body.getContext('2d');
  b.save();b.globalCompositeOperation='source-atop';
  b.translate(cx-17,ey-6);b.scale(1.26,1.24);
  b.drawImage(m.im,x+(cx-15)*h/180,y+70*h/180,23*h/180,19*h/180,0,-13,23,21);b.restore();
  const legs=[-1,1].map(side=>{
   const edge=side<0?0:W,spread=Math.abs(edge-cx);
   const hip=cx+side*11,K=boxer?(side<0?21:69):cx+side*spread*.47,A=boxer?(side<0?10:69):cx+side*spread*.72;
   const thigh=piece([cx-side*3,91,edge,91,edge,124,K+side*12,136,K+side*5,141,K-side*7,141,K-side*13,134,cx-side*2,103]);
   const shin=piece([K-side*13,135,K-side*7,126,K+side*6,126,K+side*13,132,edge,154,edge,167,A-side*10,168]);
   const shoe=piece([A-side*12,158,edge,157,edge,180,cx,180]);
   return {hip,K,A,thigh,shin,shoe,side};
  });
  const o={arm,ex,ey,head,body,legs,W,H,X,cx,neck};cache.set(m.k,o);return o;
 }
 function sample(e){
  if(e.type==='biker'||e.type==='crocBoss'||e.arenaCostume!==undefined||!window.ManilaRosterArt.use(e))return;
  return ManilaEnemyDynamics.sample({type:e.type,artKey:e.artKey,phase:e.phase,downtownKind:e.downtownKind,state:"idle"});
 }
 function draw(c,e,g,m){
  const {arm,ex,ey,head,body,legs,W,H,X,cx,neck}=rig(m),r=e.recoil410||{},dir=r.dir||1;
  const rising=e.state==='getup',f=r.fall||0;
  const fall=s((f-.06)/.86),land=s((f-.66)/.34),roll=Math.sin(Math.PI*f);
  const tuck=rising?roll:0,wind=Math.sin((e.animTime||0)*3.6+e.x*.013);
  const breath=(1-fall)*(1-(r.load||0));
  const crouch=(e.isBoss?4:2)+1.6*wind;
  const hx=mix(cx-X+breath*wind*1.7-9*(r.x||0),-dir*38,fall)+tuck*14;
  const hy=mix(95-H+crouch+(r.drop||0),-19,fall)+roll*(rising?9:1);
  const spine=mix((r.bend||0)+.03*wind+(e.isBoss?.07:.02),-dir*1.51,fall)+dir*(-.04*land+.38*tuck);
  const z=m.scale*m.f[3]/180;c.save();c.scale(z,z);
  function part(pic,x,y){c.drawImage(pic,-x,-y,W,180)}
  for(const {hip,K,A,thigh,shin,shoe,side} of legs){
   const x=hx+(hip-cx)*(1-.24*fall),y=hy+side*4*fall;
   const l=Math.hypot(K-hip,38),b=Math.hypot(A-K,31);
   const dx=A-hip-mix(hx,cx-X,fall),dy=Math.max(36,164-H-mix(y,95-H,fall)),D=Math.min(l+b-.01,Math.max(12,Math.hypot(dx,dy)));
   const q=Math.atan2(dx,dy)+Math.acos(Math.max(-1,Math.min(1,(l*l+D*D-b*b)/(2*l*D))));
   const j=Math.atan2(dx-l*Math.sin(q),dy-l*Math.cos(q));
   const bent=side<0,raise=bent?.86:.06;
   let u=mix(q,dir*(1.54+raise),s(f*1.1))+dir*roll*(bent?.28:.02);
   let v=mix(j,dir*(1.33-raise),s(f*1.1))-dir*roll*(rising?.38:.18);
   // Project a sinking ankle back onto the pavement and solve both links again.
   const by=y+l*Math.cos(u)+b*Math.cos(v),floor=164-H+side*fall*3;
   if(by>floor+.01){
    const rx=l*Math.sin(u)+b*Math.sin(v),ry=floor-y;
    const dist=Math.max(Math.abs(l-b)+.01,Math.hypot(rx,ry));
    u=Math.atan2(rx,ry)+(u>=v?1:-1)*Math.acos(Math.max(-1,Math.min(1,(l*l+dist*dist-b*b)/(2*l*dist))));
    v=Math.atan2(rx-l*Math.sin(u),ry-l*Math.cos(u));
   }
   const kx=x+l*Math.sin(u),ky=y+l*Math.cos(u),ax=kx+b*Math.sin(v),ay=ky+b*Math.cos(v);
   c.save();c.translate(ax,ay);c.rotate((-dir*1.06+side*.32)*fall+.28*roll);part(shoe,A,164);c.restore();
   c.save();c.translate(kx,ky);c.rotate(Math.atan2(A-K,31)-v);c.scale(1,1.05);part(shin,K,133);c.restore();
   c.save();c.translate(x,y);c.rotate(Math.atan2(K-hip,38)-u);c.scale(1,1.06);part(thigh,hip,95);c.restore();
  }
  c.translate(hx,hy);c.rotate(spine);c.scale(1+(r.turn||0)*.65,1);
  c.translate(-cx,-95);
  // Let the shoulder line open, then draw the forearms down across the ribs.
  const release=fall*.94+roll*.25+(r.load||0)*.56;
  const split=cx+19,el=72;
  
  c.save();c.translate(split,el-15);c.rotate(release*2.25);c.translate(-split,15-el);
  c.beginPath();c.rect(split-1,28,W,el-29);c.clip();part(body,0,0);
  const grip=ManilaEnemyDynamics.gripFor(e,m);
  c.restore();
  c.save();c.beginPath();c.rect(0,0,split+1,180);c.rect(split+1,el,W,110);c.clip();part(body,0,0);c.restore();
  if(grip&&e.state!=='getup'){
   c.save();c.translate(split,el-15);c.rotate(release*2.25);c.translate(-split,15-el);
   c.translate(X+grip.x/z,H+grip.y/z);c.rotate(grip.angle);c.scale(1/z,1/z);
   if(e.weapon==='bottle')c.scale(.8,.8);ManilaEnemyDynamics.prop(c,e.weapon);c.restore();
  }
  c.save();c.translate(ex,ey);c.rotate(1.62*fall+.28*roll+.23*(r.load||0)+.2*(r.turn||0));part(arm,ex,ey);c.restore();
  c.translate(cx,neck);c.rotate((r.nod||0)*(1-fall)+dir*(.29*land+.22*tuck)-wind*.025);
  part(head,cx,neck);c.restore();
 }
 return {hit,tick,sample,draw};
})();
