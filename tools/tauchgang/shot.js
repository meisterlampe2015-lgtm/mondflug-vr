const {chromium}=require('/opt/node22/lib/node_modules/playwright');
(async()=>{const jobs=JSON.parse(process.argv[2]),[w,h]=(process.argv[3]||'900x600').split('x').map(Number);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:w,height:h}});p.on('console',m=>/tris rumpf/.test(m.text())?console.log(m.text()):['error','warning'].includes(m.type())&&!/GPU stall/.test(m.text())&&console.log(m.type(),m.text().slice(0,900)));p.on('pageerror',e=>console.log('PE',e.message,e.stack.slice(0,300)));
await p.goto('http://localhost:8124/');await p.waitForFunction('window.__ready',{timeout:180000});
for(const j of jobs){if(j.start){await p.screenshot({path:`/tmp/s_${j.n}.png`});continue}
const L=(await p.evaluate(j=>{const m=window.__m;m.frame.hold=true;if(j.go)m.go(j.go);if(j.js)eval(j.js);m.look(j.y||0,j.p||0);m.run(j.t||0,j.h);m.look(j.y||0,j.p||0);m.run(.04,.04);return m.info()},j));
await p.waitForTimeout(1500);await p.screenshot({path:`/tmp/s_${j.n}.png`,timeout:90000});console.log(j.n,JSON.stringify(await p.evaluate(()=>__m.info())));}
await b.close()})();
