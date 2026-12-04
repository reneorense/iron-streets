#!/usr/bin/env python3
"""Locally rebuild 3.4.6 Cozy combat sounds from the two official packs."""
import argparse
from pathlib import Path
import subprocess as sp
import json
import base64
import numpy as np
import scipy.signal as sg

cli = argparse.ArgumentParser(description=__doc__)
cli.add_argument("combat", type=Path, help="Extracted official Cozy Combat & Impacts pack directory")
cli.add_argument("vehicles", type=Path, help="Extracted official Cozy Vehicles & Garage pack directory")
args = cli.parse_args()
sr = 32000
out = Path(__file__).resolve().parents[1] / '.local-audio'
assets = {}
for folder in (args.combat, args.vehicles):
    if not folder.is_dir():
        cli.error(f"Not a directory: {folder}")
    for wav in sorted(folder.rglob('*.wav')):
        if wav.stem in assets:
            cli.error(f"Duplicate sample name: {wav.stem}. Supply one edition of each pack.")
        assets[wav.stem] = wav
raw={}
def ff(args,x=None):return sp.run(['ffmpeg','-v','error','-y',*args],input=x,stdout=sp.PIPE,check=True).stdout
def sig(k):
 if k not in assets: cli.error(f'Missing source clip: {k}.wav; check the extracted pack directories.')
 if k not in raw:
  raw[k]=np.frombuffer(ff(['-i',str(assets[k]),'-ar',str(sr),'-ac','1','-f','f32le','-']),dtype='f4').astype(float)
 return raw[k]
def layer(k,dur,lo=78,hi=7400,speed=1,start=None,endfade=.04):
 x=sig(k)
 if start is None:start=max(0,(int(np.argmax(abs(x)>max(abs(x))*.018))-round(.004*sr))/sr)
 x=x[round(start*sr):round((start+dur*speed)*sr)]
 if speed!=1:x=sg.resample(x,round(len(x)/speed))
 x=sg.sosfilt(sg.butter(2,[lo,hi],btype='bandpass',fs=sr,output='sos'),x)
 assert len(x)>sr*.035,k
 x[:64]*=np.linspace(0,1,64);n=min(round(endfade*sr),len(x)//3);x[-n:]*=np.linspace(1,0,n)**1.35
 return x/max(1e-6,max(abs(x)))
def l(k,d,lo=78,hi=7400,s=1,start=None,fade=.04):return layer(k,d,lo,hi,s,start,fade)
def m(peak,*arrays):
 n=max(len(x)+round(sr*delay) for x,g,delay in arrays)
 y=np.zeros(n)
 for x,g,delay in arrays:
  a=round(sr*delay);y[a:a+len(x)]+=x*g
 return y*(peak/max(1e-6,max(abs(y))))
def a(x,g=1,t=0):return x,g,t
def set1(k,stem,ids,d,peak,lo,hi,s=1):
 bank[k]=[m(peak,a(l(f'{stem}-{i}',d,lo,hi,s))) for i in ids]
bank={}
set1('punch','fist-whoosh',[1,3,5],.18,.39,180,6400,1.06)
set1('kick','kick-whoosh',[2,4],.225,.44,145,6500,1.02)
for key,stem,ids,vol,dur in [('hit','punch-light',[1,2,5,6],.76,.192),('kick_hit','kick-thud',[1,3,5],.80,.255),('heavy','punch-heavy',[2,4,6],.79,.29),('hurt','punch-light',[3,4],.59,.19)]:
 bank[key]=[m(vol,a(l(f'{stem}-{i}',dur,70,4800),.95),a(l(f'slap-smack-{j%5+1}',.09,470,7500,1.07),.33,.006)) for j,i in enumerate(ids)]
set1('block','block-thud',[2,4,5],.185,.67,145,7800)
set1('collapse','body-fall',[2,4],.345,.68,62,4900)
set1('bat','bat-swing',[1,3],.29,.40,150,7000)
set1('knife','fast-swish',[2,5],.16,.38,230,7900,1.13)
set1('pipe','staff-swing',[2,5],.23,.39,155,6500)
set1('shatter','glass-shatter',[2,4],.54,.62,165,10500)
bank['wood_hit']=[m(.63,a(l('door-splinter-'+str(i),.118,160,7100,1.14),.44),a(l('block-thud-'+str(i),.135,80,3000),.74,.002)) for i in [1,3]]
bank['metal_hit']=[m(.67,a(l('metal-crunch-'+str(i),.16,85,5700,1.11),.82),a(l('parry-clack-'+str(i),.18,295,7700),.39,.011)) for i in [2,4]]
bank['bat_hit']=[m(.73,a(l(f'punch-heavy-{i}',.255,65,2700),.75),a(l(f'door-splinter-{i}',.10,230,7200,1.13),.50,.003)) for i in [1,3]]
bank['pipe_hit']=[m(.71,a(l(f'kick-thud-{i}',.198,65,2100),.68),a(l(f'metal-crunch-{i}',.23,160,7000,1.13),.65,.004)) for i in [2,4]]
bank['blade_hit']=[m(.71,a(l(f'punch-light-{i}',.16,80,4000),.65),a(l(f'metal-scrape-{i}',.19,410,8000,1.23),.54),a(l(f'fast-swish-{i}',.17,180,6600,1.25),.34)) for i in [1,3]]
bank['cleaver_hit']=[m(.73,a(l('punch-heavy-1',.2,70,2650),.71),a(l('metal-crunch-2',.24,190,7600,1.12),.69,.006))]
bank['keyboard_hit']=[m(.64,a(l('door-splinter-2',.19,165,8000,1.17),.76),a(l('parry-clack-5',.105,510,7900,1.13),.43,.006))]
bank['laptop_hit']=[m(.72,a(l('crate-smash-3',.22,170,7600,1.18),.67),a(l('glass-shatter-5',.25,520,10200,1.15),.41,.049),a(l('metal-crunch-3',.235,120,7300,1.13),.58,.006))]
data={};total=0
for k,xx in bank.items():
 data[k]=[]
 for x in xx:
  o=ff(['-f','f32le','-ar',str(sr),'-ac','1','-i','-','-map_metadata','-1','-c:a','libopus','-b:a','29k' if not k.endswith('_loop') else '34k','-application','audio','-vbr','on','-f','ogg','-'],x.astype('f4').tobytes())
  data[k].append(base64.b64encode(o).decode());total+=len(o)
print(f'{len(bank)} keys; {sum(map(len,bank.values()))} sounds; {total} compressed bytes')
out.mkdir(parents=True, exist_ok=True)
(out / 'cozy-local.js').write_text('// Local game mix. Do not redistribute as assets.\nwindow.IRON_COZY_LOCAL_346=' + json.dumps(data, separators=(',', ':')) + ';\n', encoding='utf8')
