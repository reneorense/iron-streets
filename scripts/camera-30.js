// Render-only camera controller. Never changes world positions, collision checks, wave locks or HUD.
function camera30(dt){
 const p=game.player;if(!p)return;
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 const living=game.enemies.filter(e=>e.hp>0&&e.state!=='dead');
 const nearby=living.filter(e=>Math.abs(e.x-p.x)<500&&Math.abs(e.y-p.y)<230);
 const story=!!game.story23||!!game.levelExit||p.state==='stageexit'||p.state==='victory';
 const fighting=!story&&(nearby.length>0||game.waveActive&&living.length>0);
 game.camCombat30=fighting?.75:Math.max(0,(game.camCombat30||0)-dt);
 const active=!story&&game.camCombat30>0;
 const boss=nearby.some(e=>e.isBoss);
 const climax=!story&&(game.camZoomHold>0||p.state==='supercombo');
 let target=active?(boss?1.39:1.32):1.18;
 if(climax)target=Math.max(target,1.43);
 const q=project3D(p.x,p.y,0);
 // Widen if opponents span the screen. All originally on-screen nearby fighters count.
 const pts=[q,...nearby.map(e=>project3D(e.x,e.y,0))].filter(a=>a.sx>-30&&a.sx<W+30);
 let lo=Math.min(...pts.map(a=>a.sx))-55,hi=Math.max(...pts.map(a=>a.sx))+55;
 target=Math.min(target,Math.max(1.18,(W-32)/Math.max(1,hi-lo)));
 const z=game.camZoom+(target-game.camZoom)*(1-Math.exp(-dt*(target>game.camZoom?3.8:2.8)));
 game.camZoom=z;game.camZoomTarget=target;
 let fx=active||climax?clamp(q.sx,145,W-145):W*.5;
 // Keep camera crop inside the scene while allowing the player to be the focal point.
 if(active||climax){
  const min=(hi*z-(W-16))/(z-1),max=(lo*z-16)/(z-1);
  if(min<=max)fx=clamp(fx,Math.max(0,min),Math.max(Math.max(0,min),Math.min(W,max)));
 }
 const fy=active||climax?clamp(q.sy-62,290,H-55):H*.78;
 const k=1-Math.exp(-dt*4.5);
 game.camFocusX+=(fx-game.camFocusX)*k;
 game.camFocusY+=(fy-game.camFocusY)*k;
}
