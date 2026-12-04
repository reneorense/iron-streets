/* World-space scenery calibration. One uniform source ratio per picture, one
   floor contact line per stage. Camera never changes either one. */
(() => {
 'use strict';
 // Scale multipliers compare adjacent human-use fixtures to Ren, not upper
 // stories, shipping cranes, warehouse roofs, or city skyline.
 const data=Object.freeze({
  1:{facade:1.12},2:{facade:.98},3:{scale:.78,seam:.676},
  4:{facade:1.24},5:{scale:.95,seam:.738},6:{scale:.94,seam:.586},
  7:{facade:1.28},8:{scale:.98,seam:.617},9:{scale:.98,seam:.718},
  10:{scale:1,seam:.560},11:{scale:1,seam:.588},
  12:{scale:.76,seam:.577},13:{scale:1,seam:.685},
  14:{scale:1,seam:.560},15:{scale:1,seam:.652},16:{scale:1,seam:.619}
 });
 Object.values(data).forEach(Object.freeze);
 function venue(img,id,h){
   const k=data[id]||{}, scale=k.scale||1, H=h+8;
   const height=H*scale,width=height*img.naturalWidth/img.naturalHeight;
   const y=-5+(H-height)*(k.seam||.63);
   return {width,height,y,scale};
 }
 function draw(ctx,img,id,cameraX,w,h,factor,options={}){
   if(!img?.complete||!img.naturalWidth)return false;
   const {width,height,y}=venue(img,id,h);
   const offset=cameraX*factor,mirror=options.mirror!==false;
   ctx.save();
   ctx.fillStyle=options.bg||'#151720';ctx.fillRect(-3*w,-h,7*w,3*h);
   ctx.fillStyle=options.ground||'#2b292a';ctx.fillRect(-3*w,h*.75,7*w,2*h);
   const sy=img.naturalHeight/height;
   // Carry the edge material into overscan at the same scale. This is a
   // separate decorative band: the original stage image stays untouched.
   const m=ctx.getTransform();
   const leftView=(-m.e)/Math.max(.01,m.a),rightView=(ctx.canvas.width-m.e)/Math.max(.01,m.a);
   const firstY=(-m.f)/Math.max(.01,m.d),lastY=(ctx.canvas.height-m.f)/Math.max(.01,m.d);
   const top=Math.min(105,Math.max(0,y-firstY+2)),bot=Math.min(105,Math.max(0,lastY-y-height+2));
   for(let i=Math.floor((offset+leftView)/width)-1;i<=Math.floor((offset+rightView)/width)+1;i++){
     const flip=mirror&&Math.abs(i)%2===1,left=i*width-offset;
     ctx.save();ctx.translate(left+(flip?width:0),y);
     if(flip)ctx.scale(-1,1);
     ctx.drawImage(img,0,0,width+.30,height);
     if(top>0){
       ctx.save();ctx.scale(1,-1);
       ctx.drawImage(img,0,0,img.naturalWidth,top*sy,0,0,width+.30,top);
       ctx.restore();
     }
     if(bot>0){
       ctx.save();ctx.translate(0,height*2);ctx.scale(1,-1);
       ctx.drawImage(img,0,img.naturalHeight-bot*sy,img.naturalWidth,bot*sy,0,height-bot,width+.30,bot);
       ctx.restore();
     }
     ctx.restore();
   }
   // Top extension is mostly outside the playable view. Soft ambient shade
   // disguises the repeated ceiling/awning grain without moving the source.
   if(y>0){
     const topShade=ctx.createLinearGradient(0,y-72,0,y+10);
     topShade.addColorStop(0,'#131519e8');topShade.addColorStop(.62,'#14161b82');
     topShade.addColorStop(1,'#14161b00');
     ctx.fillStyle=topShade;ctx.fillRect(-2*w,y-72,5*w,82);
   }
   ctx.restore();return true;
 }
 window.ManilaScenery342=Object.freeze({data,venue,draw,facade:id=>data[id]?.facade??1});
})();
