import { describe, it, expect } from "vitest"
import { solar, days, solarHour, season, heading, turn, arrow, target, dot, groundHeading } from "../Assets/Scripts/Core/Solar"
import { intersect, project, frame, sample, valid, START, ROOF, windowAt, evaluate, nearest, place, safeMove } from "../Assets/Scripts/Core/Roof"

const dec = solar(30.2, 12, 12)
const jun = solar(30.2, 6, 12)
const sydney = solar(-33.8, 6, 12)
describe("solar time, horizon and reference axes", () => {
  it("includes leap days except ordinary centuries", () => {
    expect([1900,2000,2024,2025].map(days)).toEqual([365,366,366,365])
    expect(solar(30,12,12,0,2024).ordinal).toBe(356)
    expect(solar(30,6,12,0,2025).ordinal).toBe(172)
  })
  it("accounts for longitude and equation of time once, wrapping UTC", () => {
    expect(solarHour(23,30,6)).toBeCloseTo(1.1)
    expect(solarHour(1,-30,-6)).toBeCloseTo(22.9)
    expect(jun.equation).toBeCloseTo(-1.33,0)
  })
  it("matches noon zenith-distance estimates within a half degree", () => {
    expect(dec.alt).toBeCloseTo(36.36,0)
    expect(jun.alt).toBeCloseTo(83.24,0)
    expect(sydney.alt).toBeCloseTo(32.76,0)
    expect(dec.v.z).toBeGreaterThan(0)
    expect(sydney.v.z).toBeLessThan(0)
    expect(dot(dec.v,dec.v)).toBeCloseTo(1)
  })
  it("reverses east to west and handles grazing and polar rays", () => {
    expect(solar(20,12,9).v.x).toBeGreaterThan(0)
    expect(solar(20,12,15).v.x).toBeLessThan(0)
    expect(solar(0,6,6).day).toBe(false)
    expect(solar(89,12,12).day).toBe(false)
    expect(solar(-89,12,0).day).toBe(true)
    expect(project(ROOF[0],solar(0,6,6))).toEqual([])
  })
  it("compares ground-only headings and rejects unreliable marks", () => {
    expect(groundHeading(dec,0,-90,true)).toBeCloseTo(0)
    expect(groundHeading(dec,0,-1,true)).toBeNull()
    expect(groundHeading(jun,40,0,true)).toBeNull()
    expect(groundHeading(dec,40,0,false)).toBeNull()
    expect(heading(solar(30,12,12,90).v)).toBeCloseTo(270)
    expect(turn(359,2)).toBe(3)
    expect(turn(2,359)).toBe(-3)
  })
  it("uses 3D gaze with a 35 degree threshold and stable behind cue", () => {
    expect(arrow(0,0,1).visible).toBe(false)
    expect(arrow(0,1,1).visible).toBe(true)
    expect(arrow(-1,0,1).x).toBeLessThan(0)
    expect(arrow(0,0,-1).x).toBe(1)
    expect(arrow(Math.tan(35*Math.PI/180),0,1).visible).toBe(false)
  })
  it("flips seasons and clamps the latitude heuristic", () => {
    expect([season(30,12),season(-30,6),season(0,6)]).toEqual(["Winter","Winter","June"])
    expect([0,-33.8,51.5].map(target)).toEqual([10,34,40])
  })
})
describe("centimetre geometry", () => {
  const b = {name:"Test",x:0,z:0,w:20,d:20,h:10}
  const p = {x:-20,y:5,z:0}
  it("rejects misses, parallel and backwards rays, keeps edge hits", () => {
    expect(intersect(p,{x:1,y:0,z:0},b)).toBe(10)
    expect(intersect({...p,z:10},{x:1,y:0,z:0},b)).toBe(10)
    for(const v of [{x:0,y:1,z:0},{x:-1,y:0,z:0},{x:1,y:1,z:0}])
      expect(intersect(p,v,b)).toBe(Infinity)
    expect(nearest(p,{x:1,y:0,z:0},[{...b,x:40},b])?.box).toBe(b)
  })
  it("projects real box extents and clips the roof", () => {
    const length = sun => -Math.min(...project(b,sun).map(q=>q.z))-10
    expect(length(dec)).toBeCloseTo(10/Math.tan(dec.alt*Math.PI/180))
    expect(length(dec)).toBeGreaterThan(length(jun)*8)
    for(const q of project({...b,h:900},dec))expect(Math.max(Math.abs(q.x),Math.abs(q.z))).toBeLessThanOrEqual(300)
  })
  it("pitches the entire module with an orthogonal normal, hinge at 20", () => {
    for(const tilt of [10,25,40]){
      const f=frame({...START,tilt})
      expect(dot(f.normal,f.up)).toBeCloseTo(0)
      expect(dot(f.normal,f.right)).toBeCloseTo(0)
      expect(sample(f,0,-56.5).y).toBeCloseTo(20)
      expect(sample(f,0,56.5).y).toBeCloseTo(20+113*Math.sin(tilt*Math.PI/180))
      expect(dot(f.normal,dec.v)).toBeCloseTo(Math.cos((90-tilt-dec.alt)*Math.PI/180))
    }
  })
  it("keeps handles on roof and rejects obstacle overlap and tunneling", () => {
    expect(valid({...START,x:230})).toBe(false)
    expect(valid({...START,x:ROOF[0].x,z:ROOF[0].z})).toBe(false)
    expect(valid(safeMove(START,-600,600))).toBe(true)
    expect(place(0,0,2,380)).toEqual({x:0,z:0,tilt:10,yaw:20})
  })
})
describe("screening proxy and window", () => {
  it("identifies tank blockage from samples, with independent group counts", () => {
    const r=evaluate(START,dec)
    expect(r.hits[0].box.name).toBe("Tank")
    expect(r.groups[0]).toBeGreaterThan(0)
    expect(r.groups[2]).toBe(0)
    expect(r.groups.reduce((a,b)=>a+b)).toBe(r.hits.length)
    expect(r.beam).toBeCloseTo(r.incidence*r.groups.filter(n=>!n).length/3)
    expect(evaluate(START,dec,[]).beam).toBeCloseTo(r.incidence)
  })
  it("finds a reachable 11-sample recovery with same roof and sun", () => {
    const before=windowAt(START,30.2,0)
    const after=windowAt(safeMove(START,155,55),30.2,0)
    expect(before.clear).toBe(false)
    expect(after.clear).toBe(true)
    expect(after.daylight).toBe(11)
    expect(after.beam).toBeGreaterThan(before.beam)
  })
  it("rejects night, invalid layouts, and back faces as beam sources", () => {
    expect(evaluate(START,solar(89,12,12)).beam).toBe(0)
    expect(evaluate({...START,yaw:0,tilt:40},dec,[]).beam).toBe(0)
    expect(windowAt(START,89,0).clear).toBe(false)
    expect(windowAt({...START,x:500},30,0).clear).toBe(false)
  })
})
