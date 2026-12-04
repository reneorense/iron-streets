/* Venue plates and art-only bystanders. No combat entities, gameplay RNG or camera changes. */
(()=>{
 'use strict';
 const pics={shop:new Image(),market:new Image(),life:new Image()};
 pics.shop.src='manila/venues/karnerya339.webp';
 pics.market.src='manila/venues/quiapo-palengke339.webp';
 pics.life.src='manila/venues/market-life339.webp';
 const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const art=()=>window.ManilaMarketLife339Frames||{};
 const loaded=i=>!!(i?.complete&&i.naturalWidth);
 const scroll=(g,factor)=>g.cameraX*factor;
 function drawButcher(ctx,g,w,h,factor){
  const ok=ManilaScenery342.draw(ctx,pics.shop,3,g.cameraX,w,h,factor,{bg:'#7d8076',ground:'#928575',mirror:false});
  if(ok)window.ManilaStallLife346.draw(ctx,g,w,h,factor,3,pics.shop,pics.life,art());
  return ok;
 }
 function drawPalengke(ctx,g,w,h,factor){
  const ok=ManilaScenery342.draw(ctx,pics.market,5,g.cameraX,w,h,factor,{bg:'#7f8d94',ground:'#989185'});
  if(ok)window.ManilaStallLife346.draw(ctx,g,w,h,factor,5,pics.market,pics.life,art());
  return ok;
 }
 const slots=Object.freeze([
  {key:'woman',x:.204,y:.684,motion:7,scale:80,react:112},
  {key:'man',x:.451,y:.694,motion:24,scale:81,react:147},
  {key:'dog',x:.653,y:.720,motion:42,scale:24,react:99},
  {key:'chicken',x:.815,y:.712,motion:36,scale:20,react:98},
  {key:'chicken',x:.850,y:.727,motion:16,scale:17,react:88},
  {key:'dog',x:.332,y:.731,motion:23,scale:25,react:98},
 ]);
 const looksAttack=a=>['attack','special','telegraph','jumpkick','supercombo','autocombo','weapon','punch','kick','grab'].some(k=>a?.state===k||a?.state?.startsWith(k));
 function marketLife(ctx,g,w,h,factor=.64){
  if(!loaded(pics.market)||!loaded(pics.life))return 0;
  if(!g.player||!['playing','paused'].includes(g.state))return 0;
  const db=art(),plate=ManilaScenery342.venue(pics.market,5,h),dw=plate.width,off=scroll(g,factor),cam=g.cameraX;
  const attention=[];
  if(looksAttack(g.player)||(g.hitStop||0)>.009)attention.push(g.player.x-cam);
  for(const a of g.enemies||[])if(looksAttack(a))attention.push(a.x-cam);
  let n=0;
  for(let j=Math.floor((off-200)/dw);j<=Math.floor((off+w+200)/dw);j++){
   const flip=Math.abs(j)%2===1,root=j*dw-off;const set=flip?-1:1;
   for(let k=0;k<slots.length;k++){
    const o=slots[k],data=db[o.key];
    if(!data||data.frames.length<3)continue;
    const phase=(g.time||0)*(o.key==='chicken'?1.1:.59)+k*1.361+j*2.417;
    const u=media?.matches?0:Math.sin(phase),v=media?.matches?0:Math.cos(phase);
    const base=root+(flip?1-o.x:o.x)*dw;
    const alert=!media?.matches&&attention.some(x=>Math.abs(x-base)<o.react);
    const x=base+set*(alert?Math.sign(u || 1)*o.motion*.62:u*o.motion);
    if(x<-125||x>w+125)continue;
    const y=plate.y+(h*o.y+5)*plate.scale;
    const size=o.scale*h/540*plate.scale;
    const act=media?.matches?0:alert?3:(o.key==='chicken'?Math.floor(Math.abs(phase*2.1))%3:o.key==='dog'?Math.abs(v)>.3?1+Math.floor(Math.abs(phase*5.5))%2:0:Math.abs(v)>.64?Math.floor(Math.abs(phase*3.25))%3:Math.abs(u)>.74?1:0);
    const [sx,sy,fw,fh,ax,ay]=data.frames[Math.min(act,data.frames.length-1)];
    const dir=(o.key==='woman'?set:set*(v<-.17?-1:1));
    const scale=size/data.baseH;
    ctx.save();
    ctx.globalAlpha=.90;
    ctx.fillStyle='rgba(37,31,24,.20)';ctx.beginPath();ctx.ellipse(x,y+1.8,size*.21,size*.052,0,0,Math.PI*2);ctx.fill();
    ctx.translate(x,y);if(dir<0)ctx.scale(-1,1);
    ctx.drawImage(pics.life,sx,sy,fw,fh,-ax*scale,-ay*scale,fw*scale,fh*scale);
    ctx.restore();n++;
   }
  }
  return n;
 }
 window.ManilaVenues339=Object.freeze({drawButcher,drawPalengke,marketLife,ready:()=>Object.values(pics).every(loaded),drawData:art});
})();
