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

## 🚀 How to Run the Application

This application is available as a **standalone Windows Desktop App** (no setup required) or as a **web application** that can be run directly in your web browser.

---

### Option 1: Standalone Windows App (.exe) (Recommended for Non-Technical Users)
This option requires zero configuration or command-line commands.
1. Go to the **[Releases](https://github.com/Yeetman27yt/Hemi-Sync/releases)** section on the right-hand side of this GitHub page.
2. Download the **`Hemi-Sync-Windows.zip`** file from the latest release.
3. Locate the downloaded ZIP file in your downloads folder, right-click it, and select **Extract All...** to extract it.
4. Open the extracted folder, find the **`Hemi-Sync.exe`** application icon, and double-click it to launch the portal.
*Note: Since the app is built directly from our open-source code, Windows SmartScreen may show a warning. You can safely click "More Info" and select "Run Anyway".*

---

### Option 2: Run in Web Browser (No Installation)

#### Method A: Just Double-Click
1. Click the green **Code** button at the top right of this page and select **Download ZIP**.
2. Extract the downloaded ZIP file to any folder on your computer.
3. Locate the **`index.html`** file, double-click it, and it will immediately open the portal in your default web browser (Chrome, Edge, Firefox, or Safari).

#### Method B: Serve Locally (For Developers)
To prevent potential browser console warnings about local file routing restrictions, serve it using a local HTTP server:
* **Python**:
  ```bash
  python -m http.server 8000
  ```
  Open **[http://localhost:8000](http://localhost:8000)** in your browser.
* **Node.js**:
  ```bash
  npx serve .
  ```
  Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

### Option 3: Compile Desktop App from Source (For Developers)
If you want to modify the source code and rebuild the Windows desktop app yourself:
1. Make sure you have **Node.js** installed.
2. Open your terminal in the project directory and install the builder dependencies:
   ```bash
   npm install
   ```
3. Compile the application:
   ```bash
   npm run package
   ```
   The compiled `.exe` folder will be generated in the `dist/Hemi-Sync-win32-x64/` directory.

---

## 🛠️ Technology Stack
* **Structure**: Semantic HTML5 markup, optimized title tags, and SEO metadata.
* **Design & Layout**: Modern CSS grid/flexbox layouts, HSL color tokens, backdrop-filter glassmorphism, glowing radial gradients, and fluid keyframe animations.
* **Logic**: Vanilla ES6 JavaScript, Web Audio API (`AudioContext`, `OscillatorNode`, `ChannelMergerNode`, `AudioBuffer` for procedural noise generation), and HTML5 `<canvas>` rendering context.

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
