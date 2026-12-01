// Existing game action IDs and handlers are preserved; only title navigation is new.
(function(){
 const screen=document.getElementById('screen-title'),frame=document.getElementById('title-frame32');
 const video=document.getElementById('living-video321'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 video.muted=true;video.defaultMuted=true;
 function fit32(){if(!screen.clientWidth||!screen.clientHeight)return;const w=Math.min(screen.clientWidth,screen.clientHeight*16/9),h=w*9/16;frame.style.width=w+'px';frame.style.height=h+'px';video.style.width=w*1.25+'px';video.style.height=h+'px';}
 function syncLiving321(){if(screen.classList.contains('active')&&!document.hidden&&!reduce.matches){video.hidden=false;video.play().catch(()=>{video.hidden=true;});}else{video.pause();video.hidden=true;}}
 new MutationObserver(syncLiving321).observe(screen,{attributes:true,attributeFilter:['class']});
 document.addEventListener('visibilitychange',syncLiving321);reduce.addEventListener('change',syncLiving321);
 video.addEventListener('error',()=>{video.hidden=true;});syncLiving321();
 new ResizeObserver(fit32).observe(screen);fit32();
 document.getElementById('btn-options32').addEventListener('click',()=>showScreen('screen-options32'));
 document.getElementById('btn-credits32').addEventListener('click',()=>showScreen('screen-credits32'));
 document.getElementById('btn-exit32').addEventListener('click',()=>{document.getElementById('exit-notice32').textContent='';showScreen('screen-exit32');});
 document.getElementById('btn-confirm-exit32').addEventListener('click',async()=>{
  try{const app=window.Capacitor?.Plugins?.App;if(window.Capacitor?.isNativePlatform?.()&&app?.exitApp){await app.exitApp();return;}}catch(e){console.warn('Native exit unavailable',e);}
  document.getElementById('exit-notice32').textContent='Close this browser tab to exit.';
 });
})();
