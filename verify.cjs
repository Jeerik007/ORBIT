const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
const {pathToFileURL}=require('url'),path=require('path')
;(async()=>{
let browser=await chromium.launch(process.env.CI?{}:{channel:'chrome'})
try{
let page=await browser.newPage({viewport:{width:1250,height:780}}),log=[],errors=[]
page.on('pageerror',e=>errors.push(String(e)))
await page.route(/^https?:/,route=>{errors.push(route.request().url());route.abort()})
const check=(name,value)=>{assert(value,name);log.push('PASS '+name)}
for(let n=1;n<=6;n++){
await page.goto(pathToFileURL(path.resolve(n===6?'ORBIT.html':'v'+n+'.html')).href)
await page.waitForTimeout(500)
check('Canvas v'+n,await page.evaluate(()=>document.querySelector('canvas').getContext('2d').getImageData(0,0,500,500).data.some(x=>x>100)))
if(n==2||n==3)log.push('Period v'+n+' = '+await page.evaluate(()=>U/sats[0].w/60)+' min')
}
await page.click('#pause')
let start=await page.evaluate(()=>t)
await page.waitForTimeout(400)
check('pause',start===await page.evaluate(()=>t))
let values=await page.evaluate(()=>sats.map(o=>[o.r*o.w,U/o.w,(1-R/o.r)*50]))
log.push(JSON.stringify(values))
check('GEO period',Math.abs(values[2][1]-86164)<1)
check('GEO altitude',await page.evaluate(()=>Math.abs(sats[2].h-35786)<1))
check('altitude trends',values.slice(1).every(([v,T,f],i)=>v<values[i][0]&&T>values[i][1]&&f>values[i][2]))
await page.selectOption('#pick','2')
let coords=[]
for(let s of [0,21541,43082,64623,86164]){
await page.evaluate(s=>{t=s},s);await page.waitForTimeout(240)
coords.push(await page.evaluate(()=>stats.querySelectorAll('b')[3].innerText.trim()))}
log.push(coords.join(' '));check('longitude',new Set(coords).size===1&&coords[0].includes('54.43'))
await page.click('#reset');check('reset',await page.evaluate(()=>t===0))
for(let h of [200,550,40000])for(let i of [0,90,180]){
await page.evaluate(([h,i])=>{alt.value=h;inc.value=i;alt.oninput()},[h,i]);await page.click('#launch')
const [H,I,T,err]=await page.evaluate(()=>{let o=sats[idx];return [o.h,o.i,U/o.w,Math.max(...Array.from({length:36},(_,j)=>Math.abs(Math.hypot(...pos(o,j*D*10))-1)))]})
let ref=2*Math.PI*(6378.137+h)/Math.sqrt(398600.436/(6378.137+h))
check('h='+h+' i='+i,H===h&&I===i&&Math.abs(T-ref)<1e-6&&err<1e-12)}
await page.click('#cam');await page.click('#dark');check('camera',await page.evaluate(()=>follow&&night))
check('offline and JS',errors.length===0)
log.push('Checks passed = '+log.filter(x=>x.startsWith('PASS')).length)
fs.writeFileSync('checks.txt',log.join('\n'));console.log(log.join('\n'))
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
