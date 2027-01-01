// Attach only the index on one enabled SceneObject during local verification.
import {DefaultScenarioManager} from "Leaf.lspkg/Scenarios/scenario/manager/DefaultLeafScenarioManager"
import {ScenarioConfig} from "Leaf.lspkg/Scenarios/scenario/ScenarioConfig"
import {ScenarioMetadata} from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata"
import {scenariosIndex} from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator"
import {InitialShade} from "./InitialShade"
import {MoveAndRecover} from "./MoveAndRecover"
import {SolarHours} from "./SolarHours"
import {TiltTravel} from "./TiltTravel"
import {OneHandReach} from "./OneHandReach"
import {ReturnArrow} from "./ReturnArrow"
import {GlobalSites} from "./GlobalSites"
import {DemoShowcase} from "./DemoShowcase"

@component
export class LeafIndex extends BaseScriptComponent {
  // Blank in the submitted scene. Set a scenario ID in Inspector and reset
  // Interactive Preview to run that exact registered scenario on a fresh Lens.
  // This calls LEAF's runtime manager, not the editor plugin or device transport.
  @input localScenario:string=""

  onAwake(){
    if(!global.deviceInfoSystem.isEditor() || !this.localScenario.trim())return
    const id=this.localScenario.trim()
    const event=this.createEvent("DelayedCallbackEvent")
    event.bind(()=>{
      const manager=DefaultScenarioManager.getInstance()
      if(manager.listScenarioIds().indexOf(id)<0){
        print("LoomLine local LEAF | unknown scenario "+id)
        return
      }
      print("LoomLine local LEAF | START "+id)
      manager.startScenario(id,ScenarioConfig.fromRecord({
        __leaf__timeout_secs:id==="DEMO"?"125":"75",
        __leaf__diagnostic_policy:"fail-fast",
        __leaf__diagnostic_report_duration_ms:"0"
      })).then(()=>{
        print("LoomLine local LEAF | completed "+id+" (manager resolved)")
      }).catch((err)=>{
        print("LoomLine local LEAF | rejected "+id+": "+String(err))
      })
    })
    event.reset(2.5)
  }
  @scenariosIndex
  static readonly scenarios:ScenarioMetadata[]=[
    {id:"DC-1",typename:InitialShade.getTypeName(),parameters:{__leaf__timeout_secs:"75"}},
    {id:"DC-2",typename:MoveAndRecover.getTypeName(),parameters:{__leaf__timeout_secs:"75"}},
    {id:"DC-3",typename:SolarHours.getTypeName(),parameters:{__leaf__timeout_secs:"75"}},
    {id:"DC-4",typename:TiltTravel.getTypeName(),parameters:{__leaf__timeout_secs:"75"}},
    {id:"DC-5",typename:OneHandReach.getTypeName(),parameters:{__leaf__timeout_secs:"75"}},
    {id:"DC-6",typename:ReturnArrow.getTypeName(),parameters:{__leaf__timeout_secs:"75"}},
    {id:"DC-7",typename:GlobalSites.getTypeName(),parameters:{__leaf__timeout_secs:"75"}},
    {id:"DEMO",typename:DemoShowcase.getTypeName(),parameters:{__leaf__timeout_secs:"125"}}
  ]
}
