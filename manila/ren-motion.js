/* Iron Streets Manila test – Ren's render-independent, fixed-step controls. */
(function (root) {
  'use strict';
  const INPUT_WINDOW=.32, FREEZE_GRACE=.10;
  const ACTIONS=new Set(['jump','punch','kick','special','parry']);
  function enqueue(p,act){
    if(p&&ACTIONS.has(act))p.inputBuffer={act,ttl:INPUT_WINDOW,freezeGrace:FREEZE_GRACE};
  }
  function age(p,dt,hitStop){
    const a=p?.inputBuffer;
    if(!a||!(dt>0))return;
    // Spend only a bounded grace period on impact freeze; cinematics still expire input.
    const grace=hitStop?Math.min(dt,Math.max(0,a.freezeGrace||0)):0;
    a.freezeGrace=Math.max(0,(a.freezeGrace||0)-grace);
    a.ttl-=dt-grace;
    if(a.ttl<=0)p.inputBuffer=null;
  }
  function consume(p,accept){
    const a=p?.inputBuffer;
    if(!a||a.ttl<=0||!accept.includes(a.act))return null;
    p.inputBuffer=null;
    return a.act;
  }
  function axes(kb,touch){
    let x=(kb.right?1:0)-(kb.left?1:0),y=(kb.down?1:0)-(kb.up?1:0);
    if(!x&&!y){x=touch.x||0;y=touch.y||0;}
    const length=Math.hypot(x,y);
    const cap=Math.max(1,length);
    return {x:x/cap,y:y/cap};
  }
  function axis(current,target,dt,isLane,airborne=false){
    const reversing=target!==0&&current*target<0;
    if(airborne){
      const response=target===0?8:reversing?16:11;
      return current+(target-current)*(1-Math.exp(-response*dt));
    }
    let accel=isLane?(target===0?2060:reversing?2530:1830):(target===0?2640:reversing?3700:2250);
    // Strong initial response, softer matching near top speed; do not overshoot.
    if(target!==0&&!reversing)accel*=.84+.16*Math.min(1,Math.abs(target-current)/Math.max(1,Math.abs(target)));
    const d=target-current,step=accel*dt;
    return current+Math.max(-step,Math.min(step,d));
  }
  root.IronRenMotion={enqueue,age,consume,axes,axis};
})(globalThis);
