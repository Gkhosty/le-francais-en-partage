/** Session courante : compte, étape de connexion et permissions. */
import { permissionsOf, publicUser } from '../../_lib/auth';
import { json } from '../../_lib/http';
import { remainingRecoveryCodes } from '../../_lib/mfa';
import type { PagesFunction } from '../../_lib/types';

export const onRequestGet: PagesFunction = async ({ env, data }) => {
  const auth = data.auth;
  if (!auth) return json({ authenticated: false });
  const full = auth.stage === 'full';
  return json({
    authenticated: true,
    stage: auth.stage,
    user: publicUser(auth.user),
    permissions: full ? permissionsOf(auth.user.role) : [],
    recoveryCodesLeft: full && auth.user.totp_secret ? await remainingRecoveryCodes(env.DB, auth.user.id) : null,
  });
};
