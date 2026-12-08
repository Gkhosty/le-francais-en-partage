import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { assetUrl } from '../data/catalog';
import { pathOf } from '../data/booklet';
import { usePageTitle } from '../lib/usePageTitle';
import { canPlay, onVoicesReady, playAudio, stopAudio } from '../test/audio';
import {
  AUDIO_SCRIPTS,
  ORAL_ITEMS,
  ORAL_LEVELS,
  ORIENTATIONS,
  READING_ITEMS,
  READING_TEXT,
  SPEAKING_CHOICES,
  WRITTEN_LEVELS,
  type AudioId,
  type CriterionId,
  type Item,
} from '../test/content';
import { criterionPoints, rankFromTotal, recommendedRank, scoreWriting, type LevelRank, type WritingScore } from '../test/scoring';

type Step =
  | { kind: 'intro' }
  | { kind: 'item'; item: Item; section: 'ecouter' | 'lire' }
  | { kind: 'parler' }
  | { kind: 'ecrire' }
  | { kind: 'resultat' };

const STEPS: Step[] = [
  { kind: 'intro' },
  ...ORAL_ITEMS.map((item) => ({ kind: 'item', item, section: 'ecouter' }) as const),
  { kind: 'parler' },
  { kind: 'ecrire' },
  ...READING_ITEMS.map((item) => ({ kind: 'item', item, section: 'lire' }) as const),
  { kind: 'resultat' },
];

const RESULT_INDEX = STEPS.length - 1;
const QUESTION_COUNT = STEPS.length - 2;

const SECTION_TITLES = {
  ecouter: '1. Écouter',
  parler: '2. Parler',
  ecrire: '3. Écrire',
  lire: '4. Lire',
} as const;

/* ---------- Petits composants ---------- */

/** Force un nouveau rendu quand les voix de l'appareil sont chargées. */
function useVoices(): void {
  const [, setTick] = useState(0);
  useEffect(() => onVoicesReady(() => setTick((t) => t + 1)), []);
}

interface AudioButtonProps {
  id: AudioId;
  autoPlay?: boolean;
  big?: boolean;
  label?: string;
  /** Sans son sur l'appareil : afficher le texte de l'audio (par défaut) ou rien, quand il est déjà écrit à côté. */
  textFallback?: boolean;
}

function AudioButton({ id, autoPlay = false, big = false, label = 'Écouter', textFallback = true }: AudioButtonProps) {
  useVoices();
  const playable = canPlay(id);
  useEffect(() => {
    if (autoPlay) playAudio(id);
  }, [id, autoPlay]);

  if (!playable) {
    if (!textFallback) return null;
    return (
      <p className="test-audio-missing">
        Le son ne marche pas sur cet appareil. Texte : <q>{AUDIO_SCRIPTS[id]}</q>
      </p>
    );
  }
  return (
    <button type="button" className={big ? 'test-audio test-audio--big' : 'test-audio'} onClick={() => playAudio(id)}>
      <span aria-hidden="true">🔊</span> {label}
    </button>
  );
}

function Progress({ index }: { index: number }) {
  const done = Math.min(index, QUESTION_COUNT);
  return (
    <div className="test-progress">
      <div className="test-progress__bar" role="progressbar" aria-valuemin={0} aria-valuemax={QUESTION_COUNT} aria-valuenow={done} aria-label="Avancement du test">
        <span style={{ width: `${(done / QUESTION_COUNT) * 100}%` }} />
      </div>
    </div>
  );
}

function StepHeading({ section, children }: { section?: keyof typeof SECTION_TITLES; children: React.ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <header className="test-step__head">
      {section && <p className="eyebrow eyebrow--orange">{SECTION_TITLES[section]}</p>}
      <h2 ref={ref} tabIndex={-1} className="test-step__title">
        {children}
      </h2>
    </header>
  );
}

function DontKnow({ onClick, children = 'Je ne sais pas' }: { onClick: () => void; children?: React.ReactNode }) {
  return (
    <button type="button" className="test-btn test-btn--ghost" onClick={onClick}>
      <span aria-hidden="true">🤷</span> {children}
    </button>
  );
}

/* ---------- Écrans ---------- */

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <div className="test-step test-intro">
      <img className="test-intro__img" src={assetUrl('img/test/pre-diagnostic-couverture.webp')} alt="" width={900} height={770} />
      <div>
        <StepHeading>Quel est mon niveau de français ?</StepHeading>
        <AudioButton id="accueil" big />
        <ul className="test-intro__facts">
          <li>
            <span aria-hidden="true">⏱️</span> Environ 10 minutes
          </li>
          <li>
            <span aria-hidden="true">🎧</span> Avec le son : écouteurs conseillés
          </li>
          <li>
            <span aria-hidden="true">🔒</span> Sans compte. Vos réponses restent sur votre appareil.
          </li>
        </ul>
        <p className="test-note">
          Ce test donne un <strong>niveau estimé</strong>. Ce n'est pas un diplôme, ni le DELF. Il reprend l'« Outil simple de
          repérage du niveau de français » d'Emmaüs Solidarité Compétences.
        </p>
        <button type="button" className="test-btn test-btn--primary" onClick={onStart}>
          Commencer le test
        </button>
      </div>
    </div>
  );
}

function ItemScreen({ item, section, onAnswer }: { item: Item; section: 'ecouter' | 'lire'; onAnswer: (correct: boolean) => void }) {
  const [name, setName] = useState('');
  return (
    <div className="test-step">
      <StepHeading section={section}>{item.instruction}</StepHeading>
      <div className="test-step__prompt">
        {item.audio && <AudioButton id={item.audio} autoPlay big label={section === 'ecouter' ? 'Écouter' : 'Écouter le mot'} />}
        {!item.audio && <AudioButton id={item.instructionAudio} label="Écouter la consigne" />}
        {item.withText && <blockquote className="test-reading">{READING_TEXT}</blockquote>}
        {item.reading && <p className="test-reading-line">{item.reading}</p>}
      </div>

      {item.kind === 'choice' ? (
        <ul className={item.options.some((o) => o.label) ? 'test-options' : 'test-options test-options--images'}>
          {item.options.map((o) => (
            <li key={o.id}>
              <button type="button" className="test-option" onClick={() => onAnswer(o.id === item.answer)} aria-label={o.label ? undefined : o.alt}>
                {o.emoji && (
                  <span className="test-option__emoji" aria-hidden="true">
                    {o.emoji}
                  </span>
                )}
                {o.label && <span className="test-option__label">{o.label}</span>}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <form
          className="test-write-name"
          onSubmit={(e) => {
            e.preventDefault();
            onAnswer(name.replace(/[^\p{L}]/gu, '').length >= 2);
          }}
        >
          <label htmlFor="test-nom" className="visually-hidden">
            Votre réponse
          </label>
          <input id="test-nom" className="test-input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" autoCorrect="off" spellCheck={false} />
          <button type="submit" className="test-btn test-btn--primary">
            Valider
          </button>
        </form>
      )}

      <div className="test-step__foot">
        <DontKnow onClick={() => onAnswer(false)}>{item.kind === 'write-name' ? "Je n'ai pas compris" : 'Je ne sais pas'}</DontKnow>
      </div>
    </div>
  );
}

function SpeakingScreen({ onChoose }: { onChoose: (points: number) => void }) {
  return (
    <div className="test-step">
      <StepHeading section="parler">Présentez-vous à voix haute.</StepHeading>
      <div className="test-step__prompt">
        <AudioButton id="parler-consigne" autoPlay big label="Écouter la consigne" textFallback={false} />
        <p className="test-help">Dites votre nom, où vous habitez, depuis quand vous êtes ici. Puis choisissez l'exemple qui vous ressemble.</p>
      </div>
      <ul className="test-speaking">
        {SPEAKING_CHOICES.map((c) => (
          <li key={c.id} className="test-speaking__item">
            {c.audio ? <AudioButton id={c.audio} label="Écouter" textFallback={false} /> : <span className="test-audio test-audio--none" aria-hidden="true">🤐</span>}
            <span className="test-speaking__example">{c.example}</span>
            <button type="button" className="test-btn test-btn--primary test-btn--small" onClick={() => onChoose(c.points)}>
              C'est comme moi
            </button>
          </li>
        ))}
      </ul>
      <p className="test-note">Personne ne vous écoute : ici, c'est vous qui choisissez. Un formateur pourra le confirmer.</p>
    </div>
  );
}

function WritingScreen({ onDone }: { onDone: (score: WritingScore, cannotWrite: boolean) => void }) {
  const [text, setText] = useState('');
  return (
    <div className="test-step">
      <StepHeading section="ecrire">Écoutez. Écrivez la phrase avec vos informations.</StepHeading>
      <div className="test-step__prompt">
        <AudioButton id="ecrire-consigne" autoPlay big label="Écouter la phrase" />
      </div>
      <form
        className="test-writing"
        onSubmit={(e) => {
          e.preventDefault();
          onDone(scoreWriting(text), text.trim() === '');
        }}
      >
        <label htmlFor="test-phrase" className="visually-hidden">
          Votre phrase
        </label>
        <textarea
          id="test-phrase"
          className="test-input test-input--area"
          rows={4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
        />
        <p className="test-help">Écrivez seul, sans aide. Les fautes ne sont pas graves.</p>
        <button type="submit" className="test-btn test-btn--primary" disabled={text.trim() === ''}>
          Valider
        </button>
      </form>
      <div className="test-step__foot">
        <DontKnow onClick={() => onDone(scoreWriting(''), true)}>Je ne sais pas écrire</DontKnow>
      </div>
    </div>
  );
}

function LevelChecklist({ title, levels, selected }: { title: string; levels: string[]; selected: number }) {
  return (
    <div className="test-bilan__group">
      <p className="test-bilan__label">{title}</p>
      <ul>
        {levels.map((l, i) => (
          <li key={l} className={i === selected ? 'is-selected' : undefined}>
            <span aria-hidden="true">{i === selected ? '☒' : '☐'}</span> {l}
            {i === selected && <span className="visually-hidden"> (votre niveau estimé)</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Result({ oral, written, speakingIsSelf, onRestart }: { oral: LevelRank; written: LevelRank; speakingIsSelf: boolean; onRestart: () => void }) {
  const rank = recommendedRank(oral, written);
  const w = WRITTEN_LEVELS[written];
  const date = useMemo(() => new Date().toLocaleDateString('fr-FR'), []);
  return (
    <div className="test-step test-result">
      <StepHeading>Votre niveau estimé</StepHeading>

      <div className="test-result__levels">
        <section className="test-level">
          <h3>Oral</h3>
          <p className={`test-level__badge test-level__badge--r${oral}`}>{ORAL_LEVELS[oral].bilan}</p>
          <p>{ORAL_LEVELS[oral].text}</p>
        </section>
        <section className="test-level">
          <h3>Écrit / lecture</h3>
          <p className={`test-level__badge test-level__badge--r${written}`}>{w.bilan}</p>
          <p>
            <strong>Écrit :</strong> {w.ecrit}
            <br />
            <strong>Lecture :</strong> {w.lecture}
          </p>
          <p className="test-level__orientation">
            <span aria-hidden="true">➡️</span> {w.orientation}
          </p>
        </section>
      </div>

      <section className="test-result__books">
        <h3>Les cahiers pour vous</h3>
        <ul>
          {ORIENTATIONS[rank].map((o) => (
            <li key={o.n}>
              <Link to={pathOf(o.n)} className="test-book">
                <strong>{o.title}</strong>
                {o.detail && <span>{o.detail}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {rank >= 4 && (
        <p className="test-note test-note--exam">
          <span aria-hidden="true">📝</span> Vous visez le DELF B1 ou B2 ? Entraînez-vous avec nos{' '}
          <Link to="/examen-blanc">examens blancs B1 et B2</Link>, au format de l'examen.
        </p>
      )}

      <p className="test-note">
        Ce résultat est indicatif : ce n'est pas un diplôme, ni le DELF.
        {speakingIsSelf && ' La partie « Parler » est une auto-évaluation.'} Pour confirmer votre niveau, parlez-en à un formateur ou à
        votre conseiller.
      </p>

      <section className="test-bilan" aria-label="Bilan à imprimer">
        <h3>Bilan oral et écrit / lecture</h3>
        <p className="test-bilan__meta">Test en ligne du {date} · niveau estimé</p>
        <div className="test-bilan__names">
          <span>Nom :</span>
          <span>Prénom :</span>
        </div>
        <div className="test-bilan__grid">
          <LevelChecklist title="Oral" levels={Object.values(ORAL_LEVELS).map((l) => l.bilan)} selected={oral} />
          <LevelChecklist title="Écrit / lecture" levels={Object.values(WRITTEN_LEVELS).map((l) => l.bilan)} selected={written} />
        </div>
      </section>

      <div className="test-result__actions">
        <button type="button" className="test-btn test-btn--primary" onClick={() => window.print()}>
          Imprimer le bilan
        </button>
        <button type="button" className="test-btn test-btn--ghost" onClick={onRestart}>
          Recommencer le test
        </button>
      </div>
    </div>
  );
}

/* ---------- Page ---------- */

function pointsFor(answers: Record<string, boolean>, items: Item[], criterion: CriterionId): number {
  return criterionPoints(items.filter((i) => i.criterion === criterion && answers[i.id]).length);
}

export function TestNiveau() {
  usePageTitle('Test de niveau');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [speaking, setSpeaking] = useState(0);
  const [writing, setWriting] = useState<WritingScore>({ graphie: 0, phrase: 0, orthographe: 0, total: 0 });

  useEffect(() => stopAudio, []);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [index]);

  const comprehension =
    pointsFor(answers, ORAL_ITEMS, 'oral-questions') + pointsFor(answers, ORAL_ITEMS, 'oral-vocabulaire') + pointsFor(answers, ORAL_ITEMS, 'oral-consigne');
  const reading =
    pointsFor(answers, READING_ITEMS, 'lecture-mots') + pointsFor(answers, READING_ITEMS, 'lecture-phrases') + pointsFor(answers, READING_ITEMS, 'lecture-sens');

  const next = () => {
    stopAudio();
    setIndex((i) => Math.min(i + 1, RESULT_INDEX));
  };

  const restart = () => {
    stopAudio();
    setAnswers({});
    setSpeaking(0);
    setWriting({ graphie: 0, phrase: 0, orthographe: 0, total: 0 });
    setIndex(0);
  };

  const step = STEPS[index];
  let screen: React.ReactNode;
  switch (step.kind) {
    case 'intro':
      screen = <Intro onStart={next} />;
      break;
    case 'item':
      screen = (
        <ItemScreen
          key={step.item.id}
          item={step.item}
          section={step.section}
          onAnswer={(correct) => {
            setAnswers((a) => ({ ...a, [step.item.id]: correct }));
            next();
          }}
        />
      );
      if (step.section === 'lire') {
        screen = (
          <>
            {screen}
            <div className="test-skip">
              <DontKnow
                onClick={() => {
                  stopAudio();
                  setIndex(RESULT_INDEX);
                }}
              >
                Je ne sais pas lire : voir mon résultat
              </DontKnow>
            </div>
          </>
        );
      }
      break;
    case 'parler':
      screen = (
        <SpeakingScreen
          onChoose={(points) => {
            setSpeaking(points);
            next();
          }}
        />
      );
      break;
    case 'ecrire':
      screen = (
        <WritingScreen
          onDone={(score, cannotWrite) => {
            setWriting(score);
            // Ne comprend pas l'oral et ne sait pas écrire : la lecture n'est pas proposée.
            if (cannotWrite && comprehension === 0) {
              stopAudio();
              setIndex(RESULT_INDEX);
            } else {
              next();
            }
          }}
        />
      );
      break;
    case 'resultat':
      screen = <Result oral={rankFromTotal(speaking + comprehension)} written={rankFromTotal(writing.total + reading)} speakingIsSelf onRestart={restart} />;
      break;
  }

  return (
    <article className="page page--paper test-page">
      <div className="wrap test-page__inner">
        <div className="test-page__top">
          <p className="eyebrow eyebrow--orange">Test de niveau</p>
          {index > 0 && index < RESULT_INDEX && <Progress index={index} />}
        </div>
        {screen}
      </div>
    </article>
  );
}
