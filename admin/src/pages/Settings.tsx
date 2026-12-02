import { useEffect, useState, type FormEvent } from 'react';
import { api, errorMessage } from '../lib/api';
import { Alert, Card, Field, PageHeader, Spinner } from '../components/ui';

interface SettingsData {
  activityRetentionMonths: number;
  security: { passwordHashing: string; idleTimeoutMinutes: number; absoluteTimeoutHours: number; setupTokenConfigured: boolean };
}

export function SettingsPage() {
  const [data, setData] = useState<SettingsData | null>(null);
  const [months, setMonths] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<SettingsData>('/settings').then(
      (result) => {
        setData(result);
        setMonths(String(result.activityRetentionMonths));
      },
      (err) => setError(errorMessage(err)),
    );
  }, []);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await api<{ activityRetentionMonths: number }>('/settings', { method: 'PUT', body: { activityRetentionMonths: Number(months) } });
      setMonths(String(result.activityRetentionMonths));
      setNotice('Paramètres enregistrés.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Paramètres" />
      {error && <Alert tone="error">{error}</Alert>}
      {notice && <Alert tone="success">{notice}</Alert>}
      {!data ? (
        !error && <Spinner />
      ) : (
        <div className="grid grid--two">
          <Card title="Conservation des données (RGPD)">
            <form className="form" onSubmit={save}>
              <Field
                label="Durée de conservation de l'historique et des statistiques (mois)"
                hint="Entre 1 et 36 mois. Au-delà, les données sont supprimées automatiquement. 13 mois par défaut."
              >
                <input className="input" type="number" min={1} max={36} step={1} value={months} onChange={(e) => setMonths(e.target.value)} />
              </Field>
              <button className="btn btn--primary" disabled={busy}>
                {busy ? 'Enregistrement…' : 'Enregistrer'}
              </button>
            </form>
          </Card>
          <Card title="Sécurité (lecture seule)">
            <ul className="kv">
              <li>
                <span>Hachage des mots de passe</span>
                <strong>{data.security.passwordHashing}</strong>
              </li>
              <li>
                <span>Déconnexion après inactivité</span>
                <strong>{data.security.idleTimeoutMinutes} min</strong>
              </li>
              <li>
                <span>Durée maximale d'une session</span>
                <strong>{data.security.absoluteTimeoutHours} h</strong>
              </li>
              <li>
                <span>Blocage après échecs</span>
                <strong>5 échecs : 15 min, puis durée doublée</strong>
              </li>
              <li>
                <span>Double authentification</span>
                <strong>Obligatoire pour les administrateurs</strong>
              </li>
            </ul>
            {data.security.setupTokenConfigured && (
              <Alert tone="warning">
                Le secret <code>ADMIN_SETUP_TOKEN</code> est encore configuré. Il ne sert plus : supprimez-le dans Cloudflare.
              </Alert>
            )}
          </Card>
        </div>
      )}
    </>
  );
}
