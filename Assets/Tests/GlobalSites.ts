import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {getText,object,snapshot,RoofGuide} from "./Guide"
import {turn} from "../Scripts/Core/Solar"

@component
export class GlobalSites extends Scenario {
  async run():Promise<void>{
    const guide=new RoofGuide()
    await guide.ready()
    await guide.press("12h")
    await guide.press("Site")
    expect(object("North Ring").enabled).toBe(true)
    expect(getText("Mode").includes("Preview")).toBe(true)
    const multan=snapshot()
    expect(multan.month).toBe(12)
    expect(Math.abs(turn(0,multan.shadow))).toBeLessThan(5)
    for(const city of ["New York","London","Sydney"]){
      await guide.press("City")
      expect(getText("Mode").includes(city),city).toBe(true)
    }
    const south=snapshot()
    expect(south.lat).toBeLessThan(0)
    expect(south.month).toBe(6)
    expect(south.season).toBe(multan.season)
    expect(Math.abs(turn(180,south.shadow))).toBeLessThan(5)
    expect(south.target).not.toBe(multan.target)
    expect(south.target).toBeWithinRange(10,40)
    await guide.pull("North Ring",new vec3(1,0,0),300)
    const rotated=snapshot()
    expect(Math.abs(turn(south.north,rotated.north))).toBeGreaterThan(1)
    expect(turn(south.shadow,rotated.shadow)).toBeCloseTo(turn(south.north,rotated.north),1)
    await guide.pull("Latitude",new vec3(32,0,0),400)
    const night=snapshot()
    expect(night.day).toBe(false)
    expect(night.beam).toBe(0)
    expect(night.clear).toBe(false)
    expect(getText("Hint").toLowerCase().includes("unavailable")).toBe(true)
    await guide.press("Back")
    expect(object("North Ring").enabled).toBe(false)
  }
}
