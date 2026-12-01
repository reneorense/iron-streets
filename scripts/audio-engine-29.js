// Audio29: decoded Ogg loops and one-shots; no runtime oscillator music.
class ArcadeAudio {
 constructor(){this.ctx=null;this.muted=false;this.currentTrack=null;this.active=null;this.pending=0;this.cache=new Map();this.fxCache=new Map();this.lastMix=[];this.lastFX=new Map();this.voices=0;this.duck=0;this.lastEnemyStep=-Infinity;this.paused=false;this.errors=[];}
 init(){
   if(!this.ctx){
     const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
     this.ctx=new AC();
     this.music=this.ctx.createGain();this.effects=this.ctx.createGain();this.character=this.ctx.createGain();
     const comp=this.ctx.createDynamicsCompressor();comp.threshold.value=-8;comp.knee.value=12;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.13;
     for(const bus of [this.music,this.effects,this.character])bus.connect(comp);comp.connect(this.ctx.destination);
     this.sync();
     for(const [name,clips] of Object.entries(AUDIO29.fx))for(let i=0;i<clips.length;i++)this.sample(name,i).catch(()=>{});
   }
   if(!document.hidden&&this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
 }
 decode(b64){const str=atob(b64),a=new Uint8Array(str.length);for(let i=0;i<str.length;i++)a[i]=str.charCodeAt(i);return this.ctx.decodeAudioData(a.buffer);}
 sample(name,i){const k=name+':'+i;if(!this.fxCache.has(k)){const p=this.decode(AUDIO29.fx[name][i]).catch(e=>{this.fxCache.delete(k);this.errors.push(k);throw e;});this.fxCache.set(k,p);}return this.fxCache.get(k);}
 track(key){if(!this.cache.has(key)){const p=this.decode(AUDIO29.music[key]).catch(e=>{this.cache.delete(key);this.errors.push(key);throw e;});this.cache.set(key,p);}return this.cache.get(key);}
 sync(){
   if(!this.ctx)return;
   const playing=game.state==='playing'&&!document.hidden;
   const t=this.ctx.currentTime,duck=t<this.duck?.35:1;
   const vals=[this.muted||!playing?0:(save.bgmVol??.65)*.60*duck,this.muted||document.hidden?0:(save.sfxVol??.8)*.84,this.muted||document.hidden?0:(save.voiceVol??.75)*.50];
   [this.music,this.effects,this.character].forEach((b,i)=>{if(vals[i]!==this.lastMix[i])b.gain.setTargetAtTime(vals[i],t,.045);});
   this.lastMix=vals;
   if(this.active&&playing!==!this.paused){
     this.paused=!playing;
     if(this.paused&&this.ctx.state==='running')this.ctx.suspend().catch(()=>{});
     else if(playing&&this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
   }
 }
 sfx(name,x=480){
   if(this.muted||document.hidden)return;
   const clips=AUDIO29.fx[name];if(!clips)return;
   this.init();if(!this.ctx)return;this.sync();
   const voice=name==='grunt';if((voice?(save.voiceVol??.75):save.sfxVol)<=.005)return;
   const now=this.ctx.currentTime,prev=this.lastFX.get(name)??-Infinity;
   if(now-prev<(name==='footstep'?.075:.022)||this.voices>=18)return;
   this.lastFX.set(name,now);
   if(['victory','boss','gameover'].includes(name))this.duck=now+(name==='victory'?1.5:1.0);
   let i=Math.floor(Math.random()*clips.length);
   if(clips.length>1&&i===this.lastVariant?.[name])i=(i+1)%clips.length;
   (this.lastVariant??={})[name]=i;
   this.sample(name,i).then(buf=>{
     if(this.muted||document.hidden||this.voices>=18)return;
     const src=this.ctx.createBufferSource(),g=this.ctx.createGain();src.buffer=buf;
     src.playbackRate.value=.96+Math.random()*.08;
     g.gain.value=name==='footstep'?.22:['punch','kick','jump'].includes(name)?.64:.85;
     src.connect(g);let pan=null;
     if(this.ctx.createStereoPanner){pan=this.ctx.createStereoPanner();pan.pan.value=Math.max(-.8,Math.min(.8,(x-480)/600));g.connect(pan);pan.connect(voice?this.character:this.effects);}
     else g.connect(voice?this.character:this.effects);
     this.voices++;src.onended=()=>{this.voices--;src.disconnect();g.disconnect();if(pan)pan.disconnect();};
     src.start();
   }).catch(()=>{});
 }
 footstep(a){
   if(!this.ctx||game.state!=='playing')return;
   const x=a.x-game.cameraX;
   if(a!==game.player){if(x<0||x>960||this.ctx.currentTime-this.lastEnemyStep<.23)return;this.lastEnemyStep=this.ctx.currentTime;}
   this.sfx('footstep',x);
 }
 startBgm(key,force=false){
   if(!AUDIO29.music[key])return;
   this.init();if(!this.ctx)return;
   if(!force&&this.currentTrack===key)return;
   this.currentTrack=key;const seq=++this.pending;
   this.track(key).then(buf=>{
     if(seq!==this.pending||this.currentTrack!==key)return;
     const t=this.ctx.currentTime,old=this.active,src=this.ctx.createBufferSource(),gain=this.ctx.createGain();
     src.buffer=buf;src.loop=true;gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(1,t+.55);
     src.connect(gain);gain.connect(this.music);src.onended=()=>{src.disconnect();gain.disconnect();};src.start(t);
     this.active={src,gain,key};
     if(old)this.fade(old,t,.55);
     for(const k of this.cache.keys())if(k!==key)this.cache.delete(k);
     this.paused=game.state!=='playing'||document.hidden;this.sync();
   }).catch(()=>{if(seq===this.pending)this.currentTrack=null;});
 }
 fade(a,t,d){a.gain.gain.cancelScheduledValues(t);a.gain.gain.setTargetAtTime(0,t,d/5);try{a.src.stop(t+d);}catch(_){}}
 stopBgm(){++this.pending;this.currentTrack=null;this.cache.clear();if(this.active){this.fade(this.active,this.ctx.currentTime,.25);this.active=null;}}
}
const audio = new ArcadeAudio();
