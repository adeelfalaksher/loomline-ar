// Native SPECS entry point. All positions are centimetres in the authored LoomLine roof.
// Requires the scene camera, CLAD vertex material and two local, nonmusical clips.
import {Interactable} from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {Month,cities,facing,season,solar,target,winter,wrap} from "./Core/Solar"
import {START,Pose,evaluate,place,safeMove,valid,windowAt} from "./Core/Roof"
import {RoofView,percent} from "./RoofView"
import {Controls} from "./Controls"
import {node} from "./Batch"
import {SensorBridge} from "./SensorBridge"
import {TimingWindow} from "./Core/Calibration"

@component
export class LoomLineMain extends BaseScriptComponent {
  @input cameraObject:SceneObject
  @input material:Material
  @input clearSound:AudioTrackAsset
  @input targetSound:AudioTrackAsset
  @input debugColliders:boolean=false

  private view:RoofView
  private ui:Controls
  private chime:AudioComponent
  private click:AudioComponent
  private pose:Pose={...START}
  private city=0
  private lat=cities[0].lat
  private month:Month=12
  private north=0
  private hour=12
  private inspect=false
  private setup=false
  private dirty=false
  private lastDraw=0
  private dragging=false
  private confirmed=false
  private chimes=0
  private detents=0
  private limited=false
  private baseline=windowAt(START,this.lat,0)
  private baseKey="30.2/0"
  private clear=false
  private first=true
  private sliderTime=-1
  private audioCheck=0
  private sensors:SensorBridge|null=null
  private hardware=false
  private gps=false
  private northLocked=false
  private manualSite=false
  private manualNorth=false
  private timing=new TimingWindow()
  private timingSamples=0

  onAwake(){
    this.createEvent("OnStartEvent").bind(()=>{
      if(!this.cameraObject || !this.material || !this.clearSound || !this.targetSound){
        print("LoomLine: check input references")
        return
      }
      const root=this.getSceneObject()
      this.view=new RoofView(root,this.material)
      this.chime=this.audio(this.clearSound)
      this.click=this.audio(this.targetSound)
      this.ui=new Controls(node(root,"Solar Console"),this.material,(key,value)=>this.action(key,value))
      this.grab(this.view.panel,new vec3(172,113,5),false)
      this.grab(this.view.ring,new vec3(65,5,65),true)
      this.refresh()
      print("LoomLine | Preview rooftop ready")
      this.hardware=!global.deviceInfoSystem.isEditor()&&global.deviceInfoSystem.isSpectacles()
      if(this.hardware){
        this.setup=true
        this.sensors=new SensorBridge(root,this.cameraObject,
          lat=>{if(!this.manualSite){this.lat=lat;this.month=winter(lat);this.gps=true;this.dirty=true}},
          north=>{if(!this.manualNorth){this.north=north;this.northLocked=true;this.dirty=true}},
          message=>print("LoomLine | "+message))
        this.sensors.start()
        const retry=this.createEvent("DelayedCallbackEvent")
        retry.bind(()=>this.sensors?.requestFix());retry.reset(10)
        this.createEvent("OnDestroyEvent").bind(()=>this.sensors?.stop())
      }
      this.log("initial")
      this.createEvent("LateUpdateEvent").bind(()=>{
        if(this.dirty && getTime()-this.lastDraw>=0.08)this.refresh()
        this.view.gaze(this.cameraObject)
        if(this.timingSamples<3){
          const result=this.timing.add(getDeltaTime())
          if(result){this.timingSamples++;print("LoomLine | Update timing "+JSON.stringify(result))}
        }
        if(this.audioCheck>0){
          this.audioCheck--
          if(this.chime.isPlaying() || this.click.isPlaying()){
            print("LoomLine | playing "+(this.chime.isPlaying()?"Clear":"Detent"))
            this.audioCheck=0
          }
        }
      })
    })
  }
  private audio(track:AudioTrackAsset){
    const a=this.view.panel.createComponent("Component.AudioComponent")
    a.audioTrack=track
    a.volume=0.55
    a.playbackMode=Audio.PlaybackMode.LowLatency
    a.spatialAudio.enabled=true
    a.setOnFinish(()=>print("LoomLine | "+(track===this.clearSound?"Clear":"Detent")+" playback finished"))
    return a
  }
  private grab(host:SceneObject,size:vec3,ring:boolean){
    const col=host.createComponent("Physics.ColliderComponent") as ColliderComponent
    const shape=Shape.createBoxShape()
    shape.size=size
    col.fitVisual=false
    col.shape=shape
    col.debugDrawEnabled=this.debugColliders
    const handle=host.createComponent(Interactable.getTypeName()) as Interactable
    handle.colliders=[col]
    handle.enableInstantDrag=true
    const highlight=(value:boolean)=>{
      if(ring)this.view.ringHover=value
      else this.view.hover=value
      this.dirty=true
    }
    handle.onHoverEnter.add(()=>highlight(true))
    handle.onHoverExit.add(()=>highlight(false))
    let active=false
    handle.onTriggerStart.add(()=>{
      active=true
      this.dragging=true
      this.limited=false
      print("LoomLine | grab "+host.name)
    })
    const move=(d:vec3)=>{
      if(!active)return
      if(ring){
        this.manualNorth=true;this.northLocked=false;this.north=wrap(this.north+d.x*3)
      }else{
        // Map hand motion into the rotated deck. A downward drag pulls the panel closer.
        const cam=this.cameraObject.getTransform()
        const forward=cam.getWorldTransform().multiplyDirection(new vec3(0,0,-1))
        const planar=new vec3(forward.x,0,forward.z)
        const dir=planar.length>0.001?planar.normalize():planar
        const delta=this.getSceneObject().getTransform().getInvertedWorldTransform()
          .multiplyDirection(new vec3(d.x,0,d.z).add(dir.uniformScale(3.8*d.y)))
        const x=this.pose.x+delta.x,z=this.pose.z+delta.z
        this.pose=safeMove(this.pose,x,z)
        this.limited=Math.abs(x-this.pose.x)+Math.abs(z-this.pose.z)>1
      }
      this.dirty=true
    }
    handle.onDragStart.add(e=>move(e.dragVector))
    handle.onDragUpdate.add(e=>move(e.dragVector))
    const release=()=>{
      if(!active)return
      active=false
      this.dragging=false
      this.refresh()
      this.log("release")
    }
    handle.onTriggerEnd.add(release)
    handle.onTriggerEndOutside.add(release)
    handle.onTriggerCanceled.add(release)
    handle.onDragEnd.add(release)
  }
  private action(key:string,v=0){
    // Releasing at a slider endpoint may hit the adjacent button in Preview.
    if(key==="Tilt" || key==="Latitude")this.sliderTime=getTime()
    else if(getTime()-this.sliderTime<0.18)return
    this.limited=false
    switch(key){
      case "June":this.month=6;this.inspect=true;break
      case "December":this.month=12;this.inspect=true;break
      case "09h":case "12h":case "15h":this.hour=parseInt(key,10);this.inspect=true;break
      case "Site":this.setup=true;break
      case "Back":this.setup=false;break
      case "Inspect":this.inspect=!this.inspect;break
      case "City":
        this.manualSite=true;this.gps=false;this.city=(this.city+1)%cities.length
        this.lat=cities[this.city].lat
        this.month=winter(this.lat)
        break
      case "Latitude":
        this.manualSite=true;this.gps=false;this.lat=Math.round(v*178-89)
        this.month=winter(this.lat)
        break
      case "NorthReset":this.manualNorth=true;this.northLocked=false;this.north=0;break
      case "Reset":
        this.manualSite=true;this.manualNorth=true;this.gps=false;this.northLocked=false;this.pose={...START};this.north=0;this.hour=12;this.city=0;this.lat=30.2
        this.month=12;this.inspect=false;this.setup=false;this.confirmed=false
        break
      case "Face":case "Rotate":{
        const yaw=key==="Face"?facing(this.lat,this.north):this.pose.yaw+15
        const q=place(this.pose.x,this.pose.z,this.pose.tilt,yaw)
        if(valid(q))this.pose=q
        else this.limited=true
        break
      }
      case "Tilt":{
        const old=this.pose.tilt
        const angle=Math.round(10+30*v)
        const goal=target(this.lat)
        const snapped=Math.abs(angle-goal)<=1 && angle!==10 && angle!==40?goal:angle
        this.pose=place(this.pose.x,this.pose.z,snapped,this.pose.yaw)
        if(old!==this.pose.tilt && this.pose.tilt===target(this.lat) && solar(this.lat,this.month,this.hour,this.north).day){
          this.click.play(1)
          this.audioCheck=8
          this.detents++
          print("LoomLine | Detent play "+this.detents+" active="+this.click.isPlaying())
        }
        break
      }
    }
    this.refresh()
    this.log(key)
  }
  private refresh(){
    const start=getTime()
    const s=solar(this.lat,this.month,this.hour,this.north)
    const now=evaluate(this.pose,s)
    const current=windowAt(this.pose,this.lat,this.north)
    const k=this.lat+"/"+this.north
    if(this.baseKey!==k){
      this.baseline=windowAt(START,this.lat,this.north)
      this.baseKey=k
    }
    const available=s.day && current.daylight>0 && valid(this.pose)
    this.clear=available && current.clear
    if(!this.dragging){
      if(!this.first && this.clear && !this.confirmed){
        this.chime.play(1)
        this.audioCheck=8
        this.chimes++
        print("LoomLine | Clear play "+this.chimes+" active="+this.chime.isPlaying())
      }
      this.confirmed=this.clear
    }
    this.first=false
    this.view.shadows(s,this.month,this.lat,this.north,this.inspect)
    this.view.drawPanel(this.pose,now,this.clear,this.inspect,s.day)
    this.view.ringView(this.setup,this.north)
    const site=this.gps?"GPS site":this.lat===cities[this.city].lat?cities[this.city].name:"Custom"
    const tilt=target(this.lat)
    const seasonName=season(this.lat,this.month)
    const date=(this.month===6?"Jun":"Dec")+" 21"
    const tiltText=this.pose.tilt+"° / "+tilt+"°"+(Math.abs(this.lat)<10||Math.abs(this.lat)>40?" limit":"")
    const reason=now.hits.length?now.hits[0].box.name:"Open"
    const result=!available?"Unavailable · no daylight":this.clear?"Clear in sampled winter window":current.blocked+" / "+current.daylight+" winter times shaded"
    this.ui.sync(this.setup,site,this.lat,this.pose.tilt,this.inspect)
    this.ui.headline.text="LOOMLINE / Simulated roof / "+(this.hardware?(this.northLocked?"Heading locked":"Manual north"):"Preview")+" / "+site
    this.ui.readout.text=this.setup?
      this.lat+"° lat   ·   "+seasonName+"   "+date+"   ·   North "+Math.round(this.north)+"°":
      seasonName+"   "+date+"   ·   "+this.hour+":00 solar   ·   "+Math.round(s.alt)+"° high   ·   Tilt "+tiltText
    const compare=percent(this.baseline.beam)+" → "+percent(current.beam)
    this.ui.advice.text=this.limited?"At limit · move away from edge or obstacle":
      this.setup?(!available?"No daylight · unavailable":"Drag north ring   ·   Shadow "+Math.round(wrap(s.az+180))+"°   ·   Target "+tilt+"°"):
      !available?result:
      this.clear?result+"    "+compare:
      this.inspect?"Winter 10–15   ·   "+current.blocked+"/"+current.daylight+" shaded   ·   Beam "+compare:
      reason+"   ·   Pinch panel, pull down-left   ·   Winter "+compare
    this.dirty=false
    this.lastDraw=start
  }
  private log(action:string){
    if(this.hardware){print("LoomLine | "+action+" (local device; no location logged)");return}
    print("LoomLine | "+action+" "+JSON.stringify(this.snapshot()))
  }
  // Read-only telemetry for LEAF and the Preview logger. No test-only state changes.
  public snapshot(){
    const s=solar(this.lat,this.month,this.hour,this.north)
    const r=evaluate(this.pose,s)
    return {pose:this.pose,lat:this.lat,month:this.month,hour:this.hour,north:this.north,
      day:s.day,alt:s.alt,shadow:wrap(s.az+180),groups:r.groups,beam:r.beam,
      obstructedBy:r.hits.length?r.hits[0].box.name:"",clear:this.clear,baseline:this.baseline.beam,
      window:windowAt(this.pose,this.lat,this.north),chimes:this.chimes,detents:this.detents,
      target:target(this.lat),season:season(this.lat,this.month),setup:this.setup}
  }
}
