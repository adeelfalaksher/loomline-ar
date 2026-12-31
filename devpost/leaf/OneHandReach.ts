import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {snapshot,hit,RoofGuide} from "./Guide"
import {createIKInteractor} from "Leaf.lspkg/Interactors/interactor/ik/visualizer/BitmojiAvatar"

@component
export class OneHandReach extends Scenario {
  async run():Promise<void>{
    const guide=new RoofGuide()
    await guide.ready()
    const ik=createIKInteractor()
    await ik.ready
    try{
      const before=snapshot()
      await ik.trigger(await hit("09h"),"right")
      expect(snapshot().hour).toBeLessThan(before.hour)
      await ik.trigger(await hit("12h"),"right")
      await ik.drag(await hit("Tilt"),new vec3(14,0,0),"right")
      expect(snapshot().pose.tilt).not.toBe(before.pose.tilt)
      await ik.drag(await hit("PV Module"),new vec3(0,-12,0),"right")
      expect(snapshot().pose.z).toBeGreaterThan(before.pose.z)
      await ik.trigger(await hit("Site"),"right")
      expect(snapshot().setup).toBe(true)
      await ik.trigger(await hit("City"),"right")
      expect(snapshot().lat).not.toBe(before.lat)
      await ik.trigger(await hit("Back"),"right")
      expect(snapshot().setup).toBe(false)
    }finally{
      ik.destroy()
    }
  }
}
