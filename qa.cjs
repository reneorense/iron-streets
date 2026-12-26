const {chromium}=require('playwright');
(async()=>{let b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox','--disable-gpu','--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required']});try{
let p=await b.newPage({hasTouch:true,viewport:{width:840,height:390}});p.setDefaultTimeout(2500);let errors=new Set;p.on('pageerror',e=>{if(!errors.has(e.message))console.log(e.stack.slice(0,420));errors.add(e.message)});p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,90))});
await p.goto('http://127.0.0.1:8171/');let shot=async id=>{await p.waitForTimeout(430);await p.screenshot({path:'/tmp/'+id+'.jpg'})},click=async s=>{await p.tap(s);await p.waitForTimeout(180)};
let seen=new Set;
for(let i=0;i<16&&seen.size<2;i++){
 if(i)await click('#btn-replay441');
 const name=await p.evaluate(()=>intro440.src.split('/').pop().split('-')[0]);
 if(seen.has(name))await click('#skip440');
 await p.waitForFunction(()=>!document.querySelector('.opening440')&&loop440.currentTime>.3&&!loop440.paused,null,{timeout:17000});
 if(!await p.evaluate(n=>loop440.src.endsWith(n+'-loop.mp4')&&loop440.loop,name))throw Error('mismatch');
 await shot(name+'home');console.log(name,'ok');seen.add(name)
}
if(seen.size<2)throw Error('Only one opening observed');
for(let [button,page] of [['credits32','credits32'],['level-select','levels'],['how-to','howto']]){
 if(page!='credits32')await click('#btn-options32');
 await click('#btn-'+button);await shot(page);await click('#screen-'+page+' [data-back]');
 if(await p.isVisible('#screen-options32'))await click('#screen-options32 [data-back]');
}
await shot('home');await click('#btn-options32');await shot('opts');await click('#btn-char-select');await click('.fighter440');await shot('ren');await click('.fighter440:last-child');await shot('ori');await click('#btn-char-back360');await click('#sound440');await shot('aud');await click('#audio440 button');await click('#btn-settings');await click('#quality440 button:last-child');await shot('gfx');await click('#screen-settings [data-back]');await click('#screen-options32 [data-back]');await click('#btn-high-scores');await click('#screen-scores [data-back]');await click('#btn-manila-campaign');await shot('play');await p.keyboard.press('Escape');await shot('paused');await click('#btn-quit-title');await shot('return');console.log(await p.evaluate(()=>[loop440.paused,loop440.currentTime]));
let saved=await p.evaluate(()=>JSON.stringify(localStorage));await click("#btn-replay441");await click("#skip440");if(saved!==await p.evaluate(()=>JSON.stringify(localStorage))||errors.size)throw Error("save or script error");console.log("passed");
}finally{await b.close()}})()
