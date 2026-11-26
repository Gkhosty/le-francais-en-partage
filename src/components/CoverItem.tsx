import type { ReactNode } from 'react';
import { Cover } from './Cover';
import { DocActions } from './DocActions';

interface Props {
  docId: string;
  label: ReactNode;
  name: ReactNode;
  children?: ReactNode;
  layout?: 'side' | 'below';
  size?: 'lg' | 'md' | 'sm';
}

/** Une couverture et son intitulé (« CAHIER 1 / Trimestre 1 »), avec les actions sur le PDF. */
export function CoverItem({ docId, label, name, children, layout = 'side', size = 'lg' }: Props) {
  return (
    <div className={`cover-item cover-item--${layout} cover-item--${size}`}>
      <Cover docId={docId} />
      <div className="cover-item__text">
        <p className="cover-item__label">{label}</p>
        <h3 className="cover-item__name">{name}</h3>
        {children}
        <DocActions docId={docId} />
      </div>
    </div>
  );
}
