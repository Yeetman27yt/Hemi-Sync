# Hemi-Sync Portal 🧠✨

> A premium, interactive, web-based brainwave entrainment portal utilizing Web Audio API to synthesize binaural beats, Solfeggio healing tones, and ambient noise.

![Initial HUD State](https://raw.githubusercontent.com/username/repository/main/screenshots/hud-preview.png)

Hemi-Sync is a sleek, glassmorphic Single Page Application designed to facilitate **Hemispheric Synchronization (Hemi-Sync)**. By presenting slightly different frequency tones to each ear, the brain naturally integrates the waveforms and entrains itself to a third "beat" frequency, helping guide you into target states of consciousness like deep meditation, calm, focus, or sleep.

---

## 🌟 Features

* **Binaural Modulators**: Adjust hertz levels for left and right ears individually via precise tactile range sliders and digital numerical input boxes.
* **Link Locking coupling**: Tie left and right sliders together to maintain your target difference frequency gap while scrolling carrier pitches.
* **Solfeggio Carrier Presets**: Fast-tune your base pitch to 9 ancient Solfeggio carrier frequencies (e.g. 528 Hz for transformation, 396 Hz for releasing fear) while preserving your active brainwave difference.
* **Brainwave Entrainment Presets**: Instantly target specific entrainment frequencies:
  * **Delta (2.5 Hz)**: Deep sleep, healing, and subconscious access.
  * **Theta (6.0 Hz)**: Meditation, intuition, and dreaming.
  * **Alpha (10.0 Hz)**: Relaxed focus, calm, and stress release.
  * **Beta (20.0 Hz)**: Active cognition, energy, and alertness.
  * **Gamma (40.0 Hz)**: Peak concentration and high-level processing.
* **Ambient Soundscape Mixer**: Procedurally synthesize White Noise, Pink Noise (1/f waterfall effect), or Brown Noise (1/f² deep ocean rumble) to mask raw tone hums.
* **Real-time Oscillosope Visualizer**: Watch left/right wave summation envelopes intersect and brain hemisphere nodes pulse in phase with your target beat frequency.
* **No Dependencies / Vanilla Stack**: Built with pure HTML5, CSS3 Custom Properties, and vanilla Web Audio API JavaScript. 100% lightweight and fast.

---

## 🎧 The Science of Hemi-Sync & Binaural Beats

Binaural beats occur when two different tones are played in each ear. For example, if you hear **523 Hz** in your left ear and **533 Hz** in your right ear:
1. Your brain processes the signals and perceives a third, pulsing **10 Hz** tone (the difference).
2. Through the **Frequency Following Response**, your brain's electrical waves naturally synchronize (entrain) to this 10 Hz frequency.
3. A 10 Hz frequency corresponds to **Alpha brainwaves**, triggering relaxation and calm focus.
4. Hemispheric synchronization occurs as the left and right hemispheres work together in coherence to process the integrated beat.

*Note: Stereo headphones are **strictly required** for the binaural beat effect to work!*

---

## 🚀 How to Run Locally

Since this application is built entirely on vanilla web technologies, there are no build steps or dependencies to install.

### Method 1: Just Double-Click
1. Download or clone this repository.
2. Double-click the `index.html` file to launch it directly in your web browser.

### Method 2: Serve Locally (Recommended)
To prevent potential browser console warnings about local file loading, serve it using a lightweight local server:

#### Python
```bash
python -m http.server 8000
```
Open **[http://localhost:8000](http://localhost:8000)** in your browser.

#### Node.js / npm
```bash
npx serve .
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🛠️ Technology Stack
* **Structure**: Semantic HTML5 markup, optimized title tags, and SEO metadata.
* **Design & Layout**: Modern CSS grid/flexbox layouts, HSL color tokens, backdrop-filter glassmorphism, glowing radial gradients, and fluid keyframe animations.
* **Logic**: Vanilla ES6 JavaScript, Web Audio API (`AudioContext`, `OscillatorNode`, `ChannelMergerNode`, `AudioBuffer` for procedural noise generation), and HTML5 `<canvas>` rendering context.

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
