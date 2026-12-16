/**
 * USX BET - SpeechSynthesis Voice Greeting Service
 * Triggers a natural female-voiced greeting:
 * "Welcome to USX BET, the best betting site"
 * Automatically runs on app load and when user accesses the dashboard.
 */

class VoiceGreetingService {
  private hasSpoken = false;
  private voicesLoaded = false;
  private selectedVoice: SpeechSynthesisVoice | null = null;
  public readonly defaultPhrase = 'Welcome to USX BET, the best betting site';

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.initVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = () => {
          this.initVoices();
        };
      }

      // Autoplay fallback: Many modern browsers require a user interaction before playing audio or speech.
      // If the initial automatic speak() was queued or blocked by the browser's autoplay policy,
      // this handler ensures the greeting plays smoothly on the user's very first tap/click.
      const gestureTrigger = () => {
        if (!this.hasSpoken) {
          this.speakWelcome(this.defaultPhrase);
        }
        window.removeEventListener('pointerdown', gestureTrigger);
        window.removeEventListener('touchstart', gestureTrigger);
        window.removeEventListener('click', gestureTrigger);
        window.removeEventListener('keydown', gestureTrigger);
      };

      window.addEventListener('pointerdown', gestureTrigger, { once: true, passive: true });
      window.addEventListener('touchstart', gestureTrigger, { once: true, passive: true });
      window.addEventListener('click', gestureTrigger, { once: true, passive: true });
      window.addEventListener('keydown', gestureTrigger, { once: true, passive: true });
    }
  }

  private initVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const voices = window.speechSynthesis.getVoices();
      if (voices && voices.length > 0) {
        this.voicesLoaded = true;
        this.selectedVoice = this.pickBestFemaleVoice(voices);
      }
    } catch {
      // Safe fallback
    }
  }

  /**
   * Identifies the best natural female English voice available on the client device
   */
  private pickBestFemaleVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
    const preferredFemaleNames = [
      'samantha',
      'victoria',
      'karen',
      'zira',
      'jenny',
      'aria',
      'ava',
      'allison',
      'serena',
      'olivia',
      'stephanie',
      'catherine',
      'moira',
      'fiona',
      'tessa',
      'veena',
      'susan',
      'google uk english female',
      'google us english',
      'microsoft zira',
      'female',
      'natural (female)',
    ];

    const englishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));

    for (const pref of preferredFemaleNames) {
      const match = englishVoices.find((v) => v.name.toLowerCase().includes(pref));
      if (match) return match;
    }

    if (englishVoices.length > 0) {
      return englishVoices[0];
    }

    return voices[0] || null;
  }

  /**
   * Speaks the female welcome greeting
   * @param phrase Text to speak (defaults to "Welcome to USX BET, the best betting site")
   * @param force Force speak even if already spoken once
   */
  public speakWelcome(phrase: string = this.defaultPhrase, force: boolean = false) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (this.hasSpoken && !force) return;

    try {
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(phrase);
      utterance.rate = 0.94; // Clear, premium natural cadence
      utterance.pitch = 1.16; // Pleasant melodic female pitch
      utterance.volume = 1.0;

      // Select female voice if available
      const voices = window.speechSynthesis.getVoices();
      if (!this.selectedVoice && voices.length > 0) {
        this.selectedVoice = this.pickBestFemaleVoice(voices);
      }
      if (this.selectedVoice) {
        utterance.voice = this.selectedVoice;
      }

      utterance.onend = () => {
        this.hasSpoken = true;
      };

      utterance.onerror = () => {
        // Fallback silently if audio blocked
      };

      // Store in window to avoid garbage collection in Chromium browsers
      (window as unknown as { _currentVoiceUtterance?: SpeechSynthesisUtterance })._currentVoiceUtterance = utterance;

      window.speechSynthesis.speak(utterance);
      this.hasSpoken = true;
    } catch {
      // Speech blocked by browser
    }
  }

  public resetHasSpoken() {
    this.hasSpoken = false;
  }
}

export const voiceGreeting = new VoiceGreetingService();
