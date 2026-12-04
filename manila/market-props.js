/* Fictional sprites and campaign prop assignments, with existing arcade hit rules. */
(() => {
 'use strict';
 const kinds=Object.freeze({bottle:'BROKEN BOTTLE',dagger:'DAGGER',cleaver:'BUTCHER CLEAVER',keyboard:'KEYBOARD',laptop:'LAPTOP'});
 const labels=['INUMIN','KAHON','TALIPAPA','PAMILIHAN','GARAHE','BODEGA','BINONDO','INUMIN','GAMIT','KARGA','PAGAWAAN','SUPLAY','GAMIT','BODEGA','KARGA'];
 const food=new Set([1,2,3,4,7,8]);
 const works=new Set([5,6,10,11,14]);
 const known=k=>Object.hasOwn(kinds,k);
 const weaponName=k=>kinds[k]||String(k).toUpperCase();
 function enemy(e,id,hint=0){
   const q=((Math.trunc(hint)%6)+6)%6;
   if(e.type==='knife')e.weapon=q%3===0&&food.has(id)?'bottle':q%3===2&&works.has(id)?'cleaver':'dagger';
   if(e.type==='bat'&&food.has(id)&&q%2===0)e.weapon='bottle';
   if(e.type==='pipe'&&works.has(id)&&q%3===2)e.weapon='cleaver';
   if(e.type==='armored'&&[10,11,14].includes(id)&&q%2===0)e.weapon='cleaver';
   if(e.type==='thug'&&(id===1||id===8)&&q%3===0)e.weapon='bottle';
   if(e.type==='suit'&&id>=10&&q%3!==0){e.weapon=q%3===1?'keyboard':'laptop';}
   if(e.type==='wrestler'){
     const alternate=q%2===1;
     e.artKey=alternate?'wrestler-market':'wrestler';
     e.name=alternate?'Romy “Talyer” Santos • Market Grappler':'Pilo “Bakal” Garcia • Talipapa Wrestler';
   }
   if(e.type==='biker'&&(works.has(id)&&id!==5||q===5)){
     e.artKey='biker-standard';
     e.name='Lando “Garahe” Abad • Street Rider';
   }
   return e;
 }
 function crate(b,id,i){
   b.localLabel=labels[id-1]||'KAHON';
   if(i===0&&food.has(id)) {b.kind='crate';b.softDrop='bottle';b.localLabel='INUMIN';}
   else if(i===1&&id===2){b.kind='box';b.softDrop='dagger';}
   else if(i===0&&(id===6||id===10)){b.kind='box';b.softDrop='cleaver';b.localLabel='GAMIT';}
   else if(i===1&&id===3){b.kind='box';b.softDrop='cleaver';b.localLabel='KARNE';}
   else if(i===0&&(id===11||id===12)){b.kind='box';b.softDrop=id===11?'keyboard':'laptop';b.localLabel='OPISINA';}
   return b;
 }
 function weapon(ctx,k){
   if(!known(k))return false;
   const shape=(points,fill,rim='#242327')=>{
     ctx.beginPath();for(let i=0;i<points.length;i++){const [x,y]=points[i];if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}
     ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=rim;ctx.lineWidth=1.2;ctx.stroke();
   };
   ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
   if(k==='bottle'){
     const g=ctx.createLinearGradient(0,-9,0,9);g.addColorStop(0,'#bed6a3');g.addColorStop(.37,'#527d56');g.addColorStop(1,'#213c33');
     shape([[-8,-4],[1,-4],[9,-9],[31,-8],[27,-3],[36,-5],[31,1],[33,6],[11,9],[2,4],[-8,4]],g);
     shape([[10,-7],[17,-7],[17,8],[11,9]],'#dac18d66','#5a6656');
     ctx.strokeStyle='#d9e5ac';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(18,-5);ctx.lineTo(29,-5);ctx.stroke();
   }else {
     const g=ctx.createLinearGradient(0,-10,0,8);g.addColorStop(0,'#f0ede1');g.addColorStop(.47,'#bcc1c2');g.addColorStop(1,'#596768');
     if(k==='cleaver'){
       // Keep x=0 exactly at the held origin; all metal detail stays outboard of the fist.
       const wood=ctx.createLinearGradient(0,-4,0,4.3);
       wood.addColorStop(0,'#a6794d');wood.addColorStop(.43,'#674932');wood.addColorStop(1,'#382b24');
       const steel=ctx.createLinearGradient(7,-14,27,14);
       steel.addColorStop(0,'#777f7b');steel.addColorStop(.23,'#d5d3c3');
       steel.addColorStop(.43,'#a9b4b1');steel.addColorStop(.74,'#6e7e81');steel.addColorStop(1,'#a2aaa6');
       const edge=ctx.createLinearGradient(0,8,0,14);
       edge.addColorStop(0,'#aabbba');edge.addColorStop(.67,'#ede5cc');edge.addColorStop(1,'#a5aaa1');
       shape([[-12,-2.7],[-10.2,-4.1],[9,-3.7],[10.8,-1.8],[10.5,2.7],[8.8,4.1],[-10.8,4.1],[-12,2.4]],wood);
       shape([[8.1,-11.9],[10,-13],[43.1,-13],[45,-11.2],[45,11.7],[43.3,13],[10.1,13],[8.1,11.2]],steel,'#303b3e');
       ctx.fillStyle=edge;ctx.beginPath();ctx.moveTo(9.3,8.7);ctx.lineTo(43.9,8.2);ctx.lineTo(43.8,12.05);ctx.lineTo(10.1,12.1);ctx.closePath();ctx.fill();
       ctx.lineWidth=.54;ctx.strokeStyle='#eee7d09e';ctx.beginPath();ctx.moveTo(11.8,-11.5);ctx.lineTo(34.5,-11.5);ctx.stroke();
       ctx.strokeStyle='#4e5d5e80';ctx.beginPath();ctx.moveTo(13,2.8);ctx.lineTo(33.5,2.35);ctx.moveTo(14,5.15);ctx.lineTo(26,4.75);ctx.stroke();
       ctx.fillStyle='#354244';ctx.beginPath();ctx.arc(39.9,-7.4,2.02,0,Math.PI*2);ctx.fill();
       ctx.strokeStyle='#dfdbca';ctx.lineWidth=.53;ctx.beginPath();ctx.arc(39.9,-7.4,2.15,.18,Math.PI*.89);ctx.stroke();
       for(const x of [-8.3,4.4]){ctx.fillStyle='#bca083';ctx.beginPath();ctx.arc(x,0,.95,0,Math.PI*2);ctx.fill();}
     }else if(k==='keyboard'){
       // Sun-aged late-'90s beige plastic; key field and spacebar visible at native scale.
       const caseTone=ctx.createLinearGradient(0,-8,0,10);
       caseTone.addColorStop(0,'#d1c5aa');caseTone.addColorStop(.58,'#aca38d');caseTone.addColorStop(1,'#676352');
       shape([[-9,-7],[34,-7],[43,-2],[40,10],[-10,10]],caseTone,'#393a35');
       shape([[-7,-5.6],[33,-5.6],[39,-1],[36,5],[-7,5]],'#474a45','#807963');
       ctx.lineWidth=.68;ctx.strokeStyle='#ddd3b7';ctx.beginPath();ctx.moveTo(-8,7);ctx.lineTo(39,7);ctx.stroke();
       ctx.fillStyle='#d8d1b6';
       for(let r=0;r<3;r++) for(let j=0;j<9;j++)ctx.fillRect(-4+j*4+r*.3,-4.4+r*2.85,j===8?2.1:2.7,1.85);
       ctx.fillRect(5,4.15,18,1.13);
       ctx.fillStyle='#838361';ctx.fillRect(31.7,5.4,2,1.1);
     }else if(k==='laptop'){
       const shell=ctx.createLinearGradient(0,-4,0,13);
       shell.addColorStop(0,'#b5b6a5');shell.addColorStop(.62,'#868c85');shell.addColorStop(1,'#47504f');
       const display=ctx.createLinearGradient(2,-12,22,2);
       display.addColorStop(0,'#71948e');display.addColorStop(.55,'#4b6868');display.addColorStop(1,'#303f45');
       shape([[-11,1],[29,1],[41,7],[34,12],[-6,11]],shell,'#272e32');
       shape([[-10,1],[-5,-13],[27,-12],[30,3]],'#464e50','#202728');
       shape([[-6,0],[-3,-10],[24,-9],[26,1]],display,'#66716f');
       ctx.fillStyle='#a8c0aa50';ctx.beginPath();ctx.moveTo(-2.7,-9);ctx.lineTo(13,-8.55);ctx.lineTo(7,0);ctx.lineTo(-5,0);ctx.closePath();ctx.fill();
       ctx.fillStyle='#303637';ctx.fillRect(-2,4.1,25,2.5);
       ctx.fillStyle='#656b65';ctx.fillRect(20,7.45,8,1.3);
       ctx.fillStyle='#383e3d';ctx.fillRect(29,3.8,4,.92);
     }else{
       shape([[-8,-3],[9,-3],[12,-4],[32,-1],[13,5],[9,4],[-8,4]],g);
       shape([[-10,-3],[7,-3],[7,4],[-10,4]],'#675342');ctx.strokeStyle='#c2ad83';ctx.lineWidth=2;
       ctx.beginPath();ctx.moveTo(8,-5);ctx.lineTo(8,6);ctx.stroke();
     }
   }
   ctx.restore();return true;
 }
 window.ManilaProps=Object.freeze({known,weaponName,weapon,enemy,crate});
})();
