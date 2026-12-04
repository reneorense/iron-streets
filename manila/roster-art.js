/* Render-only Manila art bank; fixed foot/axle points and no nonuniform stretch. */
(() => {
 'use strict';
 const assets=Object.fromEntries(Object.entries(window.MANILA_ART||{}).map(([k,d])=>{
   const image=new Image();image.src=d.atlas;return [k,{...d,image}];
 }));
 const old={runner:'runner',brawler:'heavy',streetking:'boxer'};
 const ready=k=>{const a=assets[k];return !!(a?.image.complete&&a.image.naturalWidth&&a.frames?.length>=3);};
 const keyFor=e=>(e.type==='overlord'&&e.phase===3?'overseer':e.artKey||e.type);
 const enabled=()=>window.downtownRoster334?.isRealistic()!==false;
 function use(e) {return enabled()&&(!!old[e.type]||ready(keyFor(e)));}
 function frame(e,n){
   const s=e.state,t=e.stateTimer||0;
   if(e.type==='crocBoss'&&window.ManilaBossAI337?.crocTailPose(e))return n>=4?2:0;
   if(e.type==='biker'&&n===3)return s==='special'||s==='attack'?2:s==='telegraph'?1:0;
   if(s==='telegraph')return n>=4?2:0;
   if(s==='special')return (n>=4?3:2);
   if(s==='attack')return t>.20?(n>=4?2:0):(t>=.055?(n>=4?3:2):0);
   if(s==='hurt'||s==='getup'||s==='knockdown'||s==='dead')return n>=5?4:0;
   if(s==='walk'||s==='run'||s==='retreat'){
     if(e.type==='biker')return 1;
     if(n>=7)return [1,5,6,5][Math.floor((e.gait28||0)*4)%4];
     const p=((e.gait28||0)%1+1)%1;
     return p<.19||p>=.5&&p<.69?1:0;
   }
   return 0;
 }
 function draw(ctx,e,g) {
   if(old[e.type])return window.drawDowntownFoe(ctx,old[e.type],e,g);
   const d=assets[keyFor(e)];if(!d||!ready(keyFor(e)))return false;
   const i=frame(e,d.frames.length),[x,y,w,h,ax,ay]=d.frames[i];
   // Per-atlas shared density when supplied, otherwise idle pixel height.
   const scale=d.height/(d.baseHeight||d.frames[0][3]);
   const neutral=e.state==='idle'||e.state==='walk';
   const haptic=neutral&&e.motion?.remain>0&&e.type!=='biker' ? Math.sin((e.motion.remain/(e.motion.total||1))*Math.PI):0;
   ctx.save();ctx.rotate(haptic*(e.motion?.answer==='hold'?-.025:.034));
   const polished=e.type==='crocBoss'&&window.CrocPolish339?.drawFrame(ctx,d.image,d.frames[i],-ax*scale,-ay*scale,w*scale,h*scale,e,g);
   if(!polished)ctx.drawImage(d.image,x,y,w,h,-ax*scale,-ay*scale,w*scale,h*scale);
   ctx.restore();
   return true;
 }
 window.ManilaRosterArt=Object.freeze({ready,use,draw,frame,keyFor,keys:Object.keys(assets)});
})();
