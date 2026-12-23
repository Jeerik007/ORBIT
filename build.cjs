const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
for(let i=2;i<=6;i++)fs.writeFileSync(i==6?'ORBIT.html':'v'+i+'.html',read('ui.htm').replace('VERSION',i).replace('GLOBE_JS',read('globe.js')).replace('SIM_JS',read('sim.js').replace(/\/\*V(\d)\*\/([\s\S]*?)\/\*END\*\//g,(_,n,s)=>i>=n?s:'')))
