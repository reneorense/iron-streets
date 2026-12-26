(() => {
 'use strict';
 const ROAD=Object.freeze({3:'tricycle',6:'bike',9:'tricycle',11:'taxi',12:'tricycle'});
 const rides={
  tricycle:{name:'TRICYCLE',width:231,door:-31,hubs:[[.193,.853,.062],[.887,.806,.057]],src:'manila/rides/tricycle.webp'},
  bike:{name:'MOTOR TAXI',width:191,door:-52,src:'manila/art/period-biker-standard.webp',crop:[3,3,196,170]},
  taxi:{name:'HATID TAXI',width:253,door:-35,hubs:[[.191,.783,.059],[.745,.777,.058]],src:'manila/rides/taxi.webp'}
 };
 const images={},reduced=matchMedia('(prefers-reduced-motion: reduce)');
 for(const [key,v] of Object.entries(rides)){const im=new Image();im.src=v.src;images[key]=im;}
 const head=new Image();head.src='manila/hud346/ren-head.webp';
 const ease=(x)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
 const clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
 function begin(g,lvl,kind,arrival,w,road){
  const p=g.player,a=arrival?clamp(275,140,lvl.length-180):p.x;
  const y=road(lvl,a).center,stopX=kind==="tricycle"?(arrival?w/2:a+88):arrival?a+40:a+88;
  const fromX=stopX-(arrival?470:405);
  const initialCam=arrival?0:g.cameraX;
  g.story23={kind:arrival?'ride-arrive346':'ride-depart346',ride346:true,arrival,vehicle:kind,t:0,x:a,y:p.y,
   baseY:y,stopX,fromX,busX:fromX,busY:y-14,busSpeed:0,initialCam,hideHero:arrival,seated:arrival,boardEase:0};
  g.cameraX=initialCam;g.fade25=arrival?1:0;
  p.x=arrival?stopX+rides[kind].door:a;
  p.y=arrival?y+14:clamp(p.y,y-27,y+38);
  p.state='idle';p.vx=p.vy=p.vz=p.z=0;p.facing=1;p.inputBuffer=null;
  g.levelExit=null;g.lockX=null;g.goTimer=0;g.camYaw=g.camYawTarget=g.camOrbitBlend=g.camOrbitTarget=0;
  g.camZoomHold=0;g.camCombat31=0;g.camZoomTarget=1.10;g.cutIn=null;g.shakeTime=0;
  g.bannerTimer=0;
 }
 function tick(g,s,p,lvl,dt,audio,w){
  const t=s.t,arr=s.arrival,stopAt=.96,rollAt=arr?1.96:2.24,end=arr?3.13:3.66;
  const previous=s.busX;
  if(t<stopAt){const u=t/stopAt;s.busX=s.stopX-(s.stopX-s.fromX)*(1-u)*(1-u);}
  else if(t<rollAt)s.busX=s.stopX;
  else{const u=clamp((t-rollAt)/(end-rollAt),0,1);s.busX=s.stopX+(arr?625:725)*u*u;}
  s.busSpeed=Math.max(0,(s.busX-previous)/Math.max(dt,.001));
  function mark(k,at,call){if(!s[k]&&t>=at){s[k]=true;call();}}
  if(t<end-.18)audio.setRideAudio346?.(s.vehicle,s.busX-g.cameraX,Math.min(1,s.busSpeed/670));
  else audio.setRideAudio346?.('off');
  const px=s.stopX+rides[s.vehicle].door;
  if(arr){
   g.fade25=1-ease(t/.48);
   if(t<1.12){s.seated=true;s.hideHero=true;}
   else {
     s.seated=false;s.hideHero=false;
     const m=ease((t-1.12)/.63);
     p.x=px-48*m;p.y=s.baseY+16+21*m;p.z=s.vehicle==='bike'?Math.sin(Math.PI*m)*9:0;
     p.facing=m<.95?-1:1;p.state=m<1?'walk':'idle';
   }
  }else{
   const before=p.x;
   const target=s.vehicle==="tricycle"?s.stopX-w/2:clamp(s.x-420,0,Math.max(0,lvl.length-w));
   g.cameraX=s.initialCam+(target-s.initialCam)*ease(t/.73);
   const m=ease((t-.94)/.83);
   s.boardEase=m;
   if(t<1.80){
    p.x=s.x+(px-s.x)*m;p.y=s.y+(s.baseY+14-s.y)*m;
    p.z=s.vehicle==='bike'?Math.sin(Math.PI*m)*13:0;
    p.state=m>0&&m<1?'walk':'idle';
   }else{s.seated=true;s.hideHero=true;p.x=px;p.z=0;p.state='idle';}
   p.strideDist+=Math.abs(p.x-before);
   g.fade25=ease((t-(end-.56))/.56);
  }
  if(arr&&t>=1.12&&t<=1.75)p.strideDist+=70*dt;
  mark('brakeCue346',stopAt-.18,()=>audio.sfx('jeepney_brake',s.busX-g.cameraX));
  if(s.vehicle!=='tricycle')mark('stepCue346',arr?1.12:1.70,()=>audio.sfx('jeepney_door',s.busX-g.cameraX));
  if(s.vehicle==='bike'||s.vehicle==='tricycle')mark('moveCue346',rollAt,()=>audio.sfx('biker_rev',s.busX-g.cameraX));
  return t>=end;
 }
 function blob(ctx,x,y,w,h,a){
  ctx.save();ctx.translate(x,y);ctx.scale(w,h);
  const g=ctx.createRadialGradient(0,0,.10,0,0,1);g.addColorStop(0,'rgba(7,8,12,'+a+')');g.addColorStop(1,'rgba(7,8,12,0)');
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
 }
 function drawPassenger(ctx){
  ctx.save();ctx.translate(-61,-77);
  ctx.lineJoin='round';ctx.lineCap='round';
  function stroke(points,width,paint){ctx.strokeStyle=paint;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(...points[0]);for(const pt of points.slice(1))ctx.lineTo(...pt);ctx.stroke();}
  const jean=ctx.createLinearGradient(-18,15,27,43);jean.addColorStop(0,'#655c52');jean.addColorStop(.55,'#454040');jean.addColorStop(1,'#25282c');
  stroke([[-6,3],[16,12],[18,37]],13,jean);stroke([[18,37],[26,39]],6,'#302a24');
  const shirt=ctx.createLinearGradient(-23,-32,5,2);shirt.addColorStop(0,'#7b756a');shirt.addColorStop(.58,'#4f4d46');shirt.addColorStop(1,'#343434');
  ctx.fillStyle=shirt;ctx.beginPath();ctx.moveTo(-22,-20);ctx.quadraticCurveTo(-18,-35,-8,-36);ctx.lineTo(4,-30);ctx.lineTo(8,-20);ctx.lineTo(3,0);ctx.quadraticCurveTo(-8,7,-19,2);ctx.closePath();ctx.fill();
  stroke([[-13,-23],[-4,-12],[11,-15]],8,'#997358');stroke([[7,-14],[12,-16]],7,'#5b5248');
  if(head.complete&&head.naturalWidth>0){ctx.drawImage(head,-19,-56,26,29);}else{
   ctx.fillStyle='#ad7a5d';ctx.beginPath();ctx.ellipse(-8,-44,8,10,-.14,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#222327';ctx.beginPath();ctx.ellipse(-10,-48,8,6,-.14,Math.PI,2*Math.PI);ctx.fill();
  }
  ctx.restore();
 }
 function fallback(ctx,type,w){
  const cab=type==='taxi';
  ctx.fillStyle=cab?'#e1ddd0':'#318090';ctx.strokeStyle='#111722';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(-w*.49,-18);ctx.lineTo(-w*.47,-45);ctx.lineTo(-w*.30,-52);ctx.lineTo(-w*.19,cab?-83:-122);ctx.lineTo(w*.13,cab?-83:-122);ctx.lineTo(w*.29,-54);ctx.lineTo(w*.46,-45);ctx.lineTo(w*.49,-20);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#182d36';ctx.fillRect(-w*.23,cab?-78:-113,w*.36,cab?27:57);
  for(const x of [-w*.32,w*.31]){ctx.fillStyle='#17181c';ctx.beginPath();ctx.arc(x,-16,16,0,Math.PI*2);ctx.fill();ctx.fillStyle='#8e9396';ctx.beginPath();ctx.arc(x,-16,8,0,Math.PI*2);ctx.fill();}
 }
 function draw(ctx,s,project){
  const config=rides[s.vehicle],im=images[s.vehicle],q=project(s.busX,s.busY,0),scale=q.scale;
  ctx.save();ctx.translate(q.sx,q.sy);ctx.scale(scale,scale);
  const w=config.width;
  blob(ctx,0,-5,w*.53,21,.79);
  const hubs=config.hubs||[[.21,.83,.098],[.82,.83,.099]];
  for(const [hx] of hubs)blob(ctx,(hx-.5)*w,-1,w*.12,7,.89);
  const glare=ctx.createLinearGradient(w*.44,-25,w*.82,1);
  glare.addColorStop(0,'rgba(255,217,148,.16)');glare.addColorStop(1,'rgba(255,217,148,0)');
  ctx.fillStyle=glare;ctx.beginPath();ctx.moveTo(w*.40,-27);ctx.lineTo(w*.82,-8);ctx.lineTo(w*.8,8);ctx.lineTo(w*.43,-17);ctx.fill();
  if(im.complete&&im.naturalWidth>0){
    const c=config.crop||[0,0,im.naturalWidth,im.naturalHeight],h=w*c[3]/c[2];
    if(s.vehicle==='tricycle'&&s.seated&&head.complete&&head.naturalWidth){
     ctx.save();ctx.filter='brightness(.73) saturate(.76)';
     ctx.drawImage(head,-.16*w,-.58*h,.085*w,.13*h);ctx.restore();
    }
    ctx.drawImage(im,...c,-w/2,-h,w,h);
    // The bike's original atlas has three lean poses, but the road-riding transfer uses
    // its planted neutral frame. The separate rear passenger is Ren, not a second driver.
    if(s.vehicle==='bike'&&s.seated)drawPassenger(ctx);
    if(!reduced.matches&&s.busSpeed>18) {
      for(const [hx,hy,rad] of hubs){
       const xx=-w/2+w*hx, yy=-h+h*hy,r=w*rad;
       ctx.save();ctx.translate(xx,yy);ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.clip();
       ctx.rotate(s.busX/(r*1.65));ctx.drawImage(im,...c,-w/2-xx,-h-yy,w,h);ctx.restore();
      }
    }
  }else fallback(ctx,s.vehicle,w);
  ctx.restore();
 }
 function curb(ctx,id,w,h,cam){
  ctx.save();
  const wall=ctx.createLinearGradient(0,0,0,360);
  wall.addColorStop(0,'#1b232c');wall.addColorStop(.48,'#3a3e42');wall.addColorStop(1,'#232933');
  ctx.fillStyle=wall;ctx.fillRect(-500,-500,w+1000,h+800);
  const pavement=ctx.createLinearGradient(0,360,0,h+60);
  pavement.addColorStop(0,'#393e43');pavement.addColorStop(1,'#222832');
  ctx.fillStyle=pavement;ctx.fillRect(-450,355,w+900,h);
  for(let i=-2;i<=7;i++){
   const x=i*180-(Math.floor(cam*.84)%180),lit=(i+id)%3!==1;
   ctx.fillStyle='#4e5154';ctx.fillRect(x,17,15,303);
   ctx.fillStyle='#272b2e';ctx.fillRect(x+13,17,6,301);
   ctx.fillStyle='#141a20';ctx.fillRect(x+30,99,132,180);
   ctx.fillStyle=lit?'#4c4847':'#242c36';ctx.fillRect(x+35,104,122,169);
   const glass=ctx.createLinearGradient(x+35,105,x+151,242);
   glass.addColorStop(0,lit?'#595850':'#39424d');glass.addColorStop(1,'#2a3037');
   ctx.fillStyle=glass;ctx.fillRect(x+40,111,111,134);
   ctx.strokeStyle='#69655b';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+96,110);ctx.lineTo(x+96,270);ctx.moveTo(x+40,169);ctx.lineTo(x+151,169);ctx.stroke();
   ctx.fillStyle='#171d24';ctx.fillRect(x+31,265,131,11);
   if(lit){ctx.fillStyle='#d7bb89';ctx.fillRect(x+92,86,24,4);blob(ctx,x+104,119,48,41,.12);}
   ctx.strokeStyle='rgba(167,165,158,.13)';ctx.lineWidth=1;
   for(let by=15;by<330;by+=21){ctx.beginPath();ctx.moveTo(x,by);ctx.lineTo(x+179,by);ctx.stroke();}
  }
  ctx.fillStyle='#565953';ctx.fillRect(-400,315,w+800,17);
  ctx.fillStyle='#464840';ctx.fillRect(-400,333,w+800,26);
  ctx.fillStyle='#22262a';ctx.fillRect(-400,355,w+800,11);
  for(let i=-5;i<55;i++){
   const x=i*41-((cam|0)%41);
   ctx.fillStyle=i%2?'#58615e':'#71756a';ctx.fillRect(x,356,40,3);
  }
  for(let i=-2;i<10;i++){
   const x=i*147-((cam|0)%147);ctx.fillStyle='rgba(199,173,106,.39)';ctx.fillRect(x,467,65,2);
  }
  ctx.fillStyle='#202832';ctx.fillRect(w*.5-89,61,178,22);
  ctx.strokeStyle='#67695e';ctx.strokeRect(w*.5-89,61,178,22);
  ctx.font='bold 12px sans-serif';ctx.fillStyle='#d7c8aa';ctx.textAlign='center';
  ctx.fillText(id===11?'LEGISLATIVE ANNEX • SERVICE EXIT':id===12?'DIRECTORATE • SERVICE ENTRANCE':'AUTHORIZED PICKUP',w*.5,76);
  ctx.restore();
 }
 function overlay(ctx,s,w,h,lvl){
  if(!s?.ride346)return;
  const high=rides[s.vehicle].name, next=s.arrival?lvl.name:s.nextName;
  ctx.save();ctx.textAlign='center';ctx.fillStyle='rgba(9,12,20,.77)';
  ctx.fillRect(w*.25,h-76,w*.5,36);ctx.fillStyle='#f1d49a';ctx.font='900 15px sans-serif';
  ctx.fillText(high+'  •  '+String(next||'NEXT STOP').toUpperCase(),w/2,h-53);
  ctx.restore();
 }
 window.Ride346=Object.freeze({ROAD,begin,tick,draw,curb,overlay,ready:()=>Object.values(images).every(im=>im.complete&&im.naturalWidth>0)});
})();
