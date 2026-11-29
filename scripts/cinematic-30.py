"""3.0 cinematic presentation and licensed Foley integration. Runs after 2.9."""
import base64,io,json,re,subprocess,urllib.request,zipfile,hashlib
from pathlib import Path
from PIL import Image,ImageOps,ImageEnhance,ImageFilter
import numpy as np

p=Path('index.html')
s=p.read_text(encoding='utf-8')
assert '2.9 — Arcade Sound Revolution' in s
def rep(a,b,count=1):
 global s
 assert s.count(a)==count,(a[:100],s.count(a),count)
 s=s.replace(a,b)
rep('2.9 — Arcade Sound Revolution','3.0 — Cinematic Edition')
# Retain original stage music data exactly. Replace only the effects dictionary.
pos=s.index('const AUDIO29=')+len('const AUDIO29=')
bank,end=json.JSONDecoder().raw_decode(s[pos:])
music_before=hashlib.sha256(json.dumps(bank['music'],sort_keys=True).encode()).hexdigest()
# Use pinned CC0 individual source files instead of a website ZIP download.
from concurrent.futures import ThreadPoolExecutor
import time
manifest=json.loads(Path('scripts/foley-30-manifest.json').read_text())
def fetch(entry):
 name=entry['name'];size=entry['size'];expected=entry['sha']
 for attempt in range(3):
  try:
   req=urllib.request.Request(entry['url'],headers={'User-Agent':'IronStreetsBuild/3.0','Accept':'application/octet-stream'})
   with urllib.request.urlopen(req,timeout=30) as r:data=r.read(size+1)
   digest=hashlib.sha1(f'blob {len(data)}\0'.encode()+data).hexdigest()
   assert len(data)==size and digest==expected, f'Asset integrity mismatch: {name}'
   assert data[:4] in (b'OggS',b'RIFF'), f'Unexpected audio format: {name}'
   return name,data
  except Exception as exc:
   if attempt==2:raise RuntimeError(f'Failed verified audio download: {name}') from exc
   time.sleep(attempt+1)
def load_pack(key):
 with ThreadPoolExecutor(max_workers=5) as pool:out=dict(pool.map(fetch,manifest[key]))
 print(f'Verified {len(out)} pinned {key} files',flush=True)
 return out
impact=load_pack('impact')
voice=load_pack('voice')
def select(prefix):
 a=[impact[n] for n in sorted(impact) if Path(n).name.lower().startswith(prefix.lower())]
 assert len(a)>=4,(prefix,list(impact)[:8])
 return a[:5]
def decode(data):
 x=subprocess.run(['ffmpeg','-v','error','-i','pipe:0','-t','4','-ac','1','-ar','32000','-f','f32le','pipe:1'],input=data,stdout=subprocess.PIPE,check=True).stdout
 return np.frombuffer(x,dtype='<f4').copy()
def encode(x):
 x=np.asarray(x,dtype=np.float32)
 if len(x)<320:x=np.pad(x,(0,320-len(x)))
 x=x/(max(.001,np.max(np.abs(x))))*.85
 x[-min(240,len(x)):]*=np.linspace(1,0,min(240,len(x)))
 b=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar','32000','-ac','1','-i','pipe:0','-c:a','libvorbis','-b:a','64k','-f','ogg','pipe:1'],input=x.astype('<f4').tobytes(),stdout=subprocess.PIPE,check=True).stdout
 return base64.b64encode(b).decode()
def mix(a,b,delay=.025,vol=.4):
 n=round(delay*32000);c=np.zeros(max(len(a),len(b)+n),np.float32);c[:len(a)]+=a;c[n:n+len(b)]+=b*vol;return np.tanh(c*1.2)
def bass(a,amount=.3,f=54):
 t=np.arange(len(a))/32000
 return np.tanh(a+amount*np.sin(2*np.pi*f*t)*np.exp(-t*23)*np.minimum(1,t*800))
fx=bank['fx']
punch=select('impactPunch_medium');heavy=select('impactPunch_heavy')
wood=select('impactWood_heavy');metal=select('impactMetal_heavy')
concrete=select('footstep_concrete');woodstep=select('footstep_wood')
for k,arr in [('hit',punch),('heavy',heavy),('block',metal),('pipe_hit',metal),('bat_hit',wood),('blade_hit',metal),('crate',wood),('shatter',metal),('collapse',heavy),('land',heavy),('hurt',punch),('footstep',concrete),('footstep_wood',woodstep)]:
 fx[k]=[encode(bass(decode(b),.24 if k in ('heavy','collapse','land') else .08)) for b in arr]
fx['kick_hit']=[encode(bass(decode(b),.4,48)) for b in heavy]
fx['wood_break']=[encode(mix(decode(b),decode(wood[(i+1)%len(wood)]),.075,.45)) for i,b in enumerate(wood)]
fx['metal_break']=[encode(mix(decode(b),decode(metal[(i+2)%len(metal)]),.10,.5)) for i,b in enumerate(metal)]
fx['footstep_heavy']=[encode(bass(decode(b),.55,48)) for b in concrete]
fx['footstep_metal']=[encode(mix(decode(b),decode(metal[i%len(metal)]),.01,.16)) for i,b in enumerate(concrete)]
# Use one recorded vocalist folder if identifiable, otherwise group by filename prefix.
def clean_voice(n):
 x=decode(voice[n]);peak=np.max(np.abs(x));nz=np.flatnonzero(np.abs(x)>max(.008,peak*.045))
 assert len(nz)>0, n
 return x[max(0,nz[0]-320):min(len(x),nz[-1]+640)]
grunts=[(n,clean_voice(n)) for n in sorted(voice) if 'grunt' in n]
yells=[(n,clean_voice(n)) for n in sorted(voice) if 'yell' in n]
assert len(grunts)==2 and len(yells)==2
fx['hero_effort']=[encode(x[:int(.52*32000)]) for _,x in grunts]
fx['hero_hurt']=[encode(x[:int(.65*32000)]) for _,x in grunts]
fx['hero_super']=[encode(x[:int(1.8*32000)]) for _,x in yells]
clips=grunts+yells
assert hashlib.sha256(json.dumps(bank['music'],sort_keys=True).encode()).hexdigest()==music_before
s=s[:pos]+json.dumps(bank,separators=(',',':'))+s[pos+end:]
print('Foley categories:',len(fx),'samples:',sum(map(len,fx.values())),'music unchanged:',music_before,'voice clips:',[n for n,_ in clips],flush=True)
# Title art: composite original hero and enemy artwork over the original street image.
def asset(key):
 b=re.search(r'ASSETS\.'+key+r'\.src\s*=\s*["\']data:image/[^;]+;base64,([^"\']+)',s)
 assert b,key
 return Image.open(io.BytesIO(base64.b64decode(b.group(1)))).convert('RGBA')
hero=Image.open(io.BytesIO(base64.b64decode(re.search(r'id="img-title-hero" src="data:image/png;base64,([^"]+)"',s).group(1)))).convert('RGBA')
atlas=json.loads(re.search(r'const ATLAS = (\{.*?\});',s).group(1))
def sprite(key,i):
 f=atlas[key][i];return asset('atlas_'+key).crop((f['x'],f['y'],f['x']+f['w'],f['y']+f['h']))
W,H=1600,900
bg=ImageOps.fit(asset('bg_downtown'),(W,H),Image.Resampling.LANCZOS)
bg=ImageEnhance.Color(bg).enhance(.64);bg=ImageEnhance.Brightness(bg).enhance(.54).convert('RGBA')
def place(im,h,x,y,brightness=1,saturation=.75):
 im=im.crop(im.getbbox());im=im.resize((round(im.width*h/im.height),h),Image.Resampling.LANCZOS)
 alpha=im.getchannel('A');im=ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(saturation)).enhance(brightness);im.putalpha(alpha)
 bg.alpha_composite(im,(x,y))
place(sprite('bosses',0),510,520,185,.34)
place(sprite('enemies',0),350,55,380,.48)
place(sprite('enemies',1),380,585,385,.46)
# Existing hero is intentionally preserved; interpolation is not a new high-resolution portrait.
place(hero,740,185,135,1.04,.80)
xx,yy=np.meshgrid(np.linspace(0,1,W),np.linspace(0,1,H))
v=np.clip((xx-.43)*1.7,0,.95)+np.clip((yy-.82)*.9,0,.20)
v=np.clip(v+.18*((xx-.5)**2+(yy-.45)**2),0,.95)
shade=Image.new('RGBA',(W,H),(8,9,13,0));shade.putalpha(Image.fromarray(np.uint8(v*255)));bg=Image.alpha_composite(bg,shade)
buf=io.BytesIO();bg.convert('RGB').save(buf,'WEBP',quality=90,method=4)
art=base64.b64encode(buf.getvalue()).decode()
css=Path('scripts/cinematic-30.css').read_text()
rep('</style>',css.replace('__POSTER__',art)+'</style>')
rep('2.5D Arcade Beat ’Em Up • 15 Stages • v2.5','Fight Your Way Through the City')
rep('Character &amp; Style</button>','Customize Fighter</button>')
rep('id="btn-level-select">Level Select','id="btn-level-select">Stage Select')
rep('id="screen-title">','id="screen-title"><div class="poster-haze30" aria-hidden="true"></div><div class="poster-glow30" aria-hidden="true"></div><div class="title-version30">CINEMATIC EDITION · 3.0</div>')
# Camera: apply the new zoom only to world render; existing HUD remains outside transform.
rep('    if (game.camZoomHold <= 0) game.camZoomTarget = 1.18;','    if (game.camZoomHold <= 0) game.camZoomTarget = 1.18;')
a=s.index('  const zoomRate = game.camZoomTarget > game.camZoom ? 14 : 6;')
b=s.index('  if (game.camZoomHold <= 0 &&',a)
s=s[:a]+'  camera30(rawDt);\n'+s[b:]
a=s.index('  if (game.camZoomTarget <= 1.19) {')
b=s.index('  if (game.comboPop > 0)',a)
s=s[:a]+s[b:]
rep('function triggerClimaxZoom(worldX, worldY, zoom=1.44, hold=0.34, slowDur=0.24) {','function triggerClimaxZoom(worldX, worldY, zoom=1.44, hold=0.34, slowDur=0.24) {\n  zoom=Math.min(1.43,zoom);')
rep('function render() {',Path('scripts/camera-30.js').read_text()+'\nfunction render() {')
rep('    drawEnvironment(lvl, th);\n    if(lvl.id','    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";\n    drawEnvironment(lvl, th);\n    if(lvl.id')
rep('game.camZoom = 1.18; game.camZoomTarget = 1.18;','game.camCombat30=0;game.camZoom = 1.18; game.camZoomTarget = 1.18;')
# Material-specific collision events, distinct from swing sounds.
rep("      audio.sfx('crate');\n      addHitFlash", "      audio.sfx(b.hp<=0?(b.kind==='barrel'||b.kind==='box'?'metal_break':'wood_break'):(b.kind==='barrel'||b.kind==='box'?'pipe_hit':'crate'),b.x-game.cameraX);\n      addHitFlash")
rep(":'blade_hit':",":'blade_hit':") if False else None
old="p.state==='weapon_knife'||p.state==='weapon_katana'?'blade_hit':isHeavy?'heavy':'hit'"
rep(old,"p.state==='weapon_knife'||p.state==='weapon_katana'?'blade_hit':p.state.startsWith('kick')?'kick_hit':isHeavy?'heavy':'hit'")
rep("  audio.sfx('hurt'); audio.sfx('grunt');","  audio.sfx('hurt'); audio.sfx('hero_hurt');")
rep("  p.superTarget = target22(p,220);","  p.superTarget = target22(p,220);\n  audio.sfx('hero_super');")
rep("  if (st.startsWith('punch')) audio.sfx('punch');","  if ((st.startsWith('punch')||st.startsWith('kick'))&&Math.random()<.24) audio.sfx('hero_effort');\n  if (st.startsWith('punch')) audio.sfx('punch');")
rep("const voice=name==='grunt';","const voice=name==='grunt'||name.startsWith('hero_');")
rep("if(now-prev<(name==='footstep'?.075:.022)||this.voices>=18)return;","if(now-prev<(name.startsWith('footstep')?.075:name.startsWith('hero_')?.55:.022)||this.voices>=18)return;")
rep("g.gain.value=name==='footstep'?.22:['punch','kick','jump'].includes(name)?.64:.85;","g.gain.value=name==='footstep_heavy'?.66:name.startsWith('footstep')?.32:name==='hero_super'?1.25:voice?.9:['punch','kick','jump'].includes(name)?.46:.95;")
rep("this.sfx('footstep',x);","const level=LEVELS[game.levelIdx];const heavy=a!==game.player&&(a.type==='wrestler'||a.isBoss||a.type==='brute');\n   const surface=['industrial','docks','subway','factory'].includes(level.theme)?'footstep_metal':level.theme==='nightclub'?'footstep_wood':'footstep';\n   this.sfx(heavy?'footstep_heavy':surface,x);")
rep("if(a!==game.player){if(x<0||x>960||this.ctx.currentTime-this.lastEnemyStep<.23)return;this.lastEnemyStep=this.ctx.currentTime;}","if(a!==game.player){if(x<0||x>960||this.ctx.currentTime-(a.lastFoot30??-Infinity)<.13)return;a.lastFoot30=this.ctx.currentTime;}")
p.write_text(s,encoding='utf-8')
print('Cinematic 3.0 patch complete.',flush=True)
