const {PI,sin,cos,sqrt,atan2,asin,min,max,abs}=Math,D=PI/180,U=2*PI
let seed=72,rnd=()=>((seed=seed*16807%2147483647)/2147483647)
function surface(){
 let m=document.createElement('canvas'),p=m.getContext('2d');m.width=1440;m.height=720
 p.scale(4,-4);p.translate(180,-90);p.fillStyle='white'
 for(let poly of [
 '-17 15 -10 28 -5 36 10 37 12 33 22 32 32 31 43 12 51 12 49 5 41 -2 39 -15 34 -24 27 -34 18 -35 11 -18 13 -5 9 4 1 5 -8 4 -16 11',
 '-10 36 -9 44 -1 44 -5 49 9 54 12 57 5 59 17 70 30 71 42 66 66 69 98 77 120 72 135 71 145 73 180 66 161 59 157 51 150 61 138 54 130 40 122 39 120 24 108 20 106 9 100 15 104 1 98 7 92 22 81 15 77 7 72 20 60 25 54 27 57 22 44 12 35 32 26 36 28 41 36 44 40 41 40 46 30 46 24 41 23 36 18 42 13 45 18 39 16 37 8 44 3 42 0 38',
 '-8 50 0 51 2 54 -4 59 -6 56','-11 51 -6 55 -6 51','-24 64 -19 67 -13 65 -15 63','44 -25 44 -19 50 -12 49 -20','112 -22 115 -34 129 -31 139 -35 150 -38 154 -27 144 -11 141 -18 132 -12 122 -16','96 5 106 -6 115 -8 106 -8','109 -3 110 4 118 7 119 -4','131 -2 146 -5 150 -10 136 -6','130 32 140 39 145 45 141 35',
 '-81 9 -70 12 -60 8 -51 1 -35 -6 -40 -20 -49 -29 -58 -37 -66 -55 -73 -51 -74 -20 -81 -5','-168 65 -155 71 -128 70 -105 73 -83 68 -95 60 -84 52 -78 62 -60 53 -55 46 -72 42 -81 30 -81 24 -87 30 -97 28 -95 19 -87 21 -83 12 -76 8 -83 8 -95 16 -106 21 -122 38 -126 51 -148 61 -164 55','-73 78 -58 83 -18 81 -22 70 -45 59 -53 66','-85 23 -75 20 -79 23']){
 let a=poly.split(' ').map(Number);p.beginPath();for(let j=0;j<a.length;j+=2)p.lineTo(a[j],a[j+1]);p.fill()}
 let data=p.getImageData(0,0,1440,720).data,buf=new Uint8ClampedArray(1440*720*4),noise=Float32Array.from({length:65536},rnd)
 function n(x,y){let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,k=i+j*256;return (noise[k&65535]*(1-a)+noise[k+1&65535]*a)*(1-b)+(noise[k+256&65535]*(1-a)+noise[k+257&65535]*a)*b}
 for(let y=0;y<720;y++)for(let x=0;x<1440;x++){
 let k=(y*1440+x)*4,f=n(x/32,y/30),b=n(x/9,y/8),v=f*.5+b*.3+n(x/3,y/3)*.2,l=abs(y-360)/4,
 land=data[((y+v*22-11|0)*1440+(x+n(y/20,x/22)*30-15|0))*4+3]>100,
 ice=l>72+v*16-(y>360?9:0),sand=land&&l>12+12*v&&l<29+10*v&&x>650&&x<960,
 cloud=max(0,n(x/66,y/18+f*2+sin(x/48))*.55+v*.45+rnd()*.13-.625)*550,
 col=ice?[195,226,250]:sand?[167,139,92]:land?[36+80*v,96+66*v,88+40*v]:[5,43+40*v,102+65*v]
 for(let j=0;j<3;j++)buf[k+j]=col[j]*(.72+b*.35)+cloud
 buf[k+3]=land&&!ice&&l<61&&f>.59&&rnd()<.09?255:0}
 return buf}
const tex=surface(),disk=document.createElement('canvas'),ctx=disk.getContext('2d'),N=540
disk.width=disk.height=N
let img=ctx.createImageData(N,N),pixels=img.data
function globe(yaw,pitch,spin,night,cap){
 let c=cos(pitch),s=sin(pitch)
 for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k+=4){
 let x=(i+.5)*2/N-1,y=1-(j+.5)*2/N,q=1-x*x-y*y;if(q<0)continue
 let z=sqrt(q),Y=y*c+z*s,Z=z*c-y*s,L=atan2(x,Z)+yaw-spin,
 a=(((90-asin(Y)/D)*4|0)*1440+((L/D*4+720)%1440+1440)%1440|0)*4,
 light=night?.08:max(.065,min(1.13,.38-.86*x+.45*y+.33*z)),rim=(1-z)**3,
 city=tex[a+3]*max(0,1-light*3),hit=cap&&x*cap[0]+y*cap[1]+z*cap[2]>=cap[3]
 pixels[k]=tex[a]*light+city+rim*70
 pixels[k+1]=tex[a+1]*light+city*.7+rim*165+(hit?62:0)
 pixels[k+2]=tex[a+2]*light+city*.32+rim*255+(hit?35:0);pixels[k+3]=255}
 ctx.putImageData(img,0,0)}

