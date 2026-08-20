import {
  ADMIN_ROLE,
  DEFAULT_ADMIN,
  DEFAULT_ADMIN_SESSION,
  SESSION_STORAGE_KEY,
  USER_ROLE,
} from '../constants';
import { getUsers } from './storage';

const VALID_ROLES = new Set([ADMIN_ROLE, USER_ROLE]);

/**
 * Safely obtains browser localStorage.
 *
 * @returns {Storage|null} Storage instance, or null when unavailable.
 */
function getLocalStorage() {
  try {
    if (
      typeof window === 'undefined' ||
      typeof window.localStorage === 'undefined'
    ) {
      return null;
    }

    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * Checks whether a value is a non-array object.
 *
 * @param {unknown} value Candidate value.
 * @returns {boolean} Whether the value is a record-like object.
 */
function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Returns a trimmed, non-empty string or null.
 *
 * @param {unknown} value Candidate value.
 * @returns {string|null} Normalized string.
 */
function normalizeRequiredString(value) {
  if (typeof value !== 'string') {
    return null;
  }

  const normalized = value.trim();
  return normalized.length > 0 ? normalized : null;
}

/**
 * Validates and projects a value to the password-free session shape.
 *
 * @param {unknown} value Candidate session.
 * @returns {object|null} Normalized session, or null when invalid.
 */
function normalizeSession(value) {
  if (!isRecord(value)) {
    return null;
  }

  const userId = normalizeRequiredString(value.userId);
  const username = normalizeRequiredString(value.username);
  const displayName = normalizeRequiredString(value.displayName);

  if (
    userId === null ||
    username === null ||
    displayName === null ||
    typeof value.role !== 'string' ||
    !VALID_ROLES.has(value.role)
  ) {
    return null;
  }

  return {
    userId,
    username,
    displayName,
    role: value.role,
  };
}

/**
 * Reads and validates the current local session.
 *
 * @returns {object|null} Password-free session, or null when unavailable or invalid.
 */
export function getSession() {
  const storage = getLocalStorage();

  if (storage === null) {
    return null;
  }

  try {
    const serializedSession = storage.getItem(SESSION_STORAGE_KEY);

    if (serializedSession === null) {
      return null;
    }

    return normalizeSession(JSON.parse(serializedSession));
  } catch {
    return null;
  }
}

/**
 * Persists a validated, password-free session.
 *
 * @param {unknown} session Session to persist.
 * @returns {boolean} Whether serialization and storage succeeded.
 */
export function setSession(session) {
  const normalizedSession = normalizeSession(session);

  if (normalizedSession === null) {
    return false;
  }

  const storage = getLocalStorage();

  if (storage === null) {
    return false;
  }

  try {
    storage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify(normalizedSession),
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Removes the current local session.
 *
 * @returns {boolean} Whether the session was removed successfully.
 */
export function clearSession() {
  const storage = getLocalStorage();

  if (storage === null) {
    return false;
  }

  try {
    storage.removeItem(SESSION_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

/**
 * Checks mock credentials against the permanent Admin and local users.
 *
 * @param {unknown} username Submitted username.
 * @param {unknown} password Submitted password.
 * @returns {object|null} Password-free session for valid credentials.
 */
export function authenticate(username, password) {
  const normalizedUsername = normalizeRequiredString(username);

  if (normalizedUsername === null || typeof password !== 'string') {
    return null;
  }

  if (
    normalizedUsername === DEFAULT_ADMIN.username &&
    password === DEFAULT_ADMIN.password
  ) {
    return { ...DEFAULT_ADMIN_SESSION };
  }

  const usernameForComparison = normalizedUsername.toLowerCase();
  const account = getUsers().find(
    (user) =>
      user.username.toLowerCase() === usernameForComparison &&
      user.password === password,
  );

  if (!account) {
    return null;
  }

  return {
    userId: account.id,
    username: account.username,
    displayName: account.displayName,
    role: account.role,
  };
}

/**
 * Checks whether a session has the Admin role.
 *
 * @param {unknown} session Candidate session.
 * @returns {boolean} Whether the session belongs to an Admin.
 */
export function isAdmin(session) {
  return isRecord(session) && session.role === ADMIN_ROLE;
}

/**
 * Checks whether a session may edit or delete a post.
 *
 * Admins may manage every valid post object. Users may manage only posts whose
 * author ID matches their session user ID.
 *
 * @param {unknown} session Candidate session.
 * @param {unknown} post Candidate post.
 * @returns {boolean} Whether the session may manage the post.
 */
export function canManagePost(session, post) {
  if (!isRecord(session) || !isRecord(post)) {
    return false;
  }

  if (
    typeof session.role !== 'string' ||
    !VALID_ROLES.has(session.role)
  ) {
    return false;
  }

  if (isAdmin(session)) {
    return true;
  }

  const userId = normalizeRequiredString(session.userId);
  const authorId = normalizeRequiredString(post.authorId);

  return userId !== null && authorId !== null && userId === authorId;
}