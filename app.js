/* ==========================================================================
   HEMI-SYNC AUDIO ENGINE & INTERACTIVE LOGIC
   ========================================================================== */

// Audio nodes and state
let audioCtx = null;
let leftOscillator = null;
let rightOscillator = null;
let leftGain = null;
let rightGain = null;
let noiseSource = null;
let noiseGain = null;
let masterGain = null;
let merger = null;

let isPlaying = false;
let isLinked = true; // Slider lock
let currentNoiseType = 'brown'; // Default noise selection
let noiseBuffers = {}; // Cache noise buffers to avoid re-creation

// Frequency config (defaults match Alpha state centered at 528 Hz Solfeggio)
let leftFreq = 523.0;
let rightFreq = 533.0;
const MIN_FREQ = 20.0;
const MAX_FREQ = 1000.0;

// UI Elements DOM Cache
const btnPlayPause = document.getElementById('btnPlayPause');
const btnPlayPauseText = document.getElementById('btnPlayPauseText');
const badgeEngineStatus = document.getElementById('badgeEngineStatus');

const rangeLeftHz = document.getElementById('rangeLeftHz');
const numLeftHz = document.getElementById('numLeftHz');
const rangeRightHz = document.getElementById('rangeRightHz');
const numRightHz = document.getElementById('numRightHz');
const btnSyncLock = document.getElementById('btnSyncLock');

const selectNoiseType = document.getElementById('selectNoiseType');
const rangeNoiseVol = document.getElementById('rangeNoiseVol');
const txtNoiseVol = document.getElementById('txtNoiseVol');

const rangeMasterVol = document.getElementById('rangeMasterVol');
const txtMasterVol = document.getElementById('txtMasterVol');

const valTelemetryLeft = document.getElementById('valTelemetryLeft');
const valTelemetryRight = document.getElementById('valTelemetryRight');
const valTelemetryBeat = document.getElementById('valTelemetryBeat');
const valTelemetryState = document.getElementById('valTelemetryState');

const hemiLeft = document.getElementById('hemiLeft');
const hemiRight = document.getElementById('hemiRight');
const glowLeft = document.getElementById('glowLeft');
const glowRight = document.getElementById('glowRight');

const presetButtons = [
  document.getElementById('presetAlpha'),
  document.getElementById('presetTheta'),
  document.getElementById('presetDelta'),
  document.getElementById('presetBeta'),
  document.getElementById('presetGamma')
];

const solfeggioButtons = [
  document.getElementById('solfeggio174'),
  document.getElementById('solfeggio285'),
  document.getElementById('solfeggio396'),
  document.getElementById('solfeggio417'),
  document.getElementById('solfeggio528'),
  document.getElementById('solfeggio639'),
  document.getElementById('solfeggio741'),
  document.getElementById('solfeggio852'),
  document.getElementById('solfeggio963')
];

const SOLFEGGIO_INFO = {
  174: 'Pain Relief',
  285: 'Tissue Healing',
  396: 'Fear Release',
  417: 'Cleansing & Change',
  528: 'Transformation & DNA',
  639: 'Harmony & Connection',
  741: 'Intuition & Detox',
  852: 'Spiritual Order',
  963: 'Awakening'
};

// Visualizer Setup
const canvas = document.getElementById('visualizerCanvas');
const ctx = canvas.getContext('2d');
let animationFrameId = null;
let visualTime = 0;

/* ==========================================================================
   INITIALIZATION
   ========================================================================== */
function init() {
  setupEventListeners();
  updateUI();
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  
  // Start the visualizer loop immediately (idle animation when not playing)
  drawVisualizer();
}

function resizeCanvas() {
  // Get CSS dimension to scale canvas buffer properly
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * window.devicePixelRatio;
  canvas.height = rect.height * window.devicePixelRatio;
}

/* ==========================================================================
   AUDIO ENGINE FUNCTIONS
   ========================================================================== */
function initAudio() {
  if (audioCtx) return;

  // Polyfill AudioContext
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  audioCtx = new AudioContextClass();

  // Create core gain nodes
  leftGain = audioCtx.createGain();
  rightGain = audioCtx.createGain();
  noiseGain = audioCtx.createGain();
  masterGain = audioCtx.createGain();

  // Left and Right channels start at equal gain (0.5 to balance panning merge)
  leftGain.gain.value = 0.5;
  rightGain.gain.value = 0.5;

  // Initial noise setup
  noiseGain.gain.value = parseFloat(rangeNoiseVol.value);
  
  // Master gain setting
  masterGain.gain.value = parseFloat(rangeMasterVol.value);

  // Channel Merger: combines single mono nodes into a multi-channel output
  // input 0 -> left channel, input 1 -> right channel
  merger = audioCtx.createChannelMerger(2);

  // Connection routing:
  // Left gain -> channel 0 of merger
  // Right gain -> channel 1 of merger
  leftGain.connect(merger, 0, 0);
  rightGain.connect(merger, 0, 1);

  // Noise routes to both channels (so it sounds central)
  noiseGain.connect(merger, 0, 0);
  noiseGain.connect(merger, 0, 1);

  // Merger connects to Master Gain, which connects to speakers
  merger.connect(masterGain);
  masterGain.connect(audioCtx.destination);

  // Generate background noise buffers
  generateNoiseBuffers();
}

function startAudio() {
  initAudio();
  
  // Resume context if suspended (browser security autoplay policies)
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  // Create & configure Left Ear Oscillator
  leftOscillator = audioCtx.createOscillator();
  leftOscillator.type = 'sine';
  leftOscillator.frequency.setValueAtTime(leftFreq, audioCtx.currentTime);
  leftOscillator.connect(leftGain);

  // Create & configure Right Ear Oscillator
  rightOscillator = audioCtx.createOscillator();
  rightOscillator.type = 'sine';
  rightOscillator.frequency.setValueAtTime(rightFreq, audioCtx.currentTime);
  rightOscillator.connect(rightGain);

  // Start oscillators
  leftOscillator.start();
  rightOscillator.start();

  // Start background noise
  playNoise();

  isPlaying = true;
  updateEngineStateUI();
}

function stopAudio() {
  if (!isPlaying) return;

  if (leftOscillator) {
    leftOscillator.stop();
    leftOscillator.disconnect();
    leftOscillator = null;
  }

  if (rightOscillator) {
    rightOscillator.stop();
    rightOscillator.disconnect();
    rightOscillator = null;
  }

  stopNoise();

  isPlaying = false;
  updateEngineStateUI();
}

/* ==========================================================================
   AMBIENT BACKGROUND NOISE SYNTHESIS
   ========================================================================== */
function generateNoiseBuffers() {
  const sampleRate = audioCtx.sampleRate;
  const bufferSize = sampleRate * 2; // 2 seconds of looping audio

  // 1. White Noise (Equal energy per frequency interval)
  const whiteBuffer = audioCtx.createBuffer(1, bufferSize, sampleRate);
  const whiteData = whiteBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    whiteData[i] = Math.random() * 2 - 1;
  }
  noiseBuffers['white'] = whiteBuffer;

  // 2. Pink Noise (1/f spectral density - natural waterfall sound)
  const pinkBuffer = audioCtx.createBuffer(1, bufferSize, sampleRate);
  const pinkData = pinkBuffer.getChannelData(0);
  let b0, b1, b2, b3, b4, b5, b6;
  b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0.0;
  for (let i = 0; i < bufferSize; i++) {
    let white = Math.random() * 2 - 1;
    // Kellet's refined filter approximation
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    pinkData[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
    pinkData[i] *= 0.11; // normalise output
    b6 = white * 0.115926;
  }
  noiseBuffers['pink'] = pinkBuffer;

  // 3. Brown Noise (1/f^2 spectral density - ocean rumble/low frequency thunder)
  const brownBuffer = audioCtx.createBuffer(1, bufferSize, sampleRate);
  const brownData = brownBuffer.getChannelData(0);
  let lastOut = 0.0;
  for (let i = 0; i < bufferSize; i++) {
    let white = Math.random() * 2 - 1;
    brownData[i] = (lastOut + (0.02 * white)) / 1.02;
    lastOut = brownData[i];
    brownData[i] *= 3.5; // normalise and amplify deep frequencies
  }
  noiseBuffers['brown'] = brownBuffer;
}

function playNoise() {
  stopNoise();

  if (currentNoiseType === 'none' || !audioCtx) return;

  const buffer = noiseBuffers[currentNoiseType];
  if (!buffer) return;

  noiseSource = audioCtx.createBufferSource();
  noiseSource.buffer = buffer;
  noiseSource.loop = true;
  noiseSource.connect(noiseGain);
  noiseSource.start();
}

function stopNoise() {
  if (noiseSource) {
    try {
      noiseSource.stop();
    } catch(e) {}
    noiseSource.disconnect();
    noiseSource = null;
  }
}

/* ==========================================================================
   EVENT LISTENERS & BINDINGS
   ========================================================================== */
function setupEventListeners() {
  // Master Play button
  btnPlayPause.addEventListener('click', () => {
    if (isPlaying) {
      stopAudio();
    } else {
      startAudio();
    }
  });

  // Frequency Sliders
  rangeLeftHz.addEventListener('input', (e) => {
    handleFrequencyChange('left', parseFloat(e.target.value));
  });

  rangeRightHz.addEventListener('input', (e) => {
    handleFrequencyChange('right', parseFloat(e.target.value));
  });

  // Frequency Numerical Inputs
  numLeftHz.addEventListener('change', (e) => {
    let val = clamp(parseFloat(e.target.value) || 523, MIN_FREQ, MAX_FREQ);
    handleFrequencyChange('left', val);
  });

  numRightHz.addEventListener('change', (e) => {
    let val = clamp(parseFloat(e.target.value) || 533, MIN_FREQ, MAX_FREQ);
    handleFrequencyChange('right', val);
  });

  // Fine-tuning buttons
  setupFineTuneButtons();

  // Sync Lock button
  btnSyncLock.addEventListener('click', () => {
    isLinked = !isLinked;
    btnSyncLock.classList.toggle('locked', isLinked);
    btnSyncLock.setAttribute('aria-pressed', isLinked);
    btnSyncLock.querySelector('.sync-status-text').textContent = isLinked ? 'LINKED' : 'UNLINKED';
    
    // Clear active status on presets if unlinked and edited, but maintain preset lock
    if (isLinked) {
      matchPresetsToCurrentDiff();
    }
  });

  // Preset Buttons (Brainwave states - alters difference)
  presetButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const diff = parseFloat(btn.dataset.diff);
      
      // Calculate current carrier frequency to adjust around
      const currentCarrier = (leftFreq + rightFreq) / 2;
      
      // De-activate all presets
      presetButtons.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });

      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      // Adjust frequencies around the current carrier pitch
      const l = currentCarrier - (diff / 2);
      const r = currentCarrier + (diff / 2);
      
      leftFreq = parseFloat(l.toFixed(1));
      rightFreq = parseFloat(r.toFixed(1));

      // Push to hardware
      updateFrequencyNodes();
      updateUI();
    });
  });

  // Solfeggio Buttons (Solfeggio carriers - alters base pitch)
  solfeggioButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const carrier = parseFloat(btn.dataset.carrier);
      
      // Calculate current difference frequency to preserve
      const currentDiff = Math.abs(rightFreq - leftFreq);

      // De-activate all solfeggio presets
      solfeggioButtons.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });

      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      // Adjust frequencies around the Solfeggio carrier pitch
      const l = carrier - (currentDiff / 2);
      const r = carrier + (currentDiff / 2);

      leftFreq = parseFloat(l.toFixed(1));
      rightFreq = parseFloat(r.toFixed(1));

      // Push to hardware
      updateFrequencyNodes();
      updateUI();
    });
  });

  // Noise Mixer Settings
  selectNoiseType.addEventListener('change', (e) => {
    currentNoiseType = e.target.value;
    if (isPlaying) {
      playNoise();
    }
  });

  rangeNoiseVol.addEventListener('input', (e) => {
    const vol = parseFloat(e.target.value);
    txtNoiseVol.textContent = Math.round(vol * 100) + '%';
    rangeNoiseVol.style.setProperty('--value', `${vol * 100}%`);
    if (noiseGain && audioCtx) {
      noiseGain.gain.setValueAtTime(vol, audioCtx.currentTime);
    }
  });

  // Master Volume
  rangeMasterVol.addEventListener('input', (e) => {
    const vol = parseFloat(e.target.value);
    txtMasterVol.textContent = Math.round(vol * 100) + '%';
    rangeMasterVol.style.setProperty('--value', `${vol * 100}%`);
    if (masterGain && audioCtx) {
      masterGain.gain.setValueAtTime(vol, audioCtx.currentTime);
    }
  });
}

function setupFineTuneButtons() {
  document.getElementById('btnLeftDec10').addEventListener('click', () => handleFrequencyAdjust('left', -10));
  document.getElementById('btnLeftDec1').addEventListener('click', () => handleFrequencyAdjust('left', -1));
  document.getElementById('btnLeftInc1').addEventListener('click', () => handleFrequencyAdjust('left', 1));
  document.getElementById('btnLeftInc10').addEventListener('click', () => handleFrequencyAdjust('left', 10));

  document.getElementById('btnRightDec10').addEventListener('click', () => handleFrequencyAdjust('right', -10));
  document.getElementById('btnRightDec1').addEventListener('click', () => handleFrequencyAdjust('right', -1));
  document.getElementById('btnRightInc1').addEventListener('click', () => handleFrequencyAdjust('right', 1));
  document.getElementById('btnRightInc10').addEventListener('click', () => handleFrequencyAdjust('right', 10));
}

/* ==========================================================================
   FREQUENCY ADJUSTMENT LOGIC
   ========================================================================== */
function handleFrequencyAdjust(side, delta) {
  if (side === 'left') {
    handleFrequencyChange('left', leftFreq + delta);
  } else {
    handleFrequencyChange('right', rightFreq + delta);
  }
}

function handleFrequencyChange(triggeredSide, targetValue) {
  const clampedVal = clamp(targetValue, MIN_FREQ, MAX_FREQ);

  if (isLinked) {
    // If linked, shift both channels by the exact same amount
    const difference = rightFreq - leftFreq;
    
    if (triggeredSide === 'left') {
      leftFreq = clampedVal;
      // Make sure right channel stays within bounds when dragging
      rightFreq = clamp(leftFreq + difference, MIN_FREQ, MAX_FREQ);
    } else {
      rightFreq = clampedVal;
      // Make sure left channel stays within bounds when dragging
      leftFreq = clamp(rightFreq - difference, MIN_FREQ, MAX_FREQ);
    }
  } else {
    // If not linked, adjust only the target channel
    if (triggeredSide === 'left') {
      leftFreq = clampedVal;
    } else {
      rightFreq = clampedVal;
    }
    
    // Clear active preset buttons as the user has broken custom preset configurations
    presetButtons.forEach(btn => {
      btn.classList.remove('active');
      btn.setAttribute('aria-pressed', 'false');
    });
  }

  // Round values to 1 decimal place to prevent floating-point weirdness in UI
  leftFreq = parseFloat(leftFreq.toFixed(1));
  rightFreq = parseFloat(rightFreq.toFixed(1));

  // Push to hardware
  updateFrequencyNodes();
  
  // Highlight corresponding preset if the difference exactly matches a preset
  matchPresetsToCurrentDiff();
  
  // Refresh layout
  updateUI();
}

function updateFrequencyNodes() {
  if (leftOscillator && audioCtx) {
    leftOscillator.frequency.setValueAtTime(leftFreq, audioCtx.currentTime);
  }
  if (rightOscillator && audioCtx) {
    rightOscillator.frequency.setValueAtTime(rightFreq, audioCtx.currentTime);
  }
}

function matchPresetsToCurrentDiff() {
  const diff = Math.abs(rightFreq - leftFreq);
  
  // Check if current difference matches a preset
  let matched = false;
  presetButtons.forEach(btn => {
    const presetDiff = parseFloat(btn.dataset.diff);
    // Allow slight decimal buffer due to link dragging adjustments
    if (Math.abs(diff - presetDiff) < 0.05) {
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      matched = true;
    } else {
      btn.classList.remove('active');
      btn.setAttribute('aria-pressed', 'false');
    }
  });
}

/* ==========================================================================
   UI SYNCHRONIZATION
   ========================================================================== */
function updateUI() {
  // Sliders
  rangeLeftHz.value = leftFreq;
  rangeRightHz.value = rightFreq;

  // Set active progress bar fills for range sliders
  rangeLeftHz.style.setProperty('--value', `${(leftFreq - MIN_FREQ) / (MAX_FREQ - MIN_FREQ) * 100}%`);
  rangeRightHz.style.setProperty('--value', `${(rightFreq - MIN_FREQ) / (MAX_FREQ - MIN_FREQ) * 100}%`);
  rangeNoiseVol.style.setProperty('--value', `${rangeNoiseVol.value * 100}%`);
  rangeMasterVol.style.setProperty('--value', `${rangeMasterVol.value * 100}%`);

  // Number Fields
  numLeftHz.value = leftFreq;
  numRightHz.value = rightFreq;

  // Telemetry Dashboard
  valTelemetryLeft.textContent = leftFreq.toFixed(1) + ' Hz';
  valTelemetryRight.textContent = rightFreq.toFixed(1) + ' Hz';

  const beatFreq = Math.abs(rightFreq - leftFreq);
  valTelemetryBeat.textContent = beatFreq.toFixed(1) + ' Hz';

  // Determine brainwave category and summary text
  let stateText = 'CUSTOM STATE';
  
  if (beatFreq >= 0.1 && beatFreq < 4) {
    stateText = 'DELTA (Deep Sleep & Healing)';
  } else if (beatFreq >= 4 && beatFreq < 8) {
    stateText = 'THETA (Meditation & Lucid Dreaming)';
  } else if (beatFreq >= 8 && beatFreq < 12) {
    stateText = 'ALPHA (Relaxed Focus & Stress Release)';
  } else if (beatFreq >= 12 && beatFreq < 30) {
    stateText = 'BETA (Active Cognition & Energy)';
  } else if (beatFreq >= 30 && beatFreq <= 50) {
    stateText = 'GAMMA (Peak Concentration & Processing)';
  } else if (beatFreq > 50) {
    stateText = 'HIGH FREQUENCY BEAT';
  } else if (beatFreq < 0.1) {
    stateText = 'SYNCHRONIZED CARRIER (No Beat)';
  }

  // Calculate current carrier frequency
  const carrier = (leftFreq + rightFreq) / 2;

  // Highlight active Solfeggio preset if current carrier matches
  solfeggioButtons.forEach(btn => {
    const btnCarrier = parseFloat(btn.dataset.carrier);
    if (Math.abs(carrier - btnCarrier) < 0.1) {
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
    } else {
      btn.classList.remove('active');
      btn.setAttribute('aria-pressed', 'false');
    }
  });

  // Append Solfeggio details to the telemetry text if active
  let solfeggioText = '';
  for (let f of Object.keys(SOLFEGGIO_INFO)) {
    if (Math.abs(carrier - parseFloat(f)) < 0.5) {
      solfeggioText = ` | ${f}Hz Solfeggio (${SOLFEGGIO_INFO[f]})`;
      break;
    }
  }

  valTelemetryState.textContent = stateText + solfeggioText;

  // Manage hemisphere pulsing speed based on beat frequency
  if (isPlaying && beatFreq > 0.1) {
    // Pulse speed scales: 1Hz beat -> 1s pulse, 10Hz beat -> 0.1s pulse
    // Limit to human eye refresh boundaries so it doesn't cause strobe visual discomfort
    const pulseDuration = Math.min(2.0, Math.max(0.12, 1 / beatFreq));
    hemiLeft.style.setProperty('--pulse-duration', `${pulseDuration}s`);
    hemiRight.style.setProperty('--pulse-duration', `${pulseDuration}s`);
    hemiLeft.classList.add('pulsing');
    hemiRight.classList.add('pulsing');
  } else {
    hemiLeft.classList.remove('pulsing');
    hemiRight.classList.remove('pulsing');
  }

  // Adjust neon glow opacities dynamically based on volume settings
  const targetOpacity = isPlaying ? 0.25 : 0.05;
  glowLeft.style.opacity = targetOpacity;
  glowRight.style.opacity = targetOpacity;
}

function updateEngineStateUI() {
  if (isPlaying) {
    btnPlayPause.classList.add('playing');
    btnPlayPauseText.textContent = 'PAUSE SESSION';
    badgeEngineStatus.innerHTML = `
      <span class="status-indicator-dot green"></span>
      <span class="status-text">ACTIVE</span>
    `;
  } else {
    btnPlayPause.classList.remove('playing');
    btnPlayPauseText.textContent = 'START SESSION';
    badgeEngineStatus.innerHTML = `
      <span class="status-indicator-dot red"></span>
      <span class="status-text">OFFLINE</span>
    `;
  }
  updateUI();
}

/* ==========================================================================
   CANVAS WAVE VISUALIZER
   ========================================================================== */
function drawVisualizer() {
  animationFrameId = requestAnimationFrame(drawVisualizer);

  const width = canvas.width;
  const height = canvas.height;

  // Clear background
  ctx.fillStyle = '#060913';
  ctx.fillRect(0, 0, width, height);

  // Draw cyber grid
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
  ctx.lineWidth = 1;
  const gridSize = 40;
  for (let x = 0; x < width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Zero-line baseline
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.beginPath();
  ctx.moveTo(0, height / 2);
  ctx.lineTo(width, height / 2);
  ctx.stroke();

  // Wave mathematical details
  const leftWaveFreq = leftFreq;
  const rightWaveFreq = rightFreq;
  const beatFreq = Math.abs(rightWaveFreq - leftWaveFreq);

  // Speed factor for scrolling wave
  const speed = isPlaying ? 0.05 : 0.005;
  visualTime += speed;

  // Render waveforms
  // 1. Left Channel Wave (Cyan)
  ctx.beginPath();
  ctx.strokeStyle = 'rgba(0, 242, 254, 0.4)';
  ctx.lineWidth = 2;
  for (let x = 0; x < width; x++) {
    // Map x position to frequency phase
    const angle = (x / width) * Math.PI * 4 * (leftWaveFreq / 200) - visualTime * 2;
    const y = height / 2 + Math.sin(angle) * 35;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // 2. Right Channel Wave (Magenta)
  ctx.beginPath();
  ctx.strokeStyle = 'rgba(255, 0, 127, 0.4)';
  ctx.lineWidth = 2;
  for (let x = 0; x < width; x++) {
    const angle = (x / width) * Math.PI * 4 * (rightWaveFreq / 200) - visualTime * 2.1;
    const y = height / 2 + Math.sin(angle) * 35;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // 3. Central Synced Interference Pattern (Gold Wave - Binaural Entrainment)
  // This wave simulates the acoustic envelope summation.
  // The amplitude pulses at the beat frequency rate.
  ctx.beginPath();
  ctx.strokeStyle = 'rgba(245, 208, 97, 0.95)';
  ctx.lineWidth = 3;
  ctx.shadowColor = 'rgba(245, 208, 97, 0.5)';
  ctx.shadowBlur = isPlaying ? 10 : 0;

  for (let x = 0; x < width; x++) {
    const carrierProgress = (x / width) * Math.PI * 4 * 1.5;
    
    // Envelope calculates amplitude modulation based on the binaural beat frequency
    let envelope = 1.0;
    if (isPlaying && beatFreq > 0.1) {
      // Modulation frequency is beatFreq / 2. Envelope oscillates between 0.2 and 1.0
      const envelopeAngle = (x / width) * Math.PI * 2 * (beatFreq / 10) - (visualTime * (beatFreq / 8));
      envelope = 0.6 + Math.cos(envelopeAngle) * 0.4;
    } else if (!isPlaying) {
      envelope = 0.5; // Idle flat state
    }

    const carrierAngle = carrierProgress - visualTime * 6;
    const y = height / 2 + Math.sin(carrierAngle) * (50 * envelope);

    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.shadowBlur = 0; // Reset shadow for next frame
}

/* ==========================================================================
   UTILITY HELPER FUNCTIONS
   ========================================================================== */
function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

// Start everything
document.addEventListener('DOMContentLoaded', init);
