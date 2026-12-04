/* Render-only 3.3.8 sprites. Each pose uses a fixed image scale with a
 * independently measured hip/root, lowest boot and grip anchor. */
(() => {
  'use strict';
  const M=window.Ren338Atlas;
  const images=Object.fromEntries(Object.keys(M).map(k=>{const i=new Image();i.src='manila/ren338/'+k+'.webp';return [k,i];}));
  const loc=i=>['stride',i], fight=i=>['combat',i], act=i=>['reaction',i];
  // Anatomical right hand: traced the nearer upper arm into its knuckles on
  // each raster. The old sockets mostly took the furthest-forward fist, which
  // swapped arms as the feet passed. Facing mirrors the whole attached rig.
  const RIGHT_HAND=Object.freeze({
    stride:[[58,71,-.75],[28,115,-.31],[63,106,-.30],[113,81,-.33],[90,92,-.32],[43,78,-.36],[32,72,-.38],[154,49,-.65]],
    // Rear-hand cross rolls the same shoulder forward into the swing.
    combat:{0:[84,56,-.74],2:[171,37,.12],3:[44,52,-.72]},
    reaction:{0:[51,55,-.62],1:[48,62,-.68],2:[59,75,-.56],3:[115,52,.27],5:[77,62,-.79],6:[92,91,-.74]}
  });
  const gripFor=(sheet,frame)=>RIGHT_HAND[sheet]?.[frame]||null;
  const cycle=(p,n)=>Math.floor((((p.gait28||0)%1+1)%1)*n)%n;
  const HIT={jab:1,cross:2,hook:3,flurry:2,kick:5,sidekick:5,low:7,upper:6};
  const phase=(e,h,window)=>e<h?'wind':e<h+window?'hit':'reset';
  function move(m,part){
    if(part==='hit')return m==='airkick'?act(1):fight(HIT[m]??1);
    if(part==='reset')return m==='airkick'?act(0):(/kick/.test(m)?fight(4):loc(0));
    return (/kick/.test(m)?fight(4):m==='upper'?fight(7):fight(0));
  }
  function select(p,opts){
    const st=p.state;
    const moving=st==='walk'||st==='stageexit';
    if(moving)return loc([1,2,3,4][cycle(p,4)]);
    if(st==='run')return loc([5,6,7,6][cycle(p,4)]);
    if(st==='jump')return act(0);
    if(st==='jumpkick')return act(1);
    if(st==='hurt')return act(2);
    if(st==='knockdown'||st==='defeat')return act(3);
    if(st==='getup')return p.weapon?act(5):act(4);
    if(st==='land')return act(5);
    if(st==='victory')return fight(6);
    if(st==='parry')return p.stateTimer>.145?fight(0):fight(3);
    if(st==='flurry')return fight(Math.floor(p.animTime*26)%2?1:2);
    if(st==='autocombo'){
      const step=opts.auto[p.autoComboStep]||opts.auto[opts.auto.length-1];
      return move(step.move,phase(p.autoComboElapsed||0,step.impact,.09));
    }
    if(st==='supercombo')return window.RenSuper339.pose(p,opts.superMove);
    if(st.startsWith('weapon_')||/^punch|^kick/.test(st)||st==='groundsmash'||st==='special'){
      const s=opts.attackSpec(st,p.style), elapsed=s.dur-Math.max(0,p.stateTimer);
      // Existing game contact timing is the authority; this does not alter hitboxes or state.
      const impact=elapsed>=s.ant&&elapsed<=s.ant+s.str+s.imp;
      if(st.startsWith('weapon_'))return impact?fight(2):act(6);
      if(st==='special')return impact?fight(elapsed<s.ant+s.str*.52?6:5):fight(0);
      const kind=st==='groundsmash'?'low':st.startsWith('kick')?'sidekick':st==='punch2'?'cross':st==='punch4'?'upper':'jab';
      return move(kind,impact?'hit':elapsed<s.ant?'wind':'reset');
    }
    return p.weapon?act(6):loc(0);
  }
  function ready(){
    return Object.values(images).every(i=>i.complete&&i.naturalWidth>0);
  }
  function draw(ctx,p,opts){
    if(!ready())return false;
    const [sheet,frame]=select(p,opts),data=M[sheet][frame],img=images[sheet];
    if(!data)return false;
    const {r,root,boot,tilt=0}=data;
    const grip=gripFor(sheet,frame);
    const sc=128/195;
    const x=-root*sc,y=-boot*sc+tilt,w=r[2]*sc,h=r[3]*sc;
    const carried=p.weapon&&grip&&!['special','autocombo','supercombo','defeat','victory'].includes(p.state);
    let breathing=p.state==='idle'?.38*Math.sin((p.animTime||0)*3.4):0;
    ctx.save();
    ctx.imageSmoothingEnabled=true;
    ctx.imageSmoothingQuality='high';
    const grade=opts.film?'saturate(.88) contrast(.98) brightness(1.025)':'none';
    ctx.filter=grade;
    const blit=(dx=0,dy=0)=>ctx.drawImage(img,...r,x+dx,y+dy,w,h);
    const attached=()=>{
      if(!carried)return;
      const [gx,gy,angle]=grip,atX=x+gx*sc,atY=y+breathing+gy*sc;
      ctx.save();
      ctx.filter='none';
      opts.carry(p.weapon,{x:atX,y:atY,angle},1);
      // Paint the same knuckles back over the center of the handle with a
      // tight rounded mask, using identical grading to the surrounding wrap.
      ctx.filter=grade;
      ctx.beginPath();ctx.ellipse(atX,atY,4.6,4.0,angle,0,Math.PI*2);ctx.clip();
      blit(0,breathing);
      ctx.restore();
    };
    if(opts.reflection&&p.z===0&&p.state!=='defeat'&&p.state!=='knockdown'){
      ctx.save();ctx.globalAlpha*=.12;ctx.scale(1,-.31);blit(0,breathing);attached();ctx.restore();
    }
    if(opts.quality!=='low'&&p.state==='supercombo'&&p.superPhase==='combo'){
      ctx.save();ctx.globalAlpha*=.22;blit(-12,-2);ctx.restore();
    }
    blit(0,breathing);
    attached();
    if(p.flash>0){ctx.globalCompositeOperation='screen';ctx.globalAlpha*=.32;ctx.filter='brightness(2.2)';blit(0,breathing);}
    ctx.restore();
    return true;
  }
  window.Ren338={draw,select,ready,gripFor};
})();
