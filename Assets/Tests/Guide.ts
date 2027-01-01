// Shared LEAF actions drive enabled Interaction Kit targets. No product state setters.
import {DefaultLeafInteractor} from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor"
import {findInteractableByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {DEFAULT_EVENT_TIMEOUT_MS,findSceneObjectByName,nextFrame,waitUntil} from "Leaf.lspkg/Utils/common/Utils"
import {LoomLineMain} from "../Scripts/LoomLineMain"

export function object(name:string) {
  const obj=findSceneObjectByName(name)
  if(!obj)throw new Error("Missing scene object "+name)
  return obj
}
export const getText=(name:string)=>object(name).getComponent("Component.Text").text
export const snapshot=()=> (object("LoomLine").getComponent(LoomLineMain.getTypeName()) as LoomLineMain).snapshot()

export async function hit(name:string) {
  const find=()=>findInteractableByName(name,undefined,true)
  await waitUntil(()=>!!find(),8000)
  return find()!
}

export class RoofGuide extends DefaultLeafInteractor {
  constructor(){super("RoofGuide")}
  async ready(){
    this.eventTimeoutMs=DEFAULT_EVENT_TIMEOUT_MS
    await hit("PV Module")
    await nextFrame()
  }
  async press(name:string) {
    await this.trigger(await hit(name))
    await nextFrame()
  }
  async pull(name:string,delta:vec3,ms=240) {
    await this.drag(await hit(name),delta,ms)
    await nextFrame()
  }
}
