/* Original hand-drawn arcade-style impact motifs, not extracted game assets. */
const Impact339=(()=>{
 'use strict';
 const tau=Math.PI*2, mix=(a,b,f)=>a+(b-a)*f;
 const theme={
   hit:['#fff8cd','#ffc759','#ec742d'],
   heavy:['#fff8e4','#ffc450','#f2522e'],
   guard:['#e9fdff','#91ddff','#3a9fcf'],
   harm:['#fff0dc','#ffa58a','#dd4735'],
   prop:['#fff9d1','#f3c984','#aa7544']
 };
 function poly(c,pts,fill){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();}
 function burst(c,fx,p){
   const key=fx.kind||({crimson:'heavy',cyan:'hit',gold:'prop'}[fx.lightKey]||'hit');
   const [core,mid,edge]=theme[key]||theme.hit;
   const t=Math.max(0,Math.min(1,1-fx.life/fx.maxLife));
   const frame=Math.min(4,Math.floor(t*5));
   const s=fx.size*(p.scale||1)*[.82,1.04,1.21,1.35,1.47][frame],count=key==='heavy'?9:key==='guard'?6:7;
   c.save();c.translate(p.sx,p.sy);c.rotate(fx.rot||0);c.globalAlpha=[1,1,.88,.56,.24][frame];c.lineJoin='bevel';
   // Uneven, offset spokes. Every edge is a crisp wedge, not a uniform star or soft glow.
   for(let i=0;i<count;i++){
     const a=i*tau/count+.13*Math.sin((i+1)*7.17);
     const v=(.66+.47*((i*13+5)%11)/11)*s, w=(i%3===0?.165:.089)*s;
     const u=frame===0?.06:frame===4?.57:.22+frame*.058;
     c.save();c.rotate(a);
     poly(c,[[v*u,-w*.55],[v*.54,-w],[v*.48,-w*.29],[v,0],[v*.52,w*.62],[v*.30,w*.75]],edge);
     if(frame<4)poly(c,[[v*(u+.03),-w*.42],[v*.59,-w*.54],[v*.87,0],[v*.45,w*.37]],mid);
     if(frame<=2)poly(c,[[v*.18,-w*.24],[v*.57,-w*.34],[v*.74,0],[v*.40,w*.14]],core);
     c.restore();
   }
   if(frame<=2){
     const b=s*(frame===2?.15:.23);
     poly(c,[[-b*.62,-b*.76],[b*.35,-b],[b*.50,-b*.23],[b,b*.26],[b*.23,b*.92],[-b*.64,b*.51],[-b,b*.03]],core);
   }
   if(frame>=1)for(let i=0;i<7;i++){
     const d=s*((i%4)*.13+.76+t*.25),a=i*tau/7+.38, x=Math.cos(a)*d,y=Math.sin(a)*d, z=Math.max(1,s*(i%2?.04:.063));
     poly(c,[[x,y-z],[x+z*1.6,y],[x,y+z*.66],[x-z*.57,y]],i%2?mid:edge);
   }
   c.restore();
 }
 return Object.freeze({burst});
})();
