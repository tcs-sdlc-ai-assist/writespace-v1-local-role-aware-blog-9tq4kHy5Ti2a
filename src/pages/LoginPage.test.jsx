import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import {
  MemoryRouter,
  Route,
  Routes,
} from 'react-router-dom';
import {
  ADMIN_ROLE,
  ADMIN_ROUTE,
  BLOGS_ROUTE,
  DEFAULT_ADMIN_SESSION,
  INVALID_CREDENTIALS_MESSAGE,
  LOGIN_ROUTE,
  REGISTER_ROUTE,
  SEED_STORAGE_KEY,
  SEED_VERSION,
  SESSION_STORAGE_KEY,
  STORAGE_ERROR_MESSAGE,
  USERS_STORAGE_KEY,
  USER_ROLE,
} from '../constants';
import LoginPage from './LoginPage';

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

function setStoredUsers(users) {
  window.localStorage.setItem(
    USERS_STORAGE_KEY,
    JSON.stringify(users),
  );
  window.localStorage.setItem(SEED_STORAGE_KEY, SEED_VERSION);
}

function setStoredSession(session) {
  window.localStorage.setItem(
    SESSION_STORAGE_KEY,
    JSON.stringify(session),
  );
}

function renderLoginPage() {
  return render(
    <MemoryRouter initialEntries={[LOGIN_ROUTE]}>
      <Routes>
        <Route path={LOGIN_ROUTE} element={<LoginPage />} />
        <Route path={REGISTER_ROUTE} element={<h1>Register page</h1>} />
        <Route path={BLOGS_ROUTE} element={<h1>Blogs page</h1>} />
        <Route path={ADMIN_ROUTE} element={<h1>Admin page</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function submitCredentials(user, username, password) {
  await user.type(
    screen.getByRole('textbox', {
      name: 'Username',
    }),
    username,
  );
  await user.type(screen.getByLabelText('Password'), password);
  await user.click(
    screen.getByRole('button', {
      name: 'Login',
    }),
  );
}

describe('LoginPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('logs in the permanent Admin, persists a password-free session, and redirects to the Admin page', async () => {
    const user = userEvent.setup();

    renderLoginPage();
    await submitCredentials(user, 'admin', 'admin');

    expect(
      await screen.findByRole('heading', {
        name: 'Admin page',
      }),
    ).toBeInTheDocument();
    expect(
      JSON.parse(
        window.localStorage.getItem(SESSION_STORAGE_KEY),
      ),
    ).toEqual(DEFAULT_ADMIN_SESSION);
    expect(
      JSON.parse(
        window.localStorage.getItem(SESSION_STORAGE_KEY),
      ),
    ).not.toHaveProperty('password');
  });

  it('logs in a local user and redirects to the blogs page', async () => {
    const user = userEvent.setup();
    const account = createUser();

    setStoredUsers([account]);
    renderLoginPage();

    await submitCredentials(
      user,
      'DEMO_WRITER',
      account.password,
    );

    expect(
      await screen.findByRole('heading', {
        name: 'Blogs page',
      }),
    ).toBeInTheDocument();
    expect(
      JSON.parse(
        window.localStorage.getItem(SESSION_STORAGE_KEY),
      ),
    ).toEqual(createSession());
    expect(
      JSON.parse(
        window.localStorage.getItem(SESSION_STORAGE_KEY),
      ),
    ).not.toHaveProperty('password');
  });

  it('shows the exact invalid-credentials error and does not create a session', async () => {
    const user = userEvent.setup();

    setStoredUsers([createUser()]);
    renderLoginPage();

    await submitCredentials(
      user,
      'demo_writer',
      'incorrect-password',
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      INVALID_CREDENTIALS_MESSAGE,
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Invalid username or password.',
    );
    expect(
      window.localStorage.getItem(SESSION_STORAGE_KEY),
    ).toBeNull();
    expect(
      screen.getByRole('heading', {
        name: 'Welcome back',
      }),
    ).toBeInTheDocument();
  });

  it('shows the storage failure message and remains on login when session persistence fails', async () => {
    const user = userEvent.setup();

    renderLoginPage();

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Write failed', 'QuotaExceededError');
    });

    await submitCredentials(user, 'admin', 'admin');

    expect(screen.getByRole('alert')).toHaveTextContent(
      STORAGE_ERROR_MESSAGE,
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Unable to save locally. Check browser storage availability.',
    );
    expect(
      screen.getByRole('heading', {
        name: 'Welcome back',
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {
        name: 'Admin page',
      }),
    ).not.toBeInTheDocument();
    expect(
      window.localStorage.getItem(SESSION_STORAGE_KEY),
    ).toBeNull();
  });

  it('links guests to the registration page and displays the demo credential notice', () => {
    renderLoginPage();

    expect(
      screen.getByRole('link', {
        name: 'Create an account',
      }),
    ).toHaveAttribute('href', REGISTER_ROUTE);
    expect(
      screen.getByText(
        'Demo only: credentials are stored as plain text in this browser. Do not use real credentials.',
      ),
    ).toBeInTheDocument();
  });

  it('redirects an already-authenticated Admin to the Admin page', async () => {
    setStoredSession({
      ...DEFAULT_ADMIN_SESSION,
      role: ADMIN_ROLE,
    });

    renderLoginPage();

    expect(
      await screen.findByRole('heading', {
        name: 'Admin page',
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {
        name: 'Welcome back',
      }),
    ).not.toBeInTheDocument();
  });

  it('redirects an already-authenticated local user to the blogs page', async () => {
    setStoredSession(createSession());

    renderLoginPage();

    expect(
      await screen.findByRole('heading', {
        name: 'Blogs page',
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {
        name: 'Welcome back',
      }),
    ).not.toBeInTheDocument();
  });

  it('renders the login form when the stored session is malformed', () => {
    setStoredSession({
      userId: 'user-1',
      username: 'demo_writer',
      displayName: 'Demo Writer',
      role: 'owner',
    });

    renderLoginPage();

    expect(
      screen.getByRole('heading', {
        name: 'Welcome back',
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {
        name: 'Blogs page',
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {
        name: 'Admin page',
      }),
    ).not.toBeInTheDocument();
  });
});