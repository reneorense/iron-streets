/* 3.4.1 render-only Super support, shared pose and choreography timing.
 * No hitbox, damage or soft-lock changes originate in this module. */
(function(g){
 'use strict';
 // Tighten the guarded midsection, not the physics of the rising finisher.
 // Cut air between strikes. The final wind-up, launch and landing have their own time.
 const START=.22, LAST_END=2.30, CAMERA_RETURN=2.69, EXIT=2.87, LAST_FIRE=2.745;
 const BEATS=[
   {id:'opening-jab',move:'jab',start:.22,impact:.31,recover:.072,hold:.071},
   {id:'rear-cross',move:'cross',start:.387,impact:.488,recover:.071,hold:.072},
   {id:'body-hook',move:'hook',start:.564,impact:.672,recover:.071,hold:.075},
   {id:'cutting-kick',move:'kick',start:.750,impact:.856,recover:.070,hold:.079},
   {id:'low-smash',move:'low',start:.933,impact:1.040,recover:.071,hold:.073},
   {id:'counter-cross',move:'cross',start:1.116,impact:1.224,recover:.069,hold:.069},
   {id:'boxing-flurry',move:'flurry',start:1.300,impact:1.408,recover:.068,hold:.084},
   {id:'step-sidekick',move:'sidekick',start:1.484,impact:1.592,recover:.071,hold:.078},
   {id:'rising-chamber',move:'hook',start:1.670,impact:1.776,recover:.070,hold:.075},
   {id:'fire-uppercut',move:'upper',start:1.863,impact:2.034,recover:.24,hold:.40,finisher:true}
 ];
 const image=new Image();image.src='manila/super339/ren-cut-in.webp';
 const poseIdx={jab:1,cross:2,hook:3,flurry:2,kick:5,sidekick:5,low:7,upper:6};
 function at(t){for(let i=BEATS.length-1;i>=0;i--)if(t>=BEATS[i].start)return i;return -1;}
 function zoom(p){
   const t=p.superTime||0,b=BEATS[at(t)],launch=BEATS.at(-1);
   if(p.superPhase==='exit')return 1.40;
   if(t<START)return 1.39;
   if(t>=launch.impact)return t>=CAMERA_RETURN?1.31:1.22;
   if(t>=launch.start)return 1.48;
   const age=t-b.impact;
   return 1.32+(age>=0?Math.max(0,1-age/(b.hold+.09))*.09:0);
 }
 function pose(p,superMove){
   const t=p.superTime||0,i=at(t),b=BEATS[i];
   if(t>=EXIT||p.superPhase==='exit')return ['stride',0];
   if(p.superLandedAt!=null&&t>=p.superLandedAt&&t>=BEATS.at(-1).impact)return t-p.superLandedAt<.14?['reaction',5]:['stride',0];
   if(i<0||p.superPhase==='charge')return ['combat',0];
   const m=superMove(p,i)?.move||b.move;
   if(b.finisher)return t<b.impact?['combat',7]:p.z>0||t-b.impact<.24?['combat',6]:['reaction',5];
   if(t<b.impact)return /kick/.test(m)?['combat',4]:m==='low'?['combat',0]:['combat',0];
   if(t-b.impact<b.hold){
      if(m==='flurry')return ['combat',Math.floor((t-b.impact)*32)%2?1:2];
      return ['combat',poseIdx[m]??1];
   }
   if(/kick/.test(m)&&t-b.impact<b.recover+.09)return ['combat',4];
   return ['stride',0];
 }
 function portrait(ctx,H,ease,facing){
   if(!image.complete||!image.naturalWidth)return false;
   const dh=357,dw=dh*image.naturalWidth/image.naturalHeight;
   const x=80-(1-ease)*132,y=H-dh-27;
   ctx.save();
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
   ctx.translate(x+(facing<0?dw:0),0);ctx.scale(facing<0?-1:1,1);
   ctx.drawImage(image,0,y,dw,dh);
   ctx.restore();return true;
 }
 function fire(ctx,p,project3D,quality){
   if(!p||p.state!=='supercombo')return false;
   const time=p.superTime,hit=BEATS.at(-1).impact;
   if(time<hit-.095||time>=LAST_FIRE||(p.superLandedAt!=null&&time>p.superLandedAt+.08))return false;
   const since=time-hit, charge=Math.min(1,Math.max(0,(since+.095)/.095));
   const fade=charge*Math.max(0,1-Math.max(0,since)/.71);
   const spin=Math.max(0,since)*16;
   ctx.save();
   ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
   const count=quality==='low'?2:4;
   for(let k=0;k<count;k++){
     const q=k*.85;
     ctx.lineWidth=k===count-1?2.7:11-k*1.9;
     ctx.strokeStyle=['#b3210a','#f55213','#ff9b33','#ffd999'][k+(4-count)];
     ctx.globalAlpha=fade*(.26+.085*k);
     ctx.beginPath();
     for(let j=0;j<=15;j++){
       const a=j/15, helix=q+spin+a*4.85;
       const rootX=p.x+p.facing*(6+22*a), rootY=p.y;
       const z=p.z*(.17+.83*a)+14+103*a;
       const v=project3D(rootX+p.facing*Math.cos(helix)*(26-a*13),rootY+Math.sin(helix)*(13-a*8),z);
       if(j===0)ctx.moveTo(v.sx,v.sy);else ctx.lineTo(v.sx,v.sy);
     }
     ctx.stroke();
   }
   ctx.restore();return true;
 }
 g.RenSuper339={START,LAST_END,CAMERA_RETURN,EXIT,BEATS,pose,zoom,portrait,fire,ready:()=>image.complete&&image.naturalWidth>0,at};
})(window);
