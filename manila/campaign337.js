/* Separate campaign additions. Marites are neutral civilians, never combat targets. */
const City337=(()=>{
'use strict';
const make=(name,hp,spd,dmg,reach,scale,ai,extra={})=>({name,hp,spd,dmg,reach,scale,ai,score:Math.round(hp*4),...extra});
const defs={
 leather:make('Dario “Balat” Robles • Leather Crew',115,113,16,70,1.12,'heavy'),
 denim:make('Kiko “Maong” Pascual • Denim Crew',95,135,13,64,1.01,'martial'),
 crew:make('Baste “Kanto” Rivera • Kanto Crew',70,154,11,57,.99,'fast'),
 suit:make('Private Detail • Legislative Bodyguard',117,139,17,68,1.07,'martial'),
 patrol:make('Directorate Unit • Bought Enforcer',131,123,18,75,1.08,'heavy',{armor:.12}),
 marites1:make('Tita Lorna • Neighborhood Watch',1,210,0,0,.97,'civilian'),
 marites2:make('Tita Baby • Neighborhood Watch',1,205,0,0,.95,'civilian'),
 marites3:make('Tita Tess • Neighborhood Watch',1,225,0,0,.98,'civilian'),
};
const double=new Set([2,5,8,10,13,14,15,16]);
const lines=['Ay, may tsismis!','Totoo ba ’yan?','Uy, teka lang!'];
function reset(g){g.marites337={used:new Set(),people:[],pending:null,clock:0,events:0,hits:0};}
function schedule(g,l,w){
 const m=g.marites337;if(!m||![0,1].includes(w)||w===1&&!double.has(l.id)||m.used.has(w)||l.boss==='bossrush'&&w===1&&g.bossRushStep!==4)return;
 m.used.add(w);m.pending={left:w===0?1.00:1.80,side:(l.id+w)%2?1:-1};
}
function tick(g,l,dt,{spawnEnemy,route,damagePlayer,width}){
 const m=g.marites337;
 if(!g.manilaCampaign||!m||g.state!=='playing'||['victory','defeat','stageexit'].includes(g.player.state))return;
 if(m.pending&&!m.people.length){
   m.pending.left-=dt;
   if(m.pending.left<=0){
     const {side}=m.pending; m.pending=null;
     const left=g.lockX??g.cameraX;
     for(let i=0;i<3;i++){
       const x=left+(side>0?98+i*45:width-98-i*45);
       const corridor=route(l,x);
       const y=corridor.center+[-.57,-.18,.42][i]*corridor.half;
       const e=spawnEnemy('marites'+(i+1),x,y);
       e.state='idle';e.facing=i%2===0?side:-side;e.animTime=i*.33;
       e.m337={mode:'chat',timer:1.65+i*.15,side,bumped:false,i,left,width};
       m.people.push(e);
     }
     m.events++;
   }
 }
 const p=g.player;
 for(let j=m.people.length-1;j>=0;j--){
   const e=m.people[j],c=e.m337;
   e.animTime+=dt;c.timer-=dt;
   if(c.mode==='chat'){
     if(c.timer<=0){c.mode='scatter';e.state='run';e.facing=c.side;c.timer=3.9;}
     continue;
   }
   const prev=e.x, step=(225+c.i*20)*dt;
   e.x+=c.side*step;e.gait28=((e.gait28||0)+step/102)%1;
   const r=route(l,e.x);
   e.y=r.center+[-.57,-.18,.42][c.i]*r.half+Math.sin(e.animTime*4+c.i)*4.5;
   if(!c.bumped&&p.z<20&&Math.abs(e.y-p.y)<18&&p.x>=Math.min(prev,e.x)-22&&p.x<=Math.max(prev,e.x)+22){
     c.bumped=true;
     const before=p.hp;damagePlayer(7,c.side*140,false);
     if(p.hp<before)m.hits++;
   }
   if(e.x<c.left-80||e.x>c.left+c.width+80||c.timer<=0)m.people.splice(j,1);
 }
}
function bubble(ctx,e,q){
 const c=e.m337;
 if(!c)return;
 if(c.mode==='scatter'&&c.timer<3.52)return;
 const sc=Math.min(1.2,q.scale||1),x=q.sx,y=q.sy-(e.scale||1)*102*sc-6;
 const label=c.mode==='chat'?lines[c.i]:'Tabi!';
 ctx.save();ctx.font='600 12px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 const w=ctx.measureText(label).width+12;
 ctx.fillStyle='#f3dab0';ctx.strokeStyle='#35291f';ctx.lineWidth=1;
 ctx.beginPath();ctx.roundRect(x-w/2,y-8,w,18,5);ctx.fill();ctx.stroke();
 ctx.fillStyle='#292522';ctx.fillText(label,x,y+1);ctx.restore();
}
return Object.freeze({defs,reset,schedule,tick,bubble});
})();
