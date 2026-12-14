---
title: "Pisces: a semi-modular synth you can build and change"
description: "What Pisces is, the ideas behind it, the hardware and how to try it."
date: 2026-12-14T09:00:00Z
tags: [pisces, synth, csound, raspberry-pi, hardware]
---

Pisces is an open source synthesizer built around a Raspberry Pi 4 and CSound. It has real knobs and small screens, and its sound is defined in a text file you can read and rewire.

This is the first of three posts. It covers what Pisces is and the ideas behind it. The second shows how the sound modules link together, and the third shows how to make your own.

## What semi-modular means here

A modular synth is a set of separate modules that you patch together with cables. A semi-modular synth has a sensible path already wired, which you can change. Pisces is the second kind, with one difference: there are no cables. You change the wiring by editing CSound code.

This is the path as shipped:

```text
MIDI keyboard
      |
      v
    VCO ------> VCF ------> VCA ------> FX ------> OUT
     ^           ^           ^
 pitch LFO   filter LFO   amp envelope
             + filter envelope
```

| Block | What it does |
| --- | --- |
| VCO | Three sawtooth oscillators: main, octave up and octave down |
| VCF | Moog-style ladder low-pass filter |
| VCA | Volume, shaped by the amp envelope |
| LFOs | Slow oscillators that move pitch or filter cutoff |
| FX | Delay and reverb |

## The ideas behind it

- **The sound engine runs on its own.** CSound is a separate service. The control app can restart without stopping it.
- **The two talk over OSC.** The app sends messages such as "set vcf_cutoff to 800". Anything that speaks OSC could do the same.
- **Notes go straight to CSound.** Your MIDI keyboard does not pass through the app.
- **Knobs have no fixed meaning.** A list of modules in a text file says what each knob controls, its range and its label.
- **It runs without the hardware.** A web page provides a virtual panel, so you can try it on a PC.

## The hardware

| Part | Job |
| --- | --- |
| Raspberry Pi 4, 64-bit Pi OS | Runs CSound and the control app |
| PCM5102 DAC board | Audio output |
| USB MIDI keyboard | Playing notes |
| 5 rotary encoders with push switches | One selector and four parameter knobs |
| 4 small OLED displays (SSD1306) with a TCA9548A multiplexer | One beside each parameter knob, showing its name and value |
| Colour TFT, 320 x 240 (ST7789 or ILI9341) | Shows the modules and which is selected |
| 2 push buttons | Save and load patches |

Pin numbers are set in one file, `appsettings.json`, so you can wire it your own way.

## Playing it

Turn the selector to step through the parts of the synth: oscillator, filter, envelopes, LFOs and effects. The four knobs then control that part, and their screens change to match. Pressing the selector swaps between alternative modules for that part, once you have added some (see the third post).

Save stores the current sound as a draft patch. On the web page you can rename it and publish it. Load lets you pick a published patch with the selector.

## Things worth knowing before you build

- **Use a good power supply.** A poor one put buzzing and ticking into the audio on my build. Changing the supply fixed it.
- **Leave some pins alone.** GPIO 18 to 21 carry the audio, 8 to 11 drive the TFT, and 2 and 3 drive the OLEDs. Avoid 0, 1 and 7 for knobs too.
- **The DAC is addressed by name.** The Pi's HDMI outputs take the first sound card numbers, so use `hw:sndrpihifiberry,0`. Add `dtoverlay=hifiberry-dac` to the Pi's `config.txt`.

## Trying it on a PC

You need the .NET 10 SDK and the code from [github.com/noisyvoltuk/Pisces](https://github.com/noisyvoltuk/Pisces). This runs the web interface with simulated sound, then you open the address it prints:

```bash
dotnet run --project Pisces.Web -- --Pisces:UseSimulatedCsound=true
```

For real sound, install CSound and run the orchestra in a second terminal. Replace `0` with your MIDI device number:

```bash
csound csound/pisces.csd -odac -M0
```

Then start the app without the simulated sound option.

## Where it stands

It plays, the panel and web interface work, and patches save and load. It ships with one module for each part of the synth. Two settings, LFO fade-in and filter LFO retrigger, are listed but not yet built. There is plenty of room to add to it.
