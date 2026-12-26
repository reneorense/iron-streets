// Unarmed pilot. All coordinates are local to the floor, positive X toward opponent.
window.Living430=(()=>{
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
const mix=(a,b,w)=>a.map((v,i)=>v+(b[i]-v)*w);
const plus=([x,y],[u,v])=>[x+u,y+v];
const polar=(r,l)=>[Math.cos(r)*l,Math.sin(r)*l];
const angle=([x,y],[u,v])=>Math.atan2(v-y,u-x);
const length=([x,y],[u,v])=>Math.hypot(x-u,y-v);
const smooth=(t,keys)=>{
 let j=1;while(j<keys.length-1&&keys[j][0]<t)j++;
 const [a,p]=keys[j-1],[b,q]=keys[j];return mix(p,q,ease((t-a)/(b-a)));
};
const imgs=['ren338/stride','ren338/combat','art/thug'].map(path=>{let i=new Image();i.src='manila/'+path+'.webp';return i});
const banks=[];
function build(ren){
 const art={},base=ren?[0,120,3]:[2,3,3],reach=ren?[1,138,3]:[2,468,3];
 function cut(name,[idx,x,y],start,end,poly){
  const tile=document.createElement('canvas');tile.width=180;tile.height=205;
  const b=tile.getContext('2d');b.beginPath();
  for(let i=0;i<poly.length;i+=2)b.lineTo(poly[i],poly[i+1]);
  b.closePath();b.clip();b.drawImage(imgs[idx],x,y,Math.min(180,imgs[idx].naturalWidth-x),Math.min(205,imgs[idx].naturalHeight-y),0,0,Math.min(180,imgs[idx].naturalWidth-x),Math.min(205,imgs[idx].naturalHeight-y));
  art[name]={tile,start,end};
 }
 if(ren){
  cut('head',base,[59,34],[59,0],[43,0,85,0,85,39,63,40,49,32]);
  cut('chest',base,[55,80],[58,33],[34,43,51,27,72,40,75,63,71,87,37,88,39,60,31,53]);
  cut('waist',base,[55,103],[55,78],[41,72,68,72,76,101,69,110,45,114,38,103]);
  cut('thigh',base,[56,106],[83,139],[35,99,67,91,89,113,98,142,77,153,51,127]);
  cut('shin',base,[83,139],[103,177],[66,135,91,125,115,173,96,187,78,159]);
  cut('boot',reach,[110,178],[137,178],[100,170,121,168,145,176,145,196,96,194]);
  cut('upper',reach,[92,40],[122,37],[86,33,94,29,119,26,124,31,125,40,120,44,91,49,85,43]);
  cut('lower',reach,[121,37],[159,35],[117,33,122,29,170,23,170,47,144,40,120,44,116,40]);
 }else{
  cut('head',base,[61,30],[61,0],[46,0,85,0,85,32,60,34,48,25]);
  cut('chest',base,[55,71],[60,28],[33,37,50,23,75,32,78,68,70,78,37,78,32,61]);
  // Sample unoccluded shirt texture below the original raised arm.
  let b=art.chest.tile.getContext('2d');b.globalCompositeOperation='source-atop';
  b.drawImage(imgs[2],36,72,39,17,29,33,46,36);
  cut('waist',base,[56,96],[55,70],[31,65,78,66,85,99,68,107,41,105,28,95]);
  cut('thigh',base,[67,96],[88,130],[53,92,78,83,103,127,87,140,62,119]);
  cut('shin',base,[88,130],[102,162],[76,127,84,120,95,120,114,159,103,166,96,161]);
  cut('boot',base,[103,163],[124,163],[94,159,113,158,126,163,126,179,97,179]);
  cut('upper',reach,[84,40],[110,37],[78,33,89,29,109,28,115,35,111,43,83,49,77,43]);
  cut('lower',reach,[110,37],[137,37],[105,34,110,28,149,25,149,47,109,43,105,40]);
 }
 return art;
}
function solve(a,b,l,m,side){
 const d=clamp(length(a,b),Math.abs(l-m)+.1,l+m-.03),r=angle(a,b);
 const q=r+side*Math.acos(clamp((l*l+d*d-m*m)/(2*l*d),-1,1));
 return [plus(a,polar(q,l)),plus(a,polar(r,d))];
}
// pelvis, lumbar/chest/neck inclinations, rear/front ankle and roll,
// near/far fist offsets from shoulder, shoulder rotation.
function guard(a,hero){
 const t=a.animTime||0,s=Math.sin(t*(hero?3.3:2.6)),w=Math.sin(t*1.87+.6),b=Math.cos(t*3);
 return hero?[-7+4*w,-96+2*s,.06+w*.035,.14+.025*b,.075-.04*s,-43,-12,.02,41,-12,0,26+3*s,-5+3*b,34+3*w,1+3*s,0]:
 [-4+4*w,-86+1.9*s,.02,.07+.035*w,.035-.025*b,-36,-11,.01,36,-11,0,25+3*b,0+3*s,30+3*w,7+4*b,0];
}
function walk(a,h,p){
 const fast=a.state==='run',phase=(a.gait28||0),theta=phase*6.283185;
 p[0]=0;p[1]=(h?-99:-89)+Math.cos(theta*2)*3+(fast?7:0);p[3]=fast?.32:.11;
 for(let i=0;i<2;i++){
  const u=(phase+i*.5)%1,d=fast?.365:.5,t=clamp((u-d)/(1-d)),lift=Math.sin(Math.PI*t);
  const span=(h?(fast?160:96):a.cycle430||96)*.5*d/(h?.66:.72);
  p[5+3*i]=span*(u<d?1-2*u/d:-Math.cos(Math.PI*t));
  p[6+3*i]+= -lift*(fast?41:20);
  p[7+3*i]=lift*(.77-1.04*t);
  const swing=(i?-1:1)*Math.cos(theta);
  p[11+i*2]=(h?23:14)+(h?11:19)*swing;p[12+i*2]=(h?8:38)-8*swing;
 }
 p[15]=.48*Math.cos(theta);return p;
}
function strike(p,move,d,hero,reach=83){
 const close=hero?clamp((80-reach)/36):0;
 const kick=/kick|low/.test(move),upper=/upper/.test(move),far=/jab|punch1|cross2/.test(move);
 const w=ease((d+.107)/.107)*(1-ease((d-.014)/.142));
 const wind=ease((d+.22)/.105)*(1-ease((d+.115)/.104));
 const after=ease(d/.068)*(1-ease((d-.068)/.13));
 p[0]+=w*(kick?-18:15-6*close)-wind*8+5*after;p[1]+=wind*6+w*(upper?-4:4);
 p[2]+=w*(kick?-.21:.13);p[3]+=w*(kick?-.34:upper?-.17:.22)-wind*.1;
 p[4]-=.12*w;p[15]=(far?-1:1)*(w-.32*wind+.24*after);
 if(kick){
  p[8]+=w*(67-35*close);p[9]-=w*(move==='low'?41:101-9*close)+wind*44;p[10]-=.61*w;p[11]-=9*w;p[12]+=16*w;
 }else{
  p[6]-=8*w;p[7]+=.44*w;
  const k=far?13:11;
  const extension=hero?68-close*(far?34:16):52;
  p[k]+=(extension-p[k])*w-8*wind;
  p[k+1]+=(upper?13-42*ease((d+.013)/.094):/hook/.test(move)?-10:-4)*w+wind*12+after*6;
  if(upper){p[1]+=10*w-8*after;p[3]+=.13*w}
 }
 return p;
}
function down(a,h,p){
 const r=a.recoil410,up=a.state==='getup',t=up?1-clamp(a.stateTimer/(h?.34:.35)):r?clamp(r.age/.4):clamp((a.livingAge||0)/.4);
 const floor=[-35,-19,-1.54,-1.55,-1.48,46,-12,-.99,21,-11,-.51,53,-19,36,-17,0];
 const sit=[-32,-24,-.57,-.67,-.38,34,-12,-.18,17,-12,0,-24,45,31,15,0];
 const brace=[-16,-49,.22,.57,.37,-40,-12,.72,32,-12,0,34,53,30,11,.26];
 const crouch=[-8,-66,.31,.47,.14,-40,-12,.46,36,-12,0,26,29,33,12,.1];
 if(up)return smooth(t,[[0,floor],[.31,sit],[.61,brace],[.81,crouch],[1,p]]);
 const recoil=[-9,-75,-.18,-.49,-.71,-39,-12,.31,32,-27,-.33,26,18,34,11,-.35];
 const air=[-20,-45,-.77,-1.15,-1.26,28,-32,-.32,49,-51,-.51,44,-11,22,-26,-.26];
 const land=[-35,-16,-1.53,-1.58,-1.6,41,-13,-1,19,-34,-.63,51,-25,36,-17,.08];
 return smooth(t,[[0,a.livingStart||p],[.2,recoil],[.59,air],[.82,land],[1,floor]]);
}
function target(a,h){
 let p=guard(a,h),s=a.state;
 if(['knockdown','getup','dead'].includes(s))return down(a,h,p);
 if(s==='hurt'||(!h&&a.recoil410?.age<.32)){
  const r=a.recoil410||{age:a.livingAge||0,fold:-.3,neck:-.2,load:.14,dip:7,twist:.18};
  const t=r.age,amp=(lag)=>{let u=Math.max(0,t-lag);return ease(u/.071)*(1-ease((u-.08)/.29))};
  const load=(r.load||0)*(1-ease((t-.21)/.26)),body=r.fold>0;
  p[0]-=amp(.046)*12+load*7;p[1]+=amp(.057)*r.dip+load*13;
  p[2]+=amp(.035)*r.fold*.48+load*.13;p[3]+=amp(body?0:.017)*r.fold+load*.32;
  p[4]+=amp(body?.027:0)*(r.neck+r.fold)+load*.08;
  p[5]-=13*ease((t-.06)/.1)*(1-ease((t-.26)/.22));
  p[6]-=8*amp(.06);p[7]+=.23*amp(.077);p[15]=r.twist*amp(.012)*3;
  p[11]+=amp(.023)*2;p[12]+=amp(.041)*(body?15:8)+load*8;
  p[13]-=amp(.04)*9;p[14]+=amp(.02)*(body?6:18)+load*8;
  // A rear strike drives the upper body forward without reversing the feet.
  if(!h && r.dir===-1){
   const base=guard(a,h);
   for(const i of [0,2,3,4,5,7,15])p[i]=base[i]-.74*(p[i]-base[i]);
  }
  return p;
 }
 if(['walk','run','retreat'].includes(s))return walk(a,h,p);
 if(h&&/^punch|^kick/.test(s)){
  const sp=Living430.spec(s,a.style);return strike(p,s,sp.dur-a.stateTimer-sp.ant,h,a.reach430);
 }
 if(h&&s==='autocombo'){const b=Living430.auto[a.autoComboStep];if(b)return strike(p,b.move,a.autoComboElapsed-b.impact,h,a.reach430)}
 if(!h&&s==='attack'){
  const m=a.attack339?.move;return strike(p,'cross',m?m.duration-a.stateTimer-m.on:.16-a.stateTimer,h);
 }
 if(!h&&s==='telegraph'){p[0]-=9;p[3]-=.15;p[1]+=7;p[12]+=12}
 return p;
}
function use(a,h){
 if(h)return !a.weapon&&!Orion360.is(a)&&/^(idle|walk|run|punch[1-4]|kick[1-3]|autocombo|hurt|knockdown|getup)$/.test(a.state);
 return a.type==='thug'&&!a.isBoss&&a.arenaCostume===undefined&&(!a.artKey||a.artKey==='thug');
}
function tick(a,h,dt){
 if(!use(a,h)){a.livingPose=null;return}
 if(h){
   // One visual reach per strike. Collision queries continue to run every active tick.
   const beat=a.state==='autocombo'?a.autoComboStep:/^(punch|kick)/.test(a.state)?a.state:null;
   if(beat===null)a.reachBeat442=null;
   else if(beat!==a.reachBeat442){
    a.reachBeat442=beat;
    let dist=88;
    for(const e of Living430.fighters||[]){
     const dx=(e.x-a.x)*a.facing;
     if(dx>=0&&dx<dist&&Math.abs(e.y-a.y)<58&&!['knockdown','dead'].includes(e.state))dist=dx;
    }
    a.reach430=dist;
   }
   if(!Restore431.compareOld){a.livingPose=null;return}
 }
 const state=a.state+(a.state==='autocombo'?a.autoComboStep:a.recoil410?.chain||0);
 if(state!==a.poseState){a.livingAge=0;a.poseState=state;a.livingStart=a.livingPose}
 a.livingAge+=dt;
 const p=target(a,h);
 const duration=a.state==='hurt'?.065:/^(punch|kick)/.test(a.state)?.034:a.state==='autocombo'?.068:a.state==='attack'?.059:.112;
 a.livingPose=a.livingStart&&!['knockdown','getup'].includes(a.state)?mix(a.livingStart,p,ease(a.livingAge/duration)):p;
}
function ready(a,h){return !Living430.legacy&&use(a,h)&&imgs.every(i=>i.complete&&i.naturalWidth)}
function draw(c,a,h,legsOnly=false){
 const art=banks[+h]??=build(h),p=a.livingPose&&a.poseState===a.state+(a.state==='autocombo'?a.autoComboStep:a.recoil410?.chain||0)?a.livingPose:target(a,h);
 const hip=p.slice(0,2),mid=plus(hip,polar(p[2]-Math.PI/2,h?26:25)),neck=plus(mid,polar(p[3]-Math.PI/2,h?46:42));
 const bones=[];
 function place(name,o,end,width=1){
  const {tile,start,end:b}=art[name];
  c.save();c.translate(...o);c.rotate(angle(o,end));c.scale(length(o,end)/length(start,b),width);

  c.rotate(-angle(start,b));c.drawImage(tile,-start[0],-start[1]);c.restore();
  bones.push([o,end]);
 }
 function leg(i){
  const o=plus(hip,[i?6:-6,0]),k=5+i*3;
  const [knee,ankle]=solve(o,[p[k],p[k+1]],h?46:42,h?45:42,-1);
  place('boot',ankle,plus(ankle,polar(p[k+2],h?27:21)));
  place('shin',knee,ankle,1.04);place('thigh',o,knee,1.06);
 }
 function arm(far){
  const j=far?13:11,s=plus(neck,[(far?1:-1)*12+5*p[15]*(far?-1:1),10+(far?2:0)]);
  let [elbow,fist]=solve(s,plus(s,[p[j],p[j+1]]),h?32:30,h?38:30,1);
  if(p[3]<-1.25&&!far){
   const rest=ease((-p[3]-1.25)/.29);
   elbow=mix(elbow,plus(s,[h?32:30,-3]),rest);
   fist=mix(fist,plus(s,[h?69:59,-7]),rest);
  }else if(elbow[1]>-8||fist[1]>-8){
   const limit=Math.max(elbow[1],fist[1])+8;
   [elbow,fist]=solve(s,[fist[0],fist[1]-1.45*limit],h?32:30,h?38:30,1);
  }
  place('upper',s,elbow,1.08);place('lower',elbow,fist,1.06);
  if(!h&&far&&a.weapon&&!['dead','knockdown','getup'].includes(a.state)){
   c.save();c.translate(...fist);c.rotate(-.93+p[3]);c.scale(1.1,1.1);ManilaEnemyDynamics.prop(c,a.weapon);c.restore();
   c.save();c.beginPath();c.arc(...fist,4.5,0,7);c.clip();place('lower',elbow,fist,1.06);c.restore();
  }
 }
 c.save();c.scale(h?.66:.72,h?.66:.72);
 if(legsOnly){leg(0);leg(1);c.restore();return hip;}
 arm(true);leg(0);leg(1);place('waist',hip,mid);place('chest',mid,neck,1-.06*Math.abs(p[15]));
 place('head',neck,plus(neck,polar(p[4]-Math.PI/2,h?34:30)));arm(false);
 if(Living430.record)Living430.record(c,bones);
 if(Living430.overlay){c.lineWidth=1.8;c.strokeStyle='#78ebfc';c.fillStyle='#ffc756';for(const [o,b] of bones){
 c.beginPath();c.moveTo(...o);c.lineTo(...b);c.stroke();c.beginPath();c.arc(...o,3,0,7);c.fill()}}
 c.restore();return true;
}
return {tick,draw,ready,guard,legacy:false,overlay:false};
})();
