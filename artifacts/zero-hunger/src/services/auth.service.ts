import {
  getMe,
  login as apiLogin,
  register as apiRegister,
  setAuthTokenGetter,
  setBaseUrl,
  type LoginBody,
  type RegisterBody,
  type User,
} from "@workspace/api-client-react";
import { STORAGE_KEYS } from "../constants/storage";

setAuthTokenGetter(() => localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN));
setBaseUrl(import.meta.env.VITE_API_BASE_URL ?? null);

export interface AuthSession {
  user: User | null;
  token: string | null;
}

export function loadStoredAuth(): AuthSession {
  const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  const userRaw = localStorage.getItem(STORAGE_KEYS.AUTH_USER);

  return {
    token,
    user: userRaw ? (JSON.parse(userRaw) as User) : null,
  };
}

export function persistAuth(session: AuthSession) {
  if (session.token) {
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, session.token);
  } else {
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
  }

  if (session.user) {
    localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(session.user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
  }
}

export function clearAuth() {
  persistAuth({ token: null, user: null });
}

export async function fetchCurrentUser(token: string) {
  return getMe({ headers: { Authorization: `Bearer ${token}` } });
}

export async function login(data: LoginBody) {
  return apiLogin(data);
}

export async function register(data: RegisterBody) {
  return apiRegister(data);
}