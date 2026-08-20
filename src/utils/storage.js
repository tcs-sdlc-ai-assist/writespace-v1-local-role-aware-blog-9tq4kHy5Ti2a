import {
  ADMIN_ROLE,
  MAX_POSTS,
  MAX_USERS,
  REFERENCE_TIMESTAMP,
  SEED_STORAGE_KEY,
  SEED_VERSION,
  STORAGE_KEYS,
  USER_ROLE,
} from '../constants';

const VALID_ROLES = new Set([ADMIN_ROLE, USER_ROLE]);

const FIXTURE_USER_ID = '8b85f4b2-866c-4d95-a625-4ff05e543001';

const FIXTURE_USERS = Object.freeze([
  Object.freeze({
    id: FIXTURE_USER_ID,
    displayName: 'Synthetic Demo Writer',
    username: 'synthetic_demo_user',
    password: 'demo-only-password',
    role: USER_ROLE,
    createdAt: offsetReferenceDate(-14),
  }),
]);

const FIXTURE_POSTS = Object.freeze([
  Object.freeze({
    id: '8b85f4b2-866c-4d95-a625-4ff05e543101',
    title: 'Welcome to WriteSpace',
    content:
      'This is synthetic demo content. WriteSpace keeps posts and demo accounts in local browser storage so you can explore the experience without a server.',
    createdAt: offsetReferenceDate(-3),
    authorId: 'admin',
    authorName: 'Demo Admin',
    authorRole: ADMIN_ROLE,
  }),
  Object.freeze({
    id: '8b85f4b2-866c-4d95-a625-4ff05e543102',
    title: 'A Quiet Place for Local Notes',
    content:
      'This sample post is intentionally fictional. Create a post, revise it, and see how your writing remains available in this browser.',
    createdAt: offsetReferenceDate(-2),
    authorId: FIXTURE_USER_ID,
    authorName: 'Synthetic Demo Writer',
    authorRole: USER_ROLE,
  }),
  Object.freeze({
    id: '8b85f4b2-866c-4d95-a625-4ff05e543103',
    title: 'Ideas Worth Revisiting',
    content:
      'Small ideas can grow when they have room to breathe. This synthetic fixture demonstrates how the newest stories appear throughout WriteSpace.',
    createdAt: offsetReferenceDate(-1),
    authorId: FIXTURE_USER_ID,
    authorName: 'Synthetic Demo Writer',
    authorRole: USER_ROLE,
  }),
]);

/**
 * Produces a deterministic fixture timestamp relative to the configured
 * reference date.
 *
 * @param {number} dayOffset Number of UTC days from the reference timestamp.
 * @returns {string} ISO timestamp.
 */
function offsetReferenceDate(dayOffset) {
  const millisecondsPerDay = 24 * 60 * 60 * 1000;
  const timestamp =
    Date.parse(REFERENCE_TIMESTAMP) + dayOffset * millisecondsPerDay;

  return new Date(timestamp).toISOString();
}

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
 * Reads a raw localStorage value without exposing storage exceptions.
 *
 * @param {Storage} storage Browser storage instance.
 * @param {string} key Storage key.
 * @returns {{ok: boolean, value: string|null}} Read result.
 */
function readRawValue(storage, key) {
  try {
    return {
      ok: true,
      value: storage.getItem(key),
    };
  } catch {
    return {
      ok: false,
      value: null,
    };
  }
}

/**
 * Writes a raw localStorage value without exposing storage exceptions.
 *
 * @param {Storage} storage Browser storage instance.
 * @param {string} key Storage key.
 * @param {string} value Serialized value.
 * @returns {boolean} Whether the write succeeded.
 */
function writeRawValue(storage, key, value) {
  try {
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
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
 * @param {unknown} value Candidate string.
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
 * Returns a valid ISO timestamp or null.
 *
 * @param {unknown} value Candidate timestamp.
 * @returns {string|null} Original valid ISO timestamp.
 */
function normalizeTimestamp(value) {
  if (
    typeof value !== 'string' ||
    value.trim() !== value ||
    value.length === 0
  ) {
    return null;
  }

  const timestamp = Date.parse(value);

  if (Number.isNaN(timestamp)) {
    return null;
  }

  try {
    if (new Date(timestamp).toISOString() !== value) {
      return null;
    }
  } catch {
    return null;
  }

  return value;
}

/**
 * Normalizes and validates a post read from local storage.
 *
 * Legacy posts without authorRole derive the role from the default Admin ID.
 *
 * @param {unknown} value Candidate post.
 * @returns {object|null} Normalized post, or null when invalid.
 */
export function normalizePost(value) {
  if (!isRecord(value)) {
    return null;
  }

  const id = normalizeRequiredString(value.id);
  const title = normalizeRequiredString(value.title);
  const authorId = normalizeRequiredString(value.authorId);
  const authorName = normalizeRequiredString(value.authorName);
  const createdAt = normalizeTimestamp(value.createdAt);

  if (
    id === null ||
    title === null ||
    authorId === null ||
    authorName === null ||
    createdAt === null ||
    typeof value.content !== 'string' ||
    value.content.trim().length === 0
  ) {
    return null;
  }

  const derivedRole =
    authorId === 'admin' ? ADMIN_ROLE : USER_ROLE;
  const authorRole =
    typeof value.authorRole === 'string' &&
    VALID_ROLES.has(value.authorRole)
      ? value.authorRole
      : derivedRole;

  return {
    id,
    title,
    content: value.content,
    createdAt,
    authorId,
    authorName,
    authorRole,
  };
}

/**
 * Normalizes and validates a user read from local storage.
 *
 * @param {unknown} value Candidate user.
 * @returns {object|null} Normalized user, or null when invalid.
 */
export function normalizeUser(value) {
  if (!isRecord(value)) {
    return null;
  }

  const id = normalizeRequiredString(value.id);
  const displayName = normalizeRequiredString(value.displayName);
  const username = normalizeRequiredString(value.username);
  const createdAt = normalizeTimestamp(value.createdAt);

  if (
    id === null ||
    displayName === null ||
    username === null ||
    username.toLowerCase() === 'admin' ||
    typeof value.password !== 'string' ||
    value.password.trim().length === 0 ||
    createdAt === null ||
    typeof value.role !== 'string' ||
    !VALID_ROLES.has(value.role)
  ) {
    return null;
  }

  return {
    id,
    displayName,
    username,
    password: value.password,
    role: value.role,
    createdAt,
  };
}

/**
 * Normalizes a post array while removing invalid and duplicate records.
 *
 * @param {unknown} value Parsed storage value.
 * @returns {Array} Safe post array.
 */
function normalizePosts(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  const seenIds = new Set();
  const posts = [];

  for (const candidate of value) {
    const post = normalizePost(candidate);

    if (post === null || seenIds.has(post.id)) {
      continue;
    }

    seenIds.add(post.id);
    posts.push(post);

    if (posts.length === MAX_POSTS) {
      break;
    }
  }

  return posts;
}

/**
 * Normalizes a user array while removing duplicate IDs and usernames.
 *
 * @param {unknown} value Parsed storage value.
 * @returns {Array} Safe user array.
 */
function normalizeUsers(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  const seenIds = new Set();
  const seenUsernames = new Set();
  const users = [];

  for (const candidate of value) {
    const user = normalizeUser(candidate);

    if (user === null) {
      continue;
    }

    const normalizedUsername = user.username.toLowerCase();

    if (
      seenIds.has(user.id) ||
      seenUsernames.has(normalizedUsername)
    ) {
      continue;
    }

    seenIds.add(user.id);
    seenUsernames.add(normalizedUsername);
    users.push(user);

    if (users.length === MAX_USERS) {
      break;
    }
  }

  return users;
}

/**
 * Parses an array from storage and applies its schema normalizer.
 *
 * @param {Storage} storage Browser storage instance.
 * @param {string} key Storage key.
 * @param {(value: unknown) => Array} normalizer Array normalizer.
 * @returns {Array} Safe normalized array.
 */
function readArray(storage, key, normalizer) {
  const result = readRawValue(storage, key);

  if (!result.ok || result.value === null) {
    return [];
  }

  try {
    return normalizer(JSON.parse(result.value));
  } catch {
    return [];
  }
}

/**
 * Seeds synthetic fixtures once without replacing any existing storage value.
 *
 * @param {Storage} storage Browser storage instance.
 * @returns {boolean} Whether seeding is complete or already current.
 */
function initializeFixtures(storage) {
  const markerResult = readRawValue(storage, SEED_STORAGE_KEY);

  if (!markerResult.ok) {
    return false;
  }

  if (markerResult.value === SEED_VERSION) {
    return true;
  }

  const postsResult = readRawValue(storage, STORAGE_KEYS.posts);
  const usersResult = readRawValue(storage, STORAGE_KEYS.users);

  if (!postsResult.ok || !usersResult.ok) {
    return false;
  }

  let postsReady = postsResult.value !== null;
  let usersReady = usersResult.value !== null;

  if (!postsReady) {
    try {
      postsReady = writeRawValue(
        storage,
        STORAGE_KEYS.posts,
        JSON.stringify(FIXTURE_POSTS),
      );
    } catch {
      postsReady = false;
    }
  }

  if (!usersReady) {
    try {
      usersReady = writeRawValue(
        storage,
        STORAGE_KEYS.users,
        JSON.stringify(FIXTURE_USERS),
      );
    } catch {
      usersReady = false;
    }
  }

  if (!postsReady || !usersReady) {
    return false;
  }

  return writeRawValue(storage, SEED_STORAGE_KEY, SEED_VERSION);
}

/**
 * Reads posts from local storage with fixture initialization and safe fallback.
 *
 * @returns {Array} Normalized posts.
 */
export function getPosts() {
  const storage = getLocalStorage();

  if (storage === null) {
    return [];
  }

  initializeFixtures(storage);
  return readArray(storage, STORAGE_KEYS.posts, normalizePosts);
}

/**
 * Persists a complete validated post array.
 *
 * @param {Array} posts Posts to persist.
 * @returns {boolean} Whether serialization and storage succeeded.
 */
export function savePosts(posts) {
  if (!Array.isArray(posts) || posts.length > MAX_POSTS) {
    return false;
  }

  const normalizedPosts = normalizePosts(posts);

  if (normalizedPosts.length !== posts.length) {
    return false;
  }

  const storage = getLocalStorage();

  if (storage === null) {
    return false;
  }

  try {
    return writeRawValue(
      storage,
      STORAGE_KEYS.posts,
      JSON.stringify(normalizedPosts),
    );
  } catch {
    return false;
  }
}

/**
 * Reads users from local storage with fixture initialization and safe fallback.
 *
 * @returns {Array} Normalized users.
 */
export function getUsers() {
  const storage = getLocalStorage();

  if (storage === null) {
    return [];
  }

  initializeFixtures(storage);
  return readArray(storage, STORAGE_KEYS.users, normalizeUsers);
}

/**
 * Persists a complete validated user array.
 *
 * @param {Array} users Users to persist.
 * @returns {boolean} Whether serialization and storage succeeded.
 */
export function saveUsers(users) {
  if (!Array.isArray(users) || users.length > MAX_USERS) {
    return false;
  }

  const normalizedUsers = normalizeUsers(users);

  if (normalizedUsers.length !== users.length) {
    return false;
  }

  const storage = getLocalStorage();

  if (storage === null) {
    return false;
  }

  try {
    return writeRawValue(
      storage,
      STORAGE_KEYS.users,
      JSON.stringify(normalizedUsers),
    );
  } catch {
    return false;
  }
}