// Offline controller checks. Host objects record commands only. No tracking,
// hit testing, rendering, audio output or LEAF execution happens in this suite.
import {afterAll, beforeEach, describe, expect, it, vi} from "vitest"
import {safeMove, START} from "../Assets/Scripts/Core/Roof"
import {RAD, turn} from "../Assets/Scripts/Core/Solar"
import {RoofView} from "../Assets/Scripts/RoofView"

vi.mock("InteractionKit.lspkg/Components/Interaction/Interactable/Interactable", () => ({
  Interactable: {getTypeName: () => "Interactable"}
}))
vi.mock("../Assets/Scripts/Controls", () => ({Controls: class {}}))

let time = 0
class Point {
  constructor(public x: number, public y: number, public z: number) {}
  get length() { return Math.hypot(this.x, this.y, this.z) }
  normalize() { return this.uniformScale(1/this.length) }
  uniformScale(k: number) { return new Point(k*this.x, k*this.y, k*this.z) }
  add(p: Point) { return new Point(this.x+p.x, this.y+p.y, this.z+p.z) }
  static forward() { return "z" }
  static right() { return "x" }
  static up() { return "y" }
}
vi.stubGlobal("BaseScriptComponent", class {})
vi.stubGlobal("component", () => {})
vi.stubGlobal("input", () => {})
vi.stubGlobal("print", vi.fn())
vi.stubGlobal("getTime", () => time)
vi.stubGlobal("Shape", {createBoxShape: () => ({})})
vi.stubGlobal("vec3", Point)
vi.stubGlobal("quat", {
  angleAxis: (angle: number, axis: string) => ({
    angle, axis, multiply: (other: unknown) => [{angle, axis}, other]
  })
})
const {LoomLineMain} = await import("../Assets/Scripts/LoomLineMain")
afterAll(() => vi.unstubAllGlobals())
beforeEach(() => { time = 0 })

function host(name: string) {
  const transform = {
    setLocalPosition: vi.fn(), setLocalRotation: vi.fn(), getWorldPosition: vi.fn(),
    setWorldPosition: vi.fn(), setWorldRotation: vi.fn()
  }
  return {name, enabled: true, getTransform: () => transform}
}
function label(name: string) {
  const obj = host(name)
  return {text: "", getSceneObject: () => obj}
}
// Bind the product's real grab handlers. Inputs are synthetic centimetre
// deltas with camera and deck axes aligned, independent of the Preview camera.
function bindDrag(main: InstanceType<typeof LoomLineMain>, target: ReturnType<typeof host>, ring: boolean) {
  const events: Record<string, (e?: unknown) => void> = {}
  const handle = Object.fromEntries(["onHoverEnter", "onHoverExit", "onTriggerStart",
    "onDragStart", "onDragUpdate", "onTriggerEnd", "onTriggerEndOutside",
    "onTriggerCanceled", "onDragEnd"].map(key => [key, {
      add(callback: () => void) { events[key] = callback }
    }]))
  Object.assign(target, {createComponent: (type: string) => type === "Interactable" ? handle : {}})
  const identity = () => ({multiplyDirection: (p: Point) => p})
  const scene = {getTransform: () => ({getWorldTransform: identity, getInvertedWorldTransform: identity})}
  Object.assign(main, {cameraObject: scene, getSceneObject: () => scene})
  const size = ring ? new Point(65,5,65) : new Point(172,113,5)
  main["grab"](target as any, size as any, ring)
  return events
}
function controller() {
  const lines = {line() {}, box() {}, rect() {}, flush() {}}
  const diagnostics = host("Diagnostics")
  const objects = {
    root: {getChildrenCount: () => 1, getChild: () => diagnostics},
    panel: host("PV Module"), ring: host("North Ring"), arrowHost: host("Return Cue"),
    northLabel: label("North Mark"), status: label("Panel Tag"), beam: label("Beam Legend"),
    compass: lines, cells: lines, lines, shadows() {}
  }
  // Use the actual panel, ring and gaze methods, skipping mesh allocation.
  const view = Object.assign(Object.create(RoofView.prototype), objects)
  const ui = {headline: {text: ""}, readout: {text: ""}, advice: {text: ""}, sync() {}}
  const audio = () => ({play: vi.fn(), isPlaying: () => false})
  const click = audio(), chime = audio()
  const main = new LoomLineMain()
  Object.assign(main, {view, ui, chime, click})
  main["refresh"]()
  return {main, ...objects, view, ui, click, chime, diagnostics,
    act: (key: string, value?: number) => main["action"](key, value),
    state: () => main.snapshot()}
}

describe("LoomLine controller with recorded host calls", () => {
  it("sweeps 10–40°, requests one target tick and ignores an adjacent button release", () => {
    const {act, state, panel, click} = controller()
    const yaw = state().pose.yaw
    for (let angle = 10; angle <= 40; angle++) {
      act("Tilt", (angle-10)/30)
      act("Rotate")
      const {pose} = state()
      expect(pose.yaw).toBe(yaw)
      const [rotation, pitch] = panel.getTransform().setLocalRotation.mock.lastCall![0]
      expect(rotation).toMatchObject({axis: "y", angle: 0})
      expect(pitch.axis).toBe("x")
      expect(90 + pitch.angle/RAD).toBeCloseTo(pose.tilt)
      expect(pose.tilt).toBe(Math.abs(angle-30) <= 1 ? 30 : angle)
    }
    expect(click.play.mock.calls).toEqual([[1]])
    time += 0.19
    act("Rotate")
    expect(state().pose.yaw).toBe(yaw + 15)
  })

  it("isolates the north ring, rotates Sydney's winter shadow and restores the panel", () => {
    const {main, act, state, ring, panel, diagnostics, status, beam} = controller()
    const work = [panel, diagnostics, status.getSceneObject(), beam.getSceneObject()]
    const before = state()
    act("Site")
    expect(ring.enabled).toBe(true)
    expect(work.every(item => !item.enabled)).toBe(true)
    for (const lat of [40.7, 51.5, -33.8]) {
      act("City")
      expect(state().lat).toBe(lat)
    }
    const south = state()
    expect(south.month).toBe(6)
    expect(south.target).toBe(34)
    expect(Math.abs(turn(before.shadow, south.shadow))).toBeCloseTo(180)
    const events = bindDrag(main, ring, true)
    events.onTriggerStart()
    events.onDragUpdate({dragVector: new Point(-10,0,0)})
    events.onDragEnd()
    expect(turn(south.north, state().north)).toBeCloseTo(-30)
    expect(turn(south.shadow, state().shadow)).toBeCloseTo(-30)
    expect(state().pose).toEqual(before.pose)
    act("Back")
    expect(ring.enabled).toBe(false)
    expect(work.every(item => item.enabled)).toBe(true)
  })

  it.each([0, 1])("suppresses clearance and beam at polar winter slider endpoint %i", value => {
    const {act, state, ui, chime, beam} = controller()
    act("Site")
    act("Latitude", value)
    act("Back")
    expect(state().setup).toBe(true)
    expect(state()).toMatchObject({lat: value ? 89 : -89, day: false, beam: 0, clear: false,
      window: {daylight: 0, blocked: 0, beam: 0, clear: false}})
    expect(ui.advice.text).toMatch(/unavailable/i)
    time += 0.19
    act("Back")
    expect(state().setup).toBe(false)
    expect(beam.text).toBe("No daylight")
    expect(ui.advice.text).toMatch(/unavailable/i)
    expect(chime.play).not.toHaveBeenCalled()
  })

  it("shows the cue on the correct side beyond 35°, hides it on return and in calibration", () => {
    const {act, arrowHost, view} = controller()
    function look(degrees: number) {
      const v = new Point(Math.sin(degrees*RAD), 0, -Math.cos(degrees*RAD))
      view.gaze({getTransform: () => ({
        getWorldTransform: () => ({inverse: () => ({multiplyPoint: () => v}), multiplyPoint: (p: Point) => p}),
        getWorldRotation: () => ({multiply: (q: unknown) => q})
      })})
      return arrowHost.enabled
    }
    const position = arrowHost.getTransform().setWorldPosition
    for (const side of [-1, 1]) {
      expect(look(side*35)).toBe(false)
      expect(look(side*36)).toBe(true)
      expect(Math.sign(position.mock.lastCall![0].x)).toBe(side)
      expect(look(0)).toBe(false)
    }
    act("Site")
    expect(look(50)).toBe(false)
  })

  it("requests one chime only after a clear release and keeps the original baseline", () => {
    const {main, panel, state, chime, ui, act} = controller()
    const start = state()
    expect(start.clear).toBe(false)
    expect(start.obstructedBy).toBe("Tank")
    const events = bindDrag(main, panel, false)
    events.onTriggerStart()
    events.onDragStart({dragVector: new Point(155-START.x, 0, 55-START.z)})
    main["refresh"]()
    expect(state().pose).toEqual(safeMove(START, 155, 55))
    expect(state().window).toMatchObject({daylight: 11, blocked: 0, clear: true})
    expect(chime.play).not.toHaveBeenCalled()
    events.onDragEnd()
    events.onTriggerEnd()
    expect(ui.advice.text).toContain("Clear in sampled winter window")
    expect(chime.play.mock.calls).toEqual([[1]])
    for (const key of ["June", "December", "09h", "15h", "12h"]) act(key)
    expect(state().baseline).toBe(start.baseline)
    expect(state().window.beam).toBeGreaterThan(start.baseline)
    expect(chime.play).toHaveBeenCalledTimes(1)
    act("Site")
    act("Latitude", 1)
    expect(state().clear).toBe(false)
    expect(ui.advice.text).toMatch(/unavailable/i)
    expect(chime.play).toHaveBeenCalledTimes(1)
  })
})
