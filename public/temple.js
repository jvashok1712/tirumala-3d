
const T=THREE,S=new T.Scene,C=new T.PerspectiveCamera(36,1,.1,800),R=renderer()
function renderer(){
try{return new T.WebGLRenderer({antialias:true,alpha:true})}catch{}
const el=document.createElement('canvas'),ctx=el.getContext('2d')
let img,depth,faces=[],points=[]
function prepare(){
const light=new T.Vector3(-36,65,40).normalize()
for(let key in groups){
let [k,c]=key.split('_').map(Number),g=k===1?new T.SphereGeometry(.5,8,5):k===2?new T.CylinderGeometry(.5,.5,1,8):shapes[k]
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
if(w!==50)wall(s*(w+4)/4,z+l/2,(w-4)/2,false)}}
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
// East elevation. Dimensions inferred from the frontal and oblique views.
function mahaDwaram(){
 const ivory=0xfafaff,pearl=0xe2e3e9,shade=0xa5a9b6,ink=0x212333,
 bronze=0x564136,blue=0x365677,brass=0xd59632,linen=0xfffcf6
 const disk=shapes.push(new T.CylinderGeometry(.5,.5,1,32).rotateX(Math.PI/2))-1
 const barrel=shapes.push(new T.CylinderGeometry(.5,.5,1,24).rotateZ(Math.PI/2))-1
 const taper=shapes.push(new T.CylinderGeometry(.25,.5,1,8))-1
 function relief(x,y,z,h){
   b(x,y-.16*h,z,.35*h,.55*h,.32*h,pearl,taper)
   b(x,y+.1*h,z,.35*h,.32*h,.29*h,ivory,1)
   b(x,y+.32*h,z,.2*h,.23*h,.21*h,ivory,1)
   b(x,y+.48*h,z,.17*h,.16*h,.16*h,pearl,taper)
   for(let s of [-1,1])b(x+s*.19*h,y+.02*h,z,.09*h,.37*h,.13*h,ivory,1)
 }
 // The five central openings have dark recessed interiors.
 for(let i=0;i<5;i++){
   let w=9.2-i*1.14,d=4.8-i*.56,y=4+i*1.96
   b(0,y+.9,33,.46,1.8,.06,ink)
   for(let s of [-1,1]){
     for(let a of [-1,1]){
       b(a*.35,y+.91,33+s*(d/2+.17),.12,1.08,.35,ivory)
       b(a*.35,y+1.36,33+s*(d/2+.18),.21,.14,.42,pearl)
     }
     for(let k=-9;k<=9;k++)b(k*w/19,y+.2,33+s*(d/2+.19),.095,.17,.14,ivory)
     b(s*(w+.46)/4,y+.9,33,(w-.46)/2,1.8,d,pearl)
     for(let side of [false,true]){
       let span=side?d:w,depth=(side?w:d)/2
       function part(x,h,p,width,height,len,c,k=0){
         if(side)b(s*(depth+p),y+h,33+x,len,height,width,c,k)
         else b(x,y+h,33+s*(depth+p),width,height,len,c,k)
       }
       for(let j=-2;j<=2;j++){
         let x=j*span*.195,u=span*.185
         if(j||side)part(x,.88,.04,u*.8,1.15,.16,0xc5c7d1)
         for(let a of [-1,1]){
           part(x+a*u*.42,.88,.14,.115,1.1,.23,ivory)
           part(x+a*u*.42,1.33,.16,.21,.18,.31,pearl)
         }
         part(x,1.49,.19,u,.15,.47,ivory)
         part(x,1.65,.2,u*.75,.35,.42,pearl,1)
         part(x,1.83,.2,.14,.2,.18,ivory,1)
         if(!side&&j){
           const front=33+s*(depth+.21)
           relief(x,y+.88,front,1.02)
           // Paired pilasters, lotus bases and projecting niche pediments.
           for(let sign of [-1,1]){
             let edge=x+sign*u*.32
             part(edge,.85,.24,.064,.88,.15,pearl)
             part(edge,1.23,.26,.16,.12,.22,ivory)
             part(edge,.47,.26,.14,.10,.23,ivory)
             part(x+sign*u*.23,1.55,.34,.16,.22,.14,pearl,1)
           }
           part(x,.42,.22,u*.65,.09,.29,ivory)
           part(x,1.61,.38,.21,.21,.09,ivory,disk)
         }
         if(side)part(x,.87,.18,u*.45,.85,.36,ivory,1)
       }
       for(let j=-1;j<=1;j++)part(j*span*.31,.24,.14,span*.26,.17,.32,pearl)
     }
   }
   for(let [h,v,t,c] of [[.07,.42,.14,ivory],[.34,.24,.1,ivory],[1.45,.42,.09,pearl],[1.86,.46,.12,ivory],[1.97,.15,.12,shade]])
     b(0,y+h,33,w+v,t,d+v,c)
 }
 b(0,14.13,33,4.35,1.38,2.14,ivory,barrel)
 for(let j=-3;j<=3;j++){
   b(j*.48,14.28,33,.09,1.24,2.19,pearl,barrel)
   crown(j*.48,14.88,33,.82)
 }
 for(let s of [-1,1]){
   b(2.12*s,14.28,33,.28,1.6,2.35,pearl,barrel)
   for(let a of [-1,1]){
     b(2.17*s,14.79,33+a*.82,.32,1.17,.53,ivory,1)
     b(2.04*s,15.22,33+a*.83,.53,.28,.32,ivory,1)
   }
   b(0,14.12,33+s*1.1,.92,.92,.13,pearl,disk)
   relief(0,14.08,33+s*1.2,.72)
   b(s*3.4,2,33,2.8,4,5,bronze)
   // Sandstone courses, cornice, blue shrine recesses and covered railing.
   b(s*15,3.27,33,20.5,6.54,1.15,0x977556)
   for(let row=0;row<6;row++)for(let j=0;j<17;j++)
     b(s*(5.4+1.2*j),3.77+row*.42,33.61,1.183,.405,.1,[0xbf996d,0xb69169,0xc4a17b][(row+j*2)%3])
   for(let [y,h,w,c] of [[6.25,.2,1.45,shade],[6.55,.46,1.6,ivory],[6.86,.16,1.75,pearl],[3.19,.24,2,ivory],[2.9,.19,3,blue]])
     b(s*15,y,33,20.6,h,w,c)
   for(let j=0;j<7;j++){
     let x=s*(6.25+j*2.96)
     for(let [w,z,c] of [[1.42,33.79,pearl],[1.13,33.89,blue]]){
       b(x,3.7,z,w,.86,.15,c)
       b(x,4.12,z,w,w,.15,c,disk)
     }
     b(x,4.86,33.8,.32,.38,.27,ivory,1)
     relief(x,3.88,34.04,.91)
     for(let a of [-1,1])b(x+a*.99,3.52,33.87,.37,.54,.4,ivory,taper)
   }
   for(let j=0;j<83;j++)b(s*(4.9+j*.245),1.36,34.36,j%8?.036:.105,2.72,.05,shade)
   for(let y of [.32,1.6,2.58])b(s*15,y,34.37,20.4,.064,.08,shade)
   b(s*4.86,1.95,36.8,.11,3.9,.11,bronze)
 }
 b(0,4,36.15,10.3,.18,2.42,linen)
 for(let [y,h,c] of [[3.98,.18,0xa82638],[3.62,.56,linen],[3.31,.07,brass]])b(0,y,37.36,10.27,h,.12,c)
 for(let j=-8;j<=8;j++)b(j*.6,3.54,37.39,.68,.56,.14,linen,1)
 // Covered passage and the raised blue panel across the forecourt.
 b(0,3.22,35.51,9.6,.14,3.6,ink)
 for(let side of [-1,1]){
   b(side*3.39,1.58,35.57,2.78,3.15,.14,ink)
   for(let j=0;j<7;j++)b(side*(2.18+j*.39),1.53,35.67,.055,3,.1,bronze)
 }
 b(0,.99,40.62,11.54,1.96,.31,0x16547b)
 b(0,.32,40.81,11.54,.6,.12,0x1c3945)
 for(let j=-2;j<=2;j++){
   let x=j*1.88,h=j===0?1.52:.9
   b(x,.92,40.82,h,h,.08,brass,disk)
   b(x,.92,40.88,h*.83,h*.83,.06,0x8c3627,disk)
   for(let k=0;k<12;k++){
     let a=k*Math.PI/6
     b(x+.31*h*Math.cos(a),.92+.31*h*Math.sin(a),40.94,.13*h,.13*h,.06,gold,disk)
   }
   b(x,.92,40.96,.38*h,.38*h,.08,brass,disk)
 }
 for(let h of [.14,1.98,2.15,3])b(0,h,41,11.66,.062,.085,shade)
 for(let j=-32;j<=32;j++)b(j*.18,2.54,41,j%8?.028:.068,.94,.04,shade)
 for(let a of [-1,1]){
   b(a*6.18,2.85,39.54,.71,.65,.05,brass)
   b(a*6.18,2.85,39.59,.56,.51,.05,ink)
   b(a*6.18,2.85,39.63,.35,.32,.05,trim)
 }
 // Entrance paving, with the pale crossing bands visible in the reference.
 b(0,-.21,64,61,.4,43,0xaa8270)
 for(let j=0;j<22;j++)b(0,.002,43+j*2,61,.01,.03,0x816456)
 for(let j=-15;j<=15;j++)b(j*2,.003,64,.03,.01,43,0x816456)
 for(let a of [-1,1])b(a*6.1,.016,64,1.25,.02,43,trim)
 b(0,.018,61,61,.02,1.5,trim)
 // Forecourt bell pavilion and Vaishnava namam.
 const x=1.24
 for(let a of [-1,1])for(let q of [38,39.7]){
   b(x+a,4,q,.21,8,.21,bronze)
   for(let y of [.4,3.2,6.35,7.58])b(x+a,y,q,.36,.18,.36,dark)
 }
 for(let j=0;j<32;j++){
   let a=j*Math.PI/16
   b(x+.72*Math.cos(a),4.9+.72*Math.sin(a),40.112,.085,.085,.035,bronze,disk)
 }
 b(x,6.5,39.6,2.4,.14,.16,bronze)
 b(x,6.22,39.6,.35,.43,.35,dark,taper)
 b(x,7.9,38.85,3.16,.34,2.95,bronze)
 for(let j=0;j<3;j++)b(x,8.18+j*.27,38.85,2.55-j*.44,.28,2.32-j*.44,j===0?stone:pearl)
 b(x,8.98,38.85,1.36,.85,1.25,ivory,1)
 crown(x,9.5,38.85,.67)
 b(x,4.9,39.88,2,2,.1,pearl)
 for(let [r,z,c] of [[1.99,39.97,bronze],[1.83,40.04,brass],[1.08,40.1,0x7e2425],[.89,40.16,ink]])b(x,4.9,z,r,r,.08,c,disk)
 for(let a of [-1,1])b(x+a*.209,4.93,40.23,.111,.52,.08,ivory)
 b(x,4.69,40.23,.49,.11,.08,ivory)
 b(x,4.98,40.23,.081,.37,.08,red)
 for(let s of [-1,1]){
   let t=s*6.18
   b(t,1.99,39,.95,3.98,.98,blue)
   for(let a of [-1,1])b(t+a*.45,2,39.5,.07,4,.08,brass)
   b(t,4,39,1.55,.2,1.55,brass)
   b(t,4.29,39,1.22,.68,1.22,gold,1)
   crown(t,4.69,39,.61)
 }
}
mahaDwaram()
gate(8,3,9)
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
 ['Complex',0,0,2,-.66,.75,142],
 ['Maha Dwaram',0,34,7.45,0,.046,36],
 ['Vendi Vakili',0,8,5,.32,.32,30],
 ['Ananda Nilayam',0,-15,9,.63,.38,38],
 ['Above',0,0,0,0,1.569,161],
 ['Walk',-.6,38],['Courtyard',0,23],['Inner court',0,5],['Side view',0,34,7.6,.72,.09,34],['Crown',0,33,12.7,-.28,.17,15]]
function selectView(i){
 let [label,x,q,h,a,p,d]=views[i]
 walk=!d
 document.body.classList.toggle('walking',walk)
 document.querySelectorAll('nav button').forEach((el,j)=>el.classList.toggle('on',i===j))
 if(walk){eye.set(x,1.7,q);facing=0;look=i===5?.48:.08}
 else{cx=x;z=q;y=h;yaw=a;pitch=p;r=Math.min(480,d*Math.max(1,1.05/C.aspect))
   if(i===1 && C.aspect<.9){
     // Match the elevated, long-distance portrait viewpoint.
     y=5.93; pitch=.084; r=41/C.aspect
   }}
 draw()
}
views.forEach(([label],i)=>{
 let button=document.createElement('button');button.textContent=label
 button.onclick=()=>selectView(i);document.querySelector('nav').append(button)
})
function move(f,s){
 let x=eye.x+Math.sin(facing)*f+Math.cos(facing)*s,q=eye.z-Math.cos(facing)*f+Math.sin(facing)*s
 let u=Math.abs(x)
 if(Math.abs(Math.abs(x-1.24)-1)<.36&&q>=37.7&&q<=40||Math.abs(u-6.18)<.72&&Math.abs(q-39)<.8)return
 if(u>30||q< -41||q>66||q>=40.35&&q<=41.55&&u<6.1)return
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
function zoom(f){if(walk)return move(Math.sign(1-f),0);r=Math.min(480,Math.max(7,r*f));draw()}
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
function resizeInit(){C.aspect=innerWidth/innerHeight;R.setSize(innerWidth,innerHeight);selectView(1)}
