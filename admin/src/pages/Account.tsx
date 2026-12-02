import { useState, type FormEvent } from 'react';
import { api, errorMessage } from '../lib/api';
import { formatDateTime, ROLE_LABELS } from '../lib/format';
import { useSession } from '../lib/session';
import { Alert, Badge, Card, Field, PageHeader, SecretBox } from '../components/ui';
import { TotpEnrollment } from '../components/TotpEnrollment';
import { ChangePasswordForm } from './auth';

function PasswordAction({ label, onSubmit, tone = 'secondary' }: { label: string; onSubmit(password: string): Promise<void>; tone?: 'secondary' | 'danger' }) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!open) {
    return (
      <button type="button" className={`btn btn--${tone === 'danger' ? 'ghost-danger' : 'secondary'}`} onClick={() => setOpen(true)}>
        {label}
      </button>
    );
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSubmit(password);
      setOpen(false);
      setPassword('');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      {error && <Alert tone="error">{error}</Alert>}
      <Field label="Confirmez avec votre mot de passe">
        <input className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
      </Field>
      <div className="row">
        <button className={`btn btn--${tone === 'danger' ? 'danger' : 'primary'}`} disabled={busy || !password}>
          {label}
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => setOpen(false)}>
          Annuler
        </button>
      </div>
    </form>
  );
}

export function AccountPage() {
  const { state, refresh } = useSession();
  const [codes, setCodes] = useState<string[] | null>(null);
  const [enrolling, setEnrolling] = useState(false);
  if (state.status !== 'authenticated') return null;
  const { user, recoveryCodesLeft } = state.me;

  return (
    <>
      <PageHeader title="Mon compte" />
      <div className="grid grid--two">
        <Card title="Profil">
          <ul className="kv">
            <li>
              <span>Nom affiché</span>
              <strong>{user.displayName}</strong>
            </li>
            <li>
              <span>Identifiant</span>
              <strong>{user.login}</strong>
            </li>
            <li>
              <span>Rôle</span>
              <strong>{ROLE_LABELS[user.role]}</strong>
            </li>
            <li>
              <span>Dernière connexion</span>
              <strong>{formatDateTime(user.lastLoginAt)}</strong>
            </li>
          </ul>
        </Card>

        <Card title="Double authentification">
          {user.totpEnabled ? (
            <div className="form">
              <p>
                <Badge tone="success">Active</Badge> · {recoveryCodesLeft ?? 0} code{(recoveryCodesLeft ?? 0) > 1 ? 's' : ''} de secours restant
                {(recoveryCodesLeft ?? 0) > 1 ? 's' : ''}
              </p>
              {codes && <SecretBox title="Nouveaux codes de secours (les anciens ne fonctionnent plus) :" lines={codes} filename="codes-de-secours-admin.txt" onClose={() => setCodes(null)} />}
              <PasswordAction
                label="Régénérer les codes de secours"
                onSubmit={async (password) => {
                  const result = await api<{ recoveryCodes: string[] }>('/auth/totp/recovery', { method: 'POST', body: { password } });
                  setCodes(result.recoveryCodes);
                  await refresh();
                }}
              />
              {user.role !== 'admin' && (
                <PasswordAction
                  tone="danger"
                  label="Désactiver la double authentification"
                  onSubmit={async (password) => {
                    await api('/auth/totp/disable', { method: 'POST', body: { password } });
                    await refresh();
                  }}
                />
              )}
            </div>
          ) : enrolling ? (
            <TotpEnrollment
              onFinished={async () => {
                setEnrolling(false);
                await refresh();
              }}
            />
          ) : (
            <div className="form">
              <p>
                <Badge>Inactive</Badge> Recommandée pour tous les comptes.
              </p>
              <button className="btn btn--primary" onClick={() => setEnrolling(true)}>
                Activer
              </button>
            </div>
          )}
        </Card>
      </div>

      <Card title="Changer de mot de passe">
        <ChangePasswordForm onDone={refresh} />
      </Card>
    </>
  );
}
