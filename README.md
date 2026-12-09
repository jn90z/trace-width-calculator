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
