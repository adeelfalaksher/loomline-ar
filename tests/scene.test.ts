// Read the saved scene as text. These checks cannot see unsaved editor state.
import {readFileSync} from "node:fs"
import {describe, expect, it} from "vitest"
import {ROOF} from "../Assets/Scripts/Core/Roof"

const scene = readFileSync("Assets/Scene.scene", "utf8").replace(/\r/g, "").split(/^- !</m)
function record(type: string, name: string) {
  const matches = scene.filter(block => block.startsWith(type+"/") && block.includes("\n  Name: "+name+"\n"))
  expect(matches, name).toHaveLength(1)
  return matches[0]
}
function id(block: string) {
  return block.slice(block.indexOf("/")+1, block.indexOf(">"))
}
function assetId(path: string) {
  const metadata = readFileSync("Assets/"+path+".meta", "utf8")
  const match = metadata.match(/PrimaryAsset: !<reference> ([\da-f-]+)/)
  if (!match) throw new Error("Missing PrimaryAsset in "+path+".meta")
  return match[1]
}

describe("saved scene and local assets", () => {
  it("places the tank, vent and parapet at the positions used for ray tests", () => {
    for (const box of ROOF) {
      const block = record("SceneObject", box.name)
      const position = block.match(/Position: \{x: ([-.\d]+), y: ([-.\d]+), z: ([-.\d]+)\}/)
      expect(position?.slice(1).map(Number), box.name).toEqual([box.x, 0, box.z])
    }
  })

  it("binds the enabled script to the camera with its enabled audio listener", () => {
    const main = record("ScriptComponent", "LoomLineMain")
    const camera = record("SceneObject", "Camera Object")
    const listener = record("AudioListenerComponent", "Audio Listener")
    for (const block of [main, camera, listener]) expect(block).toContain("Enabled: true")
    expect(main).toContain("ScriptAsset: !<reference> "+assetId("Scripts/LoomLineMain.ts"))
    expect(record("SceneObject", "LoomLine")).toContain("!<own> "+id(main))
    expect(main).toContain("cameraObject: !<reference.SceneObject> "+id(camera))
    expect(camera).toContain("!<own> "+id(listener))
  })

  it.each([["clearSound", "Clear"], ["targetSound", "Detent"]])(
    "connects %s to a non-silent 16-bit PCM clip", (input, name) => {
      const path = "GeneratedSFX/"+name+".wav"
      const main = record("ScriptComponent", "LoomLineMain")
      expect(main).toContain(input+": !<reference.AudioTrackAsset> "+assetId(path))
      const wav = readFileSync("Assets/"+path)
      // Both authored cues use the canonical 44-byte PCM header.
      expect(wav.toString("ascii",0,4)).toBe("RIFF")
      expect(wav.toString("ascii",8,16)).toBe("WAVEfmt ")
      expect(wav.readUInt16LE(20)).toBe(1)
      expect(wav.readUInt16LE(34)).toBe(16)
      expect(wav.toString("ascii",36,40)).toBe("data")
      expect(wav.readUInt32LE(40)).toBe(wav.length-44)
      const channels = wav.readUInt16LE(22)
      const rate = wav.readUInt32LE(24)
      let peak = 0
      for (let i=44; i<wav.length; i+=2) peak = Math.max(peak, Math.abs(wav.readInt16LE(i)))
      expect(peak).toBeGreaterThan(0)
      const duration = (wav.length-44)/(2*channels*rate)
      console.log(name, {channels, rate, duration, peak})
    }
  )
})
