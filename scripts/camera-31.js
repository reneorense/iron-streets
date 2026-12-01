// 3.1: persistent encounter framing, independent of momentary hit zoom.
const CAMERA31={walk:1.10,fight:1.43,boss:1.53,climax:1.56};
function camera31(dt){
 const p=game.player;if(!p)return;
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const live=game.enemies.filter(e=>e.hp>0&&e.state!=='dead');
 const story=!!game.story23||p.state==='stageexit'||p.state==='victory'||p.state==='defeat';
 const near=live.filter(e=>Math.abs(e.x-p.x)<420&&Math.abs(e.y-p.y)<180);
 const encounter=!story&&(near.length>0||(game.waveActive&&live.length>0));
 game.camCombat31=encounter?.65:Math.max(0,(game.camCombat31||0)-dt);
 const fight=!story&&game.camCombat31>0;
 const boss=fight&&live.some(e=>e.isBoss);
 const climax=!story&&(game.camZoomHold>0||p.state==='supercombo');
 const target=climax?CAMERA31.climax:boss?CAMERA31.boss:fight?CAMERA31.fight:CAMERA31.walk;
 const q=project3D(p.x,p.y,0);
 const z=game.camZoom+(target-game.camZoom)*(1-Math.exp(-dt*(target>game.camZoom?4:2.6)));
 game.camZoom=z;game.camZoomTarget=target;
 // Keep the hero centered where the existing scene permits. Favor nearby threats, not the entire wave.
 let fx=W*.5,fy=H*.78;
 if(fight||climax){
   const close=near.filter(e=>Math.abs(e.x-p.x)<240).map(e=>project3D(e.x,e.y,0));
   const left=Math.min(q.sx,...close.map(a=>a.sx))-75,right=Math.max(q.sx,...close.map(a=>a.sx))+75;
   const center=(left+right)*.5;
   const desired=clamp(q.sx*.65+center*.35,W*.34,W*.66);
   fx=clamp((q.sx*z-desired)/(z-1),0,W);
   const min=(right*z-(W-20))/(z-1),max=(left*z-20)/(z-1);
   if(min<=max&&min<=W&&max>=0)fx=clamp(fx,Math.max(0,min),Math.min(W,max));
   fy=clamp(q.sy-35,H*.55,H*.92);
 }
 const k=1-Math.exp(-dt*5);
 game.camFocusX+=(fx-game.camFocusX)*k;game.camFocusY+=(fy-game.camFocusY)*k;
}
function backing31(){
 const high=save.quality!=='low';
 const rect=canvas.getBoundingClientRect();
 const scale=high?Math.min(1.5,Math.max(1,Math.max(rect.width/W,rect.height/H)*(window.devicePixelRatio||1))):1;
 const w=Math.round(W*scale),h=Math.round(H*scale);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
 ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
}
