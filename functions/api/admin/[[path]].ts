/** Toute adresse /api/admin/* inconnue renvoie une erreur JSON (et jamais la page du site public). */
import { json } from '../_lib/http';
import type { PagesFunction } from '../_lib/types';

export const onRequest: PagesFunction = () => json({ error: 'not_found', message: 'Adresse inconnue.' }, { status: 404 });
