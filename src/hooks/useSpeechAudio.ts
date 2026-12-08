import { useCallback, useState } from 'react';
import { speakArabic, stopArabicSpeech } from '../utils/speech.ts';

export function useSpeechAudio(noVoiceMessage: string) {
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [audioWarning, setAudioWarning] = useState<string | null>(null);

  const speak = useCallback(
    (text: string, id: string) => {
      if (!text.trim()) return;
      if (speakingId === id) {
        stopArabicSpeech();
        setSpeakingId(null);
        return;
      }
      setAudioWarning(null);
      const result = speakArabic(text, {
        onStart: () => setSpeakingId(id),
        onEnd: () => setSpeakingId(null),
        onError: () => {
          setSpeakingId(null);
          setAudioWarning(noVoiceMessage);
        },
      });
      if (!result.started) {
        setSpeakingId(null);
        setAudioWarning(noVoiceMessage);
      }
    },
    [noVoiceMessage, speakingId]
  );

  const clearAudioWarning = useCallback(() => setAudioWarning(null), []);

  return {
    speakingId,
    audioWarning,
    speak,
    clearAudioWarning,
  };
}
