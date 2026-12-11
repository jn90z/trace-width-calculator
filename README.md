# PCB Trace Voltage Drop Calculator

A dependency-free, offline HTML calculator for DC PCB copper resistance and voltage drop.

**Web app:** https://jn90z.github.io/trace-width-calculator/

## v1.4 — Two primary calculators

Use **Standard PCB Trace** for a conventional conductor and **LED PCB Trace** for distributed LED loads and daisy-chain sizing. The latter uses `preflight.html`. The default adjustable voltage-drop target is 0.025 V/ft, not an industry standard. The older linear and nonlinear pages remain available under Tools & settings as legacy/experimental tools; their existing local configurations are retained.

The LED calculator shows predicted drop, allowable drop, minimum and recommended positive/negative widths, copper-weight comparisons and maximum chain length. Maximum length holds the entered power density, widths and temperature constant, even if the initial load was entered as total watts or current. It is bounded by the drop limit, positive local voltage, optional IPC-2221 current capacity and entered width budget. A result of no PCB limit for independent feeds does not imply unlimited supply capacity. The maximum length is a theoretical upper bound; the whole-board count is checked against the constraints. Center and dual feeds assume ideal symmetric source placement. Advanced settings retain measured calibration, width strategy, reserved space and manufacturing assumptions. The width budget is a preliminary geometric check; it does not verify routing or clearances. No PCB artwork or detailed simulation is required.

## Usage

Download and extract the entire repository, then open `index.html` in a modern browser. No installation or server required.

Enter trace length, width, copper weight, temperature, supply voltage and load. Select single conductor or equal-width supply and return, and far-end or uniformly distributed load. Set the allowable voltage drop per foot. Results update automatically, including required width and a copper-weight comparison.

Optional measured calibration derives an effective resistivity from a user-entered reference geometry and resistance. Exclude fixed contact resistance where possible.

## Model

- R = n rho L / (w t); nominal rho = 1.724e-8 ohm m at 20 C; t = 35 micrometers per oz/ft².
- Temperature coefficient: 0.00393 / C.
- Nominal current = watts / supply voltage, or direct current input.
- Far-end load: drop = IR, loss = I²R.
- Uniformly distributed load: drop = IR/2, loss = I²R/3.
- Required width scales linearly with predicted drop relative to the allowable drop.

This estimates voltage drop, not thermal ampacity, insulation clearance, or IPC compliance. Verify actual geometry, copper thickness, contacts and temperature. No project data, external dependencies or network requests are included.

## Linear LED fixture calculator

Open `linear-led.html` directly or via Tools & settings (legacy calculator). Both pages work offline.

- Individual PCB length, PCB width, number of boards, rail width, copper weight, temperature, supply voltage and W/ft.
- Single-end daisy chain, ideal dual-end, center-fed and independent feeds.
- Current per board, total current, peak rail current and current density.
- Voltage and signed current plots, junction voltages and currents on either side of each boundary, copper-weight comparison and required width.
- Measured calibration using full loop resistance or a loaded standalone board's voltage drop and current.
- Maximum fixture length and whole-board count under fixed W/ft and selected drop criterion.

The model treats LED loads as uniform fixed current density q = W/ft / V. For loop resistance per foot k, powered span S and distance d from its feed, drop = k q (S d - d²/2). A single-ended chain has S equal to total length; ideal dual-end and center-fed have S equal to half the total; independent feeds have S equal to one board length. Center-fed assumes power can be injected at the physical midpoint, even if it falls within a board. Independent feeds always normalize to each board length. Other feeds allow normalization to total fixture length or longest powered path. Maximum length also requires positive local modeled voltage; it is not a supply capacity or ampacity limit.

Calibration scales effective copper resistivity and assumes measured resistance excludes fixed connectors/wires. Fifteen numerical assertions run automatically when the linear calculator opens, covering scaling, feed configurations, junctions, signed currents, calibration, required width and zero load. Browser UI is not covered by those assertions.

No customer or project-specific information is included.

## Nonlinear LED distribution calculator

Open `nonlinear-led.html` for a discrete, nonlinear resistive ladder model. Enter board geometry, parallel strings per board, series LED count, copper geometry, LED I–V data (mA, V), reference and operating temperatures, temperature coefficient and optional ballast. The example I–V curve is synthetic. Select CV or CC with voltage compliance, and single-end, dual-end, center or independent feeds.

Outputs include individual string currents, voltage and current profiles, relative brightness (current-proportional proxy), junction voltages, input power, copper loss, peak rail current density, voltage-drop pass/fail, and comparisons across copper weights, rail widths and feed configurations. Export individual string results as CSV. Measured full-loop copper resistance can calibrate the effective resistivity.

The solver uses damped Newton iteration on a tridiagonal resistive ladder, and bisection for CC mode. Identical uniformly spaced strings, fixed temperatures, equal-width rails and ideal feed wiring are assumed. Dual-end feeds use symmetry; independent feeds use equal source voltage. The current-proportional brightness proxy is not a photometric prediction. Extrapolation outside the supplied I–V curve and CC compliance are flagged. Maximum 2000 strings. Thirteen numerical checks cover KCL, energy conservation, feed configurations, odd string counts, CC, compliance, ballast and temperature. Browser UI has not been independently tested. No proprietary project data is included.

## Choosing the correct power and measurement basis

Total watts means the power across the entire modeled length. Watts per linear foot means power density, so total power increases with length. The linear calculator additionally supports watts per board and total supply current. Always use the actual electrical supply current of the measured reference, and its actual measured length. Do not mix a per-board current with a whole-fixture voltage drop.

Physical loop resistance is measured with full current through the copper paths. A far-end test load has effective resistance ΔV/I equal to physical loop resistance. For a uniformly distributed single-end load, ΔV/I is approximately half the physical loop resistance. Select the corresponding reference type before selecting the proposed design load distribution; this avoids applying the distributed-load factor twice. Calibration is only as reliable as these assumptions.

The basic calculator now displays total power, power density, allowable total voltage drop, and a width-by-copper-weight sweep. The linear calculator reports maximum fixture length at fixed W/ft (even if the initial input was total watts or current). The nonlinear calculator solves power from the chosen I–V curve and supply operating point rather than taking watts as a target; a drop PASS does not guarantee adequate power or brightness.

Synthetic numerical checks verified width and copper scaling, calibration equivalence, length/current scaling, and minimum-width calculations. No customer measurements or project settings are embedded.

## Web and offline features

The calculators share responsive navigation and system/light/dark themes. Save or clear one local configuration per calculator, or export/import JSON to manage multiple designs. Export a report CSV containing inputs, results and tables, or use Print / Save PDF and select the browser's PDF destination. Exports can contain confidential design inputs; they are generated locally. No analytics or application backend is included.

GitHub Pages publishes the main branch root. The manifest and service worker provide offline caching after a successful initial online visit; install availability depends on browser support. Updates are fetched when online. For offline ZIP use, extract the entire archive so shared CSS and scripts are available; service workers require HTTPS or localhost. Browser storage can be cleared by the user or browser and is not a backup.

## v1.2: Standard trace sizing and illustrated help

The standard calculator includes IPC-2221 empirical thermal sizing, estimated current capacity and temperature rise, cross-sectional area, current density, and the maximum of thermal width, voltage-drop width and user-entered fabricator minimum. The copper temperature used for electrical resistance is a separate input. IPC-2221 is an estimate, not IPC-2152 thermal modeling or certification; no arbitrary MCPCB correction is used. The advanced settings are collapsed initially. Illustrated field help supports hover, keyboard focus and click/tap, with reduced-motion support. All diagrams are local SVG, not external images. No Gerber analysis or proprietary examples are included.

## LED PCB pre-layout sizing (v1.3)

Open [Pre-layout LED](https://jn90z.github.io/trace-width-calculator/preflight.html) to screen uniform, independently sized positive and negative buses before routing. Enter board dimensions, count, operating load, feed configuration, copper weight, reserved layout width and acceptance criteria. The calculator compares copper alternatives, includes an optional thickness reduction and width margin, and supports either minimum combined width (default equal rails) or preservation of the specified positive-to-negative width ratio when sizing. Fit is a one-layer width-budget estimate, not a routing or clearance verification.

Measured calibration accepts multiple physical endpoint measurements (current in mA, Vin, Vout). Specify reference board count, actual reference geometry, feed and total versus per-board current. Mean, maximum and through-origin least-squares effective resistance are supported. For ideal uniform distributed loading, the physical loop resistance is inferred from the powered span and total reference current; measured effective resistance is not itself loop resistance. Direct loop measurements require full-current end-to-end resistance across both rails of the stated total reference length. Fixed wire/contact losses should be excluded. Calibration assumes the reference load distribution is representative and does not model nonlinear redistribution.

Acceptance defaults are generic, not standards or project specifications. All data entry, saving and export occur locally. IPC-2221 is an empirical thermal screen only. Variable-width paths, local thermal pours, connector losses, parallel layers and board-specific thermal modeling are not yet included. No artwork import or customer data. Thirteen synthetic checks cover copper scaling, unequal-width symmetry, feed configurations, limit units and reference calibration.
