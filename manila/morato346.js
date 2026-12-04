/* Original Morato/Timog-inspired venue panels. All geometry is in the existing
   route's projected coordinate system; this module never touches gameplay. */
(()=>{
 'use strict';
 const directory=new URL('venues/',document.currentScript.src), reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const images=Array.from({length:6},(_,i)=>{const img=new Image();img.src=new URL(`morato-${i}.webp`,directory).href;return img;});
 const signs=[
  [.191,.119,'GABING TANSO','MUSIK BAR','#e1bd89',true],
  [.758,.119,'DULONG ORAS','COCKTAILS','#d5ac87',false],
  [.191,.135,'ULAP ROOM','ACOUSTIC SET','#9bc8b0',true],
  [.768,.133,'SINTA AT GABI','LOUNGE','#acbadc',false],
  [.195,.108,'KURBA SOCIAL','VINYL BAR','#dca7af',true],
  [.875,.106,'PASILYO 9','MUSIK BAR','#e4ba8a',false]
 ];
 const ready=img=>img?.complete&&img.naturalWidth;
 const mod=(x,n)=>((x%n)+n)%n;
 const smooth=n=>{const q=Math.min(1,Math.max(0,n));return q*q*(3-2*q);};
 function signal(time,key,quiet=reduced.matches){
   if(quiet)return 1;
   const period=10.7+mod(key*47,17)*.29;
   const local=mod(time+mod(key*1.73,period),period);
   // Isolated gentle dim, brief hold, then gradual return; never turns off or strobes.
   const dip=smooth((local-.8)/.43)*(1-smooth((local-1.55)/.73));
   return 1-.30*dip;
 }
 function onPlane(ctx,q,u0,uWidth,cropH,paint){
   if(uWidth<=0||cropH<=0)return;
   const [a,b,,d]=q;ctx.save();
   ctx.transform((b.sx-a.sx)/uWidth,(b.sy-a.sy)/uWidth,(d.sx-a.sx)/cropH,(d.sy-a.sy)/cropH,
     a.sx-(b.sx-a.sx)*u0/uWidth,a.sy-(b.sy-a.sy)*u0/uWidth);
   paint();ctx.restore();
 }
 function facade(ctx,b,q,cropH,quad,time){
   const {x,u0,uWidth}=b;
   const pick=mod(Math.floor((x+210)/410),images.length);
   let idx=pick;
   if(!ready(images[idx]))idx=images.findIndex(ready);
   if(idx<0)return false;
   const img=images[idx], sw=img.naturalWidth,sh=img.naturalHeight,ch=Math.min(cropH,sh);
   quad(img,u0,0,u0+uWidth,ch,q);
   const sign=signs[idx],sx=sign[0]*sw,sy=sign[1]*sh;
   if(sx-35<u0||sx+35>u0+uWidth)return true;
   const power=sign[5]?signal(time,Math.floor(x/47)+idx):1;
   onPlane(ctx,q,u0,uWidth,ch,()=>{
     ctx.textAlign='center';ctx.textBaseline='middle';
     ctx.fillStyle=sign[4];ctx.globalAlpha=.85*power;
     ctx.font=`bold ${sign[2].length>10?9.5:11}px serif`;ctx.shadowColor=sign[4];ctx.shadowBlur=4;ctx.fillText(sign[2],sx,sy,70);
     ctx.shadowBlur=0;ctx.globalAlpha=.68;ctx.font='bold 5.8px sans-serif';ctx.fillStyle='#b8ada0';ctx.fillText(sign[3],sx,sy+10,68);
   });
   return true;
 }
 function distant(ctx,camera,W,depth){
   const shade=ctx.createLinearGradient(0,-150,0,250);
   shade.addColorStop(0,'#22252f');shade.addColorStop(.53,'#353138');shade.addColorStop(1,'#44393b');
   ctx.fillStyle=shade;ctx.fillRect(-3*W,-700,7*W,1200);
   const offset=camera*depth;
   for(let i=Math.floor((offset-W)/138);i<=Math.ceil((offset+2*W)/138);i++){
     const x=i*138-offset,t=mod(i*107,83), y=-46+t*.49;
     ctx.fillStyle=i%2?'#34323a':'#343139';
     ctx.fillRect(x,y,139,280);ctx.fillStyle='#22212a';ctx.fillRect(x-4,y,146,4);
     ctx.fillStyle='#8d6d563c';
     for(let j=0;j<3;j++)if((i+j)%3)ctx.fillRect(x+16+j*29,y+13+mod(i*37+j*19,27),9,11);
   }
 }
 function chinatownGlow(ctx,b,q,cropH,sw,time){
   const x=.395*sw,y=.78*cropH;
   if(reduced.matches||x-26<b.u0||x+26>b.u0+b.uWidth||mod(Math.floor(b.x/190),3)===1)return;
   const power=signal(time,Math.floor(b.x/47)+7,false);
   onPlane(ctx,q,b.u0,b.uWidth,cropH,()=>{
     const g=ctx.createRadialGradient(x,y,0,x,y,26);
     g.addColorStop(0,`rgba(239,149,79,${.10*power})`);g.addColorStop(1,'rgba(239,149,79,0)');
     ctx.fillStyle=g;ctx.fillRect(x-26,y-26,52,52);
   });
 }
 window.ManilaMorato346=Object.freeze({facade,distant,chinatownGlow,signal});
})();
