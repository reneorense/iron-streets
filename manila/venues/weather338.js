/* Late-90s Manila venue looks. Pure render/update additions; no route or combat changes. */
(() => {
  'use strict';
  const market = new Image();
  market.src = 'manila/venues/quiapo-palengke339.webp';
  const m = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const nextDelay = [14.1, 12.9, 16.4, 13.3, 15.9];
  const salt = n => {const x=Math.sin(n*91.178+12.713)*43758.5453;return x-Math.floor(x);};
  const stage2 = lvl => lvl?.id === 2;
  const wetStage = lvl => stage2(lvl) || lvl?.id === 7;
  const reset = (g,lvl) => {
    g.venueWx338 = stage2(lvl) ? {clock:0, next:7.25, flash:-100, thunder:Infinity, sx:0, strikes:0, rumbles:0} : null;
  };
  function tick(g,lvl,dt,audio,w){
    if(!stage2(lvl)||g.state!=='playing')return;
    if(!g.venueWx338)reset(g,lvl);
    const s=g.venueWx338;
    s.clock+=Math.min(.13,Math.max(0,dt));
    if(s.clock>=s.next){
      s.flash=s.clock;
      s.sx=w*(.22+.56*salt(s.strikes+59));
      s.thunder=s.clock+.68+.44*salt(s.strikes+234);
      s.next=s.clock+nextDelay[s.strikes%nextDelay.length];
      s.strikes++;
      audio?.sfx?.('storm_lightning',s.sx);
    }
    if(s.clock>=s.thunder){
      s.thunder=Infinity;
      s.rumbles++;
      audio?.sfx?.('storm_thunder',s.sx);
    }
  }
  function flashAmount(g,lvl,save){
    if(!stage2(lvl)||m?.matches||save?.shake===false||!g.venueWx338)return 0;
    const s=g.venueWx338,t=s.clock-s.flash;
    if(t<0||t>.31)return 0;
    const ease=Math.pow(1-t/.31,1.55);
    // One restrained glow, never repeated rapid frames or solid white.
    return .20*ease*Math.min(1,.45+t/.027);
  }
  function drawMarket(ctx,g,w,h,factor=.90){
    return ManilaScenery342.draw(ctx,market,5,g.cameraX,w,h,factor,{bg:'#7f8d94',ground:'#989185'});
  }
  function road(ctx,g,lvl,w,h,route,project,save){
    if(!wetStage(lvl))return;
    const storm=stage2(lvl),t=g.time||0,boost=flashAmount(g,lvl,save);
    const start=Math.floor((g.cameraX-240)/80)*80,end=g.cameraX+w+260;
    const points=(part)=>{const out=[];for(let x=start;x<=end+80;x+=80){const l=route(lvl,x);out.push(project(x,l.center+part*l.half,0));}return out;};
    const rear=points(-.94),front=points(.97).reverse();
    ctx.save();
    ctx.beginPath();
    [...rear,...front].forEach((pt,i)=>i?ctx.lineTo(pt.sx,pt.sy):ctx.moveTo(pt.sx,pt.sy));
    ctx.closePath();ctx.clip();
    ctx.fillStyle=storm?'rgba(20,37,59,.21)':'rgba(18,39,71,.16)';
    ctx.fillRect(-w,-h,w*3,h*3);
    for(let x=Math.floor((g.cameraX-240)/180)*180+90;x<=end;x+=180){
      const pick=salt(x+lvl.id),warm=storm?((Math.round(x/180)&1)===1):pick>.63;
      const lane=route(lvl,x);
      const laneY=lane.center+(pick-.5)*lane.half*.44;
      const p=project(x,laneY,0);
      const scale=Math.min(1.4,Math.max(.58,p.scale||1));
      const pw=scale*(48+80*salt(x+82)),ph=scale*(14+25*salt(x+39));
      const rgb=warm?(storm?'236,180,123':'213,151,102'):(storm?'141,180,231':'162,194,248');
      const base=(storm?.155:.093)+boost*.46;
      ctx.save();ctx.translate(p.sx,p.sy);ctx.scale(1,ph/pw);
      const g1=ctx.createRadialGradient(0,0,0,0,0,pw);
      g1.addColorStop(0,`rgba(${rgb},${base})`);
      g1.addColorStop(.46,`rgba(${rgb},${base*.47})`);
      g1.addColorStop(1,`rgba(${rgb},0)`);
      ctx.fillStyle=g1;ctx.fillRect(-pw,-pw,pw*2,pw*2);ctx.restore();
      if(save?.quality!=='low'){
        const count=storm?6:4;
        for(let j=0;j<count;j++){
          const phase=salt(x+j*93), ripple=m?.matches?0:Math.sin(t*(1.7+phase*1.3)+x+j*3);
          const sy=p.sy+(j-count*.5)*ph*.24;
          const wid=pw*(.19+phase*.31)*(1+ripple*.12);
          const alpha=(storm?.073:.047)*(1+ripple*.17)+boost*.115;
          ctx.fillStyle=`rgba(${rgb},${alpha})`;
          ctx.fillRect(p.sx-wid*.5+pw*(phase-.5)*.58,sy,wid,1.05);
        }
      }
    }
    ctx.restore();
  }
  function sky(ctx,g,lvl,w,h,save){
    if(!stage2(lvl))return;
    const dusk=ctx.createLinearGradient(0,0,0,h);
    dusk.addColorStop(0,'rgba(18,28,51,.24)');
    dusk.addColorStop(.62,'rgba(32,52,78,.12)');
    dusk.addColorStop(1,'rgba(5,9,21,.12)');
    ctx.save();ctx.fillStyle=dusk;ctx.fillRect(0,0,w,h);
    const a=flashAmount(g,lvl,save);
    if(a>0){
      const x=g.venueWx338.sx;
      const glow=ctx.createRadialGradient(x,h*.11,1,x,h*.11,w*.68);
      glow.addColorStop(0,`rgba(181,211,252,${a})`);
      glow.addColorStop(.53,`rgba(162,195,241,${a*.55})`);
      glow.addColorStop(1,'rgba(136,174,238,0)');
      ctx.globalCompositeOperation='screen';
      ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    }
    ctx.restore();
  }
  function rider(e,lvl,wave,slot){
    if(lvl.id===5&&e.type==='biker'&&((wave+slot)&1)){
      e.artKey='biker-standard';
      e.name='Lando “Garahe” Abad • Street Rider';
    }
    return e;
  }
  window.ManilaVenues338=Object.freeze({reset,tick,road,sky,flashAmount,drawMarket,rider,
    marketReady:()=>!!(market.complete&&market.naturalWidth)});
})();
