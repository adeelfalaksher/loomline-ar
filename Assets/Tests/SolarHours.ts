import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {getText,object,snapshot,RoofGuide} from "./Guide"
import {ROOF} from "../Scripts/Core/Roof"
import {turn} from "../Scripts/Core/Solar"

// Only current projection polygons use y=0.6. Ignore the lower winter fills and outline tubes.
// The rear parapet and southeast vent are outside this noon tank corridor.
function shadowReach(){
  const coords=object("Sun Projection").getComponent("Component.RenderMeshVisual").mesh.getVertexDataForAttribute("position")
  let zMin=Infinity
  for(let i=0;i<coords.length;i+=3){
    const x=coords[i],y=coords[i+1],z=coords[i+2]
    if(Math.abs(y-0.6)<0.001 && x < -110 && z > -270)zMin=Math.min(zMin,z)
  }
  expect(Number.isFinite(zMin),"no projected tank polygon").toBe(true)
  const tank=ROOF[0]
  return tank.z-tank.d/2-zMin
}
@component
export class SolarHours extends Scenario {
  async run():Promise<void>{
    const guide=new RoofGuide()
    await guide.ready()
    await guide.press("12h")
    await guide.press("June")
    const summer=snapshot(), JuneReach=shadowReach()
    await guide.press("December")
    const winter=snapshot()
    expect(winter.lat).toBe(summer.lat)
    expect(winter.hour).toBe(summer.hour)
    expect(winter.alt).toBeLessThan(summer.alt)
    expect(winter.groups[0]).toBeGreaterThan(summer.groups[0])
    expect(shadowReach()).toBeGreaterThan(JuneReach)
    await guide.press("09h")
    const morning=snapshot()
    await guide.press("15h")
    const afternoon=snapshot()
    expect(morning.hour).toBeLessThan(winter.hour)
    expect(afternoon.hour).toBeGreaterThan(winter.hour)
    expect(morning.alt).toBeLessThan(winter.alt)
    expect(Math.abs(turn(morning.shadow,afternoon.shadow))).toBeGreaterThan(30)
    expect(getText("Readout").includes("15:00")).toBe(true)
  }
}
