/* Manila 3.3.7 enemy presentation. Simulation, hitboxes, routes and AI stay upstream. */
(() => {
  'use strict';
  const prior=window.ManilaRosterArt;
  const all={...window.MANILA_ART};
  const heroArt=window.DOWNTOWN_SPRITES||{};
  for(const [k,d] of Object.entries(heroArt))all['downtown-'+k]={...d,baseHeight:175};
  const walks=window.MANILA_GAITS||{};
  const cache=new Map();
  function image(path){
    if(!path)return null;
    let im=cache.get(path);
    if(!im){im=new Image(); im.src=path; cache.set(path,im);}
    return im.complete&&im.naturalWidth?im:null;
  }
  // Measured in sprite-source pixels from the same foot/hip root as artwork.
  // Each row follows the sprite's guard, stride, anticipation and reach slots.
  const hands={
    knife:[[28,-141,-.52],[27,-113,.42],[35,-108,-.64],[78,-136,.08]],
    thug:[[35,-139,-.56],[33,-112,.44],[39,-109,-.68],[79,-136,.07]],
    bat:[[44,-129,-.84],[45,-85,.34],[26,-112,-1.01],[75,-137,.09]],
    pipe:[[42,-134,-.76],[29,-88,.38],[26,-110,-.93],[69,-135,.07]],
    suit:[[44,-137,-.45],[44,-96,.45],[43,-74,-.64],[64,-134,.03]],
    armored:[[51,-118,-.72],[48,-109,.34],[98,-133,.10]]
  };
  // Props in these sprite strips are already painted into the visible hands.
  const baked=new Set(['elite','samurai','shield']);
  const isCiv=e=>!!e?.m337&&(String(e.artKey||e.type).startsWith('marites'));
  const phase=e=>(((e.gait28||0)+(isCiv(e)&&!e.gait28?(e.animTime||0)*2.6:0))%1+1)%1;
  const moving=e=>['walk','run','retreat','stageexit'].includes(e.state)||isCiv(e)&&e.m337.mode==='scatter';
  function keyFor(e){
    if(e.type==='runner')return e.artKey||'downtown-runner';
    if(e.type==='brawler')return e.artKey||'downtown-heavy';
    if(e.type==='boxerBoss'||e.type==='streetking'&&e.downtownKind==='boxer')return 'downtown-boxer';
    if(e.type==='streetking')return e.artKey||'leather';
    return prior.keyFor(e);
  }
  function stateFrame(e,d,k) {
    const n=d.frames.length;
    if(k.startsWith('downtown-'))return window.downtownRoster334.select(e);
    if(isCiv(e)){
      if(e.m337.mode==='scatter')return Math.floor(phase(e)*2)%2?3:2;
      if(e.m337.mode==='chat')return Math.floor((e.animTime||0)*1.32)%2?1:0;
      return 0;
    }
    // The rematches use the same stance -> anticipation -> impact ordering.
    return prior.frame(e,n);
  }
  function sample(e) {
    const k=keyFor(e),d=all[k];
    if(!d?.frames?.length)return null;
    // Manila 3.3.9: distinct regular attack beat sprite choice.
    const beat=window.ManilaRegularAttacks339?.visual(e);
    let pose=stateFrame(e,d,k);
    if(beat){
      if(beat.pose===3)pose=k.startsWith('downtown-')?6:Math.min(3,d.frames.length-1);
      else if(beat.pose===2)pose=k.startsWith('downtown-')?5:d.frames.length>=4?2:0;
      else pose=0;
    }
    const f0=d.frames[pose]||d.frames[0];
    const scale=d.height/(d.baseHeight||d.frames[0][3]);
    let gait=null,chosen=null;
    if((moving(e)||beat?.stride!=null)&&walks[k]){
      const w=walks[k],im=image(w.atlas);
      if(im){gait=beat?.stride??Math.floor(phase(e)*w.frames.length)%w.frames.length;chosen={im,f:w.frames[gait],pose:isCiv(e)?2:1};}
    }
    if(!chosen){const im=image(d.atlas);if(!im)return null;chosen={im,f:f0,pose};}
    return {...chosen,k,gait,scale,beat};
  }
  function gripFor(e,m) {
    const hand=hands[m?.k]?.[m.pose];
    if(!e.weapon||!hand||!m||['dead','knockdown'].includes(e.state))return null;
    const [x,y,a]=hand;
    const dx=(m.f[6]||0)+(m.f[8]||0)*Math.max(0,(m.f[9]||0)-y),dy=m.f[7]||0;
    if(!window.ManilaProps?.known(e.weapon)&&!['bat','pipe','knife'].includes(e.weapon))return null;
    // The same sample and torso shifts are used for the sprite, grip and fingers.
    const scale=m.scale, angle=(e.weapon==='bottle'?a-.16:a)+(m.gait!=null?.12*Math.sin(phase(e)*Math.PI*2):0);
    return {x:(x+dx)*scale,y:(y+dy)*scale,angle,sourceX:m.f[0]+m.f[4]+x+dx,sourceY:m.f[1]+m.f[5]+y+dy};
  }
  function prop(ctx,kind){
    if(window.ManilaProps?.weapon(ctx,kind))return true;
    const length={bat:48,pipe:52,knife:24}[kind];
    if(!length)return false;
    const h={bat:4.1,pipe:3.5,knife:2.9}[kind], g=ctx.createLinearGradient(0,-h,0,h);
    if(kind==='bat'){g.addColorStop(0,'#c39370');g.addColorStop(.6,'#765137');g.addColorStop(1,'#503626');}
    else{g.addColorStop(0,'#dbd7c8');g.addColorStop(.55,'#8b9290');g.addColorStop(1,'#45494c');}
    ctx.fillStyle=g;ctx.strokeStyle='#252629';ctx.lineWidth=.9;ctx.lineJoin='round';
    ctx.beginPath();ctx.moveTo(-7,-h*.65);ctx.lineTo(6,-h*.65);ctx.lineTo(length-2,-h);ctx.lineTo(length,kind==='knife'?-.4:-h*.28);
    ctx.lineTo(length-2,h*.7);ctx.lineTo(7,h*.62);ctx.lineTo(-7,h*.5);ctx.closePath();ctx.fill();ctx.stroke();
    if(kind==='knife'){ctx.fillStyle='#685442';ctx.fillRect(-7,-3,10,6);ctx.fillStyle='#a48966';ctx.fillRect(4,-4.5,2,9);}
    else if(kind==='pipe'){ctx.strokeStyle='#d7d8d0';ctx.beginPath();ctx.ellipse(length-1,0,1.45,h*.64,0,0,Math.PI*2);ctx.stroke();}
    return true;
  }
  // Called only by drawEnemy, after this renderer. True means the old loose prop must not draw.
  function handles(e) {
    const k=keyFor(e);
    if(baked.has(k))return true;
    if(!e.weapon||!hands[k])return false;
    const pose=e.recoil410&&['hurt','getup'].includes(e.state)?{...e,state:'idle'}:e;
    return !!gripFor(pose,sample(pose));
  }
  function draw(ctx,e,game){
    if(window.downtownRoster334?.isRealistic()===false)return prior.draw(ctx,e,game);
    const m=sample(e);
    if(!m)return prior.draw(ctx,e,game);
    const [x,y,w,h,ax,ay]=m.f,k=m.k,s=m.scale;
    const haptic=(e.state==='idle'||e.state==='walk')&&e.motion?.remain>0&&e.type!=='biker' ? Math.sin((e.motion.remain/(e.motion.total||1))*Math.PI):0;
    ctx.save();
    ctx.translate(0,m.beat?.bob||0);
    ctx.rotate(haptic*(e.motion?.answer==='hold'?-.025:.034) + (window.ManilaRegular338?.posture(e,m)||0) + (m.beat?.lean||0));
    const polished=e.type==='crocBoss'&&window.CrocPolish339?.drawFrame(ctx,m.im,m.f,-ax*s,-ay*s,w*s,h*s,e,game);
    if(!polished)ctx.drawImage(m.im,x,y,w,h,-ax*s,-ay*s,w*s,h*s);
    if(m.beat?.stride!=null){
      // Restrained motion accent at the lower silhouette rather than another full-body frame blend.
      ctx.save();ctx.strokeStyle='rgba(221,203,170,.61)';ctx.lineWidth=1.7;
      ctx.beginPath();ctx.moveTo(14,-20);ctx.quadraticCurveTo(34,-26,53,-20);ctx.stroke();ctx.restore();
    }
    const grip=gripFor(e,m);
    if(grip){
      ctx.save();ctx.translate(grip.x,grip.y);ctx.rotate(grip.angle);
      const z=e.weapon==='bottle'?.80:1;
      ctx.scale(z,z);prop(ctx,e.weapon);ctx.restore();
      // Texture the visible fingers back over the grip so the prop doesn't sit on top of an open hand.
      const R=4.1;
      if(grip.sourceX-R>=x&&grip.sourceY-R>=y&&grip.sourceX+R<=x+w&&grip.sourceY+R<=y+h){
        ctx.save();ctx.beginPath();ctx.arc(grip.x,grip.y,R*s,0,2*Math.PI);ctx.clip();
        ctx.drawImage(m.im,grip.sourceX-R,grip.sourceY-R,2*R,2*R,grip.x-R*s,grip.y-R*s,2*R*s,2*R*s);
        ctx.restore();
      }
    }
    ctx.restore();
    return true;
  }
  const ready=k=>{const d=all[k];return !!(d?.frames?.length&&image(d.atlas));};
  const use=e=>window.downtownRoster334?.isRealistic()!==false&&(ready(keyFor(e))||prior.use(e));
  window.ManilaEnemyDynamics=Object.freeze({sample,keyFor,handles,gripFor,prop,walks,readyGait:k=>!!image(walks[k]?.atlas)});
  window.ManilaRosterArt=Object.freeze({...prior,ready,use,draw,keyFor,keys:Object.keys(all)});
})();
