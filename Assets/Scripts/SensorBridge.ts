// Real SPECS API adapter; Preview never requests device location.
import {usableFix,northFromHeading} from "./Core/Calibration"

export class SensorBridge {
  private service:LocationService|null=null
  private gotLocation=false
  private gotNorth=false
  private stopped=false
  constructor(private root:SceneObject,private camera:SceneObject,
    private fix:(latitude:number)=>void,private north:(azimuth:number)=>void,
    private status:(message:string)=>void){}
  start(){
    if(global.deviceInfoSystem.isEditor()||!global.deviceInfoSystem.isSpectacles())return
    try{
      require("LensStudio:RawLocationModule")
      this.service=GeoLocation.createLocationService()
      this.service.accuracy=GeoLocationAccuracy.Navigation
      this.service.onNorthAlignedOrientationUpdate.add((orientation,quality)=>{
        if(this.stopped||this.gotNorth)return
        if(quality!==CompassTrackingData.Accuracy.High&&quality!==CompassTrackingData.Accuracy.Medium)return
        const f=this.camera.getTransform().getWorldTransform().multiplyDirection(new vec3(0,0,-1))
        const local=this.root.getTransform().getInvertedWorldTransform().multiplyDirection(f)
        const north=northFromHeading(local,GeoLocation.getNorthAlignedHeading(orientation))
        if(north===null)return
        this.gotNorth=true
        this.north(north)
        this.status("Heading lock received")
      })
      this.requestFix()
    }catch(_){this.status("Sensors unavailable; manual site and north")}
  }
  requestFix(){
    if(!this.service||this.stopped||this.gotLocation)return
    try{
      this.service.getCurrentPosition(p=>{
        if(this.stopped||this.gotLocation)return
        if(!usableFix(p.latitude,p.longitude,p.horizontalAccuracy,p.locationSource)){
          this.status("Location quality unavailable; manual site");return
        }
        this.gotLocation=true
        this.fix(p.latitude)
        this.status("Location fix received")
      },()=>this.status("Location unavailable; manual site"))
    }catch(_){this.status("Location unavailable; manual site")}
  }
  stop(){this.stopped=true;this.service=null}
}
