/* ==========================================================================
   FCLIKER — Motor de Sonido Dopamínico (src/js/audio.js)
   100% Web Audio API sintetizado (sin archivos mp3 externos).
   Escala pentatónica ascendente para rachas de clics rápidos.
   ========================================================================== */

window.FCLIKER_AUDIO = (function () {
  'use strict';

  var STORAGE_KEY = 'fcliker_audio_enabled_v1';
  var ctx = null;
  var enabled = true;
  var lastClickTime = 0;
  var noteIndex = 0;

  // Escala pentatónica mayor en Do (dos octavas para subidón progresivo)
  var PENTATONIC_HZ = [
    261.63, 293.66, 329.63, 392.0, 440.0,
    523.25, 587.33, 659.25, 783.99, 880.0,
    1046.5
  ];

  try {
    var saved = localStorage.getItem(STORAGE_KEY);
    if (saved === '0') enabled = false;
  } catch (e) {
    // Ignorar si localStorage no está disponible
  }

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function playTone(freq, duration, type, volume, delay, endFreq) {
    var ac = ensureContext();
    if (!ac) return;
    var now = ac.currentTime + (delay || 0);
    var osc = ac.createOscillator();
    var gain = ac.createGain();

    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    var vol = Math.max(0.001, volume || 0.08);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /**
   * Clic en el Gran Emblema Central:
   * Sube de tono en la escala pentatónica cuando haces clics rápidos.
   */
  function playClick(isNuclear) {
    var nowMs = performance.now();
    if (nowMs - lastClickTime < 420) {
      noteIndex = Math.min(PENTATONIC_HZ.length - 1, noteIndex + 1);
    } else {
      noteIndex = 0;
    }
    lastClickTime = nowMs;

    var freq = PENTATONIC_HZ[noteIndex];
    if (isNuclear) {
      playTone(freq * 1.5, 0.14, 'sawtooth', 0.06, 0, freq * 2.1);
      playTone(freq * 2, 0.11, 'triangle', 0.08, 0.015, freq * 2.4);
    } else {
      playTone(freq, 0.09, 'triangle', 0.09, 0, freq * 1.12);
      playTone(freq * 2, 0.055, 'sine', 0.04, 0.008, freq * 1.9);
    }
  }

  /** Compra de edificio */
  function playBuy() {
    playTone(392.0, 0.11, 'triangle', 0.08, 0, 440.0);
    playTone(523.25, 0.16, 'triangle', 0.09, 0.05, 587.33);
  }

  /** Compra de mejora */
  function playUpgrade() {
    playTone(523.25, 0.1, 'sine', 0.08, 0);
    playTone(659.25, 0.1, 'sine', 0.08, 0.06);
    playTone(783.99, 0.18, 'triangle', 0.09, 0.12);
  }

  /** Logro desbloqueado */
  function playAchievement() {
    var notes = [523.25, 659.25, 783.99, 1046.5];
    for (var i = 0; i < notes.length; i++) {
      playTone(notes[i], 0.24, 'triangle', 0.08, i * 0.075);
    }
  }

  /** Aparición de Sobre B Dorado */
  function playGoldenSpawn() {
    playTone(880, 0.14, 'sine', 0.06, 0, 1174.66);
    playTone(1318.51, 0.28, 'sine', 0.06, 0.09, 1567.98);
  }

  /** Cazar Sobre B Dorado */
  function playGoldenCatch() {
    var chord = [523.25, 659.25, 783.99, 987.77, 1318.51];
    for (var i = 0; i < chord.length; i++) {
      playTone(chord[i], 0.34, 'triangle', 0.085, i * 0.045);
    }
  }

  /** Prestigio (Amnistía General) */
  function playPrestige() {
    playTone(196.0, 0.5, 'sawtooth', 0.05, 0, 523.25);
    playTone(392.0, 0.55, 'triangle', 0.08, 0.18, 783.99);
    playTone(1046.5, 0.65, 'sine', 0.09, 0.38);
  }

  function isEnabled() {
    return enabled;
  }

  function toggle() {
    enabled = !enabled;
    try {
      localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0');
    } catch (e) {}
    if (enabled) {
      playTone(523.25, 0.12, 'triangle', 0.08, 0, 659.25);
    }
    return enabled;
  }

  return {
    playClick: playClick,
    playBuy: playBuy,
    playUpgrade: playUpgrade,
    playAchievement: playAchievement,
    playGoldenSpawn: playGoldenSpawn,
    playGoldenCatch: playGoldenCatch,
    playPrestige: playPrestige,
    isEnabled: isEnabled,
    toggle: toggle
  };
})();
