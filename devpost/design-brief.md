---
status: approved
---

# Design brief: LoomLine AR

<!-- Filled in by plan-lens from the learner's interview. Use the learner's words. Mark any value they didn't choose as (default). -->

## The one spatial moment
An installer stands on a rooftop and sees where a water tank and parapet will cast their shadows months from now, at real scale. Before drilling, they pinch-drag a virtual panel away from a shaded substring and adjust its tilt; the affected cells, culprit obstacle, and predicted clear interval update together on the roof itself.

## Persona and sourced problem
- Learner: Adeel Falak Sher. Primary user: rooftop solar installer or homeowner planning placement worldwide, not restricted to Pakistan.
- Partial shading is consequential because cells are electrically connected. A bypass diode can bypass one protected group when it conducts; NREL measured up to about one-third module voltage reduction in a three-group example, not a universal 50–70% loss (https://www.nrel.gov/docs/fy09osti/46001.pdf, pp. 3–4). Actual loss varies with wiring, irradiance, MPPT, diffuse light and module design.
- NOAA's fractional-year declination, equation of time, hour angle and solar position equations inform the offline approximation (https://gml.noaa.gov/grad/solcalc/solareqns.PDF; limitations https://gml.noaa.gov/grad/solcalc/calcdetails.html). Independent math tests should check expected direction, elevation, horizon handling, and ray intersections.
- Differentiation: unlike a general solar-path viewer, LoomLine connects an obstructing object to the affected panel substrings and gives actionable placement feedback directly on the panel. Prior rounds include solar projects HelioArc, Sunpatch and Kirosho; don't claim the solar concept itself is unique.

## Why it belongs on glasses
- Uses: shares your view, draws in the world at 1:1 scale, leaves your body free.
- Why it's better than the phone or laptop version: the installer sees the potential footprint, the occluding object and future shade in the same physical reference frame, with no handheld screen to hold while planning a frame. A brief pinch manipulates the virtual layout, while information recedes when not needed.

## Product or overlay
- Type: overlay on a physical roof in the intended real-world use; a procedural rooftop proxy in Interactive Preview.
- What the real version would sense: opted-in approximate location and heading via the documented SPECS Location API (RawLocationModule, GeoLocation.createLocationService(), getCurrentPosition(), onNorthAlignedOrientationUpdate, getNorthAlignedHeading). Permission, paired account and network availability may be required; Snap labels location capability pre-alpha with limited accuracy/update rate. Use heading accuracy when supplied and never assume a fix is exact. See https://docs.lensstudio.com/develop/capabilities/ar/location-and-navigation/location and https://docs.lensstudio.com/api/lens-scripting/LocationService. Roof obstacle positions/dimensions are not inferred from GPS or computer vision; the initial version uses known preview geometry. A real rooftop requires a separate registered/manual measurement workflow before field use.
- Stand-in for the preview: a world-locked rooftop terrace, four selectable location presets and a floor compass ring. Simulated location, orientation and obstacles are explicitly identified. Use a single shared physics core for preview and potential hardware mode. No live roof recognition or real device validation is claimed. A documented device-only GPS and north-aligned heading adapter has been implemented; physical readings remain unverified.
- Alignment: compass ring sets a north offset (0–360 degrees). Hardware heading is an approximate initial estimate only. For a safe future calibration aid, compare the direction of a vertical object's ground shadow with the predicted horizontal shadow direction, using marked ground endpoints; reject weak/short shadows and unreliable observations. Never instruct users to stare at or align directly with the real sun. No guaranteed subdegree accuracy or two-second lock. https://www.aao.org/eye-health/ask-ophthalmologist-q/new-question-from-1-6-2023-4-53-48-pm.
- Global presets: Multan, Pakistan (30.2 N, 71.5 E), New York (40.7 N, 74.0 W), London (51.5 N, 0.1 W), Sydney (33.8 S, 151.2 E); rounded city reference coordinates (default). Include latitude slider (-89 to +89 degrees, default). Label times as local solar time to avoid daylight-saving ambiguity. A real UTC clock + longitude may calculate true solar time offline. June/December dates are representative solstice presets, not exact astronomical instant. Flip seasonal labels in each hemisphere; equator gets neutral June/December labels. Handle below-horizon/polar night explicitly, with no incident beam or valid placement recommendation.

## Where things live
- Where the user is looking during the main task: toward the virtual panel and obstacle at a comfortable downward angle, walking around the panel to inspect the cause and effect.
- Roof: prebuilt 600 x 600 cm (default), y=0 floor, with visual bounds, set back from edges; north on marked compass.
- Tank: stylized lightweight 140 x 140 cm footprint, 180 cm height (default); parapet approximately 90 cm high (default) at rear edge; vent 35 x 35 x 65 cm (default). Each primitive uses an actual corresponding occlusion geometry. No heavy downloaded models.
- Panel: learner-defined 172 x 113 cm, three equal illustrative substrings, hinge tilt 10–40 degrees. Panel surface follows actual pitch and orientation. Place panel on a modeled mounting footprint at a minimum base height of 20 cm (default). Keep full panel and accessible handles within roof bounds and prevent obstacle intersections. Begin in an obviously shadow-affected placement selected by the geometry, not a hardcoded loss number.
- Diagnostic rays: short, thin high-contrast lines between relevant obstacle and shaded sample cells, visible on demand; amber/coral shading overlays follow the tilted surface and floor.
- Shadow map: world-locked exact geometric projections for current preset and translucent sampled winter coverage, clipped to roof. No occlusion claim outside known obstacles.
- Controls: panel-side world-locked large pinch targets at roughly 60–160 cm viewing distance. Compass ring 65 cm diameter (default), safe placement on floor close to work area; ring and location presets shown only in calibration. Localized status tag at panel edge approx 20–32 cm wide (default), high contrast; no full-screen HUD. Compare actual baseline and current position in the same world coordinates.
- Sun path: sparse local arc and markers, visible only on seasonal inspection; avoid requiring user to look overhead for main task. Color design limited to bright teal, coral, amber, white and line/pattern distinctions; black cannot function as an opaque surface on waveguides.

## Hands and input
- Move panel: SIK pinch/grab and drag over the roof plane, with boundary and obstacle checks; release updates comparison.
- Tilt panel: SIK slider or large pinch-drag handle, 10–40 degrees; quantize within 1 degree (default). Show geometry and shading immediately. Provide a model-selected tilt target within this physical range, not an unqualified annual optimum; if latitude or model target falls outside it, show that the mechanism limit is active.
- Rotate panel orientation: SIK world-locked control; use north offset to show equator-facing reference (south in northern hemisphere, north in southern hemisphere).
- Season and time: big pinch presets for June 21 / December 21 with 9, 12, 15 local solar hours (default); inspect sampled winter 10:00–15:00, at 30-minute intervals (default).
- Calibration: pinch the location pill to cycle geographic preset, or adjust latitude slider; drag the compass ring with a standard SIK interactable constrained to yaw (no custom two-hand motion). A safe shadow-direction alignment stand-in may be a pair of markers on the floor; reject near-overhead/no-shadow conditions. Simulated preset selection never requires network.
- Targets are big and highlight when aimed at.
- Voice (if any) and the button that does the same job: no voice required.

## When things show
- Start: one short on-roof instruction, initial obstruction and affected substring indicators, panel-side status.
- Inspect: show calculated current shadow volume, specific blocked-cell/obstacle causal rays and 3-substring indicators; display shaded sample fraction and modeled clear beam contribution (not measured power or a universal bypass guarantee).
- Move: continually refresh at a throttled rate while grabbing; complete recomputation on release.
- Clear: when no known obstacle blocks any modeled sample across all sampled daylight winter window times, show "Clear in sampled winter window" with green/teal footprint and one nonmusical confirmation chime; do not say 100% safe or drill-ready. If no daylight/invalid geometry, show unavailable and never give clear.
- Tilt: display angle relative to bounded modeled recommendation during adjustment; spatial cue only on a newly achieved modeled condition.
- Calibration: show location, latitude, preset, north ring, and current mode when requested; hide when returning to main panel task.
- If something needs attention out of view: small peripheral return arrow when panel direction is outside the 35-degree threshold; disappears when the panel returns to view. This is the only peripheral/head-following exception.

## Model and performance
- Pure TypeScript core in Assets/Scripts/Core, independent of Lens APIs. Use consistent centimeters and coordinate conversion. NOAA-style position with leap year support and robust azimuth; ray-box/cylinder geometry (or matching conservative box approximation disclosed); shadow mesh from projected vertices; panel plane basis for actual tilt and orientation.
- Three illustrative protected substrings with sampled cell positions (e.g., 6 x 10 grid, default) and deterministic per-substring shading fractions. Show both geometric shading and an explicitly simplified direct-beam substring/bypass-risk proxy; no guaranteed binary diode behavior. Use direct normal irradiance proxy weighted by beam incidence, daylight only. Compare normalized relative modeled potential, not annual measured kWh. Optional 365-day relative clear-sky geometry estimate only if calculation sampling, irradiance assumption and limitations are shown; never invent weather data or a 550 W nameplate for the generic panel.
- Cache time/preset sun vectors, reuse meshes and buffers, limit ray and polygon updates, use lightweight primitives, no costly external assets, and profile instead of promising 60 FPS on an 8 GB laptop. Stop adding features if preview responsiveness suffers.

## Done criteria
Each one can be checked in Lens Studio's preview.
1. DC-1 Initial shade: start with a rendered panel in a modeled winter-solstice shadow; at least one of the three substring indicators flags blocked samples, linked to the matching obstruction. A label explains the simulated rooftop.
2. DC-2 Move and recover: pinch-drag the panel to a calculated clear location without leaving rooftop bounds or intersecting obstacles; current and baseline comparison recompute. The sampled 10:00–15:00 winter interval can clear if geometry permits; only a verified clear condition turns the footprint teal and emits one chime.
3. DC-3 Seasonal comparison: select June and December presets at the same solar noon and same northern location; winter is lower and a known obstacle casts a longer shadow. Time selection visibly changes shadow direction/length rather than a static animation.
4. DC-4 Tilt: move the handle through the learner's 10–40 degree range, verify actual panel pitch and live beam/shade proxy; recommendation is bounded and the cue is triggered only when the modeled target is reached.
5. DC-5 Reach/input: use standard SIK one-hand pinch and drag on placement, tilt, time and calibration controls in Interactive Preview; confirm accessible hit targets and no required two-hand gesture. LEAF simulates these controls where supported; manual viewport walkthrough verifies legibility.
6. DC-6 Return arrow: turn view beyond the 35-degree threshold, verify small directional return cue; face the panel and verify it removes itself.
7. DC-7 Global calibration: at local solar noon, compare northern winter at Multan to southern winter at Sydney. Northern winter preset is December and the horizontal shadow points broadly north; southern winter is June and points broadly south. The bounded tilt target recalculates from location, the compass ring shifts world-relative shadow direction; test no-sun handling, and confirm hardware/preview mode labeling.

## Out of scope
- Actual rooftop survey, structural engineering, electrical installation instructions, drilling authorization, edge/fall advice, panel manufacturer IV curves, weather, long-term irradiance or savings forecasts, or field-validated energy delivery.
- Live obstacle recognition, two-hand custom gestures, GPS or compass accuracy validation in Laptop Preview, and direct sun-gazing. Real-world use requires independent site measurement, safety and professional solar assessment.
- No web, mobile application, extension, cloud backend, paid APIs, head-locked dashboard, personal location recording, identifying or following people.

## Risks and open questions
- Hardware-specific navigation permission, heading uncertainty, calibration and tracking drift remain unverified; real glasses not available. Solely preview-validated logic can be called proven.
- Tilt and shading proxy limitations, imperfect true-north alignment, uncertain obstacle geometry and weather make the results screening/planning guidance rather than installation guarantees.
- GUI density and RAM on the 8 GB laptop are constraints; if necessary declutter the arc and reduce shadow mesh update rate. Keep the main causal ray/substring moment.
- Numerical tests must handle horizon/polar conditions and orientation/angle wraparound, even when presets are temperate.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 3 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources

Round 3 override: follow the event's stricter under-2-minute requirement; target 110 seconds of real Interactive Preview footage. The template's older 3-minute instruction is not the Round 3 constraint. Verify current event rules before submission.
