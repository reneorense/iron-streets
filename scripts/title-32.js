// Existing game action IDs and handlers are preserved; only title navigation is new.
(function(){
 const screen=document.getElementById('screen-title'),frame=document.getElementById('title-frame32');
 function fit32(){if(!screen.clientWidth||!screen.clientHeight)return;const w=Math.min(screen.clientWidth,screen.clientHeight*16/9);frame.style.width=w+'px';frame.style.height=w*9/16+'px';}
 new ResizeObserver(fit32).observe(screen);fit32();
 document.getElementById('btn-options32').addEventListener('click',()=>showScreen('screen-options32'));
 document.getElementById('btn-credits32').addEventListener('click',()=>showScreen('screen-credits32'));
 document.getElementById('btn-exit32').addEventListener('click',()=>{document.getElementById('exit-notice32').textContent='';showScreen('screen-exit32');});
 document.getElementById('btn-confirm-exit32').addEventListener('click',async()=>{
  try{const app=window.Capacitor?.Plugins?.App;if(window.Capacitor?.isNativePlatform?.()&&app?.exitApp){await app.exitApp();return;}}catch(e){console.warn('Native exit unavailable',e);}
  document.getElementById('exit-notice32').textContent='Close this browser tab to exit.';
 });
})();
