"""Generate the 2.8 Grounded Motion development build from the tested 2.7 source."""
import base64, io, json, math, re
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

path=Path("index.html")
src=path.read_text(encoding="utf-8")
if "IRON STREETS — 2.8 — Grounded Motion" in src:
 print("Motion 2.8 already installed");raise SystemExit(0)
assert "IRON STREETS — 2.7 — Cinema Grade" in src, "Unexpected baseline"
atlas=json.loads(re.search(r'const ATLAS = (\{.*?\});',src).group(1))
specs={
 'hero_walk0':(99,39,12,65,15,24),'hero_run0':(99,39,12,65,22,30),
 'enemies0':(82,39,8,69,13,23),'enemies1':(87,51,14,83,12,24),'enemies2':(92,60,16,106,13,25),'enemies3':(85,53,10,88,12,24),
 'enemies_ext0':(95,69,10,96,12,23),'enemies_ext2':(110,75,20,117,12,22),'enemies_ext3':(89,72,11,125,15,29),
 'bosses0':(96,55,12,94,12,24),'bosses1':(106,74,25,115,12,25),'bosses2':(123,110,17,153,15,29),'bosses3':(103,62,11,95,12,25),'bosses4':(113,82,27,122,10,22),'bosses5':(113,84,25,126,10,22),
 **{f'arena_wrestlers{i}':(95,69,10,96,12,23) for i in range(6)}}
N=12; P=24
images={}
for key in ('hero_walk','enemies','enemies_ext','bosses','arena_wrestlers'):
 asset='atlas_'+key if key!='arena_wrestlers' else key
 match=re.search(r'ASSETS\.'+asset+r'\.src\s*=\s*["\']data:image/[^;]+;base64,([^"\']+)',src)
 im=Image.open(io.BytesIO(base64.b64decode(match.group(1)))).convert("RGBA")
 fs=atlas.get(key,[dict(x=i*149,y=0,w=149,h=156) for i in range(im.width//149)])
 for i,f in enumerate(fs):
  images[key+str(i)]=im.crop((f['x'],f['y'],f['x']+f['w'],f['y']+f['h']))
def gait(t):
 t=t%1
 if t<.5:return 1-4*t,0
 q=(t-.5)*2
 return -math.cos(math.pi*q),math.sin(math.pi*q)
def premul(a):
 a=np.asarray(a).astype(np.float32)/255
 a[:,:,:3]*=a[:,:,3:4];return a
def unpremul(a):
 b=a.copy();b[:,:,:3]/=np.maximum(b[:,:,3:4],1e-6)
 return Image.fromarray(np.uint8(np.clip(b*255+.5,0,255)),'RGBA')
def over(a,b):return a+b*(1-a[:,:,3:4])
def frame(name,spec,i):
 hip,split,fl,fr,lift,amp=spec
 im=images['hero_walk0' if name=='hero_run0' else name]
 a=premul(im);h,w=a.shape[:2];W=w+P*2
 t=i/N;bob=-1.7*abs(math.sin(2*math.pi*t))
 yy,xx=np.mgrid[:h,:w].astype(np.float32)
 legmask=np.clip((yy-(hip-5))/8,0,1)
 splitmask=np.clip((split+2-xx)/4,0,1)
 upper=a.copy();hand=[11+P,83+bob,2.8]
 if name.startswith('hero_') and i>=6:
  alt=premul(images['hero_walk7'])
  upper=cv2.remap(alt,xx+5,yy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
  hand=[67-5+P,71+bob,.13]
 upper*=(1-legmask[:,:,None])
 Y,X=np.mgrid[:h,:W].astype(np.float32);X-=P
 body=cv2.remap(upper,X,Y-bob,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
 legs=[]
 for j,(foot,mask) in enumerate([(fl,splitmask),(fr,1-splitmask)]):
  part=a*(mask*legmask)[:,:,None];v,u=gait(t+(1-j)*.5)
  center=(fl+fr)/2;track=5 if name.startswith('hero_') else max(amp+4,(fr-fl)*.39)
  target=center+(-1 if j==0 else 1)*track+amp*v
  bottom=np.where((np.asarray(im)[:,:,3]>115)&(mask>.9)&(yy>hip+12))[0].max()
  target_bottom=h-2-lift*u;top=hip-5;dsttop=top+bob
  src_len=bottom-top;dst_len=target_bottom-dsttop
  sy=top+(Y-dsttop)*src_len/max(1,dst_len);sy=np.where(Y<dsttop,Y-bob,sy)
  frac=np.clip((sy-top)/max(1,src_len),0,1)
  dx=(target-foot)*frac**1.25+u*4*np.sin(np.pi*frac)
  sx=X-dx
  warped=cv2.remap(part,sx.astype('float32'),sy.astype('float32'),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
  legs.append((warped,u))
 legs.sort(key=lambda e:-e[1]);out=over(legs[1][0],legs[0][0]);out=over(body,out)
 return unpremul(out),hand
CW=224;CH=176
sheet=Image.new('RGBA',(CW*N,CH*len(specs)));meta={}
for row,(name,spec) in enumerate(specs.items()):
 frames=[];hands=[]
 for i in range(N):
  pic,hand=frame(name,spec,i);x=i*CW;y=row*CH
  assert pic.width<=CW and pic.height<=CH
  sheet.paste(pic,(x,y));frames.append(dict(x=x,y=y,w=pic.width,h=pic.height));hands.append(hand)
 meta[name]={'frames':frames,'amp':spec[-1],'hands':hands if name.startswith('hero_') else None}
assert len(meta)==21 and sum(len(v['frames']) for v in meta.values())==252
buf=io.BytesIO();sheet.save(buf,format='WEBP',lossless=True,method=4)
data=base64.b64encode(buf.getvalue()).decode()
def repl(a,b):
 global src
 assert src.count(a)==1,(a[:100],src.count(a))
 src=src.replace(a,b,1)
repl('IRON STREETS — 2.7 — Cinema Grade','IRON STREETS — 2.8 — Grounded Motion')
repl('const CARRY_SOCKETS27={', '''// 2.8 baked articulated locomotion atlas; original combat art is untouched.
const MOTION28=new Image();
MOTION28.src="data:image/webp;base64,'''+data+'''";
const GAIT28='''+json.dumps(meta,separators=(',',':'))+''';
function gaitKey28(a){
 if(a===game.player)return a.state==='run'?'hero_run0':'hero_walk0';
 if(a.arenaCostume!==undefined)return 'arena_wrestlers'+a.arenaCostume;
 if(a.type==='biker')return null;
 if(a.isBoss)return 'bosses'+getBossSpriteIdx(a);
 return (isExtEnemy(a)?'enemies_ext':'enemies')+getEnemySpriteIdx(a);
}
function moving28(a){return a.z===0&&['walk','run','stageexit'].includes(a.state);}
function stepMotion28(a,x,y){
 if(!moving28(a))return;
 const dx=a.x-x,dy=a.y-y,dist=Math.hypot(dx,dy);
 if(dist<.015)return;
 const key=gaitKey28(a),g=GAIT28[key];if(!g)return;
 const h=g.frames[0].h,base=a===game.player?128:(a.isBoss?144:130);
 const scale=project3D(a.x,a.y,0).scale*(a===game.player?1:a.scale);
 const cycle=4*g.amp*base/h*Math.max(.5,scale);
 const sign=Math.abs(dx)>Math.abs(dy)*.65&&dx*a.facing<0?-1:1;
 a.gait28=((a.gait28||0)+sign*dist/cycle+1)%1;
}
function gaitFrame28(a){return Math.floor((a.gait28||0)*12)%12;}
function updatePlayer(dt){const p=game.player,x=p.x,y=p.y;updatePlayerCore28(dt);if(game.player===p)stepMotion28(p,x,y);}
function updateStory23(dt){const p=game.player,x=p.x,y=p.y;updateStoryCore28(dt);if(game.player===p)stepMotion28(p,x,y);}
const CARRY_SOCKETS27={''')
repl('function updatePlayer(dt) {','function updatePlayerCore28(dt) {')
repl('function updateStory23(dt){const s=','function updateStoryCore28(dt){const s=')
repl('    let moved = false;\n    if (Math.abs(toX)','    const gaitX28=e.x,gaitY28=e.y;\n    let moved = false;\n    if (Math.abs(toX)')
repl('    clampEnemyPos(e, lvl);\n  }\n}\n\nfunction clampEnemyPos','    clampEnemyPos(e, lvl);\n    if(Math.hypot(e.x-gaitX28,e.y-gaitY28)>.015 && e.z===0){e.state=\'walk\';stepMotion28(e,gaitX28,gaitY28);}else if(e.state===\'walk\'){e.state=\'idle\';}\n  }\n}\n\nfunction clampEnemyPos')
repl("  const img = sheetKey === 'weapon' ?","  let img = sheetKey === 'weapon' ?")
repl("  const fArr = sheetKey === 'weapon' ?","  let fArr = sheetKey === 'weapon' ?")
repl('  const f = fArr[frameIdx] || fArr[0];','''  let motionHand28=null;
  if(moving28(p)&&MOTION28.complete&&MOTION28.naturalWidth){
    const gait=GAIT28[gaitKey28(p)];
    if(gait){sheetKey='motion28';frameIdx=gaitFrame28(p);img=MOTION28;fArr=gait.frames;motionHand28=gait.hands[frameIdx];rot=0;offsetY=0;}
  }
  const f = fArr[frameIdx] || fArr[0];''')
repl("?carrySocket27(sheetKey,frameIdx,f,drawW,drawH):null;","?(motionHand28?{x:-drawW*.5+motionHand28[0]*drawW/f.w,y:-drawH+motionHand28[1]*drawH/f.h,angle:motionHand28[2]}:carrySocket27(sheetKey,frameIdx,f,drawW,drawH)):null;")
repl("  const walkS = e.state === 'walk' ? Math.sin(t * 9.5) : 0;\n  const walkTilt = e.state === 'walk' ? walkS * 0.045 : 0;","  const walkTilt = 0; // 2.8: articulated feet replace static body rocking")
repl('  const img = e.arenaCostume!==undefined ?','  let img = e.arenaCostume!==undefined ?')
repl('  const f = e.arenaCostume!==undefined ?','  let f = e.arenaCostume!==undefined ?')
repl("  const baseH = e.isBoss ? 144 : (e.type === 'biker' ? 124 : 130);","""  const baseH = e.isBoss ? 144 : (e.type === 'biker' ? 124 : 130);
  if(moving28(e)&&MOTION28.complete&&MOTION28.naturalWidth){const g=GAIT28[gaitKey28(e)];if(g){img=MOTION28;f=g.frames[gaitFrame28(e)];}}""")
path.write_text(src,encoding="utf-8")
print("Generated Iron Streets 2.8:",len(meta),"animation sets,",len(src),"HTML characters")
