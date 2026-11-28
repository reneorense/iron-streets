"""Iron Streets 2.9: deterministic original offline audio production and integration."""
import base64, json, math, re, subprocess, hashlib
from pathlib import Path
import numpy as np

SR=32000
TAU=2*np.pi
def time(d):return np.arange(max(1,round(d*SR)),dtype=np.float32)/SR
def env(t,a=.004,r=.04):return np.minimum(1,t/a)*np.minimum(1,np.maximum(0,(len(t)/SR-t)/r))
def noise(t,rng,lo=100,hi=9000):
    n=rng.standard_normal(len(t)); f=np.fft.rfftfreq(len(n),1/SR)
    z=np.fft.irfft(np.fft.rfft(n)*(f/(f+lo+1e-6))**2/(1+(f/hi)**4),len(n))
    return z/max(.01,np.std(z))
def bend(t,f0,f1,tau):return TAU*(f1*t+(f0-f1)*tau*(1-np.exp(-t/tau)))
def hz(m):return 440*2**((m-69)/12)
def drum(kind,rng):
    t=time({'kick':.30,'snare':.27,'hat':.095,'open':.32,'perc':.24}[kind])
    if kind=='kick':x=.98*np.sin(bend(t,145,47,.028))*np.exp(-t*16)+.13*noise(t,rng,1000,5500)*np.exp(-t*105)
    elif kind=='snare':x=.54*noise(t,rng,550,7600)*np.exp(-t*19)+.35*np.sin(bend(t,220,135,.025))*np.exp(-t*32)
    elif kind in ('hat','open'):x=.44*noise(t,rng,4300,12500)*np.exp(-t*(42 if kind=='hat' else 13))
    else:x=.55*np.sin(bend(t,460,235,.04))*np.exp(-t*24)+.24*noise(t,rng,1300,6500)*np.exp(-t*32)
    return (np.tanh(x)*env(t,.001,.012)).astype(np.float32)
def tone(m,d,kind,rng,brightness=1):
    t=time(d); f=hz(m); p=TAU*f*t
    if kind=='bass':
        x=.75*np.sin(p)+.25*np.sin(2*p+.35*np.sin(p))+.12*np.sin(3*p)*np.exp(-t*8)
        x=np.tanh(1.8*x)*(.72+.28*np.exp(-t*5))
    elif kind=='riff':
        x=sum(np.sin(k*p+.06*k*np.sin(TAU*3.1*t))/k**.85*np.exp(-t*k*.7) for k in range(1,9))
        x=np.tanh(1.7*x)*.65
    elif kind=='lead':
        x=.62*np.sin(p+1.3*np.exp(-t*3)*np.sin(2*p))+.23*np.sin(1.003*p)+.12*np.sin(3*p)*np.exp(-t*6)
    else:
        x=.55*np.sin(p)+.25*np.sin(p*1.002)+.13*np.sin(2*p)+.08*np.sin(3*p)
        x*=.75+.25*np.sin(TAU*.7*t)
    return (x*env(t,.007 if kind!='pad' else .065,.045 if kind!='pad' else .16)*brightness).astype(np.float32)
# Stage name, BPM, MIDI tonic, style, melodic mode (all original arrangements).
STAGES=[
 ('Concrete Fury',110,40,'break',(0,3,5,7,10)),
 ('Back Alley Riot',118,37,'funk',(0,2,3,7,10)),
 ('No Mercy',135,43,'rock',(0,3,5,6,7,10)),
 ('Midnight Pursuit',128,42,'electro',(0,2,3,5,7,10)),
 ('Steel Enforcer',138,35,'techno',(0,1,3,5,7,8,10)),
 ('Underground Pressure',160,38,'jungle',(0,3,5,7,8,10)),
 ('Neon Violence',142,41,'acid',(0,2,3,5,7,9,10)),
 ('Broken District',100,36,'hiphop',(0,3,5,7,10)),
 ('Heavy Machinery',130,39,'rock',(0,1,3,5,6,7,10)),
 ('Urban Warfare',132,45,'bigbeat',(0,2,3,5,7,10)),
 ('Blackout',174,33,'jungle',(0,1,3,5,7,10)),
 ('Concrete Kings',145,44,'rock',(0,3,5,7,8,10)),
 ('Last District',140,34,'techno',(0,2,3,5,7,10)),
 ('Point of No Return',150,46,'break',(0,1,3,5,7,8,10)),
 ('Iron Dominion',155,31,'cinematic',(0,1,3,5,7,8,10))]
BOSSES=[
 ('streetking','King of the Concrete',144,36,'rock'),
 ('enforcer','Steel Judgment',150,33,'techno'),
 ('assassin','Shadow Strike',168,41,'jungle'),
 ('commander','Syndicate Command',152,38,'bigbeat'),
 ('overlord','Overlord Ascendant',164,29,'cinematic')]
PAT={
 'break':([0,3,7,10,14],[4,12],[0,2,4,6,8,10,12,14,15]),
 'funk':([0,3,6,8,11,14],[4,12],[0,2,3,6,8,10,11,14]),
 'rock':([0,2,6,8,10,14],[4,12],[0,2,4,6,8,10,12,14]),
 'electro':([0,6,8,11],[4,12],[2,6,10,14]),
 'techno':([0,4,8,12],[4,12],[2,6,10,14]),
 'jungle':([0,3,10,14],[4,11,12],[0,2,3,5,6,8,9,10,13,14,15]),
 'acid':([0,4,8,12],[4,12],[2,6,10,14,15]),
 'hiphop':([0,3,7,9,14],[4,12],[0,2,5,6,8,10,13,14]),
 'bigbeat':([0,3,8,10,14],[4,12],[0,2,4,6,8,10,12,14,15]),
 'cinematic':([0,4,7,8,12,14],[4,12],[0,2,4,6,8,10,12,14])}
def encode(x,rate='96k'):
    if x.ndim==1:x=x[:,None]
    data=np.asarray(np.clip(x,-.99,.99),dtype='<f4').tobytes()
    p=subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-f','f32le','-ar',str(SR),'-ac',str(x.shape[1]),'-i','pipe:0','-c:a','libvorbis','-b:a',rate,'-f','ogg','pipe:1'],input=data,stdout=subprocess.PIPE,check=True)
    assert p.stdout.startswith(b'OggS') and len(p.stdout)>1000
    return base64.b64encode(p.stdout).decode('ascii')
def track(seed,bpm,root,style,mode,bars=16):
    rng=np.random.default_rng(seed);beat=60/bpm;step=beat/4;N=round(bars*4*beat*SR)
    mix=np.zeros((N,2),np.float32)
    def add(x,sec,vol,pan=0):
        i=round(sec*SR)%N; k=min(len(x),N-i)
        gains=np.array([math.sqrt((1-pan)/2),math.sqrt((1+pan)/2)],np.float32)*vol
        mix[i:i+k]+=x[:k,None]*gains
        if k<len(x):mix[:len(x)-k]+=x[k:,None]*gains
    kit={k:[drum(k,rng) for _ in range(3)] for k in ('kick','snare','hat','open','perc')}
    kick,snare,hat=PAT[style]
    # Seeded distinct harmonic progression and motif, not a transposed copy.
    progress=[0,int(rng.choice(mode[1:])),int(rng.choice([-5,-2,3,5,7])),int(rng.choice([-2,0,5,7]))]
    motif=rng.choice(mode,8,replace=True); motif[0]=0
    bass_steps={'techno':[0,2,4,6,8,10,12,14],'acid':[0,1,3,5,6,8,10,11,13,15],'jungle':[0,3,6,10,13],'hiphop':[0,3,8,11,14]}.get(style,[0,3,6,8,10,14])
    for bar in range(bars):
        b=bar*4*beat; r=root+progress[(bar//2)%4]; section=(bar//4)%4
        for i in range(16):
            sec=b+i*step+(step*.10 if i%2 and style in ('funk','hiphop','break','bigbeat') else 0)
            if i in kick:add(kit['kick'][(bar+i)%3],sec,.85)
            if i in snare:add(kit['snare'][(bar+i)%3],sec,.51,.08)
            if i in hat:add(kit['open' if i==14 and bar%2==1 else 'hat'][(bar+i)%3],sec,.15 if i%2 else .20,(-1 if i%4==0 else 1)*.35)
            if (i==15 and bar%4==3) or (i==5 and section==2):add(kit['perc'][bar%3],sec,.25,-.45)
            if i in bass_steps:
                m=r+(0 if i in (0,8) else int(motif[(i+bar)%8]) if (i+bar)%3==0 else 0)
                dur=step*(2.4 if style in ('hiphop','jungle') else 1.5)
                add(tone(m,dur,'bass',rng),sec,.44)
            if section in (1,2,3) and i in (0,3,6,9,12,14) and (i+bar+seed)%5!=0:
                m=r+24+int(motif[(i//2+bar)%8]); kind='riff' if style in ('rock','cinematic','bigbeat') else 'lead'
                v=tone(m,step*(1.7 if kind=='riff' else 2.5),kind,rng)
                add(v,sec,.22,-.32);add(v,sec+step*.74,.055,.66)
        third=3 if (bar+seed)%4!=2 else 4
        for j,n in enumerate((0,third,7,10 if style in ('funk','hiphop') else 12)):
            add(tone(r+12+n,beat*3.96,'pad',rng),b,.052,[-.7,-.2,.2,.7][j])
        if style in ('rock','cinematic','bigbeat') and section!=0:
            for i in (0,6,8,14):
                for j,n in enumerate((0,7)):add(tone(r+12+n,step*1.8,'riff',rng),b+i*step,.13,(-1 if j==0 else 1)*.62)
    mix=np.tanh(mix*.84)
    # Keep headroom for simultaneous impacts; equalize perceived track level.
    rms=np.sqrt(np.mean(mix**2));mix*=min(1.35,.20/max(rms,.01))
    return encode(mix,'96k'),round(N/SR,3)
SFX=['punch','kick','hit','heavy','block','jump','land','special','hurt','crate','pickup','go','boss','shatter','victory','jeepney','knife','collapse','crowd','bell','bat','pipe','bat_hit','pipe_hit','blade_hit','footstep','grunt','gameover']
def effect(name,variant):
    rng=np.random.default_rng(50100+SFX.index(name)*31+variant);q=1+(.07*(variant-1.5))
    durations={'punch':.15,'kick':.23,'hit':.18,'heavy':.3,'block':.17,'jump':.23,'land':.2,'special':.8,'hurt':.28,'crate':.48,'pickup':.32,'go':.45,'boss':1.2,'shatter':.62,'victory':1.55,'jeepney':.55,'knife':.19,'collapse':.54,'crowd':.62,'bell':.75,'bat':.24,'pipe':.25,'bat_hit':.32,'pipe_hit':.38,'blade_hit':.29,'footstep':.16,'grunt':.28,'gameover':1.35}
    t=time(durations[name]);x=np.zeros(len(t));n=noise(t,rng,250,6000);h=noise(t,rng,1700,10000)
    impact=lambda decay=18,f=95: .65*np.sin(bend(t,f*q,38*q,.034))*np.exp(-t*decay)+.42*n*np.exp(-t*decay*1.35)+.18*h*np.exp(-t*70)
    swish=lambda: (.38*n+.22*h)*np.sin(np.pi*np.minimum(t/(len(t)/SR),1))**2*np.exp(-t*4)
    metal=lambda:sum(np.sin(TAU*f*q*t)*np.exp(-t*d)*a for f,d,a in [(413,12,.25),(721,16,.22),(1303,19,.17),(2411,26,.10)])
    if name in ('punch','kick','jump','knife','bat','pipe'):x=swish()*(1.05 if name=='kick' else .82)+(metal()*.35 if name in ('pipe','knife') else 0)
    elif name in ('hit','heavy','land','collapse','footstep','hurt'):x=impact(11 if name in ('heavy','collapse') else 26,85 if name in ('heavy','collapse') else 125)*(.38 if name=='footstep' else 1)
    elif name in ('block','pipe_hit','blade_hit','bell'):x=metal()*(1.1 if name=='bell' else .8)+impact(25,130)*.65
    elif name in ('bat_hit','crate','shatter'):x=impact(13,115)+.52*h*np.exp(-t*12)+.14*np.sin(TAU*530*q*t)*np.exp(-t*20)
    elif name=='grunt':
        p=bend(t,160*q,83*q,.075);x=(np.sin(p)+.32*np.sin(3*p)+.22*np.sin(5*p))*.28*np.sin(np.pi*t/(len(t)/SR))+.19*n*np.exp(-t*9)
    elif name=='special':x=impact(5,155)+.36*n*np.sin(np.pi*t/(len(t)/SR))**2+.35*np.sin(bend(t,540,69,.14))*np.exp(-t*6)
    elif name in ('crowd','jeepney'):x=.30*n*env(t,.08,.17)+(.15*np.sin(bend(t,78,51,.2)) if name=='jeepney' else 0)
    else:
        notes={'pickup':[72,79,84],'go':[60,67,72],'boss':[40,39,36],'victory':[60,67,72,76,79],'gameover':[60,56,53,48]}[name]
        gap=(len(t)/SR)*.65/len(notes)
        for i,m in enumerate(notes):
            z=tone(m,.24 if name in ('pickup','go') else .49,'lead' if name in ('pickup','go','victory') else 'pad',rng)
            at=round(i*gap*SR);k=min(len(z),len(t)-at);x[at:at+k]+=.58*z[:k]
    x=np.tanh(x*1.15)*env(t,.002,.016)
    peak=np.max(np.abs(x));x*=min(1.5,(.54 if name=='footstep' else .88)/max(peak,.01))
    return encode(x,'48k')

def patch():
    p=Path('index.html');s=p.read_text(encoding='utf-8')
    if '2.9 — Arcade Sound Revolution' in s:print('Already upgraded');return
    assert '2.8 — Grounded Motion' in s,'Expected tested 2.8'
    music={};meta={}
    for i,(title,bpm,root,style,mode) in enumerate(STAGES):
        k=f'level-{i+1}';music[k],dur=track(2900+i,bpm,root,style,mode);meta[k]={'title':title,'bpm':bpm,'seconds':dur};print(k,title,dur,flush=True)
    for i,(key,title,bpm,root,style) in enumerate(BOSSES):
        k='boss-'+key;music[k],dur=track(3950+i,bpm,root,style,(0,1,3,5,6,7,10),12);meta[k]={'title':title,'bpm':bpm,'seconds':dur};print(k,title,dur,flush=True)
    fx={k:[effect(k,i) for i in range(4 if k not in ('victory','gameover','boss','go') else 1)] for k in SFX}
    assert len(music)==20 and len(set(hashlib.sha256(v.encode()).hexdigest() for v in music.values()))==20
    engine=Path('scripts/audio-engine-29.js').read_text(encoding='utf-8')
    bank='const AUDIO29='+json.dumps({'music':music,'meta':meta,'fx':fx},separators=(',',':'))+';\n'
    start=s.index('class ArcadeAudio {');end=s.index('const audio = new ArcadeAudio();',start)+len('const audio = new ArcadeAudio();')
    s=s[:start]+bank+engine+s[end:]
    def replace(a,b):
        nonlocal s
        assert s.count(a)==1,(a[:100],s.count(a))
        s=s.replace(a,b,1)
    replace('2.8 — Grounded Motion','2.9 — Arcade Sound Revolution')
    replace('audio.startBgm(lvl.bgm);',"audio.startBgm('level-'+lvl.id,true);")
    replace("if (boss.type === 'overlord') audio.startBgm(5);","audio.startBgm('boss-'+boss.type);")
    replace("audio.sfx(isHeavy ? 'heavy' : 'hit');","audio.sfx(p.state==='weapon_bat'?'bat_hit':p.state==='weapon_pipe'?'pipe_hit':p.state==='weapon_knife'||p.state==='weapon_katana'?'blade_hit':isHeavy?'heavy':'hit',e.x-game.cameraX);")
    replace("audio.sfx(st === 'weapon_knife' || st==='weapon_katana' ? 'knife' : 'heavy');","audio.sfx(st === 'weapon_knife' || st==='weapon_katana' ? 'knife' : st==='weapon_pipe'?'pipe':'bat');")
    replace("    e.hp = 0;\n    e.state = 'dead';","    e.hp = 0;\n    audio.sfx('collapse',e.x-game.cameraX);\n    audio.sfx('grunt',e.x-game.cameraX);\n    e.state = 'dead';")
    replace("  audio.sfx('hurt');","  audio.sfx('hurt'); audio.sfx('grunt');")
    replace("function triggerGameOver() {\n  audio.stopBgm();","function triggerGameOver() {\n  audio.stopBgm(); audio.sfx('gameover');")
    replace(" a.gait28=((a.gait28||0)+sign*dist/cycle+1)%1;"," const before=Math.floor((a.gait28||0)*2);\n a.gait28=((a.gait28||0)+sign*dist/cycle+1)%1;\n if(before!==Math.floor(a.gait28*2))audio.footstep(a);")
    replace("  sfxVol: 0.80,","  sfxVol: 0.80,\n  voiceVol: 0.75,")
    replace('        <div class="setting-row">\n          <span>On-Screen Touch Controls</span>','        <div class="setting-row"><span>Character sounds (<span id="lbl-voice">75%</span>)</span><input type="range" id="rng-voice" min="0" max="100" value="75"></div>\n        <div class="setting-row">\n          <span>On-Screen Touch Controls</span>')
    replace("  document.getElementById('rng-sfx').value = Math.round(save.sfxVol * 100);","  document.getElementById('rng-sfx').value = Math.round(save.sfxVol * 100);\n  document.getElementById('rng-voice').value=Math.round((save.voiceVol??.75)*100);\n  document.getElementById('lbl-voice').textContent=Math.round((save.voiceVol??.75)*100)+'%';")
    replace("document.getElementById('rng-sfx').addEventListener('input', e => {","document.getElementById('rng-voice').addEventListener('input',e=>{save.voiceVol=Number(e.target.value)/100;document.getElementById('lbl-voice').textContent=e.target.value+'%';persistSave();audio.sfx('grunt');});\ndocument.getElementById('rng-sfx').addEventListener('input', e => {")
    replace("  render();\n  requestAnimationFrame(loop);","  audio.sync();\n  render();\n  requestAnimationFrame(loop);")
    p.write_text(s,encoding='utf-8')
    print('Audio bank:',len(music),'unique tracks,',sum(map(len,fx.values())),'effect samples; all embedded offline',flush=True)
    print('Metadata:',json.dumps(meta),flush=True)
if __name__=='__main__':patch()
