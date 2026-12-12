/* Four work poses for fixed stalls, composited behind their existing wood and produce. */
(()=>{
 'use strict';
 const pref=window.matchMedia('(prefers-reduced-motion: reduce)');
 const poses=[0,1,3,2];
 const anchors={
  // Coordinates on the unchanged source venue plates. Lower mask re-stamps
  // the actual foreground counter outline, so produce always stays in front.
  3:[
   {x:684,foot:392,h:156,who:'woman',face:1,phase:0,style:'brick',mask:[[634,299],[669,297],[679,279],[696,271],[744,274],[751,292],[760,299]]},
   {x:918,foot:388,h:156,who:'man',face:-1,phase:2,style:'green',mask:[[858,293],[870,273],[897,267],[912,272],[934,285],[949,262],[973,261],[990,267],[1001,288],[1008,300]]},
  ],
  5:[
   {x:158,foot:397,h:137,who:'man',face:1,phase:1,style:'green',mask:[[111,343],[124,337],[145,331],[154,333],[170,325],[190,326],[204,334],[222,337]]},
   {x:506,foot:404,h:128,who:'woman',face:-1,phase:3,style:'brick',mask:[[452,350],[469,338],[493,334],[520,340],[533,345],[542,340],[557,342],[570,344]]},
   {x:936,foot:401,h:132,who:'man',face:1,phase:0,style:'blue',mask:[[880,348],[895,338],[909,337],[919,333],[942,334],[958,339],[972,336],[990,331]]}
  ]
 };
 const palettes={
  brick:{shadow:'#542924',light:'#ad6a52',bib:'#ba8d6b'},
  green:{shadow:'#2f4436',light:'#647b64',bib:'#7b897d'},
  blue:{shadow:'#263d4e',light:'#59798a',bib:'#758996'},
 };
 const textures=new Map();
 function getFrame(life,db,who,variant,index){
   const key=[who,variant,index].join('/');
   if(textures.has(key))return textures.get(key);
   const frame=db[who].frames[index], [sx,sy,fw,fh,ax,ay]=frame;
   const tmp=document.createElement('canvas');tmp.width=fw;tmp.height=fh;const c=tmp.getContext('2d');
   c.drawImage(life,sx,sy,fw,fh,0,0,fw,fh);
   // Local shirt/apron treatment; existing realistic faces, arm and hand art remains intact.
   const p=palettes[variant],center=ax+(who==='woman'?-2:0),shirt=who==='woman'?29:25;
   c.globalCompositeOperation='source-atop';
   const hue=c.createLinearGradient(center-10,shirt,center+12,shirt+60);hue.addColorStop(0,p.shadow);hue.addColorStop(.72,p.light);hue.addColorStop(1,p.shadow);
   c.globalAlpha=.29;c.fillStyle=hue;c.beginPath();c.moveTo(center-15,shirt+2);c.quadraticCurveTo(center,shirt-6,center+15,shirt+8);
   c.lineTo(center+16,shirt+45);c.lineTo(center-15,shirt+50);c.closePath();c.fill();
   c.globalAlpha=.42;c.strokeStyle=p.bib;c.lineWidth=1.6;c.beginPath();c.moveTo(center+(index===1?-6:6),shirt+1);c.lineTo(center+(index===1?-12:11),shirt+24);c.stroke();
   c.globalAlpha=.25;c.fillStyle=p.bib;c.beginPath();c.moveTo(center-8,shirt+24);c.lineTo(center+12,shirt+24);c.lineTo(center+13,shirt+60);c.lineTo(center-9,shirt+58);c.closePath();c.fill();
   const out={img:tmp,fw,fh,ax,ay};textures.set(key,out);return out;
 }
 function draw(c,g,w,h,factor,id,pic,life,db){
   if(!pic.complete||!pic.naturalWidth||!life.complete||!life.naturalWidth||!g.player||!['playing','paused'].includes(g.state))return 0;
   const slots=anchors[id];if(!slots||!db?.man?.frames||!db?.woman?.frames)return 0;
   const venue=id===3?Talipapa348.venue(pic,h):ManilaScenery342.venue(pic,id,h),sw=pic.naturalWidth,sh=pic.naturalHeight;
   const unit=venue.width/sw,off=g.cameraX*factor-(id===3?Talipapa348.offset:0),m=c.getTransform();
   const left=(-m.e)/Math.max(.01,m.a)-14,right=(c.canvas.width-m.e)/Math.max(.01,m.a)+14;
   const reduced=pref.matches;let n=0;
   for(let t=Math.floor((off+left)/venue.width);t<=Math.floor((off+right)/venue.width);t++){
    const flip=id===5&&Math.abs(t)%2===1,root=t*venue.width-off;
    for(const s of slots){
     const x=root+(flip?sw-s.x:s.x)*unit;
     if(x<left-62||x>right+62)continue;
     const i=reduced?0:poses[((Math.floor((g.time||0)/.55)+s.phase+(t%4)+4)%4+4)%4];
     const f=getFrame(life,db,s.who,s.style,i),k=s.h/db[s.who].baseH;
     const shift=reduced?0:[0,1.8,3.6,-1.0][i];
     c.save();c.translate(root+(flip?venue.width:0),venue.y);c.scale(flip?-unit:unit,unit);
     // Tint by unlit stall depth, not by the outdoor character treatment.
     c.save();
     const xmin=s.mask[0][0],xmax=s.mask.at(-1)[0],front=Math.min(...s.mask.map(p=>p[1]));
     c.beginPath();c.rect(xmin,s.foot-s.h-9,xmax-xmin,s.h+12);c.clip();
     c.translate(s.x+shift,s.foot);c.scale(s.face,1);
     c.filter=id===3?'brightness(.88) saturate(.83)':'brightness(.96) saturate(.89)';c.globalAlpha=.97;
     c.drawImage(f.img,-f.ax*k,-f.ay*k,f.fw*k,f.fh*k);c.restore();
     c.save();c.beginPath();c.moveTo(...s.mask[0]);for(const p of s.mask.slice(1))c.lineTo(...p);
     c.lineTo(s.mask.at(-1)[0],s.foot+5);c.lineTo(s.mask[0][0],s.foot+5);c.closePath();
     c.clip();
     const roi=[xmin,front,xmax-xmin,s.foot+5-front];c.drawImage(pic,...roi,...roi);c.restore();
     c.restore();n++;
    }
   }
   return n;
 }
 window.ManilaStallLife346=Object.freeze({draw});
})();
