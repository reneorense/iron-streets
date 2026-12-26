// Iron Streets 3.7.0. Socket coordinates measured on the two 512px cell sheets.
// All effects run on simulation time. No additional damage or random draws.
window.Street370=(()=>{
'use strict';
const unit=x=>Math.min(1,Math.max(0,x)), ease=x=>unit(x)**2*(3-2*unit(x)),tau=2*Math.PI;
const load=name=>{const i=new Image();i.src='manila/'+name+'370.webp';return i};
const ren=load('ren'),orion=load('orion');
const R=[[260,502,249,255],[226,502,197,55],[193,501,323,67],[214,494,468,114],[215,494,403,290],[219,493,250,210]];
const O=[[234,502,274,194],[220,502,423,132],[206,501,225,159],[179,379,354,184],[218,378,327,214],[253,478,131,320]];
// Use the existing white jersey treatment on the new cels.
let costume;
function jersey(){
 if(costume)return costume;
 const a=document.createElement('canvas');a.width=1536;a.height=1024;
 const c=a.getContext('2d');c.drawImage(orion,0,0);
 const masks=[[[199,118],[262,127],[289,181],[283,268],[172,279],[193,205]],
 [[692,119],[770,112],[789,146],[783,277],[675,274]],
 [[1187,111],[1247,129],[1280,218],[1214,291],[1180,215]],
 [[163,632],[233,654],[239,733],[145,772],[159,707]],
 [[727,626],[795,644],[790,720],[675,725]],
 [[1254,736],[1344,772],[1336,847],[1193,865],[1212,776]]];
 try{
 const im=c.getImageData(0,0,1536,1024),d=im.data;
 for(const poly of masks){
  const shape=new Path2D();poly.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();

  for(let y=Math.min(...poly.map(v=>v[1]));y<=Math.max(...poly.map(v=>v[1]));y++)
   for(let x=Math.min(...poly.map(v=>v[0]));x<=Math.max(...poly.map(v=>v[0]));x++){
    const k=(y*1536+x)*4;
    if(!d[k+3]||!c.isPointInPath(shape,x,y))continue;
    const v=Math.min(248,113+d[k+1]*1.48),f=unit((d[k+2]-d[k]+14)/20);
    for(let j=0;j<3;j++)d[k+j]+=(v+j*2-d[k+j])*f;
   }
 }
 c.putImageData(im,0,0);
 return costume=a;
 }catch{return costume=orion}
}
orion.addEventListener('load',jersey);
function rig(c,p,opts,k,child,angle,dx=0,lift=0,lean=0){
 const img=child?orion:ren;if(!img.naturalWidth)return false;
 const [root,boot,hx,hy]=(child?O:R)[k],s=child?.179:.264;
 c.save();c.translate(dx,-lift);c.rotate(lean);c.imageSmoothingEnabled=true;
 const pose=()=>c.drawImage(child?jersey():img,k%3*512,k>2?512:0,512,512,-root*s,-boot*s,512*s,512*s);
 pose();
 if(p.weapon&&angle!=null){
  const x=(hx-root)*s,y=(hy-boot)*s;
  opts.carry(p.weapon,{x,y,angle},child?.76:1);
  c.beginPath();c.ellipse(x,y,child?3.2:5.4,child?3:4.6,angle,0,tau);c.clip();pose();
 }
 c.restore();return true;
}
// Measured shoulder, elbow and knuckle on Ren's cross and Orion's throwing cel.
// Rotate the two links separately, keeping the item and the fingers in wrist space.
const punchSheets=[];
function reach371(c,p,opts,child,extension,slope=0,angle=null){
 const src=child?orion:ren;
 if(!src.naturalWidth)return false;
 const k=child?1:3,x=child?512:0,y=child?0:512;
 const [root,boot]=(child?O:R)[k],s=child?.179:.264;
 const sx=child?269:297,sy=child?137:128,ex=child?346:371,ey=child?132:120,hx=child?424:467,hy=child?134:116;
 if(!punchSheets[+child]){
  const layers=child?[[0,0,512,0,512,101,264,109,278,166,512,169,512,512,0,512],[256,116,358,109,358,155,269,157],[331,108,450,109,450,158,331,154]]:
   [[0,0,512,0,512,93,305,98,297,139,314,156,512,158,512,512,0,512],[291,99,390,94,390,146,285,154],[353,88,494,90,494,149,355,146]];
  punchSheets[+child]=layers.map(poly=>{
   const cv=document.createElement('canvas');cv.width=512;cv.height=512;
   const b=cv.getContext('2d');b.beginPath();
   for(let i=0;i<poly.length;i+=2)b.lineTo(poly[i],poly[i+1]);
   b.closePath();b.clip();b.drawImage(child?jersey():ren,x,y,512,512,0,0,512,512);return cv;
  });
 }
 const [body,arm,fore]=punchSheets[+child],fold=1-extension;
 const shoulder=fold*(child?1.24:1.43)+slope,elbow=-fold*.96+slope*.8;
 c.save();c.translate(-fold*(child?2:3),0);c.rotate(-fold*.012);c.scale(s,s);c.translate(-root,-boot);
 const torso=()=>c.drawImage(body,0,0);
 if(!child)torso();
 c.save();c.translate(sx,sy);c.rotate(shoulder);
 c.drawImage(arm,-sx,-sy);
 c.translate(ex-sx,ey-sy);c.rotate(elbow-shoulder);
 const lower=()=>c.drawImage(fore,-ex,-ey);lower();
 if(angle!=null&&p.weapon){
  c.save();c.translate(hx-ex,hy-ey);c.scale(1/s,1/s);
  opts.carry(p.weapon,{x:0,y:0,angle:angle-elbow},child?.76:1);c.restore();
  c.beginPath();c.arc(hx-ex,hy-ey,child?14:16,0,tau);c.clip();lower();
 }
 c.restore();if(child)torso();c.restore();return true;
}
function action(c,p,opts,child){
 const st=p.state,t=p.superTime||0,u=p.orion360?.elapsed||0;
 const pose=(...a)=>rig(c,p,opts,a[0],child,...a.slice(1));
 if(st.startsWith('weapon_')){
  const m=opts.attackSpec(st,p.style),a=(m.dur-p.stateTimer)/m.ant,b=(a-1)/1.64;
  const short=/knife|bottle|dagger/.test(p.weapon);
  const angle=(short?-.54+.68*ease(a-.26):-1.42+1.9*ease((a-.42)/1.12))-.96*ease((a-2.3)/1.7);
  const reach=ease((a-.02)/1.16)*(1-ease((a-1.93)/1.96));
  const arc=short?.08:-.56+.93*ease((a-.38)/1.62);
  return reach371(c,p,opts,child,reach,arc,angle);
 }
 if(!child){
  if(st==='punch2'||st==='punch1'){
   const spec=opts.attackSpec(st,p.style),v=(spec.dur-p.stateTimer)/spec.dur;
   return reach371(c,p,opts,false,ease(v/.28)*(1-ease((v-.43)/.57)),st==='punch1'?.10:-.035);
  }
  if(st==='supercombo'||st==='autocombo'){
   const sup=st==='supercombo',m=sup?(t>=RenSuper339.START?opts.superMove(p,RenSuper339.at(t)):null):opts.auto[p.autoComboStep];
   if(!m)return false;
   const d=(sup?t:p.autoComboElapsed)-m.impact;
   if(['cross','flurry','jab','hook'].includes(m.move))return reach371(c,p,opts,false,ease((d+.085)/.085)*(1-ease((d-.018)/.075)),m.move==='hook'?.31-.42*ease((d+.07)/.09):.045);
   if(m.move==='upper'&&d<-.024)return pose(0,null,0,0,-.06);
  }
  return false;
 }
 if(p.weapon&&!['supercombo','autocombo'].includes(st))return false;
 if(st==='orionLink'||st==='orionToss'){
  const d=u-(st==='orionLink'?.105:.075),w=ease((d+.07)/.07)*(1-ease(d/.125));
  return reach371(c,p,opts,true,w,st==='orionLink'?.075:-.04);
 }
 if(st==='autocombo'){
  if(u<.36)return reach371(c,p,opts,true,.68+.31*Math.cos((u-.077)*62),.13-u);
  if(u<.51)return pose(2,null,0,0,-.09);
  if(u<.71)return pose(3,null,6,2,.12*Math.sin((u-.62)*13));
  return pose(u<1.04?4:2,null,0,0,.14*(1-ease((u-.71)/.35)));
 }
 if(st==='jump'||st==='jumpkick')return pose(st==='jumpkick'?3:p.vz>100?2:4,null,0,0,-.05);
 if(st==='land'||st==='getup')return pose(p.stateTimer>.035?5:0);
 if(st==='orionCrate'||st==='kick3'){
  const d=st==='kick3'?.248-p.stateTimer:u;
  return pose(d<.086?2:d<.20?3:5,null,3,d<.20&&d>=.086?5:0,.08);
 }
 if(st==='supercombo'){
  const n=(t-.45)/.151,i=Math.round(n),b=n-i;
  if(t<.36)return pose(t<.19?5:2);
  if(t>3.08)return pose(t<3.20?2:t<3.43?3:t<3.64?5:0,null,0,t>=3.2&&t<3.43?15:0);
  if(i%3!==2)return reach371(c,p,opts,true,.54+.46*Math.cos(b*tau),i%3?.18:-.08);
  return pose(b<-.25?2:3,null,4*Math.cos(b*5),b>=-.25?8:0,.045*Math.sin(n*3.14));
 }
 return false;
}
// Taper a luminous strip about the tangent of the path. Narrow hot spine and diffused skirt.
function ribbon(c,path,color,width,alpha,low){
 if(alpha<=.01)return;
 c.save();c.globalCompositeOperation='lighter';
 for(const [w,f,col] of low?[[.6,.58,color]]:[[1.55,.13,color],[.72,.42,color],[.16,.86,'#ffedda']]){
  c.globalAlpha=alpha*f;c.fillStyle=col;c.beginPath();
  for(const side of [1,-1])for(let j=0;j<path.length;j++){
   const i=side===1?j:path.length-1-j,a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1];
   const v=i/(path.length-1),r=side*w*width*Math.sqrt(v)*(1-.9*v**9)/Math.max(.1,Math.hypot(dx,dy));
   c.lineTo(path[i][0]-dy*r,path[i][1]+dx*r);
  }
  c.closePath();c.fill();
 }
 c.restore();
}
function light(c,x,y,r,col,f,ratio=1){
 c.save();c.translate(x,y);c.scale(1,ratio);c.globalCompositeOperation='lighter';c.globalAlpha=unit(f);
 const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,col);g.addColorStop(.34,col+'86');g.addColorStop(1,col+'00');
 c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore();
}
function hit(g,e,heavy,special){
 const p=g.player;
 if(p.state==='supercombo'&&!p.contact400)p.contact400=p.superTime;
 (p.flare370??=[]).push({x:e.x+Math.sign(p.x-e.x)*13,y:e.y,z:(e.z||0)+60*e.scale,time:g.time,heavy:heavy||special,dir:p.facing});
 if(p.flare370.length>7)p.flare370.shift();
}
function scene(c,g,project,low,front){
 const p=g.player;if(!p||g.story23?.hideHero)return;
 const child=Orion360.is(p),col=child?'#35e6d7':'#ff8034',s=p.state,t=p.superTime||0;
 for(const h of p.flare370||[]){
  const u=(g.time-h.time)/(h.heavy?.245:.16);if(u<0||u>=1)continue;
  const a=project(h.x,h.y,front?h.z:0),f=(1-u)**2;
  if(!front){if(!low)light(c,a.sx,a.sy,106*a.scale,col,.45*f,.21);continue}
  light(c,a.sx,a.sy,(h.heavy?86:51)*a.scale,col,f*(low?.18:.56));
  if(low)continue;
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=f;c.fillStyle=child?'#baffff':'#ffe7a1';
  for(let j=0;j<(h.heavy?12:6);j++){
   const angle=j*2.4,r=(9+u*(31+j*4))*a.scale,x=a.sx+Math.cos(angle)*r+h.dir*24*u,y=a.sy+Math.sin(angle)*r*.68+u*u*29;
   c.beginPath();c.ellipse(x,y,1+(1-u)*(j%5+2),.85,angle,0,tau);c.fill();
  }c.restore();
 }
 if(!front){
  if(s==='supercombo'){
   const a=project(p.x,p.y,0),v=ease(t/.28)*(1-ease((t-(child?3.25:2.1))/.48));
   light(c,a.sx,a.sy,136*a.scale,col,v*.48,.23);
   if(!low)light(c,a.sx,a.sy-58*a.scale,114*a.scale,col,.21*v);
  }
  return;
 }
 if(low)return;

 if(child){
  for(const b of g.orionShots||[]){
   const a=project(b.x,b.y,b.z),path=(b.tail370||[]).map(pt=>{const v=project(...pt);return [v.sx,v.sy]});
   path.push([a.sx,a.sy]);ribbon(c,path,b.c%2?'#ff9944':col,5*a.scale,.88,false);
  }
  if(s==='supercombo'){
   const v=ease((t-.10)/.45)*(1-ease((t-3.22)/.55)),a=project(p.x,p.y,61);
   c.save();c.translate(a.sx,a.sy);c.rotate(-.12);
   for(let i=0;i<8;i+=2){
    const r=(39+i*15)*a.scale,theta=t*7.25/(1+i*.25)+i*2.39;
    ribbon(c,Array.from({length:18},(_,j)=>[r*Math.cos(theta-1.38+j*.081),r*(.29+i*.013)*Math.sin(theta-1.38+j*.081)]),i%4?'#ffa451':col,3.3,v*(1-.65*ease((t-2.86)/.24)),false);
   }c.restore();
  }
 }
}
return {action,ribbon,hit,scene,ready:()=>!!(ren.naturalWidth&&orion.naturalWidth)};
})();
