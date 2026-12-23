const {chromium}=require('playwright'),assert=require('assert'),fs=require('fs')
;(async()=>{
let b=await chromium.launch({channel:'chrome',args:['--disable-gpu']}),p=await b.newPage({viewport:{width:1250,height:780}})
p.on('pageerror',e=>console.log(e.message))
for(let i=1;i<=6;i++){
await p.goto(require('url').pathToFileURL(process.cwd()+'/'+(i==6?'ORBIT':'v'+i)+'.html').href)
await p.waitForTimeout(430)
await p.screenshot({path:i+'.png'})}
await p.click('#pause')
let a=await p.evaluate(()=>sats.map(o=>[o.h,o.r*o.w,U/o.w/60,(1-R/o.r)*50]))
console.log(a);assert(Math.abs(a[2][2]*60-86164)<1)
await p.selectOption('#pick','2');await p.waitForTimeout(130);await p.screenshot({path:'geo.png'})
let drift=await p.evaluate(()=>{let o=sats[2];return Math.abs(o.w*day-U)})
assert(drift<1e-10)
await p.click('#launch');assert(await p.inputValue('#pick')=='3')
await p.click('#cam');await p.click('#dark');await p.waitForTimeout(170);await p.screenshot({path:'night.png'})
assert(await p.evaluate(()=>follow&&night&&paused&&sats[3].h==1200))
console.log('PASS',drift);await b.close()})().catch(e=>{console.error(e);process.exit(1)})
