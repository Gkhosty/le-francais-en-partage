/**
 * Lecture des enregistrements de l'examen blanc.
 * Si un MP3 a été déposé dans public/audio/examen/<id>.mp3 (et déclaré dans RECORDED_EXAM_AUDIO),
 * il est joué. Sinon, le site lit le script avec les voix françaises de l'appareil (voix de synthèse provisoire),
 * une voix différente par personne quand l'appareil en propose plusieurs.
 */
import { assetUrl } from '../data/catalog';
import type { AudioDoc, Speaker } from './types';

/** Enregistrements humains déjà déposés. Tant qu'un id n'y figure pas, la voix de synthèse est utilisée. */
export const RECORDED_EXAM_AUDIO: ReadonlySet<string> = new Set<string>([]);

let currentAudio: HTMLAudioElement | null = null;
let session = 0;

function synthesisAvailable(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function frenchVoices(): SpeechSynthesisVoice[] {
  if (!synthesisAvailable()) return [];
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('fr'));
  // Les voix de France d'abord, puis les autres voix francophones.
  return [...voices.filter((v) => v.lang === 'fr-FR'), ...voices.filter((v) => v.lang !== 'fr-FR')];
}

const FEMALE = /(amélie|amelie|audrey|aurélie|aurelie|julie|marie|céline|celine|léa|lea|chantal|denise|hortense|eloise|élise|elise|female|femme|vivienne|brigitte|coralie|jacqueline|yvette)/i;
const MALE = /(thomas|nicolas|paul|henri|claude|daniel|remy|rémy|jean|male|homme|antoine|alain|guillaume|jerome|jérôme|yves)/i;

/** Associe une voix (et une hauteur) à chaque personne qui parle. */
function castVoices(speakers: Speaker[]): Map<string, { voice?: SpeechSynthesisVoice; pitch: number }> {
  const voices = frenchVoices();
  const female = voices.filter((v) => FEMALE.test(v.name));
  const male = voices.filter((v) => MALE.test(v.name));
  const cast = new Map<string, { voice?: SpeechSynthesisVoice; pitch: number }>();
  const used = new Set<SpeechSynthesisVoice>();
  for (const s of speakers) {
    const pool = s.voice === 'f' ? female : male;
    const voice = pool.find((v) => !used.has(v)) ?? voices.find((v) => !used.has(v)) ?? voices[0];
    // Même voix pour deux personnes : on les distingue par la hauteur.
    const shared = voice !== undefined && used.has(voice);
    if (voice) used.add(voice);
    cast.set(s.id, { voice, pitch: shared ? (s.voice === 'f' ? 1.25 : 0.8) : 1 });
  }
  return cast;
}

export function canPlayExamAudio(doc: AudioDoc): boolean {
  return RECORDED_EXAM_AUDIO.has(doc.id) || frenchVoices().length > 0;
}

export function isRecorded(doc: AudioDoc): boolean {
  return RECORDED_EXAM_AUDIO.has(doc.id);
}

export function stopExamAudio(): void {
  session++;
  currentAudio?.pause();
  currentAudio = null;
  if (synthesisAvailable()) window.speechSynthesis.cancel();
}

/** Lit des répliques à la suite. `onEnd` est appelé à la fin, sauf si la lecture a été arrêtée. */
export function speakLines(speakers: Speaker[], segments: { speaker: string; text: string }[], onEnd: () => void): boolean {
  stopExamAudio();
  if (!synthesisAvailable() || frenchVoices().length === 0) return false;
  const mine = session;
  const cast = castVoices(speakers);
  // Phrase par phrase : certains navigateurs coupent les textes longs lus d'un seul tenant.
  const chunks = segments.flatMap((seg) =>
    seg.text
      .split(/(?<=[.!?…])\s+/)
      .filter((t) => t.trim() !== '')
      .map((text) => ({ speaker: seg.speaker, text })),
  );
  chunks.forEach((seg, i) => {
    const role = cast.get(seg.speaker);
    const u = new SpeechSynthesisUtterance(seg.text);
    if (role?.voice) {
      u.voice = role.voice;
      u.lang = role.voice.lang;
    } else {
      u.lang = 'fr-FR';
    }
    u.pitch = role?.pitch ?? 1;
    u.rate = 0.95;
    if (i === chunks.length - 1) {
      u.onend = () => {
        if (mine === session) onEnd();
      };
    }
    window.speechSynthesis.speak(u);
  });
  return true;
}

/** Joue un document de l'examen. Renvoie false si aucun son n'est possible sur l'appareil. */
export function playExamAudio(doc: AudioDoc, onEnd: () => void): boolean {
  if (RECORDED_EXAM_AUDIO.has(doc.id)) {
    stopExamAudio();
    const mine = session;
    currentAudio = new Audio(assetUrl(`audio/examen/${doc.id}.mp3`));
    currentAudio.onended = () => {
      if (mine === session) onEnd();
    };
    currentAudio.play().catch(() => onEnd());
    return true;
  }
  return speakLines(doc.speakers, doc.segments, onEnd);
}

export function onExamVoicesReady(callback: () => void): () => void {
  if (!synthesisAvailable()) return () => undefined;
  window.speechSynthesis.addEventListener('voiceschanged', callback);
  return () => window.speechSynthesis.removeEventListener('voiceschanged', callback);
}
