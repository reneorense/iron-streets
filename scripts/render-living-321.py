"""Render a 12-second 30 fps living poster from the approved original. No network assets."""
from pathlib import Path
import hashlib, math, subprocess
import cv2
import numpy as np
W,H,P,FPS,SECONDS=1536,864,192,30,12
p=Path('title-poster.webp'); assert hashlib.sha256(p.read_bytes()).hexdigest()=='e150ee5ee569ef000f4e0f83fb97231cdac01e305c079838d4a2e3480cf74898'
a=cv2.imread(str(p)); assert a.shape==(H,W,3)
left=cv2.resize(a[0:310,0:100],(P,H),interpolation=cv2.INTER_CUBIC)
right=cv2.resize(a[0:370,1487:1536],(P,H),interpolation=cv2.INTER_CUBIC)
left=cv2.GaussianBlur(left,(0,0),1.8); right=cv2.GaussianBlur(right,(0,0),1.8)
for side,edge,isleft in [(left,cv2.flip(a[:,:P],1),True),(right,cv2.flip(a[:,-P:],1),False)]:
    t=np.arange(P,dtype=np.float32)
    if isleft:t=t[::-1]
    t=np.clip((t-4)/55,0,1);t=t*t*(3-2*t);t=t[None,:,None]
    side[:]=np.clip(side*t*.78+edge*(1-t),0,255).astype(np.uint8)
wide=np.concatenate([left,a,right],axis=1)
assert cv2.imwrite('title-wide.webp',wide,[cv2.IMWRITE_WEBP_QUALITY,94])
x,y=np.meshgrid(np.arange(650,dtype=np.float32),np.arange(620,dtype=np.float32)+244)
def smooth(v):v=np.clip(v,0,1);return v*v*(3-2*v)
mask=smooth((y-320)/65)*smooth((650-x)/90)*smooth((x-8)/50)*smooth((864-y)/75)
weight=mask*np.exp(-((x-265)/270)**2-((y-500)/260)**2)
dx=(x-250)/250*1.9*weight;dy=-3.1*weight
rng=np.random.default_rng(321);nw,nh=384,216
noise=np.zeros((nh,nw),np.float32)
for k,amp in [(5,.55),(11,.25),(23,.13),(47,.07)]:
    v=rng.random((k,k*2),dtype=np.float32);noise+=amp*cv2.resize(v,(nw,nh),interpolation=cv2.INTER_CUBIC)
noise=np.clip((noise-.31)*2.5,0,1)**1.4
nx,ny=np.meshgrid(np.arange(nw,dtype=np.float32),np.arange(nh,dtype=np.float32))
xx,yy=nx*4,ny*4
fogmask=(.65*np.exp(-((xx-1040)/330)**2-((yy-822)/35)**2)+.45*np.exp(-((xx-668)/52)**2-((yy-648)/125)**2))
fogmask*=smooth((xx-595)/55)*smooth((1430-xx)/100)
fogmask*=1-((xx>760)&(xx<1210)&(yy>490)&(yy<765)).astype(np.float32)
ly,lx=np.mgrid[:H,:W].astype(np.float32)
bright=(a.max(axis=2).astype(np.float32)/255)**2
light=(.048*np.exp(-((lx-245)/82)**2-((ly-31)/48)**2)+.045*np.exp(-((lx-1120)/255)**2-((ly-820)/42)**2)+.032*np.exp(-((lx-1220)/66)**2-((ly-750)/90)**2))*bright
light*=1-((lx>760)&(lx<1210)&(ly>490)&(ly<765)).astype(np.float32)
cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','bgr24','-video_size',f'{W+2*P}x{H}','-framerate',str(FPS),'-i','pipe:0','-an','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','-threads','4','title-living.mp4']
proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
try:
    for i in range(FPS*SECONDS):
        phase=2*math.pi*i/(FPS*SECONDS)
        breath=.5-.5*math.cos(2*phase)
        frame=a.copy();frame[244:864,:650]=cv2.remap(a,x-dx*breath,y-dy*breath,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
        f=cv2.remap(noise,nx+7*math.sin(phase),ny+3*math.cos(phase),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
        alpha=cv2.resize(f*fogmask*.24,(W,H),interpolation=cv2.INTER_LINEAR)[...,None]
        frame=np.clip(frame*(1-alpha)+np.array([170,164,155],np.float32)*alpha,0,255).astype(np.uint8)
        frame=np.clip(frame*(1+light[...,None]*(.5+.5*math.sin(phase+1))),0,255).astype(np.uint8)
        out=np.concatenate([left,frame,right],axis=1)
        proc.stdin.write(out.tobytes())
    proc.stdin.close();assert proc.wait()==0
except BaseException:
    proc.kill();proc.wait();raise
print('Living poster rendered:',Path('title-living.mp4').stat().st_size,'bytes,',FPS*SECONDS,'frames')
