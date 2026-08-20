import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ADMIN_ROLE,
  SEED_STORAGE_KEY,
  SEED_VERSION,
  STORAGE_KEYS,
  USER_ROLE,
} from '../constants';
import {
  getPosts,
  getUsers,
  normalizePost,
  normalizeUser,
  savePosts,
  saveUsers,
} from './storage';

const TEST_TIMESTAMP = '2026-08-20T12:00:00.000Z';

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

describe('storage repository', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  describe('record normalization', () => {
    it('normalizes valid posts and derives the role for legacy posts', () => {
      const normalizedPost = normalizePost(
        createPost({
          id: ' legacy-post ',
          title: ' Local Notes ',
          authorId: 'admin',
          authorName: ' Demo Admin ',
          authorRole: undefined,
        }),
      );

      expect(normalizedPost).toEqual({
        id: 'legacy-post',
        title: 'Local Notes',
        content: 'Synthetic post content.',
        createdAt: TEST_TIMESTAMP,
        authorId: 'admin',
        authorName: 'Demo Admin',
        authorRole: ADMIN_ROLE,
      });
    });

    it('returns null for posts with invalid required fields or timestamps', () => {
      expect(normalizePost(null)).toBeNull();
      expect(normalizePost(createPost({ title: '   ' }))).toBeNull();
      expect(normalizePost(createPost({ content: '\n\t' }))).toBeNull();
      expect(
        normalizePost(createPost({ createdAt: 'not-a-timestamp' })),
      ).toBeNull();
    });

    it('normalizes valid users while preserving their password value', () => {
      const normalizedUser = normalizeUser(
        createUser({
          id: ' user-1 ',
          displayName: ' Demo Writer ',
          username: ' demo_writer ',
          password: ' demo-only-password ',
        }),
      );

      expect(normalizedUser).toEqual({
        id: 'user-1',
        displayName: 'Demo Writer',
        username: 'demo_writer',
        password: ' demo-only-password ',
        role: USER_ROLE,
        createdAt: TEST_TIMESTAMP,
      });
    });

    it('rejects invalid users and the reserved admin username', () => {
      expect(normalizeUser([])).toBeNull();
      expect(normalizeUser(createUser({ username: ' ADMIN ' }))).toBeNull();
      expect(normalizeUser(createUser({ password: '   ' }))).toBeNull();
      expect(normalizeUser(createUser({ role: 'owner' }))).toBeNull();
      expect(
        normalizeUser(createUser({ createdAt: '2026-08-20' })),
      ).toBeNull();
    });
  });

  describe('safe reads and fixture initialization', () => {
    it('seeds synthetic fixtures and a version marker on the first read', () => {
      const posts = getPosts();
      const users = getUsers();

      expect(posts).toHaveLength(3);
      expect(users).toHaveLength(1);
      expect(posts[0]).toEqual(
        expect.objectContaining({
          title: 'Welcome to WriteSpace',
          authorId: 'admin',
          authorRole: ADMIN_ROLE,
        }),
      );
      expect(users[0]).toEqual(
        expect.objectContaining({
          username: 'synthetic_demo_user',
          role: USER_ROLE,
        }),
      );
      expect(window.localStorage.getItem(SEED_STORAGE_KEY)).toBe(
        SEED_VERSION,
      );
    });

    it('seeds fixtures only once and does not recreate later empty arrays', () => {
      getPosts();

      window.localStorage.setItem(STORAGE_KEYS.posts, JSON.stringify([]));
      window.localStorage.setItem(STORAGE_KEYS.users, JSON.stringify([]));

      expect(getPosts()).toEqual([]);
      expect(getUsers()).toEqual([]);
      expect(window.localStorage.getItem(SEED_STORAGE_KEY)).toBe(
        SEED_VERSION,
      );
    });

    it('does not overwrite pre-existing collections while adding missing fixtures', () => {
      const existingPosts = JSON.stringify([createPost()]);

      window.localStorage.setItem(STORAGE_KEYS.posts, existingPosts);

      expect(getPosts()).toEqual([createPost()]);
      expect(window.localStorage.getItem(STORAGE_KEYS.posts)).toBe(
        existingPosts,
      );
      expect(getUsers()).toHaveLength(1);
      expect(window.localStorage.getItem(SEED_STORAGE_KEY)).toBe(
        SEED_VERSION,
      );
    });

    it('returns empty collections for malformed JSON and non-array values', () => {
      window.localStorage.setItem(STORAGE_KEYS.posts, '{malformed');
      window.localStorage.setItem(
        STORAGE_KEYS.users,
        JSON.stringify({ id: 'not-an-array' }),
      );

      expect(getPosts()).toEqual([]);
      expect(getUsers()).toEqual([]);
    });

    it('filters invalid and duplicate records read from storage', () => {
      const duplicatePost = createPost({ title: 'Duplicate' });
      const duplicateUser = createUser({
        id: 'user-2',
        username: 'DEMO_WRITER',
      });

      window.localStorage.setItem(
        STORAGE_KEYS.posts,
        JSON.stringify([
          createPost(),
          duplicatePost,
          createPost({ id: 'invalid-post', content: '   ' }),
        ]),
      );
      window.localStorage.setItem(
        STORAGE_KEYS.users,
        JSON.stringify([
          createUser(),
          duplicateUser,
          createUser({ id: 'invalid-user', role: 'owner' }),
        ]),
      );

      expect(getPosts()).toEqual([createPost()]);
      expect(getUsers()).toEqual([createUser()]);
    });

    it('returns empty collections when localStorage is unavailable', () => {
      vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
        throw new DOMException('Storage is unavailable', 'SecurityError');
      });

      expect(getPosts()).toEqual([]);
      expect(getUsers()).toEqual([]);
    });

    it('returns empty collections when localStorage reads throw', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new DOMException('Read failed', 'SecurityError');
      });

      expect(getPosts()).toEqual([]);
      expect(getUsers()).toEqual([]);
    });
  });

  describe('validated writes', () => {
    it('persists valid post and user collections and returns success flags', () => {
      const posts = [createPost()];
      const users = [createUser()];

      expect(savePosts(posts)).toBe(true);
      expect(saveUsers(users)).toBe(true);
      expect(
        JSON.parse(window.localStorage.getItem(STORAGE_KEYS.posts)),
      ).toEqual(posts);
      expect(
        JSON.parse(window.localStorage.getItem(STORAGE_KEYS.users)),
      ).toEqual(users);
    });

    it('rejects invalid collection values without replacing stored data', () => {
      const storedPosts = JSON.stringify([createPost()]);
      const storedUsers = JSON.stringify([createUser()]);

      window.localStorage.setItem(STORAGE_KEYS.posts, storedPosts);
      window.localStorage.setItem(STORAGE_KEYS.users, storedUsers);

      expect(savePosts(null)).toBe(false);
      expect(savePosts([createPost({ title: '   ' })])).toBe(false);
      expect(saveUsers({})).toBe(false);
      expect(saveUsers([createUser({ role: 'owner' })])).toBe(false);
      expect(window.localStorage.getItem(STORAGE_KEYS.posts)).toBe(
        storedPosts,
      );
      expect(window.localStorage.getItem(STORAGE_KEYS.users)).toBe(
        storedUsers,
      );
    });

    it('returns false when localStorage writes fail', () => {
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new DOMException('Write failed', 'QuotaExceededError');
      });

      expect(savePosts([createPost()])).toBe(false);
      expect(saveUsers([createUser()])).toBe(false);
    });

    it('returns false when localStorage is unavailable during writes', () => {
      vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
        throw new DOMException('Storage is unavailable', 'SecurityError');
      });

      expect(savePosts([createPost()])).toBe(false);
      expect(saveUsers([createUser()])).toBe(false);
    });

    it('safely persists empty post and user collections', () => {
      expect(savePosts([])).toBe(true);
      expect(saveUsers([])).toBe(true);
      expect(
        JSON.parse(window.localStorage.getItem(STORAGE_KEYS.posts)),
      ).toEqual([]);
      expect(
        JSON.parse(window.localStorage.getItem(STORAGE_KEYS.users)),
      ).toEqual([]);
    });
  });
});