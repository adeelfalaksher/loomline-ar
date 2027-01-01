import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {object,RoofGuide} from "./Guide"
import {nextFrame,waitUntil} from "Leaf.lspkg/Utils/common/Utils"

@component
export class ReturnArrow extends Scenario {
  async run():Promise<void>{
    const guide=new RoofGuide()
    await guide.ready()
    const camera=object("Camera Object")
    const tr=camera.getTransform()
    const tracking=camera.getComponent("Component.DeviceTracking")
    const initial=tr.getWorldRotation()
    const enabled=tracking.enabled
    const cue=object("Return Cue")
    // Restrict the pose change to this scenario, restoring the tracked camera even on failure.
    try {
      tracking.enabled=false
      const dir=object("PV Module").getTransform().getWorldPosition().sub(tr.getWorldPosition()).normalize()
      const toward=quat.lookAt(dir.uniformScale(-1),vec3.up())
      tr.setWorldRotation(toward)
      await nextFrame()
      await nextFrame()
      expect(cue.enabled).toBe(false)
      tr.setWorldRotation(quat.angleAxis(50*Math.PI/180,vec3.up()).multiply(toward))
      await waitUntil(()=>cue.enabled,3000)
      expect(cue.getComponent("Component.RenderMeshVisual").enabled).toBe(true)
      tr.setWorldRotation(toward)
      await waitUntil(()=>!cue.enabled,3000)
    } finally {
      tr.setWorldRotation(initial)
      tracking.enabled=enabled
    }
  }
}
