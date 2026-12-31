# LoomLine AR · SPECS build log

Adeel Falak Sher · 30 December 2026 · Lens Studio 5.26.0.26121504

## Resume after account reset

**Stopped at visible Preview capture.** The original runtime inspection recovered. A later screenshot request failed. No new image or LEAF result was produced. The 14 passing core tests are from the earlier run.

1. The installed CLAD gate verified `D:/LoomLine-SPECS/BaseTemplate.esproj`, target Spectacles, in Lens Studio 5.26.0.26121504. Both previews reported SPECS 27 Interactive.
2. After the hidden Preview refreshed and reported ready, the one authorized `QueryRuntimeSceneTool` retry returned the enabled interactables and their actual world positions in 5,797 ms. The [request, readiness response and result](inspection-retry.json) precede all framing changes.
3. The official package workflow found exactly one Leaf package. `InstallLensStudioPackage` installed Leaf 4.0.1, asset UUID `3710b351-23cc-42fd-863a-416d66505957`. The installed package list and installed README confirmed the version. CLAD read the cheat sheet, components, examples, diagnostics, API status and troubleshooting topics. The immediate post-install `leaf_status` still said `pluginInstalled: false`. The plugin's message asks to check that LEAF is enabled and trusted in Plugin Manager. No trust or account settings were changed. No scenario was authored or run before the capture failure.
4. The visible Preview was switched from Evening Outdoor to the built-in Plane Interactive scene to remove background clutter. VirtualScene applied seven changes with an empty error list. The camera gained AudioListenerComponent. The roof root moved to (74, −170, −635) cm with yaw −40°. The console, north ring and tag were repositioned for an overview without changing model dimensions. A scene query confirmed the camera component and roof transform. Audio and visual results are unverified. **These are live editor changes. The last confirmed save predates them.**
5. `PreviewPanelTool` returned `ready: true` for Preview 1. The next call to `CapturePanelScreenshotTool` returned this error verbatim. The project’s stop rule applied again. No retry was made on this call.

```text
Tool execution failed: Preview is not ready: some assets aren't ready or a script failed to compile.
1. RunAndCollectLogsTool — surface TS/runtime errors.
2. Fix any errors found (RecompileTypeScriptTool after TS edits).
3. Retry once the preview renders again.
```

[Resume evidence](resume-status.json) includes the package response, plugin status, changed transforms, refresh response and error. The cause remains undiagnosed. The first image below illustrates the previous framing only. DC-1 through DC-7 remain untested in LEAF. The 110-second timeline remains a proposed walkthrough.

The installed CLAD location skill requires internet and a paired account with permission for the live service. The native declarations are available, but this local-only build retains simulated sites and bearing. No GPS, compass observations or field calibration are claimed.

## First session before the authorized retry

The first native version is saved in `BaseTemplate.esproj`. Lens Studio compiled the attached scripts, started the Lens and returned [one actual Preview frame](preview-first.jpg). Core Vitest results are **14 passed out of 14**. **LEAF results are 0 passed, 0 failed and 7 untested**. No interactive flow or hardware behavior is verified.

The project’s AGENTS.md requires a stop and error report when a Lens Studio MCP tool fails. After installing its inspection handler, `QueryRuntimeSceneTool` returned the following error.

> Tool execution failed: AiPreviewAgent handler was installed but didn't respond after the preview reset. The lens may still be reloading. Retry the tool; if it persists, the lens-side AgentInspectScript may not be running.

No retry, alternate transport, account change, push or publication occurred. The reset installed AiPreviewAgentInspect after the last successful project save. Its persistence has not been checked. [Selected editor and Preview responses](mcp.json) preserve the diagnostics from this run.

## Core TDD record

Node 24.15.0 and npm 11.12.1. Local cache only. The initial install with Vitest 4.1.12 failed with ENOTCACHED and then ETARGET for @vitest/expect. The 2.1.8 install first lacked cached Rollup 4.70.2, then pretty-format 2.1.9. Pinning cached transitive versions succeeded with 44 packages. No package lifecycle scripts were enabled.

```powershell
npm.cmd install --save-dev --save-exact vitest@2.1.8 @vitest/pretty-format@2.1.8 vite@5.4.21 rollup@4.68.4 --offline --ignore-scripts --no-audit --no-fund
cmd.exe /d /c "npm test > devpost\evidence\vitest-red.txt 2>&1"
cmd.exe /d /c "npm test > devpost\evidence\vitest-core.txt 2>&1"
cmd.exe /d /c "npm test > devpost\evidence\vitest-slide.txt 2>&1"
```

The three commands ran at different points in development. Preserve the logs when retesting with `npm test`.

| Run | Observed result |
| --- | --- |
| [Tests before implementation](vitest-red.txt) | Import failed on the absent Solar module. No assertions ran. |
| [First implementation](vitest-core.txt) | 13 passed, 1 failed. The diagonal movement stopped when its depth component reached the tank. |
| [After movement fix](vitest-slide.txt) | 14 passed, 0 failed. Short, independent axis steps let the panel slide along a blocked edge. The modeled path from (−68, −90) to (155, 55) cm reached 11 clear daylight samples. |

**Logic proven within these test cases** includes reference noon elevations and east/west direction, leap years, horizon and polar conditions, heading wrap, ground mark rejection, return direction, ray-box intersections, projected extent and clipping, hinge height, incidence, illustrative substring risk, movement bounds and a modeled recovery. The tests exercise the same pure TypeScript modules used in Preview. They do not drive a pinch.

## Native work and decisions

- The CLAD router confirmed the open project path and SPECS target before editing. Project initialization reported World tracking, Interaction Kit 4.0, the IK prefab and UIKit 4.0. The visible panel reported SPECS 27 Interactive. Lens Studio was signed out and stayed signed out.
- The installed CLAD MeshBuilder material and locally synthesized glass impact and detent are the only added art and sound resources besides procedural geometry. The authored roof origin is (+54, −138, −143) cm from the initial camera origin. The roof plane is local y = 0. The deck is 600 cm square. The 172 × 113 cm panel uses 60 sample centers and a 20 cm low edge. Axis-aligned boxes model the tank, parapet and vent. A conservative padded rectangle guards movement and rotation.
- World bearing zero is −Z before a clockwise north offset. The NOAA-style approximation uses representative June and December 21 dates in 2025. Controls supply local solar hours directly. The separate UTC conversion uses east longitude and equation of time. The four preset locations are simulated. No location service or permissions are used. Ground-shadow heading validation is a core function only. There is no live calibration or reason to look at the sun.
- A blocked sample removes its group from an illustrative direct-beam proxy. The score multiplies the remaining fraction of groups by positive beam incidence. Window comparison averages the available half-hour samples from 10:00 through 15:00 at the local winter preset, with December used at zero latitude. The same site and offset apply to the starting pose and the current pose. Tilt guidance rounds absolute latitude and clamps it to 10–40°. No weather, electrical yield, site safety or installation suitability is inferred.
- VirtualScene created the hierarchy. The first input wiring used a script class as a component type and applied zero changes. The corrected ScriptComponent paths applied all four references. CLAD safe-save reported success. RecompileTypeScriptTool succeeded and RunAndCollectLogsTool printed `LoomLine | Preview rooftop ready`. The primary visible Preview refresh reported ready.
- The first [headless Preview screenshot](preview-first.jpg) is the unedited JPEG supplied by CapturePanelScreenshotTool. Some coral cells and rays appear on the left, but the module is cropped, the tank connection is hard to follow and labels are small. The background in that capture differs from the visible panel’s configured scene. A visible Interactive Preview walkthrough remains required.
- Startup reported a missing AudioListenerComponent for spatial audio, deprecated kit APIs and a shader cache access warning. No cache files were edited. The cue and its spatialization are unverified. No FPS or memory profile was collected. The model reuses mesh builders and winter vectors and throttles drag redraws. **Feel unproven** includes all glasses comfort, tracking, readability and physical reach.

## LEAF coverage at the stop

The test package installation and scenario authoring stage was not reached. No LEAF scenario has been registered or executed for any criterion.

| Criterion | LEAF | Evidence still required |
| --- | --- | --- |
| DC-1 initial shade | Untested | Confirm readable mode, tank link and group counts in the same view. |
| DC-2 move and recover | Untested | Drag with one hand, check restrictions, window comparison and one confirmation cue. |
| DC-3 seasonal comparison | Untested | Compare noon geometry and change the hour using native buttons. |
| DC-4 tilt | Untested | Exercise the slider, actual pitch, beam, and detent transition. |
| DC-5 reach and input | Untested | Use LEAF body reach and inspect the real Interactive Preview viewport. |
| DC-6 arrow | Untested | Move the camera beyond 35° and return it. |
| DC-7 global calibration | Untested | Exercise Multan, Sydney, offset yaw, latitude limits and unavailable state. |

## Proposed 110-second Interactive Preview demo

This is a shot plan only. No demo footage exists. Include an action only after observing it in the actual Lens. If it fails, show the limitation during that segment. Keep the session in Preview and label controls and obstacles as simulated.

| Seconds | Intended live shot |
| --- | --- |
| 0–10 | Introduce the simulated roof and show the full panel, tank and roof scale from a step back. |
| 10–24 | Look down at Multan in December at solar noon. Follow the ray from the tank to blocked samples. Explain the three illustrative groups. |
| 24–44 | Pinch and move across the deck. Pause on the changing baseline and current comparison. Only call out a clear interval if all sampled conditions qualify. |
| 44–60 | Keep the location and noon fixed. Compare June and December projections, then select 09 and 15. |
| 60–74 | Drag the tilt handle and show the low and high positions, bounded target and relative beam response. |
| 74–94 | Open Site, cycle to Sydney, show June winter at noon and move the north ring. Explain simulated bearings. |
| 94–103 | Show the no-daylight state at a polar latitude. Return to the panel and briefly test the return cue. |
| 103–110 | Close on the working roof view. Mention known geometry, no hardware test and no energy or installation guarantee. |
