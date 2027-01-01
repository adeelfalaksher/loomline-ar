# LoomLine AR for SPECS

Adeel Falak Sher · [Native Lens Studio project](BaseTemplate.esproj) · [Approved brief](devpost/design-brief.md)

LoomLine shows how a tank, parapet and vent can shade a 172 × 113 cm solar module on a simulated roof. Pinch-drag the panel to compare the starting position with a new one. The model checks 60 points in three groups at each of 11 half-hour times from 10:00 to 15:00 in the local winter preset.

**A clear noon can still leave afternoon shade.** In the recorded Multan Preview run, the first drag cleared every noon sample but left one winter time blocked. Further movement cleared the full window and changed the footprint to teal.

| [Starting placement](devpost/evidence/initial.jpg) | [Noon clear, one winter time blocked](devpost/evidence/clearDrag-view.jpg) | [All 11 sampled times clear](devpost/evidence/placement-view.jpg) |
| --- | --- | --- |
| ![Tank rays and shaded cells](devpost/evidence/initial.jpg) | ![Open noon cells and coral footprint](devpost/evidence/clearDrag-view.jpg) | ![Teal footprint and sampled clear message](devpost/evidence/placement-view.jpg) |

These are real Interactive Preview frames from December 30, before the final vent, calibration and slider changes. All sites, bearings and obstacles are simulated. The percentages describe a simplified direct-beam model. They cannot establish energy yield, actual diode operation or suitability for installation.

## Verification on January 1, 2027

- 27/27 local Vitest cases passed, including the original 24 tests plus three sensor-input and timing checks.
- All seven Done Criteria passed the final same-source native LEAF regression in consecutive fresh Interactive Preview runs. See [final native regression](devpost/evidence/leaf-final-regression-2027-01-01.txt), [final Vitest results](devpost/evidence/vitest-final-2027-01-01.txt) and [earlier native log](devpost/evidence/native-leaf-full-2027-01-01.txt).
- Native Lens Studio 5.26.0 TypeScript compilation succeeded. The editor-side LEAF panel registration rejects the official plugin's `to_device` permission category on this build; we did not change its permission manifest. Instead, the editor-only `LeafIndex.localScenario` field runs the official packaged LEAF runtime manager from a fresh Interactive Preview. Leave it blank for ordinary play.
- DC-5 uses genuine IK hand interactions; the test simulates walking close, crouching, and positioning the right hand within its actual reach limits. It never changes product state to make assertions pass.
- The native audio API reported active clear and tilt cue playback. The real speaker output and device audio have not been independently recorded.
- The first measured native update windows on the 8 GB laptop ranged approximately 8.3–16.5 updates/s, including startup and test work. This is script update timing, not display refresh or a physical SPECS FPS claim. Mesh rebuilds are skipped when cell masks or compass visuals are unchanged.
- A device-only adapter now uses the official RawLocationModule and LocationService APIs, checks fix quality and reliable north-aligned heading, and keeps manual calibration available. Physical device measurements are not verified. The known rooftop is still simulated even in hardware mode; location does not map obstacles.

See the [build log](devpost/BUILD_LOG.md) and the [110-second shot plan](devpost/BUILD_LOG.md#110-second-interactive-preview-shot-plan). The DEMO scenario is a separate optional native input choreography, not an eighth done criterion. A 110-second 1080p demonstration was captured from actual Interactive Preview on January 1 with explanatory narration. [Final screenshot gallery](devpost/media/gallery) and [thumbnail](devpost/media/LoomLine_Final_Thumbnail_3x2.jpg) are from that capture. Video is provided separately for the owner to upload.


## Interactive Preview walkthrough

1. Open `BaseTemplate.esproj` in Lens Studio. Use SPECS 27, Interactive input and the Plane scene. Start at Multan, December 21, solar noon.
2. Follow the amber lines from the tank to the coral cells. Read the A, B and C sample counts. Click and drag the module down and left. Release to compare the baseline and current winter proxy.
3. Compare June and December at noon, then 09 and 15. Inspect the projected outlines. Drag the tilt slider from 10° to 40° and check the angle against the latitude-based target.
4. Open Site to cycle Multan, New York, London and Sydney. The latest calibration design temporarily hides the module to expose the north ring. Drag the ring, adjust latitude and choose Back to return to placement.

## Local checks

With the locked dependencies installed, run `npm test` at the repository root. The [core tests](tests/core.test.ts) check geometry and solar calculations. The [controller tests](tests/controller.test.ts) exercise the real controller and view methods with stand-ins for Lens Studio objects. The [scene tests](tests/scene.test.ts) read saved transforms, audio references and WAV samples. Hand input, rendered output, sound playback and tracking require separate live checks. The device-only location service has been implemented, but no hardware test, site survey or Lens publication has been performed.

## Upstream starter template

The material below describes the original starter project. Its sample animation is upstream documentation and is unrelated to LoomLine Preview evidence.

<!-- tags -->
[![SIK](https://img.shields.io/badge/SIK-Light%20Gray?color=D3D3D3)](https://developers.snap.com/spectacles/spectacles-frameworks/spectacles-interaction-kit/features/overview) [![Spatial UI](https://img.shields.io/badge/Spatial%20UI-Light%20Gray?color=D3D3D3)](https://developers.snap.com/spectacles/spectacles-frameworks/spectacles-interaction-kit/features/overview) [![Animation & Tween](https://img.shields.io/badge/Animation%20%26%20Tween-Light%20Gray?color=D3D3D3)](https://developers.snap.com/lens-studio/api/lens-scripting/classes/Built-In.AnimationPlayer.html) [![Prefabs & Instantiation](https://img.shields.io/badge/Prefabs%20%26%20Instantiation-Light%20Gray?color=D3D3D3)](https://developers.snap.com/lens-studio/features/objects-and-assets/prefabs) [![Scripting](https://img.shields.io/badge/Scripting-Light%20Gray?color=D3D3D3)](https://developers.snap.com/lens-studio/features/scripting/scripting-overview)
<!-- /tags -->

<img src="./README-ref/sample-list-base-template-rounded-edges.gif" alt="base-template" width="500" />

## Overview

Base Template is a minimal, empty SPECS project — a clean slate to start building from. It comes preconfigured with the [Interaction Kit (SIK)](https://developers.snap.com/spectacles/spectacles-frameworks/spectacles-interaction-kit/features/overview) and the UI Kit, a camera texture and render target, and environment lighting, so you can drop in your own objects and scripts without any boilerplate.

> **NOTE:**
> This project will only work for the SPECS platform.

## What's Inside

- **Interaction Kit (SIK)** and **UI Kit** packages, ready to use.
- A preconfigured **Scene** with camera texture, render target, and environment lighting.
- No example content — an intentionally blank starting point.

## Design Guidelines

Designing Lenses for SPECS offers all-new possibilities to rethink user interaction with digital spaces and the physical world.
Get started using our [Design Guidelines](https://developers.snap.com/spectacles/best-practices/design-for-spectacles/introduction-to-spatial-design).

## Prerequisites

- **Lens Studio**: v5.25+

**Note:** Ensure Lens Studio is [compatible with SPECS](https://developers.specs.com) for your SPECS device and OS versions.

- **SPECS OS Version**: v7.0+
- **SPECS App iOS**: v1.7+
- **SPECS App Android**: v1.7+

To update your SPECS device and mobile app, please refer to this [guide](https://developers.specs.com).

You can download the latest version of Lens Studio from [here](https://lensstudio.com).

## Getting Started

To obtain the project folder, clone the repository.

> **IMPORTANT:**
> This project uses Git Large Files Support (LFS). Downloading a zip file using the green button on GitHub **will not work**. You must clone the project with a version of git that has LFS.
> You can download Git LFS [here](https://git-lfs.github.com/).

## Initial Project Setup

The project is pre-configured to get you started without any additional steps. Open `BaseTemplate.esproj` in Lens Studio. If you encounter issues in the Logger Panel, please ensure your Lens Studio environment is set up for [SPECS](https://developers.snap.com/spectacles/get-started/start-buiding/preview-panel).

## Testing the Lens

### In Lens Studio Editor

Use the [Interactive Preview Panel](https://developers.snap.com/lens-studio/lens-studio-workflow/previewing-your-lens#interactive-preview) to preview the scene.

### In SPECS Device

To install your Lens on your device, refer to the guide provided [here](https://developers.snap.com/spectacles/get-started/start-buiding/test-lens-on-spectacles).

## Support

If you have any questions or need assistance, please don't hesitate to reach out. Our community is here to help, and you can connect with us and ask for support [here](https://www.reddit.com/r/Spectacles/). We look forward to hearing from you and are excited to assist you on your journey!

## Contributing

Feel free to provide improvements or suggestions or directly contributing via merge request. By sharing insights, you help everyone else build better Lenses.

---

​

​

​

​

​

---

*Built with 👽 by the SPECS team*
