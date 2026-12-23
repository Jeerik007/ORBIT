const $=id=>document.getElementById(id),g=sky.getContext('2d'),R=6378.137,mu=398600.436,day=86164.09
let sats=[],t=0,rate=30,paused=false,yaw=.4,pitch=.32,zoom=1,night=false,follow=false,idx=0
function add(name,h,i,a,node,color){
 let r=R+h,w=.001
 /*V3*/w=sqrt(mu/r**3)/*END*/
 sats.push({name,h,i,a,node,color,r,w})
 pick.add(new Option(name+'   ·   '+Math.round(h)+' км',sats.length-1))}
add('ЛУЧ  /  LEO',550,51.6,.72,.24,'#65f3cd')
/*V4*/
add('ВЕКТОР  /  MEO',20200,55,2.7,-.8,'#ffb968')
add('МАЯК  /  GEO',Math.cbrt(mu*(day/U)**2)-R,0,0,.95,'#b098ff')
launch.onclick=()=>{add('ОРБИТА '+(sats.length+1),+alt.value,+inc.value,0,yaw+.3,'#75dbff');pick.value=sats.length-1;pick.onchange()}
alt.oninput=inc.oninput=()=>{hval.textContent=alt.value+' км';ival.textContent=inc.value+'°'};alt.oninput()
/*END*/
config.hidden=V<4;time.hidden=V<5;cl.hidden=cam.hidden=V<6;stats.hidden=V<3
pick.onchange=()=>{idx=+pick.value;zoom=1;follow=false;yaw=sats[idx].node;pitch=.25}
function pos(o,a){
 let z=cos(a),x=sin(a)*cos(o.i*D),y=sin(a)*sin(o.i*D)
 return [x*cos(o.node)+z*sin(o.node),y,z*cos(o.node)-x*sin(o.node)]}
function view([x,y,z]){
 let Z=z*cos(yaw)+x*sin(yaw)
 return [x*cos(yaw)-z*sin(yaw),y*cos(pitch)-Z*sin(pitch),Z*cos(pitch)+y*sin(pitch)]}
function scale(k){zoom=min(6,max(.3,k*zoom))}
plus.onclick=()=>scale(1.2);minus.onclick=()=>scale(1/1.2)
sky.onwheel=e=>{e.preventDefault();scale(e.deltaY<0?1.1:1/1.1)}
sky.onpointerdown=e=>sky.setPointerCapture(e.pointerId)
sky.onpointermove=e=>{if(sky.hasPointerCapture(e.pointerId)){follow=false;yaw-=e.movementX*.006;pitch=max(-1.57,min(1.57,pitch+e.movementY*.006))}}
home.onclick=()=>{follow=false;zoom=1;yaw=.4;pitch=.32}
dark.onclick=()=>night=!night
/*V5*/
pause.onclick=()=>{paused=!paused;pause.textContent=paused?'▶':'Ⅱ'}
reset.onclick=()=>{t=0;home.onclick()}
for(let b of [...time.children].slice(2))b.onclick=()=>{rate=parseInt(b.textContent);for(let a of time.children)a.classList.toggle('on',a==b)}
/*END*/
/*V6*/cam.onclick=()=>{follow=true;zoom=1}/*END*/
const stars=Array.from({length:1450},()=>[rnd(),rnd(),rnd()**4*1.6+.35,rnd()])
function craft(x,y,o){
 g.save();g.translate(x,y)
 let a=o.a+t*o.w, radial=view(pos(o,a)), tangent=view(pos(o,a+PI/2))
 let [i,j,k]=tangent,[l,m,n]=radial,normal=[j*n-k*m,k*l-i*n,i*m-j*l],faces=[]
 function vertex(a,b,c){return tangent.map((v,q)=>v*a+normal[q]*b+radial[q]*c)}
 function box(a,b,c,w,h,d,palette){
 let pts=Array.from({length:8},(_,q)=>vertex(a+(q&1?w:-w),b+(q&2?h:-h),c+(q&4?d:-d)))
 ;[[0,1,3,2],[4,5,7,6],[0,2,6,4],[1,3,7,5],[0,1,5,4],[2,3,7,6]].forEach((face,id)=>{
 let vs=face.map(q=>pts[q]);faces.push([vs.reduce((s,p)=>s+p[2],0),vs,palette[id>>1]])})}
 for(let sign of [-1,1]){
 box(0,sign*12,0,1,5,1,['#fff','#bbb','#aaa'])
 box(0,sign*32,0,10,16,1,['#21549a','#83bfff','#cce6ff'])}
 box(0,0,0,9,10,10,['#ffd07a','#bc7a31','#f39c31'])
 box(0,0,11,6,6,2,['#fff','#9dbeda','#cedeee'])
 for(let [,vs,color] of faces.sort((a,b)=>a[0]-b[0])){
 g.beginPath();for(let [x,y] of vs)g.lineTo(x,-y);g.closePath();g.fillStyle=color;g.fill();g.strokeStyle='#e2f5ff';g.lineWidth=.65;g.stroke()
 if(color=='#21549a')for(let q=1;q<6;q++){
 let r=q/6;g.beginPath();for(let [a,b] of [[0,3],[1,2]])g.lineTo(vs[a][0]*(1-r)+vs[b][0]*r,-vs[a][1]*(1-r)-vs[b][1]*r);g.stroke()}}
 g.font='bold 12px Arial';g.shadowColor='black';g.shadowBlur=5;g.fillStyle=o.color;g.fillText(o.name,-35,60);g.restore()}

let last=0
function frame(now){
 requestAnimationFrame(frame);if(now-last<33)return
 if(!paused)t+=min(.2,(now-last)/1000)*rate;last=now
 let W=sky.clientWidth,H=sky.clientHeight;if(sky.width!=W||sky.height!=H){sky.width=W;sky.height=H}
 let o=sats[idx],pt=pos(o,o.a+t*o.w),lon=atan2(pt[0],pt[2]),lat=asin(pt[1]),spin=U*t/day
 if(follow){yaw=lon;pitch=lat}
 let X=W/2,Y=H/2+8,A=min(W,H)*.39*zoom,B=follow?A*R/sqrt(o.r**2-R**2):A*R/o.r
 let u=view(pt),cap=V>=6&&cover.checked?[...u,R/o.r]:null
 g.clearRect(0,0,W,H)
 for(let [x,y,r,a] of stars){g.fillStyle='rgba(190,219,255,'+a+')';g.fillRect(x*W,y*H,r,r)}
 g.save();g.translate(X,Y)
 function tracks(front){
 for(let s of sats){
 let rad=B*s.r/R
 if(paths.checked){g.beginPath();let pen=false
 for(let j=0;j<=360;j++){
 let [x,y,z]=view(pos(s,j*D))
 if((z>=0)==front){g[pen?'lineTo':'moveTo'](x*rad,-y*rad);pen=true}else pen=false}
 g.strokeStyle=s.color+(s==o?'ed':'80');g.lineWidth=s==o?1.6:1;g.stroke()}
 let [x,y,z]=view(pos(s,s.a+t*s.w))
 if((z>=0)==front){if(s==o)craft(x*rad,-y*rad,s);else{g.fillStyle=s.color;g.beginPath();g.arc(x*rad,-y*rad,4,0,U);g.fill()}}}}
 if(!follow)tracks(false)
 globe(yaw,pitch,spin,night,follow?null:cap)
 g.shadowColor='#2587ff';g.shadowBlur=32;g.drawImage(disk,-B,-B,B*2,B*2);g.shadowBlur=0
 if(!follow)tracks(true)
 else{g.strokeStyle='#adfff2';g.beginPath();g.moveTo(-14,0);g.lineTo(14,0);g.moveTo(0,-14);g.lineTo(0,14);g.stroke()}
 g.restore()
 $('title').textContent=o.name;$('title').style.color=o.color
 let lng=((lon-spin)/D%360+540)%360-180
 let values=[['Скорость', (o.r*o.w).toFixed(3),'км/с'],['Период',(U/o.w/60).toFixed(1),'мин'],['Широта',(lat/D).toFixed(2)+'°',''],['Долгота',lng.toFixed(2)+'°',''],['Наклонение',o.i+'°',''],['Видимость',((1-R/o.r)*50).toFixed(2)+'%','']]
 stats.innerHTML=values.slice(0,V<6?4:6).map(([k,v,m])=>'<small>'+k+'<b style="color:white">'+v+' <small>'+m+'</small></b></small>').join('')
 clock.textContent='T+ '+[t/3600,t/60%60,t%60].map(x=>String(Math.floor(x)).padStart(2,'0')).join(':')
 $('status').textContent=paused?'Ⅱ Пауза':'● В полёте'
 cam.classList.toggle('on',follow);home.classList.toggle('on',!follow);dark.classList.toggle('on',night)
}
requestAnimationFrame(frame)
