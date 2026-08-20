import { render, screen, waitFor } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';
import App from './App';
import {
  ADMIN_ROLE,
  ADMIN_ROUTE,
  BLOGS_ROUTE,
  DEFAULT_ADMIN_SESSION,
  LOGIN_ROUTE,
  POSTS_STORAGE_KEY,
  REGISTER_ROUTE,
  SEED_STORAGE_KEY,
  SEED_VERSION,
  SESSION_STORAGE_KEY,
  USERS_ROUTE,
  USERS_STORAGE_KEY,
  USER_ROLE,
  WRITE_ROUTE,
} from './constants';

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

function setPath(path) {
  window.history.replaceState({}, '', path);
}

function setStoredSession(session) {
  window.localStorage.setItem(
    SESSION_STORAGE_KEY,
    JSON.stringify(session),
  );
}

function setStoredPosts(posts) {
  window.localStorage.setItem(
    POSTS_STORAGE_KEY,
    JSON.stringify(posts),
  );
}

function initializeEmptyStorage() {
  window.localStorage.setItem(SEED_STORAGE_KEY, SEED_VERSION);
  window.localStorage.setItem(POSTS_STORAGE_KEY, JSON.stringify([]));
  window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([]));
}

function renderApp(path) {
  setPath(path);
  return render(<App />);
}

describe('App routing integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
    initializeEmptyStorage();
    setPath('/');
  });

  afterEach(() => {
    window.localStorage.clear();
    setPath('/');
  });

  it('renders the landing page inside the public navigation shell', () => {
    renderApp('/');

    expect(
      screen.getByRole('navigation', {
        name: 'Public navigation',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: 'Give every idea room to grow.',
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('navigation', {
        name: 'Authenticated navigation',
      }),
    ).not.toBeInTheDocument();
  });

  it.each([
    {
      path: LOGIN_ROUTE,
      heading: 'Welcome back',
    },
    {
      path: REGISTER_ROUTE,
      heading: 'Create your account',
    },
  ])(
    'renders the standalone public route at $path',
    ({ path, heading }) => {
      renderApp(path);

      expect(
        screen.getByRole('heading', {
          name: heading,
        }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole('navigation', {
          name: 'Authenticated navigation',
        }),
      ).not.toBeInTheDocument();
    },
  );

  it.each([
    BLOGS_ROUTE,
    '/blog/post-1',
    WRITE_ROUTE,
    '/edit/post-1',
    ADMIN_ROUTE,
    USERS_ROUTE,
  ])(
    'redirects a guest from protected route %s to login',
    async (path) => {
      setStoredPosts([createPost()]);
      renderApp(path);

      expect(
        await screen.findByRole('heading', {
          name: 'Welcome back',
        }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole('navigation', {
          name: 'Authenticated navigation',
        }),
      ).not.toBeInTheDocument();
    },
  );

  it.each([
    {
      path: BLOGS_ROUTE,
      heading: 'Latest posts',
    },
    {
      path: '/blog/post-1',
      heading: 'Local Notes',
    },
    {
      path: WRITE_ROUTE,
      heading: 'Write a post',
    },
    {
      path: '/edit/post-1',
      heading: 'Edit post',
    },
    {
      path: ADMIN_ROUTE,
      heading: 'Admin Dashboard',
    },
    {
      path: USERS_ROUTE,
      heading: 'User Management',
    },
  ])(
    'renders authenticated route $path inside the authenticated shell',
    async ({ path, heading }) => {
      setStoredSession(DEFAULT_ADMIN_SESSION);
      setStoredPosts([createPost()]);
      renderApp(path);

      expect(
        await screen.findByRole('heading', {
          name: heading,
        }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('navigation', {
          name: 'Authenticated navigation',
        }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole('navigation', {
          name: 'Public navigation',
        }),
      ).not.toBeInTheDocument();
    },
  );

  it.each([ADMIN_ROUTE, USERS_ROUTE])(
    'redirects a non-Admin user from Admin-only route %s to blogs',
    async (path) => {
      setStoredSession(createSession());
      setStoredPosts([createPost()]);
      renderApp(path);

      expect(
        await screen.findByRole('heading', {
          name: 'Latest posts',
        }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('navigation', {
          name: 'Authenticated navigation',
        }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole('heading', {
          name:
            path === ADMIN_ROUTE
              ? 'Admin Dashboard'
              : 'User Management',
        }),
      ).not.toBeInTheDocument();
    },
  );

  it.each([
    {
      path: LOGIN_ROUTE,
      session: createSession(),
      destinationHeading: 'Latest posts',
    },
    {
      path: REGISTER_ROUTE,
      session: createSession(),
      destinationHeading: 'Latest posts',
    },
    {
      path: LOGIN_ROUTE,
      session: {
        ...DEFAULT_ADMIN_SESSION,
        role: ADMIN_ROLE,
      },
      destinationHeading: 'Admin Dashboard',
    },
    {
      path: REGISTER_ROUTE,
      session: {
        ...DEFAULT_ADMIN_SESSION,
        role: ADMIN_ROLE,
      },
      destinationHeading: 'Admin Dashboard',
    },
  ])(
    'redirects an authenticated visitor from $path to the role home',
    async ({ path, session, destinationHeading }) => {
      setStoredSession(session);
      renderApp(path);

      expect(
        await screen.findByRole('heading', {
          name: destinationHeading,
        }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('navigation', {
          name: 'Authenticated navigation',
        }),
      ).toBeInTheDocument();
    },
  );

  it('redirects an unknown guest route to the public landing page', async () => {
    renderApp('/unknown-route');

    expect(
      await screen.findByRole('heading', {
        name: 'Give every idea room to grow.',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('navigation', {
        name: 'Public navigation',
      }),
    ).toBeInTheDocument();
  });

  it('redirects an unknown user route to the blogs page', async () => {
    setStoredSession(createSession());
    renderApp('/unknown-route');

    expect(
      await screen.findByRole('heading', {
        name: 'Latest posts',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('navigation', {
        name: 'Authenticated navigation',
      }),
    ).toBeInTheDocument();
  });

  it('redirects an unknown Admin route to the Admin dashboard', async () => {
    setStoredSession(DEFAULT_ADMIN_SESSION);
    renderApp('/unknown-route');

    expect(
      await screen.findByRole('heading', {
        name: 'Admin Dashboard',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('navigation', {
        name: 'Authenticated navigation',
      }),
    ).toBeInTheDocument();
  });

  it('initializes fixture posts, users, and the seed marker on application startup', async () => {
    window.localStorage.clear();
    renderApp('/');

    expect(
      screen.getByRole('heading', {
        name: 'Give every idea room to grow.',
      }),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(
        window.localStorage.getItem(SEED_STORAGE_KEY),
      ).toBe(SEED_VERSION);
    });

    const storedPosts = JSON.parse(
      window.localStorage.getItem(POSTS_STORAGE_KEY),
    );
    const storedUsers = JSON.parse(
      window.localStorage.getItem(USERS_STORAGE_KEY),
    );

    expect(storedPosts).toHaveLength(3);
    expect(storedPosts).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          title: 'Welcome to WriteSpace',
          authorRole: ADMIN_ROLE,
        }),
        expect.objectContaining({
          title: 'A Quiet Place for Local Notes',
          authorRole: USER_ROLE,
        }),
        expect.objectContaining({
          title: 'Ideas Worth Revisiting',
          authorRole: USER_ROLE,
        }),
      ]),
    );
    expect(storedUsers).toHaveLength(1);
    expect(storedUsers[0]).toEqual(
      expect.objectContaining({
        username: 'synthetic_demo_user',
        role: USER_ROLE,
      }),
    );
  });

  it('preserves existing storage collections during application initialization', () => {
    const post = createPost();

    window.localStorage.clear();
    setStoredPosts([post]);
    window.localStorage.setItem(
      USERS_STORAGE_KEY,
      JSON.stringify([]),
    );

    renderApp('/');

    expect(
      JSON.parse(
        window.localStorage.getItem(POSTS_STORAGE_KEY),
      ),
    ).toEqual([post]);
  });
});