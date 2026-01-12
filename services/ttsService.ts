import { WorkoutSegment, SegmentType } from "../types";

export interface TTSOptions {
  volume?: number;
}

export class TTSService {
  private synth: SpeechSynthesis;
  private voice: SpeechSynthesisVoice | null = null;
  private isEnabled: boolean = true;
  private currentUtterance: SpeechSynthesisUtterance | null = null;

  constructor() {
    this.synth = window.speechSynthesis;
    this.loadVoice();
    if (speechSynthesis.onvoiceschanged !== undefined) {
      speechSynthesis.onvoiceschanged = () => this.loadVoice();
    }
  }

  private loadVoice() {
    const voices = this.synth.getVoices();
    // Prefer Google Portuguese Brazil voice, then any PT-BR, then any PT
    this.voice = 
      voices.find(v => v.name.includes('Google') && v.lang.includes('pt-BR')) ||
      voices.find(v => v.lang.includes('pt-BR')) ||
      voices.find(v => v.lang.includes('pt')) ||
      null;
  }

  public init() {
    // Web Speech doesn't need context resume like Web Audio, 
    // but we can ensure voices are loaded
    this.loadVoice();
  }

  /**
   * For the native API, preloading is essentially instantaneous.
   * We keep this method to satisfy the existing app structure.
   */
  public async preloadAudio(segments: WorkoutSegment[], onProgress: (percent: number) => void): Promise<void> {
    // Simulate a fast loading progress
    for (let i = 1; i <= 10; i++) {
      onProgress(i * 10);
      await new Promise(r => setTimeout(r, 50)); 
    }
  }

  public speak(text: string, type: SegmentType, options?: TTSOptions, onEnd?: () => void) {
    if (!this.isEnabled) {
      if (onEnd) onEnd();
      return;
    }

    this.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    if (this.voice) utterance.voice = this.voice;
    utterance.lang = 'pt-BR';
    utterance.volume = options?.volume ?? 1.0;

    // Emotional simulation via pitch and rate
    switch (type) {
      case SegmentType.MOTIVATION:
        utterance.pitch = 1.4; // Higher pitch for shouting
        utterance.rate = 1.2;  // Faster
        break;
      case SegmentType.ROUND_ACTIVE:
        utterance.pitch = 0.9; // Deeper, more commanding
        utterance.rate = 1.1;  
        break;
      case SegmentType.ROUND_REST:
        utterance.pitch = 1.0;
        utterance.rate = 0.8;  // Slower and calmer
        break;
      default:
        utterance.pitch = 1.0;
        utterance.rate = 1.0;
    }

    utterance.onend = () => {
      this.currentUtterance = null;
      if (onEnd) onEnd();
    };

    utterance.onerror = (e) => {
      console.error("SpeechSynthesis error", e);
      if (onEnd) onEnd();
    };

    this.currentUtterance = utterance;
    this.synth.speak(utterance);
  }

  public cancel() {
    if (this.synth.speaking) {
      this.synth.cancel();
    }
    this.currentUtterance = null;
  }

  public setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
    if (!enabled) this.cancel();
  }
}

export const tts = new TTSService();