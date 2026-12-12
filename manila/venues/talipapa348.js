/* Stage 3's facade and playable street are separate planes. */
(() => {
 'use strict';
 const C=421, CURB=358, UNIT=.50;
 const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
 const smooth=n=>{n=clamp(n);return n*n*(3-2*n);};
 let tile,upper,paving,post;
 function surface(w,h){const a=document.createElement('canvas');a.width=w;a.height=h;return [a,a.getContext('2d')];}
 function prime(pic){
   if(tile)return;
   const w=pic.naturalWidth;
   [tile]=surface(w,C);
   tile.getContext('2d').drawImage(pic,0,0,w,C,0,0,w,C);
   let c;
   [upper,c]=surface(w,325);
   // Continue the masonry colors up beyond the awnings; the lower edge
   // samples the original top row so no hard seam appears under zoom.
   c.save();c.translate(0,325);c.scale(1,-1);c.drawImage(pic,0,0,w,21,0,0,w,46);c.restore();
   c.globalCompositeOperation='destination-over';c.fillStyle='#282a23';c.fillRect(0,0,w,325);c.globalCompositeOperation='source-over';
   const shade=c.createLinearGradient(0,0,0,325);
   shade.addColorStop(0,'#252923');shade.addColorStop(.60,'#292a22e6');shade.addColorStop(.90,'#302c21a5');shade.addColorStop(1,'#302c2100');
   c.fillStyle=shade;c.fillRect(0,0,w,325);
   for(const y of [59,130,211]){c.fillStyle='#13151038';c.fillRect(0,y,w,3);}
   [paving,c]=surface(640,166);
   c.drawImage(pic,345,430,640,166,0,0,640,166);
   [post,c]=surface(59,C);
   c.drawImage(pic,1114,0,55,C,0,0,59,C);
   const edge=c.createLinearGradient(0,0,59,0);edge.addColorStop(0,'#32281995');edge.addColorStop(.16,'#0000');edge.addColorStop(.85,'#0000');edge.addColorStop(1,'#36291d91');
   c.fillStyle=edge;c.fillRect(0,0,59,C);
 }
 function venue(pic,h){const unit=UNIT*h/540;return {width:pic.naturalWidth*unit,height:pic.naturalHeight*unit,y:CURB*h/540-C*unit,scale:pic.naturalHeight*unit/(h+8)};}
 function shutter(ctx,pic,left,top,width,height,open){
   ctx.save();ctx.beginPath();ctx.rect(left,top,width,height);ctx.clip();
   ctx.fillStyle='#342b21';ctx.fillRect(left,top,width,height);
   ctx.drawImage(pic,851,173,174,91,left,top+height*.15,width,height*.49);
   ctx.fillStyle='#1b181278';ctx.fillRect(left,top,width,height);
   ctx.fillStyle='#4c3e2e';ctx.fillRect(left,top+height*.73,width,height*.27);
   ctx.drawImage(pic,39,341,102,55,left+width*.13,top+height*.76,width*.73,height*.24);
   const shadow=ctx.createLinearGradient(0,top+height*.70,0,top+height);
   shadow.addColorStop(0,'#1b1812b0');shadow.addColorStop(1,'#1b181220');
   ctx.fillStyle=shadow;ctx.fillRect(left,top+height*.63,width,height*.37);
   const moved=height*open*.87;
   ctx.drawImage(pic,245,137,184,265,left,top-moved,width,height);
   ctx.fillStyle='#332e24';ctx.fillRect(left,top+height-moved-3,width,3);
   ctx.restore();
 }
 function bounds(ctx){const m=ctx.getTransform();return {left:-m.e/m.a,right:(ctx.canvas.width-m.e)/m.a,top:-m.f/m.d,bottom:(ctx.canvas.height-m.f)/m.d};}
 function draw(ctx,pic,g,w,h,factor){
   if(!pic?.complete||!pic.naturalWidth)return false;
   prime(pic);
   const b=bounds(ctx),v=venue(pic,h),u=v.width/pic.naturalWidth,curb=CURB*h/540;
   const off=g.cameraX*factor-85, floorOff=g.cameraX, pw=640*h/540, ph=166*h/540;
   ctx.save();
   ctx.fillStyle='#303129';ctx.fillRect(b.left-4,b.top-4,b.right-b.left+8,b.bottom-b.top+8);
   // Road texture tracks the ground, not the building parallax. Mirrored edge
   // pixels join identically; it's texture only, never a door or a sign.
   for(let j=0;j<=Math.ceil((b.bottom-curb)/ph);j++){
     for(let i=Math.floor((floorOff+b.left)/pw);i<=Math.floor((floorOff+b.right)/pw);i++){
       ctx.save();ctx.translate(i*pw-floorOff,curb+j*ph);const fx=Math.abs(i)%2,fy=j%2;
       ctx.translate(fx?pw:0,fy?ph:0);ctx.scale(fx?-1:1,fy?-1:1);
       ctx.drawImage(paving,0,0,pw+.4,ph+.4);ctx.restore();
     }
   }
   for(let i=Math.floor((off+b.left)/v.width)-1;i<=Math.floor((off+b.right)/v.width)+1;i++){
     const x=i*v.width-off;
     ctx.drawImage(upper,x,v.y-325*u,v.width+.5,325*u+.3);
     ctx.drawImage(tile,x,v.y,v.width+.5,C*u+.2);
     if(i===0)shutter(ctx,pic,x+245*u,v.y+137*u,184*u,265*u,1);
   }
   // Run a real column over every facade join. It stops *at* the curb.
   for(let i=Math.floor((off+b.left)/v.width)-1;i<=Math.floor((off+b.right)/v.width)+1;i++){
     const x=i*v.width-off,ww=59*u;
     ctx.drawImage(post,x-ww/2,v.y,ww,C*u);
   }
   const joint=ctx.createLinearGradient(0,curb-1,0,curb+18);
   joint.addColorStop(0,'#382f21a0');joint.addColorStop(.22,'#392f2350');joint.addColorStop(1,'#392f2300');
   ctx.fillStyle=joint;ctx.fillRect(b.left-4,curb-1,b.right-b.left+8,19);
   ctx.restore();return true;
 }
 function story(ctx,pic,t,W,H){
   ctx.save();ctx.fillStyle='#131a20';ctx.fillRect(0,0,W,H);
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   if(pic.complete&&pic.naturalWidth){
     const day=reduced?(t>=1.65?1:0):smooth((t-1.05)/.75);
     const open=reduced?(t>=2.2?1:0):smooth((t-1.63)/.94);
     const a=reduced?1:smooth(t/.22),x=0,y=45,dw=W,dh=H-128,sx=120,sy=8,sw=770,sh=406;
     ctx.globalAlpha=a;ctx.save();ctx.beginPath();ctx.rect(x,y,dw,dh);ctx.clip();
     // The same green shutter appears before and after the night-to-dawn cut.
     const fx=(q)=>x+(q-sx)*dw/sw,fy=(q)=>y+(q-sy)*dh/sh;
     ctx.filter='brightness('+(0.41+day*.59)+') saturate('+(0.58+day*.42)+')';
     ctx.drawImage(pic,sx,sy,sw,sh,x,y,dw,dh);
     if(open>0){
       shutter(ctx,pic,fx(245),fy(137),fx(429)-fx(245),fy(402)-fy(137),open);
     }
     ctx.filter='none';
     const grade=ctx.createLinearGradient(0,y,0,y+dh);grade.addColorStop(0,'#0f202e38');grade.addColorStop(.57,'#17273600');grade.addColorStop(1,'#10131578');
     ctx.fillStyle=grade;ctx.fillRect(x,y,dw,dh);ctx.restore();ctx.globalAlpha=1;
   }
   ctx.textAlign='left';ctx.fillStyle='#d7b478';ctx.font='bold 16px sans-serif';ctx.fillText(t<1.63?'02  /  MARKET SERVICE ALLEY':'03  /  TALIPAPA MEAT SHOP',34,28);
   ctx.fillStyle='#f4ebdb';ctx.font='bold 24px sans-serif';ctx.fillText(t<1.63?'Behind the market, before dawn.':'The same shutter. Morning trade.',34,H-43);
   if(t>2.95){ctx.fillStyle='rgba(0,0,0,'+clamp((t-2.95)/.40)+')';ctx.fillRect(0,0,W,H);}
   ctx.restore();
 }
 window.Talipapa348=Object.freeze({draw,venue,story,offset:85,curb:CURB,bridgeSeconds:3.35});
})();
