const SOUND_URLS = {
  bet: "https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3",
  win: "https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3",
  lose: "https://assets.mixkit.co/active_storage/sfx/251/251-preview.mp3",
  timerZero: "https://assets.mixkit.co/active_storage/sfx/1017/1017-preview.mp3",
  success: "https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3",
  fail: "https://assets.mixkit.co/active_storage/sfx/251/251-preview.mp3",
};

class SoundManager {
  private sounds: Map<string, HTMLAudioElement> = new Map();

  constructor() {
    if (typeof window !== "undefined") {
      Object.entries(SOUND_URLS).forEach(([key, url]) => {
        const audio = new Audio(url);
        audio.preload = "auto";
        this.sounds.set(key, audio);
      });
    }
  }

  play(soundName: keyof typeof SOUND_URLS) {
    const sound = this.sounds.get(soundName);
    if (sound) {
      sound.currentTime = 0;
      sound.play().catch((e) => console.log("Audio play blocked:", e));
    }
  }
}

export const soundManager = new SoundManager();
