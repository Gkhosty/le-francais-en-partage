import { Logo } from '../components/Logo';
import { Page } from '../components/Page';

const BUBBLES = [
  { text: 'faire valoir ses droits', pos: 'droits' },
  { text: 'se loger', pos: 'loger' },
  { text: 'tisser des liens', pos: 'liens' },
  { text: 'se soigner', pos: 'soigner' },
  { text: 'travailler…', pos: 'travailler' },
];

/** Rayons du soleil : angle (degrés depuis l'horizontale gauche) et longueur relative. */
const RAYS = [8, 22, 36, 50, 64, 78, 90, 102, 116, 130, 144, 158, 172];

export function P02IciOnApprend() {
  return (
    <Page n={2}>
      <div className="p02 wrap">
        <Logo className="p02__logo" />
        <h1 className="p02__title">
          Ici, on apprend
          <br />
          le français <em>pour…</em>
        </h1>

        <div className="p02__sun">
          <svg className="p02__art" viewBox="0 0 800 420" aria-hidden="true">
            <defs>
              <radialGradient id="p02-glow" cx="50%" cy="100%" r="60%">
                <stop offset="0" stopColor="#fff3c4" stopOpacity="1" />
                <stop offset="0.7" stopColor="#fff8e1" stopOpacity="0.8" />
                <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="p02-disc" cx="50%" cy="100%" r="100%">
                <stop offset="0" stopColor="#ffb300" />
                <stop offset="0.55" stopColor="#ffcb2e" />
                <stop offset="1" stopColor="#ffe9a0" />
              </radialGradient>
            </defs>
            <ellipse cx="400" cy="420" rx="400" ry="330" fill="url(#p02-glow)" />
            <path d="M170 420 A230 230 0 0 1 630 420 Z" fill="url(#p02-disc)" />
            {RAYS.map((angle) => {
              const rad = (Math.PI * angle) / 180;
              const r1 = 262;
              const r2 = angle % 28 === 8 ? 330 : 312;
              return (
                <line
                  key={angle}
                  x1={400 - Math.cos(rad) * r1}
                  y1={420 - Math.sin(rad) * r1}
                  x2={400 - Math.cos(rad) * r2}
                  y2={420 - Math.sin(rad) * r2}
                  stroke="#ffc800"
                  strokeWidth="13"
                  strokeLinecap="round"
                />
              );
            })}
            <line x1="0" y1="418" x2="800" y2="418" stroke="#ffc800" strokeWidth="4" />
          </svg>
          <ul className="p02__bubbles">
            {BUBBLES.map((b) => (
              <li key={b.pos} className={`bubble bubble--${b.pos}`}>
                {b.text}
              </li>
            ))}
          </ul>
          <p className="p02__center">
            <span className="p02__surtout">Et surtout</span>
            <span className="p02__devenir">devenir</span>
            <em>pleinement soi.</em>
          </p>
        </div>

        <p className="p02__closing">
          <strong>Parce que la langue est la première des solidarités :</strong>
          <em>celle qui ouvre toutes les autres.</em>
        </p>
      </div>
    </Page>
  );
}
