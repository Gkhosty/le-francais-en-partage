import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { pathOf } from '../data/booklet';
import { usePageTitle } from '../lib/usePageTitle';
import { canPlayExamAudio, isRecorded, onExamVoicesReady, playExamAudio, speakLines, stopExamAudio } from '../exam/audio';
import { EXAM_B1 } from '../exam/b1';
import { EXAM_B2 } from '../exam/b2';
import { countWords, examResult, gridMax, maxPoints, questionsOf, shuffledOrder, type Answers, type GridScores } from '../exam/scoring';
import type { AudioDoc, Criterion, Exam, ExamDoc, Exercise, Level, Question, SpeakingChoice, SpeakingPart, TextBlock } from '../exam/types';
import { NotFound } from './NotFound';

const EXAMS: Record<string, Exam> = { b1: EXAM_B1, b2: EXAM_B2 };
const BOOKLET_PAGE: Record<Level, number> = { B1: 11, B2: 12 };
const OFFICIAL_DELF = 'https://www.france-education-international.fr/diplome/delf-tout-public';
const EXAMINER = [{ id: 'examinateur', name: "L'examinateur", voice: 'f' as const }];

/* ---------- État d'un passage, gardé dans l'onglet (sessionStorage) ---------- */

type Step =
  | { kind: 'intro' }
  | { kind: 'listening'; index: number }
  | { kind: 'reading'; index: number }
  | { kind: 'writing' }
  | { kind: 'writing-review' }
  | { kind: 'speaking' }
  | { kind: 'speaking-review' }
  | { kind: 'result' };

interface RunState {
  stepIndex: number;
  answers: Answers;
  orders: Record<string, number[]>;
  plays: Record<string, number>;
  readingDeadline?: number;
  writingDeadline?: number;
  text: string;
  /** Texte corrigé par la personne après lecture de la copie modèle. Absent tant qu'elle n'y a pas touché. */
  revised?: string;
  /** Brouillon de préparation de l'oral. */
  notes: string;
  writingGrid: GridScores;
  speakingGrid: GridScores;
  choices: Record<string, number>;
}

function stepsOf(exam: Exam): Step[] {
  return [
    { kind: 'intro' },
    ...exam.listening.exercises.map((_, index) => ({ kind: 'listening', index }) as const),
    ...exam.reading.exercises.map((_, index) => ({ kind: 'reading', index }) as const),
    { kind: 'writing' },
    { kind: 'writing-review' },
    { kind: 'speaking' },
    { kind: 'speaking-review' },
    { kind: 'result' },
  ];
}

function newRun(exam: Exam): RunState {
  const orders: Record<string, number[]> = {};
  for (const ex of [...exam.listening.exercises, ...exam.reading.exercises]) {
    for (const d of ex.documents) {
      for (const q of d.questions) {
        orders[q.id] = ex.fixedOrder ? q.options.map((_, i) => i) : shuffledOrder(q.options.length);
      }
    }
  }
  return { stepIndex: 0, answers: {}, orders, plays: {}, text: '', notes: '', writingGrid: {}, speakingGrid: {}, choices: {} };
}

function storageKey(level: Level): string {
  return `lfp-examen-blanc-${level}`;
}

function loadRun(exam: Exam): RunState {
  try {
    const raw = sessionStorage.getItem(storageKey(exam.level));
    if (raw) return { ...newRun(exam), ...(JSON.parse(raw) as RunState) };
  } catch {
    // Stockage indisponible (navigation privée) : on repart d'un passage neuf.
  }
  return newRun(exam);
}

function useRun(exam: Exam) {
  const [run, setRun] = useState<RunState>(() => loadRun(exam));
  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey(exam.level), JSON.stringify(run));
    } catch {
      // Sans stockage, le passage fonctionne quand même ; il ne survit pas à un rechargement.
    }
  }, [exam.level, run]);
  return [run, setRun] as const;
}

/* ---------- Petits composants ---------- */

function useVoices(): void {
  const [, setTick] = useState(0);
  useEffect(() => onExamVoicesReady(() => setTick((t) => t + 1)), []);
}

function formatTime(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function Countdown({ deadline, onExpire, label }: { deadline: number; onExpire?: () => void; label: string }) {
  const [now, setNow] = useState(() => Date.now());
  const expired = useRef(false);
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const left = deadline - now;
  useEffect(() => {
    if (left <= 0 && !expired.current) {
      expired.current = true;
      onExpire?.();
    }
  }, [left, onExpire]);
  const warn = left < 5 * 60 * 1000;
  return (
    <p className={warn ? 'exam-timer exam-timer--warn' : 'exam-timer'} role="timer" aria-live={warn ? 'polite' : 'off'}>
      <span aria-hidden="true">⏱️</span> {label} : <strong>{formatTime(left)}</strong>
    </p>
  );
}

function Heading({ eyebrow, children }: { eyebrow?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, []);
  return (
    <header className="test-step__head">
      {eyebrow && <p className="eyebrow eyebrow--orange">{eyebrow}</p>}
      <h2 ref={ref} tabIndex={-1} className="test-step__title">
        {children}
      </h2>
    </header>
  );
}

function Transcript({ doc }: { doc: AudioDoc }) {
  const names = new Map(doc.speakers.map((s) => [s.id, s.name]));
  const several = doc.speakers.length > 1;
  return (
    <div className="exam-transcript">
      {doc.segments.map((seg, i) => (
        <p key={i}>
          {several && <strong>{names.get(seg.speaker)} : </strong>}
          {seg.text}
        </p>
      ))}
    </div>
  );
}

/** Temps de lecture des questions avant la première écoute, puis pause avant la suivante, comme au DELF. */
const LISTEN_PAUSE_MS = 30_000;

function AudioPlayer({ doc, used, onUse }: { doc: AudioDoc; used: number; onUse: () => void }) {
  useVoices();
  const [playing, setPlaying] = useState(false);
  // Après une reprise en cours d'exercice, on ne fait pas attendre une deuxième fois.
  const [waitUntil, setWaitUntil] = useState<number | undefined>(() => (used === 0 ? Date.now() + LISTEN_PAUSE_MS : undefined));
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => () => stopExamAudio(), []);
  useEffect(() => {
    if (!waitUntil) return;
    const t = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= waitUntil) setWaitUntil(undefined);
    }, 250);
    return () => window.clearInterval(t);
  }, [waitUntil]);
  const left = doc.plays - used;
  const waiting = waitUntil !== undefined && left > 0 && !playing;

  if (!canPlayExamAudio(doc)) {
    return (
      <div className="test-audio-missing">
        <p>
          Le son ne fonctionne pas sur cet appareil (aucune voix française). Essayez avec un autre navigateur, ou lisez le texte de
          l'enregistrement :
        </p>
        <details>
          <summary>Lire le texte de l'enregistrement</summary>
          <Transcript doc={doc} />
        </details>
      </div>
    );
  }

  return (
    <div className="exam-player">
      {playing ? (
        <button
          type="button"
          className="test-audio test-audio--big"
          onClick={() => {
            stopExamAudio();
            setPlaying(false);
          }}
        >
          <span aria-hidden="true">⏹️</span> Arrêter
        </button>
      ) : (
        <button
          type="button"
          className="test-audio test-audio--big"
          disabled={left <= 0 || waiting}
          onClick={() => {
            if (
              playExamAudio(doc, () => {
                setPlaying(false);
                if (used + 1 < doc.plays) setWaitUntil(Date.now() + LISTEN_PAUSE_MS);
              })
            ) {
              onUse();
              setPlaying(true);
            }
          }}
        >
          <span aria-hidden="true">🔊</span> {used === 0 ? 'Écouter' : 'Écouter encore'}
        </button>
      )}
      {waiting && (
        <p className="exam-player__wait" role="timer">
          {used === 0 ? 'Lisez les questions' : 'Pause avant la deuxième écoute'} : <strong>{formatTime((waitUntil ?? now) - now)}</strong>{' '}
          <button type="button" className="exam-player__skip" onClick={() => setWaitUntil(undefined)}>
            Passer l’attente
          </button>
        </p>
      )}
      <p className="exam-player__count" aria-live="polite">
        {playing
          ? 'Écoute en cours…'
          : left > 0
            ? `${left} écoute${left > 1 ? 's' : ''} possible${left > 1 ? 's' : ''}`
            : 'Vous avez utilisé toutes les écoutes.'}
      </p>
      {!isRecorded(doc) && <p className="exam-player__note">Voix de synthèse provisoire.</p>}
    </div>
  );
}

function QuestionBlock({ question, order, value, onChange, number }: { question: Question; order: number[]; value?: number; onChange: (i: number) => void; number: number }) {
  return (
    <fieldset className="exam-question">
      <legend>
        <span className="exam-question__num">{number}.</span> {question.prompt}
        <span className="exam-question__pts">
          {question.points} pt{question.points > 1 ? 's' : ''}
        </span>
      </legend>
      <div className="exam-question__options">
        {order.map((i) => (
          <label key={i} className={value === i ? 'exam-option exam-option--on' : 'exam-option'}>
            <input type="radio" name={question.id} checked={value === i} onChange={() => onChange(i)} />
            <span>{question.options[i]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function TextDocument({ title, byline, blocks, note }: { title: string; byline?: string; blocks: TextBlock[]; note?: string }) {
  return (
    <article className="exam-text">
      <h3>{title}</h3>
      {byline && <p className="exam-text__byline">{byline}</p>}
      {blocks.map((b, i) => (
        <div key={i} className={b.title ? 'exam-text__block exam-text__block--titled' : 'exam-text__block'}>
          {b.title && <h4>{b.title}</h4>}
          {b.text && <p>{b.text}</p>}
        </div>
      ))}
      {note && <p className="exam-text__note">{note}</p>}
    </article>
  );
}

function GridForm({ grid, scores, onChange }: { grid: Criterion[]; scores: GridScores; onChange: (s: GridScores) => void }) {
  return (
    <table className="exam-grid">
      <thead>
        <tr>
          <th scope="col">Critère</th>
          <th scope="col">Je me pose la question</th>
          <th scope="col">Ma note</th>
        </tr>
      </thead>
      <tbody>
        {grid.map((c) => {
          const steps = Array.from({ length: c.max * 2 + 1 }, (_, i) => i / 2);
          return (
            <tr key={c.id}>
              <th scope="row">{c.label}</th>
              <td>{c.question}</td>
              <td>
                <label className="visually-hidden" htmlFor={`grid-${c.id}`}>
                  {c.label}, note sur {c.max}
                </label>
                <select id={`grid-${c.id}`} value={scores[c.id] ?? ''} onChange={(e) => onChange({ ...scores, [c.id]: Number(e.target.value) })}>
                  <option value="" disabled>
                    Note
                  </option>
                  {steps.map((s) => (
                    <option key={s} value={s}>
                      {String(s).replace('.', ',')}
                    </option>
                  ))}
                </select>{' '}
                / {c.max}
              </td>
            </tr>
          );
        })}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row" colSpan={2}>
            Total
          </th>
          <td>
            <strong>{String(grid.reduce((s, c) => s + (scores[c.id] ?? 0), 0)).replace('.', ',')}</strong> / {gridMax(grid)}
          </td>
        </tr>
      </tfoot>
    </table>
  );
}

function Recorder({ url, onRecorded }: { url?: string; onRecorded: (url: string) => void }) {
  const supported = typeof window !== 'undefined' && 'MediaRecorder' in window && !!navigator.mediaDevices?.getUserMedia;
  const [state, setState] = useState<'idle' | 'recording' | 'denied'>('idle');
  const recorder = useRef<MediaRecorder | null>(null);

  useEffect(() => () => recorder.current?.stream.getTracks().forEach((t) => t.stop()), []);

  if (!supported) return <p className="test-help">Pour vous réécouter, enregistrez-vous avec l'application dictaphone de votre téléphone.</p>;

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: Blob[] = [];
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        onRecorded(URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })));
      };
      recorder.current = rec;
      rec.start();
      setState('recording');
    } catch {
      setState('denied');
    }
  };

  return (
    <div className="exam-recorder">
      {state === 'recording' ? (
        <button
          type="button"
          className="test-btn test-btn--primary"
          onClick={() => {
            recorder.current?.stop();
            setState('idle');
          }}
        >
          <span aria-hidden="true">⏹️</span> Arrêter l'enregistrement
        </button>
      ) : (
        <button type="button" className="test-btn test-btn--ghost" onClick={start}>
          <span aria-hidden="true">🎙️</span> {url ? 'Recommencer l’enregistrement' : 'M’enregistrer'}
        </button>
      )}
      {state === 'recording' && <span className="exam-recorder__live">Enregistrement en cours…</span>}
      {state === 'denied' && <p className="test-help">Le micro n'est pas autorisé. Vous pouvez parler sans vous enregistrer.</p>}
      {url && state !== 'recording' && <MyRecording url={url} />}
      <p className="test-note">L'enregistrement reste sur votre appareil. Il n'est jamais envoyé.</p>
    </div>
  );
}

function MyRecording({ url }: { url: string }) {
  return (
    <audio controls src={url} className="exam-recording">
      <track kind="captions" />
    </audio>
  );
}

/** Exemples de réponses de l'oral, selon les sujets choisis. Le débat B2 reprend le document de la partie précédente. */
function speakingModels(exam: Exam, choices: Record<string, number>) {
  let last: SpeakingChoice | undefined;
  return exam.speaking.parts.map((part) => {
    const chosen = part.choices && choices[part.id] !== undefined ? part.choices[choices[part.id]] : undefined;
    const inherited = part.choices ? undefined : last;
    if (chosen) last = chosen;
    return {
      part,
      subject: chosen?.title ?? (!part.examiner ? inherited?.title : undefined),
      model: part.model ?? chosen?.model ?? inherited?.followUpModel,
      missingChoice: !!part.choices && !chosen,
    };
  });
}

function SpeakingModels({ exam, choices }: { exam: Exam; choices: Record<string, number> }) {
  return (
    <div className="exam-models">
      {speakingModels(exam, choices).map(({ part, subject, model, missingChoice }) => (
        <section key={part.id} className="exam-model">
          <p className="exam-model__title">
            {part.title}
            {subject && <> · {subject}</>}
          </p>
          {missingChoice ? (
            <p>
              <em>Vous n'avez pas choisi de sujet pour cette partie.</em>
            </p>
          ) : model ? (
            model.map((line) => <p key={line}>{line}</p>)
          ) : (
            <p>
              <em>Pas d'exemple pour cette partie.</em>
            </p>
          )}
        </section>
      ))}
    </div>
  );
}

function WritingModel({ exam }: { exam: Exam }) {
  return (
    <div className="exam-model">
      {exam.writing.model.map((b, i) => (
        <div key={i}>
          {b.title && <p className="exam-model__title">{b.title}</p>}
          {b.text && <p>{b.text}</p>}
        </div>
      ))}
    </div>
  );
}

function ExaminerLines({ lines }: { lines: string[] }) {
  useVoices();
  const [heard, setHeard] = useState<Record<number, boolean>>({});
  useEffect(() => () => stopExamAudio(), []);
  return (
    <ol className="exam-examiner">
      {lines.map((line, i) => (
        <li key={i}>
          <button
            type="button"
            className="test-audio"
            onClick={() => {
              // Sans voix sur l'appareil, la question s'affiche quand même.
              speakLines(EXAMINER, [{ speaker: 'examinateur', text: line }], () => undefined);
              setHeard((h) => ({ ...h, [i]: true }));
            }}
          >
            <span aria-hidden="true">🔊</span> Question {i + 1}
          </button>
          {heard[i] && <q>{line}</q>}
        </li>
      ))}
    </ol>
  );
}

/* ---------- Écrans ---------- */

function Intro({ exam, onStart, resumable, onRestart }: { exam: Exam; onStart: () => void; resumable: boolean; onRestart: () => void }) {
  const rows: [string, string, string][] = [
    ['Compréhension de l’oral', `environ ${exam.listening.minutes} min`, 'Corrigée par le site'],
    ['Compréhension des écrits', `${exam.reading.minutes} min`, 'Corrigée par le site'],
    ['Production écrite', `${exam.writing.minutes} min`, 'Vous vous évaluez avec une grille et une copie modèle'],
    ['Production orale', `${exam.speaking.minutes} min + ${exam.speaking.prepMinutes} min de préparation`, 'Vous vous évaluez avec une grille et des exemples de réponses'],
  ];
  return (
    <div className="test-step">
      <Heading eyebrow="Examen blanc · entraînement">{exam.title}</Heading>
      <p className="exam-warning">
        <strong>Ceci n'est pas le DELF.</strong> C'est un examen blanc pour vous entraîner, au format du DELF {exam.level}. Il ne donne
        aucun diplôme. Pour obtenir le DELF, il faut passer l'examen officiel dans un{' '}
        <a href={OFFICIAL_DELF} target="_blank" rel="noreferrer">
          centre d'examen agréé
        </a>
        .
      </p>
      <table className="exam-plan">
        <caption className="visually-hidden">Les quatre épreuves</caption>
        <thead>
          <tr>
            <th scope="col">Épreuve</th>
            <th scope="col">Durée</th>
            <th scope="col">Note sur 25</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([a, b, c]) => (
            <tr key={a}>
              <th scope="row">{a}</th>
              <td>{b}</td>
              <td>{c}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="test-intro__facts">
        <li>
          <span aria-hidden="true">🎧</span> Avec le son : écouteurs conseillés. Chaque enregistrement s'écoute un nombre limité de fois.
        </li>
        <li>
          <span aria-hidden="true">⏱️</span> Les épreuves écrites sont chronométrées. À la fin du temps, le site passe à la suite.
        </li>
        <li>
          <span aria-hidden="true">🔒</span> Sans compte. Vos réponses restent sur votre appareil.
        </li>
      </ul>
      <div className="exam-actions">
        <button type="button" className="test-btn test-btn--primary" onClick={onStart}>
          {resumable ? 'Reprendre l’examen' : 'Commencer l’examen'}
        </button>
        {resumable && (
          <button type="button" className="test-btn test-btn--ghost" onClick={onRestart}>
            Recommencer depuis le début
          </button>
        )}
      </div>
    </div>
  );
}

function ExerciseScreen({
  eyebrow,
  exercise,
  run,
  setRun,
  onNext,
  onPrev,
  nextLabel = 'Exercice suivant',
  nextWarning,
  timer,
}: {
  eyebrow: string;
  exercise: Exercise;
  run: RunState;
  setRun: React.Dispatch<React.SetStateAction<RunState>>;
  onNext: () => void;
  onPrev?: () => void;
  nextLabel?: string;
  nextWarning?: string;
  timer?: React.ReactNode;
}) {
  const numbers = new Map(exercise.documents.flatMap((d) => d.questions).map((q, i) => [q.id, i + 1]));
  const unanswered = exercise.documents.flatMap((d) => d.questions).filter((q) => run.answers[q.id] === undefined).length;
  const answer = (qid: string, i: number) => setRun((r) => ({ ...r, answers: { ...r.answers, [qid]: i } }));
  const renderDoc = (d: ExamDoc) => (
    <section key={d.title} className="exam-doc">
      {d.kind === 'audio' ? (
        <>
          <h3 className="exam-doc__title">{d.title}</h3>
          <AudioPlayer doc={d.audio} used={run.plays[d.audio.id] ?? 0} onUse={() => setRun((r) => ({ ...r, plays: { ...r.plays, [d.audio.id]: (r.plays[d.audio.id] ?? 0) + 1 } }))} />
        </>
      ) : (
        <TextDocument title={d.title} byline={d.byline} blocks={d.blocks} note={d.note} />
      )}
      <div className="exam-questions">
        {d.questions.map((q) => (
          <QuestionBlock key={q.id} number={numbers.get(q.id) ?? 0} question={q} order={run.orders[q.id] ?? q.options.map((_, i) => i)} value={run.answers[q.id]} onChange={(i) => answer(q.id, i)} />
        ))}
      </div>
    </section>
  );

  return (
    <div className="test-step">
      {timer}
      <Heading eyebrow={eyebrow}>{exercise.title}</Heading>
      <p className="exam-instruction">{exercise.instruction}</p>
      <div className={exercise.documents[0]?.kind === 'text' ? 'exam-reading-layout' : undefined}>{exercise.documents.map(renderDoc)}</div>
      <div className="exam-actions">
        {unanswered > 0 && (
          <p className="test-help">
            {unanswered} question{unanswered > 1 ? 's' : ''} sans réponse. Une réponse vide ne rapporte pas de point.
          </p>
        )}
        {nextWarning && <p className="test-help">{nextWarning}</p>}
        {onPrev && (
          <button type="button" className="test-btn test-btn--ghost" onClick={onPrev}>
            Exercice précédent
          </button>
        )}
        <button type="button" className="test-btn test-btn--primary" onClick={onNext}>
          {nextLabel}
        </button>
      </div>
    </div>
  );
}

function WritingScreen({ exam, run, setRun, onNext }: { exam: Exam; run: RunState; setRun: React.Dispatch<React.SetStateAction<RunState>>; onNext: () => void }) {
  const w = exam.writing;
  const words = countWords(run.text);
  return (
    <div className="test-step">
      {run.writingDeadline && <Countdown deadline={run.writingDeadline} onExpire={onNext} label="Temps restant" />}
      <Heading eyebrow="Épreuve 3 · Production écrite">Écrire un texte</Heading>
      <div className="exam-subject">
        {w.intro.map((p) => (
          <p key={p}>{p}</p>
        ))}
        {w.quote && <blockquote>{w.quote}</blockquote>}
        <p>
          <strong>{w.task}</strong>
        </p>
      </div>
      <label htmlFor="exam-texte" className="exam-label">
        Votre texte
      </label>
      <textarea
        id="exam-texte"
        className="test-input test-input--area exam-textarea"
        rows={16}
        value={run.text}
        onChange={(e) => setRun((r) => ({ ...r, text: e.target.value }))}
        autoCorrect="off"
        autoCapitalize="sentences"
        spellCheck={false}
      />
      <p className={words >= w.minWords ? 'exam-words exam-words--ok' : 'exam-words'} aria-live="polite">
        {words} mot{words > 1 ? 's' : ''} sur {w.minWords} minimum
      </p>
      <p className="test-note">Le correcteur orthographique est désactivé, comme à l'examen. Écrivez seul, sans dictionnaire de traduction.</p>
      <div className="exam-actions">
        <button type="button" className="test-btn test-btn--primary" onClick={onNext}>
          J'ai fini mon texte
        </button>
      </div>
    </div>
  );
}

function WritingReview({ exam, run, setRun, onNext }: { exam: Exam; run: RunState; setRun: React.Dispatch<React.SetStateAction<RunState>>; onNext: () => void }) {
  const w = exam.writing;
  const done = w.grid.every((c) => run.writingGrid[c.id] !== undefined);
  const empty = !run.text.trim();
  const revised = run.revised ?? run.text;
  return (
    <div className="test-step">
      <Heading eyebrow="Épreuve 3 · Production écrite">Je relis et je m'évalue</Heading>
      <p className="exam-instruction">
        Le temps de l'épreuve est fini : votre texte est gardé tel quel. Comparez-le avec la copie modèle, corrigez-le dans le cadre plus bas, puis
        donnez-vous une note pour chaque critère.
      </p>
      <div className="exam-compare">
        <section>
          <h3>Mon texte de l'épreuve ({countWords(run.text)} mots)</h3>
          <div className="exam-mytext">{empty ? <em>Vous n'avez rien écrit pendant l'épreuve.</em> : run.text}</div>
        </section>
        <section>
          <h3>Copie modèle</h3>
          <WritingModel exam={exam} />
        </section>
      </div>
      <label htmlFor="exam-revision" className="exam-label">
        {empty ? 'J’écris mon texte maintenant, pour m’entraîner' : 'Je corrige mon texte'}
      </label>
      <p className="test-help" id="exam-revision-aide">
        {empty
          ? 'Écrivez ici votre texte. Il ne compte pas dans la note, mais vous pourrez le comparer avec la copie modèle dans le résultat.'
          : 'Corrigez vos erreurs ici. Votre note porte sur le texte de l’épreuve ; la version corrigée vous sert à progresser.'}
      </p>
      <textarea
        id="exam-revision"
        aria-describedby="exam-revision-aide"
        className="test-input test-input--area exam-textarea"
        rows={12}
        value={revised}
        onChange={(e) => setRun((r) => ({ ...r, revised: e.target.value }))}
        autoCorrect="off"
        autoCapitalize="sentences"
        spellCheck={false}
      />
      <p className={countWords(revised) >= w.minWords ? 'exam-words exam-words--ok' : 'exam-words'}>
        {countWords(revised)} mot{countWords(revised) > 1 ? 's' : ''} sur {w.minWords} minimum
      </p>
      <h3 className="exam-grid__title">Ma grille d'évaluation (texte de l'épreuve)</h3>
      <GridForm grid={w.grid} scores={run.writingGrid} onChange={(s) => setRun((r) => ({ ...r, writingGrid: s }))} />
      <p className="test-note">Cette note est la vôtre : elle est indicative. Seul un correcteur habilité donne une note officielle. Montrez votre texte à un formateur si vous le pouvez.</p>
      <div className="exam-actions">
        {!done && <p className="test-help">Choisissez une note dans chaque liste pour continuer.</p>}
        <button type="button" className="test-btn test-btn--primary" disabled={!done} onClick={onNext}>
          Passer à l'oral
        </button>
      </div>
    </div>
  );
}

function SpeakingPartBlock({ part, choice, onChoose, inherited }: { part: SpeakingPart; choice?: number; onChoose: (i: number) => void; inherited?: SpeakingChoice }) {
  const chosen = part.choices && choice !== undefined ? part.choices[choice] : undefined;
  const examiner = part.examiner ?? chosen?.examiner ?? (part.choices ? undefined : inherited?.examiner);
  return (
    <section className="exam-part">
      <h3>{part.title}</h3>
      <p className="exam-part__duration">{part.duration}</p>
      <p>{part.instruction}</p>
      {part.choices && (
        <div className="exam-choices" role="radiogroup" aria-label={`${part.title} : choisir`}>
          {part.choices.map((ch, i) => (
            <label key={ch.title} className={choice === i ? 'exam-choice exam-choice--on' : 'exam-choice'}>
              <input type="radio" name={part.id} checked={choice === i} onChange={() => onChoose(i)} />
              <span>
                <strong>{ch.title}</strong>
                <span className="exam-choice__text">{ch.text}</span>
              </span>
            </label>
          ))}
        </div>
      )}
      {!part.choices && !part.examiner && inherited && <p className="test-help">Document choisi : {inherited.title}</p>}
      {examiner && (
        <>
          <p className="exam-part__hint">L'examinateur vous dit :</p>
          <ExaminerLines lines={examiner} />
        </>
      )}
    </section>
  );
}

interface RecordingProps {
  recording?: string;
  onRecorded: (url: string) => void;
}

function SpeakingScreen({ exam, run, setRun, onNext, recording, onRecorded }: { exam: Exam; run: RunState; setRun: React.Dispatch<React.SetStateAction<RunState>>; onNext: () => void } & RecordingProps) {
  const s = exam.speaking;
  const [prepEnd, setPrepEnd] = useState<number>();
  let lastChoice: SpeakingChoice | undefined;
  return (
    <div className="test-step">
      <Heading eyebrow="Épreuve 4 · Production orale">Parler</Heading>
      <p className="exam-instruction">{s.intro}</p>
      <div className="exam-prep">
        {prepEnd ? (
          <Countdown deadline={prepEnd} label="Préparation" />
        ) : (
          <button type="button" className="test-btn test-btn--ghost" onClick={() => setPrepEnd(Date.now() + s.prepMinutes * 60_000)}>
            <span aria-hidden="true">⏱️</span> Lancer les {s.prepMinutes} minutes de préparation
          </button>
        )}
      </div>
      {s.parts.map((part) => {
        const choice = run.choices[part.id];
        const block = (
          <SpeakingPartBlock key={part.id} part={part} choice={choice} inherited={lastChoice} onChoose={(i) => setRun((r) => ({ ...r, choices: { ...r.choices, [part.id]: i } }))} />
        );
        if (part.choices && choice !== undefined) lastChoice = part.choices[choice];
        return block;
      })}
      <label htmlFor="exam-notes" className="exam-label">
        Mon brouillon de préparation
      </label>
      <p className="test-help" id="exam-notes-aide">
        Notez vos idées, votre plan, des mots clés. Pas de phrases complètes : à l'examen, on ne lit pas ses notes.
      </p>
      <textarea
        id="exam-notes"
        aria-describedby="exam-notes-aide"
        className="test-input test-input--area exam-textarea exam-textarea--notes"
        rows={6}
        value={run.notes}
        onChange={(e) => setRun((r) => ({ ...r, notes: e.target.value }))}
        autoCapitalize="sentences"
        spellCheck={false}
      />
      <Recorder url={recording} onRecorded={onRecorded} />
      <div className="exam-actions">
        <button type="button" className="test-btn test-btn--primary" onClick={onNext}>
          J'ai fini, je m'évalue
        </button>
      </div>
    </div>
  );
}

function SpeakingReview({ exam, run, setRun, onNext, recording }: { exam: Exam; run: RunState; setRun: React.Dispatch<React.SetStateAction<RunState>>; onNext: () => void; recording?: string }) {
  const grid = exam.speaking.grid;
  const done = grid.every((c) => run.speakingGrid[c.id] !== undefined);
  return (
    <div className="test-step">
      <Heading eyebrow="Épreuve 4 · Production orale">Je m'évalue</Heading>
      <p className="exam-instruction">Réécoutez-vous, comparez avec les exemples de réponses, puis donnez-vous une note pour chaque critère.</p>
      <div className="exam-compare">
        <section>
          <h3>Ma production</h3>
          {recording ? <MyRecording url={recording} /> : <p className="test-help">Pas d'enregistrement.</p>}
          <div className="exam-mytext">{run.notes.trim() ? run.notes : <em>Pas de brouillon.</em>}</div>
        </section>
        <section>
          <h3>Exemples de réponses</h3>
          <SpeakingModels exam={exam} choices={run.choices} />
        </section>
      </div>
      <p className="test-note">Ces exemples montrent une réponse possible au niveau {exam.level}. Il n'y a pas une seule bonne réponse à l'oral.</p>
      <h3 className="exam-grid__title">Ma grille d'évaluation</h3>
      <GridForm grid={grid} scores={run.speakingGrid} onChange={(s) => setRun((r) => ({ ...r, speakingGrid: s }))} />
      <p className="test-note">Cette note est indicative. Si vous le pouvez, entraînez-vous devant un formateur ou une autre personne.</p>
      <div className="exam-actions">
        {!done && <p className="test-help">Choisissez une note dans chaque liste pour voir le résultat.</p>}
        <button type="button" className="test-btn test-btn--primary" disabled={!done} onClick={onNext}>
          Voir mon résultat
        </button>
      </div>
    </div>
  );
}

function fmt(n: number): string {
  return String(Math.round(n * 2) / 2).replace('.', ',');
}

function Corrections({ title, exercises, run }: { title: string; exercises: Exercise[]; run: RunState }) {
  const questions = questionsOf(exercises);
  const right = questions.filter((q) => run.answers[q.id] === q.answer).length;
  let number = 0;
  return (
    <details className="exam-corrections" open>
      <summary>
        {title} : {right} bonne{right > 1 ? 's' : ''} réponse{right > 1 ? 's' : ''} sur {questions.length}
      </summary>
      {exercises.map((ex) => (
        <div key={ex.id}>
          <h4>{ex.title}</h4>
          {ex.documents.map((d) => (
            <div key={d.title}>
              {d.kind === 'audio' && (
                <details>
                  <summary>Texte de l'enregistrement : {d.title}</summary>
                  <Transcript doc={d.audio} />
                </details>
              )}
              <ol className="exam-corr-list">
                {d.questions.map((q) => {
                  number += 1;
                  const given = run.answers[q.id];
                  const ok = given === q.answer;
                  return (
                    <li key={q.id} className={ok ? 'exam-corr exam-corr--ok' : 'exam-corr exam-corr--ko'}>
                      <p className="exam-corr__q">
                        <span className="exam-corr__num">{number}.</span> {q.prompt}
                        <span className="exam-corr__badge">{ok ? `Juste · ${fmt(q.points)} pt${q.points > 1 ? 's' : ''}` : 'Faux · 0 pt'}</span>
                      </p>
                      <dl className="exam-corr__answers">
                        <div className={ok ? 'exam-corr__mine exam-corr__mine--ok' : 'exam-corr__mine exam-corr__mine--ko'}>
                          <dt>
                            <span aria-hidden="true">{ok ? '✅' : '❌'}</span> Votre réponse
                          </dt>
                          <dd>{given === undefined ? <em>Pas de réponse</em> : q.options[given]}</dd>
                        </div>
                        <div className="exam-corr__right">
                          <dt>
                            <span aria-hidden="true">✔️</span> Bonne réponse
                          </dt>
                          <dd>{q.options[q.answer]}</dd>
                        </div>
                      </dl>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>
      ))}
    </details>
  );
}

function WritingCorrection({ exam, run }: { exam: Exam; run: RunState }) {
  const revised = run.revised !== undefined && run.revised.trim() && run.revised !== run.text ? run.revised : undefined;
  return (
    <details className="exam-corrections" open>
      <summary>Production écrite : votre texte et la copie modèle</summary>
      <div className="exam-compare">
        <section>
          <h3>Votre texte de l'épreuve ({countWords(run.text)} mots)</h3>
          <div className="exam-mytext">{run.text.trim() ? run.text : <em>Vous n'avez rien écrit pendant l'épreuve.</em>}</div>
          {revised && (
            <>
              <h3 className="exam-compare__sub">Votre version corrigée ({countWords(revised)} mots)</h3>
              <div className="exam-mytext">{revised}</div>
            </>
          )}
        </section>
        <section>
          <h3>Copie modèle</h3>
          <WritingModel exam={exam} />
        </section>
      </div>
    </details>
  );
}

function SpeakingCorrection({ exam, run, recording }: { exam: Exam; run: RunState; recording?: string }) {
  return (
    <details className="exam-corrections" open>
      <summary>Production orale : votre production et des exemples de réponses</summary>
      <div className="exam-compare">
        <section>
          <h3>Votre production</h3>
          {recording ? <MyRecording url={recording} /> : <p className="test-help">Pas d'enregistrement (il disparaît si vous rechargez la page).</p>}
          <div className="exam-mytext">{run.notes.trim() ? run.notes : <em>Pas de brouillon.</em>}</div>
        </section>
        <section>
          <h3>Exemples de réponses</h3>
          <SpeakingModels exam={exam} choices={run.choices} />
        </section>
      </div>
    </details>
  );
}

function ResultScreen({ exam, run, onRestart, recording }: { exam: Exam; run: RunState; onRestart: () => void; recording?: string }) {
  const r = examResult(exam, run.answers, run.writingGrid, run.speakingGrid);
  const rows: [string, number, number, string][] = [
    ['Compréhension de l’oral', r.listening, maxPoints(exam.listening.exercises), 'corrigé par le site'],
    ['Compréhension des écrits', r.reading, maxPoints(exam.reading.exercises), 'corrigé par le site'],
    ['Production écrite', r.writing, gridMax(exam.writing.grid), 'votre auto-évaluation'],
    ['Production orale', r.speaking, gridMax(exam.speaking.grid), 'votre auto-évaluation'],
  ];
  return (
    <div className="test-step">
      <Heading eyebrow="Résultat de l'examen blanc">
        {r.likely ? `Niveau ${exam.level} probablement atteint` : 'À retravailler'}
      </Heading>
      <p className={r.likely ? 'exam-verdict exam-verdict--ok' : 'exam-verdict'}>
        Total : <strong>{fmt(r.total)} / 100</strong>.{' '}
        {r.likely
          ? `Vous atteignez le repère du DELF (50 sur 100 et au moins 5 sur 25 partout). Vous pouvez envisager l'examen officiel.`
          : r.total >= 50
            ? 'Votre total dépasse 50, mais une épreuve est sous 5 sur 25 : au DELF, cela suffit pour échouer.'
            : 'Le repère du DELF est 50 sur 100, avec au moins 5 sur 25 dans chaque épreuve. Continuez à vous entraîner.'}
      </p>
      <table className="exam-plan">
        <thead>
          <tr>
            <th scope="col">Épreuve</th>
            <th scope="col">Note</th>
            <th scope="col">Correction</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, got, max, how]) => (
            <tr key={label} className={got < 5 ? 'exam-row--weak' : undefined}>
              <th scope="row">{label}</th>
              <td>
                <strong>{fmt(got)}</strong> / {max}
              </td>
              <td>{how}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="exam-warning">
        Ce résultat est une <strong>estimation</strong>. Ce n'est pas un diplôme ni une attestation de niveau. Les notes d'écrit et d'oral
        sont les vôtres. Le DELF se passe dans un{' '}
        <a href={OFFICIAL_DELF} target="_blank" rel="noreferrer">
          centre d'examen agréé
        </a>
        .
      </p>
      <Corrections title="Compréhension de l’oral" exercises={exam.listening.exercises} run={run} />
      <Corrections title="Compréhension des écrits" exercises={exam.reading.exercises} run={run} />
      <WritingCorrection exam={exam} run={run} />
      <SpeakingCorrection exam={exam} run={run} recording={recording} />
      <div className="exam-actions">
        <Link to={pathOf(BOOKLET_PAGE[exam.level])} className="test-btn test-btn--primary">
          Les cahiers FLE {exam.level} pour progresser
        </Link>
        <button type="button" className="test-btn test-btn--ghost" onClick={onRestart}>
          Repasser l'examen
        </button>
        <Link to="/examen-blanc" className="test-btn test-btn--ghost">
          Choisir un autre niveau
        </Link>
      </div>
    </div>
  );
}

/* ---------- Pages ---------- */

function ExamRunner({ exam }: { exam: Exam }) {
  usePageTitle(exam.title);
  const steps = useMemo(() => stepsOf(exam), [exam]);
  const [run, setRun] = useRun(exam);
  // L'enregistrement de l'oral reste en mémoire, jamais dans le stockage : il disparaît au rechargement.
  const [recording, setRecording] = useState<string>();
  const recordingRef = useRef<string | undefined>(undefined);
  const onRecorded = useCallback((url: string) => {
    if (recordingRef.current) URL.revokeObjectURL(recordingRef.current);
    recordingRef.current = url;
    setRecording(url);
  }, []);
  useEffect(
    () => () => {
      if (recordingRef.current) URL.revokeObjectURL(recordingRef.current);
    },
    [],
  );
  const step = steps[Math.min(run.stepIndex, steps.length - 1)];

  const goTo = useCallback(
    (index: number) => {
      stopExamAudio();
      setRun((r) => {
        const next = steps[index];
        const patch: Partial<RunState> = { stepIndex: index };
        if (next.kind === 'reading' && !r.readingDeadline) patch.readingDeadline = Date.now() + exam.reading.minutes * 60_000;
        if (next.kind === 'writing' && !r.writingDeadline) patch.writingDeadline = Date.now() + exam.writing.minutes * 60_000;
        return { ...r, ...patch };
      });
    },
    [exam, setRun, steps],
  );
  const next = useCallback(() => goTo(Math.min(run.stepIndex + 1, steps.length - 1)), [goTo, run.stepIndex, steps.length]);
  const firstWriting = steps.findIndex((s) => s.kind === 'writing');
  const endReading = useCallback(() => goTo(firstWriting), [goTo, firstWriting]);
  const restart = () => {
    stopExamAudio();
    if (recordingRef.current) URL.revokeObjectURL(recordingRef.current);
    recordingRef.current = undefined;
    setRecording(undefined);
    setRun(newRun(exam));
  };

  let screen: React.ReactNode;
  switch (step.kind) {
    case 'intro':
      screen = <Intro exam={exam} resumable={run.stepIndex > 0 || Object.keys(run.answers).length > 0} onStart={() => goTo(Math.max(1, run.stepIndex))} onRestart={restart} />;
      break;
    case 'listening':
      screen = (
        <ExerciseScreen
          key={`l${step.index}`}
          eyebrow="Épreuve 1 · Compréhension de l'oral"
          exercise={exam.listening.exercises[step.index]}
          run={run}
          setRun={setRun}
          onNext={next}
          {...(step.index === exam.listening.exercises.length - 1
            ? { nextLabel: 'Passer à la compréhension des écrits', nextWarning: "Vous ne pourrez plus revenir à l'écoute." }
            : { nextWarning: 'Comme au DELF, vous ne pourrez pas revenir à cet exercice.' })}
        />
      );
      break;
    case 'reading':
      screen = (
        <ExerciseScreen
          key={`r${step.index}`}
          eyebrow="Épreuve 2 · Compréhension des écrits"
          exercise={exam.reading.exercises[step.index]}
          run={run}
          setRun={setRun}
          onNext={next}
          onPrev={step.index > 0 ? () => goTo(run.stepIndex - 1) : undefined}
          {...(step.index === exam.reading.exercises.length - 1
            ? { nextLabel: 'Passer à la production écrite', nextWarning: 'Vous ne pourrez plus revenir à la lecture.' }
            : {})}
          timer={run.readingDeadline && <Countdown deadline={run.readingDeadline} onExpire={endReading} label="Temps restant pour les écrits" />}
        />
      );
      break;
    case 'writing':
      screen = <WritingScreen exam={exam} run={run} setRun={setRun} onNext={next} />;
      break;
    case 'writing-review':
      screen = <WritingReview exam={exam} run={run} setRun={setRun} onNext={next} />;
      break;
    case 'speaking':
      screen = <SpeakingScreen exam={exam} run={run} setRun={setRun} onNext={next} recording={recording} onRecorded={onRecorded} />;
      break;
    case 'speaking-review':
      screen = <SpeakingReview exam={exam} run={run} setRun={setRun} onNext={next} recording={recording} />;
      break;
    case 'result':
      screen = <ResultScreen exam={exam} run={run} onRestart={restart} recording={recording} />;
      break;
  }

  const progress = Math.min(run.stepIndex, steps.length - 1) / (steps.length - 1);
  return (
    <div className="test-page exam-page">
      <div className="test-page__inner wrap">
        <div className="test-page__top">
          <p className="eyebrow">{exam.title} · entraînement</p>
          <div className="test-progress">
            <div className="test-progress__bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} aria-label="Avancement de l'examen">
              <span style={{ width: `${progress * 100}%` }} />
            </div>
          </div>
        </div>
        {screen}
      </div>
    </div>
  );
}

function ExamHome() {
  usePageTitle('Examens blancs B1 et B2');
  return (
    <div className="test-page exam-page">
      <div className="test-page__inner wrap">
        <div className="test-step">
          <Heading eyebrow="Entraînement au DELF">Examens blancs B1 et B2</Heading>
          <p className="exam-instruction">
            Entraînez-vous dans les conditions de l'examen : quatre épreuves, chronométrées, au format du DELF. Gratuit, sans compte.
          </p>
          <p className="exam-warning">
            <strong>Ce ne sont pas des examens officiels.</strong> Ils ne donnent aucun diplôme. Le DELF se passe dans un{' '}
            <a href={OFFICIAL_DELF} target="_blank" rel="noreferrer">
              centre d'examen agréé
            </a>
            .
          </p>
          <ul className="exam-levels">
            {[EXAM_B1, EXAM_B2].map((e) => (
              <li key={e.level}>
                <Link to={`/examen-blanc/${e.level.toLowerCase()}`} className="exam-level">
                  <span className="exam-level__badge">{e.level}</span>
                  <span>
                    <strong>{e.title}</strong>
                    <span>
                      Environ {e.listening.minutes + e.reading.minutes + e.writing.minutes + e.speaking.minutes + e.speaking.prepMinutes} minutes.{' '}
                      {e.level === 'B1' ? 'Demandé pour la carte de résident.' : 'Demandé pour la naturalisation.'}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="test-help">
            Vous ne connaissez pas votre niveau ? Faites d'abord le <Link to="/test-de-niveau">test de niveau</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}

export function ExamenBlanc() {
  const { level } = useParams();
  if (!level) return <ExamHome />;
  const exam = EXAMS[level];
  if (!exam) return <NotFound />;
  return <ExamRunner key={exam.level} exam={exam} />;
}
