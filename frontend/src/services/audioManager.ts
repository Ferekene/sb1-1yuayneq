export type SoundType =
  | 'spin'
  | 'reelStop'
  | 'win'
  | 'bigWin'
  | 'megaWin'
  | 'buttonClick'
  | 'coinDrop'
  | 'freeSpinTrigger'
  | 'bonusTrigger'
  | 'anticipation';

export type MusicType = 'background' | 'bonus' | 'freespins';

class AudioManagerService {
  private sounds: Map<SoundType, HTMLAudioElement> = new Map();
  private music: Map<MusicType, HTMLAudioElement> = new Map();
  private currentMusic: HTMLAudioElement | null = null;
  private soundVolume: number = 0.7;
  private musicVolume: number = 0.4;
  private isMuted: boolean = false;
  private isInitialized: boolean = false;

  constructor() {
    if (typeof window !== 'undefined') {
      this.loadPreferences();
    }
  }

  private loadPreferences(): void {
    const savedSoundVolume = localStorage.getItem('soundVolume');
    const savedMusicVolume = localStorage.getItem('musicVolume');
    const savedMuted = localStorage.getItem('isMuted');

    if (savedSoundVolume) this.soundVolume = parseFloat(savedSoundVolume);
    if (savedMusicVolume) this.musicVolume = parseFloat(savedMusicVolume);
    if (savedMuted) this.isMuted = savedMuted === 'true';
  }

  private savePreferences(): void {
    localStorage.setItem('soundVolume', this.soundVolume.toString());
    localStorage.setItem('musicVolume', this.musicVolume.toString());
    localStorage.setItem('isMuted', this.isMuted.toString());
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      await this.createSyntheticSounds();
      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize audio:', error);
    }
  }

  private async createSyntheticSounds(): Promise<void> {
    if (!window.AudioContext && !(window as any).webkitAudioContext) {
      console.warn('Web Audio API not supported');
      return;
    }

    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    const audioContext = new AudioContext();

    const createTone = (frequency: number, duration: number, type: OscillatorType = 'sine'): AudioBuffer => {
      const sampleRate = audioContext.sampleRate;
      const buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate);
      const channel = buffer.getChannelData(0);

      for (let i = 0; i < buffer.length; i++) {
        const t = i / sampleRate;
        let value = 0;

        if (type === 'sine') {
          value = Math.sin(2 * Math.PI * frequency * t);
        } else if (type === 'square') {
          value = Math.sin(2 * Math.PI * frequency * t) > 0 ? 1 : -1;
        } else if (type === 'sawtooth') {
          value = 2 * ((t * frequency) % 1) - 1;
        }

        const envelope = Math.exp(-3 * t);
        channel[i] = value * envelope;
      }

      return buffer;
    };

    const bufferToBase64 = (buffer: AudioBuffer): string => {
      const wav = this.audioBufferToWav(buffer);
      const blob = new Blob([wav], { type: 'audio/wav' });
      return URL.createObjectURL(blob);
    };

    const spinBuffer = createTone(200, 0.1, 'sawtooth');
    const reelStopBuffer = createTone(300, 0.15, 'square');
    const winBuffer = createTone(523, 0.3, 'sine');
    const bigWinBuffer = createTone(659, 0.5, 'sine');
    const megaWinBuffer = createTone(880, 0.8, 'sine');
    const buttonClickBuffer = createTone(440, 0.05, 'square');
    const coinDropBuffer = createTone(1000, 0.2, 'sine');

    this.createAudioElement('spin', bufferToBase64(spinBuffer));
    this.createAudioElement('reelStop', bufferToBase64(reelStopBuffer));
    this.createAudioElement('win', bufferToBase64(winBuffer));
    this.createAudioElement('bigWin', bufferToBase64(bigWinBuffer));
    this.createAudioElement('megaWin', bufferToBase64(megaWinBuffer));
    this.createAudioElement('buttonClick', bufferToBase64(buttonClickBuffer));
    this.createAudioElement('coinDrop', bufferToBase64(coinDropBuffer));
    this.createAudioElement('freeSpinTrigger', bufferToBase64(bigWinBuffer));
    this.createAudioElement('bonusTrigger', bufferToBase64(megaWinBuffer));
    this.createAudioElement('anticipation', bufferToBase64(winBuffer));
  }

  private audioBufferToWav(buffer: AudioBuffer): ArrayBuffer {
    const length = buffer.length * buffer.numberOfChannels * 2 + 44;
    const arrayBuffer = new ArrayBuffer(length);
    const view = new DataView(arrayBuffer);
    const channels: Float32Array[] = [];
    let offset = 0;
    let pos = 0;

    const writeString = (s: string) => {
      for (let i = 0; i < s.length; i++) {
        view.setUint8(pos + i, s.charCodeAt(i));
      }
      pos += s.length;
    };

    const writeUint32 = (d: number) => {
      view.setUint32(pos, d, true);
      pos += 4;
    };

    const writeUint16 = (d: number) => {
      view.setUint16(pos, d, true);
      pos += 2;
    };

    writeString('RIFF');
    writeUint32(length - 8);
    writeString('WAVE');
    writeString('fmt ');
    writeUint32(16);
    writeUint16(1);
    writeUint16(buffer.numberOfChannels);
    writeUint32(buffer.sampleRate);
    writeUint32(buffer.sampleRate * 2 * buffer.numberOfChannels);
    writeUint16(buffer.numberOfChannels * 2);
    writeUint16(16);
    writeString('data');
    writeUint32(length - pos - 4);

    for (let i = 0; i < buffer.numberOfChannels; i++) {
      channels.push(buffer.getChannelData(i));
    }

    while (pos < length) {
      for (let i = 0; i < buffer.numberOfChannels; i++) {
        let sample = Math.max(-1, Math.min(1, channels[i][offset]));
        sample = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
        view.setInt16(pos, sample, true);
        pos += 2;
      }
      offset++;
    }

    return arrayBuffer;
  }

  private createAudioElement(type: SoundType, src: string): void {
    const audio = new Audio(src);
    audio.volume = this.soundVolume;
    this.sounds.set(type, audio);
  }

  playSound(type: SoundType): void {
    if (this.isMuted || !this.isInitialized) return;

    const sound = this.sounds.get(type);
    if (sound) {
      sound.currentTime = 0;
      sound.volume = this.soundVolume;
      sound.play().catch((error) => {
        console.warn(`Failed to play sound ${type}:`, error);
      });
    }
  }

  playMusic(type: MusicType, loop: boolean = true): void {
    if (this.isMuted || !this.isInitialized) return;

    if (this.currentMusic) {
      this.fadeOut(this.currentMusic, 1000);
    }

    const music = this.music.get(type);
    if (music) {
      music.loop = loop;
      music.volume = 0;
      music.play().catch((error) => {
        console.warn(`Failed to play music ${type}:`, error);
      });
      this.fadeIn(music, 1000);
      this.currentMusic = music;
    }
  }

  stopMusic(): void {
    if (this.currentMusic) {
      this.fadeOut(this.currentMusic, 1000);
      this.currentMusic = null;
    }
  }

  private fadeIn(audio: HTMLAudioElement, duration: number): void {
    const steps = 20;
    const stepTime = duration / steps;
    const volumeStep = this.musicVolume / steps;
    let currentStep = 0;

    const interval = setInterval(() => {
      if (currentStep >= steps) {
        clearInterval(interval);
        audio.volume = this.musicVolume;
        return;
      }
      audio.volume = Math.min(volumeStep * currentStep, this.musicVolume);
      currentStep++;
    }, stepTime);
  }

  private fadeOut(audio: HTMLAudioElement, duration: number): void {
    const steps = 20;
    const stepTime = duration / steps;
    const startVolume = audio.volume;
    const volumeStep = startVolume / steps;
    let currentStep = 0;

    const interval = setInterval(() => {
      if (currentStep >= steps) {
        clearInterval(interval);
        audio.pause();
        audio.currentTime = 0;
        return;
      }
      audio.volume = Math.max(startVolume - volumeStep * currentStep, 0);
      currentStep++;
    }, stepTime);
  }

  setSoundVolume(volume: number): void {
    this.soundVolume = Math.max(0, Math.min(1, volume));
    this.sounds.forEach((sound) => {
      sound.volume = this.soundVolume;
    });
    this.savePreferences();
  }

  setMusicVolume(volume: number): void {
    this.musicVolume = Math.max(0, Math.min(1, volume));
    if (this.currentMusic) {
      this.currentMusic.volume = this.musicVolume;
    }
    this.music.forEach((music) => {
      music.volume = this.musicVolume;
    });
    this.savePreferences();
  }

  toggleMute(): void {
    this.isMuted = !this.isMuted;
    if (this.isMuted) {
      this.stopMusic();
    }
    this.savePreferences();
  }

  getSoundVolume(): number {
    return this.soundVolume;
  }

  getMusicVolume(): number {
    return this.musicVolume;
  }

  isMutedState(): boolean {
    return this.isMuted;
  }
}

export const AudioManager = new AudioManagerService();
