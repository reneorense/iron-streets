// Render-only choreography. All timing in simulation seconds.
window.Cinema400=(()=>{
 const sat=x=>Math.max(0,Math.min(1,x)),ease=x=>sat(x)**2*(3-2*sat(x));
 const pulse=(t,a,b,c,d)=>ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)));
 function pose(p,opts,kid){
  const sup=p.state==='supercombo',auto=p.state==='autocombo';
  let t=p.superTime||0,move,d,fire=kid?3.25:2.034;
  if(sup&&kid){
   const i=Math.max(0,Math.min(17,Math.round((t-.45)/.151)));
   d=t-(.45+i*.151);move=['jab','cross','kick'][i%3];
   if(t>=3.08){move='sidekick';d=t-fire}
  }else if(sup||auto&&!kid){
   const b=sup?opts.superMove(p,Math.max(0,RenSuper339.at(t))):opts.auto[p.autoComboStep];
   if(!b)return;
   move=b.move;d=(sup?t:p.autoComboElapsed)-b.impact;
  }else if(!kid&&/^kick/.test(p.state)&&!p.weapon){
   const s=opts.attackSpec(p.state,p.style);move='kick';d=s.dur-p.stateTimer-s.ant;
  }else return;
  const final=sup&&t>=fire-(kid?.17:.171),upper=move==='upper',kick=/kick|low/.test(move);
  const span=final?.16:kid?.073:.09;
  const w=pulse(d,-span,0,final?.094:.008,final?.35:span);
  const chamber=final?pulse(d,-span,-.081,-.06,.02):0;
  const load=sup?1-ease((t-.05)/.23):0;
  const sit=load*.68+chamber+(sup?pulse(t-fire,.29,.39,.40,.52)*.63:0);
  const lean=.085+.21*sit+w*(kick?-.42:upper?-.24:.24);
  return {w,lean,sit,kick,upper,move,final,far:move==='cross'||move==='flurry',
    hipX:-(sit*21)+w*(kick?12:upper?46:56),hipY:-(kid?244:258)+sit*63+(kick?0:15)*w};
 }
 function shot(c,p,project,frame,g,W,H){
  if(!p||p.state!=='supercombo'||!p.contact400)return;
  const kid=Orion360.is(p),end=kid?3.25:2.034,t=p.superTime;
  const v=pulse(t,end-.48,end-.075,end+.006,end+.32)*ease((t-p.contact400)/.16);
  if(v<=0)return;
  const a=project(p.x,p.y,p.z+(kid?47:76)),z=1+v*(kid?1.78:1.38);
  const x=frame.x+g.camFocusX+(a.sx-g.camFocusX)*g.camZoom;
  const y=frame.y+g.camFocusY+(a.sy-g.camFocusY)*g.camZoom;
  const tx=Math.min(0,Math.max(W*(1-z),v*(W*.5-p.facing*95-x)-(z-1)*x));
  const ty=Math.min(0,Math.max(H*(1-z),v*(H*.53-y)-(z-1)*y));
  c.translate(tx,ty);c.scale(z,z);
 }
 function energy(c,p,project,low){
  if(p.state!=='supercombo'||low)return;
  const kid=Orion360.is(p),t=p.superTime-(kid?3.25:2.034);
  const gather=pulse(t,-.44,-.1,-.034,.055),blast=pulse(t,-.025,.015,.035,.39);
  if(!(gather+blast))return;
  const a=project(p.x,p.y,p.z),col=kid?'#47e8ff':'#ff8227';
  c.save();c.translate(a.sx,a.sy);c.scale(a.scale*p.facing,a.scale);
  c.translate(kid?34:16,kid?-43:-64);
  if(gather){
   for(let i=0;i<3;i++){
    const line=[];
    for(let j=0;j<14;j++){
     const u=j/13,r=(1-u)*74+7+18*(1-gather),theta=i*2.094+t*13+u*2.5;
     line.push([Math.cos(theta)*r,Math.sin(theta)*r*.75]);
    }
    Street370.ribbon(c,line,kid&&i===1?'#9465ff':col,2,gather*.83,false);
   }
  }
  if(blast){
   c.translate(kid?12:17,kid?-4:-35);c.globalCompositeOperation='lighter';
   const r=14+150*sat(t/.39),halo=c.createRadialGradient(0,0,0,0,0,r);
   halo.addColorStop(0,'#fffde3');halo.addColorStop(.24,col+'92');halo.addColorStop(1,col+'00');
   c.globalAlpha=blast*.69;c.fillStyle=halo;c.fillRect(-r,-r,r*2,r*2);
   for(let i=0;i<23;i++){
    const angle=i*2.4,dx=Math.cos(angle),dy=Math.sin(angle),l=r*(.45+(i%5)*.21);
    c.globalAlpha=blast*.91;c.fillStyle=i%3?col:'#fffadf';c.beginPath();
    c.moveTo(dx*l,dy*l);c.lineTo(dx*l*.55-dy,dy*l*.55+dx);c.lineTo(dx*l*.62+dy,dy*l*.62-dx);c.fill();
   }
  }
  c.restore();
 }
 return {pose,shot,energy};
})();
