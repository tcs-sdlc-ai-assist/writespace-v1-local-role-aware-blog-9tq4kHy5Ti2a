import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  MemoryRouter,
  Route,
  Routes,
} from 'react-router-dom';
import {
  ADMIN_ROLE,
  ADMIN_ROUTE,
  BLOGS_ROUTE,
  LANDING_ROUTE,
  POSTS_STORAGE_KEY,
  SESSION_STORAGE_KEY,
  USER_ROLE,
  USERS_ROUTE,
  WRITE_ROUTE,
} from '../constants';
import { Navbar } from './Navbar';

function createSession(overrides = {}) {
  return {
    userId: 'user-1',
    username: 'demo_writer',
    displayName: 'Demo Writer',
    role: USER_ROLE,
    ...overrides,
  };
}

function renderNavbar({
  initialEntry = BLOGS_ROUTE,
  session = createSession(),
} = {}) {
  if (session !== null) {
    window.localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify(session),
    );
  }

  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Navbar />
      <Routes>
        <Route path={LANDING_ROUTE} element={<h1>Landing page</h1>} />
        <Route path={BLOGS_ROUTE} element={<h1>Blogs page</h1>} />
        <Route path={WRITE_ROUTE} element={<h1>Write page</h1>} />
        <Route path={ADMIN_ROUTE} element={<h1>Admin page</h1>} />
        <Route path={USERS_ROUTE} element={<h1>Users page</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('Navbar', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it('renders user links, identity, avatar, and active route styling', () => {
    renderNavbar();

    expect(
      screen.getByRole('link', {
        name: 'Blogs',
      }),
    ).toHaveAttribute('href', BLOGS_ROUTE);
    expect(
      screen.getByRole('link', {
        name: 'Blogs',
      }),
    ).toHaveClass('bg-indigo-600', 'text-white');
    expect(
      screen.getByRole('link', {
        name: 'Write',
      }),
    ).toHaveAttribute('href', WRITE_ROUTE);
    expect(
      screen.getByRole('link', {
        name: 'Write',
      }),
    ).not.toHaveClass('bg-indigo-600');
    expect(
      screen.queryByRole('link', {
        name: 'Dashboard',
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', {
        name: 'Users',
      }),
    ).not.toBeInTheDocument();

    expect(screen.getByText('Demo Writer')).toBeInTheDocument();
    expect(screen.getByText(USER_ROLE)).toBeInTheDocument();
    expect(
      screen.getByRole('img', {
        name: 'User avatar',
      }),
    ).toBeInTheDocument();
  });

  it('renders Admin-specific links, identity, and active dashboard styling', () => {
    renderNavbar({
      initialEntry: ADMIN_ROUTE,
      session: createSession({
        userId: 'admin',
        username: 'admin',
        displayName: 'Demo Admin',
        role: ADMIN_ROLE,
      }),
    });

    expect(
      screen.getByRole('link', {
        name: 'Dashboard',
      }),
    ).toHaveAttribute('href', ADMIN_ROUTE);
    expect(
      screen.getByRole('link', {
        name: 'Dashboard',
      }),
    ).toHaveClass('bg-indigo-600', 'text-white');
    expect(
      screen.getByRole('link', {
        name: 'Blogs',
      }),
    ).toHaveAttribute('href', BLOGS_ROUTE);
    expect(
      screen.getByRole('link', {
        name: 'Write',
      }),
    ).toHaveAttribute('href', WRITE_ROUTE);
    expect(
      screen.getByRole('link', {
        name: 'Users',
      }),
    ).toHaveAttribute('href', USERS_ROUTE);

    expect(screen.getByText('Demo Admin')).toBeInTheDocument();
    expect(screen.getByText(ADMIN_ROLE)).toBeInTheDocument();
    expect(
      screen.getByRole('img', {
        name: 'Admin avatar',
      }),
    ).toBeInTheDocument();
  });

  it('opens and closes the mobile navigation menu', async () => {
    const user = userEvent.setup();

    renderNavbar();

    const openButton = screen.getByRole('button', {
      name: 'Open navigation menu',
    });
    const navigationMenu = document.getElementById(
      'authenticated-navigation-menu',
    );

    expect(openButton).toHaveAttribute('aria-expanded', 'false');
    expect(navigationMenu).toHaveClass('hidden');
    expect(navigationMenu).not.toHaveClass('flex');

    await user.click(openButton);

    const closeButton = screen.getByRole('button', {
      name: 'Close navigation menu',
    });

    expect(closeButton).toHaveAttribute('aria-expanded', 'true');
    expect(navigationMenu).toHaveClass('flex');
    expect(navigationMenu).not.toHaveClass('hidden');

    await user.click(closeButton);

    expect(
      screen.getByRole('button', {
        name: 'Open navigation menu',
      }),
    ).toHaveAttribute('aria-expanded', 'false');
    expect(navigationMenu).toHaveClass('hidden');
  });

  it('opens the account menu and logs out by clearing only the session', async () => {
    const user = userEvent.setup();
    const storedPosts = JSON.stringify([{ id: 'post-1' }]);

    window.localStorage.setItem(POSTS_STORAGE_KEY, storedPosts);
    renderNavbar();

    await user.click(
      screen.getByRole('button', {
        name: 'Open account menu',
      }),
    );

    expect(
      screen.getByRole('button', {
        name: 'Close account menu',
      }),
    ).toHaveAttribute('aria-expanded', 'true');
    expect(
      screen.getByRole('menu', {
        name: 'Account menu',
      }),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('menuitem', {
        name: 'Logout',
      }),
    );

    expect(
      await screen.findByRole('heading', {
        name: 'Landing page',
      }),
    ).toBeInTheDocument();
    expect(
      window.localStorage.getItem(SESSION_STORAGE_KEY),
    ).toBeNull();
    expect(window.localStorage.getItem(POSTS_STORAGE_KEY)).toBe(
      storedPosts,
    );
    expect(
      screen.queryByRole('navigation', {
        name: 'Authenticated navigation',
      }),
    ).not.toBeInTheDocument();
  });

  it('uses the WriteSpace brand link to navigate home to the blogs page', async () => {
    const user = userEvent.setup();

    renderNavbar({
      initialEntry: WRITE_ROUTE,
    });

    const brandLink = screen.getByRole('link', {
      name: 'WriteSpace',
    });

    expect(brandLink).toHaveAttribute('href', BLOGS_ROUTE);

    await user.click(brandLink);

    expect(
      await screen.findByRole('heading', {
        name: 'Blogs page',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: 'Blogs',
      }),
    ).toHaveClass('bg-indigo-600', 'text-white');
  });

  it('does not render authenticated navigation without a valid session', () => {
    renderNavbar({
      session: null,
    });

    expect(
      screen.queryByRole('navigation', {
        name: 'Authenticated navigation',
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: 'Blogs page',
      }),
    ).toBeInTheDocument();
  });

  it('does not render authenticated navigation for a malformed stored session', () => {
    renderNavbar({
      session: {
        userId: 'user-1',
        username: 'demo_writer',
        displayName: 'Demo Writer',
        role: 'owner',
      },
    });

    expect(
      screen.queryByRole('navigation', {
        name: 'Authenticated navigation',
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', {
        name: 'Blogs',
      }),
    ).not.toBeInTheDocument();
  });
});