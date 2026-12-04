/* Approach parallax: two tiny, horizontal decorative offsets only. */
(function (root) {
  'use strict';
  const states = new WeakMap();
  const clamp = (a, l, h) => Math.max(l, Math.min(h,a));
  const ease = t => {t=clamp(t,0,1);return t*t*(3-2*t);};
  const reduced=()=>!!root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const sleeping=(g,enabled)=>{
    const p=g.player;
    return !enabled||reduced()||!p||g.state!=='playing'&&g.state!=='paused'||
      !!(g.story23||g.cutIn||g.bossIntroTimer>0||g.fade25>0||g.arena23||
         p.state==='stageexit'||p.state==='supercombo'||p.state==='victory'||p.state==='defeat');
  };
  function state(g){
    let s=states.get(g);
    if(!s||s.p!==g.player||s.stage!==g.levelIdx){
      s={p:g.player,stage:g.levelIdx,v:0,goal:0};
      states.set(g,s);
    }
    return s;
  }
  function tick(g, gate, dt, enabled=true){
    const s=state(g);
    if(sleeping(g,enabled)){s.v=s.goal=0;return;}
    if(g.state==='paused')return;
    let next=0;
    if(Number.isFinite(gate)&&!g.waveActive&&g.lockX===null&&gate>8){
      const remaining=gate-g.cameraX;
      const span=Math.min(276,gate*.90);
      if(remaining>=-1&&remaining<span)next=ease(1-remaining/span);
    }
    s.goal=next;
    // Graceful release in the locked fight; no kick or snap at the threshold.
    const t=clamp(Number(dt)||0,0,.05);
    s.v+= (next-s.v)*(1-Math.exp(-t*(next>s.v?5.7:4.7)));
    if(s.v<.001)s.v=0;
  }
  function around(g,key,enabled=true,strength=1){
    if(sleeping(g,enabled))return 0;
    const s=state(g);if(s.v===0)return 0;
    const amount=clamp(Number(strength)||1,.7,1.25);
    return key==='far' ? clamp(-8*s.v*amount,-9.8,0)
         : key==='near'? clamp(6*s.v*amount,0,7.4) : 0;
  }
  const snapshot=g=>{const {v,goal}=state(g);return {v,goal};};
  root.ManilaApproachCamera346=Object.freeze({tick,around,snapshot});
})(typeof window==='undefined'?globalThis:window);
