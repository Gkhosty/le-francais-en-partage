/** Écrans de connexion : installation, identifiant + mot de passe, double authentification, mot de passe provisoire. */
import { useState, type FormEvent, type ReactNode } from 'react';
import { api, errorMessage } from '../lib/api';
import { useSession } from '../lib/session';
import { Alert, Field } from '../components/ui';
import { TotpEnrollment } from '../components/TotpEnrollment';
import { Icon } from '../components/Icon';

export const PASSWORD_RULE =
  'Au moins 14 caractères, ou au moins 12 avec une majuscule, une minuscule, un chiffre et un caractère spécial.';

function AuthShell({ title, intro, children, wide = false }: { title: string; intro?: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <main className="auth">
      <div className={`auth__panel ${wide ? 'auth__panel--wide' : ''}`}>
        <div className="auth__brand">
          <span className="sidebar__logo" aria-hidden="true">
            FP
          </span>
          <span>
            <strong>Le français en partage</strong>
            <span>Administration</span>
          </span>
        </div>
        <h1 className="auth__title">{title}</h1>
        {intro && <div className="auth__intro">{intro}</div>}
        {children}
      </div>
    </main>
  );
}

function useSubmit(action: () => Promise<void>) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, submit };
}

export function LoginPage() {
  const { refresh } = useSession();
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const { busy, error, submit } = useSubmit(async () => {
    await api('/auth/login', { method: 'POST', body: { login, password } });
    setPassword('');
    await refresh();
  });

  return (
    <AuthShell title="Connexion">
      <form className="form" onSubmit={submit} noValidate>
        {error && <Alert tone="error">{error}</Alert>}
        <Field label="Identifiant">
          <input className="input" name="username" autoComplete="username" required value={login} onChange={(e) => setLogin(e.target.value)} autoFocus />
        </Field>
        <Field label="Mot de passe">
          <input
            className="input"
            type="password"
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        <button className="btn btn--primary btn--block" disabled={busy || !login || !password}>
          {busy ? 'Connexion…' : 'Se connecter'}
        </button>
        <p className="form__note">
          <Icon name="lock" /> Mot de passe oublié : demandez à un administrateur de le réinitialiser.
        </p>
      </form>
    </AuthShell>
  );
}

export function SetupPage() {
  const { refresh } = useSession();
  const [form, setForm] = useState({ setupToken: '', login: '', displayName: '', password: '', confirm: '' });
  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value });
  const { busy, error, submit } = useSubmit(async () => {
    if (form.password !== form.confirm) throw new Error('Les deux mots de passe ne sont pas identiques.');
    const { confirm: _confirm, ...body } = form;
    await api('/setup', { method: 'POST', body });
    await api('/auth/login', { method: 'POST', body: { login: form.login, password: form.password } });
    await refresh();
  });

  return (
    <AuthShell
      title="Installation"
      intro={
        <p>
          Aucun compte n'existe encore. Créez le premier administrateur avec le code d'installation enregistré dans Cloudflare
          (secret <code>ADMIN_SETUP_TOKEN</code>). Cette page disparaît dès que le compte est créé.
        </p>
      }
    >
      <form className="form" onSubmit={submit} noValidate>
        {error && <Alert tone="error">{error}</Alert>}
        <Field label="Code d'installation">
          <input className="input" type="password" autoComplete="off" value={form.setupToken} onChange={update('setupToken')} required />
        </Field>
        <Field label="Identifiant" hint="3 à 64 caractères : lettres minuscules, chiffres, « . », « _ », « @ », « - ».">
          <input className="input" autoComplete="username" value={form.login} onChange={update('login')} required />
        </Field>
        <Field label="Nom affiché">
          <input className="input" autoComplete="name" value={form.displayName} onChange={update('displayName')} required />
        </Field>
        <Field label="Mot de passe" hint={PASSWORD_RULE}>
          <input className="input" type="password" autoComplete="new-password" value={form.password} onChange={update('password')} required />
        </Field>
        <Field label="Confirmation du mot de passe">
          <input className="input" type="password" autoComplete="new-password" value={form.confirm} onChange={update('confirm')} required />
        </Field>
        <button className="btn btn--primary btn--block" disabled={busy}>
          {busy ? 'Création…' : 'Créer le compte administrateur'}
        </button>
      </form>
    </AuthShell>
  );
}

export function MfaPage() {
  const { refresh, logout } = useSession();
  const [code, setCode] = useState('');
  const [recovery, setRecovery] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const { busy, error, submit } = useSubmit(async () => {
    const result = await api<{ recoveryCodesLeft?: number }>('/auth/mfa', { method: 'POST', body: { code } });
    if (typeof result.recoveryCodesLeft === 'number') {
      setLeft(result.recoveryCodesLeft);
      return;
    }
    await refresh();
  });

  if (left !== null) {
    return (
      <AuthShell title="Code de secours utilisé">
        <Alert tone={left <= 3 ? 'warning' : 'info'}>
          Il vous reste {left} code{left > 1 ? 's' : ''} de secours. Régénérez-les depuis « Mon compte » si nécessaire.
        </Alert>
        <button className="btn btn--primary btn--block" onClick={() => void refresh()}>
          Continuer
        </button>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Double authentification"
      intro={<p>{recovery ? 'Saisissez un de vos codes de secours (format XXXXX-XXXXX).' : "Saisissez le code à 6 chiffres affiché par votre application d'authentification."}</p>}
    >
      <form className="form" onSubmit={submit} noValidate>
        {error && <Alert tone="error">{error}</Alert>}
        <Field label={recovery ? 'Code de secours' : 'Code'}>
          <input
            className="input input--code"
            inputMode={recovery ? 'text' : 'numeric'}
            autoComplete="one-time-code"
            maxLength={recovery ? 11 : 6}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            autoFocus
          />
        </Field>
        <button className="btn btn--primary btn--block" disabled={busy || !code}>
          {busy ? 'Vérification…' : 'Valider'}
        </button>
        <div className="form__links">
          <button
            type="button"
            className="link"
            onClick={() => {
              setRecovery(!recovery);
              setCode('');
            }}
          >
            {recovery ? "Utiliser l'application" : 'Utiliser un code de secours'}
          </button>
          <button type="button" className="link" onClick={() => void logout()}>
            Annuler
          </button>
        </div>
      </form>
    </AuthShell>
  );
}

export function ChangePasswordForm({ onDone, submitLabel = 'Changer le mot de passe' }: { onDone(): void | Promise<void>; submitLabel?: string }) {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [done, setDone] = useState(false);
  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value });
  const { busy, error, submit } = useSubmit(async () => {
    if (form.newPassword !== form.confirm) throw new Error('Les deux nouveaux mots de passe ne sont pas identiques.');
    await api('/auth/password', { method: 'POST', body: { currentPassword: form.currentPassword, newPassword: form.newPassword } });
    setForm({ currentPassword: '', newPassword: '', confirm: '' });
    setDone(true);
    await onDone();
  });
  return (
    <form className="form" onSubmit={submit} noValidate>
      {error && <Alert tone="error">{error}</Alert>}
      {done && <Alert tone="success">Mot de passe modifié. Vos autres sessions ont été fermées.</Alert>}
      <Field label="Mot de passe actuel">
        <input className="input" type="password" autoComplete="current-password" value={form.currentPassword} onChange={update('currentPassword')} required />
      </Field>
      <Field label="Nouveau mot de passe" hint={PASSWORD_RULE}>
        <input className="input" type="password" autoComplete="new-password" value={form.newPassword} onChange={update('newPassword')} required />
      </Field>
      <Field label="Confirmation">
        <input className="input" type="password" autoComplete="new-password" value={form.confirm} onChange={update('confirm')} required />
      </Field>
      <button className="btn btn--primary" disabled={busy || !form.currentPassword || !form.newPassword}>
        {busy ? 'Enregistrement…' : submitLabel}
      </button>
    </form>
  );
}

export function ForcePasswordPage() {
  const { refresh, logout } = useSession();
  return (
    <AuthShell title="Nouveau mot de passe" intro={<p>Votre mot de passe est provisoire. Choisissez votre mot de passe personnel pour continuer.</p>}>
      <ChangePasswordForm onDone={refresh} submitLabel="Enregistrer et continuer" />
      <div className="form__links">
        <button type="button" className="link" onClick={() => void logout()}>
          Se déconnecter
        </button>
      </div>
    </AuthShell>
  );
}

export function EnrollPage() {
  const { refresh, logout } = useSession();
  return (
    <AuthShell
      wide
      title="Activer la double authentification"
      intro={<p>La double authentification est obligatoire pour les administrateurs. Elle protège l'accès même si votre mot de passe est découvert.</p>}
    >
      <TotpEnrollment onFinished={refresh} />
      <div className="form__links">
        <button type="button" className="link" onClick={() => void logout()}>
          Se déconnecter
        </button>
      </div>
    </AuthShell>
  );
}
