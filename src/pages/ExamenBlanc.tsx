import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { pathOf } from '../data/booklet';
import { usePageTitle } from '../lib/usePageTitle';
import { canPlayExamAudio, isRecorded, onExamVoicesReady, playExamAudio, speakLines, stopExamAudio } from '../exam/audio';
import { EXAM_B1 } from '../exam/b1';
import { EXAM_B2 } from '../exam/b2';
import { countWords, examResult, gridMax, maxPoints, shuffledOrder, type Answers, type GridScores } from '../exam/scoring';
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
  return { stepIndex: 0, answers: {}, orders, plays: {}, text: '', writingGrid: {}, speakingGrid: {}, choices: {} };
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

function AudioPlayer({ doc, used, onUse }: { doc: AudioDoc; used: number; onUse: () => void }) {
  useVoices();
  const [playing, setPlaying] = useState(false);
  useEffect(() => () => stopExamAudio(), []);
  const left = doc.plays - used;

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
          disabled={left <= 0}
          onClick={() => {
            if (playExamAudio(doc, () => setPlaying(false))) {
              onUse();
              setPlaying(true);
            }
          }}
        >
          <span aria-hidden="true">🔊</span> {used === 0 ? 'Écouter' : 'Écouter encore'}
        </button>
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
                    –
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

function Recorder() {
  const supported = typeof window !== 'undefined' && 'MediaRecorder' in window && !!navigator.mediaDevices?.getUserMedia;
  const [state, setState] = useState<'idle' | 'recording' | 'denied'>('idle');
  const [url, setUrl] = useState<string>();
  const recorder = useRef<MediaRecorder | null>(null);

  useEffect(
    () => () => {
      recorder.current?.stream.getTracks().forEach((t) => t.stop());
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );

  if (!supported) return <p className="test-help">Pour vous réécouter, enregistrez-vous avec l'application dictaphone de votre téléphone.</p>;

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: Blob[] = [];
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        setUrl((old) => {
          if (old) URL.revokeObjectURL(old);
          return URL.createObjectURL(new Blob(chunks, { type: rec.mimeType }));
        });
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
      {url && state !== 'recording' && (
        <audio controls src={url}>
          <track kind="captions" />
        </audio>
      )}
      <p className="test-note">L'enregistrement reste sur votre appareil. Il n'est jamais envoyé.</p>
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
    ['Production orale', `${exam.speaking.minutes} min + ${exam.speaking.prepMinutes} min de préparation`, 'Vous vous évaluez avec une grille'],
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
  timer,
}: {
  eyebrow: string;
  exercise: Exercise;
  run: RunState;
  setRun: React.Dispatch<React.SetStateAction<RunState>>;
  onNext: () => void;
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
        <button type="button" className="test-btn test-btn--primary" onClick={onNext}>
          Exercice suivant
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
  return (
    <div className="test-step">
      <Heading eyebrow="Épreuve 3 · Production écrite">Je relis et je m'évalue</Heading>
      <p className="exam-instruction">Comparez votre texte avec la copie modèle. Puis donnez-vous une note pour chaque critère, honnêtement.</p>
      <div className="exam-compare">
        <section>
          <h3>Mon texte ({countWords(run.text)} mots)</h3>
          <div className="exam-mytext">{run.text.trim() ? run.text : <em>Vous n'avez rien écrit.</em>}</div>
        </section>
        <section>
          <h3>Copie modèle</h3>
          <div className="exam-model">
            {w.model.map((b, i) => (
              <div key={i}>
                {b.title && <p className="exam-model__title">{b.title}</p>}
                {b.text && <p>{b.text}</p>}
              </div>
            ))}
          </div>
        </section>
      </div>
      <h3 className="exam-grid__title">Ma grille d'évaluation</h3>
      <GridForm grid={w.grid} scores={run.writingGrid} onChange={(s) => setRun((r) => ({ ...r, writingGrid: s }))} />
      <p className="test-note">Cette note est la vôtre : elle est indicative. Seul un correcteur habilité donne une note officielle. Montrez votre texte à un formateur si vous le pouvez.</p>
      <div className="exam-actions">
        {!done && <p className="test-help">Donnez une note à chaque critère pour continuer.</p>}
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

function SpeakingScreen({ exam, run, setRun, onNext }: { exam: Exam; run: RunState; setRun: React.Dispatch<React.SetStateAction<RunState>>; onNext: () => void }) {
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
      <Recorder />
      <div className="exam-actions">
        <button type="button" className="test-btn test-btn--primary" onClick={onNext}>
          J'ai fini, je m'évalue
        </button>
      </div>
    </div>
  );
}

function SpeakingReview({ exam, run, setRun, onNext }: { exam: Exam; run: RunState; setRun: React.Dispatch<React.SetStateAction<RunState>>; onNext: () => void }) {
  const grid = exam.speaking.grid;
  const done = grid.every((c) => run.speakingGrid[c.id] !== undefined);
  return (
    <div className="test-step">
      <Heading eyebrow="Épreuve 4 · Production orale">Je m'évalue</Heading>
      <p className="exam-instruction">Réécoutez-vous si vous vous êtes enregistré. Donnez-vous une note pour chaque critère.</p>
      <GridForm grid={grid} scores={run.speakingGrid} onChange={(s) => setRun((r) => ({ ...r, speakingGrid: s }))} />
      <p className="test-note">Cette note est indicative. Si vous le pouvez, entraînez-vous devant un formateur ou une autre personne.</p>
      <div className="exam-actions">
        {!done && <p className="test-help">Donnez une note à chaque critère pour voir le résultat.</p>}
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
  return (
    <details className="exam-corrections">
      <summary>{title} : les corrections</summary>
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
              <ol>
                {d.questions.map((q) => {
                  const given = run.answers[q.id];
                  const ok = given === q.answer;
                  return (
                    <li key={q.id} className={ok ? 'exam-corr exam-corr--ok' : 'exam-corr exam-corr--ko'}>
                      <span>{q.prompt}</span>
                      <span>
                        <span aria-hidden="true">{ok ? '✅' : '❌'}</span> Bonne réponse : <strong>{q.options[q.answer]}</strong>
                        {!ok && <> · Votre réponse : {given === undefined ? 'aucune' : q.options[given]}</>}
                      </span>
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

function ResultScreen({ exam, run, onRestart }: { exam: Exam; run: RunState; onRestart: () => void }) {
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
    setRun(newRun(exam));
  };

  let screen: React.ReactNode;
  switch (step.kind) {
    case 'intro':
      screen = <Intro exam={exam} resumable={run.stepIndex > 0 || Object.keys(run.answers).length > 0} onStart={() => goTo(Math.max(1, run.stepIndex))} onRestart={restart} />;
      break;
    case 'listening':
      screen = <ExerciseScreen key={`l${step.index}`} eyebrow="Épreuve 1 · Compréhension de l'oral" exercise={exam.listening.exercises[step.index]} run={run} setRun={setRun} onNext={next} />;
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
      screen = <SpeakingScreen exam={exam} run={run} setRun={setRun} onNext={next} />;
      break;
    case 'speaking-review':
      screen = <SpeakingReview exam={exam} run={run} setRun={setRun} onNext={next} />;
      break;
    case 'result':
      screen = <ResultScreen exam={exam} run={run} onRestart={restart} />;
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
