import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {snapshot,hit,object,RoofGuide} from "./Guide"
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
      await ik.trigger(await hit("Site"),"right")
      expect(snapshot().setup).toBe(true)
      await ik.trigger(await hit("City"),"right")
      expect(snapshot().lat).not.toBe(before.lat)
      await ik.trigger(await hit("Back"),"right")
      expect(snapshot().setup).toBe(false)
      // Walk to the panel and crouch into direct reach. Do not extend the IK range.
      const camera=object("Camera Object"), tr=camera.getTransform()
      const tracking=camera.getComponent("Component.DeviceTracking")
      const oldPos=tr.getWorldPosition(),oldRot=tr.getWorldRotation(),oldTracking=tracking.enabled
      const panel=object("PV Module").getTransform().getWorldPosition()
      const offset=oldPos.sub(panel)
      const side=new vec3(offset.x,0,offset.z).normalize()
      try {
        tracking.enabled=false
        const approach=side.uniformScale(24).add(new vec3(0,38,0))
        const aim=quat.lookAt(approach.normalize(),vec3.up())
        // Stand to the left of the grip so the right hand need not cross the midline.
        const pos=panel.add(approach).sub(aim.multiplyVec3(vec3.right()).uniformScale(35))
        tr.setWorldPosition(pos)
        tr.setWorldRotation(aim)
        await new Promise<void>(resolve=>{
          const event=this.createEvent("DelayedCallbackEvent")
          event.bind(()=>resolve());event.reset(0.5)
        })
        expect(tr.getWorldPosition().sub(panel).length).toBeLessThan(75)
        await ik.drag(await hit("PV Module"),new vec3(0,-12,0),"right")
      } finally {
        tr.setWorldPosition(oldPos);tr.setWorldRotation(oldRot);tracking.enabled=oldTracking
      }
      expect(Math.abs(snapshot().pose.z-before.pose.z)+Math.abs(snapshot().pose.x-before.pose.x)).toBeGreaterThan(1)

    }finally{
      ik.destroy()
    }
  }
}
