import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ADMIN_ROLE,
  DEFAULT_ADMIN_SESSION,
  SEED_STORAGE_KEY,
  SEED_VERSION,
  SESSION_STORAGE_KEY,
  STORAGE_KEYS,
  USER_ROLE,
} from '../constants';
import {
  authenticate,
  canManagePost,
  clearSession,
  getSession,
  isAdmin,
  setSession,
} from './auth';

const TEST_TIMESTAMP = '2026-08-20T12:00:00.000Z';

function createUser(overrides = {}) {
  return {
    id: 'user-1',
    displayName: 'Demo Writer',
    username: 'demo_writer',
    password: 'demo-only-password',
    role: USER_ROLE,
    createdAt: TEST_TIMESTAMP,
    ...overrides,
  };
}

function createSession(overrides = {}) {
  return {
    userId: 'user-1',
    username: 'demo_writer',
    displayName: 'Demo Writer',
    role: USER_ROLE,
    ...overrides,
  };
}

function createPost(overrides = {}) {
  return {
    id: 'post-1',
    title: 'Local Notes',
    content: 'Synthetic post content.',
    createdAt: TEST_TIMESTAMP,
    authorId: 'user-1',
    authorName: 'Demo Writer',
    authorRole: USER_ROLE,
    ...overrides,
  };
}

describe('authentication and permission utilities', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  describe('authenticate', () => {
    it('authenticates the permanent Admin and returns a password-free session', () => {
      expect(authenticate('admin', 'admin')).toEqual(
        DEFAULT_ADMIN_SESSION,
      );
      expect(authenticate(' admin ', 'admin')).toEqual(
        DEFAULT_ADMIN_SESSION,
      );
      expect(authenticate('admin', 'admin')).not.toHaveProperty(
        'password',
      );
    });

    it('authenticates a local account using a case-insensitive username', () => {
      const user = createUser();

      window.localStorage.setItem(
        STORAGE_KEYS.users,
        JSON.stringify([user]),
      );
      window.localStorage.setItem(SEED_STORAGE_KEY, SEED_VERSION);

      expect(authenticate(' DEMO_WRITER ', user.password)).toEqual({
        userId: user.id,
        username: user.username,
        displayName: user.displayName,
        role: user.role,
      });
      expect(
        authenticate('demo_writer', user.password),
      ).not.toHaveProperty('password');
    });

    it('rejects invalid, missing, and incorrectly cased Admin credentials', () => {
      window.localStorage.setItem(
        STORAGE_KEYS.users,
        JSON.stringify([createUser()]),
      );
      window.localStorage.setItem(SEED_STORAGE_KEY, SEED_VERSION);

      expect(
        authenticate('demo_writer', 'incorrect-password'),
      ).toBeNull();
      expect(authenticate('unknown_user', 'password')).toBeNull();
      expect(authenticate('Admin', 'admin')).toBeNull();
      expect(authenticate('admin', 'Admin')).toBeNull();
      expect(authenticate('   ', 'password')).toBeNull();
      expect(authenticate(null, 'password')).toBeNull();
      expect(authenticate('demo_writer', null)).toBeNull();
    });

    it('returns null when stored local account data is malformed', () => {
      window.localStorage.setItem(STORAGE_KEYS.users, '{malformed');
      window.localStorage.setItem(SEED_STORAGE_KEY, SEED_VERSION);

      expect(
        authenticate('demo_writer', 'demo-only-password'),
      ).toBeNull();
    });
  });

  describe('session persistence', () => {
    it('persists and reads a normalized password-free session', () => {
      const session = {
        ...createSession({
          userId: ' user-1 ',
          username: ' demo_writer ',
          displayName: ' Demo Writer ',
        }),
        password: 'must-not-be-persisted',
      };

      expect(setSession(session)).toBe(true);
      expect(getSession()).toEqual(createSession());
      expect(
        JSON.parse(
          window.localStorage.getItem(SESSION_STORAGE_KEY),
        ),
      ).toEqual(createSession());
    });

    it('clears a persisted session without removing other local data', () => {
      window.localStorage.setItem(
        STORAGE_KEYS.posts,
        JSON.stringify([]),
      );

      expect(setSession(createSession())).toBe(true);
      expect(clearSession()).toBe(true);
      expect(getSession()).toBeNull();
      expect(window.localStorage.getItem(STORAGE_KEYS.posts)).toBe(
        JSON.stringify([]),
      );
    });

    it('returns null for absent, malformed, or invalid stored sessions', () => {
      expect(getSession()).toBeNull();

      window.localStorage.setItem(
        SESSION_STORAGE_KEY,
        '{malformed',
      );
      expect(getSession()).toBeNull();

      window.localStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({
          userId: 'user-1',
          username: 'demo_writer',
          displayName: 'Demo Writer',
          role: 'owner',
        }),
      );
      expect(getSession()).toBeNull();

      window.localStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify({
          userId: ' ',
          username: 'demo_writer',
          displayName: 'Demo Writer',
          role: USER_ROLE,
        }),
      );
      expect(getSession()).toBeNull();
    });

    it('rejects invalid sessions without replacing an existing session', () => {
      const existingSession = createSession();

      expect(setSession(existingSession)).toBe(true);
      expect(
        setSession({
          ...existingSession,
          role: 'owner',
        }),
      ).toBe(false);
      expect(setSession(null)).toBe(false);
      expect(getSession()).toEqual(existingSession);
    });

    it('returns safe failure values when localStorage is unavailable', () => {
      vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
        throw new DOMException(
          'Storage is unavailable',
          'SecurityError',
        );
      });

      expect(getSession()).toBeNull();
      expect(setSession(createSession())).toBe(false);
      expect(clearSession()).toBe(false);
    });

    it('handles localStorage read, write, and removal failures', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new DOMException('Read failed', 'SecurityError');
      });
      expect(getSession()).toBeNull();

      vi.restoreAllMocks();
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new DOMException(
          'Write failed',
          'QuotaExceededError',
        );
      });
      expect(setSession(createSession())).toBe(false);

      vi.restoreAllMocks();
      vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(
        () => {
          throw new DOMException('Removal failed', 'SecurityError');
        },
      );
      expect(clearSession()).toBe(false);
    });
  });

  describe('role and ownership permissions', () => {
    it('detects Admin sessions and rejects non-Admin values', () => {
      expect(isAdmin(DEFAULT_ADMIN_SESSION)).toBe(true);
      expect(
        isAdmin(
          createSession({
            role: ADMIN_ROLE,
          }),
        ),
      ).toBe(true);
      expect(isAdmin(createSession())).toBe(false);
      expect(isAdmin(null)).toBe(false);
      expect(isAdmin([])).toBe(false);
    });

    it('allows Admins to manage posts owned by any author', () => {
      expect(
        canManagePost(
          DEFAULT_ADMIN_SESSION,
          createPost({
            authorId: 'another-user',
            authorName: 'Another Demo Writer',
          }),
        ),
      ).toBe(true);
    });

    it('allows users to manage only posts matching their user ID', () => {
      const session = createSession();

      expect(canManagePost(session, createPost())).toBe(true);
      expect(
        canManagePost(
          session,
          createPost({
            authorId: 'another-user',
          }),
        ),
      ).toBe(false);
    });

    it('rejects malformed sessions, posts, roles, and ownership fields', () => {
      const session = createSession();
      const post = createPost();

      expect(canManagePost(null, post)).toBe(false);
      expect(canManagePost(session, null)).toBe(false);
      expect(canManagePost([], post)).toBe(false);
      expect(
        canManagePost(
          {
            ...session,
            role: 'owner',
          },
          post,
        ),
      ).toBe(false);
      expect(
        canManagePost(
          {
            ...session,
            userId: '   ',
          },
          post,
        ),
      ).toBe(false);
      expect(
        canManagePost(
          session,
          {
            ...post,
            authorId: '   ',
          },
        ),
      ).toBe(false);
    });
  });
});