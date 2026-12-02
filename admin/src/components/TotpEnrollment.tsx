import { useState, type FormEvent } from 'react';
import qrcode from 'qrcode-generator';
import { api, errorMessage } from '../lib/api';
import { Alert, Field, SecretBox } from './ui';

function qrDataUrl(text: string): string {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  return qr.createDataURL(5, 2);
}

/** Activation TOTP en trois temps : secret + QR code, vérification d'un code, affichage des codes de secours. */
export function TotpEnrollment({ onFinished }: { onFinished(): void | Promise<void> }) {
  const [setup, setSetup] = useState<{ secret: string; uri: string } | null>(null);
  const [code, setCode] = useState('');
  const [codes, setCodes] = useState<string[] | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const start = async () => {
    setBusy(true);
    setError('');
    try {
      setSetup(await api<{ secret: string; uri: string }>('/auth/totp/setup', { method: 'POST', body: {} }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const enable = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await api<{ recoveryCodes: string[] }>('/auth/totp/enable', { method: 'POST', body: { code: code.trim() } });
      setCodes(result.recoveryCodes);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (codes) {
    return (
      <div className="form">
        <Alert tone="success">Double authentification activée.</Alert>
        <SecretBox
          title="Codes de secours : chacun permet une seule connexion si vous n'avez plus votre téléphone."
          lines={codes}
          filename="codes-de-secours-admin.txt"
        />
        <label className="checkbox">
          <input type="checkbox" checked={saved} onChange={(e) => setSaved(e.target.checked)} />
          J'ai conservé mes codes de secours en lieu sûr.
        </label>
        <button className="btn btn--primary" disabled={!saved} onClick={() => void onFinished()}>
          Continuer
        </button>
      </div>
    );
  }

  if (!setup) {
    return (
      <div className="form">
        {error && <Alert tone="error">{error}</Alert>}
        <ol className="steps">
          <li>Installez une application d'authentification sur votre téléphone (Google Authenticator, Microsoft Authenticator, FreeOTP…).</li>
          <li>Scannez le QR code qui va s'afficher.</li>
          <li>Saisissez le code à 6 chiffres proposé par l'application.</li>
        </ol>
        <button className="btn btn--primary" disabled={busy} onClick={() => void start()}>
          {busy ? 'Préparation…' : 'Commencer'}
        </button>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={enable} noValidate>
      {error && <Alert tone="error">{error}</Alert>}
      <div className="totp">
        <img className="totp__qr" src={qrDataUrl(setup.uri)} alt="QR code à scanner avec l'application d'authentification" width="220" height="220" />
        <div>
          <p>Impossible de scanner ? Saisissez cette clé dans l'application :</p>
          <code className="totp__secret">{setup.secret.match(/.{1,4}/g)?.join(' ')}</code>
        </div>
      </div>
      <Field label="Code à 6 chiffres">
        <input
          className="input input--code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          autoFocus
        />
      </Field>
      <button className="btn btn--primary" disabled={busy || code.trim().length !== 6}>
        {busy ? 'Vérification…' : 'Activer'}
      </button>
    </form>
  );
}
