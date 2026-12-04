(() => {
 'use strict';
 const frame=document.getElementById('title-frame32'), title=document.getElementById('screen-title');
 const cv=document.getElementById('title-weather339'), c=cv.getContext('2d');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const artwork=new Image();
 artwork.src=new URL('../title-wide.webp',document.currentScript.src).href;
 const duration=2.28, firstArc=2.35, cycle=8.7;
 // Individual short hits with real dark breaks. No more than two strikes in
 // any one-second window; only the localized filaments reach full intensity.
 const discharge=[[.00,.284],[.63,.266],[1.30,.307],[2.01,.285]];
 let seed=339, start=null, bootStart=null, bootDone=reduce.matches, layers=null;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const drops=Array.from({length:120},()=>({x:rnd(),y:rnd(),spd:.69+rnd()*.96,alpha:.06+rnd()*.12,len:.012+rnd()*.026,front:rnd()>.84}));
 const ease=(value,a,b)=>{
   const x=Math.max(0,Math.min(1,(value-a)/(b-a)));
   return x*x*(3-2*x);
 };
 function introStats(t){
   return {logo:ease(t,.15,.79),ren:ease(t,.69,1.41),scene:ease(t,1.03,2.15),menu:ease(t,1.63,2.26),done:t>=duration};
 }
 function stats(t){
   const elapsed=t-firstArc;
   const turn=elapsed<0?-1:Math.floor(elapsed/cycle);
   const phase=turn<0?-1:elapsed-turn*cycle;
   const strike=discharge.findIndex(([at,life])=>phase>=at&&phase<at+life);
   if(strike<0)return {phase,electric:false,envelope:0,strike:-1};
   const [at,life]=discharge[strike], age=phase-at;
   return {phase,electric:true,age,strike,id:(turn*59+103)*17+strike*299,
     skin:Math.floor(age/.044),
     envelope:ease(age,0,.048)*(1-ease(age,life*.46,life))};
 }
 function buildLayers(){
   const w=Math.min(1280,artwork.naturalWidth),h=Math.round(w*artwork.naturalHeight/artwork.naturalWidth);
   const logo=[[.393,.38],[.414,.22],[.464,.147],[.561,.079],[.615,.024],[.674,.018],[.733,.082],[.753,.137],[.819,.139],[.842,.229],[.803,.338],[.779,.445],[.817,.461],[.773,.517],[.423,.547],[.397,.485]];
   const ren=[[.158,.998],[.116,.867],[.108,.657],[.123,.460],[.151,.320],[.196,.264],[.231,.171],[.250,.078],[.284,.021],[.321,.005],[.357,.041],[.381,.097],[.383,.166],[.368,.222],[.350,.297],[.375,.351],[.406,.322],[.437,.363],[.442,.483],[.447,.643],[.429,.789],[.406,.815],[.367,.795],[.371,.890],[.405,.998]];
   function plate(points,erase=false,blur=5){
     const out=document.createElement('canvas');out.width=w;out.height=h;
     const x=out.getContext('2d');x.drawImage(artwork,0,0,w,h);
     const mask=document.createElement('canvas');mask.width=w;mask.height=h;
     const m=mask.getContext('2d');m.filter=`blur(${blur}px)`;m.fillStyle='#fff';m.beginPath();points.forEach(([x,y],i)=>i?m.lineTo(x*w,y*h):m.moveTo(x*w,y*h));m.closePath();m.fill();
     x.globalCompositeOperation=erase?'destination-out':'destination-in';x.drawImage(mask,0,0);
     return out;
   }
   // Original baked menu is withheld until its own reveal. No duplicate labels or retouched title asset.
   const mask=[[.494,.548],[.739,.548],[.709,.896],[.508,.896],[.500,.777]];
   return {shade:plate(mask,true,3),logo:plate(logo,false,4),ren:plate(ren,false,8)};
 }
 function intro(t,w,h){
   const s=introStats(t);
   c.fillStyle='#000';c.fillRect(0,0,w,h);
   const draw=(image,alpha)=>{if(alpha>.002){c.globalAlpha=alpha;c.drawImage(image,0,0,w,h);}};
   draw(layers.shade,s.scene);draw(layers.logo,s.logo);draw(layers.ren,s.ren);draw(artwork,s.menu);
   c.globalAlpha=1;
 }
 function finishBoot(){
   bootDone=true;frame.classList.remove('intro341');
 }
 function rain(t,w,h){
   for(const r of drops){
     const y=((r.y+t*r.spd)%1.17-.08)*h,x=((r.x+4-(t*r.spd*.08)%1)%1)*w;
     c.lineWidth=r.front?1.3:.72;
     c.strokeStyle=`rgba(185,210,239,${r.alpha*(r.front?1.13:.72)})`;
     c.beginPath();c.moveTo(x,y);c.lineTo(x-w*r.len*.19,y+h*r.len);c.stroke();
   }
 }
 function mixSeed(n){
   n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);
   return (n^(n>>>16))>>>0;
 }
 function shockShape(seed,skin,look){
   const rng=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
   const base=rng(mixSeed(seed)), grain=rng(mixSeed(seed+skin*1973));
   // Wrap the current along a different part of the sign on each hit; some
   // enter from the right and some cut from a high corner into a low one.
   const bands=[[.420,.315,.808,.253],[.810,.404,.456,.257],[.465,.204,.784,.420],[.761,.181,.491,.456]];
   const band=bands[look%bands.length], ox=band[0], oy=band[1]+(base()-.5)*.055;
   const tx=band[2], ty=band[3]+(base()-.5)*.05;
   const dx=tx-ox,dy=ty-oy;
   const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
   function points(a,b,n,reach){
     const out=[a], wobble=(base()-.5)*.18;
     for(let i=1;i<n;i++){
       const t=i/n;
       const h=Math.sin(t*Math.PI), noise=grain()-.5;
       out.push([clamp(a[0]+(b[0]-a[0])*t+(grain()-.5)*.019*h,.405,.827),
         clamp(a[1]+(b[1]-a[1])*t+h*(noise*reach+Math.sin(t*7.9+wobble)*reach*.28),.152,.495)]);
     }
     out.push(b);return out;
   }
   const trunk=points([ox,oy],[tx,ty],19,.097);
   const branches=[],count=3+Math.floor(grain()*4);
   for(let j=0;j<count;j++){
     const p=Math.min(trunk.length-3,3+j*2+Math.floor(grain()*3)), at=trunk[p];
     const toward=j%2?1:-1, reach=.046+grain()*.106;
     const end=[clamp(at[0]+dx*(.10+grain()*.25),.411,.823),
       clamp(at[1]+toward*reach+dy*.19,.155,.489)];
     const b=points(at,end,4+Math.floor(grain()*6),.076);
     branches.push({at:p/(trunk.length-1),body:b,thin:.56+grain()*.30});
     if(j%2===0&&grain()>.26){
       const start=b[Math.floor(b.length*.53)], tail=points(start,
         [clamp(start[0]+dx*.105,.411,.823),clamp(start[1]+toward*.063,.158,.487)],4,.040);
       branches.push({at:p/(trunk.length-1)+.125,body:tail,thin:.42});
     }
   }
   return {trunk,branches,center:[ox+dx*.56,oy+dy*.52]};
 }
 let cachedStrike='', cachedShock=null;
 function arcs(q,w,h){
   if(q.envelope<.012)return;
   const key=q.id+':'+q.skin;
   if(cachedStrike!==key){
     cachedStrike=key;cachedShock=shockShape(q.id,q.skin,q.strike);
   }
   const {trunk,branches,center}=cachedShock;
   const glow=q.envelope,grow=ease(q.age,-.012,.078), density=Math.max(.65,w/960);
   c.save();
   // Hard-clipped to the logo. Nothing on the menu or rest of the frame flashes.
   c.beginPath();c.moveTo(w*.393,h*.148);c.lineTo(w*.835,h*.127);c.lineTo(w*.821,h*.475);c.lineTo(w*.431,h*.513);c.closePath();c.clip();
   c.globalCompositeOperation='screen';
   const g=c.createRadialGradient(w*center[0],h*center[1],0,w*center[0],h*center[1],w*.105);
   g.addColorStop(0,`rgba(139,193,251,${glow*.075})`);g.addColorStop(1,'rgba(118,166,230,0)');
   c.fillStyle=g;c.fillRect(w*.39,h*.12,w*.45,h*.4);
   function draw(points,power,stroke,portion,tail){
     if(portion<=0)return;
     const stop=Math.min(points.length-1,(points.length-1)*portion);
     const iMax=Math.floor(stop);
     c.beginPath();c.moveTo(points[0][0]*w,points[0][1]*h);
     for(let i=1;i<=iMax;i++)c.lineTo(points[i][0]*w,points[i][1]*h);
     if(iMax<points.length-1){
       const p=points[iMax],n=points[iMax+1],r=stop-iMax;
       c.lineTo((p[0]+(n[0]-p[0])*r)*w,(p[1]+(n[1]-p[1])*r)*h);
     }
     c.lineJoin='round';c.lineCap='round';
     c.globalAlpha=glow*power*.34;c.strokeStyle='#52a3f8';c.lineWidth=(stroke*3.1+1.0)*density;c.stroke();
     c.globalAlpha=glow*power*.78;c.strokeStyle='#83c7ff';c.lineWidth=(stroke+1.0)*density;c.stroke();
     c.globalAlpha=glow*power;c.strokeStyle=tail?'#d6f0ff':'#edf9ff';c.lineWidth=stroke*density;c.stroke();
   }
   draw(trunk,.89,1.31,grow,false);
   for(const b of branches){
     if(grow<=b.at)continue;
     const reveal=Math.min(1,(grow-b.at)/.21);
     draw(b.body,.66,b.thin,reveal,true);
   }
   c.restore();
 }
 if(bootDone)frame.classList.remove('intro341');else frame.classList.add('intro341');
 function paint(ms){
   requestAnimationFrame(paint);
   if(!title.classList.contains('active')||document.hidden||reduce.matches||window.arcadeTitle339Enabled===false){
     if(bootStart!==null||reduce.matches||window.arcadeTitle339Enabled===false)finishBoot();
     start=null;
     if(!cv.hidden){c.clearRect(0,0,cv.width,cv.height);cv.hidden=true;}
     return;
   }
   if(bootStart===null)bootStart=ms;
   if(start===null)start=ms;
   const t=(ms-start)/1000,boot=(ms-bootStart)/1000;
   const w=Math.min(1200,Math.round(frame.clientWidth)),h=Math.min(680,Math.round(frame.clientHeight));
   if(w<1||h<1)return;
   cv.hidden=false;
   if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
   c.clearRect(0,0,w,h);
   if(!bootDone){
     if(artwork.complete&&artwork.naturalWidth&&!layers)layers=buildLayers();
     if(boot>=duration||(artwork.complete&&!artwork.naturalWidth))finishBoot();
     else{
       if(layers)intro(boot,w,h);
       else{c.fillStyle='#000';c.fillRect(0,0,w,h);}
       return;
     }
   }
   rain(t,w,h);arcs(stats(t),w,h);
 }
 window.arcadeTitle339=Object.freeze({stats,introStats,ready:()=>bootDone});
 requestAnimationFrame(paint);
})();
