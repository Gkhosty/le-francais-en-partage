import { useEffect } from 'react';

const SITE = 'Le français en partage · Emmaüs Solidarité Compétences';

export function usePageTitle(title?: string): void {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE}` : SITE;
  }, [title]);
}
