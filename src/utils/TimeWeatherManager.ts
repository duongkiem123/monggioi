/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type WeatherType = "NANG" | "MUA" | "SUONG_MU" | "BAO";

export interface TimeWeatherState {
  gameDay: number; // Current game day count
  timeInSeconds: number; // 0 to 1440 seconds (24 minutes total)
  isNight: boolean;
  timeLabel: string; // "08:30" formatted
  weather: WeatherType;
  weatherName: string;
  weatherEffectDescription: string;
  isNightMerchantActive: boolean;
}

class TimeWeatherManagerImpl {
  // 1440 seconds = 24 minutes real time = 1 game day
  private DAY_LENGTH_SECONDS = 1440;
  private timeInSeconds = 360; // Start at 06:00 AM (360s)
  private gameDay = 1;
  private weather: WeatherType = "NANG";
  private listeners: (() => void)[] = [];
  private intervalId: any = null;

  constructor() {
    this.startClock();
  }

  private startClock() {
    if (this.intervalId) return;
    this.intervalId = setInterval(() => {
      // 1 real second = 1 game second in this tick (or accelerated 1 sec = 1 min game time)
      // To feel responsive in a game demo, 1 real second = 10 game seconds
      this.timeInSeconds += 5;

      if (this.timeInSeconds >= this.DAY_LENGTH_SECONDS) {
        this.timeInSeconds = 0;
        this.gameDay += 1;
        this.randomizeWeather();
      }

      // Randomize weather every 6 minutes game-time (360s)
      if (Math.floor(this.timeInSeconds) % 360 === 0) {
        this.randomizeWeather();
      }

      this.notify();
    }, 1000);
  }

  private randomizeWeather() {
    const rand = Math.random();
    if (rand < 0.4) this.weather = "NANG";
    else if (rand < 0.7) this.weather = "MUA";
    else if (rand < 0.88) this.weather = "SUONG_MU";
    else this.weather = "BAO";
  }

  getState(): TimeWeatherState {
    const isNight = this.timeInSeconds < 360 || this.timeInSeconds > 1080; // Night: 18:00 to 06:00
    
    // Format HH:MM
    const totalMinutes = Math.floor((this.timeInSeconds / this.DAY_LENGTH_SECONDS) * 1440);
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    const timeLabel = `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}`;

    let weatherName = "Nắng Đẹp";
    let weatherEffectDescription = "Thời tiết ôn hòa, chỉ số bình thường.";

    switch (this.weather) {
      case "MUA":
        weatherName = "Mưa Rào";
        weatherEffectDescription = "Giảm 20% sát thương Hỏa công, tăng 10% sát thương Thủy công.";
        break;
      case "SUONG_MU":
        weatherName = "Sương Mù Dày";
        weatherEffectDescription = "Giảm 10% tốc độ di chuyển, tăng 5% tỷ lệ Né Tránh.";
        break;
      case "BAO":
        weatherName = "Bão Tuyết / Giông Tố";
        weatherEffectDescription = "Giảm 15% tốc độ, tăng 20% sát thương Thủy/Băng.";
        break;
      case "NANG":
      default:
        weatherName = "Nắng Rực Rỡ";
        weatherEffectDescription = "Trời quang mây tạnh, sát thương Hỏa công +10%.";
        break;
    }

    const isNightMerchantActive = isNight || this.weather === "MUA";

    return {
      gameDay: this.gameDay,
      timeInSeconds: this.timeInSeconds,
      isNight,
      timeLabel,
      weather: this.weather,
      weatherName,
      weatherEffectDescription,
      isNightMerchantActive,
    };
  }

  subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }
}

export const timeWeatherManager = new TimeWeatherManagerImpl();
