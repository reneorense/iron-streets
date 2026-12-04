/* Optional Croc-only render pass: exact source frames and alpha; no animation or AI changes. */
(() => {
'use strict';
const cache=new WeakMap();
const bound=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const smooth=(a,b,v)=>{const p=bound((v-a)/(b-a||.01));return p*p*(3-2*p);};
const inkNoise=(x,y)=>((Math.imul(x+9221,374761393)^Math.imul(y+831,668265263))>>>5)%4096/4096-.5;
const lens={
  4: [.18,.60,.98], 243:[.16,.53,.82], 482:[.19,.49,.92], 721:[.19,.43,.72]
};
function material(img,f,seat){
 const [sx,sy,w,h]=f;
 let byFrame=cache.get(img);
 if(!byFrame){byFrame=new Map();cache.set(img,byFrame);}
 const key=[sx,sy,w,h,seat].join(':');
 if(byFrame.has(key))return byFrame.get(key);
 const sprite=document.createElement('canvas');sprite.width=w;sprite.height=h;
 const c=sprite.getContext('2d',{willReadFrequently:true});
 const glint=document.createElement('canvas');glint.width=w;glint.height=h;
 const gc=glint.getContext('2d');
 if(!c||!gc)return null;
 c.drawImage(img,sx,sy,w,h,0,0,w,h);
 const pack={sprite,glint,detailed:false};
 byFrame.set(key,pack);
 try {
  const px=c.getImageData(0,0,w,h),original=new Uint8ClampedArray(px.data);
  const highlight=gc.createImageData(w,h);
  const [headBottom,headL,headR]=seat?[.29,.26,.60]:sy>=240&&sx===4?[.21,.28,.69]:lens[sx]||[.22,.28,.75];
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const k=(y*w+x)*4, r=original[k], g=original[k+1], b=original[k+2], a=original[k+3];
    if(a<42)continue;
    const fy=y/h,fx=x/w;
    const lum=(r*3+g*5+b*2)/10;
    let avg=0, count=0, outside=0;
    for(const off of [-8,8,-w*4,w*4,-(w+1)*4,-(w-1)*4,(w-1)*4,(w+1)*4]){
      const q=k+off;
      if(original[q+3]>128&&x>=2&&x<w-2){avg+=(original[q]*3+original[q+1]*5+original[q+2]*2)/10;count++;}
      else outside++;
    }
    // The locked shape and translucent edges are intentionally unchanged.
    if(a<190||count<3)continue;
    const muzzle=smooth(0,.065,fy)*(1-smooth(headBottom-.02,headBottom+.045,fy))*
      smooth(headL-.17,headL,fx)*(1-smooth(headR,headR+.09,fx));
    const barong=(1-muzzle)*(1-smooth(seat?.64:.55,seat?.78:.72,fy))*
      smooth(89,141,lum)*(1-smooth(24,46,r-g))*
      smooth(.075,.17,fy);
    const fabricShade=.78*Math.sin(x*Math.PI*.88+y*.14)+.44*Math.sin(y*1.86-x*.16);
    const skinDetail=inkNoise(x,y)*1.9+(Math.sin(x*.68+y*1.25)*1.85+
       Math.sin(x*1.45-y*.38)*1.05)*.69;
    const detail=bound(lum-avg/count,-26,26);
    const high=smooth(92,190,lum), shadow=1-smooth(33,111,lum);
    const d=detail*(.27+barong*.18+muzzle*.38)+fabricShade*barong+skinDetail*muzzle;
    // Separate material temperatures: muted olive scales vs warm piña embroidery.
    px.data[k]=r+d+barong*1.7-muzzle*1.45-shadow*1.0;
    px.data[k+1]=g+d+barong*.72+muzzle*2.1-shadow*.5;
    px.data[k+2]=b+d-barong*.72+muzzle*.15+shadow*1.35;
    const trace=Math.max(0,detail)*(.24+barong*.43+muzzle*.29);
    const edge=outside>0?2.0*outside*smooth(36,118,lum):0;
    highlight.data[k]=seat?225:235;highlight.data[k+1]=seat?209:207;highlight.data[k+2]=seat?172:153;
    highlight.data[k+3]=Math.min(a*.26,((trace+edge+high*2.0)*(a/255))*4.4);
  }
  c.putImageData(px,0,0);gc.putImageData(highlight,0,0);pack.detailed=true;
 }catch(_){/* On a restrictive local browser, retain the detail fallback's exact sprite. */}
 return pack;
}
function drawFrame(ctx,img,frame,x,y,w,h,e,game,seat=false){
 if(!img?.naturalWidth||!frame)return false;
 const m=material(img,frame,seat);
 if(!m)return false;
 const t=Number(game?.time)||0;
 ctx.drawImage(m.sprite,x,y,w,h);
 if(m.detailed){
   ctx.save();
   const live=e?.boss337?.mode==='active';
   ctx.globalCompositeOperation='screen';
   ctx.globalAlpha*=seat?.47+.065*Math.sin(t*.97):.35+.13*Math.sin(t*1.54+(e?.x||0)*.009)+(live?.14:0);
   ctx.drawImage(m.glint,x,y,w,h);
   ctx.restore();
 }
 return true;
}
const cues={tail:.235,dragTail:.385,breach:.64,wake:.17,snap:.20,crocChomp:.13};
function pulse(e){
 const a=e?.boss337;
 if(!a||a.mode!=='active'||!(a.move in cues))return 0;
 const center=a.move==='wake'&&a.t>.45?.66:cues[a.move];
 const since=a.t-center;
 if(since<-.023||since>.23)return 0;
 return smooth(-.023,.010,since)*(1-smooth(.030,.23,since));
}
function pooled(ctx,x,y,rx,ry,color){
 ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
 const g=ctx.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,color);g.addColorStop(1,'rgba(115,105,72,0)');
 ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
}
function field(ctx,e,game){
 if(e?.type!=='crocBoss'||e.state==='dead'||e.state==='knockdown'||e.state==='hurt'||e.z>12)return;
 const time=Number(game?.time)||0, impact=pulse(e), x=Math.sin(time*.85)*9;
 ctx.save();
 ctx.globalCompositeOperation='screen';
 pooled(ctx,x,1,71,13,`rgba(130,116,76,${.095+Math.sin(time*1.35)*.025})`);
 if(impact>.025){
   pooled(ctx,18,1,85,14,`rgba(246,188,99,${.28*impact})`);
   const a=e.boss337;
   const t=Math.max(0,a.t-(a.move==='wake'&&a.t>.45?.66:cues[a.move]));
   ctx.lineCap='round';
   for(let i=0;i<3;i++){
     const y=i*3.1-2;
     const x=14+i*18+t*(21-i*6);
     ctx.strokeStyle=`rgba(248,209,125,${impact*(.64-i*.14)})`;
     ctx.lineWidth=(1.6-i*.23)*(.55+impact*.45);
     ctx.beginPath();ctx.moveTo(x-34+i*4,y);ctx.quadraticCurveTo(x-10,y+7,x+28,y+1);ctx.stroke();
   }
   for(let j=0;j<6;j++){
    const xs=9+j*11+(j%2?1:-1)*t*46, ys=1-t*(12+j%3*9);
    ctx.fillStyle=`rgba(224,177,106,${impact*(.28+j%2*.11)})`;ctx.fillRect(xs,ys,1.3,1.05);
   }
 }
 ctx.restore();
}
function tailTexture(ctx,outline){
  // The current path is the final, animated tail silhouette. The scute
  // highlights therefore never bleed beyond it or detach from the pivot.
  ctx.save();ctx.clip();
  const lerp=(a,b,t)=>a+(b-a)*t;
  for(let i=1;i<outline.length-1;i++){
    const a=outline[i],b=outline[i+1];
    for(let lane=0;lane<3;lane++){
      const u=.19+lane*.26+(i%2?.07:0),v=u+.13;
      const px=lerp(a[0],a[2],u),py=lerp(a[1],a[3],u);
      const mx=lerp(a[0],a[2],v),my=lerp(a[1],a[3],v);
      const x2=lerp(b[0],b[2],u+.06),y2=lerp(b[1],b[3],u+.06);
      ctx.strokeStyle=lane===0?'rgba(224,198,131,.28)':'rgba(170,148,91,.25)';
      ctx.lineWidth=.69;ctx.beginPath();ctx.moveTo(px,py);ctx.quadraticCurveTo(mx,my,x2,y2);ctx.stroke();
      ctx.fillStyle='rgba(41,38,26,.28)';ctx.fillRect(mx,my+.72,.75,.75);
    }
  }
  ctx.restore();
}
window.CrocPolish339=Object.freeze({drawFrame,field,pulse,tailTexture});
})();
