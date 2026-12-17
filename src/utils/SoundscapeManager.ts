/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { ElementType } from "../types";
import { getDungeonMetadata } from "./DungeonMetadata";
import { dungeonManager } from "./DungeonManager";

export type SoundscapeCategory =
  | "FOREST"
  | "WATER"
  | "LAVA"
  | "THUNDER"
  | "EARTH"
  | "SECT"
  | "CITY"
  | "CELESTIAL"
  | "WORLD_MAP";

export interface SoundscapeInfo {
  id: string;
  category: SoundscapeCategory;
  name: string;
  ambianceName: string;
  description: string;
  icon: string;
  isMuted: boolean;
  volume: number;
}

interface ActiveSoundscapeInstance {
  gainNode: GainNode;
  nodes: (AudioNode | AudioBufferSourceNode)[];
  intervals: number[];
  timeouts: number[];
  cleanup: () => void;
}

export class SoundscapeManager {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private masterVolume: number = 0.32; // Comfortable, non-intrusive ambient level
  private currentSoundscape: SoundscapeInfo | null = null;
  private activeInstance: ActiveSoundscapeInstance | null = null;
  private noiseBuffers: { pink: AudioBuffer | null; white: AudioBuffer | null } = {
    pink: null,
    white: null,
  };
  private listeners: Set<(info: SoundscapeInfo) => void> = new Set();
  private userInteractionBound: boolean = false;

  constructor() {
    this.bindUserInteraction();
  }

  /**
   * Lazily initialize AudioContext and resume upon user gesture
   */
  private getAudioContext(): AudioContext | null {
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
      return this.ctx;
    } catch (e) {
      console.warn("[SoundscapeManager] AudioContext init deferred:", e);
      return null;
    }
  }

  private bindUserInteraction() {
    if (typeof window === "undefined" || this.userInteractionBound) return;
    this.userInteractionBound = true;

    const resumeOnInteraction = () => {
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    };

    window.addEventListener("click", resumeOnInteraction, { passive: true, once: false });
    window.addEventListener("touchstart", resumeOnInteraction, { passive: true, once: false });
    window.addEventListener("keydown", resumeOnInteraction, { passive: true, once: false });
  }

  /**
   * Generate or retrieve looping pink and white noise buffers
   */
  private getNoiseBuffers(ctx: AudioContext): { pink: AudioBuffer; white: AudioBuffer } {
    if (this.noiseBuffers.pink && this.noiseBuffers.white) {
      return { pink: this.noiseBuffers.pink, white: this.noiseBuffers.white };
    }

    const sampleRate = ctx.sampleRate;
    const bufferSize = sampleRate * 3; // 3-second seamless noise loops

    // 1. Pink noise generator (Paul Kellet algorithm)
    const pinkBuffer = ctx.createBuffer(1, bufferSize, sampleRate);
    const pinkData = pinkBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      pinkData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.12;
      b6 = white * 0.115926;
    }

    // 2. White noise generator
    const whiteBuffer = ctx.createBuffer(1, bufferSize, sampleRate);
    const whiteData = whiteBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      whiteData[i] = (Math.random() * 2 - 1) * 0.15;
    }

    this.noiseBuffers = { pink: pinkBuffer, white: whiteBuffer };
    return { pink: pinkBuffer, white: whiteBuffer };
  }

  /**
   * Determine the appropriate soundscape based on gameState, dungeonId, or cityId
   */
  public resolveSoundscape(
    gameState: string,
    dungeonId?: string,
    cityId?: string,
    navTab?: string
  ): { category: SoundscapeCategory; name: string; ambianceName: string; description: string; icon: string } {
    if (gameState === "DREAM" || gameState === "AWAKENING") {
      return {
        category: "CELESTIAL",
        name: "Hư Không Tiên Cảnh",
        ambianceName: "Âm vang tinh tú & Hư không linh giới",
        description: "Tiếng gió hư không ngân vang, tĩnh lặng sâu thẳm của cõi mộng nguyên sơ.",
        icon: "✨",
      };
    }

    if (gameState === "FOREST") {
      return {
        category: "FOREST",
        name: "Trúc Lâm U Tịch",
        ambianceName: "Gió luồn qua rặng trúc & Tiếng linh điểu",
        description: "Gió xào xạc đưa cành lá trúc, điểm xuyết thanh âm thanh tao của tự nhiên.",
        icon: "🍃",
      };
    }

    if (gameState === "CRAFTING") {
      return {
        category: "LAVA",
        name: "Lò Rèn Cửu U Chân Hỏa",
        ambianceName: "Lửa than bập bùng & Khí nóng luyện khí",
        description: "Tiếng than hồng nổ lách tách, luồng chân hỏa ấm áp cuộn trào quanh đễ đúc.",
        icon: "🔥",
      };
    }

    if (gameState === "WORLD_MAP") {
      return {
        category: "WORLD_MAP",
        name: "Cửu Châu Sơn Hà",
        ambianceName: "Gió lộng ngút ngàn trên đại lục",
        description: "Gió ngàn bao la thổi qua đỉnh núi và bình nguyên Cửu Châu vô tận.",
        icon: "🗺️",
      };
    }

    if (gameState === "BOSS_RUSH") {
      return {
        category: "THUNDER",
        name: "Vạn Ma Kiếp Vực",
        ambianceName: "Lôi vân gầm thét & Cuồng phong sấm chớp",
        description: "Áp lực lôi kiếp chấn động hư không, sấm rền cuồn cuộn không ngừng.",
        icon: "⚡",
      };
    }

    if (gameState === "CITY") {
      const isTuongDuong = cityId === "TUONG_DUONG";
      return {
        category: "CITY",
        name: isTuongDuong ? "Thành Tương Dương" : "Cổ Thành Linh Vực",
        ambianceName: "Chuông chùa trầm bổng & Hơi thở thành thị",
        description: "Tiếng chuông đồng thiền tự vọng xa, không gian thanh bình chốn nhân gian.",
        icon: "🏯",
      };
    }

    if (gameState === "MONPHAI") {
      return {
        category: "SECT",
        name: "Tông Môn Linh Điện",
        ambianceName: "Chuông xoay thiền tịnh & Khí tức Đạo gia",
        description: "Thanh âm chuông xoay thanh tịnh lan tỏa trong đạo tràng tu tiên tĩnh tại.",
        icon: "🛕",
      };
    }

    if (gameState === "DUNGEON") {
      // Analyze the dungeon by dungeonId or daily list
      let dName = "";
      try {
        const dungeons = dungeonManager.getDungeonsForDay(1);
        const match = dungeons.find((d) => d.id === dungeonId);
        if (match) dName = match.name;
      } catch (e) {}

      const meta = getDungeonMetadata(dName || dungeonId || "");
      const elem = meta.primaryElement;
      const lowerName = (dName + " " + (dungeonId || "")).toLowerCase();

      // Check for Water/Ice
      if (
        elem === ElementType.THUY ||
        lowerName.includes("thủy") ||
        lowerName.includes("băng") ||
        lowerName.includes("water") ||
        lowerName.includes("ice")
      ) {
        return {
          category: "WATER",
          name: meta.name || "Bí Cảnh Thủy Long Động",
          ambianceName: "Dòng suối ngầm & Giọt nước băng tinh nhỏ giọt",
          description: "Tiếng nước róc rách trong thạch động băng tuyết, giọt ngọc buốt giá rơi đều đặn.",
          icon: "💧",
        };
      }

      // Check for Fire/Lava
      if (
        elem === ElementType.HOA ||
        lowerName.includes("hỏa") ||
        lowerName.includes("diễm") ||
        lowerName.includes("fire") ||
        lowerName.includes("lava")
      ) {
        return {
          category: "LAVA",
          name: meta.name || "Hỏa Long Ma Quật",
          ambianceName: "Nham thạch sục sôi & Tiếng tro than lách tách",
          description: "Khí nhiệt ngùn ngụt, than đỏ bập bùng trong lòng núi lửa thượng cổ.",
          icon: "🌋",
        };
      }

      // Check for Lightning / Thunder
      if (
        lowerName.includes("lôi") ||
        lowerName.includes("thiên kiếp") ||
        lowerName.includes("sấm") ||
        lowerName.includes("thunder")
      ) {
        return {
          category: "THUNDER",
          name: meta.name || "Bí Cảnh Thiên Kiếp Lôi Vực",
          ambianceName: "Sấm sét rền vang & Tĩnh điện cuồn cuộn",
          description: "Lôi điện rạch trời đêm, âm vang chấn động của thiên kiếp tôi luyện đạo tâm.",
          icon: "⚡",
        };
      }

      // Check for Earth / Cavern / Spirits
      if (
        elem === ElementType.THO ||
        lowerName.includes("vạn hồn") ||
        lowerName.includes("hang") ||
        lowerName.includes("cốc")
      ) {
        return {
          category: "EARTH",
          name: meta.name || "Hang Động Vạn Hồn",
          ambianceName: "Tiếng gió lùa u cốc & Âm hưởng thạch động",
          description: "Gió luồn qua vách đá âm u, tiếng vọng sâu thẳm của lòng đất hoang sơ.",
          icon: "🪨",
        };
      }

      // Default Dungeon
      return {
        category: "EARTH",
        name: meta.name || "Bí Cảnh Cổ Đại",
        ambianceName: "Gió lùa thạch động thâm u",
        description: "Không khí tĩnh lặng thâm u của bí cảnh ngàn năm chìm trong bóng tối.",
        icon: "🗿",
      };
    }

    // Specialized soundscapes for GAME_WORLD tabs
    if (gameState === "GAME_WORLD" && navTab) {
      if (navTab === "FISHING") {
        return {
          category: "WATER",
          name: "Bích Ba Hàn Đàm",
          ambianceName: "Dòng nước êm đềm & Tiếng cá quẫy sóng",
          description: "Tiếng nước róc rách ven hồ tĩnh lặng, thỉnh thoảng có tiếng cá đớp mồi thanh tao.",
          icon: "🎣",
        };
      }

      if (
        navTab === "ALCHEMY" ||
        navTab === "COOKING" ||
        navTab === "ENHANCE" ||
        navTab === "REFORGE"
      ) {
        return {
          category: "LAVA",
          name: "Đan Phòng Chân Hỏa",
          ambianceName: "Lửa đan dược bập bùng & Khí nóng luyện khí",
          description: "Chân hỏa ấm áp sôi sục bên lò luyện đan, tỏa hương linh thảo ngan ngát.",
          icon: "⚗️",
        };
      }

      if (navTab === "LIBRARY" || navTab === "MARTIAL_LIBRARY") {
        return {
          category: "CELESTIAL",
          name: "Tàng Kinh Các Thượng Cổ",
          ambianceName: "Hư không huyền bí & Điển tịch cổ",
          description: "Không gian tĩnh mịch ngàn năm lưu giữ vạn quyển bí tịch tuyệt thế.",
          icon: "📜",
        };
      }

      if (navTab === "MEDITATION" || navTab === "MERIDIAN" || navTab === "DANDIEN") {
        return {
          category: "SECT",
          name: "Tĩnh Thất Ngộ Đạo",
          ambianceName: "Chuông xoay thiền tịnh & Dòng linh khí",
          description: "Chuông xoay rung chuyển tâm thức, linh khí chu thiên luân chuyển không ngừng.",
          icon: "🧘",
        };
      }

      if (navTab === "CHESS") {
        return {
          category: "SECT",
          name: "Kỳ Đài Tiên Cảnh",
          ambianceName: "Tiếng quân cờ lách cách & Gió thiền",
          description: "Tiếng quân cờ hạ bàn vang vọng giữa non xanh, phong thái siêu phàm thoát tục.",
          icon: "♟️",
        };
      }
    }

    // Default: GAME_WORLD (Meditation / Cultivation hall)
    return {
      category: "SECT",
      name: "Tĩnh Thất Tu Luyện",
      ambianceName: "Chuông xoay thiền tịnh & Dòng linh khí",
      description: "Thanh âm chuông xoay thanh tịnh lan tỏa trong đạo tràng tu tiên tĩnh tại.",
      icon: "🧘",
    };
  }

  /**
   * Automatically triggered when entering a new location or switching gameState/dungeonId
   */
  public updateLocation(gameState: string, dungeonId?: string, cityId?: string, navTab?: string) {
    const soundscape = this.resolveSoundscape(gameState, dungeonId, cityId, navTab);
    const soundscapeId = `${soundscape.category}_${gameState}_${dungeonId || ""}_${cityId || ""}_${navTab || ""}`;

    // If identical soundscape is already actively playing, return early
    if (this.currentSoundscape && this.currentSoundscape.id === soundscapeId) {
      return;
    }

    const newInfo: SoundscapeInfo = {
      id: soundscapeId,
      category: soundscape.category,
      name: soundscape.name,
      ambianceName: soundscape.ambianceName,
      description: soundscape.description,
      icon: soundscape.icon,
      isMuted: this.isMuted,
      volume: this.masterVolume,
    };

    this.currentSoundscape = newInfo;
    this.notifyListeners();

    if (!this.isMuted) {
      this.transitionToSoundscape(soundscape.category);
    } else {
      this.stopActiveInstance(true);
    }
  }

  /**
   * Set mute state (e.g. from global sound toggle)
   */
  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.currentSoundscape) {
      this.currentSoundscape.isMuted = muted;
      this.notifyListeners();
    }

    if (muted) {
      this.stopActiveInstance(false);
    } else {
      if (this.currentSoundscape) {
        this.transitionToSoundscape(this.currentSoundscape.category);
      }
    }
  }

  /**
   * Set master soundscape volume (0.0 - 1.0)
   */
  public setVolume(vol: number) {
    this.masterVolume = Math.max(0, Math.min(1, vol));
    if (this.currentSoundscape) {
      this.currentSoundscape.volume = this.masterVolume;
      this.notifyListeners();
    }
    if (this.activeInstance && this.ctx && !this.isMuted) {
      this.activeInstance.gainNode.gain.cancelScheduledValues(this.ctx.currentTime);
      this.activeInstance.gainNode.gain.linearRampToValueAtTime(this.masterVolume, this.ctx.currentTime + 0.3);
    }
  }

  public getCurrentSoundscape(): SoundscapeInfo | null {
    return this.currentSoundscape;
  }

  public subscribe(listener: (info: SoundscapeInfo) => void): () => void {
    this.listeners.add(listener);
    if (this.currentSoundscape) {
      listener(this.currentSoundscape);
    }
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners() {
    if (this.currentSoundscape) {
      this.listeners.forEach((fn) => fn(this.currentSoundscape!));
    }
  }

  /**
   * Smoothly crossfade from existing soundscape to new soundscape
   */
  private transitionToSoundscape(category: SoundscapeCategory) {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    // Fade out current instance over 1.2 seconds
    this.stopActiveInstance(false);

    // Build the new soundscape generator
    const newInstance = this.buildSoundscape(category, ctx);
    this.activeInstance = newInstance;
  }

  private stopActiveInstance(immediate: boolean = false) {
    if (!this.activeInstance) return;

    const instance = this.activeInstance;
    this.activeInstance = null;

    if (this.ctx && !immediate) {
      try {
        instance.gainNode.gain.cancelScheduledValues(this.ctx.currentTime);
        instance.gainNode.gain.setValueAtTime(instance.gainNode.gain.value, this.ctx.currentTime);
        instance.gainNode.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 1.2);
        setTimeout(() => {
          instance.cleanup();
        }, 1300);
      } catch (e) {
        instance.cleanup();
      }
    } else {
      instance.cleanup();
    }
  }

  /**
   * Soundscape generator factory using procedural Web Audio synthesis
   */
  private buildSoundscape(category: SoundscapeCategory, ctx: AudioContext): ActiveSoundscapeInstance {
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.gain.linearRampToValueAtTime(this.masterVolume, ctx.currentTime + 1.5);
    masterGain.connect(ctx.destination);

    const nodes: (AudioNode | AudioBufferSourceNode)[] = [masterGain];
    const intervals: number[] = [];
    const timeouts: number[] = [];

    const cleanup = () => {
      intervals.forEach((id) => clearInterval(id));
      timeouts.forEach((id) => clearTimeout(id));
      nodes.forEach((n) => {
        try {
          if ("stop" in n && typeof (n as any).stop === "function") {
            (n as any).stop();
          }
          n.disconnect();
        } catch (e) {}
      });
      try {
        masterGain.disconnect();
      } catch (e) {}
    };

    const noise = this.getNoiseBuffers(ctx);

    switch (category) {
      case "FOREST":
        this.synthesizeForest(ctx, masterGain, noise, nodes, intervals, timeouts);
        break;
      case "WATER":
        this.synthesizeWater(ctx, masterGain, noise, nodes, intervals, timeouts);
        break;
      case "LAVA":
        this.synthesizeLava(ctx, masterGain, noise, nodes, intervals, timeouts);
        break;
      case "THUNDER":
        this.synthesizeThunder(ctx, masterGain, noise, nodes, intervals, timeouts);
        break;
      case "EARTH":
        this.synthesizeEarth(ctx, masterGain, noise, nodes, intervals, timeouts);
        break;
      case "CITY":
        this.synthesizeCity(ctx, masterGain, noise, nodes, intervals, timeouts);
        break;
      case "SECT":
        this.synthesizeSect(ctx, masterGain, noise, nodes, intervals, timeouts);
        break;
      case "CELESTIAL":
        this.synthesizeCelestial(ctx, masterGain, noise, nodes, intervals, timeouts);
        break;
      case "WORLD_MAP":
      default:
        this.synthesizeWorldMap(ctx, masterGain, noise, nodes, intervals, timeouts);
        break;
    }

    return {
      gainNode: masterGain,
      nodes,
      intervals,
      timeouts,
      cleanup,
    };
  }

  // ==========================================
  // SPECIFIC SOUNDSCAPE PROCEDURAL SYNTHESIZERS
  // ==========================================

  /**
   * 1. FOREST: Gentle pine/bamboo wind, leaf rustling & delicate chimes
   */
  private synthesizeForest(
    ctx: AudioContext,
    output: GainNode,
    noise: { pink: AudioBuffer; white: AudioBuffer },
    nodes: any[],
    intervals: number[],
    timeouts: number[]
  ) {
    // 1. Soft wind body: Pink noise -> Bandpass filter modulated by LFO
    const windSource = ctx.createBufferSource();
    windSource.buffer = noise.pink;
    windSource.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = "bandpass";
    windFilter.frequency.setValueAtTime(320, ctx.currentTime);
    windFilter.Q.setValueAtTime(1.8, ctx.currentTime);

    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.28, ctx.currentTime);

    // LFO for slow wind gusts
    const lfo = ctx.createOscillator();
    lfo.frequency.setValueAtTime(0.18, ctx.currentTime);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(180, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(windFilter.frequency);
    lfo.start();

    windSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(output);
    windSource.start();

    nodes.push(windSource, windFilter, windGain, lfo, lfoGain);

    // 2. High leafy rustle: White noise -> Highpass/Bandpass
    const leafSource = ctx.createBufferSource();
    leafSource.buffer = noise.white;
    leafSource.loop = true;

    const leafFilter = ctx.createBiquadFilter();
    leafFilter.type = "bandpass";
    leafFilter.frequency.setValueAtTime(1600, ctx.currentTime);
    leafFilter.Q.setValueAtTime(1.2, ctx.currentTime);

    const leafGain = ctx.createGain();
    leafGain.gain.setValueAtTime(0.06, ctx.currentTime);

    const leafLfo = ctx.createOscillator();
    leafLfo.frequency.setValueAtTime(0.25, ctx.currentTime);
    const leafLfoGain = ctx.createGain();
    leafLfoGain.gain.setValueAtTime(0.04, ctx.currentTime);
    leafLfo.connect(leafLfoGain);
    leafLfoGain.connect(leafGain.gain);
    leafLfo.start();

    leafSource.connect(leafFilter);
    leafFilter.connect(leafGain);
    leafGain.connect(output);
    leafSource.start();

    nodes.push(leafSource, leafFilter, leafGain, leafLfo, leafLfoGain);

    // 3. Ethereal bamboo wind chimes (delicate pentatonic frequencies)
    const chimePitches = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const triggerChime = () => {
      try {
        if (ctx.state !== "running") return;
        const freq = chimePitches[Math.floor(Math.random() * chimePitches.length)];
        const osc = ctx.createOscillator();
        const chimeGain = ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        chimeGain.gain.setValueAtTime(0.0001, ctx.currentTime);
        chimeGain.gain.linearRampToValueAtTime(0.035, ctx.currentTime + 0.04);
        chimeGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.8);

        osc.connect(chimeGain);
        chimeGain.connect(output);

        osc.start();
        osc.stop(ctx.currentTime + 3.0);
        setTimeout(() => {
          osc.disconnect();
          chimeGain.disconnect();
        }, 3200);
      } catch (e) {}
    };

    const chimeInterval = window.setInterval(() => {
      if (Math.random() > 0.3) triggerChime();
    }, 4500);
    intervals.push(chimeInterval);

    // Trigger initial chime after 1.5s
    const firstChime = window.setTimeout(triggerChime, 1500);
    timeouts.push(firstChime);
  }

  /**
   * 2. WATER: Flowing underground stream & echoing crystal water drops
   */
  private synthesizeWater(
    ctx: AudioContext,
    output: GainNode,
    noise: { pink: AudioBuffer; white: AudioBuffer },
    nodes: any[],
    intervals: number[],
    timeouts: number[]
  ) {
    // 1. Flowing stream: Pink noise with bubbling bandpass filter
    const streamSource = ctx.createBufferSource();
    streamSource.buffer = noise.pink;
    streamSource.loop = true;

    const streamFilter = ctx.createBiquadFilter();
    streamFilter.type = "bandpass";
    streamFilter.frequency.setValueAtTime(420, ctx.currentTime);
    streamFilter.Q.setValueAtTime(3.2, ctx.currentTime);

    const streamGain = ctx.createGain();
    streamGain.gain.setValueAtTime(0.24, ctx.currentTime);

    // Modulation for splashing/lapping water motion
    const waterLfo1 = ctx.createOscillator();
    waterLfo1.frequency.setValueAtTime(0.4, ctx.currentTime);
    const waterLfoGain1 = ctx.createGain();
    waterLfoGain1.gain.setValueAtTime(140, ctx.currentTime);
    waterLfo1.connect(waterLfoGain1);
    waterLfoGain1.connect(streamFilter.frequency);
    waterLfo1.start();

    streamSource.connect(streamFilter);
    streamFilter.connect(streamGain);
    streamGain.connect(output);
    streamSource.start();

    nodes.push(streamSource, streamFilter, streamGain, waterLfo1, waterLfoGain1);

    // 2. Cold subterranean cavern tone (deep hum + gentle high shimmer)
    const cavernDrone = ctx.createOscillator();
    cavernDrone.type = "sine";
    cavernDrone.frequency.setValueAtTime(84, ctx.currentTime);

    const cavernDroneGain = ctx.createGain();
    cavernDroneGain.gain.setValueAtTime(0.12, ctx.currentTime);

    cavernDrone.connect(cavernDroneGain);
    cavernDroneGain.connect(output);
    cavernDrone.start();

    nodes.push(cavernDrone, cavernDroneGain);

    // 3. Periodic cavern stalactite droplets (pitch bend 1400Hz -> 850Hz)
    const triggerDrip = () => {
      try {
        if (ctx.state !== "running") return;
        const startFreq = 1200 + Math.random() * 400;
        const endFreq = 700 + Math.random() * 200;

        const osc = ctx.createOscillator();
        const dripGain = ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(startFreq, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + 0.08);

        dripGain.gain.setValueAtTime(0.0001, ctx.currentTime);
        dripGain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 0.015);
        dripGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.45);

        osc.connect(dripGain);
        dripGain.connect(output);

        osc.start();
        osc.stop(ctx.currentTime + 0.5);
        setTimeout(() => {
          osc.disconnect();
          dripGain.disconnect();
        }, 550);
      } catch (e) {}
    };

    const dripInterval = window.setInterval(triggerDrip, 2200);
    intervals.push(dripInterval);

    const firstDrip = window.setTimeout(triggerDrip, 1200);
    timeouts.push(firstDrip);
  }

  /**
   * 3. LAVA: Roaring flame draft & crackling firewood / magma ember sparks
   */
  private synthesizeLava(
    ctx: AudioContext,
    output: GainNode,
    noise: { pink: AudioBuffer; white: AudioBuffer },
    nodes: any[],
    intervals: number[],
    timeouts: number[]
  ) {
    // 1. Deep roaring fire draft: lowpass pink noise
    const fireSource = ctx.createBufferSource();
    fireSource.buffer = noise.pink;
    fireSource.loop = true;

    const fireFilter = ctx.createBiquadFilter();
    fireFilter.type = "lowpass";
    fireFilter.frequency.setValueAtTime(260, ctx.currentTime);

    const fireGain = ctx.createGain();
    fireGain.gain.setValueAtTime(0.26, ctx.currentTime);

    const fireLfo = ctx.createOscillator();
    fireLfo.frequency.setValueAtTime(0.5, ctx.currentTime);
    const fireLfoGain = ctx.createGain();
    fireLfoGain.gain.setValueAtTime(0.08, ctx.currentTime);
    fireLfo.connect(fireLfoGain);
    fireLfoGain.connect(fireGain.gain);
    fireLfo.start();

    fireSource.connect(fireFilter);
    fireFilter.connect(fireGain);
    fireGain.connect(output);
    fireSource.start();

    nodes.push(fireSource, fireFilter, fireGain, fireLfo, fireLfoGain);

    // 2. Warm magma hum (65Hz sine)
    const magmaHum = ctx.createOscillator();
    magmaHum.type = "sine";
    magmaHum.frequency.setValueAtTime(65, ctx.currentTime);

    const magmaGain = ctx.createGain();
    magmaGain.gain.setValueAtTime(0.14, ctx.currentTime);

    magmaHum.connect(magmaGain);
    magmaGain.connect(output);
    magmaHum.start();

    nodes.push(magmaHum, magmaGain);

    // 3. Crackling embers / sparks: procedural mini noise burst impulses
    const triggerCrackle = () => {
      try {
        if (ctx.state !== "running") return;
        const crackleSource = ctx.createBufferSource();
        crackleSource.buffer = noise.white;

        const crackleFilter = ctx.createBiquadFilter();
        crackleFilter.type = "highpass";
        crackleFilter.frequency.setValueAtTime(1400 + Math.random() * 1200, ctx.currentTime);

        const crackleGain = ctx.createGain();
        const dur = 0.015 + Math.random() * 0.025;
        const gainVal = 0.03 + Math.random() * 0.04;

        crackleGain.gain.setValueAtTime(gainVal, ctx.currentTime);
        crackleGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);

        crackleSource.connect(crackleFilter);
        crackleFilter.connect(crackleGain);
        crackleGain.connect(output);

        crackleSource.start();
        crackleSource.stop(ctx.currentTime + dur + 0.01);
        setTimeout(() => {
          crackleSource.disconnect();
          crackleFilter.disconnect();
          crackleGain.disconnect();
        }, (dur + 0.1) * 1000);
      } catch (e) {}
    };

    const crackleInterval = window.setInterval(() => {
      if (Math.random() > 0.35) triggerCrackle();
    }, 280);
    intervals.push(crackleInterval);
  }

  /**
   * 4. THUNDER: Distant rolling thunder rumble & ozone static electricity
   */
  private synthesizeThunder(
    ctx: AudioContext,
    output: GainNode,
    noise: { pink: AudioBuffer; white: AudioBuffer },
    nodes: any[],
    intervals: number[],
    timeouts: number[]
  ) {
    // 1. Sub-bass rumble: pink noise through lowpass 75Hz
    const rumbleSource = ctx.createBufferSource();
    rumbleSource.buffer = noise.pink;
    rumbleSource.loop = true;

    const rumbleFilter = ctx.createBiquadFilter();
    rumbleFilter.type = "lowpass";
    rumbleFilter.frequency.setValueAtTime(80, ctx.currentTime);

    const rumbleGain = ctx.createGain();
    rumbleGain.gain.setValueAtTime(0.3, ctx.currentTime);

    rumbleSource.connect(rumbleFilter);
    rumbleFilter.connect(rumbleGain);
    rumbleGain.connect(output);
    rumbleSource.start();

    nodes.push(rumbleSource, rumbleFilter, rumbleGain);

    // 2. Electric ozone buzz (60Hz + 120Hz harmonics)
    const buzzOsc = ctx.createOscillator();
    buzzOsc.type = "triangle";
    buzzOsc.frequency.setValueAtTime(60, ctx.currentTime);

    const buzzGain = ctx.createGain();
    buzzGain.gain.setValueAtTime(0.06, ctx.currentTime);

    buzzOsc.connect(buzzGain);
    buzzGain.connect(output);
    buzzOsc.start();

    nodes.push(buzzOsc, buzzGain);

    // 3. Periodic distant thunder roll
    const triggerThunderRoll = () => {
      try {
        if (ctx.state !== "running") return;
        const thunSource = ctx.createBufferSource();
        thunSource.buffer = noise.pink;

        const thunFilter = ctx.createBiquadFilter();
        thunFilter.type = "lowpass";
        thunFilter.frequency.setValueAtTime(110, ctx.currentTime);

        const thunGain = ctx.createGain();
        thunGain.gain.setValueAtTime(0.0001, ctx.currentTime);
        thunGain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.8);
        thunGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 3.2);

        thunSource.connect(thunFilter);
        thunFilter.connect(thunGain);
        thunGain.connect(output);

        thunSource.start();
        thunSource.stop(ctx.currentTime + 3.5);
        setTimeout(() => {
          thunSource.disconnect();
          thunFilter.disconnect();
          thunGain.disconnect();
        }, 3600);
      } catch (e) {}
    };

    const thunderInterval = window.setInterval(triggerThunderRoll, 7000);
    intervals.push(thunderInterval);

    const firstRoll = window.setTimeout(triggerThunderRoll, 2000);
    timeouts.push(firstRoll);
  }

  /**
   * 5. EARTH: Subterranean deep cave drone & echoing stone resonance
   */
  private synthesizeEarth(
    ctx: AudioContext,
    output: GainNode,
    noise: { pink: AudioBuffer; white: AudioBuffer },
    nodes: any[],
    intervals: number[],
    timeouts: number[]
  ) {
    // 1. Deep dual subterranean tone (55Hz and 82.5Hz - perfect fifth)
    const drone1 = ctx.createOscillator();
    const drone2 = ctx.createOscillator();
    drone1.type = "sine";
    drone2.type = "sine";
    drone1.frequency.setValueAtTime(55, ctx.currentTime);
    drone2.frequency.setValueAtTime(82.5, ctx.currentTime);

    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.16, ctx.currentTime);

    drone1.connect(droneGain);
    drone2.connect(droneGain);
    droneGain.connect(output);
    drone1.start();
    drone2.start();

    nodes.push(drone1, drone2, droneGain);

    // 2. Hollow cave draft: Pink noise with narrow bandpass
    const caveSource = ctx.createBufferSource();
    caveSource.buffer = noise.pink;
    caveSource.loop = true;

    const caveFilter = ctx.createBiquadFilter();
    caveFilter.type = "bandpass";
    caveFilter.frequency.setValueAtTime(220, ctx.currentTime);
    caveFilter.Q.setValueAtTime(3.5, ctx.currentTime);

    const caveGain = ctx.createGain();
    caveGain.gain.setValueAtTime(0.18, ctx.currentTime);

    caveSource.connect(caveFilter);
    caveFilter.connect(caveGain);
    caveGain.connect(output);
    caveSource.start();

    nodes.push(caveSource, caveFilter, caveGain);
  }

  /**
   * 6. CITY: Gentle courtyard breeze & periodic temple bronze chime
   */
  private synthesizeCity(
    ctx: AudioContext,
    output: GainNode,
    noise: { pink: AudioBuffer; white: AudioBuffer },
    nodes: any[],
    intervals: number[],
    timeouts: number[]
  ) {
    // 1. Warm ambient breeze
    const cityWind = ctx.createBufferSource();
    cityWind.buffer = noise.pink;
    cityWind.loop = true;

    const cityFilter = ctx.createBiquadFilter();
    cityFilter.type = "lowpass";
    cityFilter.frequency.setValueAtTime(450, ctx.currentTime);

    const cityGain = ctx.createGain();
    cityGain.gain.setValueAtTime(0.14, ctx.currentTime);

    cityWind.connect(cityFilter);
    cityFilter.connect(cityGain);
    cityGain.connect(output);
    cityWind.start();

    nodes.push(cityWind, cityFilter, cityGain);

    // 2. Distant bronze temple gong chime (196Hz with rich harmonic overtones)
    const triggerGong = () => {
      try {
        if (ctx.state !== "running") return;
        const freqs = [196, 392, 587];
        const gongGain = ctx.createGain();
        gongGain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gongGain.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 0.08);
        gongGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 4.5);
        gongGain.connect(output);

        freqs.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          osc.type = idx === 0 ? "sine" : "triangle";
          osc.frequency.setValueAtTime(f, ctx.currentTime);
          osc.connect(gongGain);
          osc.start();
          osc.stop(ctx.currentTime + 4.8);
          setTimeout(() => osc.disconnect(), 5000);
        });

        setTimeout(() => gongGain.disconnect(), 5200);
      } catch (e) {}
    };

    const gongInterval = window.setInterval(triggerGong, 14000);
    intervals.push(gongInterval);

    const firstGong = window.setTimeout(triggerGong, 2500);
    timeouts.push(firstGong);
  }

  /**
   * 7. SECT: Tibetan singing bowl / meditation resonance & mountain air
   */
  private synthesizeSect(
    ctx: AudioContext,
    output: GainNode,
    noise: { pink: AudioBuffer; white: AudioBuffer },
    nodes: any[],
    intervals: number[],
    timeouts: number[]
  ) {
    // 1. Tibetan singing bowl resonant chord: 216Hz fundamental, 432Hz, 648Hz
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const osc3 = ctx.createOscillator();

    osc1.type = "sine";
    osc2.type = "sine";
    osc3.type = "sine";

    osc1.frequency.setValueAtTime(216, ctx.currentTime);
    osc2.frequency.setValueAtTime(432, ctx.currentTime);
    osc3.frequency.setValueAtTime(648.5, ctx.currentTime); // Slight detune for meditative beat pulsation

    const bowlGain = ctx.createGain();
    bowlGain.gain.setValueAtTime(0.12, ctx.currentTime);

    // Tremolo LFO on the bowl chord
    const bowlLfo = ctx.createOscillator();
    bowlLfo.frequency.setValueAtTime(0.2, ctx.currentTime);
    const bowlLfoGain = ctx.createGain();
    bowlLfoGain.gain.setValueAtTime(0.035, ctx.currentTime);
    bowlLfo.connect(bowlLfoGain);
    bowlLfoGain.connect(bowlGain.gain);
    bowlLfo.start();

    osc1.connect(bowlGain);
    osc2.connect(bowlGain);
    osc3.connect(bowlGain);
    bowlGain.connect(output);

    osc1.start();
    osc2.start();
    osc3.start();

    nodes.push(osc1, osc2, osc3, bowlGain, bowlLfo, bowlLfoGain);

    // 2. High altitude sacred mountain breeze
    const mountainWind = ctx.createBufferSource();
    mountainWind.buffer = noise.pink;
    mountainWind.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = "bandpass";
    windFilter.frequency.setValueAtTime(360, ctx.currentTime);
    windFilter.Q.setValueAtTime(1.5, ctx.currentTime);

    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.12, ctx.currentTime);

    mountainWind.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(output);
    mountainWind.start();

    nodes.push(mountainWind, windFilter, windGain);
  }

  /**
   * 8. CELESTIAL: Dream realm ethereal pad & shimmering cosmos
   */
  private synthesizeCelestial(
    ctx: AudioContext,
    output: GainNode,
    noise: { pink: AudioBuffer; white: AudioBuffer },
    nodes: any[],
    intervals: number[],
    timeouts: number[]
  ) {
    // Ethereal slow detuned sine pad: 144Hz, 288Hz, 432Hz
    const pad1 = ctx.createOscillator();
    const pad2 = ctx.createOscillator();
    pad1.type = "sine";
    pad2.type = "sine";
    pad1.frequency.setValueAtTime(144, ctx.currentTime);
    pad2.frequency.setValueAtTime(288.6, ctx.currentTime);

    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.15, ctx.currentTime);

    pad1.connect(padGain);
    pad2.connect(padGain);
    padGain.connect(output);
    pad1.start();
    pad2.start();

    nodes.push(pad1, pad2, padGain);

    // Shimmering stardust ping
    const triggerStarPing = () => {
      try {
        if (ctx.state !== "running") return;
        const pingFreq = 1200 + Math.random() * 800;
        const osc = ctx.createOscillator();
        const pingGain = ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(pingFreq, ctx.currentTime);

        pingGain.gain.setValueAtTime(0.0001, ctx.currentTime);
        pingGain.gain.linearRampToValueAtTime(0.025, ctx.currentTime + 0.1);
        pingGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.5);

        osc.connect(pingGain);
        pingGain.connect(output);

        osc.start();
        osc.stop(ctx.currentTime + 2.8);
        setTimeout(() => {
          osc.disconnect();
          pingGain.disconnect();
        }, 3000);
      } catch (e) {}
    };

    const starInterval = window.setInterval(triggerStarPing, 3500);
    intervals.push(starInterval);
  }

  /**
   * 9. WORLD MAP: Expansive winds of the nine continents
   */
  private synthesizeWorldMap(
    ctx: AudioContext,
    output: GainNode,
    noise: { pink: AudioBuffer; white: AudioBuffer },
    nodes: any[],
    intervals: number[],
    timeouts: number[]
  ) {
    // Expansive highland wind: wide sweeping bandpass
    const mapWind = ctx.createBufferSource();
    mapWind.buffer = noise.pink;
    mapWind.loop = true;

    const mapFilter = ctx.createBiquadFilter();
    mapFilter.type = "bandpass";
    mapFilter.frequency.setValueAtTime(380, ctx.currentTime);
    mapFilter.Q.setValueAtTime(1.1, ctx.currentTime);

    const mapGain = ctx.createGain();
    mapGain.gain.setValueAtTime(0.22, ctx.currentTime);

    const windLfo = ctx.createOscillator();
    windLfo.frequency.setValueAtTime(0.12, ctx.currentTime);
    const windLfoGain = ctx.createGain();
    windLfoGain.gain.setValueAtTime(120, ctx.currentTime);
    windLfo.connect(windLfoGain);
    windLfoGain.connect(mapFilter.frequency);
    windLfo.start();

    mapWind.connect(mapFilter);
    mapFilter.connect(mapGain);
    mapGain.connect(output);
    mapWind.start();

    nodes.push(mapWind, mapFilter, mapGain, windLfo, windLfoGain);
  }

  public getVolume(): number {
    return this.masterVolume;
  }

  public isSoundscapeMuted(): boolean {
    return this.isMuted;
  }

  public toggleMute(): boolean {
    const next = !this.isMuted;
    this.setMuted(next);
    return next;
  }
}

export const soundscapeManager = new SoundscapeManager();

/**
 * React Hook for subscribing to active Soundscape state changes
 */
export function useSoundscape(): SoundscapeInfo | null {
  const [info, setInfo] = useState<SoundscapeInfo | null>(soundscapeManager.getCurrentSoundscape());

  useEffect(() => {
    return soundscapeManager.subscribe((newInfo) => {
      setInfo({ ...newInfo });
    });
  }, []);

  return info;
}

