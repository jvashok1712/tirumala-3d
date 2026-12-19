
const T=THREE,S=new T.Scene,C=new T.PerspectiveCamera(36,1,.1,800),R=renderer()
function renderer(){
try{return new T.WebGLRenderer({antialias:true,alpha:true})}catch{}
const el=document.createElement('canvas'),ctx=el.getContext('2d')
let img,depth,faces=[],points=[]
function prepare(){
const light=new T.Vector3(-36,65,40).normalize()
for(let key in groups){
let [k,c]=key.split('_').map(Number),g=k===1?new T.SphereGeometry(.5,8,5):k===2?new T.CylinderGeometry(.5,.5,1,8):shapes[0]
for(let m of groups[key]){
let offset=points.length,p=g.attributes.position
for(let i=0;i<p.count;i++)points.push(new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(m))
let indices=g.index.array
for(let i=0;i<indices.length;i+=3){
let a=offset+indices[i],b=offset+indices[i+1],d=offset+indices[i+2]
let n=points[b].clone().sub(points[a]).cross(points[d].clone().sub(points[a])).normalize()
let f=.72+.12*n.y+.29*Math.max(0,n.dot(light))
let channel=s=>Math.min(255,Math.round((c>>s&255)*f))
faces.push([a,b,d,channel(0)<<16|channel(8)<<8|channel(16)|0xff000000])
}}}}
return {domElement:el,shadowMap:{},setPixelRatio(){},setSize(w,h){
el.width=w;el.height=h;img=ctx.createImageData(w,h);depth=new Float32Array(w*h)
},render(scene,cam){
if(!img)return
if(!faces.length)prepare()
cam.updateMatrixWorld()
let mat=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
let w=el.width,h=el.height,buf=new Uint32Array(img.data.buffer)
depth.fill(2);buf.fill(0)
let v=points.map(p=>{let q=p.clone().applyMatrix4(mat);q.x=(1+q.x)*w/2;q.y=(1-q.y)*h/2;return q})
for(let [i,j,k,col] of faces){
let a=v[i],b=v[j],c=v[k]
if(Math.max(a.z,b.z,c.z)>=1)continue
let X=b.x-a.x,Y=b.y-a.y,U=c.x-a.x,V=c.y-a.y,D=X*V-Y*U
if(D>=0)continue
let left=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x))),right=Math.min(w-1,Math.max(a.x,b.x,c.x)),bottom=Math.min(h-1,Math.max(a.y,b.y,c.y))
for(let y=Math.max(0,Math.ceil(Math.min(a.y,b.y,c.y)));y<=bottom;y++)
for(let x=left;x<=right;x++){
let s=((x-a.x)*V-(y-a.y)*U)/D,t=((y-a.y)*X-(x-a.x)*Y)/D
if(s<0||t<0||s+t>1)continue
let z=a.z+s*(b.z-a.z)+t*(c.z-a.z),index=y*w+x
if(z<depth[index]){depth[index]=z;buf[index]=col}
}}
ctx.putImageData(img,0,0)
}}
}

document.body.prepend(R.domElement)
R.setPixelRatio(Math.min(devicePixelRatio,2))
R.shadowMap.enabled=true
R.shadowMap.type=T.PCFSoftShadowMap
S.add(new T.HemisphereLight(0xfff8ed,0xe2bba2,1.65))
let sun=new T.DirectionalLight(0xffedd4,2.25)
sun.position.set(-36,65,40);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-65,right:65,top:65,bottom:-65,far:180})
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.035;S.add(sun)
const stone=0xb19981,white=0xfff6df,red=0xaa4132,gold=0xffb522,dark=0x705849,trim=0xdac5a3
let shapes=[new T.BoxGeometry(),new T.SphereGeometry(.5,16,12),new T.CylinderGeometry(.5,.5,1,16)],groups={}
function b(x,y,z,w,h,d,c=stone,k=0){
let key=k+'_'+c
;(groups[key]??=[]).push(new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z))}
function crown(x,y,z,s){
for(let [a,w,h] of [[0,.52,.24],[.32,.42,.57],[.7,.15,.42]])b(x,y+a*s,z,s*w,s*h,s*w,gold,1)}
b(0,-.7,0,62,1.2,86,dark)
b(0,-.16,0,61,.32,85,trim)
for(let i=-20;i<=20;i++)b(0,.01,i*2,60,.02,.032,stone)
for(let i=-15;i<=15;i++)b(i*2,.01,0,.032,.02,84,stone)
function wall(x,z,n,side){
for(let i=0;i<n;i++){
let t=i-(n-1)/2
b(x+(side?0:t),1.65,z+(side?t:0),1,3.3,1,i%2?white:red)}
for(let y of [.25,3.3])b(x,y,z,side?1.4:n,.48,side?n:1.4,stone)}
for(let [w,l,z] of [[50,66,0],[29,34,-9]]){
wall(0,z-l/2,w,false)
for(let s of [-1,1]){
wall(s*w/2,z,l,true)
wall(s*(w+4)/4,z+l/2,(w-4)/2,false)}}
function hall(x,z,w,d,h){
b(x,.36,z,w,.72,d)
for(let i of [-1,1])for(let j=-d/2+1;j<=d/2;j+=2){
let a=x+i*(w/2-.8)
b(a,h/2,z+j,.55,h,.55,dark)
b(a,h-.7,z+j,1.2,.5,1.2)}
for(let [y,v,c] of [[h,0,stone],[h+.4,.5,trim],[h+.72,-.6,dark]])b(x,y,z,w+v,.4,d+v,c)}
for(let s of [-1,1]){
hall(20*s,-3,6,54,4)
hall(14*s,26,16,7,4)
hall(11*s,-10,4,24,3.4)}
hall(0,-2,8,15,5)
function tier(z,y,w,d,h,c,e){
b(0,y+h*.45,z,w,h*.9,d,c)
for(let [a,v,col] of [[0,.54,e],[.16,.22,c],[.82,.68,e],[.94,.42,c]])b(0,y+a*h,z,w+v,h*.14,d+v,col)
for(let s of [-1,1])for(let side of [0,1]){
let n=Math.floor(side?d:w)
for(let i=0;i<n;i++){
let t=(i-(n-1)/2)*.96,x=side?s*w/2:t,q=z+(side?t:s*d/2)
b(x,y+h*.45,q,.47,h*.62,.47,e)
b(x,y+h*.69,q,.72,h*.38,.72,c,1)
b(x,y+h*.44,q,.55,h*.42,.55,c,1)}}}
function gate(z,n,w){
for(let s of [-1,1])b(s*(w+4)/4,2,z,(w-4)/2,4,5)
for(let i=0;i<n;i++)tier(z,4+i*1.8,w-i*.95,5-i*.52,1.8,white,0xdacdbc)
let y=4+n*1.8
b(0,y+.38,z,w-n*.95+1.6,2,3,white,1)
for(let j=-3;j<=3;j++)crown(j*.88,y+1.24,z,.84)}
gate(33,5,11);gate(8,3,9)
b(0,3,-15,12,6,12)
for(let i=0;i<2;i++)tier(-15,6+3*i,11-i*2,11-i*2,3,gold,0xc5780d)
b(0,12,-15,7.5,1,7.5,gold,2)
b(0,12.6,-15,8,6,8,gold,1)
for(let i=0;i<32;i++){
let a=i*Math.PI/16
b(3.88*Math.cos(a),12.8,-15+3.88*Math.sin(a),.42,1.7,.42,gold,1)}
crown(0,15.7,-15,1.8)
b(-3,1,17,2,2,2);b(-3,7,17,.38,14,.38,gold,2)
for(let j=0;j<5;j++)b(-3,13-j*.5,17,.62,.15,.62,gold,2)
crown(-3,14,17,1)
// North is negative X, east is positive Z.
b(0,-2.4,0,280,1,280,0x91a478)
for(let s of [-1,1]){
 b(41*s,-.75,0,20,1.3,113,0xc4b4a1)
 b(0,-.75,50*s,62,1.3,15,0xc4b4a1)
 for(let i=-4;i<=4;i++){
  let x=i*10
  if(i) b(x,2.2,-64,9,8,12,i%2?white:trim)
  if(Math.abs(i)>1)b(x,2.2,66,9,8,15,trim)
  b(60,2.2,x,14,8,9,white)
 }
}
b(0,-.75,77,26,1.3,40,stone)
for(let i=0;i<8;i++)for(let s of [-1,1]){
 b(10*s,2,41+i*6,.25,4,.25,dark,2)
 b(10*s,4,41+i*6,.8,.8,.8,white,1)
}
// Stepped tank and central pavilion
b(-76,-1.45,32,50,.8,52,0x338d99)
for(let s of [-1,1])for(let j=0;j<6;j++){
 b(-76+s*(25-j),-.25-.16*j,32,1,.32,52-2*j,stone)
 b(-76,-.25-.16*j,32+s*(26-j),50-2*j,.32,1,trim)
}
b(-76,-.6,32,7,1.6,7,stone)
hall(-76,32,7,7,4)
b(-76,5,32,5,.8,5,trim)
b(-76,5.75,32,3,1.5,3,white,1)
crown(-76,6.8,32,1)
for(let i=0;i<35;i++){
 let a=i*6.283/35
 b(181*Math.cos(a),-10,181*Math.sin(a),100,55+30*Math.sin(i*9),95,i%2?0x647e53:0x536f55,1)
}
for(let i=0;i<60;i++){
 let a=i*6.283/60,x=115*Math.cos(a),z=115*Math.sin(a)
 b(x,1,z,1,6,1,dark,2);b(x,5,z,7,8+i%5,7,0x456646,1)
}
for(let s of [-1,1])for(let i=-2;i<=2;i++){
 b(s*7,1.7,14+i*2,.7,3.4,.7,stone)
 b(s*7,3.5,14+i*2,1.2,.4,1.2,trim)
}

for(let key in groups){
let [k,c]=key.split('_').map(Number),a=groups[key],m=new T.InstancedMesh(shapes[k],new T.MeshStandardMaterial({color:c,roughness:.62,metalness:c===gold?.22:0}),a.length)
a.forEach((v,i)=>m.setMatrixAt(i,v));m.castShadow=m.receiveShadow=true;S.add(m)}
let yaw,pitch,r,y,z
let walk=false,eye=new T.Vector3(),facing=0,look=0,canvas=R.domElement
function draw(){
 if(walk){
 C.fov=72; C.position.copy(eye)
 C.lookAt(eye.x+Math.sin(facing),eye.y+Math.tan(look),eye.z-Math.cos(facing))
 }else{
 C.fov=40
 C.position.set(cx+r*Math.sin(yaw)*Math.cos(pitch),y+r*Math.sin(pitch),z+r*Math.cos(yaw)*Math.cos(pitch))
 C.lookAt(cx,y,z)
 }
 C.updateProjectionMatrix();R.render(S,C)
}
let cx=0
function resize(){C.aspect=innerWidth/innerHeight;R.setSize(innerWidth,innerHeight);draw()}
const views=[
 ['Complex',-23,0,6,-.72,.83,200],
 ['Maha Dwaram',0,33,7,.18,.2,38],
 ['Vendi Vakili',0,8,5,.32,.32,30],
 ['Ananda Nilayam',0,-15,9,.63,.38,38],
 ['Pushkarini',-76,32,2,.55,.64,97],
 ['Walk',0,54],['Courtyard',0,23],['Inner court',0,5],['Tank steps',-49,32]]
function selectView(i){
 let [label,x,q,h,a,p,d]=views[i]
 walk=!d
 document.body.classList.toggle('walking',walk)
 document.querySelectorAll('nav button').forEach((el,j)=>el.classList.toggle('on',i===j))
 if(walk){eye.set(x,1.7,q);facing=i===8?-Math.PI/2:0;look=i===5?.19:.08}
 else{cx=x;z=q;y=h;yaw=a;pitch=p;r=Math.min(480,d*Math.max(1,1.05/C.aspect))}
 draw()
}
views.forEach(([label],i)=>{
 let button=document.createElement('button');button.textContent=label
 button.onclick=()=>selectView(i);document.querySelector('nav').append(button)
})
function move(f,s){
 let x=eye.x+Math.sin(facing)*f+Math.cos(facing)*s,q=eye.z-Math.cos(facing)*f+Math.sin(facing)*s
 let u=Math.abs(x)
 if(u>110||Math.abs(q)>96||x< -51&&x> -102&&q>5&&q<59)return
 for(let [w,n,t] of [[25,-33,33],[14.5,-26,8]]){
 if(Math.abs(u-w)<.82&&q>=n&&q<=t||u<w+.6&&(Math.abs(q-n)<.82||Math.abs(q-t)<.82&&u>1.6))return
 }
 if(u<6.4&&q< -8.5&&q> -21.5||u>1.6&&u<5.8&&Math.abs(q-33)<2.8||u>1.6&&u<4.8&&Math.abs(q-8)<2.8)return
 eye.set(x,1.7,q);draw()
}
const actions={w:[1,0],s:[-1,0],a:[0,-1],d:[0,1]}
onkeydown=e=>{if(walk&&actions[e.key.toLowerCase()])move(...actions[e.key.toLowerCase()])}
let timer
for(let [key,label] of [['a','←'],['w','↑'],['s','↓'],['d','→']]){
 let btn=document.createElement('button');btn.textContent=label;btn.style.touchAction='none'
 btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);clearInterval(timer);move(...actions[key]);timer=setInterval(()=>move(...actions[key]),140)}
 btn.onlostpointercapture=()=>clearInterval(timer)
 document.querySelector('aside').append(btn)
}
let pts=new Map(),dist=()=>{let [a,b]=pts.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
function zoom(f){if(walk)return move(Math.sign(1-f),0);r=Math.min(480,Math.max(13,r*f));draw()}
canvas.onwheel=e=>zoom(Math.exp(e.deltaY*.001))
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,e)}
canvas.onlostpointercapture=e=>pts.delete(e.pointerId)
canvas.onpointermove=e=>{
 let a=pts.get(e.pointerId);if(!a)return
 let d=pts.size===2&&dist();pts.set(e.pointerId,e)
 if(d)return zoom(d/Math.max(1,dist()))
 let dx=(e.clientX-a.clientX)*.006,dy=(e.clientY-a.clientY)*.006
 if(walk){facing-=dx;look=Math.max(-1.3,Math.min(1.4,look+dy))}
 else{yaw-=dx;pitch=Math.max(.06,Math.min(1.56,pitch+dy))}
 draw()
}
onresize=resize;resizeInit()
function resizeInit(){C.aspect=innerWidth/innerHeight;R.setSize(innerWidth,innerHeight);selectView(0)}
