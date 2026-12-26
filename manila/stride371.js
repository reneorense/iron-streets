// Continuous two-link leg solver. Art coordinates use the enlarged stride reference grids.
window.Stride371=(()=>{
 const bank=[],pi=Math.PI,tau=pi*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const ren=[
 [117,1,135,200,3],
 [154,307,116,300,123,238,95,185,100,146,144,107,166,92,143,6,260,0,289,98,235,128,243,198,224,238,243,334,129,344],
 [163,312,124,331,175,406,210,449,252,470,300,429,254,342,228,308],
 [203,422,234,384,290,402,331,528,283,567,224,504],
 [276,542,323,524,405,523,405,600,268,600],
 [117,136,179,145,146,226,121,286,70,285,84,213],
 [70,245,130,240,116,311,121,363,81,383,51,354],
 [144,167],[99,261],[87,347],[173,330],[250,432],[299,546]
 ];
 const orion=[
 [1,220,87,147,4],
 [81,327,105,242,89,155,119,119,69,15,202,0,243,106,177,134,214,173,185,240,199,326],
 [110,311,179,296,249,423,182,456,155,424,131,386],
 [161,438,200,395,248,422,274,518,222,550,187,483],
 [219,517,261,493,347,499,348,587,230,587],
 [92,127,157,132,160,191,157,253,127,277,109,235],
 [119,231,156,221,217,259,272,296,253,345,215,333,187,290,130,266],
 [126,160],[140,247],[230,308],[140,326],[208,426],[250,526]
 ];
 function build(img,child,moving){
  const [src,...data]=child?orion:ren,[x,y,w,h,z]=src;
  // Separate walking masks avoid duplicating the guard arm on the shirt.
  if(moving&&child){
   data[0]=[55,353,63,215,91,159,58,88,44,0,161,0,160,97,124,111,158,159,152,245,147,352];
   data[4]=[45,144,69,123,100,142,78,203,55,242,22,232];
   data[5]=[27,225,37,216,55,215,61,225,40,315,41,377,0,374,0,307];
   data[6]=[74,161];data[7]=[41,225];data[8]=[20,345];data[9]=[140,326];
  }else if(moving){
   data[0]=[121,339,119,269,139,224,163,181,105,160,118,130,161,94,141,4,263,0,255,113,206,117,231,150,223,250,234,336];
   data[4]=[108,143,137,127,169,165,152,197,119,246,86,238];
   data[5]=[86,234,92,222,113,221,127,236,115,299,119,369,59,373,71,301];
  }
  const parts=data.slice(0,6).map((poly,i)=>{
   const a=document.createElement('canvas');a.width=w;a.height=h;
   const b=a.getContext('2d');b.beginPath();
   for(let i=0;i<poly.length;i+=2)b.lineTo(poly[i]/z,poly[i+1]/z);
   b.closePath();b.clip();
   if(child&&moving&&(i===0||i>=4))b.drawImage(img,420,2,54,145,0,0,54,145);
   else b.drawImage(img,x,y,w,h,0,0,w,h);
   return a;
  });
  return {parts,z,joints:data.slice(6)};
 }
 function draw(c,p,img,opts,child){
  const tool=Impact410.swing(p,opts,child),fight=tool||Cinema400.pose(p,opts,child);
  const beat=(p.animTime||0)*(child?4.55:3.25),sway=Math.sin(beat);
  const guard=p.state==='idle'&&!p.weapon&&!child;
  if(!fight&&!guard&&!['walk','stageexit','run'].includes(p.state))return false;
  const moving=!fight&&!guard;
  const {parts,z,joints}=bank[+child+2*moving]??=build(img,child,moving);
  const [shoulder,elbow,wrist,hip,knee,ankle]=joints;
  const sc=child?.145:.212,run=p.state==='run',phase=((p.gait28||0)%1+1)%1;
  const a=tau*phase,drive=Math.cos(a),lift=Math.sin(a)**2;
  const pace=p.motion432??(run?1:0);
  const bias=.014+.225*pace,baseY=-(child?239:262)-(child?10:14)*lift+pace*(10+18*Math.cos(2*a-1.7));
  function stamp(i,at,x,y,rot,scale=1){
   const part=parts[i];c.save();c.translate(x,y);c.rotate(rot);c.scale(scale,scale);
   c.drawImage(part,-at[0],-at[1],part.width*z,part.height*z);c.restore();
  }
  const phi=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
  const len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
  const step=(x,y,r,l)=>[x+Math.sin(r)*l,y+Math.cos(r)*l];
  function leg(far){
   const u=(phase+(far?.5:0))%1,contact=.5-.15*pace,swing=Math.max(0,(u-contact)/(1-contact));
   const stride=(child?72+58*pace:100+76*pace)*contact/(2*sc),high=Math.sin(pi*swing),x=far?-9:9,y=baseY;
   let tx=u<contact?stride*(1-2*u/contact):-stride*Math.cos(pi*swing);
   let ty=-(child?49:43)-(40+86*pace)*high*(1.1-.5*swing)+(far?-6:0);
   const l1=len(hip,knee),l2=len(knee,ankle),dist=clamp(Math.hypot(tx-x,ty-y),Math.abs(l1-l2)+1,l1+l2-.5);
   const r=Math.atan2(tx-x,ty-y)+Math.acos(clamp((l1*l1+dist*dist-l2*l2)/(2*l1*dist),-1,1));
   const [kx,ky]=step(x,y,r,l1),r2=Math.atan2(tx-kx,ty-ky),[ax,ay]=step(kx,ky,r2,l2);
   const roll=high*(.4+.52*pace)*(1.32-2*swing);
   stamp(3,ankle,ax,ay,roll+(child?.32:.16));
   stamp(2,knee,kx,ky,phi(knee,ankle)-r2,1.035);
   stamp(1,hip,x,y,phi(hip,knee)-r,1.035);
  }
  function arm(far){
   const angle=(far?1:-1)*drive*(.46+.38*pace)-(.075+.21*pace);
   const [sx,sy]=[shoulder[0]-hip[0]+(child?38:0)+(far?49:0),shoulder[1]-hip[1]+(far?8:0)];
   const lower=angle+.31+1.14*pace;
   const [ex,ey]=step(sx,sy,angle,len(shoulder,elbow)),[wx,wy]=step(ex,ey,lower,len(elbow,wrist));
   stamp(4,shoulder,sx,sy,phi(shoulder,elbow)-angle);
   const fore=()=>stamp(5,elbow,ex,ey,phi(elbow,wrist)-lower);
   fore();
   if(!far&&p.weapon){
    c.save();c.translate(wx,wy);c.scale(1/sc,1/sc);
    opts.carry(p.weapon,{x:0,y:0,angle:.21-lower*.58-bias},child?.76:1);c.restore();
    c.save();c.beginPath();c.arc(wx,wy,child?21:19,0,tau);c.clip();fore();c.restore();
   }
  }
  if(fight||guard){
   const stance=fight||{w:0,sit:0,lean:child?.055:.125,hipX:child?-8:-13,hipY:child?-231:-249};
   const rest=guard?1:tool?Math.pow(Math.cos(pi*tool.t),6):0;
   const support=stance.kick?stance.w:0;
   const lean=stance.lean+rest*(.021*sway+(tool?.045:0));
   const hipX=stance.hipX+rest*(child?11:8)*sway-support*(child?51:46);
   const hipY=stance.hipY+rest*((child?6:4)*Math.cos(beat*2)+(tool&&child?20:0))-
     (child?1:.6)*Math.min(32,stance.sit*36);
   const {w,sit,kick,upper,move,final}=stance;
   function combatLeg(far){
    const k=far||!kick?0:w;
    const span=child?78:103,drive=far?Math.max(0,hipX-6):0;
    const footX=(far?-span:span)-hipX+drive*.22,footY=-(child?47:44)-hipY-drive*.33;
    const tx=footX+((child?224:266)-footX)*k,ty=footY+((move==='low'?86:move==='sidekick'?-35:-124)-footY)*k-66*Math.sin(k*pi);
    const l=len(hip,knee),m=len(knee,ankle),d=clamp(Math.hypot(tx,ty),Math.abs(l-m)+1,l+m-.01);
    const a=Math.atan2(tx,ty)+Math.acos(clamp((l*l+d*d-m*m)/(2*l*d),-1,1));
    const [x,y]=step(0,0,a,l),b=Math.atan2(tx-x,ty-y),[fx,fy]=step(x,y,b,m);
    stamp(3,ankle,fx,fy,(child?.31:.17)-k*.43+drive*.007);
    if(child){
     c.save();c.translate(fx,fy);c.rotate(phi(knee,ankle)-b);c.beginPath();c.arc(0,-10,21,0,tau);c.clip();
     stamp(2,ankle,0,0,0,1.09);c.restore();
    }
    stamp(2,knee,x,y,phi(knee,ankle)-b,1.04);
    stamp(1,hip,0,0,phi(hip,knee)-a,1.04);
   }
   function combatArm(far){
    const r=(!kick&&far===stance.far)?w:0;
    const sx=shoulder[0]-hip[0]+(far?76:0),sy=shoulder[1]-hip[1];
    if(tool&&(!far||tool.two)){
     const off=far?23:-9,cs=Math.cos(lean),sn=Math.sin(lean);
     const gx=tool.x+off*Math.cos(tool.angle),gy=tool.y+off*Math.sin(tool.angle);
     const dx=gx*cs+gy*sn-sx,dy=gy*cs-gx*sn-sy;
     const l=len(shoulder,elbow),m=len(elbow,wrist),d=clamp(Math.hypot(dx,dy),Math.abs(l-m)+2,l+m-.1);
     const a=Math.atan2(dx,dy)-1*Math.acos(clamp((l*l+d*d-m*m)/(2*l*d),-1,1));
     const [x,y]=step(sx,sy,a,l),b=Math.atan2(dx+sx-x,dy+sy-y);
     const [wx,wy]=step(x,y,b,m);
     stamp(4,shoulder,sx,sy,phi(shoulder,elbow)-a,1.035);
     const fore=()=>stamp(5,elbow,x,y,phi(elbow,wrist)-b,1.035);
     fore();
     if(!far){
      c.save();c.translate(wx,wy);c.rotate(tool.angle-lean);
      c.scale(tool.depth/sc,1/sc);
      const size=child?.86:1.06;
      if(tool.t>.37&&tool.t<.68){
       const sign=p.reverse410?-1:1,L=({bat:55,pipe:58,katana:79,knife:22,dagger:28,cleaver:33,bottle:34}[p.weapon]||42)*size;
       const line=[];
       for(let j=0;j<=10;j++){const a=(j-10)*.086*sign;line.push(tool.k==="wood"?[L*(1+a*.8),a*9]:[L*Math.cos(a),L*Math.sin(a)])}
       Street370.ribbon(c,line,tool.k==='wood'?'#e7b481':tool.k==='glass'?'#acf9cc':'#bbdefb',2.7,.47*Math.sin(pi*(tool.t-.37)/.31),false);
      }
      opts.carry(p.weapon,{x:0,y:0,angle:0},size);c.restore();
      c.save();c.beginPath();c.arc(wx,wy,child?22:19,0,tau);c.clip();fore();c.restore();
     }
     return;
    }
    const a=.46+(far?.32:0)-sit*.49+rest*((far?.15:-.17)+.055*sway);
    const angle=a+( (upper?2.27:1.54)+lean-a)*r;
    const b=2.62+lean+rest*(far?-.34:.05)+((upper?2.91:move==='hook'?2.06:1.66)-2.62)*r;
    const [x,y]=step(sx,sy,angle,len(shoulder,elbow));
    stamp(4,shoulder,sx,sy,phi(shoulder,elbow)-angle,1.03);
    stamp(5,elbow,x,y,phi(elbow,wrist)-b,1.04);
    if(final&&!far&&!kick){
     const [u,v]=step(x,y,b,len(elbow,wrist));
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.74;
     const glow=c.createRadialGradient(u,v,0,u,v,91);
     glow.addColorStop(0,'#fff6b7');glow.addColorStop(.34,'#ff8a27b0');glow.addColorStop(1,'#fa4c0000');
     c.fillStyle=glow;c.fillRect(u-91,v-91,182,182);c.restore();
    }
   }
   c.save();c.scale(sc,sc);c.translate(hipX,hipY);combatLeg(true);
   c.save();c.rotate(lean);combatArm(true);c.restore();
   combatLeg(false);c.rotate(lean);
   const neck=[child?148:201,child?114:125];
   c.save();c.beginPath();c.rect(-400,neck[1]-hip[1]-9,800,420);c.clip();stamp(0,hip,0,0,0);c.restore();
   c.save();c.translate(neck[0]-hip[0],neck[1]-hip[1]);
   c.rotate(-lean*.41+.045+.018*sway);c.beginPath();c.rect(-200,-205,400,209);c.clip();stamp(0,neck,0,0,0);c.restore();
   combatArm(false);c.restore();return true;
  }
  c.save();c.scale(sc,sc);
  leg(true);
  c.save();c.translate(0,baseY);c.rotate(bias+.03*Math.sin(a));arm(true);c.restore();
  leg(false);
  c.translate(0,baseY);c.rotate(bias+.03*Math.sin(a));
  stamp(0,child?[102,326]:hip,0,0,0);arm(false);
  c.restore();return true;
 }
 return {draw};
})();
