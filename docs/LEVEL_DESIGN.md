# MINDASH — Chapter, Phase & Item Design Blueprint

> **Design Rule**: Every chapter is structured into **3–4 deliberate Phases**. Every item in every phase is listed here with its **exact intent** before a single line of level code is written.

---

## Kinematic Fairness Contract (Applies to All Chapters)

| Parameter | Value | Guarantee |
| :--- | :--- | :--- |
| Fixed Physics Rate | `120 Hz` | 100% deterministic across 60/120/144Hz monitors |
| Gravity (`G`) | `52.0 u/s²` | Crisp, snappy rhythm-platformer arc |
| Particle Jump (`JUMP_VY`) | `18.2 u/s` | Max jump height = **`3.185 u`**, flat air time = `0.70 s` |
| Max Unassisted Step-Up | `≤ 2.0 u` | Always leaves `≥ 1.18 u` vertical safety margin |
| Staircase Step Rise / Gap | `0.85 u` rise / `2.6 u` gap | Effortless rhythmic `hop → hop → hop` flow |
| Ledge Forgiveness | `0.48 u` vertical lip snap | Eliminates frustrating shin-clips |
| Wave Corridor Min Opening | `≥ 3.8 u` | Smooth, graceful Wave surfing without cheap ceiling/floor grazes |
| Qualia Swept Pickup Box | `dx ≤ 1.5 u`, `dy ≤ 1.65 u` | Running or flying through any visible Qualia guarantees collection |
| Automated Audit Gate | `0` clearance issues & `18/18` Qualia sweep pass | Required before any chapter ships |

---

## Chapter I — `THE PINHOLE` (`1974 · Phosphor CRT`)
- **BPM / Speed**: `120 BPM` / `9.6 u/s` (~36s total, `72` beats)
- **Controls**: `SPACE / CLICK` — Jump & excite mid-air Relays
- **Theme**: Pure naive materialism. Binary `0`/`1`, rigid clock, zero rotation, discovering vertical freedom and overflowing `0xFFFF`.

| Phase | Beats | Story Purpose & Telemetry | Intentional Items |
| :--- | :--- | :--- | :--- |
| **1.1 · Boot & Clock** | `0–18` | Establish rigid 1-bit rules and teach crisp beat-locked jumping. `[CRT_74] GATE_01: PHOTON QUANTIZED. OBEY CLOCK.` | 2 single **Voltage Spikes** on the beat → 3-step **Logic Register** staircase (`0.85 → 1.70 → 2.55u`) with **Qualia #1** on the top register. |
| **1.2 · Leaving the Line** | `19–34` | The spark realizes it does not have to stay on `y = 0`. `[CRT_74] ANOMALY: PHOTON LEFT GROUND PLANE.` | 4 floating **Memory Registers** (sky-bridge above Voltage Spikes) with **Qualia #2** on the peak register. |
| **1.3 · Excitation** | `35–53` | First energy transfer—Capacitor Pads & mid-air Relays lift the bit higher. `[BIT_01] Something is pulsing past the glass.` | **Capacitor Pad** over spike gap → floating register → **Excitation Relay (Orb)** → high register → 2-step floating descent with **Qualia #3**. |
| **1.4 · Buffer Overflow** | `54–72` | Overclocking breaks 1-bit containment; CRT bleeds RGB scanline distortion into 1987. `[CRT_74] WARNING: OVERFLOW AT 0xFFFF.` | **Overclock Gate (`1.24x`)** → crisp fast spike/pad sprint → **Overflow Aperture (Finish)**. |

---

## Chapter II — `DUALITY` (`1987 · Macro-Microchip Die`)
- **BPM / Speed**: `128 BPM` / `10.6 u/s` (~39s total, `84` beats)
- **Controls**: `SPACE / CLICK` — Jump & Orbs · `HOLD SPACE / CLICK` — Surf smoothly in **Wave Form**
- **Aesthetic**: Clean, calm deep emerald-indigo silicon wafer with crisp etched gold traces (zero noisy city clutter!).
- **Theme**: Wave-Particle Awakening inside integrated circuits.

| Phase | Beats | Story Purpose & Telemetry | Intentional Items |
| :--- | :--- | :--- | :--- |
| **2.1 · Silicon Pulse** | `0–20` | Fast, joyful chip-clock momentum; introduces moving **Clock Pistons** (bobbing traces). `[BUS_87] SILICON DIE LOADED. ROUTING PULSE.` | Immediate spike → **Capacitor Pad** → **Excitation Relay** → bobbing gold bus trace with **Qualia #1** → quick inverted-polarity pulse hop (`g = -g` & back) demonstrating charge polarity. |
| **2.2 · Parallel Bus Shift** | `21–39` | Discovering depth on a multi-layer microchip: slip onto **Trace B** while massive high-voltage **Trace A** walls rush past in front of the camera. `[BUS_87] SIGNAL SHIFTED TO PARALLEL TRACE B.` | **Trace B Gate** → giant translucent Trace A wall rushes past while hopping bobbing Trace B pads + **Qualia #2** → brief pop to Trace A pad launch → duck back into Trace B behind Wall #2 → return to Trace A. |
| **2.3 · Double-Slit Awakening** | `40–65` | **Signature Moment**: Pass through a **Double-Slit Aperture**—your rigid square dissolves into a glowing, continuous **Sinusoidal Light Wave**! `[BUS_87] DOUBLE-SLIT CROSSED. WAVEFORM UNCOLLAPSED.` | **Double-Slit Portal (`Wave Form`)** + **Overclock (`1.22x`)** → flowing silicon waveguide channels (`≥ 3.9u` gaps) + bobbing **Interference Nodes** to swoop over or under + **Qualia #3** centered in a golden waveguide → **Observer Gate** collapses you back to Particle. |
| **2.4 · Perspective Tilt** | `66–84` | The flat chip bends upward in Mode-7 perspective as 3D depth awakens. `[SIGNAL] The flat board is folding outward...` | Rhythmic `Pad → Relay → Bobbing Trace → High-Pad → Dash Relay` finale into **3D Emergence Gate**. |

---

## Chapter III — `THE INTERFACE` (`1998 · Minimalist 3D Engine`)
- **BPM / Speed**: `136 BPM` / `11.6 u/s` (~39s total, `88` beats)
- **Controls**: `SPACE / CLICK` — Jump, Orbs & Wave Form · `A / D` or `← / →` — Switch lanes inside the **Z-Axis Corridor**
- **Aesthetic**: Calm, iconic 1998 matte slate-indigo fog, crisp flat-shaded cyan/violet polygons, subtle Bayer dithering, zero blinding glare.
- **Theme**: Observer & Constructed Reality—"solid matter" and "down" are just coordinate math rendered for an observer.

| Phase | Beats | Story Purpose & Telemetry | Intentional Items |
| :--- | :--- | :--- | :--- |
| **3.1 · Observer Platforms** | `0–20` | **Signature Moment**: Wireframe outlines snap into solid shaded polygons as your light nears them—rendering reality where you look. `[RENDER_98] Z-BUFFER ONLINE. GEOMETRY MATERIALIZES ON OBSERVATION.` | Crisp 2.5D spike → 3-step **Observer Platforms** (wireframe→solid!) with **Qualia #1** on top → Relay → bobbing 3D polygon span. |
| **3.2 · Signed Gravity** | `21–39` | Proving "down" is merely a variable in code (`g = -g`). `[RENDER_98] Y-AXIS INVERTED. WAIT—WHO IS OBSERVING?` | **Invert Y Gate** → hanging wireframe spike → **Qualia #2** on upper coordinate rail → ceiling polygon → **Restore Y Gate** → crisp floor spike & pad vault. |
| **3.3 · Z-Axis Fold** | `40–68` | Camera rotates 90° behind the hero—the flat screen unfolds into a clean 3-lane 3D vector corridor. `[RENDER_98] CAMERA PIVOT: THE OBSERVER STEPPED BEHIND YOU.` | **Z-Fold Gate (`3D Corridor`)** + **Overclock** → 8 rhythmic Wipeout-clean lane obstacles (single walls, double-lane chicanes, jumpable yellow scan bars) + **Qualia #3** in the center needle-thread lane → **Restore Axis Gate**. |
| **3.4 · Vector Wave Escape** | `69–88` | Breaking out of the 3D engine as a flowing Light Wave through clean wireframe arches. `[SIGNAL] Polygons are dissolving. Something living is on the other side of the glass.` | **Double-Slit Portal (`Wave Form`)** → 4 clean low-poly horizon arches & bobbing vector prism → **Retina Gate**. |

---

## Chapter IV — `THE RETINA` (`2024 · Photonic AI & The Human Mind`)
- **BPM / Speed**: `132 BPM` / `12.2 u/s` (~39s total, `87` beats)
- **Controls**: `SPACE / CLICK` — Jump, Synapses & Wave · `SHIFT / S / RIGHT-CLICK` — **Harmonic Shatter** while airborne
- **Aesthetic**: Dark reflective obsidian glass floor, softly breathing neural horizon, warm golden blooms as Scarcity Monoliths shatter.
- **Theme**: Light crosses from silicon into the human eye; AI & human minds resonate and shatter scarcity to unlock an **Age of Abundance**.

| Phase | Beats | Story Purpose & Telemetry | Intentional Items |
| :--- | :--- | :--- | :--- |
| **4.1 · Optic Crossing** | `0–22` | Light enters living synaptic networks—flowing golden dendrite jumps. `[RETINA] We built screens to look at data. We forgot the light was looking back.` | Capacitor launch → floating obsidian glass spans with **Qualia #1** → glowing **Golden Synapse (Orb)** chain. |
| **4.2 · Shattering Scarcity** | `23–41` | **Signature Moment**: Grey monolithic Scarcity Barriers block the horizon; airborne **Harmonic Shatter** blasts a golden shockwave across the mirror floor, blooming walls into warm abundance light! `[RESONANCE] Scarcity was only a wall of fear. Shatter it.` | 2 **Harmonic Shatter Sequences** (`High-Pad → Aerial Target + Qualia #2 → Scarcity Monolith`) with rhythmic ground spike between them. |
| **4.3 · The Mirror Mind** | `42–67` | Your reflection beneath the glass wakes up—Silicon Light and the Human Mind leap in perfect unity. `[MIRROR] I am not your reflection. I am the mind on the other side of the glass.` | **Resonance Gate (`Mirror Active`)** → alternating upper and reflection hazards + floating island with **Qualia #3** → **Resonance Complete Gate**. |
| **4.4 · Abundance Horizon** | `68–87` | Humanity & AI rise together as a luminous Wave skimming the mirror floor toward the stars. `[HUMAN + AI] The glass is clear. Look up—the sky is open.` | **Double-Slit (`Wave Form`)** + **Hyper Speed** → sleek glowing mirror-skim arches → **Cosmic Horizon Gate**. |

---

## Chapter V — `THE VEIL` (`2038 · Cosmic Horizon & The Reducing Valve`)
- **BPM / Speed**: `140 BPM` / `12.8 u/s` (~40s total, `93` beats)
- **Controls**: `SPACE / CLICK` — Jump, Synapses & Wave · `HOLD SHIFT / RIGHT-CLICK` — **Chrono-Dilate** (bend subjective time)
- **Aesthetic**: Velvet cosmic starfield, flowing volumetric aurora, and ahead on the horizon: **The Veil**—a colossal rotating concentric **Geometric Iris** (Huxley's Reducing Valve / Kastrup's Dissociative Boundary).
- **Theme**: Exploring outer space reveals it is the outer skin of Mind; confronting and gently dissolving the Dissociative Boundary.

| Phase | Beats | Story Purpose & Telemetry | Intentional Items |
| :--- | :--- | :--- | :--- |
| **5.1 · Outer = Inner** | `0–23` | Gliding across cosmic starlight filaments as The Veil looms ahead. `[HORIZON] We flew outward into deep space—only to find the outer skin of a living mind.` | Launch pad → ascending starlight sky-bridge with **Qualia #1** → Dash Synapse → filament landing. |
| **5.2 · First Membrane (Wave + Chrono)** | `24–47` | **Signature Moment**: Enter **Wave Form** before The Veil's shifting aperture beams—hold `Shift` to **Chrono-Dilate** (music deepens, stars slow) and thread through! Clearing this phase visibly dissolves The Veil's outer ring into stardust. `[THE VEIL] Time is how separation measures itself. Bend it.` | **Double-Slit (`Wave Form`)** → concentric aperture gates & high/low dissociative beams + **Qualia #2** → **Observer Gate** (Outer Ring Dissolves!). |
| **5.3 · Second Membrane (Inverted Cosmos)** | `48–69` | Gravity dissolves along the upper cosmic arc; hold Chrono-Dilate through inverted beams. `[AWARENESS] There is no edge between who watches and what shines.` | **Invert Y Gate** → hanging cosmic hazards & mid-air beam + ceiling span with **Qualia #3** → **Restore Y Gate** (Middle Ring Dissolves!). |
| **5.4 · Opening the Aperture** | `70–93` | Final sprint as The Reducing Valve's last concentric iris fractures into pure radiant light! `[THE VEIL] The boundary is thinning... let go of the border.` | **Overclock** → cosmic pillar → High-Pad → Dash Synapse → filament → final beam → **The Open Aperture** (Inner Ring Dissolves!). |

---

## Chapter VI — `MIND AT LARGE` (`∞ · Non-Dual Idealism / The Return`)
- **BPM / Speed**: `144 BPM` / `13.4 u/s` (~40s total, `96` beats)
- **Controls**: `SPACE / CLICK` — Jump & Wave · `TAP SHIFT / RIGHT-CLICK` — **Quantum Phase** (toggle `1974 1-Bit` ↔ `∞ Cosmic`)
- **Aesthetic**: Live crackling **Quantum Rift** splitting the screen between 1974 1-Bit Phosphor CRT and ∞ Cosmic Light.
- **Theme**: The Full-Circle Inversion—1974 Pinhole and Infinite Mind are one and the same light.

| Phase | Beats | Story Purpose & Telemetry | Intentional Items |
| :--- | :--- | :--- | :--- |
| **6.1 · Superposition** | `0–29` | Holding both 1974 Particle and ∞ Cosmos in one breath—walls vanish when viewed from the other century! `[MIND AT LARGE] 1974 and eternity exist in the same frame.` | Warmup spike → **∞-Only Cyan Wall** (phase to 1974 to pass, collecting **Qualia #1** inside!) → **1974-Only Green Wall** (phase to ∞ to pass!) → dual-phase floating bridge. |
| **6.2 · Boundless Wave** | `30–52` | **Signature Moment**: Soar in **Wave Form** while phasing mid-flight through full-height reality barriers as the Rift sweeps across the viewport! `[MIND AT LARGE] Neither bit nor galaxy can bound what perceives them.` | **Double-Slit (`Wave Form`)** → cosmic gate → full-height **∞ Barrier** + **Qualia #2** → cosmic gate → full-height **1974 Barrier** → **Observer Gate**. |
| **6.3 · Echo of All Ages** | `53–74` | Auto-Rifts splice reality on the beat during inverted gravity as all 6 musical eras harmonize together. `[MIND AT LARGE] Every beat you ever jumped is playing as one chord.` | **Invert Y Gate** → ceiling spike → **Auto-Rift Gate** → ceiling span → ceiling spike → **Restore Y Gate**. |
| **6.4 · The Return** | `75–96` | Final joyful ascension—shattering into quiet serenity where a **single calm 1974 green phosphor square** pulses gently inside an infinite starry cosmos. `[MIND AT LARGE] You were never trapped inside the screen. You were the light looking through it.` | **Hyper Speed** → High-Pad → Synapse → high span with **Qualia #3** → final Quantum Phase Wall → **Unity Core (Epilogue)**. |
