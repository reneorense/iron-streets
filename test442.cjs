const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const root=process.argv[2]||__dirname;
const read=f=>fs.readFileSync(path.join(root,fs.existsSync(path.join(root,'game'))?'game':'.',f),'utf8');
const win={Image:class{},ManilaProps:{known:()=>false}};win.window=win;vm.createContext(win);
const load=s=>vm.runInContext(s,win);
for(const f of ['orion360','balance420','impact410','ren338/atlas','ren338/restore431','living430'])load(read('manila/'+f+'.js'));
const html=read('index.html');
for(const name of ['weaponProfile','getAttackSpec','baseAttackSpec360']){
 const k=html.indexOf('function '+name+'(');assert(k>=0);load(html.slice(k,html.indexOf('\n}',k)+2));
}
const {Living430:L,Impact410:I,Restore431:R,Orion360:O,getAttackSpec:spec}=win;
L.spec=spec;
let a={state:'punch1',style:{id:'striker'},x:0,y:430,facing:1,animTime:0};
const img={combat:'combat',reaction:'reaction'},c={save(){},restore(){},translate(){},transform(){},drawImage(i){this.sheet=i}};
const dist=[82,81,77,76,80],frames=[];
for(let i=0;i<dist.length;i++){
 a.stateTimer=.16-(i+2)/60;L.fighters=[{x:dist[i],y:430,state:'idle'}];L.tick(a,true,1/60);
 R.draw(c,a,{attackSpec:spec},img,win.Ren338Atlas);frames.push(c.sheet);
}
a.state='punch2';a.stateTimer=.18;L.fighters[0].x=55;L.tick(a,true,1/60);assert.equal(a.reach430,55);
function react(sign){
 let e={type:'thug',facing:-1,animTime:0,state:'idle'};
 L.tick(e,false,1/60);let hip=e.livingPose[0];
 I.hit(e,a,sign*18,false,'punch2');e.state='hurt';
 for(let i=0;i<9;i++){I.tick(e,1/60);L.tick(e,false,1/60);assert(e.livingPose.every(Number.isFinite))}
 return +(e.livingPose[0]-hip).toFixed(2)
}
let front=react(1),rear=react(-1);
for(let w of ['bat','pipe','dagger','bolo','bottle']){
 const st='weapon_'+w,b=spec(st,a.style);assert.equal(spec(st,O.STYLE).dmg,b.dmg*2);
 for(let i=0;i<=60;i++){
 const pose=I.swing({weapon:w,state:st,stateTimer:b.dur*(1-i/60),style:a.style},{attackSpec:spec});
 assert([pose.x,pose.y,pose.angle].every(Number.isFinite))
 }}
let kid={state:'idle',z:0};
for(let i=1;i<=370;i++){O.idleAfter(kid,{},1/60);if(i<=300)assert(!O.cel364(kid).juggle)}
assert(O.cel364(kid).juggle);kid.state='walk';O.idleAfter(kid,{},1/60);assert.equal(kid.orion360.idle,0);
console.log({frames,front,rear,weaponSamples:305,idle:'pass'});
if(!process.argv[2]){assert.equal(new Set(frames).size,1);assert(front<0&&rear>0)}
