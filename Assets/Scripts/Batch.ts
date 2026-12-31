// One reusable MeshBuilder per update frequency. Positions in parent-local cm.
import {V} from "./Core/Solar"
import {add} from "./Core/Roof"
export type Ink = [number,number,number]
export const teal:Ink=[0.04,0.94,0.79], ice:Ink=[0.83,0.98,1], coral:Ink=[1,0.23,0.16],
  gold:Ink=[1,0.72,0.18], sea:Ink=[0.12,0.48,0.52]
export const p=(x:number,y:number,z:number):V=>({x,y,z})
export const vec=(a:V)=>new vec3(a.x,a.y,a.z)
export function node(parent:SceneObject,name:string){
  for(let i=0;i<parent.getChildrenCount();i++){
    const child=parent.getChild(i)
    if(child.name===name)return child
  }
  throw new Error("Missing authored host "+name)
}
export function label(host:SceneObject,size:number,color:Ink=ice) {
  const t=host.createComponent("Component.Text")
  t.size=size
  t.textFill.color=new vec4(color[0],color[1],color[2],1)
  return t
}
export class Batch {
  private data:number[]=[]
  private idx:number[]=[]
  private visual:RenderMeshVisual
  private builder=new MeshBuilder([{name:"position",components:3},{name:"normal",components:3},{name:"color",components:4}])
  constructor(obj:SceneObject,mat:Material){
    this.builder.topology=MeshTopology.Triangles
    this.builder.indexType=MeshIndexType.UInt16
    this.visual=obj.createComponent("Component.RenderMeshVisual")
    this.visual.mainMaterial=mat
    this.visual.mesh=this.builder.getMesh()
  }
  private face(pts:V[],ink:Ink,alpha=1) {
    const k=this.data.length/10
    const normal=vec(pts[1]).sub(vec(pts[0])).cross(vec(pts[2]).sub(vec(pts[0]))).normalize()
    for(const q of pts)this.data.push(q.x,q.y,q.z,normal.x,normal.y,normal.z,ink[0],ink[1],ink[2],alpha)
    for(let i=2;i<pts.length;i++)this.idx.push(k,k+i-1,k+i)
  }
  floor(pts:V[],h:number,ink:Ink,a:number){
    if(pts.length>=3)this.face(pts.map(q=>p(q.x,h,q.z)).reverse(),ink,a)
  }
  rect(x:number,y:number,z:number,w:number,h:number,ink:Ink){
    this.face([p(x-w/2,y-h/2,z),p(x+w/2,y-h/2,z),p(x+w/2,y+h/2,z),p(x-w/2,y+h/2,z)],ink)
  }
  box(mid:V,w:number,h:number,d:number,ink:Ink) {
    const pts:V[]=[]
    for(let i=0;i<8;i++)pts.push(p(mid.x+((i&1)?w:-w)/2,mid.y+((i&2)?h:-h)/2,mid.z+((i&4)?d:-d)/2))
    const faces=[[0,2,3,1],[4,5,7,6],[2,6,7,3],[0,1,5,4],[0,4,6,2],[1,3,7,5]]
    faces.forEach((f,i)=>{
      const a=[0.74,0.93,1,0.55,0.68,0.84][i]
      this.face(f.map(j=>pts[j]),[ink[0]*a,ink[1]*a,ink[2]*a])
    })
  }
  line(a:V,b:V,width:number,ink:Ink) {
    const d=vec(b).sub(vec(a))
    if(d.length<0.001)return
    const u=d.cross(Math.abs(d.normalize().y)>0.95?vec3.right():vec3.up()).normalize().uniformScale(width/2)
    const v=d.cross(u).normalize().uniformScale(width/2)
    const loop=[u.add(v),v.sub(u),u.add(v).uniformScale(-1),u.sub(v)]
    for(let i=0;i<4;i++){
      const l=loop[i],r=loop[(i+1)%4]
      this.face([add(a,l,1),add(a,r,1),add(b,r,1),add(b,l,1)],ink)
    }
  }
  flush(){
    const m=this.builder
    this.visual.enabled=this.idx.length>0
    if(!this.idx.length)return
    if(m.getIndicesCount())m.eraseIndices(0,m.getIndicesCount())
    if(m.getVerticesCount())m.eraseVertices(0,m.getVerticesCount())
    m.appendVerticesInterleaved(this.data)
    m.appendIndices(this.idx)
    m.updateMesh()
    this.idx.length=0
    this.data.length=0
  }
}
