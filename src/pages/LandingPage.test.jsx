import { render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import {
  BLOGS_ROUTE,
  LOGIN_ROUTE,
  POSTS_STORAGE_KEY,
  REGISTER_ROUTE,
  SEED_STORAGE_KEY,
  SEED_VERSION,
  SESSION_STORAGE_KEY,
  USER_ROLE,
} from '../constants';
import LandingPage from './LandingPage';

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
    createdAt: '2026-08-20T12:00:00.000Z',
    authorId: 'user-1',
    authorName: 'Demo Writer',
    authorRole: USER_ROLE,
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

function renderLandingPage() {
  return render(
    <MemoryRouter>
      <LandingPage />
    </MemoryRouter>,
  );
}

describe('LandingPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem(SEED_STORAGE_KEY, SEED_VERSION);
    setStoredPosts([]);
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it('renders the hero and guest registration and login calls to action', () => {
    renderLandingPage();

    expect(
      screen.getByRole('heading', {
        name: 'Give every idea room to grow.',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: 'Get Started',
      }),
    ).toHaveAttribute('href', REGISTER_ROUTE);
    expect(
      screen.getByRole('link', {
        name: 'Login',
      }),
    ).toHaveAttribute('href', LOGIN_ROUTE);
    expect(
      screen.queryByRole('link', {
        name: 'View Dashboard',
      }),
    ).not.toBeInTheDocument();
  });

  it('renders the authenticated dashboard call to action without the guest login action', () => {
    setStoredSession(createSession());

    renderLandingPage();

    expect(
      screen.getByRole('link', {
        name: 'View Dashboard',
      }),
    ).toHaveAttribute('href', BLOGS_ROUTE);
    expect(
      screen.queryByRole('link', {
        name: 'Get Started',
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', {
        name: 'Login',
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: 'View all posts',
      }),
    ).toHaveAttribute('href', BLOGS_ROUTE);
  });

  it('renders the feature content and local-storage footer notice', () => {
    renderLandingPage();

    const features = screen.getByRole('region', {
      name: 'Everything you need to start writing',
    });

    expect(
      within(features).getByRole('heading', {
        name: 'Write with focus',
      }),
    ).toBeInTheDocument();
    expect(
      within(features).getByRole('heading', {
        name: 'Keep stories organized',
      }),
    ).toBeInTheDocument();
    expect(
      within(features).getByRole('heading', {
        name: 'Stored in your browser',
      }),
    ).toBeInTheDocument();

    expect(screen.getByRole('contentinfo')).toHaveTextContent(
      "A static demo. Your content remains in this browser's local storage.",
    );
  });

  it('renders only the three newest post previews in descending date order with read links', () => {
    setStoredPosts([
      createPost({
        id: 'oldest-post',
        title: 'Oldest Story',
        createdAt: '2026-08-16T12:00:00.000Z',
      }),
      createPost({
        id: 'newest-post',
        title: 'Newest Story',
        createdAt: '2026-08-20T12:00:00.000Z',
      }),
      createPost({
        id: 'third-post',
        title: 'Third Newest Story',
        createdAt: '2026-08-18T12:00:00.000Z',
      }),
      createPost({
        id: 'second-post',
        title: 'Second Newest Story',
        createdAt: '2026-08-19T12:00:00.000Z',
      }),
    ]);

    renderLandingPage();

    const latestPosts = screen.getByRole('region', {
      name: 'Latest posts',
    });
    const previews = within(latestPosts).getAllByRole('article');

    expect(previews).toHaveLength(3);
    expect(
      within(previews[0]).getByRole('heading', {
        name: 'Newest Story',
      }),
    ).toBeInTheDocument();
    expect(
      within(previews[1]).getByRole('heading', {
        name: 'Second Newest Story',
      }),
    ).toBeInTheDocument();
    expect(
      within(previews[2]).getByRole('heading', {
        name: 'Third Newest Story',
      }),
    ).toBeInTheDocument();

    expect(
      within(previews[0]).getByRole('link', {
        name: 'Read post',
      }),
    ).toHaveAttribute('href', '/blog/newest-post');
    expect(
      within(previews[1]).getByRole('link', {
        name: 'Read post',
      }),
    ).toHaveAttribute('href', '/blog/second-post');
    expect(
      within(previews[2]).getByRole('link', {
        name: 'Read post',
      }),
    ).toHaveAttribute('href', '/blog/third-post');
    expect(
      within(latestPosts).queryByRole('heading', {
        name: 'Oldest Story',
      }),
    ).not.toBeInTheDocument();
  });

  it('renders the exact empty-state copy when stored posts are malformed', () => {
    window.localStorage.setItem(POSTS_STORAGE_KEY, '{malformed');

    renderLandingPage();

    const latestPosts = screen.getByRole('region', {
      name: 'Latest posts',
    });

    expect(
      within(latestPosts).getByText('No posts yet.'),
    ).toBeInTheDocument();
    expect(
      within(latestPosts).getByText(
        'Create an account to share the first local story.',
      ),
    ).toBeInTheDocument();
    expect(
      within(latestPosts).queryByRole('article'),
    ).not.toBeInTheDocument();
  });
});