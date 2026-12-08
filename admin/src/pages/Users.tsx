import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api, errorMessage, type AdminUser, type Role } from '../lib/api';
import { formatDateTime, ROLE_DESCRIPTIONS, ROLE_LABELS } from '../lib/format';
import { useSession } from '../lib/session';
import { Alert, Badge, Card, ConfirmButton, Field, PageHeader, SecretBox, Spinner } from '../components/ui';

const ROLES: Role[] = ['admin', 'editeur', 'lecteur'];

interface Secret {
  title: string;
  lines: string[];
}

function CreateUserForm({ onCreated }: { onCreated(user: AdminUser, password: string): void }) {
  const [form, setForm] = useState({ login: '', displayName: '', role: 'lecteur' as Role });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await api<{ user: AdminUser; temporaryPassword: string }>('/users', { method: 'POST', body: form });
      setForm({ login: '', displayName: '', role: 'lecteur' });
      onCreated(result.user, result.temporaryPassword);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="form form--grid" onSubmit={submit} noValidate>
      {error && <Alert tone="error">{error}</Alert>}
      <Field label="Identifiant" hint="Lettres minuscules, chiffres, « . », « _ », « @ », « - ».">
        <input className="input" value={form.login} onChange={(e) => setForm({ ...form, login: e.target.value })} required autoComplete="off" />
      </Field>
      <Field label="Nom affiché">
        <input className="input" value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} required autoComplete="off" />
      </Field>
      <Field label="Rôle" hint={ROLE_DESCRIPTIONS[form.role]}>
        <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
          {ROLES.map((role) => (
            <option key={role} value={role}>
              {ROLE_LABELS[role]}
            </option>
          ))}
        </select>
      </Field>
      <div>
        <button className="btn btn--primary" disabled={busy || !form.login || !form.displayName}>
          {busy ? 'Création…' : 'Créer le compte'}
        </button>
      </div>
    </form>
  );
}

export function UsersPage() {
  const { state } = useSession();
  const selfId = state.status === 'authenticated' ? state.me.user.id : 0;
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [secret, setSecret] = useState<Secret | null>(null);
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    try {
      setUsers((await api<{ users: AdminUser[] }>('/users')).users);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const run = async (action: () => Promise<void>, success: string) => {
    setError('');
    setNotice('');
    try {
      await action();
      setNotice(success);
      await load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const update = (user: AdminUser, body: Record<string, unknown>, success: string) =>
    run(async () => {
      await api(`/users/${user.id}`, { method: 'PATCH', body });
    }, success);

  return (
    <>
      <PageHeader
        title="Utilisateurs et accès"
        description="Comptes de l'administration et rôles. Les changements de rôle et les désactivations ferment immédiatement les sessions du compte."
        actions={
          <button className="btn btn--primary" onClick={() => setCreating(!creating)} aria-expanded={creating}>
            {creating ? 'Fermer' : 'Nouveau compte'}
          </button>
        }
      />

      {creating && (
        <Card title="Nouveau compte">
          <CreateUserForm
            onCreated={(user, password) => {
              setCreating(false);
              setSecret({ title: `Mot de passe provisoire de ${user.login}, à transmettre hors du site (il devra le changer à sa première connexion) :`, lines: [password] });
              void load();
            }}
          />
        </Card>
      )}

      {secret && <SecretBox title={secret.title} lines={secret.lines} onClose={() => setSecret(null)} />}
      {error && <Alert tone="error">{error}</Alert>}
      {notice && <Alert tone="success">{notice}</Alert>}

      <Card title="Rôles">
        <ul className="kv">
          {ROLES.map((role) => (
            <li key={role}>
              <span>{ROLE_LABELS[role]}</span>
              <span className="muted">{ROLE_DESCRIPTIONS[role]}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        {!users ? (
          <Spinner />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Compte</th>
                  <th scope="col">Rôle</th>
                  <th scope="col">État</th>
                  <th scope="col">Dernière connexion</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const self = user.id === selfId;
                  return (
                    <tr key={user.id} className={user.active ? '' : 'row--inactive'}>
                      <td>
                        <strong>{user.displayName}</strong>
                        <span className="cell-sub">
                          {user.login}
                          {self && ' (vous)'}
                        </span>
                      </td>
                      <td>
                        <select
                          className="input input--small"
                          aria-label={`Rôle de ${user.login}`}
                          value={user.role}
                          disabled={self}
                          onChange={(e) => void update(user, { role: e.target.value }, `Rôle de ${user.login} modifié.`)}
                        >
                          {ROLES.map((role) => (
                            <option key={role} value={role}>
                              {ROLE_LABELS[role]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <div className="badges">
                          {user.active ? <Badge tone="success">Actif</Badge> : <Badge tone="danger">Désactivé</Badge>}
                          {user.totpEnabled ? <Badge tone="info">2FA</Badge> : <Badge>Sans 2FA</Badge>}
                          {user.mustChangePassword && <Badge tone="warning">Mot de passe provisoire</Badge>}
                        </div>
                      </td>
                      <td className="nowrap">{formatDateTime(user.lastLoginAt)}</td>
                      <td>
                        {self ? (
                          <span className="muted">Voir « Mon compte »</span>
                        ) : (
                          <div className="actions">
                            <ConfirmButton
                              tone="secondary"
                              confirmLabel={user.active ? 'Désactiver' : 'Réactiver'}
                              onConfirm={() => update(user, { active: !user.active }, `Compte ${user.login} ${user.active ? 'désactivé' : 'réactivé'}.`)}
                            >
                              {user.active ? 'Désactiver' : 'Réactiver'}
                            </ConfirmButton>
                            <ConfirmButton
                              tone="secondary"
                              confirmLabel="Réinitialiser"
                              onConfirm={() =>
                                run(async () => {
                                  const result = await api<{ temporaryPassword: string }>(`/users/${user.id}/reset-password`, { method: 'POST', body: {} });
                                  setSecret({ title: `Nouveau mot de passe provisoire de ${user.login} :`, lines: [result.temporaryPassword] });
                                }, `Mot de passe de ${user.login} réinitialisé.`)
                              }
                            >
                              Mot de passe
                            </ConfirmButton>
                            {user.totpEnabled && (
                              <ConfirmButton
                                tone="secondary"
                                confirmLabel="Réinitialiser la 2FA"
                                onConfirm={() =>
                                  run(async () => {
                                    await api(`/users/${user.id}/reset-totp`, { method: 'POST', body: {} });
                                  }, `Double authentification de ${user.login} réinitialisée.`)
                                }
                              >
                                2FA
                              </ConfirmButton>
                            )}
                            <ConfirmButton
                              confirmLabel="Supprimer définitivement"
                              onConfirm={() =>
                                run(async () => {
                                  await api(`/users/${user.id}`, { method: 'DELETE' });
                                }, `Compte ${user.login} supprimé.`)
                              }
                            >
                              Supprimer
                            </ConfirmButton>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
