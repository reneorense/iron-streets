function install440({save,STYLES,FIGHTER_IDS363,game,audio,persistSave,showScreen,syncSettingsUI,getAttackSpec,auto}){
 const $=id=>document.getElementById(id),title=$('screen-title'),frame=$('title-frame32'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const active=x=>x.classList.contains('active');
 const menu=document.createElement('nav');
 menu.id='menu440';frame.append(menu);
 let replay=document.createElement('button');replay.id='btn-replay441';replay.innerHTML='Reset Game <small>Replay intro</small>';
 ['manila-campaign','options32','high-scores','credits32','replay441','exit32'].forEach((id,i)=>{
 let b=i===4?replay:$('btn-'+id);menu.append(b);b.className='choice440';b.style.animationDelay=i*45+'ms';if(i===5)b.textContent='Exit Game';
 });
 $('screen-scores').querySelector('[data-back]').dataset.back='screen-title';
 for(let id of ['btn-test-modes338','btn-fighters360','screen-test-modes338','screen-manila','screen-reborn'])$(id).remove();
 function fit(){let w=Math.min(title.clientWidth,title.clientHeight*16/9);frame.style.setProperty('--fw',w+'px');frame.style.setProperty('--fh',w*9/16+'px')}
 new ResizeObserver(fit).observe(title);fit();
 frame.insertAdjacentHTML('afterbegin','<video playsinline muted loop id="loop440" preload="auto"></video><video playsinline id="intro440" preload="auto"></video><button id="skip440">Skip intro ›</button>');
 const intro=$('intro440'),loop=$('loop440'),skip=$('skip440');loop.muted=true;
 let opening=false,serial=0,generation=0,watchdog;
 const visible=()=>active(title)&&!document.hidden;
 const playLoop=()=>{if(visible()&&loop.paused)loop.play().catch(()=>{})};
 function finish(){
 if(!opening)return;
 clearTimeout(watchdog);opening=false;intro.pause();playLoop();frame.classList.remove('opening440');window.theme440();
 }
 function sync(){
 clearTimeout(watchdog);
 if(!visible()){intro.pause();loop.pause();return}
 fit();if(!opening){playLoop();return}
 const token=generation;
 intro.volume=audio.muted?0:save.sfxVol;
 intro.play().catch(()=>{if(!opening||!visible()||generation!==token)return;intro.muted=true;intro.play().catch(()=>{if(generation===token&&visible())finish()})});
 const tick=()=>{let time=intro.currentTime;watchdog=setTimeout(()=>{if(token!==generation||!visible()||!opening)return;if(intro.currentTime===time)finish();else tick()},4200)};
 tick();
 }
 function roll(){
 if(opening)return;
 generation++;opening=true;
 const name=Math.random()<.5?'ren':'orion',src='cinema/'+name;
 frame.classList.add('opening440');window.theme440();loop.pause();intro.muted=false;
 frame.style.backgroundImage='url('+src+'.jpg)';
 loop.poster=src+'.jpg';loop.src=src+'-loop.mp4';intro.src=src+'-intro.mp4';sync();
 }
 replay.onclick=roll;skip.onclick=finish;intro.onclick=finish;intro.onended=finish;intro.onerror=()=>{if(intro.error)finish()};
 intro.ontimeupdate=()=>{if(opening&&intro.currentTime>intro.duration-.26)playLoop()};
 new MutationObserver(sync).observe(title,{attributes:true,attributeFilter:['class']});
 document.addEventListener('visibilitychange',sync);
 document.addEventListener('keydown',e=>{if(opening&&['Escape','Enter',' '].includes(e.key)){e.preventDefault();finish()}});
 roll();
 const panel=$('screen-settings').querySelector('.panel'),header=panel.firstElementChild;
 const audioPage=document.createElement('div');audioPage.className='screen';audioPage.id='audio440';
 audioPage.innerHTML='<div class="panel"><div class="panel-header"><div class="panel-title">Audio</div><button class="btn small">← Back</button></div></div>';title.after(audioPage);
 audioPage.querySelector('button').onclick=()=>showScreen('screen-options32');
 for(const id of ['bgm','sfx','voice']){
 let r=$('rng-'+id);r.setAttribute('aria-label',r.parentNode.innerText);audioPage.firstChild.append(r.closest('.setting-row'));
 }
 $('btn-settings').insertAdjacentHTML('beforebegin','<button class="btn" id="sound440">Audio</button>');
 $('sound440').onclick=()=>{syncSettingsUI();showScreen('audio440')};
 header.querySelectorAll('section').forEach(x=>x.remove());
 for(let n of [...panel.children])if(n!==header)n.hidden=true;
 panel.classList.remove('depth-settings');
 panel.insertAdjacentHTML('beforeend','<section id="quality440"><h3>Graphics quality</h3><button class="btn">Standard<small>Original visuals · Lower battery use</small></button><button class="btn">High<small>Sharper rendering · Enhanced lighting and shadows</small></button></section>');
 function quality(high){save.neonHigh=high;save.quality='high';persistSave();$('quality440').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(!!i===high)))}
 $('quality440').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>quality(!!i));quality(!!save.neonHigh);
 const grid=$('char-grid'),screen=$('screen-char');
 function showcase440(){
 const token=++serial;
 let chosen=-1,start=0;
 grid.replaceChildren();
 const views=FIGHTER_IDS363.map((idx,i)=>{
 let card=document.createElement('button'),o=STYLES[idx].id==='orion';
 card.className='fighter440 '+(o?'orion':'ren');
 card.innerHTML='<canvas width="540" height="350"></canvas><div class="portrait441"></div><div class="name441"><b>'+(o?'ORION':'REN')+'</b><small>'+(o?'Planet barrage':'Four-hit combo')+'</small></div><span>Selected</span>';
 grid.append(card);
 card.onclick=()=>{
 save.selectedStyle=idx;persistSave();chosen=i;start=performance.now();mark();
 for(const v of views)v.card.classList.remove('preview');
 void card.offsetWidth;card.classList.add('preview');
 audio.sfx(o?'f410_orbit':'f410_ignite',480);
 requestAnimationFrame(draw)
 };
 return {idx,o,card,c:card.firstChild.getContext('2d'),actor:{state:'idle',style:STYLES[idx],facing:1,x:0,y:0,z:0,stateTimer:0,animTime:0,orion360:{idle:0}}}
 });
 function mark(){for(const v of views)v.card.setAttribute('aria-pressed',String(save.selectedStyle===v.idx));$('char-desc').textContent='Tap a fighter to select and preview'}
 mark();
 let last=-1;
 function draw(ms){
 if(!active(screen)||token!==serial||chosen<0||last===ms)return;
 last=ms;
 const {card,c,o,actor:p}=views[chosen],time=(ms-start)/1000,t=Math.max(0,time-.4);
 if(time>2.42){card.classList.remove('preview');chosen=-1;return}
 p.animTime=time;
 c.clearRect(0,0,540,350);c.save();c.translate(o?226:215,289);c.scale(1.91,1.91);
 c.fillStyle='#020712ac';c.beginPath();c.ellipse(0,0,62,7,0,0,7);c.fill();
 if(o){
 const project=(x,y,z)=>({sx:x,sy:y-z,scale:1});
 p.state='supercombo';p.superTime=t*2.1;
 Orion360.effects(c,{},p,project,false,true);
 p.state=t<1.49?'orionToss':'idle';p.orion360.elapsed=t%.16;
 Orion360.draw(c,p,project(0,0,0),{attackSpec:getAttackSpec,aspect:1});
 let shots=[];for(let j=0;j<9;j++){let age=t-.075-.16*j;if(age>0&&age<.52)shots.push({x:34+age*370,y:0,z:66+Math.sin(j*2.4)*age*98,vx:370,c:j%8,age})}
 Orion360.effects(c,{orionShots:shots},p,project,true);
 }else{
 let u=t*.73,j=0;
 while(j<auto.length&&u>=auto[j].dur)u-=auto[j++].dur;
 p.state=j<auto.length?'autocombo':'idle';p.autoComboStep=j;p.autoComboElapsed=u;
 c.translate(23*Math.min(1,t),0);
 Ren338.draw(c,p,{auto,attackSpec:getAttackSpec,reflection:false});
 if(auto[j]){
 const d=u-auto[j].impact;
 if(d>=0&&d<.11){
 c.globalAlpha=1-d/.11;c.lineWidth=2;c.strokeStyle='#ffbd54';c.shadowBlur=8;c.shadowColor='#ff7600';
 c.translate([67,86,88,48][j],[-93,-65,-79,-122][j]);
 for(let k=0;k<9;k++){let a=(k-4)*.42,r=9+((k*7)%11)+d*125;c.beginPath();c.moveTo(4*Math.cos(a),4*Math.sin(a));c.lineTo(r*Math.cos(a),r*Math.sin(a));c.stroke()}
 }}
 }
 c.restore();requestAnimationFrame(draw)
 }
 }
 return {showcase440}
}
