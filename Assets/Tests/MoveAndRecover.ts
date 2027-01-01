import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {getText,snapshot,RoofGuide} from "./Guide"
import {valid} from "../Scripts/Core/Roof"

@component
export class MoveAndRecover extends Scenario {
  async run():Promise<void>{
    const guide=new RoofGuide()
    await guide.ready()
    const before=snapshot()
    expect(before.clear).toBe(false)
    // Scripted drag is a per-update displacement. Release and observe at every step.
    for(let i=0;i<16 && !snapshot().clear;i++){
      await guide.pull("PV Module",new vec3(0,-3.5,0),175)
      expect(valid(snapshot().pose),"panel must remain on the roof").toBe(true)
    }
    const after=snapshot()
    expect(after.clear).toBe(true)
    expect(after.window.blocked).toBeLessThan(before.window.blocked)
    expect(after.window.blocked).toBe(0)
    expect(after.window.daylight).toBe(11)
    expect(after.window.beam).toBeGreaterThan(before.window.beam)
    expect(after.baseline).toBeCloseTo(before.baseline)
    expect(after.chimes-before.chimes).toBe(1)
    expect(getText("Hint").includes("Clear in sampled winter window")).toBe(true)
    await guide.press("12h")
    expect(snapshot().chimes).toBe(after.chimes)
    await guide.pull("PV Module",new vec3(120,-50,0))
    expect(valid(snapshot().pose)).toBe(true)
  }
}
