import type { ReactNode } from 'react';

/** Les deux colonnes « Pour qui ? » / « Ce que l'on y trouve ». */
export function ForWhom({
  forWhom,
  content,
  labels = ['Pour qui ?', "Ce que l'on y trouve"],
}: {
  forWhom: ReactNode;
  content?: ReactNode;
  labels?: [string, string?];
}) {
  return (
    <section className="for-whom wrap">
      <div>
        <h2 className="eyebrow eyebrow--orange">{labels[0]}</h2>
        <p>{forWhom}</p>
      </div>
      {content !== undefined && (
        <div>
          <h2 className="eyebrow eyebrow--orange">{labels[1]}</h2>
          <p>{content}</p>
        </div>
      )}
    </section>
  );
}

/** Encadré « Bon à savoir » en bas de page : filet coloré à gauche, fond crème. */
export function Note({ children, accent = 'yellow', lead = 'Bon à savoir.' }: { children: ReactNode; accent?: 'yellow' | 'orange'; lead?: string | null }) {
  return (
    <aside className={`note note--${accent} wrap-inner`}>
      <p>
        {lead && <strong>{lead} </strong>}
        {children}
      </p>
    </aside>
  );
}

/** Encadré « BON À SAVOIR » placé dans la grille des cahiers (pages 7, 13, 15). */
export function NoteBox({ children, accent = 'yellow', title = 'Bon à savoir' }: { children: ReactNode; accent?: 'yellow' | 'orange'; title?: string }) {
  return (
    <aside className={`note-box note-box--${accent}`}>
      <p className="eyebrow eyebrow--orange">{title}</p>
      <p>{children}</p>
    </aside>
  );
}

export function Tags({ items, tone = 'cream' }: { items: string[]; tone?: 'cream' | 'blue' | 'rose' | 'teal' }) {
  return (
    <ul className={`tags tags--${tone}`}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
