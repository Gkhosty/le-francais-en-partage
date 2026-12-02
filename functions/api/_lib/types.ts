/** Types minimaux de l'environnement Cloudflare Pages Functions (sans dépendance externe). */

export interface D1Result<T = unknown> {
  results: T[];
  success: boolean;
  meta: { changes: number; last_row_id: number };
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  run(): Promise<D1Result>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<D1Result[]>;
}

export interface Env {
  DB: D1Database;
  ASSETS: { fetch(input: Request | string | URL, init?: RequestInit): Promise<Response> };
  /** Secret mélangé à chaque mot de passe avant hachage (jamais stocké en base). */
  PASSWORD_PEPPER?: string;
  /** Code à usage unique pour créer le premier compte administrateur. */
  ADMIN_SETUP_TOKEN?: string;
  /** Jeton GitHub (fine-grained, ce dépôt seulement : Contents en écriture, Actions en lecture) pour publier les PDF. */
  GITHUB_CONTENT_TOKEN?: string;
  /** Dépôt « propriétaire/nom » où publier. */
  GITHUB_REPO?: string;
  /** Branche publiée (par défaut main, c'est-à-dire la production). */
  GITHUB_BRANCH?: string;
  /** Adresse de l'API GitHub (tests locaux uniquement). */
  GITHUB_API_URL?: string;
}

export type Role = 'admin' | 'editeur' | 'lecteur';

export interface UserRow {
  id: number;
  login: string;
  display_name: string;
  role: Role;
  active: number;
  password_hash: string;
  must_change_password: number;
  totp_secret: string | null;
  totp_pending_secret: string | null;
  totp_last_counter: number;
  created_at: number;
  updated_at: number;
  last_login_at: number | null;
}

/** Étape de la session : seule « full » donne accès aux modules. */
export type Stage = 'password' | 'mfa' | 'enroll' | 'full';

export interface AuthContext {
  user: UserRow;
  sessionId: string;
  stage: Stage;
}

export interface Data extends Record<string, unknown> {
  auth?: AuthContext;
}

export interface EventContext<P extends string = string> {
  request: Request;
  env: Env;
  params: Record<P, string | string[]>;
  data: Data;
  next(input?: Request | string, init?: RequestInit): Promise<Response>;
  waitUntil(promise: Promise<unknown>): void;
}

export type PagesFunction<P extends string = string> = (context: EventContext<P>) => Response | Promise<Response>;
