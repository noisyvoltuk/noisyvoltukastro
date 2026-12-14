---
title: "Pisces part 3: making your own modules"
description: "Adding a pulse oscillator and a second filter, step by step."
date: 2026-12-14T11:00:00Z
tags: [pisces, synth, csound]
---

A Pisces module is two things: some CSound code that reads a few named settings, and an entry in `module_map.json` that puts those settings on the knobs. This post adds a pulse oscillator and a second filter.

Read the second post first. The code here was tested in CSound 7 by switching modules with OSC messages and rendering notes to a file.

## Step 0: let the synth switch modules

The shipped orchestra receives module selection messages but ignores them. You only need to do this step once.

**First**, in instrument 1, add the `if` block under the line that already reads `/pisces/module`:

```text
km3   OSClisten gi_osc, "/pisces/module", "ss", Srole, Smod
if km3 == 1 then
  Schan strcatk "module_", Srole
  chnset Smod, Schan                 ; e.g. channel "module_vco" = "vco_pulse"
endif
```

**Second**, in instrument 99, say which modules are selected at startup:

```text
chnset "vco_saw",  "module_vco"
chnset "vcf_moog", "module_vcf"
```

**Third**, make a folder `csound/udos`. A UDO (user defined opcode) is CSound's version of a function. Move the existing oscillator into `udos/vco_saw.udo`:

```text
; vco_saw - three sawtooths: main, octave up (Shape), octave down (Sub)
opcode vco_saw, a, k
  knote xin
  ktune  chnget "vco_saw_tune"
  kfine  chnget "vco_saw_fine"
  kshape chnget "vco_saw_shape"
  ksub   chnget "vco_saw_sub"
  kcps   = cpsmidinn(knote + ktune + kfine/100)
  asaw   vco2 0.5,          kcps,       0
  ahi    vco2 0.4 * kshape, kcps * 2,   0
  asb    vco2 0.5 * ksub,   kcps * 0.5, 0
  xout asaw + ahi + asb
endop
```

## Step 1: write a new oscillator

Save this as `udos/vco_pulse.udo`:

```text
; vco_pulse - pulse wave with variable width, plus a square sub an octave down
opcode vco_pulse, a, k
  knote xin
  ktune  chnget "vco_pulse_tune"
  kfine  chnget "vco_pulse_fine"
  kwidth chnget "vco_pulse_width"
  ksub   chnget "vco_pulse_sub"
  kcps   = cpsmidinn(knote + ktune + kfine/100)
  apul   vco2 0.5,        kcps,       2, limit(kwidth, 0.05, 0.95)
  asb    vco2 0.5 * ksub, kcps * 0.5, 10
  xout apul + asb
endop
```

Include both files above instrument 99:

```text
#include "udos/vco_saw.udo"
#include "udos/vco_pulse.udo"
```

Give the new settings starting values in instrument 99:

```text
chnset 0,   "vco_pulse_tune"
chnset 0,   "vco_pulse_fine"
chnset 0.5, "vco_pulse_width"
chnset 0,   "vco_pulse_sub"
```

In instrument 2, replace everything from the pitch comment to just above the filter envelope. That removes the old oscillator lines and picks a module instead:

```text
; ---- oscillator: whichever module is selected for the vco role ----
kpmod  chnget "mod_vco_pitch"                 ; semitones, from the pitch LFO
knote  = inote + kpmod
Svco   chnget "module_vco"
kpulse strcmpk Svco, "vco_pulse"              ; 0 means "same string"
if kpulse == 0 then
  avco vco_pulse knote
else
  avco vco_saw knote
endif
```

Finally add an entry to `Pisces.Web/data/module_map.json`, after the sawtooth one:

```json
{
  "Id": "vco_pulse",
  "Name": "Pulse VCO",
  "Role": "vco",
  "Type": "Vco",
  "UdoFile": "vco_pulse.udo",
  "Description": "Pulse wave with variable width",
  "Parameters": {
    "param1": { "Channel": "vco_pulse_tune",  "Label": "Tune",  "Min": -24,  "Max": 24,   "Default": 0, "Unit": "st" },
    "param2": { "Channel": "vco_pulse_fine",  "Label": "Fine",  "Min": -100, "Max": 100,  "Default": 0, "Unit": "c" },
    "param3": { "Channel": "vco_pulse_width", "Label": "Width", "Min": 0.05, "Max": 0.95, "Default": 0.5 },
    "param4": { "Channel": "vco_pulse_sub",   "Label": "Sub",   "Min": 0,    "Max": 1,    "Default": 0 }
  }
}
```

## Step 2: add a second filter

The pattern is the same, but a filter takes audio in. The voice still works out the cutoff, so envelopes, LFO and key tracking work with any filter.

`udos/vcf_moog.udo` wraps the existing filter:

```text
; vcf_moog - four-pole resonant low-pass
opcode vcf_moog, a, akk
  ain, kcf, kres xin
  aout moogladder ain, kcf, kres
  xout aout
endop
```

`udos/vcf_svf.udo` is the new one, with low, band and high pass:

```text
; vcf_svf - two-pole state variable filter: low, band or high pass
opcode vcf_svf, a, akk
  ain, kcf, kres xin
  kmode chnget "vcf_svf_mode"              ; 0 low | 1 band | 2 high
  alow, ahigh, aband svfilter ain, kcf, 0.7 + kres * 15, 1
  if kmode < 0.5 then
    aout = alow
  elseif kmode < 1.5 then
    aout = aband
  else
    aout = ahigh
  endif
  xout aout
endop
```

Add the two `#include` lines, and `chnset 0, "vcf_svf_mode"` in instrument 99. In the voice, replace the `avcf moogladder` line with:

```text
Svcf   chnget "module_vcf"
ksvf   strcmpk Svcf, "vcf_svf"
if ksvf == 0 then
  avcf vcf_svf avco, kcf, kres
else
  avcf vcf_moog avco, kcf, kres
endif
```

Add its module map entry after the Moog one. It reuses the cutoff, resonance and envelope channels, so those settings carry over when you swap filters:

```json
{
  "Id": "vcf_svf",
  "Name": "State Variable VCF",
  "Role": "vcf",
  "Type": "Vcf",
  "UdoFile": "vcf_svf.udo",
  "Description": "Low, band or high pass",
  "Parameters": {
    "param1": { "Channel": "vcf_cutoff",    "Label": "Cutoff",  "Min": 20, "Max": 18000, "Default": 1200, "Unit": "Hz", "Logarithmic": true },
    "param2": { "Channel": "vcf_resonance", "Label": "Res",     "Min": 0,  "Max": 1,     "Default": 0.2 },
    "param3": { "Channel": "flt_env_amt",   "Label": "Env Amt", "Min": 0,  "Max": 1,     "Default": 0.3 },
    "param4": { "Channel": "vcf_svf_mode",  "Label": "Mode",    "Min": 0,  "Max": 2,     "Default": 0 }
  }
}
```

## Step 3: install and play

1. Check for errors: `csound --syntax-check-only csound/pisces.csd`
2. Copy `pisces.csd` and the whole `udos` folder to the Pi, keeping them side by side.
3. Publish the app again, or copy `module_map.json` into the app's `data` folder on the Pi.
4. Restart both services: `sudo systemctl restart pisces-csound pisces-web`
5. Turn the selector to `vco` or `vcf`, then press it to swap modules.

## Rules that keep modules working

- **The `Id` must match** the name your orchestra compares against, such as `vco_pulse`.
- **The first module listed for a role is the default.** Keep it the same as the startup choice in instrument 99.
- **Name channels after the module,** such as `vco_pulse_width`. Share a name only when two modules should share the setting.
- **Four knobs per module.** Choose the four you will reach for.
- **`UdoFile` is a note for people.** The app does not load it. The `#include` line does.

## Current limitations

- The panel keeps its own record of knob positions. The first turn after swapping modules or loading a patch may make a value jump.
- A patch saved after swapping on the panel only stores the settings that have been touched.

Both are in the app rather than the sound engine, and would be good first contributions.
