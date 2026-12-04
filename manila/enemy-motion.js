/* Manila roster: render-independent motion and readable response windows.
 * This module never reads keys/touch input, sets invulnerability, changes damage,
 * or takes over the original hitboxes and special moves. */
(function (g) {
  'use strict';
  // name, attitude, visual cue, reaction, delay, duration, cooldown,
  // wind-up, recovery, crowd lane offset, pace modifier.
  const rows = {
    knife: ['Emil “Tiklop” Reyes','Watchful and impatient','Harbor-gray overshirt and faded amber scarf','step',.130,.19,2.62,.22,.66,25,1.03],
    thug: ['Nico “Kanto” Dizon','Stubborn street-corner regular','Worn denim overshirt over a muted cream tee','brace',.184,.23,2.90,.26,.74,17,.97],
    runner: ['Iggy • Court Runner','Restless and light on his feet','Faded rust basketball jersey and slate-teal shorts','skip',.108,.21,2.55,.19,.63,27,1.05],
    brawler: ['Jun • Raincoat Bruiser','Patient until someone crowds him','Weathered olive rain shell and taupe work trousers','brace',.193,.29,3.05,.31,.84,12,.94],
    martial: ['Lina “Talyer” Ramos','Measured arcade rival','Muted indigo tracksuit and white sneakers','step',.138,.21,2.78,.22,.69,30,1.01],
    acrobat: ['Joel “Hagdan” Lim','Restless rooftop regular','Loose plum tee, rolled sleeves, and chalk sneakers','skip',.121,.23,2.73,.24,.72,36,1.02],
    bat: ['Berto “Perya” Cruz','Big gestures, slow resets','Faded ball cap and a mustard-striped tee','retreat',.171,.22,2.82,.30,.79,18,.97],
    pipe: ['Caloy “Kable” Bautista','Steady garage foreman','Oil-worn coveralls tied at the waist','brace',.211,.26,3.16,.32,.86,16,.95],
    shield: ['Marta “Harang” de la Cruz','Patient lane blocker','Canvas vest and a battered shop-floor barrier','hold',.154,.31,2.62,.31,.76,14,.94],
    armored: ['Dante “Plaka” Santos','Persistent armored heavy','Faded canvas work jacket with scuffed pads','hold',.221,.33,3.28,.34,.89,16,.92],
    elite: ['Romy “Bantay” Flores','Deliberate cleanup specialist','Charcoal windbreaker over a wine polo','advance',.166,.19,2.85,.24,.73,34,1.03],
    wrestler: ['Pilo “Bakal” Garcia','Loud, showy crowd favorite','Old gym singlet and taped boots','brace',.204,.26,3.08,.32,.87,20,.97],
    biker: ['Rico “Tambutso” Velasco','A rider who resets before a new pass','Scuffed half-helmet and faded burgundy riding jacket','lane',.203,.22,3.22,.30,.87,8,1.01],
    samurai: ['Kenji “Talím” Sato','Composed Binondo blade rival','Worn indigo shop jacket, straight trousers, no ceremonial armor','retreat',.162,.20,3.15,.26,.83,25,.99],
    ninja: ['May “Anino” Navarro','Elusive courier on the edge of the crowd','Soft black hoodie, dull violet messenger strap','step',.149,.22,3.09,.25,.76,38,1.02],
    streetking: ['Tomas Reyes • The Veteran','A veteran who slows the rhythm','Faded maroon gym tank, navy shorts, and cloth wraps','retreat',.182,.24,3.17,.28,.80,10,1.00],
    enforcer: ['Ben “Bodega” Mercado','Methodical warehouse heavyweight','Cracked brown work leather and deep red crew shirt','brace',.210,.28,3.28,.34,.92,11,.97],
    assassin: ['Aya “Silong” Tan','Unhurried rooftop rival','Dull aubergine coat over a charcoal street outfit','skip',.145,.22,3.06,.24,.78,27,1.02],
    commander: ['Lourdes “Mayor” Ong','Controls space and waits out pressure','Storm-blue engineer coat over gray trousers','advance',.191,.21,3.34,.30,.93,20,.97],
    overlord: ['Isko “Haring Bakal” Makalintal','Imposing final rival with a late surge','Deep umber riding coat, matte brass and dark indigo','hold',.236,.28,3.40,.32,.87,15,.98]
  };
  const keys=Object.keys(rows);
  const profiles=Object.freeze(Object.fromEntries(
    Object.entries(rows).map(([type,r],slot)=>[type,Object.freeze({
      type,slot,name:r[0],personality:r[1],costume:r[2],mode:r[3],delay:r[4],
      duration:r[5],wait:r[6],windup:r[7],recovery:r[8],lane:r[9],pace:r[10]
    })])
  ));
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const smooth=(v,target,rate,dt)=>v+(target-v)*(1-Math.exp(-rate*dt));
  const ATTACK=/^(?:punch\d*|kick\d*|jumpkick|special|groundsmash|flurry|weapon_.+|autocombo|supercombo)$/;
  const NEUTRAL=new Set(['idle','walk','run']);
  const profileFor=e=>profiles[e.type]||profiles.thug;
  function init(e){
    const a=profileFor(e);
    if(profiles[e.type]) e.name=a.name;
    e.motion={vx:0,vy:0,seen:null,age:0,readable:false,answer:'',remain:0,total:0,
      cooldown:.27+(a.slot%5)*.16,xSign:0,ySign:0,serial:0};
    return e;
  }
  function data(e){return e.motion||init(e).motion;}
  function tick(e,dt) {
    const m=data(e);
    m.cooldown=Math.max(0,m.cooldown-Math.max(0,dt));
    if(!NEUTRAL.has(e.state)||e.z>0){
      m.vx=m.vy=0;
      m.remain=0;
      m.answer='';
      m.age=0;
      m.readable=false;
      m.seen=null;
    }
  }
  function windup(e,prior) {
    const a=profileFor(e);
    if(!profiles[e.type]) return prior;
    // Expose threat even on the fastest role; legible at mobile play speed.
    return Math.max(Number(prior)||0,a.windup);
  }
  function recovery(e,prior) {
    const a=profileFor(e);
    if(!profiles[e.type]) return prior;
    return clamp((Number(prior)||a.recovery)*.3+a.recovery*.7,.52,1.1);
  }
  function step(e,p,dt,tx,ty,speed,attackers=0,maxAttack=2) {
    const a=profileFor(e), m=data(e);
    if(!(dt>0)||!NEUTRAL.has(e.state)||e.z>0) return;
    dt=Math.min(dt,.05);
    const dx=p.x-e.x, dy=p.y-e.y, xAbs=Math.abs(dx), yAbs=Math.abs(dy);
    const playerFacing=(p.facing||1)*(-dx)>=-8;
    const near=xAbs<Math.max(133,e.reach*1.66)&&yAbs<49;
    const seen=near && playerFacing && (p.z||0)<56 && ATTACK.test(p.state||'') ? p.state : null;
    if(seen && seen===m.seen) m.age+=dt;
    else {m.seen=seen;m.age=seen?dt:0;m.readable=false;}
    const side=Math.abs(dy)>14 ? -Math.sign(dy) : (((e.flankSide||1)>0?1:0)+(a.slot%2))%2?1:-1;
    if (seen && !m.readable && m.age>=a.delay){
      m.readable=true;  // One decision per visible action, not one roll per tick.
      if(m.cooldown<=0 && m.remain<=0){
        m.answer=a.mode;m.remain=m.total=a.duration;
        m.cooldown=a.wait;m.xSign=dx===0?-(e.facing||1):-Math.sign(dx);m.ySign=side;
        m.serial++;
        // A reactive reposition never interrupts a telegraph nor chains straight into a free hit.
        e.attackCd=Math.max(Number(e.attackCd)||0,a.duration+.10);
      }
    }
    // On a committed strike, recover into a wider circular approach, not a perfect auto-dodge.
    let vx=clamp((tx-e.x)/25,-1,1)*speed*a.pace;
    const laneNudge=(attackers>=maxAttack && near && a.mode!=='lane' && a.mode!=='hold') ? side*a.lane : 0;
    let vy=clamp((ty+laneNudge-e.y)/19,-1,1)*speed*.68*a.pace;
    if(m.remain>0) {
      const u=1-m.remain/m.total, ease=.60+.40*Math.sin(Math.PI*u);
      switch (m.answer) {
        case 'skip': vx=m.xSign*speed*.32*ease; vy=m.ySign*speed*.91*ease; break;
        case 'step': vx=m.xSign*speed*.16*ease; vy=m.ySign*speed*.75*ease; break;
        case 'retreat': vx=m.xSign*speed*.75*ease; vy=m.ySign*speed*.25*ease; break;
        case 'lane': vx=0; vy=m.ySign*speed*.64*ease; break;
        case 'advance': vx=-m.xSign*speed*.43*ease; vy=m.ySign*speed*.56*ease; break;
        case 'hold': vx=m.xSign*speed*.13*ease; vy=0; break;
        default: vx=m.xSign*speed*.30*ease; vy=m.ySign*speed*.21*ease; break;
      }
      m.remain=Math.max(0,m.remain-dt);
      if(m.remain===0)m.answer='';
    }
    const cap=Math.max(1,speed*1.06), mag=Math.hypot(vx,vy);
    if(mag>cap){vx*=cap/mag;vy*=cap/mag;}
    const rate=m.remain>0?14:13.5;
    m.vx=smooth(m.vx,vx,rate,dt);m.vy=smooth(m.vy,vy,rate,dt);
    const moving=Math.hypot(m.vx,m.vy)>7;
    if(moving){e.x+=m.vx*dt;e.y+=m.vy*dt;}
    e.state=moving?'walk':'idle';
  }
  g.ManilaEnemyMotion=Object.freeze({profiles,keys,init,tick,step,windup,recovery});
})(typeof window==='undefined'?globalThis:window);
