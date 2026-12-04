/* 3.3.4: offline eight-pose art for the three existing Downtown actors.
   All draw points are foot-anchored and use one uniform scale per fighter.
   Render-only: existing collision, movement, camera, and audio stay intact. */
(() => {
 'use strict';
 const previous=window.drawDowntownFoe;
 const sprites=Object.fromEntries(Object.entries(window.DOWNTOWN_SPRITES).map(([kind,data])=>{
   const image=new Image(); image.src=data.atlas; return [kind,{...data,image}];
 }));
 let realistic=true;
 try { realistic=localStorage.getItem('dt334-roster')!=='previous'; } catch(_) {}
 function select(e){
   const st=e.state,t=e.stateTimer??0;
   if(st==='walk'||st==='run'){
     const gait=((e.gait28??0)%1+1)%1;
     return [1,2,3,4][Math.floor(gait*4)%4];
   }
   if(st==='telegraph')return 5;
   if(st==='attack')return t>.204?5:t>=.069?6:0;
   if(st==='special')return t>.11?6:0;
   if(st==='hurt'||st==='knockdown'||st==='dead'||st==='getup')return 7;
   return 0;
 }
 function draw(ctx,kind,e,game){
   const data=sprites[kind];
   if(!realistic||!data?.image.complete||!data.image.naturalWidth)return previous(ctx,kind,e,game);
   const [x,y,w,h,hip,feet]=data.frames[select(e)],scale=data.height/175;
   ctx.drawImage(data.image,x,y,w,h,-hip*scale,-feet*scale,w*scale,h*scale);
   return true;
 }
 window.drawDowntownFoe=draw;
 window.downtownRoster334={
   ready:()=>Object.values(sprites).every(x=>x.image.complete&&x.image.naturalWidth>0),
   isRealistic:()=>realistic,
   swap:()=>{realistic=!realistic;try{localStorage.setItem('dt334-roster',realistic?'realistic':'previous');}catch(_){}return realistic;},
   select
 };
})();
