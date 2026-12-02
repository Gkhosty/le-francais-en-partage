import { useState, type ReactNode } from 'react';

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        {description && <p className="page-header__desc">{description}</p>}
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </header>
  );
}

export function Card({ title, children, footer, className = '' }: { title?: ReactNode; children: ReactNode; footer?: ReactNode; className?: string }) {
  return (
    <section className={`card ${className}`}>
      {title && <h2 className="card__title">{title}</h2>}
      <div className="card__body">{children}</div>
      {footer && <div className="card__footer">{footer}</div>}
    </section>
  );
}

export function Alert({ tone = 'info', children }: { tone?: 'info' | 'error' | 'success' | 'warning'; children: ReactNode }) {
  return (
    <div className={`alert alert--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <div className="stat">
      <span className="stat__label">{label}</span>
      <strong className="stat__value">{value}</strong>
      {hint && <span className="stat__hint">{hint}</span>}
    </div>
  );
}

export function Badge({ tone = 'neutral', children }: { tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info'; children: ReactNode }) {
  return <span className={`badge badge--${tone}`}>{children}</span>;
}

export function Spinner({ label = 'Chargement…' }: { label?: string }) {
  return (
    <div className="spinner" role="status">
      <span className="spinner__dot" aria-hidden="true" />
      {label}
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      {children}
      {hint && <span className="field__hint">{hint}</span>}
    </label>
  );
}

/** Bouton d'action sensible : demande une confirmation explicite dans la page (pas de boîte de dialogue du navigateur). */
export function ConfirmButton({
  children,
  confirmLabel = 'Confirmer',
  onConfirm,
  tone = 'danger',
  disabled,
}: {
  children: ReactNode;
  confirmLabel?: string;
  onConfirm(): void | Promise<void>;
  tone?: 'danger' | 'secondary';
  disabled?: boolean;
}) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!asking) {
    return (
      <button type="button" className={`btn btn--small btn--${tone === 'danger' ? 'ghost-danger' : 'secondary'}`} disabled={disabled} onClick={() => setAsking(true)}>
        {children}
      </button>
    );
  }
  return (
    <span className="confirm">
      <button
        type="button"
        className={`btn btn--small btn--${tone === 'danger' ? 'danger' : 'primary'}`}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            await onConfirm();
          } finally {
            setBusy(false);
            setAsking(false);
          }
        }}
      >
        {confirmLabel}
      </button>
      <button type="button" className="btn btn--small btn--ghost" onClick={() => setAsking(false)}>
        Annuler
      </button>
    </span>
  );
}

/** Secret affiché une seule fois (mot de passe provisoire, codes de secours), avec copie. */
export function SecretBox({ title, lines, onClose, filename }: { title: string; lines: string[]; onClose?(): void; filename?: string }) {
  const [copied, setCopied] = useState(false);
  const text = lines.join('\n');
  return (
    <div className="secret-box" role="status">
      <p className="secret-box__title">{title}</p>
      <pre className="secret-box__value">{text}</pre>
      <p className="secret-box__warning">Ces informations ne seront plus affichées. Conservez-les en lieu sûr.</p>
      <div className="secret-box__actions">
        <button
          type="button"
          className="btn btn--small btn--secondary"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text);
              setCopied(true);
            } catch {
              setCopied(false);
            }
          }}
        >
          {copied ? 'Copié' : 'Copier'}
        </button>
        {filename && (
          <a className="btn btn--small btn--secondary" download={filename} href={`data:text/plain;charset=utf-8,${encodeURIComponent(text + '\n')}`}>
            Télécharger
          </a>
        )}
        {onClose && (
          <button type="button" className="btn btn--small btn--ghost" onClick={onClose}>
            Fermer
          </button>
        )}
      </div>
    </div>
  );
}

export function Planned({ lot, children }: { lot: string; children: ReactNode }) {
  return (
    <div className="planned">
      <Badge tone="info">Prévu au {lot}</Badge>
      <div>{children}</div>
    </div>
  );
}
