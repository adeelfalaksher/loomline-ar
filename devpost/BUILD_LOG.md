# LoomLine AR ┬╖ SPECS build log

Adeel Falak Sher ┬╖ [Approved brief](design-brief.md) ┬╖ [Native project](../BaseTemplate.esproj)

## December 31 after the port correction

**24/24 local tests passed. Native verification remains blocked at CLAD tool discovery.** The [port check](evidence/port-50040-check.json) records this session's results. The [earlier restart check](evidence/restart-check.json) records the saved transforms. The manifest and scene were last written December 30 at 21:53:35 Asia/Karachi.

Lens Studio was responding. The official Codex CLI reported `lens-studio` enabled on `localhost:50040/mcp`. Both project configuration files are ignored by Git. Codex recognized the server name when listing resources, but the session exposed no Lens Studio commands. Without `ExecuteEditorCode`, the router could not check the open project, run its safe save or proceed to compilation. No Preview request reached the editor, so there was no transient failure to retry. No scene, package, configuration or trust setting changed during this check. All linked screenshots below predate the last saved changes.

The [Leaf installation record](evidence/resume-status.json) shows version 4.0.1, and the package file is present. The [previous status](evidence/recovery.json) returned `pluginInstalled: false`. Current plugin and trust status are unknown because `leaf_status` is absent. The next diagnostic is the Codex MCP tool listing for `lens-studio`. Once the editor commands are visible, run the CLAD gate and `leaf_status` before moving any scenario. If LEAF remains unavailable, continue native Preview checks independently.

### Local verification at 16:01:49 Asia/Karachi

`npm.cmd test` exited 0. The [full output](evidence/vitest-2026-12-31.txt) includes 14 [core](../tests/core.test.ts), six [controller](../tests/controller.test.ts) and four [saved scene and asset](../tests/scene.test.ts) passes. The controller tests supply synthetic events and record the commands sent to stand-ins for Lens objects. They exercise the project's controller and selected view methods without starting Lens Studio.

| Check | Observed locally | Still requires Preview |
| --- | --- | --- |
| Tilt | 10ΓÇô40┬░ sweep, requested pitch matched tilt, yaw stayed fixed during immediate Rotate events and one target tick was requested. Rotate worked 190 ms later. | Slider hit testing, rendered panel orientation and sound. |
| Site | Calibration disabled the panel, labels and diagnostics. A synthetic ΓêÆ10 cm ring input changed Sydney's winter shadow by ΓêÆ30┬░. Back restored the panel. | Whether a real pinch reaches the unobstructed ring. |
| Polar night | Both ┬▒89┬░ winter endpoints yielded zero daylight samples, zero beam and no clear recommendation. | Latitude slider travel and visible labels. |
| Return | Cue hidden at ┬▒35┬░, correct side at ┬▒36┬░, hidden again at center and in calibration. | Tracked camera turn and visibility at the edge of the display. |
| Clearance | A synthetic move cleared 11/11 samples. No request during drag. Drag end followed by trigger end requested one chime. Changing hour and season kept the count at one. | Actual drag with the relocated vent and audible playback. |
| Saved assets | The tank, vent and parapet matched the model. The camera owns the enabled listener. Both input IDs matched the non-silent 44.1 kHz files. Clear is 1.70 s stereo and Detent is 0.08 s mono. | Playback state, completion callback and volume. |

## Results by criterion

Previous Preview observations used native Interaction Kit input through Lens Studio MCP. **LEAF totals are 0 passed, 0 failed and 7 unrun.** Each linked TypeScript scenario is staged and has not been compiled, registered or executed in this project.

| Criterion and staged scenario | Previous evidence | Still to verify on the saved version |
| --- | --- | --- |
| [DC-1 ┬╖ Initial shade](leaf/InitialShade.ts) | [Multan winter noon](evidence/initial.jpg) showed tank rays, simulated mode and A 10/20, B 0/20, C 0/20. | Inspect the updated text backing and ray clearance. |
| [DC-2 ┬╖ Move and recover](leaf/MoveAndRecover.ts) | A native drag left [one time blocked](evidence/clearDrag-view.jpg) despite zero shade at noon. Later movement [cleared all 11 times](evidence/placement-view.jpg) and requested one chime. | Repeat with the relocated vent and verify the cue actually plays once. |
| [DC-3 ┬╖ Seasons and hours](leaf/SolarHours.ts) | [June noon](evidence/juneNoon-view.jpg) was 83.25┬░ high and [December noon](evidence/winterNoon-view.jpg) was 36.38┬░ high at the same placement. The 09 and 15 hour buttons changed the shadow bearing. | Review the revised dashed winter coverage and measure the actual projected extent in LEAF. |
| [DC-4 ┬╖ Tilt](leaf/TiltTravel.ts) | The earlier drag reached 10┬░ and [then 27┬░](evidence/tiltHigh-view.jpg). A release also changed yaw from 180┬░ to 195┬░. | Verify the complete 10ΓÇô40┬░ sweep, steady yaw, physical pitch and single target tick. |
| [DC-5 ┬╖ Reach and input](leaf/OneHandReach.ts) | [Native commands](evidence/move-season.json) exercised pinch, panel drag, season and hour selection. | Check hand reach with the inverse-kinematics scenario, slider markers and all controls. |
| [DC-6 ┬╖ Return arrow](leaf/ReturnArrow.ts) | [Unit tests](evidence/vitest-final.txt) exercised the 35┬░ direction calculation. | Turn in Preview, confirm the cue points back and disappears on return. |
| [DC-7 ┬╖ Global calibration](leaf/GlobalSites.ts) | Native input cycled Multan, New York, London and [Sydney](evidence/calibration-view.jpg). Sydney showed June winter and a 34┬░ target. A ring drag was blocked by the panel. | Confirm the new isolated ring works, north rotates the projected shadow, polar winter has no beam or clear recommendation, and Back restores the panel. |

The [LEAF index](leaf/LeafIndex.ts) lists DC-1 through DC-7. Keep the sources in `devpost/leaf` until official readiness permits running. When moving them to `Assets/Tests`, correct the staged imports to point to `../Scripts/LoomLineMain` and `../Scripts/Core/ΓÇª`. Compile through Lens Studio MCP, attach only the index to an enabled scene object, list the IDs and run each in Preview. Keep the actual scenario statuses and any failure diagnostics. Never count a unit test or a Preview gesture as a LEAF pass.

**Staging risks found in review.** The controller suppresses button actions for 180 ms after a slider event. [Guide](leaf/Guide.ts) waits one frame after dragging. When adapting DC-4 and DC-7, allow the guard to expire before Inspect or Back and assert that the requested transition occurred. Check that yaw is unchanged across the tilt sweep. Start each isolated run with the intended placement and site so DC-2's clear release cannot mask DC-3's winter tank shading. These are review findings. No LEAF failure has been observed.

## December 30 Preview recovery and measurement

The [recovery record](evidence/recovery.json) shows that the first safe save succeeded. A fresh compile succeeded and the startup print arrived after the original log window. The one screenshot retry returned [a real frame](evidence/recovery.jpg). The first June pinch had a transient handler error. After checking logs, handler presence and live targets, the retry succeeded.

The next [framing and save record](evidence/framing-and-save.json) includes the exact VirtualScene inputs and two save timeouts. The later disk check confirms that the scene now contains the new label hosts and transforms. The final roof origin is (80, ΓêÆ170, ΓêÆ750) cm, yaw ΓêÆ50┬░, and the tank center is (ΓêÆ201, 97) cm in the roof plane.

### Recorded placement sequence

[Exact commands and runtime log excerpts](evidence/move-season.json) show the following changes for the earlier vent position. Values below are rounded. The starting winter beam proxy stayed at 43%.

| Multan, December 21 at noon | Panel x, z in cm | Blocked noon samples | Winter times blocked | Current winter proxy | Clear requests |
| --- | --- | --- | --- | --- | --- |
| Start | ΓêÆ68, ΓêÆ90 | 10/60 | 7/11 | 43% | 0 |
| First release | 96.9, 39.7 | 0/60 | 1/11 | 73% | 0 |
| [Near obstacle limit](evidence/clearWindow-view.jpg) | 142.4, 144.8 | 0/60 | 2/11 | 70% | 0 |
| Clear release | 56.6, 155.7 | 0/60 | 0/11 | 75% | 1 |

The clear release logged `Clear play 1 active=false`. That immediate check proves a playback request only. No stored completion callback or audible playback was confirmed. The counter stayed at one across subsequent season and time changes. At 09 and 15 the December horizontal shadow bearings were 315.91┬░ and 44.08┬░ in roof coordinates.

The prior live city check reported a 0┬░ shadow in Multan in December and a 180┬░ shadow in Sydney in June. The saved Sydney image shows its season and angle target. The previous MCP ring drag returned `Blocked by "PV Module" between camera and target.` The raw city and ring tool responses were not archived alongside the placement log.

### Last saved changes awaiting Preview

- [RoofView](../Assets/Scripts/RoofView.ts) hides the module, tags and diagnostics during calibration and moves the ring to (ΓêÆ47, 3, 40) cm. Dashed outlines show sampled winter coverage while leaving the deck visible.
- [Controls](../Assets/Scripts/Controls.ts) adds button backing and slider indicators. [LoomLineMain](../Assets/Scripts/LoomLineMain.ts) ignores neighboring button actions for 0.18 seconds after slider activity and checks audio state over eight updates.
- The vent moved to the rear of the deck in the scene and the [geometry model](../Assets/Scripts/Core/Roof.ts). The [core suite](evidence/vitest-final.txt) passed after this change. The last saved images predate it. No new Lens Studio compiler or Preview result is claimed for these changes.
- **Feel unproven** includes long-term comfort, real hand tracking and hardware audio. The scene uses simulated sites, bearings and obstacles. No readings were taken from GPS or a compass. The model estimates relative geometric exposure and cannot certify installation suitability or delivered energy.

## Core TDD record

Node 24.15.0 and npm 11.12.1. Local cache only. The initial install with Vitest 4.1.12 failed with ENOTCACHED and then ETARGET for @vitest/expect. The 2.1.8 install first lacked cached Rollup 4.70.2, then pretty-format 2.1.9. Pinning cached transitive versions succeeded with 44 packages. No package lifecycle scripts were enabled.

```powershell
npm.cmd install --save-dev --save-exact vitest@2.1.8 @vitest/pretty-format@2.1.8 vite@5.4.21 rollup@4.68.4 --offline --ignore-scripts --no-audit --no-fund
cmd.exe /d /c "npm test > devpost\evidence\vitest-red.txt 2>&1"
cmd.exe /d /c "npm test > devpost\evidence\vitest-core.txt 2>&1"
cmd.exe /d /c "npm test > devpost\evidence\vitest-slide.txt 2>&1"
```

The three test commands ran at different points in development. Preserve the logs when retesting with `npm test`.

| Run | Observed result |
| --- | --- |
| [Tests before implementation](evidence/vitest-red.txt) | Import failed on the absent Solar module. No assertions ran. |
| [First implementation](evidence/vitest-core.txt) | 13 passed, 1 failed. The diagonal movement stopped when its depth component reached the tank. |
| [After movement fix](evidence/vitest-slide.txt) | 14 passed, 0 failed. Short, independent axis steps let the panel slide along a blocked edge. The modeled path from (ΓêÆ68, ΓêÆ90) to (155, 55) cm reached 11 clear daylight samples. |

The December 30 [framing](evidence/vitest-framing.txt) and [final core](evidence/vitest-final.txt) logs each report 14 passes. The expanded December 31 run above retains all 14 core cases.

**Logic proven within these test cases** includes reference noon elevations and east/west direction, leap years, horizon and polar conditions, heading wrap, ground mark rejection, return direction, ray-box intersections, projected extent and clipping, hinge height, incidence, illustrative substring risk, movement bounds and a modeled recovery. The tests exercise the same pure TypeScript modules used in Preview. They do not drive a pinch.

## Model choices

- World bearing zero is ΓêÆZ before a clockwise north offset. The NOAA-style approximation uses representative June and December 21 dates in 2025. Controls supply local solar hours directly. The separate UTC conversion uses east longitude and equation of time. The four preset locations are simulated. No location service or permissions are used. Ground-shadow heading validation is a core function only. There is no live calibration or reason to look at the sun.
- A blocked sample removes its group from an illustrative direct-beam proxy. The score multiplies the remaining fraction of groups by positive beam incidence. Window comparison averages the available half-hour samples from 10:00 through 15:00 at the local winter preset, with December used at zero latitude. The same site and offset apply to the starting pose and the current pose. Tilt guidance rounds absolute latitude and clamps it to 10ΓÇô40┬░. No weather, electrical yield, site safety or installation suitability is inferred.

## 110-second Interactive Preview shot plan

Use the visible SPECS 27 Interactive Preview with the Plane scene. This is a shot plan, not recorded footage. Capture the actual current build and leave any unverified behavior out of the claims. Keep the simulated mode visible. The ranges total 110 seconds.

| Time | Live action | What to say or verify |
| --- | --- | --- |
| 0ΓÇô10 s | Frame the water tank, 172 ├ù 113 cm panel and marked roof in one view. | ΓÇ£This is a simulated six-metre roof with known obstacles.ΓÇ¥ |
| 10ΓÇô24 s | Start at Multan, December 21, 12 solar. Trace a ray to substring A and show B and C. | Read the visible counts. Explain that one shaded group can affect the beam proxy. |
| 24ΓÇô45 s | Drag down and left. Pause on an intermediate position, then release at a clear position if available. | Compare noon shade with the 11 winter samples. Show the baseline and current numbers from this run. Only mention a chime if heard. |
| 45ΓÇô60 s | Keep the panel fixed. Switch June and December at noon, then select 09, 15 and return to 12. | Point out the different elevations, shadow lengths and directions. Times are local solar hours. |
| 60ΓÇô74 s | Sweep tilt through its range. Pause at the target and check yaw did not change. | Explain the bounded latitude guide. Show pitch and the live beam number. |
| 74ΓÇô94 s | Open Site and cycle New York, London and Sydney. Drag the north ring sideways. | Compare December and June winter. Show the actual bearing change only if the ring responds. |
| 94ΓÇô103 s | Move latitude near a pole in winter. Return to a daylight preset, choose Back and turn away and back. | Check for no daylight, then verify the return arrow. If either is unresolved, use this time to show the documented limitation. |
| 103ΓÇô110 s | End on the world-locked roof with Preview mode visible. | ΓÇ£This screens simulated shade. A site survey and real hardware checks are still needed.ΓÇ¥ |

## Earlier session records

The [initial bootstrap and startup](evidence/mcp.json), [inspection retry](evidence/inspection-retry.json), [Leaf install and prior capture failure](evidence/resume-status.json) and [first cropped screenshot](evidence/preview-first.jpg) document the original state. The later recovery above supersedes those initial blockers. The [December 30 interim log](evidence/build-log-interim.md) is retained for the original setup decisions and errors.

## December 31 follow-up: native editor capture and repository audit

- Lens Studio 5.26.0, BaseTemplate.esproj, Plane Interactive Preview: the full native editor capture in [preview-window-2026-12-31.png](evidence/preview-window-2026-12-31.png) visibly shows TypeScript compilation succeeded and the Lens running. Initial winter view: 17% of 60 sample points shaded, 56% illustrative beam proxy, group A 10/20 blocked, groups B/C 0/20, 20-degree tilt with 30-degree guide at Multan. This is a fresh opening-state observation, not a new interaction result.
- Official MCP restart still did not expose ExecuteEditorCode, scene-graphql or leaf_status in Codex. VS Code's endpoint was corrected to the same active server; official start flow did not reach a confirmed running/tool-list state. No raw MCP HTTP used. Windows foreground activation did not permit targeted manual mouse interaction; no click sent, no new pinch result claimed.
- Local tests remain 24 passed and 7 staged LEAF scenarios remain unexecuted. Physical GPS, heading, device FPS, and audible output remain unverified. Demo footage remains pending.
- Pre-publication audit of candidate text files found no exact active MCP Authorization credential or common token/private-key patterns. MCP configuration, local caches and user preferences remain ignored. The extracted plugin directory is local; restore the official LEAF 4.x plugin from Lens Studio Asset Library when needed. The project package is retained.
The submission thumbnail in [media/LoomLine_Thumbnail_3x2.jpg](media/LoomLine_Thumbnail_3x2.jpg) is a 1200 x 800 crop of the actual December 31 editor capture, without composited or recreated simulation content.

## 2027-01-01 native recovery
- Reopened the existing SPECS project in Lens Studio 5.26.0.26121504. Imported nine TypeScript test assets (seven scenarios, shared Guide, LeafIndex) through the native importer, including editor-generated .meta assets. Native TypeScript Status reported "TypeScript compilation succeeded!".
- Attached LeafIndex to the existing enabled LoomLine scene object using the Asset Browser drag operation; the Inspector showed both LoomLineMain and LeafIndex with only the index attached. Ctrl+S saved the scene. Git diff confirmed one new enabled ScriptComponent (17 added lines).
- Fresh npm test -- --run: 24/24 passed across 3 files, exit code 0. See devpost/evidence/vitest-2027-01-01.txt. This is not LEAF execution.
- Official LEAF package is installed and available in the project; the native PanelPlugin did not appear in Window > General or Utilities. The documented local plugin-location recovery was attempted with the exact official package parent folder. Lens Studio displayed: "Could not add the plugin location. Please check the log for details." No global external plugin trust or raw MCP access was enabled.
- Local native editor port 50040 was listening. Official Codex MCP client recovery was attempted. No native LEAF scenario-level PASS was observed. DC-1 through DC-7 remain not executed/verified as of this log entry.
- Native Preview rendered the original shaded Multan winter state after the save (17% sampled shade, 56% direct-beam proxy, A 10/20; B/C 0/20). Direct mouse interaction did not visibly change the selected season; latest live-screen verification was partly obscured by an unrelated WPS notification. No current end-to-end recording, audible chime, hardware GPS/compass or FPS validation claimed. No final Devpost submission performed.
- Official Codex client subsequently completed: "Official Lens Studio MCP tools connected: None available"; "Available LEAF tools: None"; "Executed test IDs: None (0/7)." The client also reported a provider connection error. The editor's local port being open is not proof of MCP client tool availability.
- A second documented plugin-location recovery used an exact, SHA-256-verified copy of all 61 official plugin files (0.28 MB) in a separate LoomLine-only local directory. Native Lens Studio again returned "Could not add the plugin location. Please check the log for details." The temporary duplicate was removed after rejection; the official project package is unchanged. No global plugin settings, permissions, deployment or publishing were changed.

## January 1, 2027: native runtime verification and recovery

The official editor plugin registration error was traced to the native CrashLog: `Failed to add plugin location: not a valid permission category: to_device`. The official plugin and package were not modified. The installed Leaf.lspkg contains the public DefaultScenarioManager and ScenarioConfig APIs. A guarded editor-only localScenario Inspector parameter starts the registered scenario through that manager, with fail-fast diagnostics, on a fresh Preview. The normal scene leaves localScenario blank. This is native LEAF execution, not a replacement test harness or a claim that the editor MCP connection was repaired.

### Latest successful runs (actual native log timestamps, local PKT)

| Criterion | Latest observed pass | Native duration |
| --- | --- | --- |
| DC-1 Initial shade | 14:14:54 | 0.446 s |
| DC-2 Move and recover | 14:22:12 | 10.089 s |
| DC-3 Solstice and solar hours | 14:16:50 | 4.202 s |
| DC-4 Tilt travel | 14:22:30 | 7.370 s |
| DC-5 One-hand IK reach | 14:29:10 | 43.661 s |
| DC-6 Return arrow | 14:17:47 | 0.356 s |
| DC-7 Global presets | 14:21:24 | 7.324 s |

All seven have actual native PASS records across iterative builds. Earlier failures were preserved. DC-2 needed more short drags to enter the fully clear 11-sample area on this laptop. DC-4 needed enough slow slider travel to cross target. DC-5 required walking toward the module, crouching in direct reach with a right-hand-appropriate approach, and doing console interactions before walking away. No IK reach extension, fallback pass, or direct product-state setter was used. See [full native log](evidence/native-leaf-full-2027-01-01.txt).

27 local assertions passed after the calibration/timing additions. Native TypeScript compilation succeeded. Two audio cues logged actual AudioComponent.isPlaying() activity. Audible output, physical GPS fix, heading accuracy, optical performance, and tracking on glasses remain unverified. A physical adapter uses documented RawLocationModule, GeoLocation.createLocationService(), Navigation accuracy, getCurrentPosition(), onNorthAlignedOrientationUpdate and getNorthAlignedHeading. It runs only on physical Spectacles, accepts finite fixes within 500 m of reported accuracy, rejects unknown location sources and unreliable headings, and does not persist or log location. Manual site and north remain usable. It does not scan rooftops. Reference: https://developers.snap.com/spectacles/about-spectacles-features/apis/location.

Native update timing windows measured roughly 8.3 to 16.5 updates/s before the new cell-mask and ring mesh reuse optimization, with startup slowdowns. These are script update metrics, not measured display refresh. No 60 FPS claim. The direct-beam geometry proxy continues to model known obstacle intersections and conservative group risk rather than actual electrical output. A certified or weather-dependent annual kWh estimate needs measured or modeled hourly irradiance, module/inverter specifications, temperature, losses and a site survey, as reflected in PVWatts: https://developer.nrel.gov/docs/solar/pvwatts/v8/. No invented weather or system output was added.


## January 1, 2027: final regression and recorded demonstration

All seven registered scenarios passed consecutively on the final source, each in a fresh actual Interactive Preview session, through the packaged LEAF DefaultScenarioManager. The saved scene has an empty localScenario, so ordinary play does not run tests.

| Scenario | Native PASS time (PKT) | Duration |
| --- | --- | --- |
| DC-1 | 14:34:43.408 | 0.121 s |
| DC-2 | 14:35:02.578 | 9.596 s |
| DC-3 | 14:35:17.069 | 4.200 s |
| DC-4 | 14:35:33.799 | 7.705 s |
| DC-5 | 14:36:29.230 | 43.389 s |
| DC-6 | 14:36:38.867 | 0.397 s |
| DC-7 | 14:36:56.839 | 7.400 s |

[Exact native manager records](evidence/leaf-final-regression-2027-01-01.txt). Final npm test: 4 files, 27/27 tests passed, exit 0. See [final Vitest output](evidence/vitest-final-2027-01-01.txt).

Recorded the actual native DEMO scenario (96.718 s native PASS), including tested drag recovery, solstice changes, tilt and Sydney hemisphere calibration. The actual preview recording is 110 seconds, H.264; captioned and narrated final export is 1920x1080, 12 FPS video, AAC audio, 110.000 s. The camera is simulated but the interactions and footage are from the real Lens Studio runtime. The pictured winter placement changed from 7/11 sampled times blocked to 0/11, with modeled direct-beam score rising from 43% to 75%. These are geometric screening values for the stand-in roof, not kWh or an installation prescription. Gallery and thumbnail are genuine captured preview frames. Narration is offline synthesized; the recording does not independently verify audible hardware chimes.

During ordinary preview after the regression, update windows recorded 15.24 and 15.03 updates/s; startup windows were lower. 60 FPS remains unverified and not achieved by this laptop measurement. Physical device location/heading and speaker audibility remain untested. The editor-side LEAF plugin and MCP discovery incompatibilities remain, but the actual packaged native scenarios executed successfully without altering the permission manifest. No final Devpost submission or Lens publication has been made.