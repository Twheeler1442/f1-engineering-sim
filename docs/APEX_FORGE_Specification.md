# APEX FORGE
## Formula Car Engineering, Research & Racing Simulator

**Master game design and technical development specification — Version 1.0**  
**Genre:** Original engineering sandbox, open-wheel racing simulation, motorsport management and experimental vehicle research laboratory  
**Core fantasy:** Build the fastest, strangest, most technically ambitious Formula-style racing car imaginable; tear it apart down to individual components; understand every system; test it; redesign it; and race it.  
**Development approach:** A modular, visually extraordinary 3D game with transparent vehicle physics, historical technology-inspired eras, and a measurable simulation-to-development loop.

---

## MASTER BUILD DIRECTIVE

Build APEX FORGE as an original Formula-style engineering game in which the car is the central playable object. The user should be able to create a completely new single-seater, choose an engineering era, assemble compatible components, design bodywork and liveries, tune the vehicle, peel away its body, explode the entire assembly, examine moving internals, run virtual experiments, analyze telemetry, and put the finished design on track. Every mechanical or aerodynamic adjustment should have a traceable effect on the relevant modeled behavior, with reasonable trade-offs and failure modes. Cosmetic changes must not secretly alter performance unless the user is actually changing a physical parameter.

This is not a licensed recreation of an existing game, official racing series, manufacturer's car, team livery, track, or proprietary CAD asset. Historical Formula racing technology is a source of conceptual inspiration. Create original cars, brands, championships, tracks, driver characters, interfaces, and geometry; use only original or licensed assets. Era packs in the game use their own explicit rules. Where real historical concepts are mentioned, they are educational context, not claims that a game car matches a real car, or that an era preset exactly reproduces official FIA regulations.

The first implementation uses transparent reduced-order game physics and explicitly labeled engineering approximations. It is not professional computational fluid dynamics (CFD), finite-element analysis (FEA), homologation, a real-world performance certification tool, or a mechanical build manual. Plan advanced solvers as optional validated modules. All simulated metrics and visual overlays must derive from actual game state, model assumptions, calculations, or documented approximations; distinguish illustrative visualization from computed results.

## CONTENTS

1. Product vision, gameplay and modes
2. Interface, visual identity and 3D garage
3. The modular car and exploded-view system
4. Historical technology-inspired eras and regulation engine
5. Component engineering and assembly systems
6. Aerodynamic design and wind tunnel
7. Chassis, suspension, tires, brakes and steering
8. Powertrain, energy, cooling and reliability
9. Setup, telemetry and experimental laboratory
10. Experimental technology and unrestricted engineering
11. Livery and design studio
12. Racing, tracks, driver and team systems
13. AI engineering, design optimization and career
14. Simulation architecture, formulas and fidelity
15. Data contracts, save files, replay and modding
16. Technical stack, repository and setup
17. Roadmap, tests, benchmarks and flagship demonstration
18. Historical reference notes and final builder checklist

# 1. PRODUCT VISION, GAMEPLAY AND MODES

## 1.1 What the game is

APEX FORGE is a motorsport engineering playground where the player owns the intellectual design of an original racing car. Rather than selecting a stock car and adjusting only wing angles, you start with a clean project, select your chassis architecture, choose a power unit, develop suspension geometry, define cooling and aero packages, configure hybrid energy systems when appropriate, choose materials, and assemble the vehicle. You can design an authentic era-inspired racer, an optimized regulated car, or an unrestricted engineering experiment.

The game should make it possible to answer questions through interaction:

- What happens if I combine a lightweight early-era chassis with an advanced suspension system?
- Can a six-wheel car gain mechanical or aero advantages in my fictional ruleset, and what tradeoffs does it introduce?
- What if I design an extreme underfloor tunnel, variable wings, fan-assisted downforce and an enormous hybrid energy system?
- Is added peak power actually worth the cooling mass, drag, energy limits and reliability penalty?
- Why does my car have a great qualifying lap but overheat or lose grip during a long race?
- Can I make the most efficient car instead of simply maximizing downforce?
- Can I beat my original baseline using a controlled development program rather than guessing?

The game must support both visual creativity and meaningful mechanical experimentation. Players who love technical details can inspect and modify individual parameters; casual players can use intelligent presets, templates, explanations and simplified controls. Nobody should need to understand advanced calculus merely to begin constructing a car. Advanced mathematical diagnostics should be accessible to players who want them.

## 1.2 The central gameplay loop

```mermaid
flowchart TD
  A["Choose era and mission"] --> B["Design and assemble"]
  B --> C["Inspect and check compatibility"]
  C --> D["Wind tunnel and engineering tests"]
  D --> E["Drive or simulate on track"]
  E --> F["Analyze telemetry and failures"]
  F --> G["Redesign and compare"]
  G --> B
  F --> H["Race and develop team"]
```

The core loop is meaningful improvement: the player develops a hypothesis, modifies a component or setup, evaluates it, and learns from the result. Every major design revision becomes a version that can be tested against the previous car. A failure is useful feedback rather than a random punishment: the simulation should explain the modeled conditions that produced it.

## 1.3 Game modes

| Mode | Player experience |
|---|---|
| **Engineering Sandbox** | Unlimited experimentation within selected computational/game limits. Build radical cars without career restrictions. Toggle compatibility realism, budgets, wear, penalties and rules. |
| **Era Authenticity** | Choose an era-inspired technology and original regulation pack. Design within its defined powertrain, body, dimension and feature restrictions. |
| **Grand Prix Career** | Start a fictional team, fund research, recruit staff and drivers, manufacture parts, race in original championships and progress through seasons. |
| **Design Challenge** | Solve tasks such as maximum top speed, shortest lap, best endurance, minimal fuel, highest efficiency, or a specified budget. |
| **Research Lab** | Controlled experiments, parameter sweeps, solver visualizations, aero maps, reliability tests, virtual dyno and vehicle comparison. |
| **Historic Timeline** | Progress through broad Formula racing technology archetypes; unlock educational exhibits and era-appropriate options rather than recreating real cars. |
| **Unrestricted / Prototype Division** | Explore mixed-era configurations, experimental systems and hypothetical future technology. Fictional rule exceptions and incompatibilities stay visible. |
| **Race Weekend** | Drive with keyboard/controller/wheel or command an AI driver; practice, qualify, race and review telemetry. |

Offer three complexity presets independent of game mode: **Guided**, **Engineer**, and **Research**. Guided provides plain-language controls, safe parameter limits, recommended packages and explanations. Engineer exposes realistic parameter groups and complete setup pages. Research exposes equations, model assumptions, full telemetry channels, experiment design and sensitivity analysis. All modes run on the same coherent underlying vehicle definition; presets change interface detail and assistance, not hidden game physics.

## 1.4 Progression and experimentation philosophy

Career constraints make tradeoffs interesting: money, manufacturing time, testing time, reliability and rules. Sandbox is deliberately flexible. Players may clone and branch designs without losing originals, switch eras, preview legality, disable cosmetic restrictions, and invent extreme concepts. Do not gate core engineering creativity behind repetitive grinding. Career rewards unlock research capacity, staff, blueprints and facilities, whereas the sandbox makes experimentation accessible from the start.

Introduce distinct objectives: qualifying one-lap pace, race stint pace, top speed, slow-corner grip, high-speed stability, energy efficiency, braking, durability, wet-weather performance and manufacturing cost. These objectives conflict. There is no single universally best car. A car with enormous downforce may be slow on straights; an ultra-low-drag car may struggle in corners. A powerful engine may be thermally inefficient or difficult to drive. A conservative setup may sacrifice one-lap pace in exchange for consistent long-run behavior.

# 2. INTERFACE, VISUAL IDENTITY AND 3D GARAGE

## 2.1 Art direction

The design is an original premium motorsport engineering facility: industrial graphite, black carbon-fiber textures, midnight blue, silver metal, precise technical linework, restrained neon cyan/aqua engineering overlays, amber warnings, red failures and green verified tests. The car itself is beautiful, central and readable: high-quality physically based materials, reflective paint, carbon weave at appropriate scale, tire sidewall detail, movable suspension, brake assemblies, lighting, and era-specific proportions.

Avoid filling everything with meaningless flashing HUD elements. The vehicle remains the centerpiece and the engineer's tools provide precise evidence. Bloom, scan-line effects, glowing paths, and particles are optional and associated with clear data. Use original iconography and typography, readable metric units, accessible color contrast, labeled status states, and reduced motion. Offer a 2D technical view as a fallback when advanced rendering is disabled.

## 2.2 Application shell

- **Top command strip:** Team/project, selected car/version, era/ruleset, sandbox/career mode, unit system, current target track, budget/time, test status, undo/redo, save, settings and command palette.
- **Left navigation:** Garage, Chassis, Powertrain, Aero, Suspension, Tires & Brakes, Electronics, Cooling, Livery, Research, Testing, Race, Telemetry, Design Archive, Career.
- **Center:** Large interactive 3D vehicle canvas, engineering overlays, assembly tree, or track/test environment according to current tab.
- **Right inspector:** Selected object, editable parameters, compatibility, model coefficients, tradeoffs, costs, weight, engineering notes, and warnings.
- **Bottom area:** Bill of materials, performance estimate strip, timeline/telemetry, event console, or test overlays. Keep it collapsible.
- **Quick tools:** orbit, pan, zoom, reset camera, hide/show parts, X-ray, isolate, explode, section cut, measure, compare, undo, view history.

The interface should feel like switching among a mechanical CAD workstation, an analytical engineering lab, a livery studio and a racing simulator without leaving one consistent project. Always show whether a model is assembled, rendered, validated, estimated, tested, or invalid. A deferred performance calculation should show computational status, not made-up numbers.

## 2.3 Garage / showroom

Open on the current race car sitting in a large original industrial test bay. Camera orbits smoothly; wheel/steering positions and ride height can animate. Click any meaningful part to select it. The scene can transition from a dramatic showroom to a bright orthographic workshop, including a service lift, wheel stands, floor grid and scale markers. Different era-inspired garages can have original props and lighting, without copying real teams' workshops.

Primary interactions include rotating the car, switching to front/rear/side/top views, locking the camera to a selected component, showing dimensions, comparing a ghosted previous version, opening a selected part, applying materials, initiating a test, and toggling engineering overlays. Use camera bookmarks for cockpit, engine bay, suspension corners, underfloor, nose, gearbox, and driver's-eye view. The user can choose a clean cinematic screenshot mode with no UI, or engineering mode with labels and data.

## 2.4 Real-time performance strip

The garage displays baseline and predicted values with clear provenance:

| Category | Potential displayed values |
|---|---|
| Mass and packaging | Dry/running mass under selected assumptions, center of mass, front/rear balance, component masses |
| Aero | Downforce and drag at a selected reference speed, aero balance, efficiency, sensitivity to ride height/yaw |
| Powertrain | Engine output at selected operating condition, torque curve, energy capacity, modeled consumption, cooling demand |
| Handling | Estimated braking/cornering capability, balance and stability diagnostics, tire load and temperature model |
| Track | Predicted or measured simulated lap time, straight speed, sector comparison, stint average |
| Reliability | Modeled stress/thermal/wear warnings and component condition |
| Rules | Legal, warning, illegal or unrestricted under the selected fictional rule pack |

Distinguish instantaneous estimate from completed virtual testing. Provide a reference speed and conditions for aero numbers; they are not a constant percentage independent of speed and ride height. Display data source, model version, weather, track and setup version when relevant. Use “not tested” for unavailable metrics. Show ranges/conditions rather than imply unsupported precision.

## 2.5 Build route, setup route and track route

- **Build:** Change hardware geometry, packages, architecture, materials, part choices and compatible technology.
- **Setup:** Adjust available tunable parameters on an assembled configuration, such as wing incidence, ride height, springs, dampers, differential, gear ratios, tire pressures and energy strategy.
- **Test:** Freeze a design/setup snapshot, choose conditions and experiment protocol, run simulation and record output.
- **Drive:** Pilot the snapshot in the driving simulation. Changes made in the garage do not alter a historical run.
- **Analyze:** Compare snapshots and inspect actual telemetry. Create a new branch from a design or setup version.

This distinction is fundamental. A car's architecture, a setup applied to that car, a test configuration, and a race replay are separate versioned entities.

# 3. THE MODULAR CAR AND EXPLODED-VIEW SYSTEM

## 3.1 Car as a true assembly hierarchy

Do not create each car as one giant mesh with interchangeable skins. Model the car as a semantic assembly graph. Every important component has an asset, spatial transform, attachment points, parent, dependencies, physical parameter set, compatible rules, mass/inertia contribution, materials, condition, and visual subassemblies. Different shapes share a component interface rather than assuming every part can fit every chassis.

```mermaid
flowchart TD
  A["Vehicle root"] --> B["Chassis and body"]
  A --> C["Powertrain"]
  A --> D["Corner assemblies"]
  A --> E["Aerodynamic systems"]
  C --> F["Engine, energy, gearbox"]
  D --> G["Suspension, wheels, brakes"]
  B --> H["Cockpit, fuel, cooling"]
  E --> I["Wings, floor, diffuser"]
```

Major assembly categories should include:

- Monocoque or period-style frame, bulkheads, crash structures, cockpit, seat, driver model, harness representation, steering wheel, pedals, roll structure and era-appropriate head protection.
- Nose, front wing, front wing flaps/endplates, bodywork, sidepods, airbox/intake, cooling exits, engine cover, floor, underfloor channels, diffuser, rear wing and supports.
- Front/rear suspension: wishbones, uprights, pushrods/pullrods, rockers, springs, dampers, anti-roll elements, tie rods, steering rack, hubs, bearings, and optional active elements.
- Wheel assembly: rim, tire, hub, axle attachment, brake disc, caliper, brake duct, wheel cover where permitted by a selected pack.
- Powertrain: engine block, cylinder heads, pistons/rods/crankshaft in visual sectional assets, intake/exhaust, turbocharger and intercooler where supported, fuel storage representation, cooling loops, gearbox/casing/gears, differential and driveshafts.
- Hybrid/electric systems: motor-generator, battery/energy store, inverter, power electronics, control unit, cable routes and cooling.
- Electrical/electronic systems: sensors, wiring harness, ECU enclosure, data acquisition, control and telemetry modules.
- Experimental systems: suction fan assembly, movable aero actuators, variable geometry, active suspension, alternative wheel layouts, distributed drive and other game-specific modules.

Detailed fasteners, washers, mounts, connectors, gears, hoses and electrical paths can be added progressively as visually inspectable subassemblies. Not every bolt needs an individual rigid-body simulation; model high-value behavior at the suitable fidelity and give decorative subparts honest labels. The assembly system must distinguish visual, mechanical and simulated granularity.

## 3.2 The signature exploded-car experience

The user presses **EXPLODE VEHICLE**. The camera shifts to an engineering presentation and bodywork peels away. Wings move outward, wheels and suspension separate, the engine cover lifts, powertrain and cooling assemblies become visible, gearbox separates from the engine, and nested internal parts spread into a clear technical arrangement. The exact behavior follows the assembly graph and predefined exploded transforms for each component family. The same car can reassemble smoothly in reverse.

### Explode controls

- Continuous explosion slider from assembled (0) to full inspection spacing (100%).
- Whole-car explode, system-only explode, selected assembly, selected individual component, and nested exploded subassembly.
- Explode by functional group, along longitudinal or radial axes, or via designer-authored presentation paths that avoid excessive overlaps.
- Lock selected components, hide unrelated assemblies, isolate a system, pin selected labels, filter by part type and reset instantly.
- Timeline playback, slow-motion explode/reassemble and step-by-step assembly order.
- X-ray materials for bodywork, ghosted outer shell, cutaway cross sections, and an adjustable clipping plane on any axis.
- Toggle internal labels, part numbers, materials, masses, temperature/pressure/force overlays, and physical versus decorative subcomponents.
- Click a part from the 3D view or assembly tree; highlight its mount and dependencies in both directions.
- Compare two versions in split view or ghost overlay: changed parts highlighted; display mass, predicted performance and geometry changes where meaningful.
- Switch to service mode: identify components that must be removed before reaching a selected part, show dependency sequence and estimated game service time.

Exploded positions are renderer/inspection transforms and **must never modify the authoritative physical build or simulation behavior**. The user explicitly edits the underlying assembly when intending a design change. A detached component in visualization is not a physically damaged car. The same principle applies to clipping, transparency and camera overlays.

## 3.3 Component inspector

Selecting an engine piston, brake rotor, underfloor channel or suspension arm opens a concise engineering passport:

| Field | Example meaning |
|---|---|
| Identity | Part ID, name, category, version, parent assembly |
| Geometry | Parametric dimensions or named package family, display units |
| Material | Visual finish plus modeled density/stiffness/thermal category where supported |
| Physical properties | Modeled mass, center position, inertia contribution, limits and condition |
| Interfaces | Mount points, socket types, dependencies, incompatible components |
| Parameters | Adjustable options and valid ranges under the selected game rules |
| Functions | What the part actually contributes to the simulation |
| Failure modes | Defined game wear, overheating, load or reliability consequences |
| Cost | Fictional development/manufacture/service cost and time if applicable |
| Evidence | Last completed tests, configuration and measured game results |

Provide direct controls to isolate, explode, edit, replace, duplicate into a new variant, compare, add to favorite parts, and open corresponding test results. Advanced user-defined parts are constrained by geometry and solver adapters. If a mesh is edited without an associated resolved physical model, flag it as a cosmetic or unevaluated geometry rather than silently assign plausible performance.

## 3.4 Real-time working internals

Add engineering animations that enhance understanding:

- Engine cross-section with pistons, connecting rods and crankshaft moving from simulated RPM and phase; avoid claiming combustion CFD if illustrative.
- Turbocharger cutaway with modeled shaft speed/boost state where supported.
- Gearbox animation demonstrating current selected gear and shaft rotation; gear engagement must reflect actual state.
- Steering rack, tie rods and upright motion based on steering input and modeled geometry.
- Pushrod/rocker/damper motion based on suspension displacement; distinguish visual kinematics from full physics fidelity.
- Brake disc rotation and heat coloration using actual modeled brake temperatures.
- Cooling and oil paths shown as animated flow lines from modeled circuit state, clearly labeled schematic when not fluid-resolved.
- Electrical energy paths between motor, energy store and controls based on modeled flow and state of charge.
- Underfloor pressure coloration or airflow glyphs from declared aero model data, not fake CFD.
- Stress, wear and damage highlights tied to validated simplified diagnostics.

All displays use the engineering model's versioned time series. A paused view has a stable simulation time. A slow-motion replay can interpolate visual transforms without inventing new solver results. Use legends and labels to differentiate actual computed data, schematic illustration and approximate estimation.

## 3.5 Assembly and geometry validation

Parts have typed mount sockets and compatibility constraints: e.g., chassis envelope, wheelbase category, track-width bounds, powertrain interface, axle layout, suspension attachment, cooling capacity, tire/rim fit, mass distribution, packaging clearance and power supply. Detect impossible or unsupported combinations and explain why. A sandbox can permit unconventional arrangements if the corresponding model supports them; it must not pretend combinations are physics-valid when a required model is absent. Offer a clearly labeled visual-only prototype mode for unsupported geometry that cannot be raced or assigned performance until it has a valid model.

Users can edit dimensions within defined model ranges or choose parametrically generated variants. Geometry parameters are reflected in compatible render meshes, collider/kinematic definitions and model inputs. For full arbitrary CAD-like modeling, plan a later editor with constraints, mesh validation and solver adapters rather than promise arbitrary shapes yield physically reliable aero. Add undo/redo for design changes, with versioned tests and invalidation of derived results.

# 4. HISTORICAL TECHNOLOGY-INSPIRED ERAS AND REGULATION ENGINE

## 4.1 Comprehensive timeline

The game offers a timeline of technology archetypes extending from early postwar single-seaters to speculative future prototypes. These are original fictional packs inspired by broad historical Formula racing developments, not exact year-by-year FIA rule reproductions. Make each pack mechanically distinct: available architecture, engine choices, materials, tires, aero, controls, reliability and test tools. If later implementing a rule-accurate mode, research the specific season's official regulations and version the exact source.

| Era pack | Approximate inspiration | Engineering identity / available design options |
|---|---|---|
| **Foundations** | 1950s | Front-engine and early rear/mid-engine archetypes, simple frames, period intake/exhaust, skinny tires, mechanical setup, basic aerodynamics |
| **Revolution** | Early-to-mid 1960s | Rear/mid-engine architecture, lighter original structures, emerging chassis designs, changing weight distribution, improved suspension and tires |
| **Wing Age** | Late 1960s–mid 1970s | Large wings, early downforce tradeoffs, varying attachment/body shapes, slick-tire-inspired options, radical chassis experimentation |
| **Ground Effect** | Late 1970s–early 1980s | Underbody tunnels, ride-height-sensitive aero, dramatic floor configurations, side sealing experiments in appropriate fictional rules, fan concepts |
| **Turbo & Carbon** | 1980s | Turbocharged power, turbo lag, heat and cooling challenge, composite chassis, gearbox/reliability and boost constraints |
| **Electronics Frontier** | Late 1980s–early 1990s | Advanced electronics, driver-assistance experiments, active-suspension-inspired modules, high-revving engine families, complex chassis setup |
| **Naturally Aspirated Evolution** | Mid-to-late 1990s | V8/V10/V12-inspired packages in selected packs, sophisticated aero, mechanical grip, era-specific control restrictions |
| **High-RPM Refinement** | Early-to-mid 2000s | High-revving engines, intensive aero development, complex race/stint strategy, increasingly developed materials and electronics |
| **Efficiency & Recovery** | Late 2000s–early 2010s | V8-era-inspired configurations, energy recovery experiments, aero simplification or development opportunities depending on pack |
| **Hybrid Breakthrough** | 2014–2016 inspiration | Turbo-hybrid architecture, energy store/MGU-inspired functions, thermal efficiency and energy management requirements |
| **High Downforce Hybrid** | 2017–2021 inspiration | Wider advanced aero concepts, high-speed aero balance, power-unit energy and tire/suspension interactions |
| **Underfloor Resurgence** | 2022–2025 inspiration | Ground-effect-inspired underfloor grip, ride-height/porpoising tradeoffs, modern tire/chassis geometry and energy constraints |
| **Active Aero Transition** | 2026 inspiration | Driver-adjustable aero modes, stronger electrical contribution in fictional power-unit packs, reduced drag versus downforce modes, energy management |
| **Future Prototype** | 2030+ fictional | Experimental electric/combustion/hybrid options, advanced control systems, novel materials and all unlocked research concepts |
| **Outlaw / Unlimited** | Cross-era fantasy | Mix permitted simulated architectures across packs, create extreme original prototypes, tune custom rule packs and maximum design freedom |

Educational notes should explain why each technology changes vehicle behavior, using original diagrams and authored examples. Optional museum mode shows an original example car for each pack and allows side-by-side exploded comparisons. The player can inspect the evolution of frame/monocoque, suspension, tire geometry, engine architecture, aero philosophy and energy systems without reproducing a real historical race car.

## 4.2 Regulation packs

A ruleset is a data-driven collection of game constraints with stable ID, version, era, allowed components, enabled features, envelope bounds, performance-related restrictions, fuel/energy assumptions, event procedures and scoring. It applies independently of the car's aesthetic. Provide a legality inspector which reports each pass, fail, warning, unsupported check and specific component. A car can be illegal under one pack and legal in another. In unrestricted mode, rules violations remain informative while engineering-model compatibility still matters.

Possible rule dimensions: vehicle mass and width limits; wheel count/size; power-unit family, displacement category and power/energy limits; front/rear aero geometry envelopes; floor and diffuser rules; movable versus fixed aero; active systems; tire compounds and allocation; permitted control assistance; fueling and energy strategy; manufacturing cost and testing time; dimensions and packages of period safety structures within the fictional game. Version every rule pack; do not silently reinterpret older saved races after changes.

## 4.3 Era migration and mixed technology

Allow a user to clone a car and migrate it to a later pack. Show what becomes illegal, newly available or mechanically incompatible. Retain the original as a historical artifact. In Outlaw mode, allow experimental engineering such as a classic V12-inspired engine in a carbon-composite floor-effect chassis, a lightweight six-wheel concept or a fan-assisted hybrid with articulated aero—provided the relevant game physical models exist. Clearly flag impossible mounts, unsupported solver configurations, cooling and mass/energy tradeoffs. This is not a magic stat stacking system; technology has penalties as well as benefits.

# 5. COMPONENT ENGINEERING AND ASSEMBLY SYSTEMS

## 5.1 Chassis architecture

Choose an original chassis base: period tube frame, lightweight frame/monocoque approximation, metallic monocoque, composite shell, modern composite monocoque, or custom experimental platform. Expose wheelbase, track width, packaging envelope, modeled stiffness category, mass distribution, ballast slots, cockpit position, center-of-mass estimate and crash-structure package under the game's rules. Chassis changes influence fitment, mass/inertia, stiffness approximation and aero geometry. Material choices have modeled density, stiffness, durability, thermal behavior and fictional cost, not just cosmetic labels.

For realism, the chassis connects components through mount sockets rather than free-floating positions. Geometry modifications update dependent sockets and envelopes; incompatible parts require adjustment or replacement. A wheelbase change can impact inertia, weight transfer, cornering response, floor design and track-specific performance in the modeled approximation. Provide reasonable parameter ranges and warnings outside calibrated behavior.

## 5.2 Parts library and parametric design

Each part family offers templates, variants and adjustable parameters. Examples: wing span/chord/incidence within permitted envelopes; suspension geometry category and spring/damper values; cooling duct area; rim and tire dimensions; engine maps; gear ratios; material category; battery/energy capacity; hybrid power delivery; body shape. A template declares supported range and dependency relationships. Generate visual geometry from validated parameters where feasible. For unsupported arbitrary edits, store visualization-only status until a compatible physics adapter is available.

The parts catalog is searchable by era, system, compatibility, weight, cost, reliability, performance objective and saved favorites. The player can build and save named assemblies (high-downforce aero package, endurance cooling package, qualifying powertrain, low-mass suspension). Career part age and inventory can track wear and development, but sandbox allows unlimited replacement. Original component branding and custom part labels are player-authored.

## 5.3 Bill of materials, budget and mass properties

Every installed simulated part contributes appropriate mass and position, plus modeled inertia. Compute total mass, front/rear static load distribution and center of mass from the assembly. Maintain unit consistency and avoid summing visual decorative part masses twice when a parent aggregate includes them. Store the mass accounting assumptions (e.g., driver/fuel/fluids/ballast) and reference state. Expose a mass breakdown chart by system and a 3D center-of-mass overlay. When a heavier engine is chosen, assess effects on balances, cooling, reliability and packaging rather than subtracting an arbitrary score.

Career system tracks design research, build cost, manufacture/service lead time, part inventory, wear and repair. Costs are fictional game balancing values, not real-world price estimates. Simplified strength/stiffness and durability models can introduce design tradeoffs such as lightweight components having narrower modeled operating margins. Never present these abstractions as real structural certification.

# 6. AERODYNAMIC DESIGN AND WIND TUNNEL

## 6.1 Full aerodynamic customization

The aerodynamic system is one of the game's primary design laboratories. Players can select and adjust front wings, rear wings, floor, diffuser, sidepods, bodywork, cooling exits, brake ducts, air intake, wheel fairing packages in suitable modes, beam elements, endplates and device-specific geometry. Each supported parametric part changes its geometry and defined aero coefficients/maps consistently within calibrated ranges.

| Control | What it changes in the game model |
|---|---|
| Front wing incidence/flap setting | Front downforce, drag, balance and possible stall behavior in the selected map |
| Rear wing incidence/flap setting | Rear downforce, drag, high-speed balance and efficiency |
| Wing profile/package | Coefficient response, aspect/geometry choices and modeled sensitivity |
| Floor/tunnel package | Underbody force, ride-height/pitch/yaw sensitivity and pressure distribution approximation |
| Diffuser geometry | Expansion/effectiveness map, balance and possible separation risk in supported model |
| Sidepod/engine cover shape | Body drag, cooling airflow model and component packaging |
| Cooling openings | Cooling capacity versus drag/flow interference trade-off |
| Ride height/rake | Underfloor operating point, suspension clearance and aero balance |
| Active wing mode | Terrain/zone/control-state-dependent drag and downforce map, actuator mass or game limitations |
| Fan-assisted systems | Modeled suction force, energy demand, heat, reliability and rule checks |

The user changes **design parameters** and **setup parameters**, not simply a magic downforce number. A simplified Guided slider can translate “More Downforce” into a documented group of compatible settings, while Engineer mode exposes the actual options. A design target field allows the user to request desired downforce/efficiency and run bounded optimization, but the system must report infeasible targets or rejected candidates instead of guaranteeing performance.

## 6.2 Canonical force conventions

Use a consistent vehicle coordinate system and unit convention. For an initial aero model, define a positive downforce coefficient `C_DF`, positive drag coefficient `C_D`, air density `rho`, reference area `A`, relative airspeed `v`, and dynamic pressure `q = 0.5 * rho * v^2`.

```text
Downforce magnitude = q * A * C_DF
Drag magnitude      = q * A * C_D
Aero efficiency      = C_DF / C_D  (when C_D > 0)
```

Forces are applied with correct directions at appropriate modeled locations. Split total downforce into front/rear contributions or use a center-of-pressure representation, account for relative wind, and preserve consistent sign conventions. Coefficients are functions of configuration and operating conditions—ride height, pitch, roll, yaw, steering, wing mode, speed range and other supported inputs. Do not assume coefficients are constant across every regime. Some experimental devices contribute nonstandard speed dependence; define those terms separately to avoid double-counting.

## 6.3 Virtual wind tunnel

Create a dramatic original wind tunnel with the car on a moving-floor visual stage, rotating wheels, variable fan flow, lighting, pressure-color options and synchronized data panels. The player chooses wind speed, air density or environmental preset, yaw, steer, ride height, pitch, roll, wing settings, wheel rotation and aero mode. A run calculates reduced-order forces and maps over selected conditions, stores versioned outputs, and visualizes measured model behavior.

Wind tunnel display modes:

- Flow visualization (schematic arrows/streamlines labeled illustrative unless a real solver or validated field is implemented).
- Force vectors and front/rear aero balance; display center of pressure and magnitudes.
- Pressure surrogate overlay where defined and documented; no fabricated finely resolved pressure field.
- Wake/drag visual indicators and dirty-air sensitivity where a supported approximate model exists.
- Underfloor cutaway with tunnel geometry and modeled ride-height operating point.
- Front/rear wing comparison, drag/downforce polar, contour plots, and parameter sensitivity sweeps.
- Compare baseline vs modified configuration at identical conditions; highlight measurable differences.
- Surface temperature or cooling visual, sourced from modeled thermal state when applicable.

For first release, use bounded aerodynamic coefficient maps and calibrated surrogate response functions. Add a documented validation suite checking limiting conditions, drag positivity, reasonable trends, interpolation continuity, and supported ranges. The visualization must say “reduced-order aero simulation” or “schematic flow.” Later: implement 2D section solver, panel method for suitably simplified geometry, precomputed data tables or optional external CFD integration. No claims of professional-grade CFD accuracy without appropriate validation.

## 6.4 Aero map and porpoising experiment

Build an interactive map for ride height versus speed, pitch, yaw, and selected wing setting. The user can sweep two variables, inspect downforce, drag, balance and model limits, and save a preferred operational window. To simulate an underfloor instability concept, define a nonlinear downforce response that may fall off below a certain clearance, suspension dynamics and damping; let the coupled dynamics determine oscillation in the modeled system. Do not simply trigger a scripted bouncing animation or universally assume every low ride-height car porpoises. Display a time series of ride height, downforce, vertical acceleration and modeled floor state, with uncertainty and fidelity labels.

# 7. CHASSIS, SUSPENSION, TIRES, BRAKES AND STEERING

## 7.1 Suspension laboratory

Support original double-wishbone-style independent corner assemblies, pushrod and pullrod packaging, period-appropriate layouts, and experimental alternatives when the solver supports them. Each corner has a defined kinematic transform, spring/damper model, wheel/unsprung mass, travel range, bump stop and alignment parameters. The player can inspect the actual moving geometry in a cross-section view and see the relationship between sprung chassis movement and tire contact.

| Setting | Interface and modeled tradeoff |
|---|---|
| Front/rear ride height | Clearance, aero operating point, suspension travel; excessive lowering may bottom out |
| Spring rate | Platform stability versus mechanical grip and compliance |
| Damper bump/rebound | Transient displacement control, kerb response and oscillation; not a static spring |
| Anti-roll stiffness | Front/rear load transfer distribution and balance |
| Camber | Tire contact behavior in the approximate model, temperature and load sensitivity |
| Toe | Turn-in/stability and modeled scrub/drag/wear tradeoffs |
| Caster/steering geometry | Response/steering feel where supported; expose only validated model behavior |
| Suspension travel/bump stops | Clearance and response under load, prevent support outside defined range |
| Wheelbase and track | Chassis packaging, inertia, load transfer and handling |
| Active suspension | Experimental controlled ride-height/platform model with actuator demand, limits and failure conditions |

Use front/rear and per-corner lock controls. Include a kinematics visualizer that lets the player dial steering, compression, rebound and chassis attitude to inspect geometry. If camber gain, toe curve, roll center, anti-dive or anti-squat are not actually solved, label them as template-derived properties. A later kinematic solver may calculate them from validated hardpoints. Do not give advanced slider options simulated effects that are not implemented.

## 7.2 Corner rig and seven-post-inspired test

Create a virtual corner rig: select one corner, apply a controlled vertical displacement or game test force, inspect travel, tire load, damping response and bump-stop behavior. Extend to a multi-axis suspension test environment inspired by real engineering facilities; use scripted road/force excitations, and record oscillation and load time series. A test can replay kerb crossings, braking pitch, high-speed aero compression and uneven surfaces. Compare versions under the same excitation, showing response plots and animation. The game model is a teaching approximation, not a laboratory equipment replica or measured suspension certification.

## 7.3 Tire system

Tires are a dynamic part of the vehicle, not a simple permanent grip multiplier. Define tire family, size, compound, condition, temperature state, pressure, load sensitivity, wetness behavior, slip behavior and wear. Use calibrated game parameters, not confidential tire-maker data. Each era pack offers original period-inspired tire sizes and compounds. Build a tire inspector with cross-section, compound selection, contact patch visualization, temperature and wear display, and history across a stint.

- Compound choices: qualifying-oriented, soft, medium, hard, intermediate/wet and period-specific alternatives.
- Grip depends on vertical load, temperature, slip, surface, tire state and pressure in the chosen model.
- Include load sensitivity: doubling vertical load need not double available lateral force; document the approximation.
- Approximate combined longitudinal/lateral grip using a friction ellipse or validated slip model; avoid unlimited simultaneous braking and cornering.
- Model tire temperature evolution from simplified energy generation and cooling; distinguish surface and bulk temperatures only if actually modeled.
- Model wear from appropriate load/slip/temperature/usage terms with bounded coefficients. Degradation is a game simulation, not a real manufacturer's prediction.
- Include wetness and track grip effects, warmup behavior, pressure constraints and era-dependent tire rules.

Telemetry per wheel can show vertical load, speed, slip ratio/angle, force components, temperature, wear estimate, pressure setting and contact state. If only aggregate axle values are modeled in a simplified mode, clearly identify that scope rather than fabricate four independent signals. In an educational overlay, show friction circles/ellipses and how reaching the grip limit changes available force.

## 7.4 Brake engineering

Build a braking subsystem with front/rear brake package, rotor and caliper design category, mass, cooling ducts, material class, brake torque capacity, brake bias, temperature and fade/wear approximation. Expose brake bias, permitted brake pressure setting, pedal/assistance settings under pack rules, and brake cooling choices. Support engine braking and regenerative braking coordination where relevant. Visualize brake discs heating/cooling from modeled energy. Under repeated hard stops, thermal dynamics may reduce modeled effectiveness or increase wear. Brake lockup is linked to wheel slip/available grip rather than pure random chance.

Support braking tests: straight-line braking distance under stated game conditions, temperature accumulation, recovery, braking-in-corner limitations and front/rear balance comparison. ABS-like assistance and brake-by-wire behavior are selectable only under appropriate fictional era/experimental rules and implemented controller support.

## 7.5 Steering and differential

Expose steer ratio, response/assistance, lock limits, differential architecture, on-throttle/off-throttle locking behavior or appropriate simplified parameters, and torque distribution for supported layouts. Distinguish understeer tendency, oversteer tendency, yaw response and traction. A diagnostic should use the actual modeled slip, steering, lateral acceleration and yaw/trajectory data, not declare a handling issue purely from one chosen slider. Differential changes can affect acceleration out of corners, stability and tire behavior; define their implementation according to solver fidelity.

# 8. POWERTRAIN, ENERGY, COOLING AND RELIABILITY

## 8.1 Powertrain architecture menu

Players should be able to design thousands of original engine/powertrain combinations within supported parametric families. Era packs determine which are permitted; unrestricted mode opens additional simulated architectures.

| Powertrain family | Main gameplay / engineering variables |
|---|---|
| Period inline and V-engine concepts | Engine position, cylinder family, displacement category, torque/power curves, mass, cooling, gearing |
| Naturally aspirated V6/V8/V10/V12 concepts | Power curve, RPM limit, throttle response, mass/volume, fuel use, reliability model |
| Turbocharged combustion | Boost/map, transient response, cooling, energy use, thermal constraint, reliability |
| Turbo-hybrid | Engine/motor split, recovery/deployment maps, battery capacity/state, inverter/cooling, packaging and mass |
| Hybrid alternative layouts | Motor architecture, energy recovery modes, controller and permitted deployment limits |
| Electric prototype | Motor torque curve, battery capacity, power cap, thermal derating, energy efficiency, mass |
| Experimental powertrain | Supported fictional high-revving, alternative layouts, rotary-inspired or distributed-drive concepts; explicitly hypothetical |

The first release uses parameterized powertrain maps and simplified thermal/reliability models. It does not solve the full combustion cycle or provide real engine modifications, fabrication instructions or validated output. Avoid unbounded changes outside the declared game model. Advanced research can add a simplified cycle simulator, but keep that separate from measured real-engine claims. Visual internal asset types must match the chosen architecture (e.g., piston animation for combustion, rotor/stator view for electric).

## 8.2 Engine workshop and virtual dyno

The engine workshop opens an exploded power unit with clickable intake/exhaust, cylinders, crank, turbo, gearbox connection, cooling and control components. The user can change supported package variables, select maps, inspect modeled torque/power/consumption curves, compare architectures and test a dyno sweep. Use consistent units and conversions. For rotational speed `omega` in rad/s and shaft torque `T` in N·m:

```text
Shaft power P = T * omega
omega = RPM * (2*pi / 60)
```

The dyno graph displays RPM, torque, power, modeled efficiency/consumption, thermal load and limits at defined conditions. Peak power is not an independent magic input if the torque curve already determines it. Changes to weights, cooling, energy and endurance budgets should propagate into the actual game model. Add transient throttle/boost response, rev-limit behavior and power derating in appropriate modules. For a constant-load test, show thermal response and reliability warnings rather than implying a dyno number holds forever.

## 8.3 Gearbox and drivetrain

Support manual/sequential-style period packages, modern paddle-shift-inspired packages, declared gear counts, individual forward gear ratios, final drive, shift strategy, shift latency, drivetrain efficiency and differential. Gearbox changes determine wheel torque and speed mapping; do not merely add percentage acceleration. In idealized terms, wheel torque is engine/motor torque multiplied by gear and final-drive ratios and modeled drivetrain efficiency, with losses and traction limits. Use consistent energy/force accounting. A gear chart plots usable speed/RPM range and shift points. The player can test short gearing for acceleration versus longer gearing for straights, choose auto shift strategy, and compare actual simulated segment performance.

## 8.4 Hybrid energy laboratory

Expose a schematic and real-time graph of engine power, motor assistance, regenerative energy, battery state of charge, power electronics, control strategy and thermal state. Configurable parameters include energy capacity, permitted discharge/charge power, efficiency, recovery level, deployment plan, cooling and mass. A track strategy editor assigns energy usage to straights or acceleration zones, with automatic optimization under defined game rules. Enforce energy conservation in the model: store cannot deploy more energy than available, power limits and losses apply, and regeneration cannot simultaneously create unlimited extra net energy. Record energy budget over the lap and stint.

When battery/energy state approaches a threshold or thermal limits, show actual modeled derating and explain why. Allow era-inspired rules for energy recovery/deployment and fictional unrestricted systems. Do not reuse the same rules across every pack merely for convenience.

## 8.5 Fuel and thermal systems

Fuel mass affects running mass and balance; consumption follows the selected reduced-order engine/map model and session demand. Track starting fuel, remaining fuel, fuel-use strategy, and refueling only when fictional rules permit it. Thermal nodes can include engine, coolant, oil, brakes, tires, intercooler and battery. First use a lumped heat-balance model with generated heat, thermal capacity and cooling terms tied to conditions. Cooling duct/radiator choices affect heat removal and body drag/mass in the defined approximation. Do not present schematic flow as solved fluid dynamics.

Create a thermal diagnostic overlay highlighting component temperatures and configurable warning/limit ranges. In the dyno, wind tunnel or stint replay, the user can identify thermal bottlenecks, increase cooling or adopt a less aggressive map and compare effects under identical conditions. Weather, traffic and speed can change cooling effectiveness when modeled. Thermal warning, power derating and wear are explicit state transitions, not random cosmetic red effects.

## 8.6 Reliability, wear, damage and service

Each supported component has a condition state and a documented game degradation model. Use distance, time, load, modeled temperature and event damage where appropriate. Avoid unexplained random catastrophic failure; if stochastic reliability is used, seed it and disclose the risk model. Track wear in engine, gearbox, brakes, tires, suspension/experimental actuators and aero damage. Consequences may include reduced performance, altered aero balance, vibration/handling degradation, derating, inability to continue, or required repair. In an unrestricted sandbox, allow wear/damage toggles without changing comparisons silently.

The service mode presents an ordered exploded-view repair plan, replacement inventory, component condition, time and fictional cost. Crash damage, if developed, is separate from the explode inspection mode. It may detach supported mesh/physics elements, alter aerodynamic/handling properties, or remove a car from a race. Do not depict decorative damage as certified crash simulation. Keep physical collision model bounds and performance manageable.

# 9. SETUP, TELEMETRY AND EXPERIMENTAL LABORATORY

## 9.1 Full race setup screen

The user can tune every supported setup group through a professional engineering workstation. Each setting shows units, legal/physical range, current value, baseline value, why it matters, and which subsystem depends on it. Guided controls can translate objectives (e.g., more high-speed stability) into inspectable proposed changes. Expert controls accept exact values with validation. Allow axle/corner symmetry locks and controlled asymmetric setups where meaningful and supported. Save named setups, import compatible configurations, compare diffs, undo, and create track-specific variants.

| Setup category | Core controls |
|---|---|
| Aero | Front/rear wing incidence, floor package choice, adjustable mode and actuator behavior, cooling opening where settable |
| Platform | Front/rear ride height, spring/damper settings, anti-roll balance, travel/bump stops |
| Alignment | Camber, toe and supported steering geometry parameters |
| Tires | Compound, pressure settings, condition, thermal/wet strategy |
| Brakes | Bias, capacity/map, cooling, permitted regenerative strategy |
| Powertrain | Engine map, eligible boost/power setting, per-gear ratios, final drive, differential |
| Energy | Recovery, power delivery, deployment per sector/zone or objective, reserve target |
| Mass | Accepted fuel load, ballast slots and permitted mass distribution |
| Race strategy | Fuel/energy target, tire sequence, stint length, pit choices, driver behavior where supported |

Changing a hardware-dependent variable opens Build, not just Setup, if a new compatible component must be installed. Every saved setup references a car hardware version, ruleset version, reference conditions and settings. When changing hardware invalidates setup values, show an explicit migration/validation dialog. Never overwrite a completed historical test with recalculated numbers from new settings.

## 9.2 Test facility collection

| Facility | What players can actually measure |
|---|---|
| Wind tunnel | Modeled drag, downforce, balance and operating-map sensitivity |
| Dyno | Torque/power maps and simplified thermal/energy response |
| Suspension rig | Displacement, travel, load response, damping and modeled oscillations |
| Brake test strip | Stopping behavior, temperature and repeatability |
| Skidpad | Steady-state lateral behavior at stated grip/conditions |
| Acceleration strip | Simulated speed and acceleration vs time, gearing shifts, traction limits |
| Top-speed runway | Speed envelope and straight-line aerodynamic/power tradeoffs |
| Durability course | Stint temperatures, wear, faults and repeatable workload |
| Track test | Lap/sector time and full dynamic or reduced-order telemetry |
| Weather lab | Same baseline under changing track grip, rain, temperature and wind assumptions |

Each test protocol declares model fidelity, hardware/setup snapshot, environment, solver/version, seed when applicable, run length, sampling interval and completion criteria. A run returns actual structured time series and summary metrics. If a test is canceled or fails, keep partial evidence labeled accordingly. The user can repeat, branch, sweep and compare only compatible tests.

## 9.3 Telemetry workstation

Telemetry is a flagship feature: a professional lab-style multi-channel viewer with synchronized track map, playback, graphs and a 3D replay. Select channels, drag to compare, set markers, zoom into corners, overlay laps from different versions, filter by sector and export data. The cursor moves all plots together and highlights the corresponding vehicle position and current component states. Let players identify why a setup is faster rather than relying solely on total time.

Potential channels, when actually modeled: simulation time/distance, vehicle speed, throttle, brake, steering, gear, RPM, engine/motor torque, energy/SOC, fuel, longitudinal/lateral acceleration, yaw rate, axle/corner loads, tire slip/temperatures, brake temperatures, ride height, suspension travel, downforce and drag, aero balance, wind/weather, grip estimate, damage state, position, sector/timing events. Provide channel units and fidelity/source. No fictitious independent channels in a coarse lap-time solver. Distinguish simulated measured vs derived vs schematic.

Display deltas by distance for comparable laps, not arbitrary mixing of time axes. Show track altitude/curvature and braking/acceleration traces with clear definitions. For race stints, show lap-time progression, tire wear, fuel/energy and temperatures. User can mark a segment, select a compare baseline, export CSV/JSON, and open a test's full manifest. A replay may interpolate rendering, but recorded telemetry remains unaltered.

## 9.4 Experiment workbench and sensitivity analysis

Run controlled A/B tests and parameter sweeps. Choose one or more independent variables (wing incidence, ride height, gear ratio, cooling, spring rates, energy capacity), range and grid, track/conditions, objective, solver fidelity, max evaluations and time budget. The scheduler freezes inputs for each candidate and evaluates them against a meaningful baseline. Show completed/failed/invalid evaluations, variability for stochastic tests, and a Pareto frontier for pace, efficiency, reliability, mass or costs. A user can branch directly from a promising tested configuration.

Advanced research mode can use seeded random search, grid search, Latin hypercube sampling or bounded Bayesian/evolutionary optimization. Never promise a global optimum. Record search objective, parameter bounds, constraints, seeds, tested configurations, failed candidates and compute budget. Validate selected designs using held-out conditions or additional tracks to avoid overfitting a single virtual circuit. Design changes must remain physically/model compatible and respect selected fictional rules unless the user explicitly chose unrestricted mode.

# 10. EXPERIMENTAL TECHNOLOGY AND UNRESTRICTED ENGINEERING

## 10.1 The Prototype Vault

This should be one of the most exciting features: an advanced library of technology ideas, including historical inspirations and completely fictional extensions. Each experimental module has a research brief, original visual assembly, compatibility, modeled benefit, cost, drawbacks, maturity, failure modes, test protocol, applicable rules and source notes where historical inspiration is used. Modules are not free performance buffs. In regulated modes, rule checks may prohibit them; in prototype mode, a compatible simulated version can be tested.

| Concept | Game implementation idea | Tradeoffs and validation |
|---|---|---|
| Six-wheel layout | Original alternative axle/wheel assembly with supported dynamics adapter | Extra mass, steering/packaging complexity, tire and drag effects; no performance claims until evaluated |
| Fan-assisted downforce | Suction-force term and visible fan/duct/energy assembly | Energy demand, heat, leakage sensitivity, reliability and mass; separate from normal aero term |
| Ground-effect skirt experiment | Model floor sealing effect in fictional unrestricted pack | Clearance sensitivity, wear, stability and rule checks |
| Active suspension | Feedback controller controlling ride height/platform under limits | Actuator mass, power, response time, saturation and faults |
| Active front/rear aero | Configurable high-load/low-drag modes or constrained control system | Actuation delay, energy/mass, balance shifts, illegal-state checks |
| Variable floor/diffuser | Supported adjustable aero map and geometry variant | Complexity, actuation cost and stability under state transitions |
| Brake-steering-inspired control | Differential braking game controller | Thermal burden, yaw response, grip constraints and rule violations |
| Tuned mass-damper concept | Additional dynamic mode with tuned mass/damping | Mass, narrow useful operating conditions, packaging |
| Flexible aero concept | Simplified load-dependent geometry/coefficients within model bounds | Nonlinear effects, stability, rule and structural warnings |
| Exhaust-influenced diffuser concept | Engine-state-dependent aero surrogate for appropriate pack | Variable behavior on/off throttle, heat/reliability and rules |
| Adaptive cooling/body outlets | Controlled cooling area and aero response | Actuator demand, response and thermal/drag tradeoff |
| Four-wheel drive prototype | Supported multi-axle torque distribution model | Added mass, losses, front/rear behavior, packaging |
| Torque vectoring | Controlled wheel/axle distribution with drive limits | Energy, heat, controller constraints and stability testing |
| Four-wheel steering | Compatible steering geometry/controller | Complexity, response/stability, packaging, validation |
| Variable wheelbase/geometry | Fictional adaptive chassis system, only if solver supports it | Mass, safety/model limitations, mechanical constraints |
| Energy storage alternatives | Fictional battery, capacitor or mechanical storage packages | Power vs capacity, mass, losses, thermal behavior |
| Exotic power-unit concepts | Hypothetical original engine/electric/hybrid families using transparent maps | Packaging, cooling, fuel/energy demand, durability |
| Adaptive brake balance | Experimental controller based on simulated state | Authority/rate limits, failure modes, legality |
| Wheel fairings and covers | Supported geometry/aero/cooling tradeoff models | Cooling, weight, drag and era rule restrictions |
| Advanced composite structures | Modeled material/stiffness/mass/cost categories | Simplified strength assumptions, no actual engineering certification |
| Distributed aero sensors | Additional virtual sensor telemetry and possibly controller inputs | Sensor noise/latency assumptions, mass/cost and control constraints |
| Future predictive controllers | Limited look-ahead setup/energy/aero strategy | Compare to simple control, budget, robustness and rule constraints |

Historical concepts such as unusual wheel configurations and active suspension are genuine inspirations for the educational side of the game. Other modules are explicitly speculative game concepts. Do not claim the entire table appeared in actual Formula 1 history or was legal at the same time. The purpose of the Vault is to encourage creative engineering with honest simulations and original implementations. A future research pack can add carefully sourced season-by-season history.

## 10.2 Building an insane car

An unrestricted example mission: create a radically original carbon-composite six-wheel fan-assisted hybrid prototype with large floor tunnels, articulated front/rear aero, active platform control, alternative energy storage and experimental cooling. The assembly validator checks wheel-layout solver support, packaging, axle/steering interfaces, component weights, power and thermal demand. If compatible, the player runs a baseline wind-tunnel test, suspension sweep, energy/dyno test, acceleration test and track run. A high-downforce result may carry serious drag, energy and mass penalties; a fan might use energy needed for propulsion; an active system may saturate or fail to maintain the desired ride height.

Then the player duplicates the first design, removes unnecessary mass, changes the active controller or reduces wing drag, and tests again under identical conditions. A benchmark compares lap time, straight performance, cornering, energy use, temperatures, reliability model and cost. The result is a design history, not an arbitrary supercar score. For modules not implemented in the current game release, visual research concepts can be built and labeled unevaluated, but cannot receive invented lap times or simulated capability bonuses.

# 11. LIVERY AND DESIGN STUDIO

## 11.1 Complete creative control

The livery editor is an original digital paint booth with live 3D preview, 2D UV/zone view and layer hierarchy. The user can create an original team name, icon, color palette, racing number, patterns and decal collection. Offer editable templates with original geometric patterns rather than real-world team liveries. Keep cosmetic editing separate from mechanical design and performance. Paint/material changes are visual unless an explicitly modeled physical material choice is made in Engineering mode.

### Paint and materials

- Base color and multi-color zones: nose, wings, sidepods, engine cover, floor edge, wheel rims, cockpit details and other supported panels.
- Metallic, glossy, satin, matte, pearl-inspired and original color-shift material effects where renderer supports them.
- Carbon-fiber visual texture and weave orientation, brushed metal, painted composite, protective finish, decals and surface markers.
- Gradient and procedural stripe/pattern tools; masks, group operations, preview in different lighting and camera angles.
- Tire sidewall lettering and original markings, custom rim colors/details, brake/assembly accent colors in allowed visual zones.
- Optional race-weathering/dirt/rubber marks linked to session history; separate from damage and actual mechanical wear.

### Decal and layer operations

Support text, numbers, vector shapes, original icons, imported authorized PNG/SVG-like artwork (sanitize and validate supported formats), decals with position/rotation/scale, mirror, duplicate, snap, projection/UV placement, opacity, masks, ordering, group, color variants, undo/redo and preset export. Allow copy between compatible body mapping regions. A decal can cross panel seams only if UV/projector implementation handles it; show clipping warnings and preview. Text/numbers have accessible sizing and visible alignment guides.

Require players to own or have permission to use imported artwork. Default pack uses original fictional sponsor marks, logos and team identities; do not ship official series/team sponsor branding or reproduce real liveries. Files are treated as untrusted inputs and sanitized; never execute scripts embedded in imported artwork. Store layer assets, transforms, material settings and references in a versioned livery definition. Allow save, rename, duplicate, export/share with consent and safe validation.

## 11.2 Photo studio, blueprint and presentation mode

Render dramatic original garage shots, clean studio backgrounds, track scenes, rotating turntable, orthographic engineering blueprint view and exploded posters. Provide camera position, focal length-style controls, exposure/lighting presets, depth-of-field where appropriate, transparent-background export if supported, and optional technical labels. Export a design sheet with original car name, era pack, tested performance conditions, assembly diagram and original livery. Show whether metrics were estimated or tested. Do not label an untested visual concept as a measured race winner.

# 12. RACING, TRACKS, DRIVER AND TEAM SYSTEMS

## 12.1 Dual track simulation: engineer and driver

Support two complementary approaches. **Engineering lap solver** runs fast reduced-order test laps with a deterministic reference driver/trajectory and consistent assumptions for design comparisons. **Driving simulator** uses a real-time dynamic vehicle model with player input, contact, steering, braking, shifting, track boundaries and optional assists. A test report states which model generated its data. Do not claim identical lap results between different fidelity levels unless validated. A fast solver is useful for development iteration; the driving mode adds a tangible reward for successful designs.

Modes: test day, time trial, qualifying, race, endurance/stint challenge, ghost comparison and championship weekend. Support keyboard/controller initially, then wheel/pedal input where available; remappable controls, steering sensitivity, calibration, camera modes, pause, assists and difficulty. Produce original vehicle sound layers (engine revs, shifts, turbo, electric system, tires, wind, impacts) driven by actual state where practical. Licensed/original sound assets only. Include cockpit, chase, onboard, trackside, replay, free-camera and telemetry overlay views.

## 12.2 Original tracks and track builder

Create a catalog of original circuits with distinct engineering demands: ultra-fast low-drag runway circuit, high-downforce technical circuit, street-style tight turns, flowing elevation course, wet/grip-variable test loop, historical-style rough circuit and configurable research facility. Avoid copying the layout or assets of a specific existing game or proprietary track. Future user-authoring can allow spline-based original layouts, elevation, curvature, banking, surface, kerbs, sector boundaries, pit lane, start/finish and timing. Validate track continuity, driveable width, joins, collision bounds and pit geometry. Store track version and racing line/trajectory assumptions.

Weather/track systems include ambient temperature, track temperature, air density preset, wind direction/speed, rain/wetness, surface grip, time progression and optional rubbering. Only show effects actually implemented by the physics model. Track sessions and comparisons store environmental snapshots and seeds. Replays are not recomputed using whatever weather currently exists.

## 12.3 Race AI and strategy

AI drivers should be bounded controllers using the game's actual vehicle model, driving line, speed targets, braking logic, traffic awareness and race priorities. Start with deterministic reference driver used for comparisons. Later add opponent AI varying pace, tire management, aggression, mistake probability and energy strategies, with documented behavior and seeded randomness where applicable. An AI driver does not receive physically impossible hidden grip simply to create difficulty; any difficulty assistance is explicit game balancing. Collision/traffic and race rules are clearly defined.

Race strategies include starting fuel/energy, compound choice, pit window, tire changes, permitted fueling, weather response, energy deployment, component wear and repair. Allow user to issue pit instructions or let an AI strategy module propose them. The simulator should expose consequences and uncertainty rather than guarantee a perfect strategy. Add pit stop animation and simple service model synchronized with actual race clock and inventory. Career weekend scoring, penalties and constraints use the fictional rule pack. Avoid real betting, gambling or cash wagering mechanics.

## 12.4 Team and career progression

The player starts an original organization, defines team identity and facilities, chooses an era/championship, hires fictional staff/drivers, manages development priorities and races. Budget and time constrain research, part production, repairs and testing. Staff traits can affect simulation efficiency, design research options or driver consistency through explicit game modifiers, not fabricated real-world people. Upgrade facilities: wind tunnel, dyno, materials workshop, simulation cluster, fabrication capacity, test track, telemetry department and research lab. Develop new technologies through a branching tech tree, with engineering risks and benefits visible before investment.

Season records: race results, design versions, driver lineups, reliability incidents, budgets, tech milestones, rule changes and trophies. Time advancement should offer fast-forward, meaningful decisions and no repetitive mandatory grind. Sandbox unlocks all supported technologies without requiring career progression. A cross-era campaign can advance from early single-seaters through electronic, turbo, hybrid, underfloor and fictional future technologies, with a museum/archive of your own creations.

# 13. AI ENGINEERING, DESIGN OPTIMIZATION AND CAREER

## 13.1 Virtual engineering staff

Add a context-aware AI assistant and specialist system which can interpret the car's actual configuration, tests and telemetry and propose structured engineering changes. It should not invent real-world results or arbitrarily alter the game. Use deterministic computations for mechanics and statistical comparisons; optional LLM provider for explanations, planning and dialogue. The product remains fully playable without external LLM access using authored explanations, simulation reports and deterministic optimizers.

| Specialist | Role |
|---|---|
| Technical Director | Define target, reconcile tradeoffs, propose bounded development steps |
| Aerodynamicist | Analyze actual aero maps, balance and efficiency; propose component/setting variants |
| Vehicle Dynamicist | Interpret load/slip/handling telemetry, suggest valid setup tests |
| Powertrain Engineer | Analyze torque/gear/energy/thermal results and propose compatible packages |
| Reliability Engineer | Investigate modeled wear/heat/failures and recommend controlled tests |
| Race Engineer | Compare laps, identify measured segment differences, propose strategy |
| Chief Designer | Track assembly and packaging compatibility, prepare original design branches |
| Independent Reviewer | Challenge cherry-picked outcomes, mixed solver conditions, illegal states and unsupported claims |

Each recommendation contains exact vehicle/setup/test IDs, observation, hypothesis, proposed change, expected direction or uncertainty, test plan, and compatible bounds. A recommendation remains a proposal until applied by the player or allowed by a configured sandbox search. The AI does not directly execute unrestricted generated simulation code, transfer files, or modify unrelated settings. Provider input excludes user artwork/private data by default. Use a fake/deterministic provider for testing, configured credentials only on appropriate backend/local boundary, and bounded usage/timeout.

## 13.2 Autonomous design competition

A special research feature lets the player ask: “Create the fastest legal car for this circuit within a given mass, budget, and reliability requirement.” The system creates a search mission with declared bounds, rule pack, objective, max evaluations, allowed parts/parameters and solver. It compares baseline and candidates by controlled tests. Use a Pareto frontier when goals conflict. The user watches the candidate branches appear, examines rejected configurations, inspects the winning car in exploded view and can choose a different tradeoff. Validate selected candidates on another condition or full driving solver when possible. Do not let an optimizer exploit malformed physics (negative drag, infinite energy, impossible geometry or out-of-domain interpolation); implement invariant tests and bounds. The independent reviewer flags “fast” invalid candidates rather than awarding them a win.

## 13.3 Portfolio and engineering education layer

Every design decision can open a mini lesson explaining a concept with original diagrams, actual calculated examples from the selected car, assumptions, tradeoffs and a controlled experiment. The player can use the Learn/Explore overlay to understand dynamic pressure, aero balance, weight transfer, tire slip/load sensitivity, gear ratios, power/torque, thermal systems, energy constraints, controllers and experimental development. Clearly separate simplified game physics from professional engineering practice. Provide glossary, units and scenario prompts. For portfolio use, publish the game source, original assets/license notes, simulation assumptions, reproducible test suite and recorded design improvement story without claiming commercial vehicle engineering performance.

# 14. SIMULATION ARCHITECTURE, FORMULAS AND FIDELITY

## 14.1 One authoritative vehicle model

The central design contract is the vehicle definition plus versioned setup and environment. Rendering, UI, race and engineering solvers consume that contract or explicit deterministic derived snapshots. A renderer mesh is not the physical model. A visual exploded transform cannot change mass placement. A data property cannot update an estimate without versioned derivation. Keep physical units in SI internally, convert only in presentation. Define coordinate system, sign conventions, dimensions, metric definitions, game calibration bounds and dependency invalidation. Prefer one shared core for engines and calculations. If a fast lap solver and real-time solver differ, identify their assumptions and validate consistency where practical.

```mermaid
flowchart TD
  A["Part catalog and rules"] --> B["Vehicle assembly definition"]
  C["Setup and conditions"] --> D["Validated snapshot"]
  B --> D
  D --> E["Engineering solvers"]
  D --> F["Real-time vehicle dynamics"]
  E --> G["Versioned test evidence"]
  F --> G
  D --> H["3D rendering and exploded view"]
  G --> I["Telemetry, comparison, AI"]
```

## 14.2 Physics fidelity levels

| Level | Intended use | Model |
|---|---|---|
| **Visual/manual concept** | Unsupported original concepts and aesthetic editing | Geometry/assembly only; no fabricated test results |
| **Engineering estimate** | Immediate garage feedback | Mass/geometry, coefficient maps, static loads, power/energy and defined approximations |
| **Fast lap solver** | Design sweeps and repeatable baseline comparisons | Track discretization, speed envelope, traction/braking/power limits, approximate load/aero/energy/thermal updates |
| **Dynamic race model** | Real-time driver control and interactive testing | Fixed-step longitudinal/lateral/yaw and wheel models; progressively add suspension, combined slip, thermal and damage |
| **Research extensions** | Specific high-fidelity experiments | Validated dedicated submodels, e.g. kinematics, simplified flow solver or external solver integration |

The first release does not attempt a full professional multibody vehicle, tire contact simulation, nonlinear CFD, FEA and racing AI simultaneously. Define meaningful fidelity, implement it correctly, and expand measured capabilities. Every tested design must lie inside its solver's declared support. Out-of-range values fail or use an explicitly documented approximation; silent extrapolation is prohibited for important performance results.

## 14.3 Mass, center and static loads

For component masses `m_i` and positions `r_i`, total modeled mass `M = sum(m_i)` and center of mass `r_cm = sum(m_i*r_i)/M` when `M > 0`. Handle driver, fuel, fluids, ballast and aggregate visual children consistently. Estimate inertia about the center from validated component representations using the appropriate shift terms. Static front/rear loads follow weight balance and wheelbase in the chosen coordinate convention. A simplified longitudinal load-transfer approximation may use `M*a_x*h/L` under its assumptions; lateral transfer requires the chosen track/roll distribution model. Downforce added at modeled application points changes axle loads. Include signs, units and limiting tests. Do not use this as a real car structural or safety calculation.

## 14.4 Longitudinal and lateral dynamics

The first drivable solver may employ a stable planar bicycle/axle approximation, and then add a four-wheel model with wheel slip, combined grip, steering and yaw. Inputs are throttle, brake, steering, gear and permitted controllers. Forces include modeled drive, braking, aerodynamic drag/downforce, rolling losses, tire lateral/longitudinal forces and track gradients where supported. Integrate a fixed simulation timestep with appropriate numerical stability and deterministic settings. Apply constraints to tire force, prevent energy creation, handle no-contact state where implemented, and define low-speed behavior to avoid numerical singularities. Render at independent frame rate with interpolation. Use geometry/mass/setup data rather than magic acceleration stats.

Relevant relationships used in reduced-order models:

```text
F_net,longitudinal = F_drive - F_brake - F_drag - F_rolling  (with signs/grade defined)
a_longitudinal     = F_net,longitudinal / M
P_wheel            = wheel torque * wheel angular speed
```

Tire forces should respect a chosen combined-slip constraint, e.g., normalized force ellipse under a declared model. Aerodynamic force uses relative airflow, not always ground speed. The model can represent simplified weight transfer and aero sensitivity without pretending to simulate an actual tire or suspension at professional fidelity. Validate monotonic tendencies only where physically/model appropriate rather than assume every change has a simple monotonic effect.

## 14.5 Fast lap solver

Represent an original circuit as a versioned spline or distance-sampled reference path with curvature, elevation/grade if supported, surface/grip and segment data. Establish a speed envelope from approximate lateral capability, power/drag and braking limits. For a curvature radius `R`, a simple cornering demand relationship is `a_lat = v^2/R` when appropriate; available lateral acceleration is constrained by the actual estimated tire/load/aero model, so solving for allowable speed may require iteration. Run compatible forward/backward acceleration/braking passes or an equivalent method; integrate time over positive distance/speed with explicit low-speed treatment. Update fuel/energy/thermal states under bounded iteration when supported. Report solver approximations and infeasible segments. Compare with simple reference cases and eventually higher-fidelity replay, not real track lap time promises.

## 14.6 Thermal, energy, wear and controllers

Use lumped-capacity thermal nodes initially: modeled energy/heat input minus cooling loss determines temperature evolution over time, with documented parameters and stability limits. SOC updates from allowed charge/discharge power and efficiency, bounded by capacity. Model component wear as nonnegative accumulative state under defined usage/temperature/load conditions; repairs/replacements reset according to game rules. An active controller has explicit sensor inputs, target, output bounds, delay/rate constraints, energy/mass cost where relevant, and failure state. Validate against simple controllers and known test fixtures before more complex learning-based control. Do not allow controllers to bypass physics/rules invariants by writing arbitrary state.

## 14.7 Performance and rendering strategy

Use independent visual LODs, instanced fasteners/decorative parts, mesh/material batching, compressed assets, asynchronous loading and manageable simulation tick. A detailed car can contain many visual subparts without simulating each as a full rigid body. Keep the high-fidelity internal assets optional for close inspection, not required while racing multiple opponents. Budget UI and telemetry update frequency; store precise simulation samples at declared rates and decimate charts without losing meaningful spikes. Run long sweeps in background jobs/web workers or backend workers; support cancel and progress based on actual completed tests. Measure FPS, memory, physics tick and simulation throughput on named hardware rather than guarantee universal performance.

# 15. DATA CONTRACTS, SAVE FILES, REPLAY AND MODDING

## 15.1 Vehicle assembly data

```json
{
  "vehicle_id": "apex_prototype_01",
  "version": 3,
  "name": "Valkyr Vector X",
  "ruleset_id": "unlimited_prototype_v1",
  "chassis": "chassis_composite_04",
  "assemblies": [
    {"slot": "powertrain", "part_id": "hybrid_package_alpha", "part_version": 2},
    {"slot": "front_aero", "part_id": "active_wing_beta", "part_version": 1},
    {"slot": "floor", "part_id": "tunnel_floor_delta", "part_version": 3}
  ],
  "setup_id": "setup_09",
  "livery_id": "livery_custom_02",
  "solver_support": ["engineering_estimate", "fast_lap"],
  "status": "validated_under_declared_model"
}
```

Illustrative only; actual schema includes required component slots, attachment transforms, parameter sets, physical properties, asset/model versions, provenance, compatibility, assembly state and validation result. A part definition may contain mount sockets, geometry parameters, render asset references, exploded transforms, material and mass accounting, supported model adapter, valid parameter ranges, rules tags, repair/wear and dependency constraints. Separate rendered submeshes from independently simulated objects to avoid mass/inertia duplication.

## 15.2 Main entities and versioning

| Entity | Stores |
|---|---|
| Workspace/team | Owner/player, identity, game mode, settings, career state |
| Era/ruleset | Version, legal constraints, enabled technologies, event/economy rules |
| Part definition/version | Asset, physical/visual parameters, compatibility/model adapter, mass and dependencies |
| Vehicle/version | Assembly graph, chassis, installed component versions, geometry, validation |
| Setup/version | Car hardware version, allowed adjustment settings, reference conditions |
| Livery/version | Materials, zones, decal layers, original/import asset references |
| Track/version | Geometry/path, curvature/surface/sector definitions, model support |
| Test protocol/run | Frozen snapshots, selected solver, conditions/seeds, state, outputs, timing |
| Telemetry artifact | Channel schema, units, data source, sample rate, run reference, data hash |
| Race session/replay | Driver/input/controller records, events, rules, snapshots, results, replay metadata |
| Experiment | Objective, constraints, parameter search bounds, candidate versions, budget |
| Part condition/repair | Component instance state, wear/damage/service history |
| Career event | Results, budgets, research, staff, progression and ruleset changes |
| Evidence/decision | Tested result references, explanations, comparison and proposal state |

Save important versions immutably with a stable identity and dependency links. Testing a configuration freezes its hardware, setup, track, solver and conditions. Edits create new versions; old tests remain readable and clearly outdated relative to the current car. Vehicle comparison highlights changed parts and settings. Save snapshots include schema version and migration strategy. Archive/export safe bundles with hashes and original/license notes; validate imports, reject arbitrary filesystem paths/executable content and incompatible versions rather than corrupt local saves.

## 15.3 Event stream and replay

Events include assembly.changed, part.validation_failed, design.versioned, setup.saved, test.queued, test.started, test.progress, test.completed, test.failed, race.lap, race.pit, component.warning, component.failed, experiment.candidate_evaluated, livery.updated, career.research_complete. Each has sequence, project/run/version ID, timestamp/simulation time, type and typed payload. Persist results and transitions before displaying success. Visual animation maps to events and state. For a replay, store periodic snapshots and inputs/events or recorded transforms/telemetry according to fidelity, plus solver version. Document deterministic limits; if exact physics recomputation is not guaranteed across versions/platforms, use recorded outputs for faithful replay and label re-simulations separately.

## 15.4 Modding and custom assets

Start with a safe data-driven catalog, not arbitrary plugins. Allow original/authorized custom liveries, track spline configs, parameterized part definitions, original car presets and fictional rule packs through validated schemas. Distinguish data-only extensions from code-based solver adapters. A visual part with no physical adapter is explicitly non-raceable/unverified. Code mods, if supported much later, require review, an isolation model, permission boundaries and compatibility tests. Do not distribute real proprietary vehicle models, liveries, track assets or copyrighted logos without appropriate licensing.

# 16. TECHNICAL STACK, REPOSITORY AND SETUP

## 16.1 Recommended architecture for an individual developer

For the first release, use a browser-first 3D engineering sandbox: React/TypeScript application, Three.js/React Three Fiber or equivalent renderer, typed physics/engineering core with a fixed-step simulation loop, asynchronous Web Workers for local tests, structured charting, and local persistent saves. Python backend/worker is useful later for heavier scientific optimization, solver integration and optional AI. A native game-engine alternative (Godot or Unity) can simplify full real-time racing, physics and controller integration, with a compatible engineering dashboard. Choose one authoritative simulation strategy; do not maintain two inconsistent cars in two independent engines.

| Layer | Starting option | Expansion |
|---|---|---|
| UI | React, TypeScript, Vite, accessible custom dashboard | Native desktop shell and device-specific controls |
| 3D | Three.js/React Three Fiber, original glTF assets, custom shaders | Engine-native high-fidelity rendering if chosen, more LODs/cinematics |
| Physics | Shared typed reduced-order model and suitable collision/physics library | Four-wheel dynamics, validated suspension/control modules |
| Geometry | Parametric meshes and authored hierarchical assets | Constrained hardpoint/CAD-like editor, solver-linked geometry |
| Charts | Plotly/ECharts or equivalent, virtualized tables | High-volume telemetry and synchronized replay views |
| Compute | Web Workers/background tasks, seeded engine | Optional Python/FastAPI workers, scientific optimization, distributed tests |
| Storage | Local files/browser persistence or SQLite via backend | Versioned project database/object store, optional user-authorized sync |
| AI | Deterministic engineering advisor plus configured provider adapter | Specialist agents and bounded design search |
| Tests | Unit/invariant tests, deterministic fixtures, UI E2E | Performance, solver validation, import security, race/replay tests |
| Packaging | Web local dev, optional desktop build | Optional managed deployment or containers where appropriate |

Select compatible dependency versions and verify platform capabilities during implementation. For a local desktop developer, Windows/macOS/Linux support depends on chosen engine and hardware; prefer a modest-asset CPU/GPU-friendly prototype. Full cinematic internal meshes and multiple race cars need performance profiling. Do not require external paid LLM APIs to use core simulation.

## 16.2 Proposed repository structure

```text
apex-forge/
  apps/
    web/                    # shell, garage, exploded views, studio, labs
    api/                    # optional typed local services and provider gateway
    worker/                 # optional bounded experiment execution
  packages/
    contracts/              # schemas, units, manifest and events
    assembly/               # part catalog, mounts, dependencies, versions
    geometry/               # parametric assets, exploded transforms, section tools
    simulation/             # core vehicle state, forces, integrator, conditions
    aero/                   # coefficient/maps, wind-tunnel estimates
    suspension/             # kinematics, load, spring/damper models
    tires_brakes/           # slip/grip, heat, wear, braking
    powertrain/             # map, gearing, energy, thermal model
    track/                  # spline/path, sectors, race control and lap solver
    racing/                 # player and AI control, sessions, replay
    experiments/            # sweeps, budgets, comparisons, optimization
    telemetry/              # channels, storage, plots, exports
    cosmetics/              # materials, UV zones, decal layers, image validation
    career/                 # fictional teams, resources, tech progression
    rules/                  # versioned original era and custom packs
    advisors/               # deterministic explanations, optional typed LLM tools
  assets/                   # original/licensed car parts, environments and sounds
  content/                  # parts, fictional eras, tracks, challenges, lessons
  tests/                    # units, solver invariants, UI, integration, benchmarks
  docs/                     # methods, limitations, game design, asset credits
  scripts/                  # setup, validation, sample data, benchmark runners
  README.md
  .env.example              # optional server credentials placeholders only
  package.json
```

## 16.3 Local setup and implementation order

Install a compatible Node/TypeScript environment, Git, and optionally Python for backend/optimization. Select asset tools for original modeling and ensure the engine supports rig/mesh hierarchy, materials, clipping, camera controls and instancing. Create the repo, shared units/contracts, part asset conventions, assembly graph and basic UI first. Pin dependencies and add CI. Initial intended commands after project files exist can be `npm install`, `npm run dev`, `npm run test`, and `npm run build`; add workspace-specific scripts and optional Python commands as implemented. Use localhost-only default services, no secret keys in frontend, validation of imported content, and deterministic synthetic fixture data.

The first build should render an original modular car, show a stable assembly tree, explode/reassemble, select a real part, change a few physical parameters and run a meaningful reduced-order test. Add livery and advanced engineering incrementally. Avoid spending months on photorealism before the game actually connects mechanical edits to measured behavior.

# 17. ROADMAP, TESTS, BENCHMARKS AND FLAGSHIP DEMONSTRATION

## 17.1 Phased development roadmap

| Phase | Build | Definition of done |
|---|---|---|
| 0 — Foundations | Original design system, typed units, state/save contracts, assembly schema, tests | New project and part/vehicle version persist; invalid compatibility is rejected |
| 1 — Signature garage | Original modular car, orbit, click-select, inspector, hide/show, explode slider, nested systems | Exact reassembly without altering authoritative physical state |
| 2 — First engineering loop | Mass calculation, compatible chassis/wing/engine/tire templates, aero map, setup controls, simple test | Changing supported hardware/settings alters computed data predictably and logs evidence |
| 3 — Wind tunnel and dyno | Real force/power map computations, visualization labels, test records, comparative graphs | Baseline/modified tests reproducible under fixed conditions, no fake CFD |
| 4 — Track solver | Original track/path, speed envelope, traction/braking/power limits, lap/sector timing | Complete baseline test lap, measured telemetry and versioned compare |
| 5 — Livery studio | Original material zones, editable decals/text/layers, save/preview/export | Custom paint and decal survive save and do not modify physical performance |
| 6 — Dynamic driving | Real-time controls, fixed-step vehicle model, track, actual state and replay | Player can drive an assembled supported car; test telemetry and replay match declared mode |
| 7 — Mechanical depth | Suspension/tire/brake thermal and energy models, working internals, service/damage where supported | Controlled test rig and physics-invariant tests pass |
| 8 — Eras | Multiple original historical-inspired packs, legality checks, migration, educational museum | Same design correctly validates or fails under different packs; era affects real supported options |
| 9 — Prototype Vault | Carefully implemented experimental modules, tradeoffs, unsupported visual-only states | Each raceable module has model adapter, compatibility and defined tests |
| 10 — Research & AI | A/B sweeps, optimization, advisor, failure review, evidence-based design branches | Optimizer respects bounds/rules/budget; recommendations link to measured tests |
| 11 — Racing and career | Opponents, sessions, fictional teams, budgets, progression, weather, pit | Complete original race weekend, persistent team record and versioned results |
| 12 — Advanced expansion | More eras/assets, richer dynamic solver, track builder/modding, polished desktop | Features pass individual compatibility, performance and reliability benchmarks |

For a solo developer, full depth across all modules is a long-term project. Treat the MVP as a polished vertical slice: one modern-inspired and one experimental-supported car, one original track, modular exploded visual, multiple meaningful mechanical/wing setup choices, reduced-order engineering test, telemetry comparison, original livery tool, saves and clear fidelity labeling. Then expand eras one at a time. A minimal first-weekend proof: one modular car built from simple shapes, an explode slider that preserves transforms, wing and mass controls wired to real calculations, and a fixed-speed aero comparison. That proves the defining product loop before heavy art or racing work.

## 17.2 Testing strategy

- **Assembly invariants:** same car mass and physical mount state before/after visual explode; no duplicate mass accounting; attachments and dependency failures correctly detected; exact reset to assembled transform; nested selection works.
- **Unit/physics invariants:** units, positive mass/energy capacity, valid drag, energy conservation within approximation, torque-power relationship, speed/force signs, defined zero-speed behavior and bounded controllers.
- **Aero and track fixtures:** zero-speed conventional aero; known reference coefficient forces; consistent interpolation; no silent out-of-domain calculations; simple straight/corner speed-limit tests; more drag under otherwise identical conditions behaves as expected in applicable regime.
- **Mechanics:** suspension range, tire combined force boundaries, brake heat/wear, fuel/energy mass/accounting, valid gear transitions, thermal derating and supported failure conditions.
- **Versioning:** old tests remain unchanged after edits, cosmetic changes do not modify physics, experiment clones have correct manifests, incompatible versions rejected, save/load restores design and livery.
- **Rules:** valid and invalid era combinations, custom pack migration, unrestricted mode does not bypass solver compatibility, unsupported features cannot receive fabricated lap scores.
- **UI E2E:** create car, select and change part, explode/X-ray/reassemble, save setup, run test, inspect plots, compare, customize decals, save/reload, launch compatible driving mode.
- **Reliability/security:** malformed imported geometry/decal/save, oversized content, unauthorized asset/path access, provider invalid output, canceled experiment, interrupted save and deterministic test recovery.
- **Performance:** measure frame time, memory, click-select latency, asset load, simulation throughput and charts on declared hardware/scene. Set realistic budgets after measurements.

## 17.3 Benchmark and demo requirements

Build a test suite with simple analytically checkable cases and meaningful controlled scenarios. Report solver version, environment, car/setup versions, reference baseline, test procedure, seed, model assumptions and results. Do not compare results to official lap records as though approximate game physics reproduces real vehicles.

| Benchmark | Comparison |
|---|---|
| Explode/reassemble | Geometry and authoritative physical state before/after inspection |
| Wing sensitivity | Same car/setup except declared wing changes; forces at fixed reference conditions |
| Drag vs downforce | Aero polar and fast-lap sectors across original high-speed and technical tracks |
| Gearing | Short vs long ratio setup under same power, mass and conditions |
| Thermal stress | Standard vs higher-duty repeated test and cooling package; modeled temperatures/derating |
| Tire behavior | Controlled load/temperature/slip conditions and tire family comparison |
| Experimental module | Compatible baseline vs fan/active/alternate system with actual energy/mass/constraints |
| Livery independence | Same physical version under changed cosmetic layers; no physical result difference |
| Era legality | Known fictional-rule accepted/rejected combinations and exact reason |
| Reproducibility | Equivalent frozen snapshot, solver/version and seed; declared numerical tolerance |
| Optimizer integrity | Invalid or out-of-bounds candidate rejection; comparison against baseline under same model |

## 17.4 The flagship reveal

1. Enter a dark cinematic garage containing an original ultra-advanced Formula-style prototype.
2. Rotate around the vehicle, select its original livery, then activate EXPLODE VEHICLE. Sweep the slider so the chassis, wings, suspension, wheels, brake discs, engine, energy systems and gearbox separate.
3. Isolate the power unit, open a cutaway, start a virtual dyno and watch working internal animation driven by the simulated RPM. Switch to the suspension and underfloor view.
4. Enter the wind tunnel, adjust wing angles, floor package, ride height and cooling; compare two real reduced-order force results with reference conditions. Show drag/downforce balance and the model's limits.
5. Build a radical experimental version with a supported alternative technology, inspect packaging and rule findings, and validate it under the fictional prototype division.
6. Add a custom original livery with layered stripes, numbers and decals. Reassemble and show the finished car.
7. Run the baseline and revised configurations on an original test circuit. Compare actual sector graphs, speed, energy, grip and thermal channels according to solver support.
8. Drive the selected car or watch the reference driver execute the measured run. Open synchronized replay, telemetry and design history.
9. Demonstrate an intentional bad setup or incompatible part: the game exposes the modeled bottleneck/validation failure rather than silently rewarding it.
10. End by displaying the saved engineering dossier: car blueprint, assembly graph, livery, versions, rules, test evidence, measured tradeoffs and next engineering hypotheses.

Record a short cinematic video plus a technical walkthrough showing the actual source architecture, simulation equations, assumptions, tests and results. The most impressive part is not the visual explosion alone. It is that a user can inspect a component, adjust it, test the result, understand the tradeoff and demonstrate a reproducible simulated improvement.

# 18. HISTORICAL REFERENCE NOTES AND FINAL BUILDER CHECKLIST

## 18.1 Historical technology references

These sources informed the broad era-inspired technology ideas, not the exact rules or component dimensions of the fictional game. Verify individual historical season details and official regulation versions independently if adding a factual educational timeline or rule-accurate historical mode.

- Formula 1, [The 75 best drivers, cars, innovations, teams and key figures in F1 history](https://www.formula1.com/en/latest/article/the-75-best-drivers-cars-innovations-teams-and-key-figures-in-f1-history.6VcYXd7l9aI6FysNWtxFja): broad context for the development of wings, turbocharging and composite chassis. Use the official article's content as historical reference; do not reproduce its text, cars or designs.
- Formula 1, [The key regulation changes in F1 history – and the teams that nailed them](https://www.formula1.com/en/latest/article/the-key-regulation-changes-in-f1-history-and-the-teams-that-nailed-them.2iq8c5E6S1HOffT5PBLl6i): context for changes in aerodynamic and power-unit eras, including the reintroduction of underfloor-oriented rules in 2022.
- Formula 1, [A brief history of the evolution of Formula 1 engines](https://www.formula1.com/en/latest/article/watch-a-brief-history-lesson-on-the-evolution-of-formula-1-engines.4CePUwEOAwNKVaDeWCeFnW): broad powertrain historical context.
- Formula 1, [Boldest Innovations](https://f1tv.formula1.com/page/10266/boldest-innovations): context for unusual wheel layouts and active suspension experiments.
- FIA, [2026 Formula 1 Technical Regulations, Section C, issue 17, 28 April 2026](https://www.fia.com/system/files/documents/fia_2026_f1_regulations_-_section_c_technical_-_iss_17_-_2026-04-28.pdf): a versioned official technical-regulation reference for modern concept research; may have later revisions and is not copied into the fictional game rules.
- FIA, [2026 British Grand Prix media kit](https://www.fia.com/sites/default/files/media_kit_2026_gb_03.06_1.pdf): contextual explanation of the modern adjustable-aerodynamics transition. Treat specific current official rules as separately versioned material.

The game should use original era names, rule packs, vehicle silhouettes, team identities, tracks, assets and interaction design. Educational reference to racing history does not grant rights to use official branding, real team logos, licensed designs, proprietary models or third-party images.

## 18.2 Final acceptance checklist

**Core game:** The user can create an original car, select supported components and era/rules, edit a setup, perform a meaningful virtual engineering test, see actual results, save and branch a design, compare alternatives and run a supported track session. Supported controls produce coherent modeled effects; unsupported concepts are honestly labeled.

**Exploded experience:** Every major assembly has independent selection, transform, labels, inspector, hide/isolate, nested explosion and reset/reassembly. X-ray and cutaway reveal original interior assets. Animation corresponds to actual game simulation state or clearly labeled illustrative mechanisms. Inspection does not change physical behavior.

**Engineering:** Mass and unit handling, aero/drag/downforce, tire/traction, power/torque/gearing, thermal/energy and supported suspension/brake effects are documented and tested. Solver fidelity, bounds, estimates, test conditions and uncertainty/limitations are visible. Livery does not alter physics. No fake measured results or unimplemented features awarded magical performance.

**Creative freedom:** Original custom livery and decal editor, materials, car presets, era packs, prototype and legality controls, design history and presentation mode work as implemented. Mixed-era concepts remain subject to supported physics/compatibility. Asset rights and safe import validation are documented.

**Racing and evidence:** Versioned tests, telemetry and replay are inspectable; comparisons use compatible snapshots; track results reflect the selected model and conditions. Career/progression and experimental features are staged without blocking sandbox creativity. Automated tests include deliberately invalid builds, physics invariants, reproducibility and visual-state independence.

**Portfolio:** Publish a genuine interactive demo, measured virtual engineering comparison, architecture and method documentation, source-level implementation, asset credits, limitations and test evidence. Clearly distinguish planned features from completed capabilities. Do not present approximate game physics as real professional engineering certification.

## 18.3 Closing directive

Create a game that rewards the curiosity of someone who wants to understand an entire racing car, not just win a race. Let the player build every supported system, experiment beyond conventional regulations, peel the vehicle apart in spectacular detail, watch the components work, see the consequence of every meaningful design change, and prove improvements through transparent virtual engineering tests. It should be as enjoyable to spend an hour exploring a gearbox or tweaking an aero map as it is to drive the resulting car around a track.

**APEX FORGE is complete when a player can design an original machine from the ground up, explain how its systems interact, inspect it down to its meaningful internal assemblies, personalize its appearance completely, test radical engineering ideas, document the tradeoffs, and race the best version they can build.**

