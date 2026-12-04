export interface SpeechResult {
  started: boolean;
  errorReason?: 'unsupported' | 'no-arabic-voice';
}

export function stopArabicSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function findArabicVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  return (
    voices.find((v) => v.lang.toLowerCase() === 'ar-sa') ||
    voices.find((v) => v.lang.toLowerCase() === 'ar-eg') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('ar')) ||
    null
  );
}

export function speakArabic(
  text: string,
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  }
): SpeechResult {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { started: false, errorReason: 'unsupported' };
  }

  const voices = window.speechSynthesis.getVoices();
  const arabicVoice = findArabicVoice();

  // If voices are populated and none are Arabic, inform the user clearly
  if (voices.length > 0 && !arabicVoice) {
    return { started: false, errorReason: 'no-arabic-voice' };
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = arabicVoice?.lang || 'ar-SA';
  if (arabicVoice) {
    utterance.voice = arabicVoice;
  }
  utterance.rate = 0.9;

  utterance.onstart = () => callbacks?.onStart?.();
  utterance.onend = () => callbacks?.onEnd?.();
  utterance.onerror = () => callbacks?.onError?.();

  window.speechSynthesis.speak(utterance);
  return { started: true };
}
