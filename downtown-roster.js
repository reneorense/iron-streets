/* Iron Streets Downtown: original articulated canvas artwork.
   Coordinates are measured from the planted feet; this module changes no combat logic. */
(function () {
'use strict';
const roster = {
  runner: {
    hip: 64, chest: 94, head: 113, width: 18, pitch: 9, step: 19, low: 12,
    skin: ['#c48d64','#8c5943','#563a34'], top: ['#a97151','#744c42','#362e34'],
    lower: ['#5a7780','#455863','#263340'], shoes: ['#b5aaa0','#7e7675','#32343d'],
    trim:'#d1a276', shirt:'#9b654a', silhouette:'runner'
  },
  heavy: {
    hip: 60, chest: 95, head: 113, width: 28, pitch: 4, step: 13, low: 6,
    skin: ['#aa8064','#805746','#4e3734'], top: ['#7a8579','#535f59','#283637'],
    lower: ['#756a60','#4e4849','#2b2e35'], shoes: ['#676564','#45474a','#292d34'],
    trim:'#aa9d79', shirt:'#a39380', silhouette:'heavy'
  },
  boxer: {
    hip: 71, chest: 111, head: 129, width: 24, pitch: 3, step: 14, low: 8,
    skin: ['#b88465','#895942','#553936'], top: ['#9c7776','#674a54','#382f3d'],
    lower: ['#57667a','#3c465d','#292d40'], shoes: ['#b7a99c','#7e7576','#35343c'],
    trim:'#c7ac85', shirt:'#b89a89', silhouette:'boxer'
  }
};
const aliases={thug:'heavy',streetking:'boxer',enforcer:'heavy',boss:'boxer',exboxer:'boxer',rainShell:'heavy',shell:'heavy',brawler:'heavy',jogger:'runner'};
const edge='#1e222a';
const cap=(n,a,b)=>Math.max(a,Math.min(b,n));
function gradient(c,x1,y1,x2,y2,col) {
  const g=c.createLinearGradient(x1,y1,x2,y2);
  col.forEach((v,i)=>g.addColorStop(i/(col.length-1),v));
  return g;
}
function outline(c,color,width=1.1){if(color){c.lineJoin='round';c.lineCap='round';c.strokeStyle=color;c.lineWidth=width;c.stroke();}}
function shape(c, fill, trace, border=edge, width=1.05) {
  c.beginPath();trace();if(fill){c.fillStyle=fill;c.fill();}outline(c,border,width);
}
function poly(c, points, fill, border=edge, width=1.05) {
  shape(c,fill,()=>{c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);c.closePath();},border,width);
}
function ink(c,points,color,w=1){shape(c,null,()=>{c.moveTo(...points[0]);for(const p of points.slice(1))c.lineTo(...p);},color,w);}
function segment(c,x,y,x2,y2,a,b,col) {
  if(Math.hypot(x2-x,y2-y)<0.4)return;
  c.save();c.translate(x,y);c.rotate(Math.atan2(y2-y,x2-x));
  const l=Math.hypot(x2-x,y2-y);
  const g=gradient(c,0,-a,0,a,col);
  shape(c,g,()=>{c.moveTo(-a*.45,-a*.73);c.quadraticCurveTo(l*.26,-a*1.06,l*.57,-(a+b)*.52);c.lineTo(l+b*.34,-b*.82);c.quadraticCurveTo(l+b*.82,0,l+b*.28,b*.82);c.quadraticCurveTo(l*.58,(a+b)*.40,0,a*.83);c.quadraticCurveTo(-a*.76,a*.54,-a*.45,-a*.73);c.closePath();});
  c.restore();
}
function shoe(c,x,y,p,back,k){
  c.save();c.translate(x,y);const box=k==='boxer', bulk=k==='heavy';
  const col=back?[p.shoes[1],p.shoes[2]]:p.shoes;
  const toe=bulk?17:15, heel=bulk?-7:-6;
  poly(c,[[heel,-3],[heel+.3,box?-12:-6],[1,box?-12:-7],[4,-5],[toe-3,-5.7],[toe,-3],[toe,0],[heel,0]],gradient(c,0,-10,0,0,col));
  ink(c,[[heel+.4,-1.2],[toe-2,-1.15]],bulk?'#8d8070':'#a7988b',1.05);
  if(!bulk)for(let j=0;j<3;j++)ink(c,[[1+j*2,-6+j*.31],[4+j*2,-4.8+j*.26]],box?'#bdad9a':'#d2bbb0',.72);
  c.restore();
}
function leg(c,hip,knee,foot,p,k,back){
  const thick=k==='heavy', runner=k==='runner';
  const trousers=back?[p.lower[1],p.lower[2],p.lower[2]]:p.lower;
  const skin=back?[p.skin[1],p.skin[2],p.skin[2]]:p.skin;
  const to=(f)=>[knee[0]+(foot[0]-knee[0])*f,knee[1]+(foot[1]-knee[1])*f];
  const cuff=to(thick?.90:.19);
  segment(c,...hip,...knee,thick?10:runner?7.9:9.3,thick?8:runner?6.6:7.2,trousers);
  if(thick)segment(c,...knee,...cuff,8.1,5.9,trousers);
  else {
    segment(c,...knee,...cuff,6.6,k==='boxer'?6.2:5.7,trousers);
    segment(c,...cuff,...to(.84),runner?4.6:5.9,runner?3.7:4.6,skin);
    segment(c,...to(.71),foot[0],foot[1]-4,runner?4.3:5.2,runner?3.8:4.8,back?['#736b66','#494548']:['#b8a99c','#928376','#494548']);
    if(!back){
      const dx=knee[0]-hip[0],dy=knee[1]-hip[1];
      const seam=k==='runner'?'#b89577':'#c1a88c';
      ink(c,[[hip[0]+6,hip[1]+4],[hip[0]+dx*.57+6,hip[1]+dy*.57],[knee[0]+5,knee[1]+3],[cuff[0]+4,cuff[1]-1]],seam,1.45);
      ink(c,[[to(.81)[0]-3,to(.81)[1]],[to(.81)[0]+4,to(.81)[1]-.4]],k==='runner'?'#775455':'#82776b',.92);
    }
  }
  if(thick&&!back){
    ink(c,[[hip[0]+6,hip[1]+5],[knee[0]+5,knee[1]+3],[cuff[0]+4,cuff[1]-5]],'#82786b',1.1);
    ink(c,[[knee[0]-6,knee[1]-2],[knee[0]+1,knee[1]+1],[knee[0]+4,knee[1]]],'#342f34',1.15);
  }
  shoe(c,foot[0],foot[1],p,back,k);
}
function fist(c,x,y,p,k,back,angle) {
  c.save();c.translate(x,y);c.rotate(angle);
  const wrapped=k==='boxer', r=wrapped?6.1:k==='heavy'?5.6:4.5;
  const skin=wrapped?['#b2a295','#8b756d','#51464a']:p.skin;
  const col=back?[skin[1],skin[2]]:skin;
  shape(c,gradient(c,0,-r,0,r,col),()=>{c.moveTo(-r*.8,-r*.46);c.quadraticCurveTo(-r*.13,-r*1.1,r*.78,-r*.71);c.quadraticCurveTo(r*1.24,-r*.3,r*.98,r*.42);c.quadraticCurveTo(r*.4,r*.98,-r*.74,r*.68);c.closePath();},edge,.99);
  ink(c,[[-r*.22,-r*.56],[-r*.49,r*.44]],wrapped?'#d2b8a3':skin[0],.82);
  if(wrapped){ink(c,[[r*.32,-r*.52],[r*.09,r*.46]],'#b9a290',.9);ink(c,[[r*.78,-r*.45],[r*.54,r*.49]],'#b5a499',.78);}
  else ink(c,[[r*.35,-r*.3],[r*.51,r*.27]],skin[2],.63);
  c.restore();
}
function arm(c,s,el,ha,p,k,back) {
  const bulky=k==='heavy', boxer=k==='boxer';
  const col=p[bulky?'top':'skin'];
  const inkCol=back?[col[1],col[2],col[2]]:col;
  segment(c,...s,...el,bulky?9.4:boxer?7.4:5.6,bulky?7:boxer?5.7:4.1,inkCol);
  segment(c,...el,...ha,bulky?7:boxer?5.4:4.3,bulky?4.8:boxer?4.2:3.15,inkCol);
  if(bulky&&!back)ink(c,[[el[0]-3,el[1]-2],[el[0]+1,el[1]+3]],'#829083',1.05);
  if(!bulky&&!back){
    const a=.27,b=.58;
    ink(c,[[s[0]+(el[0]-s[0])*a-((el[1]-s[1])*.045),s[1]+(el[1]-s[1])*a],[s[0]+(el[0]-s[0])*b,s[1]+(el[1]-s[1])*b]],p.skin[0],.75);
  }
  fist(c,...ha,p,k,back,Math.atan2(ha[1]-el[1],ha[0]-el[0]));
}
function body(c,x,y,w,p,k){
  c.save();c.translate(x,y);const bulky=k==='heavy', boxer=k==='boxer', lean=k==='runner';
  const l=p.chest-p.hip, ww=w;
  const g=gradient(c,-ww,-7,ww,-l*.5,[p.top[2],p.top[1],p.top[0],p.top[1]]);
  shape(c,g,()=>{
    c.moveTo(-ww*.57,-l+3);c.quadraticCurveTo(-ww*.37,-l-4,-ww*.03,-l+1);
    c.quadraticCurveTo(ww*.38,-l-4,ww*.66,-l+3);
    c.quadraticCurveTo(ww*1.04,-l+12,ww*.66,-l+18);
    c.quadraticCurveTo(ww*.53,-9,ww*.56,2);
    c.quadraticCurveTo(0,7,-ww*.62,3);
    c.quadraticCurveTo(-ww*.61,-11,-ww*(bulky?.95:.74),-l+17);
    c.quadraticCurveTo(-ww*1.01,-l+6,-ww*.57,-l+3);c.closePath();
  });
  if(bulky){
    shape(c,gradient(c,-13,-l-4,15,-l+6,['#343e3d','#788475','#3e4b46']),()=>{c.moveTo(-18,-l+8);c.quadraticCurveTo(-17,-l-6,-7,-l-7);c.quadraticCurveTo(9,-l-9,14,-l+10);c.lineTo(7,-l+14);c.lineTo(-2,-l+6);c.closePath();});
    ink(c,[[5,-l+12],[9,-l+21],[8,-8],[9,1]],'#aea699',1.35);
    ink(c,[[7,-l+15],[9,-l+18]],'#c6b99c',2.05);
    ink(c,[[-13,-l+13],[-11,-l+22],[-3,-l+25]],'#8d9480',1.28);
    ink(c,[[-17,-11],[-8,-13],[-5,-10]],'#313c3b',1.6);
    ink(c,[[12,-13],[19,-11],[19,-9]],'#343d40',1.15);
    poly(c,[[-14,-l+16],[-6,-l+15],[-6,-l+10],[-14,-l+10]],'#897b60','#3c4540',.65);
    ink(c,[[-13,-l+13],[-7,-l+13]],'#b49a6f',.72);
    ink(c,[[-20,-l+22],[-15,-l+27],[-16,-4]],'#687365',1.05);
  } else {
    const color=lean?'#d1a276':'#b38f89';
    shape(c,p.skin[1],()=>{c.moveTo(-5,-l+1);c.lineTo(10,-l);c.quadraticCurveTo(6,-l+11,1,-l+10);c.quadraticCurveTo(-4,-l+8,-5,-l+1);c.closePath();});
    shape(c,null,()=>{c.moveTo(-5,-l+2);c.quadraticCurveTo(0,-l+16,8,-l+4);},color,1.27);
    ink(c,[[-ww*.6,-l+5],[-ww*.64,-l+12],[-ww*.47,-l+17]],color,1.3);
    ink(c,[[ww*.57,-l+8],[ww*.53,-l+15],[ww*.42,-l+18]],color,1.15);
    if(lean){
      c.font='bold 6px sans-serif';c.fillStyle='#bd9d80';c.fillText('17',.5,-l+22);
      ink(c,[[0,-l+15],[9,-l+16]],'#c28c6a',.93);
    }else{
      poly(c,[[-8,-l+17],[-5,-l+13],[2,-l+14],[4,-l+21],[-2,-l+24],[-7,-l+23]],'#b7a078','#5d454e',.7);
      ink(c,[[-5,-l+20],[-2,-l+16],[1,-l+20],[-4,-l+20]],'#70545a',.83);
    }
    ink(c,[[-9,-5],[-3,-8],[7,-6]],p.top[0],1.1);
    ink(c,[[-ww*.42,-12],[-ww*.25,-7],[-ww*.31,-3]],p.top[2],1.3);
  }
  poly(c,[[-ww*.60,0],[-ww*.59,4],[ww*.54,4],[ww*.57,.5]],bulky?'#394441':boxer?'#a48d79':'#625968',edge,.87);
  if(boxer)ink(c,[[-ww*.43,2],[ww*.37,2]],'#d0b69b',1.1);
  c.restore();
}
function head(c,x,y,p,k,bob){
  c.save();c.translate(x,y);c.rotate(bob);
  const box=k==='boxer', bulk=k==='heavy';
  if (k==='runner') c.scale(.86,.98);
  if (box) c.scale(1.06,1);
  const face=gradient(c,-11,-5,11,7,[p.skin[2],p.skin[1],p.skin[0],p.skin[1]]);
  poly(c,[[-5,6],[6,4],[8,15],[4,19],[-7,16]],p.skin[1],edge,1);
  shape(c,face,()=>{
    c.moveTo(-9,-8);c.quadraticCurveTo(-4,-15,5,-14);c.quadraticCurveTo(10,-13,11,-7);
    c.lineTo(12,-2);c.lineTo(15,1);c.lineTo(12,3);c.lineTo(11,7);c.quadraticCurveTo(10,12,3,12);
    c.quadraticCurveTo(-3,12,-7,7);c.quadraticCurveTo(-13,7,-12,1);c.lineTo(-12,-4);c.closePath();
  });
  shape(c,gradient(c,-7,-14,7,-3,['#474039','#292b2d','#1e2229']),()=>{
    c.moveTo(-11,2);c.quadraticCurveTo(-16,-7,-9,-13);c.quadraticCurveTo(-5,-17,3,-16);c.quadraticCurveTo(11,-17,12,-9);
    c.lineTo(10,-5);c.lineTo(7,-10);c.lineTo(0,-8);c.lineTo(-4,-3);c.lineTo(-6,0);c.lineTo(-8,-3);c.closePath();
  });
  if(bulk){
    shape(c,gradient(c,-11,-15,18,-4,['#454f46','#6f7666','#343f3d']),()=>{
      c.moveTo(-13,-6);c.quadraticCurveTo(-13,-16,-4,-17);c.quadraticCurveTo(8,-19,12,-11);c.lineTo(17,-8);c.quadraticCurveTo(20,-5,13,-5);c.lineTo(1,-6);c.lineTo(-11,-4);c.closePath();
    });
    ink(c,[[-9,-9],[-1,-10],[9,-9],[14,-8]],'#96917e',.91);
  } else {
    ink(c,[[-8,-12],[-4,-14],[3,-14],[8,-13]],box?'#8c847a':'#6b5946',1.1);
    if(leanMark(k))ink(c,[[-8,-6],[-5,-7],[-2,-7]],'#a88464',.75);
    if(box){ink(c,[[-10,-7],[-8,-3],[-7,0]],'#97918a',1.45);ink(c,[[-10,-10],[-4,-13],[2,-13],[8,-11]],'#8b8377',1.15);ink(c,[[4,7],[10,7],[8,11],[5,11]],'#51413e',1.0);ink(c,[[1,2],[3,4],[5,4]],'#725143',.65);}
  }
  shape(c,p.skin[1],()=>{c.ellipse(-7,2,2.65,3.25,-.3,0,Math.PI*2);},'#634639',.52);
  ink(c,[[3,-4],[7,-5],[9,-3]],'#3a302f',1.05);
  ink(c,[[5,-2],[9,-1.85]],'#2f282b',.72);
  ink(c,[[11,-.7],[13,1.1],[11,1.9]],p.skin[0],.7);
  ink(c,[[7,5.6],[11,5.25]],'#4b3432',.83);
  if(box)ink(c,[[8,-7],[8.5,-4.8]],'#ba8e7c',.8);
  c.restore();
}
const leanMark=k=>k==='runner';
function draw(c,kind,e,game){
  const k=Object.hasOwn(roster,kind)?kind:aliases[kind],p=roster[k];if(!p)return false;
  const state=e.state||'idle', t=e.animTime||0;
  const go=state==='walk'||state==='run'||state==='stageexit';
  const tele=state==='telegraph', attack=state==='attack'||state==='special';
  const gait=(e.gait28||go&&t*(k==='runner'?2.1:1.4)||0)*Math.PI*2;
  const a=go?Math.sin(gait):0;
  const th=Math.max(.13,e.cgStateMax||.30), dt=cap((e.stateTimer||0)/th,0,1);
  const recoil=tele?(k==='heavy'?-9:-6)*(1-.4*dt):0;
  const thrust=attack?(k==='runner'?18:k==='heavy'?16:12)*(dt>.8?.64:.64+.36*Math.sin(dt*Math.PI)):0;
  const bob=go?Math.abs(Math.cos(gait))*(k==='heavy'?2.2:3.5):Math.sin(t*4)*1.5;
  const breadth=p.width, lean=go?p.pitch:0;
  const lx=recoil+thrust+(tele?-2:0);
  const cDown=tele?(k==='boxer'?4:6):attack?(k==='heavy'?8:5):0;
  const hipsY=-p.hip+bob+cDown, shoulderY=-p.chest+bob+cDown;
  const feetA=[-8+a*p.step+(tele?-3:attack?-8:0),go?-Math.max(0,Math.cos(gait))*p.low:0];
  const feetB=[9-a*p.step+(attack?(k==='runner'?19:k==='heavy'?10:13):0),go?-Math.max(0,-Math.cos(gait))*p.low:0];
  const legA=[-7+(feetA[0]+7)*.48+(go?2:1),hipsY*.47+feetA[1]*.45];
  const legB=[8+(feetB[0]-8)*.52+(go?1:3),hipsY*.47+feetB[1]*.42];
  const shoulderX=lx+lean+(attack?(k==='runner'?8:k==='heavy'?4:2):0);
  c.save();
  leg(c,[-8+lx*.2,hipsY+1],legA,feetA,p,k,true);
  const backS=[shoulderX-breadth*.55,shoulderY+7];
  let backE=[shoulderX-16+a*6,shoulderY+29],backH=[shoulderX-8+a*10,shoulderY+44];
  if(k==='boxer'){backE=[shoulderX-7,shoulderY+24];backH=[shoulderX+13,shoulderY+4];}
  if(tele){backE=[shoulderX-18,shoulderY+24];backH=[shoulderX+(k==='boxer'?9:-6),shoulderY+(k==='boxer'?7:20)];}
  arm(c,backS,backE,backH,p,k,true);
  leg(c,[7+lx*.37,hipsY+1],legB,feetB,p,k,false);
  body(c,shoulderX-lean*.38,hipsY,breadth,p,k);
  head(c,shoulderX+3,-p.head+bob+cDown,p,k,tele?-.15:attack?.09:0);
  const frontS=[shoulderX+breadth*.57,shoulderY+8];
  let frontE=[shoulderX+breadth*.67-a*8,shoulderY+28],frontH=[shoulderX+breadth*.36-a*13,shoulderY+45];
  if(k==='boxer'){frontE=[shoulderX+14,shoulderY+27];frontH=[shoulderX+23,shoulderY+2];}
  if(tele){
    if(k==='runner'){frontE=[shoulderX+1,shoulderY+21];frontH=[shoulderX+17,shoulderY+9];}
    if(k==='heavy'){frontE=[shoulderX-4,shoulderY+17];frontH=[shoulderX+3,shoulderY-4];}
    if(k==='boxer'){frontE=[shoulderX+3,shoulderY+24];frontH=[shoulderX+17,shoulderY+2];}
  }
  if(attack){
    if(k==='heavy'){frontE=[shoulderX+31,shoulderY+5];frontH=[shoulderX+44,shoulderY+17];}
    else{frontE=[shoulderX+(k==='boxer'?34:26),shoulderY+(k==='boxer'?8:15)];frontH=[shoulderX+(k==='boxer'?53:44),shoulderY+(k==='boxer'?4:13)];}
  }
  arm(c,frontS,frontE,frontH,p,k,false);
  c.restore();return true;
}
window.drawDowntownFoe=draw;
})();
