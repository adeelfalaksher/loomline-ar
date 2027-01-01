import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {getText,object,snapshot,RoofGuide} from "./Guide"

@component
export class InitialShade extends Scenario {
  async run():Promise<void>{
    const guide=new RoofGuide()
    await guide.ready()
    const state=snapshot()
    expect(getText("Mode").includes("Preview")).toBe(true)
    expect(getText("Mode").includes("Simulated roof")).toBe(true)
    expect(state.season).toBe("Winter")
    expect(state.obstructedBy).toBe("Tank")
    expect(state.groups[0]).toBeGreaterThan(0)
    expect(state.groups[1]+state.groups[2]).toBeLessThan(state.groups[0])
    expect(getText("Panel Tag").includes("A "+state.groups[0]+"/20")).toBe(true)
    expect(state.window.blocked).toBeGreaterThan(0)
    expect(state.clear).toBe(false)
    for(const name of ["Tank","PV Module","Diagnostics","Sun Projection"]){
      const mesh=object(name).getComponent("Component.RenderMeshVisual")
      expect(mesh.enabled && !!mesh.mesh,name+" must render").toBe(true)
    }
  }
}
