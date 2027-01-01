import {describe,it,expect} from "vitest"
import {usableFix,northFromHeading,TimingWindow} from "../Assets/Scripts/Core/Calibration"
describe("hardware-independent calibration",()=>{
  it("accepts both hemispheres and rejects missing or inaccurate fixes",()=>{
    expect(usableFix(-33.8,151.2,20,"FUSED_LOCATION")).toBe(true)
    expect(usableFix(51.5,-0.1,10,"GNSS_RECEIVER")).toBe(true)
    expect(usableFix(0,0,0,"NOT_AVAILABLE")).toBe(false)
    expect(usableFix(90,0,20,"FUSED_LOCATION")).toBe(false)
    expect(usableFix(30,71,501,"FUSED_LOCATION")).toBe(false)
  })
  it("aligns north to tracked roof coordinates and rejects vertical gaze",()=>{
    expect(northFromHeading({x:1,y:0,z:0},90)).toBeCloseTo(0)
    expect(northFromHeading({x:1,y:0,z:0},20)).toBeCloseTo(70)
    expect(northFromHeading({x:0,y:0,z:-1},30)).toBeCloseTo(330)
    expect(northFromHeading({x:0,y:1,z:0},0)).toBeNull()
  })
  it("measures real elapsed update rate including long frames",()=>{
    const w=new TimingWindow()
    let out=null
    for(let i=0;i<99;i++)out=w.add(0.1)
    expect(out).toBeNull()
    out=w.add(0.2)
    expect(out!.frames).toBe(100)
    expect(out!.averageFps).toBeCloseTo(100/10.1)
    expect(out!.worstFrameMs).toBeCloseTo(200)
  })
})
