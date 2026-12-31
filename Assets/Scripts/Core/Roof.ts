// Roof-local centimetres. Render boxes and test those same six planes.
import {V, Sun, RAD, wrap, clamp, dot, solar, winter} from "./Solar"

export type Box = {name:string,x:number,z:number,w:number,d:number,h:number}
export const ROOF:Box[] = [
  {name:"Tank", x:-201,z:97,w:140,d:140,h:180},
  {name:"Parapet", x:0,z:-293,w:600,d:14,h:90},
  {name:"Vent", x:238,z:-158,w:35,d:35,h:65}
]
export const place=(x:number,z:number,tilt:number,yaw:number)=>({x,z,tilt:clamp(Math.round(tilt),10,40),yaw:wrap(yaw)})
export type Pose=ReturnType<typeof place>
export const START=place(-68,-90,20,180)
export const add=(p:V,v:V,t:number):V=>({x:p.x+v.x*t,y:p.y+v.y*t,z:p.z+v.z*t})

export function frame(p:Pose){
  const t=p.tilt*RAD,a=p.yaw*RAD,c=Math.cos(t),s=Math.sin(t),x=Math.sin(a),z=-Math.cos(a)
  return {center:{x:p.x,y:20+56.5*s,z:p.z}, right:{x:z,y:0,z:-x},
    up:{x:-c*x,y:s,z:-c*z},normal:{x:s*x,y:c,z:s*z}}
}
export type Frame=ReturnType<typeof frame>
export const sample=(f:Frame,u:number,v:number)=>add(add(f.center,f.right,u),f.up,v)

// Conservatively include the mounting feet and grab lip, even at the steepest pitch.
export function valid(p:Pose){
  const r=frame(p).right
  const w=91*Math.abs(r.x)+62*Math.abs(r.z), d=91*Math.abs(r.z)+62*Math.abs(r.x)
  return p.tilt>=10 && p.tilt<=40 && Math.abs(p.x)+w<=292 && Math.abs(p.z)+d<=292 &&
    ROOF.every(b=>Math.abs(p.x-b.x)>w+b.w/2 || Math.abs(p.z-b.z)>d+b.d/2)
}
export function safeMove(p:Pose,x:number,z:number) {
  const endX=clamp(x,-300,300),endZ=clamp(z,-300,300)
  const dx=endX-p.x,dz=endZ-p.z
  const n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/3)
  let q=p
  for(let i=1;i<=n;i++){
    // Slide along the obstruction instead of sticking at the first blocked axis.
    const stepX={...q,x:q.x+clamp(endX-q.x,-3,3)}
    if(valid(stepX))q=stepX
    const stepZ={...q,z:q.z+clamp(endZ-q.z,-3,3)}
    if(valid(stepZ))q=stepZ
  }
  return q
}

// Slab intersection. A ray parallel to a face never divides by zero.
export function intersect(p:V,v:V,b:Box) {
  let near=0,far=Infinity
  for(let i=0;i<3;i++){
    const x=i===0?p.x-b.x:i===1?p.y-b.h/2:p.z-b.z
    const r=(i===0?b.w:i===1?b.h:b.d)/2
    const d=i===0?v.x:i===1?v.y:v.z
    if(Math.abs(d)<1e-9){if(Math.abs(x)>r)return Infinity; continue}
    const a=(-r-x)/d,e=(r-x)/d
    near=Math.max(near,Math.min(a,e))
    far=Math.min(far,Math.max(a,e))
    if(near>far)return Infinity
  }
  return near
}
export function nearest(p:V,v:V,boxes=ROOF){
  let distance=Infinity, box:Box|null=null
  for(const b of boxes){
    const t=intersect(p,v,b)
    if(t<distance){distance=t;box=b}
  }
  return box ? {box,point:p,end:add(p,v,distance)} : null
}

export function evaluate(p:Pose,sun:Sun,boxes=ROOF,details=true) {
  const f=frame(p), groups=[0,0,0]
  const hits:{box:Box,point:V,end:V,index:number}[]=[]
  const incidence=sun.day?Math.max(0,dot(f.normal,sun.v)):0
  let count=0
  if(sun.day)for(let i=0;i<60;i++){
    const col=i%6,row=Math.floor(i/6)
    const v=sample(f,(col-2.5)*28,(row-4.5)*11)
    const hit=nearest(v,sun.v,boxes)
    if(hit){
      groups[Math.floor(col/2)]++
      count++
      if(details)hits.push({...hit,index:i})
    }
  }
  // Conservative risk proxy: zero credit for a group with any blocked sample.
  const beam=incidence*groups.filter(n=>n===0).length/3
  return {groups,hits,count,incidence,beam}
}

let key="", cached:Sun[]=[]
export function winterSuns(lat:number,north:number){
  const k=lat+"/"+north
  if(k!==key){
    key=k
    cached=[]
    for(let i=0;i<=10;i++)cached.push(solar(lat,winter(lat),10+i/2,north))
  }
  return cached
}
export function windowAt(p:Pose,lat:number,north:number){
  let daylight=0,sum=0,blocked=0
  if(valid(p))for(const s of winterSuns(lat,north)){
    if(!s.day)continue
    const r=evaluate(p,s,ROOF,false)
    daylight++
    sum+=r.beam
    if(r.count>0)blocked++
  }
  return {daylight,blocked,beam:daylight?sum/daylight:0,clear:daylight>0 && blocked===0 && sum>0}
}

// Convex hull of top and foot corners, then clip to the four roof edges.
export function project(b:Box,s:Sun):V[]{
  if(!s.day)return []
  const pts:V[]=[]
  for(const x of [b.x-b.w/2,b.x+b.w/2])for(const z of [b.z-b.d/2,b.z+b.d/2]){
    pts.push({x,y:0,z},{x:x-b.h*s.v.x/s.v.y,y:0,z:z-b.h*s.v.z/s.v.y})
  }
  pts.sort((a,c)=>a.x-c.x||a.z-c.z)
  function half(){
    const chain:V[]=[]
    for(const q of pts){
      while(chain.length>=2){
        const a=chain[chain.length-2],c=chain[chain.length-1]
        if((c.x-a.x)*(q.z-a.z)>(c.z-a.z)*(q.x-a.x))break
        chain.pop()
      }
      chain.push(q)
    }
    chain.pop()
    return chain
  }
  let poly=half()
  pts.reverse()
  poly=poly.concat(half())
  for(const axis of ["x","z"] as const)for(const sign of [-1,1]){
    const next:V[]=[]
    for(let i=0;i<poly.length;i++){
      const a=poly[i],c=poly[(i+1)%poly.length],u=sign*a[axis],v=sign*c[axis]
      if(u<=300)next.push(a)
      if((u<=300)!==(v<=300)){
        const t=(300-u)/(v-u)
        const q={x:a.x+(c.x-a.x)*t,y:0,z:a.z+(c.z-a.z)*t}
        q[axis]=300*sign
        next.push(q)
      }
    }
    poly=next
  }
  return poly
}
