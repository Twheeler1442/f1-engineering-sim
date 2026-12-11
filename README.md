# APEX FORGE: F1 Engineering Sim

A browser-based Formula-style car engineering simulator. Build a car part by part, mix parts from any era, set it up for a real circuit, test it in a virtual lab and read the telemetry. Everything runs client-side in a single HTML file: a real-time 3D garage (three.js r128) on top of a pure-JS engineering model in SI units.

![Garage](docs/screenshots/garage.png)

## Run it

| Option | How |
|---|---|
| Open the build | Open `index.html` in a recent desktop or mobile browser. It loads three.js r128 from jsDelivr. |
| Offline | `./build.sh vendor/three-r128/ test.html`, then open `test.html`. |
| GitHub Pages | Settings > Pages > Deploy from branch `main`, folder `/`. `index.html` is the app. |

Designs, versions and per-circuit setups save to the browser's localStorage.

## Features

| Area | What it does |
|---|---|
| **Build** | 8 original cars to start from and about 90 inspectable parts in a hierarchy (chassis, power unit, gearbox, suspension, brakes, floor, wings, cockpit, driver). Exploded view, X-ray, section cut, labels, part passports with mass and function. |
| **Workshop** | 14 geometry and component parameters (wheelbase, track, wing span and chord, pod inlet, floor depth, diffuser angle, disc size, boost, rev limit, gear count, wheel covers). Each one feeds the physics model. |
| **Era mixing** | 5 rule packs plus Outlaw. Any chassis, power unit (V8, V10, V12, turbo 1.5, hybrid 1.6, 2026 hybrid, electric), tires, wings and floor on any car. Styling: body, nose, sidepods, airbox, head protection, wheels. |
| **Circuits** | 40 real F1 circuit centerlines, 2026 calendar first (22 rounds), plus 3 original test tracks. Minimum-curvature racing line, corner and straight statistics. |
| **Setup** | Wings, ride heights, springs, roll split, dampers, camber, pressures, brake bias, final drive, fuel, ballast. Save a setup per circuit; coordinate-descent optimizer per circuit. |
| **Tires** | Compound windows, grip, wear and heat; construction cross-section; grip versus temperature curve; 10-lap soft/medium/hard stint comparison. |
| **Test lab** | Wind tunnel (downforce, drag, balance, ride-height maps, illustrative streaklines), dyno and heat soak, proving ground, heave rig (porpoising), parameter sweeps. |
| **Telemetry** | Speed, throttle and brake, gear, lateral and longitudinal g, ride height, brake and tire temperatures, energy, with run-to-run comparison and 3D replay. |
| **Livery** | 8 schemes, original sponsor names, helmet designs and visor tints. No real team liveries or logos. |
| **Sound** | Synthesized engine (firing order harmonics, turbo, EV whine), wind and tire scrub, driven by rpm, throttle and speed. |
| **Rendering** | HDRI image-based lighting, SSAO, bloom, SMAA, floor reflections, contact shadows, film grade, photo mode with depth of field, hide-controls mode. |

| Driver | Period car with modern bodywork | Tires |
|---|---|---|
| ![Driver](docs/screenshots/driver.png) | ![Period car](docs/screenshots/period-car.png) | ![Tires](docs/screenshots/tires.png) |

## Engineering model (src/core.js)

| Piece | Method |
|---|---|
| Lap time | Quasi-steady point-mass solver, forward and backward passes over 2 laps, friction ellipse, load transfer and axle capacity limits. |
| Aero | Wing, floor and body coefficients with ride-height and rake sensitivity, floor stall. |
| Tires | Load-sensitive friction, temperature window per compound, lumped thermal node per axle, wear. |
| Power unit | Torque curves, gearing, turbo, ERS deploy and regen with energy conservation, lumped thermal nodes. |
| Ride | 1-DOF heave rig with lagged floor force and hysteresis for porpoising. |
| Versioning | Design hash (FNV) on every version and test record. |

## Fidelity, stated plainly

- Lap times are model outputs, typically 8 to 20% slower than real pole times. Monaco lands close; fast circuits run slow.
- Circuits are flat: the source data has no elevation.
- Streaklines in the tunnel are illustrative, not a CFD solution.
- Sound is synthesized, not recorded.
- The cars are procedural real-time geometry, not photogrammetry.

## Repository layout

```
index.html            built app (CDN three.js)
build.sh              assembles index.html from src/
src/head.html         markup and CSS
src/core.js           engineering model, catalog, rules, solvers (no DOM; runs in Node)
src/ui3d.js           3D garage: geometry, materials, rendering, airflow
src/ui.js             app state, panels, charts, telemetry, persistence
src/audio.js          WebAudio engine and ambience synth
src/tracks.js         circuit centerlines (generated from f1-circuits)
src/hdri.js           two EXR environment maps, base64
vendor/three-r128/    offline copy of three.js r128 and the add-ons used
tests/physics.test.js Node checks on the model
tests/e2e.py          headless click-through of the built page
docs/                 original specification and screenshots
```

## Tests

```sh
node tests/physics.test.js
./build.sh vendor/three-r128/ test.html && CHROME=/path/to/chrome python3 tests/e2e.py
```

## Credits

See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Circuit data: f1-circuits by Tomislav Bacinger (MIT). HDRI lighting: Poly Haven (CC0). 3D engine: three.js (MIT).

Not affiliated with Formula 1, the FIA or any team. All car names, liveries and sponsors are original.
