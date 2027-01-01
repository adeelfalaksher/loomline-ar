import {V,heading,wrap} from "./Solar"

export function usableFix(lat:number,lon:number,accuracy:number,source:string) {
  return Number.isFinite(lat)&&Number.isFinite(lon)&&Number.isFinite(accuracy)&&
    Math.abs(lat)<=89&&Math.abs(lon)<=180&&accuracy>0&&accuracy<=500&&
    source!=="NOT_AVAILABLE"
}
export function northFromHeading(forward:V,trueHeading:number) {
  if(!Number.isFinite(trueHeading)||!Number.isFinite(forward.x)||!Number.isFinite(forward.z)||
      forward.x*forward.x+forward.z*forward.z<0.04)return null
  return wrap(heading(forward)-trueHeading)
}
export class TimingWindow {
  private frames=0
  private seconds=0
  private worst=0
  private invalid=0
  add(dt:number) {
    if(!Number.isFinite(dt)||dt<=0){this.invalid++;return null}
    this.frames++
    this.seconds+=dt
    this.worst=Math.max(dt,this.worst)
    if(this.seconds<10)return null
    const result={frames:this.frames,seconds:this.seconds,averageFps:this.frames/this.seconds,
      worstFrameMs:this.worst*1000,invalid:this.invalid}
    this.frames=0;this.seconds=0;this.worst=0;this.invalid=0
    return result
  }
}
