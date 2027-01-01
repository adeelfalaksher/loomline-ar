// Demonstration choreography only. Drives the same public SIK interactables as LEAF tests.
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {RoofGuide,snapshot} from "./Guide"
import {expect} from "Leaf.lspkg/Utils/common/Expect"

@component
export class DemoShowcase extends Scenario {
  pause(seconds:number):Promise<void>{
    return new Promise(resolve=>{
      const event=this.createEvent("DelayedCallbackEvent")
      event.bind(()=>resolve());event.reset(seconds)
    })
  }
  async run():Promise<void>{
    const guide=new RoofGuide()
    await guide.ready();await this.pause(6)
    // First show the difference between a noon-only view and full winter window.
    for(let i=0;i<16&&!snapshot().clear;i++){
      await guide.pull("PV Module",new vec3(0,-3.5,0),175)
      if(i===2||i===5)await this.pause(2)
    }
    expect(snapshot().clear).toBe(true);await this.pause(7)
    await guide.press("June");await this.pause(5)
    await guide.press("December");await this.pause(5)
    await guide.press("09h");await this.pause(4)
    await guide.press("15h");await this.pause(4)
    await guide.press("12h");await this.pause(3)
    await guide.pull("Tilt",new vec3(-24,0,0),400);await this.pause(3)
    await guide.pull("Tilt",new vec3(24,0,0),400);await this.pause(3)
    for(let i=0;i<5&&snapshot().pose.tilt>snapshot().target;i++)
      await guide.pull("Tilt",new vec3(-0.55,0,0),1400)
    await this.pause(4)
    await guide.press("Site");await this.pause(3)
    await guide.press("City");await this.pause(3)
    await guide.press("City");await this.pause(3)
    await guide.press("City");await this.pause(5)
    await guide.pull("North Ring",new vec3(1,0,0),300);await this.pause(3)
    await guide.press("Face");await this.pause(2)
    await guide.press("Back");await this.pause(3)
  }
}
