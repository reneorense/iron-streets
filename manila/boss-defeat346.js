/* Visual-only finisher: hold the existing dead actor until its grounded exit is complete. */
(function(root){
'use strict';
const REEL=.43,KNEEL=.99,FALL=1.70,FADE=2.14,TOTAL=2.65;
const seats=new WeakMap();
const media=root.matchMedia?.('(prefers-reduced-motion: reduce)');
const cap=x=>Math.min(1,Math.max(0,x));
const smooth=x=>{x=cap(x);return x*x*(3-2*x);};
const isReduced=()=>!!media?.matches;
function start(e,knockX=0){
 if(!e?.isBoss||e.defeat346)return false;
 const dir=Math.sign(knockX)||-Math.sign(e.facing)||1;
 e.defeat346={t:0,air:Math.max(0,Number(e.z)||0),dir,landed:false};
 e.state='dead';e.stateTimer=TOTAL;e.vx=0;e.vz=0;e.z=0;
 return true;
}
function pending(g){return !!g.enemies?.some(e=>e.state==='dead'&&e.defeat346&&e.defeat346.t<TOTAL);}
function step(e,dt,land){
 const d=e.defeat346;if(!d)return false;
 d.t=Math.min(TOTAL,d.t+Math.max(0,dt||0));
 e.stateTimer=TOTAL-d.t;
 if(!d.landed&&d.t>=FALL){d.landed=true;land?.(e);}
 return d.t>=TOTAL;
}
function pose(t,reduced=false){
 const phase=t<REEL?'reel':t<KNEEL?'kneel':t<FALL?'fall':t<FADE?'hold':t<TOTAL?'fade':'gone';
 const reel=smooth(t/.135)*(1-smooth((t-.22)/(REEL-.22)));
 const bend=smooth((t-.30)/.53);
 const topple=smooth((t-1.14)/(FALL-1.14));
 const alpha=1-smooth((t-FADE)/(TOTAL-FADE));
 return {phase,alpha,bend,topple,angle:reduced?(topple===1?1.48:0):reel*-.18+(-.10*bend+1.60*topple),
  travel:reduced?0:18*smooth(t/.37),art:t<.31?'hurt':'telegraph'};
}
function surface(){
 const c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(372,282):root.document?.createElement('canvas');
 if(!c)return null;
 c.width=372;c.height=282;return c;
}
function snapshot(e,art,paint){
 let pair=seats.get(e);if(!pair){pair={};seats.set(e,pair);}
 if(pair[art])return pair[art];
 const img=surface(),c=img?.getContext('2d');
 if(!c)return null;
 c.translate(182,260);
 if(!paint(c,{...e,state:art,stateTimer:0.25,flash:0,defeat346:null,bossMove:null,motion:null,boss337:null,guard341:null}))return null;
 pair[art]=img;return img;
}
function draw(ctx,e,foot,scale,paint){
 const d=e.defeat346;if(!d)return false;
 const reduce=isReduced(),v=pose(d.t,reduce);
 if(v.alpha<=0)return true;
 const img=snapshot(e,v.art,paint);if(!img)return false;
 const turn=e.facing<0?-1:1;
 const away=d.dir;
 const air=(reduce?0:d.air*(1-smooth(d.t/.29)));
 const shadow=28+27*v.topple;
 ctx.save();ctx.globalAlpha*=v.alpha;
 ctx.beginPath();
 ctx.ellipse(foot.sx+away*(v.travel+37*v.topple)*scale,foot.sy+3,shadow*scale,(8+2*v.topple)*scale,0,0,Math.PI*2);
 ctx.fillStyle='rgba(0,0,0,.39)';ctx.fill();
 ctx.translate(foot.sx+away*v.travel*scale,foot.sy-air);
 ctx.scale(turn*scale,scale);
 const side=away*turn;
 const lean=v.angle*side;
 // Rotate about the hip, then translate the lower end downward only as the body
 // lands. This keeps the torso near the ground rather than balancing on one ankle.
 const hip=-59*(1-.46*v.bend);
 const lieOffset=v.topple*(-hip-14);
 ctx.translate(0,hip+lieOffset);
 ctx.rotate(lean);
 ctx.translate(0,-hip);
 // Preserve the upper body's aspect. The lower band folds under the hips into
 // a distinctly shorter crouch before the separate topple, rather than shrinking
 // the whole fighter. One-pixel overlap hides the matte join.
 const footY=260,split=198,bottom=64;
 const lowerH=bottom*(1-.46*v.bend),upperBottom=-62*(1-.46*v.bend);
 ctx.drawImage(img,0,0,372,split+1,-182,upperBottom-(split+1),372,split+1);
 ctx.drawImage(img,0,split,372,bottom,-182,upperBottom-1,372,lowerH);
 ctx.restore();
 return true;
}
const api=Object.freeze({start,pending,step,draw,pose,isReduced,REEL,KNEEL,FALL,FADE,TOTAL});
if(typeof module==='object'&&module.exports)module.exports=api;else root.BossDefeat346=api;
})(typeof window!=='undefined'?window:globalThis);
