// Run node compare442.cjs /path/to/unpacked/441 /path/to/output.png
const fs=require('fs'),vm=require('vm'),path=require('path');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const out=createCanvas(1080,776),c=out.getContext('2d');
 c.fillStyle='#0c1520';c.fillRect(0,0,1080,776);
 function title(s,x,y,size=19,color='#f9b758'){c.fillStyle=color;c.font='bold '+size+'px DejaVu Sans';c.fillText(s,x,y)}
 title('IRON STREETS    /    Motion test',26,39,27);
 title('Ren   •   Jab at 33, 50, 67, 83 and 100 ms',26,75,19,'white');
 title('Standard thug   •   Rear impact at 17, 50, 83, 117 and 150 ms',26,431,19,'white');
 for(const [j,root] of [process.argv[2],__dirname].entries()){
 const read=f=>fs.readFileSync(path.join(root,fs.existsSync(path.join(root,'game'))?'game':'.',f));
 const images={};for(const k of ['ren338/stride','ren338/combat','ren338/reaction','art/thug']){
 const f='manila/'+k+'.webp';images[f]=await loadImage(read(f))}
 const w={Image:class{set src(f){this.im=images[f]}},document:{createElement:()=>createCanvas(1,1)},Orion360:{is:()=>false}};
 w.window=w;vm.createContext(w);
 for(const name of ['balance420','impact410','living430','ren338/atlas','ren338/restore431']){
 vm.runInContext(read('manila/'+name+'.js').toString().replace('return i});','return i.im});'),w)}
 const {Living430:L,Restore431:R,Impact410:I}=w;
 const opts={attackSpec:()=>({dur:.16,ant:.03})};L.spec=opts.attackSpec;
 const a={state:'punch1',x:0,y:0,facing:1,animTime:0},e={type:'thug',state:'idle',animTime:0,facing:-1};
 L.tick(e,false,1/60);I.hit(e,a,-18,false,'punch2');e.state='hurt';
 for(let y of [232+j*159,586+j*159]){
 title('4.4.'+(j+1),26,y-55,22);c.fillStyle='#394757';c.fillRect(110,y+1,944,1)}
 for(let i=0;i<5;i++){
 let x=180+187*i;
 a.stateTimer=.16-(i+2)/60;L.fighters=[{x:[82,81,77,76,80][i],y:0}];L.tick(a,true,1/60);
 c.save();c.translate(x,232+j*159);R.draw(c,a,opts,{combat:images['manila/ren338/combat.webp'],reaction:images['manila/ren338/reaction.webp']},w.Ren338Atlas);c.restore();
 for(let k=0;k<(i?2:1);k++){I.tick(e,1/60);L.tick(e,false,1/60)}
 c.save();c.translate(x+22,586+j*159);c.scale(-1,1);L.draw(c,e,false);c.restore()
 }
 }
 fs.writeFileSync(process.argv[3],out.toBuffer('image/png'));
})()
