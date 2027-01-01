// Geometry and diagnostics. The model owns all distances, angles and blockage.
import {Batch,coral,gold,ice,teal,sea,p,vec,label,node} from "./Batch"
import {Pose,ROOF,START,evaluate,frame,project,sample,winterSuns} from "./Core/Roof"
import {Month,RAD,Sun,V,arrow,solar} from "./Core/Solar"

export const percent=(a:number)=>Math.round(100*a)+"%"
export class RoofView {
  private cells:Batch
  private lines:Batch
  private shade:Batch
  private compass:Batch
  private status:Text
  private beam:Text
  private northLabel:Text
  private arrowHost:SceneObject
  private shadeKey=""
  private cellsKey=""
  private ringKey=""
  panel:SceneObject
  ring:SceneObject
  hover=false
  ringHover=false
  constructor(private root:SceneObject,material:Material){
    this.panel=node(root,"PV Module")
    this.ring=node(root,"North Ring")
    this.status=label(node(root,"Panel Tag"),96)
    this.beam=label(node(root,"Beam Legend"),94,gold)
    this.status.getSceneObject().getTransform().setLocalScale(new vec3(4.8,4.8,4.8))
    this.beam.getSceneObject().getTransform().setLocalScale(new vec3(5.5,5.5,5.5))
    const sign=node(node(root,"Tank"),"Tank ID")
    label(sign,98).text="WATER TANK"
    sign.getTransform().setLocalScale(new vec3(6,6,6))
    this.northLabel=label(node(this.ring,"North Mark"),340,teal)
    for(const t of [this.status,this.beam]){
      const plate=new Batch(t.getSceneObject(),material)
      plate.rect(0,0,-0.5,30,3.4,[0.04,0.24,0.29])
      plate.flush()
    }
    this.arrowHost=node(root,"Return Cue")
    const cue=new Batch(this.arrowHost,material)
    cue.line(p(-1,0,0),p(1,0,0),0.23,gold)
    for(const s of [-1,1])cue.line(p(0,s*0.83,0),p(1,0,0),0.26,ice)
    cue.flush()
    this.cells=new Batch(this.panel,material)
    this.lines=new Batch(node(root,"Diagnostics"),material)
    this.shade=new Batch(node(root,"Sun Projection"),material)
    this.compass=new Batch(this.ring,material)
    const deck=new Batch(node(root,"Terrace"),material)
    deck.box(p(0,-2,0),600,4,600,[0.16,0.27,0.31])
    for(let i=-300;i<=300;i+=50){
      const edge=Math.abs(i)===300
      deck.box(p(i,0.1,0),edge?2:0.45,0.12,600,edge?ice:sea)
      deck.box(p(0,0.1,i),600,0.12,edge?2:0.45,edge?ice:sea)
    }
    // Decorative horizon beyond the roof. These low blocks never enter the modeled deck.
    for(let i=0;i<18;i++){
      const a=(i*5-89)*RAD
      const h=68+((i*47)%74)
      const x=575*Math.sin(a),z=-575*Math.cos(a)
      deck.box(p(x,h/2-32,z),47,h+64,45,[0.15,0.30,0.34])
      deck.box(p(x,h,z),48,1.4,46,sea)
    }
    deck.flush()
    for(const b of ROOF){
      const host=node(root,b.name)
      const m=new Batch(host,material)
      m.box(p(0,b.h/2,0),b.w,b.h,b.d,sea)
      for(const y of [3,b.h-3])m.box(p(0,y,0),b.w+0.2,4,b.d+0.2,ice)
      if(b.name==="Tank"){
        m.box(p(0,135,70.4),114,23,0.45,[0.06,0.28,0.33])
        m.box(p(0,171,0),140.6,4,140.6,sea)
        for(let j=1;j<=5;j++)m.box(p(0,j*30,0),b.w+0.3,1.5,b.d+0.3,teal)
        for(const x of [-60,60])m.box(p(x,90,70.3),2,170,0.4,ice)
      }
      m.flush()
    }
  }
  shadows(s:Sun,month:Month,lat:number,north:number,inspect:boolean) {
    const k=[s.hour,s.alt,lat,north,inspect].join("/")
    if(k===this.shadeKey)return
    this.shadeKey=k
    const m=this.shade
    for(const b of ROOF){
      if(inspect){
        let y=0.25
        for(const w of winterSuns(lat,north)){
          const poly=project(b,w)
          // Vertex material on SPECS may ignore alpha. Dashes preserve visible deck detail.
          for(let i=0;i<poly.length;i++){
            const a=poly[i],b=poly[(i+1)%poly.length]
            const dx=b.x-a.x,dz=b.z-a.z
            const n=Math.ceil(Math.sqrt(dx*dx+dz*dz)/24)
            for(let j=0;j<n;j++){
              const at=(u:number)=>p(a.x+dx*u/n,y,a.z+dz*u/n)
              m.line(at(j),at(j+0.43),0.56,[0.78,0.53,0.21])
            }
          }
          y+=0.02
        }
      }
      const pts=project(b,s)
      m.floor(pts,0.6,[0.85,0.34,0.17],0.48)
      pts.forEach((q,i)=>m.line({...q,y:1},{...pts[(i+1)%pts.length],y:1},1.25,gold))
    }
    if(inspect){
      let prev:V|null=null
      for(let h=9;h<=15;h++){
        const u=solar(lat,month,h,north)
        if(!u.day){prev=null;continue}
        const a=p(-131+u.v.x*42,116+u.v.y*42,-172+u.v.z*42)
        if(prev)m.line(prev,a,0.7,gold)
        if(h%3===0)m.box(a,3,3,3,h===s.hour?gold:ice)
        prev=a
      }
    }
    m.flush()
  }
  drawPanel(pose:Pose,now:ReturnType<typeof evaluate>,clear:boolean,inspect:boolean,day:boolean){
    const f=frame(pose), t=this.panel.getTransform()
    t.setLocalPosition(vec(f.center))
    t.setLocalRotation(quat.angleAxis((180-pose.yaw)*RAD,vec3.up()).multiply(quat.angleAxis((pose.tilt-90)*RAD,vec3.right())))
    const m=this.cells, rays=this.lines
    const cellsKey=[this.hover,day,now.hits.map(h=>h.index).join(",")].join("/")
    if(cellsKey!==this.cellsKey){
    this.cellsKey=cellsKey
    m.box(p(0,0,-1.6),172,113,3.2,this.hover?gold:ice)
    const blocked=new Set(now.hits.map(h=>h.index))
    for(let i=0;i<60;i++){
      const x=(i%6-2.5)*28, y=(Math.floor(i/6)-4.5)*11
      const hit=blocked.has(i)
      m.rect(x,y,0.25,27.3,10.5,hit?coral:[0.08,0.33,0.43])
      if(hit)m.line(p(x-7,y-4,0.7),p(x+7,y+4,0.7),1.3,gold)
      else m.rect(x,y,0.43,0.5,10,sea)
    }
    for(let i=0;i<3;i++){
      const n=now.groups[i],x=(i-1)*56
      m.rect(x,-52.2,1,52,4,day?(n?coral:teal):ice)
      if(n)m.rect(x-26+26*n/20,-52.2,1.25,52*n/20,2.5,gold)
    }
    m.flush()
    }
    const color=clear?teal:day?coral:ice
    const points=[[-86,-56.5],[86,-56.5],[86,56.5],[-86,56.5]]
    for(let i=0;i<4;i++){
      const q=points[i],r=points[(i+1)%4]
      const a=sample(f,q[0],q[1]),b=sample(f,r[0],r[1])
      rays.line({...a,y:2},{...b,y:2},2.3,color)
      rays.line({...a,y:2},a,2.2,ice)
    }
    if(inspect){
      const base=frame(START)
      points.forEach((q,i)=>{
        const r=points[(i+1)%4]
        const a=sample(base,q[0],q[1]), b=sample(base,r[0],r[1])
        rays.line({...a,y:1.3},{...b,y:1.3},0.65,ice)
      })
    }
    const stride=Math.max(1,Math.ceil(now.hits.length/(inspect?6:2)))
    for(let i=0;i<now.hits.length;i+=stride){
      const hit=now.hits[Math.min(i+Math.floor(stride/2),now.hits.length-1)]
      rays.line(hit.point,hit.end,1.6,gold)
      rays.box(hit.end,3,3,3,coral)
      rays.box(hit.point,3,3,3,ice)
    }
    rays.flush()
    const tag=this.status.getSceneObject().getTransform()
    const top=20+113*Math.sin(pose.tilt*RAD)
    tag.setLocalPosition(vec(p(pose.x,top+60,pose.z)))
    this.beam.getSceneObject().getTransform().setLocalPosition(vec(p(pose.x,top+79,pose.z)))
    this.beam.text=day?percent(now.count/60)+" shaded   /   "+percent(now.beam)+" beam proxy":"No daylight"
    this.status.text=day?now.groups.map((n,i)=>"ABC"[i]+" "+n+"/20").join("   "):"No direct sun"
  }
  ringView(on:boolean,north:number){
    // Calibration gets a clear floor target even if the roof layout covers this spot.
    this.panel.enabled=!on
    this.status.getSceneObject().enabled=!on
    this.beam.getSceneObject().enabled=!on
    node(this.root,"Diagnostics").enabled=!on
    this.ring.enabled=on
    if(!on)return
    const key=north+"/"+this.ringHover
    if(this.ringKey===key)return
    this.ringKey=key
    this.ring.getTransform().setLocalPosition(new vec3(-47,3,40))
    const m=this.compass
    const at=(angle:number,r:number)=>p(r*Math.sin(angle*RAD),0,-r*Math.cos(angle*RAD))
    for(let i=0;i<72;i++)m.line(at(i*5,32),at(i*5+5,32),1.2,this.ringHover?gold:teal)
    for(let i=0;i<360;i+=15)m.line(at(i+north,32),at(i+north,i%90===0?25:29),1,ice)
    m.line(at(north,0),at(north,26),2.5,gold)
    m.flush()
    this.northLabel.text="N"
    this.northLabel.getSceneObject().getTransform().setLocalPosition(vec(at(north,38)))
  }
  gaze(camera:SceneObject){
    if(this.ring.enabled){this.arrowHost.enabled=false;return}
    const cam=camera.getTransform(),w=this.panel.getTransform().getWorldPosition()
    const v=cam.getWorldTransform().inverse().multiplyPoint(w), cue=arrow(v.x,v.y,-v.z)
    this.arrowHost.enabled=cue.visible
    if(cue.visible){
      const t=this.arrowHost.getTransform()
      t.setWorldPosition(cam.getWorldTransform().multiplyPoint(new vec3(cue.x*15,cue.y*10,-60)))
      t.setWorldRotation(cam.getWorldRotation().multiply(quat.angleAxis(Math.atan2(cue.y,cue.x),vec3.forward())))
    }
  }
}
