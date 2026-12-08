import { assetUrl } from '../data/catalog';
import { AUDIO_SCRIPTS, RECORDED_AUDIO, type AudioId } from './content';

let current: HTMLAudioElement | null = null;

function frenchVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang === 'fr-FR') ?? voices.find((v) => v.lang.toLowerCase().startsWith('fr'));
}

/** La lecture est-elle possible sur cet appareil (enregistrement ou voix française) ? */
export function canPlay(id: AudioId): boolean {
  if (RECORDED_AUDIO.has(id)) return true;
  return typeof window !== 'undefined' && 'speechSynthesis' in window && frenchVoice() !== undefined;
}

export function stopAudio(): void {
  current?.pause();
  current = null;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
}

/** Joue l'enregistrement s'il existe, sinon la voix française de l'appareil. Renvoie false si rien n'a pu être joué. */
export function playAudio(id: AudioId): boolean {
  stopAudio();
  if (RECORDED_AUDIO.has(id)) {
    current = new Audio(assetUrl(`audio/test/${id}.mp3`));
    current.play().catch(() => undefined);
    return true;
  }
  if (!('speechSynthesis' in window)) return false;
  const voice = frenchVoice();
  if (!voice) return false;
  const utterance = new SpeechSynthesisUtterance(AUDIO_SCRIPTS[id]);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = 0.85;
  window.speechSynthesis.speak(utterance);
  return true;
}

/** Les voix arrivent parfois après le chargement de la page (Chrome) : prévient quand la liste change. */
export function onVoicesReady(callback: () => void): () => void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return () => undefined;
  window.speechSynthesis.addEventListener('voiceschanged', callback);
  return () => window.speechSynthesis.removeEventListener('voiceschanged', callback);
}
