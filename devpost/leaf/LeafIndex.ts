// Attach only the index on one enabled SceneObject during local verification.
import {ScenarioMetadata} from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata"
import {scenariosIndex} from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator"
import {InitialShade} from "./InitialShade"
import {MoveAndRecover} from "./MoveAndRecover"
import {SolarHours} from "./SolarHours"
import {TiltTravel} from "./TiltTravel"
import {OneHandReach} from "./OneHandReach"
import {ReturnArrow} from "./ReturnArrow"
import {GlobalSites} from "./GlobalSites"

@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static readonly scenarios:ScenarioMetadata[]=[
    {id:"DC-1",typename:InitialShade.getTypeName(),parameters:{__leaf__timeout_secs:"75"}},
    {id:"DC-2",typename:MoveAndRecover.getTypeName(),parameters:{__leaf__timeout_secs:"75"}},
    {id:"DC-3",typename:SolarHours.getTypeName(),parameters:{__leaf__timeout_secs:"75"}},
    {id:"DC-4",typename:TiltTravel.getTypeName(),parameters:{__leaf__timeout_secs:"75"}},
    {id:"DC-5",typename:OneHandReach.getTypeName(),parameters:{__leaf__timeout_secs:"75"}},
    {id:"DC-6",typename:ReturnArrow.getTypeName(),parameters:{__leaf__timeout_secs:"75"}},
    {id:"DC-7",typename:GlobalSites.getTypeName(),parameters:{__leaf__timeout_secs:"75"}}
  ]
}
