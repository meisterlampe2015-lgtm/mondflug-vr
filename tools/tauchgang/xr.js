const {chromium}=require('/opt/node22/lib/node_modules/playwright');const fs=require('fs');
(async()=>{const mode=process.argv[2],b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1000,height:500}});p.on('console',m=>m.type()==='error'&&console.log('ERR',m.text().slice(0,600)));p.on('pageerror',e=>console.log('PE',e.message,e.stack.slice(0,400)));
await p.addInitScript(fs.readFileSync(process.argv[3],'utf8')+`;window.__x=new IWER.XRDevice(IWER.metaQuest3);__x.installRuntime({forceInstall:true});__x.stereoEnabled=true;`);
await p.goto('http://localhost:8124/');await p.waitForFunction('window.__ready',{timeout:180000});
console.log('Knopf:',await p.textContent('#vr'));if(mode==='hand')await p.evaluate(()=>__x.primaryInputMode='hand');
await p.click('#vr');await p.waitForTimeout(2500);
const I=()=>p.evaluate(()=>JSON.stringify({...__m.info(),rig:__m.rig.position.toArray().map(v=>+v.toFixed(2)),}));
const press=async id=>{await p.evaluate(([m,id])=>{if(m==='hand')__x.hands.right.updatePinchValue(1);else __x.controllers.right.updateButtonValue(id,1)},[mode,id]);await p.waitForTimeout(700);await p.evaluate(([m,id])=>{if(m==='hand')__x.hands.right.updatePinchValue(0);else __x.controllers.right.updateButtonValue(id,0)},[mode,id]);await p.waitForTimeout(700)};
await p.evaluate(()=>window.__n0=__m.progs?.());console.log('start',await I());await p.screenshot({path:`/tmp/x_${mode}1.png`});await press('trigger');console.log('nach Trigger',await I());
if(mode!=='hand'){await press('b-button');await p.waitForTimeout(2500);console.log('nach B',await I())}else await p.evaluate(()=>__m.go('dive',0));
await p.evaluate(()=>__m.run(25));await p.waitForTimeout(1500);console.log('Riff',await I());await p.screenshot({path:`/tmp/x_${mode}2.png`});
await p.evaluate(()=>{__m.go('dive',7);__m.run(1);__m.go('free',7);__m.run(5)});const a0=await I();
if(mode!=='hand'){await p.evaluate(()=>__x.controllers.left.updateAxes('thumbstick',0,-1));await p.waitForTimeout(5000);await p.evaluate(()=>__x.controllers.left.updateAxes('thumbstick',0,0));console.log('Stick',a0,await I())}
await press('trigger');console.log('Landen',await I());await p.evaluate(()=>__m.run(90));console.log('unten',await I());await press('trigger');await p.waitForTimeout(3500);console.log('Roboter',await I());
if(mode!=='hand')await p.evaluate(()=>__x.controllers.left.updateAxes('thumbstick',0,-1));else await p.evaluate(()=>__x.hands.right.updatePinchValue(1));await p.waitForTimeout(6000);console.log('faehrt',await I());await p.screenshot({path:`/tmp/x_${mode}3.png`});
await p.evaluate(()=>__x.activeSession?.end?.());await p.waitForTimeout(500);console.log('Programme vor/nach',await p.evaluate(()=>[window.__n0,__m.progs()]+''));console.log('Ende',await p.isVisible('#start'));await b.close()})();
