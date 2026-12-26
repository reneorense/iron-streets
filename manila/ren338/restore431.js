// Whole cels only. Anchor at the floor and keep the authored shoulder-to-hand silhouette.
window.Restore431=(()=>{
 const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
 const tau=Math.PI*2;
 function draw(c,p,opts,images,M){
  if(p.weapon||Restore431.compareOld)return false;
  const st=p.state,t=p.animTime||0;
  let sheet='combat',n=0,x=0,y=0,pitch=0,height=1,size=128/195;
  const sway=Math.sin(2.85*t),breath=Math.sin(3.85*t+.4);
  const guard=()=>{pitch=.014*sway+.005*Math.sin(5.7*t);height=1+.009*breath;x=.48*sway};
  if(st==='idle')guard();
  else if(['walk','run','stageexit'].includes(st))return false;
  else if(st==='autocombo'||/^punch|^kick/.test(st)){
   const auto=st==='autocombo',b=auto?opts.auto[p.autoComboStep]:opts.attackSpec(st,p.style);
   if(!b){guard()}else{
    const move=auto?b.move:st.startsWith('kick')?'kick':st==='punch2'?'cross':st==='punch4'?'upper':'jab';
    const elapsed=auto?p.autoComboElapsed:b.dur-p.stateTimer,impact=auto?b.impact:b.ant,d=elapsed-impact;
    const load=ease(elapsed/Math.max(.01,impact*.72))*(1-ease((d+.036)/.036));
    const hold=Math.min(.065,(b.dur-impact)*.44),recover=ease((d-hold)/Math.max(.02,b.dur-impact-hold));
    const drive=ease((d+Math.min(impact,.06))/Math.min(impact,.06))*(1-recover);
    const kick=/kick|low/.test(move),upper=move==='upper',hook=move==='hook',cross=move==='cross';
    const contact=d>=-(kick?.013:.003)&&d<hold+.028;
    if(kick){
     n=contact?5:elapsed>.018&&recover<.86?4:0;
     // Align the supporting boot in chamber and extension.
     if(n===4)x=-17;
     if(n===5)x=-16;
    }else if(contact){
     n=upper?6:hook?3:cross?2:1;
     if(!upper&&!hook&&p.reach430>78){sheet='reaction';n=7}
    }else if((upper&&d<-.028)||(hook&&load>.45)){
     sheet='reaction';n=5;
    }
    if(!kick){
     const gap=p.reach430??78;
     const travel=Math.max(-3,Math.min(7,(gap-68)*.38));
     x+=travel*drive-1.6*load;
     pitch=.03*drive-.035*load;
     height=1-.027*load-.009*drive+(upper?.025*drive:0);
    }
    if(recover>.7){pitch+=sway*.014*recover;height+=breath*.009*recover}
   }
  }else if(st==='hurt'||st==='knockdown'||st==='getup'){
   sheet='reaction';
   if(st==='hurt'){n=2;pitch=-.047*Math.sin(Math.PI*ease(1-p.stateTimer/.26))}
   else if(st==='knockdown'){
    n=p.stateTimer>.795?2:3;
    if(n===3){x=-12;y=-1}
   }else{
    const u=ease(1-p.stateTimer/.34);
    n=u<.1?3:u<.57?4:5;
    x=n===3?-12:-8*(1-u);pitch=.035*(1-u);
   }
  }else return false;
  const {r,root,boot}=M[sheet][n];
  c.save();c.translate(x,y);c.transform(1,0,-pitch,height,0,0);
  c.imageSmoothingEnabled=true;
  c.drawImage(images[sheet],...r,-root*size,-boot*size,r[2]*size,r[3]*size);
  c.restore();return true;
 }
 return {draw,compareOld:false};
})();
