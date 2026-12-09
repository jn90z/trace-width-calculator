# PCB Trace Voltage Drop Calculator

A dependency-free, offline HTML calculator for DC PCB copper resistance and voltage drop.

## Usage

Download `index.html` and open it in a modern browser. No installation or server required.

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

Open `linear-led.html` directly, or follow the link from the basic calculator. Both pages work offline.

- Individual PCB length, PCB width, number of boards, rail width, copper weight, temperature, supply voltage and W/ft.
- Single-end daisy chain, ideal dual-end, center-fed and independent feeds.
- Current per board, total current, peak rail current and current density.
- Voltage and signed current plots, junction voltages and currents on either side of each boundary, copper-weight comparison and required width.
- Measured calibration using full loop resistance or a loaded standalone board's voltage drop and current.
- Maximum fixture length and whole-board count under fixed W/ft and selected drop criterion.

The model treats LED loads as uniform fixed current density q = W/ft / V. For loop resistance per foot k, powered span S and distance d from its feed, drop = k q (S d - d²/2). A single-ended chain has S equal to total length; ideal dual-end and center-fed have S equal to half the total; independent feeds have S equal to one board length. Center-fed assumes power can be injected at the physical midpoint, even if it falls within a board. Independent feeds always normalize to each board length. Other feeds allow normalization to total fixture length or longest powered path. Maximum length also requires positive local modeled voltage; it is not a supply capacity or ampacity limit.

Calibration scales effective copper resistivity and assumes measured resistance excludes fixed connectors/wires. Fifteen numerical assertions run automatically when the linear calculator opens, covering scaling, feed configurations, junctions, signed currents, calibration, required width and zero load. Browser UI is not covered by those assertions.

No customer or project-specific information is included.
