export class SpeechPlayer {
  constructor({ onStart, onEnd, onError } = {}) {
    this.onStart = onStart;
    this.onEnd = onEnd;
    this.onError = onError;
    this.enabled = true;
    this.voice = null;
    this.currentUtterance = null;
    this.supported =
      typeof window !== "undefined" &&
      "speechSynthesis" in window &&
      "SpeechSynthesisUtterance" in window;
    if (this.supported) this.selectVoice();
  }

  selectVoice() {
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) {
      window.speechSynthesis.addEventListener(
        "voiceschanged",
        () => this.selectVoice(),
        { once: true }
      );
      return;
    }
    const preferred = [
      /Samantha/i,
      /Google US English/i,
      /Microsoft Aria/i,
      /Microsoft Jenny/i,
      /en-US/i,
      /en-GB/i
    ];
    for (const pattern of preferred) {
      const found = voices.find((voice) => pattern.test(voice.name) || pattern.test(voice.lang));
      if (found) {
        this.voice = found;
        break;
      }
    }
    this.voice = this.voice ?? voices.find((voice) => voice.lang.startsWith("en")) ?? null;
  }

  setEnabled(value) {
    this.enabled = value;
    if (!value) this.cancel();
  }

  cancel() {
    if (!this.supported) return;
    window.speechSynthesis.cancel();
    this.currentUtterance = null;
  }

  speak(text, { rate = 0.9, pitch = 1 } = {}) {
    if (!this.enabled) return false;
    if (!this.supported) {
      this.onError?.("当前浏览器未提供语音合成能力。");
      return false;
    }
    this.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = this.voice?.lang || "en-US";
    if (this.voice) utterance.voice = this.voice;
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = 1;
    utterance.onstart = () => this.onStart?.(utterance);
    utterance.onend = () => {
      this.currentUtterance = null;
      this.onEnd?.(utterance);
    };
    utterance.onerror = (event) => {
      this.currentUtterance = null;
      if (event.error !== "canceled" && event.error !== "interrupted") {
        this.onError?.(event.error);
      }
      this.onEnd?.(utterance);
    };
    this.currentUtterance = utterance;
    window.speechSynthesis.speak(utterance);
    return true;
  }

  speakWord(word) {
    return this.speak(word, { rate: 0.78, pitch: 1.02 });
  }
}
