// Named, scene-authored UIKit hosts. Build themed controls together at OnStart.
import {Button} from "UIKit.lspkg/Scripts/Components/Button/Button"
import {Slider} from "UIKit.lspkg/Scripts/Components/Slider/Slider"
import {FlexLayout} from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexLayout"
import {FlexItem} from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexItem"
import {FlexAlign,FlexDirection,FlexJustify} from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes"
import {addContentToElement} from "UIKit.lspkg/Scripts/Components/Content/ElementContentFactory"
import {target} from "./Core/Solar"
import {Batch,node,ice,teal,gold,label} from "./Batch"

function row(host:SceneObject,widths:number[],material:Material){
  const layout=host.createComponent(FlexLayout.getTypeName()) as FlexLayout
  layout.direction=FlexDirection.Row
  layout.alignItems=FlexAlign.Center
  layout.justifyContent=FlexJustify.SpaceBetween
  layout.width=widths.reduce((a,b)=>a+b,0)+1.6*(widths.length-1)
  layout.height=6
  widths.forEach((width,i)=>{
    const item=host.getChild(i).createComponent(FlexItem.getTypeName()) as FlexItem
    item.overrideWidth=width
    item.overrideHeight=6
    item.flexShrink=0
    const base=new Batch(host.getChild(i),material)
    base.rect(0,0,-0.7,width,5.8,[0.12,0.38,0.42])
    base.rect(0,0,-0.6,width-0.24,5.56,[0.065,0.26,0.31])
    base.flush()
  })
  layout.refreshChildren()
}
function button(host:SceneObject,w:number,title:string,action:()=>void){
  const b=host.createComponent(Button.getTypeName()) as Button
  b.setVariant({theme:"System3",shape:"Rectangle",style:"Primary"})
  b.size=new vec3(w,5.8,1)
  b.initialize()
  const content=addContentToElement(host,{text:title})
  content.textSize=80
  content.useTextColorOverride=true
  content.textColorOverride=new vec4(0.94,1,1,1)
  b.onTriggerUp.add(action)
  return content
}
function slider(host:SceneObject,value:number,onChange:(v:number)=>void){
  const s=host.createComponent(Slider.getTypeName()) as Slider
  s.size=new vec3(36,1.6,1)
  s.initialize()
  s.resetToValue(value)
  s.onKnobMoved.add(v=>{if(s.isDragging)onChange(v)})
  s.onValueChange.add(onChange)
  return s
}
export class Controls {
  headline:Text
  readout:Text
  advice:Text
  private indicator:Batch
  private latIndicator:Batch
  private normal:SceneObject
  private setup:SceneObject
  private latitude:Slider
  private tilt:Slider
  private siteName:ReturnType<typeof button>
  private inspect:ReturnType<typeof button>
  constructor(host:SceneObject,material:Material,action:(key:string,value?:number)=>void){
    host.createComponent("Component.Canvas")
    const rail=new Batch(host,material)
    rail.rect(0,0,-1.2,71,33,[0.07,0.23,0.28])
    rail.rect(0,16.45,-1.12,71,0.28,teal)
    rail.rect(0,-9.5,-1.12,65,0.1,[0.24,0.56,0.6])
    rail.flush()
    this.headline=label(node(host,"Mode"),86,teal)
    this.readout=label(node(host,"Readout"),78,ice)
    this.advice=label(node(host,"Hint"),78,gold)
    this.normal=node(host,"Work Tools")
    this.setup=node(host,"Calibration")
    const times=node(this.normal,"Solar Hours")
    const widths=[12,12,7,7,7,12]
    const names=["Jun 21","Dec 21","09","12","15","Site"]
    const commands=["June","December","09h","12h","15h","Site"]
    commands.forEach((id,i)=>button(node(times,id),widths[i],names[i],()=>action(id)))
    row(times,widths,material)
    const tools=node(this.normal,"Position Tools")
    this.inspect=button(node(tools,"Inspect"),13,"Rays",()=>action("Inspect"))
    button(node(tools,"Rotate"),12,"Yaw +",()=>action("Rotate"))
    this.indicator=new Batch(node(tools,"Tilt"),material)
    this.tilt=slider(node(tools,"Tilt"),1/3,v=>action("Tilt",v))
    row(tools,[13,12,36],material)
    const site=node(this.setup,"Site Tools")
    this.siteName=button(node(site,"City"),19,"Multan",()=>action("City"))
    this.latIndicator=new Batch(node(site,"Latitude"),material)
    this.latitude=slider(node(site,"Latitude"),119.2/178,v=>action("Latitude",v))
    button(node(site,"Back"),10,"Back",()=>action("Back"))
    row(site,[19,36,10],material)
    const alignment=node(this.setup,"Alignment")
    button(node(alignment,"Face"),22,"Face equator",()=>action("Face"))
    button(node(alignment,"NorthReset"),20,"North 0°",()=>action("NorthReset"))
    button(node(alignment,"Reset"),18,"Reset all",()=>action("Reset"))
    row(alignment,[22,20,18],material)
  }
  sync(setup:boolean,site:string,lat:number,tilt:number,inspect:boolean){
    const meter=setup?this.latIndicator:this.indicator
    const u=setup?(lat+89)/178:(tilt-10)/30
    meter.rect(0,0,1.1,33,0.25,ice)
    if(u>0)meter.rect((u-1)*16.5,0,1.2,u*33,0.35,teal)
    meter.rect(u*33-16.5,0,1.3,0.65,3.1,teal)
    if(!setup)meter.rect(33*(target(lat)-10)/30-16.5,1.9,1.4,0.75,0.8,gold)
    meter.flush()
    this.normal.enabled=!setup
    this.setup.enabled=setup
    this.siteName.text=site
    this.inspect.text=inspect?"Hide":"Inspect"
    if(!this.latitude.isDragging)this.latitude.resetToValue((lat+89)/178)
    if(!this.tilt.isDragging)this.tilt.resetToValue((tilt-10)/30)
  }
}
