import { render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import {
  POSTS_STORAGE_KEY,
  SEED_STORAGE_KEY,
  SEED_VERSION,
  SESSION_STORAGE_KEY,
  USER_ROLE,
  WRITE_ROUTE,
} from '../constants';
import Home from './Home';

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

function createSession(overrides = {}) {
  return {
    userId: 'user-1',
    username: 'demo_writer',
    displayName: 'Demo Writer',
    role: USER_ROLE,
    ...overrides,
  };
}

function setStoredPosts(posts) {
  window.localStorage.setItem(
    POSTS_STORAGE_KEY,
    JSON.stringify(posts),
  );
}

function setStoredSession(session) {
  window.localStorage.setItem(
    SESSION_STORAGE_KEY,
    JSON.stringify(session),
  );
}

function renderHome() {
  return render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>,
  );
}

describe('Home', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem(SEED_STORAGE_KEY, SEED_VERSION);
    setStoredPosts([]);
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it('renders stored posts newest first', () => {
    setStoredPosts([
      createPost({
        id: 'oldest-post',
        title: 'Oldest Story',
        createdAt: '2026-08-18T12:00:00.000Z',
      }),
      createPost({
        id: 'newest-post',
        title: 'Newest Story',
        createdAt: '2026-08-20T12:00:00.000Z',
      }),
      createPost({
        id: 'middle-post',
        title: 'Middle Story',
        createdAt: '2026-08-19T12:00:00.000Z',
      }),
    ]);

    renderHome();

    const postRegion = screen.getByRole('region', {
      name: 'Blog posts',
    });
    const cards = within(postRegion).getAllByRole('article');

    expect(cards).toHaveLength(3);
    expect(
      within(cards[0]).getByRole('heading', {
        name: 'Newest Story',
      }),
    ).toBeInTheDocument();
    expect(
      within(cards[1]).getByRole('heading', {
        name: 'Middle Story',
      }),
    ).toBeInTheDocument();
    expect(
      within(cards[2]).getByRole('heading', {
        name: 'Oldest Story',
      }),
    ).toBeInTheDocument();
  });

  it('delegates post metadata, excerpt, avatar, and reading actions to blog cards', () => {
    setStoredPosts([
      createPost({
        content: 'a'.repeat(121),
      }),
    ]);

    renderHome();

    const card = screen.getByRole('article');

    expect(
      within(card).getByRole('heading', {
        name: 'Local Notes',
      }),
    ).toBeInTheDocument();
    expect(within(card).getByText('Demo Writer')).toBeInTheDocument();
    expect(within(card).getByText('Aug 20, 2026')).toHaveAttribute(
      'datetime',
      TEST_TIMESTAMP,
    );
    expect(
      within(card).getByText(`${'a'.repeat(120)}…`),
    ).toBeInTheDocument();
    expect(
      within(card).getByRole('img', {
        name: 'User avatar',
      }),
    ).toBeInTheDocument();
    expect(
      within(card).getByRole('link', {
        name: 'Local Notes',
      }),
    ).toHaveAttribute('href', '/blog/post-1');
    expect(
      within(card).getByRole('link', {
        name: 'Read post',
      }),
    ).toHaveAttribute('href', '/blog/post-1');
  });

  it('renders the write call to action and local persistence notice', () => {
    renderHome();

    expect(
      screen.getByRole('link', {
        name: 'Write a post',
      }),
    ).toHaveAttribute('href', WRITE_ROUTE);
    expect(
      screen.getByRole('complementary', {
        name: 'Local persistence notice',
      }),
    ).toHaveTextContent(
      'Posts are stored locally in this browser and are not synced across devices.',
    );
  });

  it('renders the prescribed empty state when no posts are stored', () => {
    renderHome();

    const emptyState = screen.getByRole('region', {
      name: 'No posts',
    });

    expect(
      within(emptyState).getByRole('heading', {
        name: 'No posts yet.',
      }),
    ).toBeInTheDocument();
    expect(
      within(emptyState).getByText(
        'Write your first post to begin your local collection.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('region', {
        name: 'Blog posts',
      }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });

  it('falls back to the empty state when stored post data is malformed', () => {
    window.localStorage.setItem(POSTS_STORAGE_KEY, '{malformed');

    renderHome();

    const emptyState = screen.getByRole('region', {
      name: 'No posts',
    });

    expect(
      within(emptyState).getByRole('heading', {
        name: 'No posts yet.',
      }),
    ).toBeInTheDocument();
    expect(
      within(emptyState).getByText(
        'Write your first post to begin your local collection.',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });

  it('shows Edit only for posts owned by the signed-in user', () => {
    setStoredSession(createSession());
    setStoredPosts([
      createPost({
        id: 'owned-post',
        title: 'Owned Story',
      }),
      createPost({
        id: 'other-post',
        title: 'Another Writer Story',
        authorId: 'user-2',
        authorName: 'Another Demo Writer',
      }),
    ]);

    renderHome();

    expect(
      screen.getByRole('link', {
        name: 'Edit Owned Story',
      }),
    ).toHaveAttribute('href', '/edit/owned-post');
    expect(
      screen.queryByRole('link', {
        name: 'Edit Another Writer Story',
      }),
    ).not.toBeInTheDocument();
  });

  it('hides Edit actions when there is no valid session', () => {
    setStoredPosts([createPost()]);

    renderHome();

    expect(
      screen.queryByRole('link', {
        name: 'Edit Local Notes',
      }),
    ).not.toBeInTheDocument();
  });
});