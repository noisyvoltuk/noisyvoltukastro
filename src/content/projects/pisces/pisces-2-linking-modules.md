---
title: "Pisces part 2: how the modules link together"
description: "How sound and modulation flow through the CSound orchestra, and how to rewire it."
date: 2026-12-14T10:00:00Z
tags: [pisces, synth, csound]
---

The whole synth is one CSound file, `csound/pisces.csd`. Change how things connect in that file, restart CSound, and you have a different instrument. The app does not need rebuilding.

## The instruments inside

CSound calls each running block of code an instrument. Pisces uses these:

| Instrument | Job | When it runs |
| --- | --- | --- |
| 99 | Sets every setting to its starting value | Once, at startup |
| 1 | Receives messages from the app | Always |
| 20 | Pitch LFO | Always |
| 21 | Filter LFO | Always |
| 2 | A voice: oscillator, filter, amplifier | One copy per held note |
| 30 | Delay and reverb | Always |

## The three kinds of link

```text
MIDI note -------------------------> instr 2 (the voice)

instr 20 --- mod_vco_pitch --------> oscillator pitch
instr 21 --- mod_vcf_cutoff -------> filter cutoff

inside instr 2:   avco --> avcf --> aout ---> speakers
                                      |
                                      +--- ga_fxL / ga_fxR ---> instr 30 ---> speakers
```

- **Audio variables** carry sound from one stage to the next inside a voice. `avco` is the oscillator output and `avcf` is the filtered sound.
- **Modulation buses** are named channels. An LFO writes to one with `chnset`, and every voice reads it with `chnget`.
- **The effects send** is a pair of global audio variables. Every voice adds to them, and instrument 30 processes and then clears them.

## How a knob reaches the sound

A file called `module_map.json` says what each of the four knobs does for each module. This is the filter cutoff entry:

```json
"param1": { "Channel": "vcf_cutoff", "Label": "Cutoff", "Min": 20, "Max": 18000,
            "Default": 1200, "Unit": "Hz", "Logarithmic": true }
```

When you turn that knob, the app scales its position to a value between 20 and 18000. It sends `/pisces/param vcf_cutoff <value>`, and CSound writes it into the channel of that name. Twenty clicks cover the full range.

`Logarithmic` gives finer control at the low end, which suits frequencies and times.

## How the filter cutoff is built

Several things move the cutoff at once, so they are added together in octaves:

```text
koct   = octcps(kbase) + kfenv * kamt * 5 + kcmod/12 + ((inote - 60)/12) * ktrk
kcf    limit cpsoct(koct), 20, 20000
```

The knob sets the starting point. The filter envelope adds up to five octaves. The LFO adds its amount in semitones, and key tracking follows the note you play.

## Changing the links

Each change below was rendered to a test file in CSound 7. Make one at a time.

### Overdrive between oscillator and filter

Add the second line directly after the first, which is already there:

```text
avco   = asaw + ahi + asb
avco   = tanh(avco * 3) * 0.6        ; new: soft clipping before the filter
```

### Harder playing opens the filter

Add `+ ivel * 2` to the end of the cutoff line. A full-strength note then opens the filter two octaves further.

```text
koct   = octcps(kbase) + kfenv * kamt * 5 + kcmod/12 + ((inote - 60)/12) * ktrk + ivel * 2
```

### Filter LFO also moves the volume

Replace the `aout` line. The filter LFO depth now sets a tremolo as well as the filter wobble:

```text
aout   = avcf * kaenv * ivel * 0.3 * (1 + kcmod/48)
```

## Adding a modulation of your own

The pattern is always the same:

1. In the source instrument, write a value with `chnset kvalue, "mod_something"`.
2. In the voice, read it with `kmod chnget "mod_something"`.
3. Add it to whatever it should move.

## Changing ranges and labels only

You do not need to touch CSound for this. Edit `module_map.json`, or use the Modules page in the web interface. Restart the app afterwards so the panel picks up the change.

## Trying a change

Check the file for errors first:

```bash
csound --syntax-check-only csound/pisces.csd
```

Then copy it to the Pi and restart the sound service:

```bash
sudo systemctl restart pisces-csound
```

## Things that catch people out

- **Keep the starting values in step.** Instrument 99 sets each channel. Make its values match the defaults in `module_map.json`.
- **A restart resets the sound.** After CSound restarts it uses the starting values until you turn a knob or load a patch.
- **Envelope times apply to the next note.** They are read when a note starts.
- **Watch the level.** There is no limiter. The voice is scaled by 0.3 so that chords do not clip, and drive or resonance can use up that margin.
