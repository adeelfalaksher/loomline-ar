import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {object,snapshot,RoofGuide} from "./Guide"

@component
export class TiltTravel extends Scenario {
  async run():Promise<void>{
    const guide=new RoofGuide()
    await guide.ready()
    function pitch(){
      const normal=object("PV Module").getTransform().getLocalRotation().multiplyVec3(vec3.forward())
      return Math.acos(Math.min(1,Math.max(-1,normal.y)))*180/Math.PI
    }
    const initial=snapshot()
    await guide.pull("Tilt",new vec3(-24,0,0),400)
    const low=snapshot()
    expect(low.pose.tilt).toBeLessThan(initial.pose.tilt)
    expect(low.pose.tilt).toBe(10)
    expect(pitch()).toBeCloseTo(low.pose.tilt,1)
    expect(low.detents).toBe(initial.detents)
    await guide.pull("Tilt",new vec3(24,0,0),400)
    const high=snapshot()
    expect(high.pose.tilt).toBe(40)
    expect(pitch()).toBeCloseTo(high.pose.tilt,1)
    expect(high.beam).toBeGreaterThan(low.beam)
    expect(high.target).toBeWithinRange(10,40)
    expect(high.detents-low.detents).toBeLessThan(2)
    // Exercise a slow sweep so the one-degree target can be sampled.
    for(let i=0;i<5 && snapshot().pose.tilt>high.target;i++)await guide.pull("Tilt",new vec3(-0.55,0,0),1400)
    const swept=snapshot()
    expect(swept.pose.tilt<=high.target).toBe(true)
    expect(swept.detents-high.detents,"target must tick exactly once on the return sweep").toBe(1)
    await guide.press("Inspect")
    expect(snapshot().detents).toBe(swept.detents)
  }
}
