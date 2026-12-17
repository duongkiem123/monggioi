/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ElementType } from "../types";

class SoundEffectsManager {
  private ctx: AudioContext | null = null;
  private enabled: boolean = true;
  private ambientGainNode: GainNode | null = null;
  private ambientOscillators: (OscillatorNode | AudioBufferSourceNode)[] = [];
  private currentResonanceElement: ElementType | null = null;

  private init() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    } catch (e) {
      console.warn("[SoundEffects] AudioContext initialization deferred:", e);
    }
  }

  toggle(enabled: boolean) {
    this.enabled = enabled;
    if (enabled) {
      this.init();
    } else {
      this.stopResonanceAmbient();
    }
  }

  stopResonanceAmbient() {
    if (this.ambientGainNode && this.ctx) {
      try {
        this.ambientGainNode.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.3);
        setTimeout(() => {
          this.ambientOscillators.forEach((osc) => {
            try {
              if ("stop" in osc) osc.stop();
              osc.disconnect();
            } catch (e) {}
          });
          this.ambientOscillators = [];
          if (this.ambientGainNode) {
            this.ambientGainNode.disconnect();
            this.ambientGainNode = null;
          }
        }, 320);
      } catch (e) {
        this.ambientOscillators = [];
        this.ambientGainNode = null;
      }
    } else {
      this.ambientOscillators = [];
      this.ambientGainNode = null;
    }
    this.currentResonanceElement = null;
  }

  setElementalResonanceAmbient(element: ElementType | null) {
    if (!this.enabled || !element) {
      this.stopResonanceAmbient();
      return;
    }

    if (this.currentResonanceElement === element && this.ambientGainNode) {
      return; // Already playing this ambient loop
    }

    this.stopResonanceAmbient();
    this.init();
    const ctx = this.ctx;
    if (!ctx) return;

    this.currentResonanceElement = element;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.035, ctx.currentTime + 0.5); // Comfortable ambient level
    masterGain.connect(ctx.destination);
    this.ambientGainNode = masterGain;

    const oscList: (OscillatorNode | AudioBufferSourceNode)[] = [];

    switch (element) {
      case ElementType.KIM: {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        osc1.type = "sine";
        osc2.type = "triangle";
        osc1.frequency.setValueAtTime(432, ctx.currentTime);
        osc2.frequency.setValueAtTime(864, ctx.currentTime);

        const lfo = ctx.createOscillator();
        lfo.frequency.setValueAtTime(0.2, ctx.currentTime);
        const lfoGain = ctx.createGain();
        lfoGain.gain.setValueAtTime(15, ctx.currentTime);
        lfo.connect(lfoGain);
        lfoGain.connect(osc2.frequency);

        osc1.connect(masterGain);
        osc2.connect(masterGain);
        osc1.start();
        osc2.start();
        lfo.start();
        oscList.push(osc1, osc2, lfo);
        break;
      }
      case ElementType.MOC: {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        osc1.type = "sine";
        osc2.type = "triangle";
        osc1.frequency.setValueAtTime(220, ctx.currentTime);
        osc2.frequency.setValueAtTime(330, ctx.currentTime);

        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        noise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(350, ctx.currentTime);

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.015, ctx.currentTime);

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(masterGain);

        osc1.connect(masterGain);
        osc2.connect(masterGain);

        osc1.start();
        osc2.start();
        noise.start();
        oscList.push(osc1, osc2, noise);
        break;
      }
      case ElementType.THUY: {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        osc1.type = "sine";
        osc2.type = "sine";
        osc1.frequency.setValueAtTime(528, ctx.currentTime);
        osc2.frequency.setValueAtTime(792, ctx.currentTime);

        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        noise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(300, ctx.currentTime);

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.02, ctx.currentTime);

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(masterGain);

        osc1.connect(masterGain);
        osc2.connect(masterGain);

        osc1.start();
        osc2.start();
        noise.start();
        oscList.push(osc1, osc2, noise);
        break;
      }
      case ElementType.HOA: {
        const osc1 = ctx.createOscillator();
        osc1.type = "sawtooth";
        osc1.frequency.setValueAtTime(110, ctx.currentTime);

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(280, ctx.currentTime);

        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        noise.loop = true;

        const noiseFilter = ctx.createBiquadFilter();
        noiseFilter.type = "bandpass";
        noiseFilter.frequency.setValueAtTime(180, ctx.currentTime);

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.025, ctx.currentTime);

        noise.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(masterGain);

        osc1.connect(filter);
        filter.connect(masterGain);

        osc1.start();
        noise.start();
        oscList.push(osc1, noise);
        break;
      }
      case ElementType.THO: {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        osc1.type = "sine";
        osc2.type = "sine";
        osc1.frequency.setValueAtTime(64, ctx.currentTime);
        osc2.frequency.setValueAtTime(128, ctx.currentTime);

        osc1.connect(masterGain);
        osc2.connect(masterGain);

        osc1.start();
        osc2.start();
        oscList.push(osc1, osc2);
        break;
      }
    }

    this.ambientOscillators = oscList;
  }

  getIsEnabled() {
    return this.enabled;
  }

  playClick() {
    if (!this.enabled) return;
    this.init();
    const ctx = this.ctx;
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = "sine";
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.08);

    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);

    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  }

  playSlash() {
    if (!this.enabled) return;
    this.init();
    const ctx = this.ctx;
    if (!ctx) return;

    // Simulate blade slash: highpass filtered white noise + oscillator sweep
    const bufferSize = ctx.sampleRate * 0.15;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(1200, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(3000, ctx.currentTime + 0.15);

    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);

    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Add a fast metallic oscillator pitch drop
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.12);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.08, ctx.currentTime);
    oscGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);

    noise.start();
    osc.start();
    noise.stop(ctx.currentTime + 0.15);
    osc.stop(ctx.currentTime + 0.15);
  }

  playAttack() {
    this.playSlash();
  }

  playSkill(element?: ElementType) {
    if (element === ElementType.HOA) {
      this.playFire();
    } else if (element === ElementType.THUY) {
      this.playIce();
    } else if (element === ElementType.MOC) {
      this.playIce();
    } else if (element === ElementType.THO) {
      this.playShield();
    } else {
      this.playBreakthrough();
    }
  }

  playFire() {
    if (!this.enabled) return;
    this.init();
    const ctx = this.ctx;
    if (!ctx) return;

    // Simulate fireball explosive/burning sound: lowpass filtered noise
    const bufferSize = ctx.sampleRate * 0.3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(450, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.3);

    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0.25, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);

    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Warm undertone oscillator
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(120, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(40, ctx.currentTime + 0.25);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.12, ctx.currentTime);
    oscGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);

    noise.start();
    osc.start();
    noise.stop(ctx.currentTime + 0.3);
    osc.stop(ctx.currentTime + 0.3);
  }

  playIce() {
    if (!this.enabled) return;
    this.init();
    const ctx = this.ctx;
    if (!ctx) return;

    // High pitch freezing bell/chime sound
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(1200, ctx.currentTime);
    osc1.frequency.exponentialRampToValueAtTime(1800, ctx.currentTime + 0.25);

    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(1540, ctx.currentTime);
    osc2.frequency.exponentialRampToValueAtTime(2200, ctx.currentTime + 0.25);

    gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.25);

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc1.start();
    osc2.start();
    osc1.stop(ctx.currentTime + 0.25);
    osc2.stop(ctx.currentTime + 0.25);
  }

  playHeal() {
    if (!this.enabled) return;
    this.init();
    const ctx = this.ctx;
    if (!ctx) return;

    // Sparkly sweep upwards
    const baseFreq = 220;
    const notesCount = 6;
    const duration = 0.4;

    const mainGain = ctx.createGain();
    mainGain.gain.setValueAtTime(0.08, ctx.currentTime);
    mainGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
    mainGain.connect(ctx.destination);

    for (let i = 0; i < notesCount; i++) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      // pentatonic harmony
      const multiplier = [1, 1.25, 1.5, 1.75, 2, 2.5][i];
      const timeOffset = i * 0.05;

      osc.frequency.setValueAtTime(baseFreq * multiplier, ctx.currentTime + timeOffset);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * multiplier * 1.5, ctx.currentTime + timeOffset + 0.2);

      const individualGain = ctx.createGain();
      individualGain.gain.setValueAtTime(0.06, ctx.currentTime + timeOffset);
      individualGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + timeOffset + 0.2);

      osc.connect(individualGain);
      individualGain.connect(mainGain);

      osc.start(ctx.currentTime + timeOffset);
      osc.stop(ctx.currentTime + timeOffset + 0.22);
    }
  }

  playShield() {
    if (!this.enabled) return;
    this.init();
    const ctx = this.ctx;
    if (!ctx) return;

    // Deep heavy thud
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(180, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(60, ctx.currentTime + 0.2);

    gainNode.gain.setValueAtTime(0.2, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Metal clank component
    const clank = ctx.createOscillator();
    clank.type = "triangle";
    clank.frequency.setValueAtTime(320, ctx.currentTime);
    clank.frequency.linearRampToValueAtTime(200, ctx.currentTime + 0.1);

    const clankGain = ctx.createGain();
    clankGain.gain.setValueAtTime(0.08, ctx.currentTime);
    clankGain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.1);

    clank.connect(clankGain);
    clankGain.connect(ctx.destination);

    osc.start();
    clank.start();
    osc.stop(ctx.currentTime + 0.22);
    clank.stop(ctx.currentTime + 0.12);
  }

  playHit() {
    if (!this.enabled) return;
    this.init();
    const ctx = this.ctx;
    if (!ctx) return;

    // Short standard monster hit
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(250, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(90, ctx.currentTime + 0.08);

    gainNode.gain.setValueAtTime(0.12, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.09);
  }

  playBreakthrough() {
    if (!this.enabled) return;
    this.init();
    const ctx = this.ctx;
    if (!ctx) return;

    // Celestial rising tone followed by chime
    const mainGain = ctx.createGain();
    mainGain.gain.setValueAtTime(0.12, ctx.currentTime);
    mainGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.2);
    mainGain.connect(ctx.destination);

    // Swell oscillator
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(220, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.8);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.0, ctx.currentTime);
    oscGain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.4);
    oscGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);

    osc.connect(oscGain);
    oscGain.connect(mainGain);

    // Sparkling bell rings
    const bells = [1, 1.2, 1.5, 1.8, 2.0, 2.4];
    bells.forEach((mult, index) => {
      const bellOsc = ctx.createOscillator();
      bellOsc.type = "triangle";
      bellOsc.frequency.setValueAtTime(880 * mult, ctx.currentTime + 0.5 + index * 0.04);

      const bellGain = ctx.createGain();
      bellGain.gain.setValueAtTime(0.08, ctx.currentTime + 0.5 + index * 0.04);
      bellGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.9 + index * 0.04);

      bellOsc.connect(bellGain);
      bellGain.connect(mainGain);

      bellOsc.start(ctx.currentTime + 0.5 + index * 0.04);
      bellOsc.stop(ctx.currentTime + 1.0 + index * 0.04);
    });

    osc.start();
    osc.stop(ctx.currentTime + 0.85);
  }

  playQuestComplete() {
    if (!this.enabled) return;
    this.init();
    const ctx = this.ctx;
    if (!ctx) return;

    // Brief happy victory tune (3 notes)
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    const dur = 0.15;

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * dur);

      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0.06, ctx.currentTime + idx * dur);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * dur + dur * 1.5);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(ctx.currentTime + idx * dur);
      osc.stop(ctx.currentTime + idx * dur + dur * 2);
    });
  }

  playSuccess() {
    this.playQuestComplete();
  }

  playLevelUp() {
    this.playBreakthrough();
  }

  playChime() {
    if (!this.enabled) return;
    this.init();
    const ctx = this.ctx;
    if (!ctx) return;

    // Celestial multi-tone chime sweep (E5, G#5, B5, E6, G#6)
    const notes = [659.25, 830.61, 987.77, 1318.51, 1661.22];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.07);

      gainNode.gain.setValueAtTime(0.12, ctx.currentTime + idx * 0.07);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.07 + 0.45);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(ctx.currentTime + idx * 0.07);
      osc.stop(ctx.currentTime + idx * 0.07 + 0.5);
    });
  }

  playCoin() {
    if (!this.enabled) return;
    this.init();
    const ctx = this.ctx;
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(987.77, ctx.currentTime); // B5
    osc.frequency.setValueAtTime(1318.51, ctx.currentTime + 0.08); // E6

    gainNode.gain.setValueAtTime(0.08, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  }

  playDefeat() {
    if (!this.enabled) return;
    this.init();
    const ctx = this.ctx;
    if (!ctx) return;

    // Sorrowful falling sweep
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(300, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.8);

    gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.82);
  }

  playThunder() {
    if (!this.enabled) return;
    this.init();
    const ctx = this.ctx;
    if (!ctx) return;

    // Resonant lightning crack followed by rumbling thunder
    const bufferSize = Math.floor(ctx.sampleRate * 0.6);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.18));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1200, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.5);

    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0.4, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);

    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Deep low sub bass rumble
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(140, ctx.currentTime);
    subOsc.frequency.exponentialRampToValueAtTime(35, ctx.currentTime + 0.6);

    subGain.gain.setValueAtTime(0.3, ctx.currentTime);
    subGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);

    subOsc.connect(subGain);
    subGain.connect(ctx.destination);

    noise.start();
    subOsc.start();
    noise.stop(ctx.currentTime + 0.6);
    subOsc.stop(ctx.currentTime + 0.6);
  }

  playDodge() {
    if (!this.enabled) return;
    this.init();
    const ctx = this.ctx;
    if (!ctx) return;

    // Swift wind swoosh for dodging
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(350, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.08);
    osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.2);

    gainNode.gain.setValueAtTime(0.18, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.21);
  }

  playParry() {
    if (!this.enabled) return;
    this.init();
    const ctx = this.ctx;
    if (!ctx) return;

    // Crisp metallic sword-clash + resonant harmonic ring for Perfect Parry
    const now = ctx.currentTime;
    const freqs = [920, 1480, 2240];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.92, now + 0.35);

      gain.gain.setValueAtTime(idx === 0 ? 0.26 : 0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.005, now + 0.38);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    });
  }

  playGuard() {
    if (!this.enabled) return;
    this.init();
    const ctx = this.ctx;
    if (!ctx) return;

    // Solid iron shield deflection thud
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(85, now + 0.16);

    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playReaction() {
    if (!this.enabled) return;
    this.init();
    const ctx = this.ctx;
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? "triangle" : "sine";
      const start = now + i * 0.035;
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.12, start + 0.16);

      gain.gain.setValueAtTime(0.18, start);
      gain.gain.exponentialRampToValueAtTime(0.005, start + 0.24);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.25);
    });
  }

  playShieldBreak() {
    if (!this.enabled) return;
    this.init();
    const ctx = this.ctx;
    if (!ctx) return;

    const now = ctx.currentTime;
    [680, 440, 190].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 2 ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.02);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.45, now + 0.22 + i * 0.02);

      gain.gain.setValueAtTime(0.22, now + i * 0.02);
      gain.gain.exponentialRampToValueAtTime(0.005, now + 0.25 + i * 0.02);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.02);
      osc.stop(now + 0.27 + i * 0.02);
    });
  }
}

export const soundEffects = new SoundEffectsManager();
