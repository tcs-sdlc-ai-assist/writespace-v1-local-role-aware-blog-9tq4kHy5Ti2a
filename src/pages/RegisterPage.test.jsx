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
  LOGIN_ROUTE,
  MAX_USERS,
  REGISTER_ROUTE,
  SEED_STORAGE_KEY,
  SEED_VERSION,
  SESSION_STORAGE_KEY,
  STORAGE_ERROR_MESSAGE,
  UI_MESSAGES,
  USERS_STORAGE_KEY,
  USER_ROLE,
} from '../constants';
import RegisterPage from './RegisterPage';

const TEST_TIMESTAMP = '2026-08-20T12:00:00.000Z';
const TEST_ACCOUNT_ID = '550e8400-e29b-41d4-a716-446655440000';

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

function renderRegisterPage() {
  return render(
    <MemoryRouter initialEntries={[REGISTER_ROUTE]}>
      <Routes>
        <Route path={REGISTER_ROUTE} element={<RegisterPage />} />
        <Route path={LOGIN_ROUTE} element={<h1>Login page</h1>} />
        <Route path={BLOGS_ROUTE} element={<h1>Blogs page</h1>} />
        <Route path={ADMIN_ROUTE} element={<h1>Admin page</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

async function submitRegistration(
  user,
  {
    displayName = 'Demo Writer',
    username = 'demo_writer',
    password = 'demo-only-password',
    confirmPassword = password,
  } = {},
) {
  await user.type(
    screen.getByRole('textbox', {
      name: 'Display name',
    }),
    displayName,
  );
  await user.type(
    screen.getByRole('textbox', {
      name: 'Username',
    }),
    username,
  );
  await user.type(screen.getByLabelText('Password'), password);
  await user.type(
    screen.getByLabelText('Confirm password'),
    confirmPassword,
  );
  await user.click(
    screen.getByRole('button', {
      name: 'Create account',
    }),
  );
}

describe('RegisterPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
    setStoredUsers([]);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('creates a UUID-backed account, persists a password-free session, and redirects to the blogs page', async () => {
    const user = userEvent.setup();

    vi.spyOn(globalThis.crypto, 'randomUUID').mockReturnValue(
      TEST_ACCOUNT_ID,
    );

    renderRegisterPage();
    await submitRegistration(user, {
      displayName: '  Demo Writer  ',
      username: '  demo_writer  ',
    });

    expect(
      await screen.findByRole('heading', {
        name: 'Blogs page',
      }),
    ).toBeInTheDocument();
    expect(globalThis.crypto.randomUUID).toHaveBeenCalledTimes(1);

    const storedUsers = JSON.parse(
      window.localStorage.getItem(USERS_STORAGE_KEY),
    );
    const storedSession = JSON.parse(
      window.localStorage.getItem(SESSION_STORAGE_KEY),
    );

    expect(storedUsers).toHaveLength(1);
    expect(storedUsers[0]).toEqual({
      id: TEST_ACCOUNT_ID,
      displayName: 'Demo Writer',
      username: 'demo_writer',
      password: 'demo-only-password',
      role: USER_ROLE,
      createdAt: expect.any(String),
    });
    expect(
      Number.isNaN(Date.parse(storedUsers[0].createdAt)),
    ).toBe(false);
    expect(storedSession).toEqual({
      userId: TEST_ACCOUNT_ID,
      username: 'demo_writer',
      displayName: 'Demo Writer',
      role: USER_ROLE,
    });
    expect(storedSession).not.toHaveProperty('password');
  });

  it('shows the required-fields error for whitespace-only values without creating an account', async () => {
    const user = userEvent.setup();

    renderRegisterPage();
    await submitRegistration(user, {
      displayName: '   ',
      username: '   ',
      password: '   ',
      confirmPassword: '   ',
    });

    expect(screen.getByRole('alert')).toHaveTextContent(
      'All fields are required.',
    );
    expect(
      JSON.parse(
        window.localStorage.getItem(USERS_STORAGE_KEY),
      ),
    ).toEqual([]);
    expect(
      window.localStorage.getItem(SESSION_STORAGE_KEY),
    ).toBeNull();
    expect(
      screen.getByRole('heading', {
        name: 'Create your account',
      }),
    ).toBeInTheDocument();
  });

  it('rejects mismatched passwords and leaves local data unchanged', async () => {
    const user = userEvent.setup();

    renderRegisterPage();
    await submitRegistration(user, {
      password: 'demo-only-password',
      confirmPassword: 'different-demo-password',
    });

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Passwords do not match.',
    );
    expect(
      JSON.parse(
        window.localStorage.getItem(USERS_STORAGE_KEY),
      ),
    ).toEqual([]);
    expect(
      window.localStorage.getItem(SESSION_STORAGE_KEY),
    ).toBeNull();
  });

  it('rejects the reserved Admin username case-insensitively', async () => {
    const user = userEvent.setup();

    renderRegisterPage();
    await submitRegistration(user, {
      username: '  ADMIN  ',
    });

    expect(screen.getByRole('alert')).toHaveTextContent(
      'The username "admin" is reserved.',
    );
    expect(
      JSON.parse(
        window.localStorage.getItem(USERS_STORAGE_KEY),
      ),
    ).toEqual([]);
    expect(
      window.localStorage.getItem(SESSION_STORAGE_KEY),
    ).toBeNull();
  });

  it('rejects a duplicate local username case-insensitively', async () => {
    const user = userEvent.setup();
    const existingUser = createUser();

    setStoredUsers([existingUser]);
    renderRegisterPage();

    await submitRegistration(user, {
      displayName: 'Another Demo Writer',
      username: '  DEMO_WRITER  ',
    });

    expect(screen.getByRole('alert')).toHaveTextContent(
      'That username is already in use.',
    );
    expect(
      JSON.parse(
        window.localStorage.getItem(USERS_STORAGE_KEY),
      ),
    ).toEqual([existingUser]);
    expect(
      window.localStorage.getItem(SESSION_STORAGE_KEY),
    ).toBeNull();
  });

  it('rejects registration when the local account capacity is reached', async () => {
    const user = userEvent.setup();
    const storedUsers = Array.from(
      {
        length: MAX_USERS,
      },
      (_, index) =>
        createUser({
          id: `user-${index}`,
          displayName: `Demo Writer ${index}`,
          username: `demo_writer_${index}`,
        }),
    );

    setStoredUsers(storedUsers);
    renderRegisterPage();
    await submitRegistration(user, {
      username: 'new_demo_writer',
    });

    expect(screen.getByRole('alert')).toHaveTextContent(
      UI_MESSAGES.userCapacityReached,
    );
    expect(
      JSON.parse(
        window.localStorage.getItem(USERS_STORAGE_KEY),
      ),
    ).toEqual(storedUsers);
    expect(
      window.localStorage.getItem(SESSION_STORAGE_KEY),
    ).toBeNull();
  });

  it('shows the storage error and remains on registration when account persistence fails', async () => {
    const user = userEvent.setup();

    renderRegisterPage();

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Write failed', 'QuotaExceededError');
    });

    await submitRegistration(user);

    expect(screen.getByRole('alert')).toHaveTextContent(
      STORAGE_ERROR_MESSAGE,
    );
    expect(
      screen.getByRole('heading', {
        name: 'Create your account',
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {
        name: 'Blogs page',
      }),
    ).not.toBeInTheDocument();
    expect(
      window.localStorage.getItem(SESSION_STORAGE_KEY),
    ).toBeNull();
  });

  it('rolls back the created account when session persistence fails', async () => {
    const user = userEvent.setup();
    const originalSetItem = Storage.prototype.setItem;

    vi.spyOn(globalThis.crypto, 'randomUUID').mockReturnValue(
      TEST_ACCOUNT_ID,
    );
    renderRegisterPage();

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(
      function persistExceptSession(key, value) {
        if (key === SESSION_STORAGE_KEY) {
          throw new DOMException(
            'Session write failed',
            'QuotaExceededError',
          );
        }

        return originalSetItem.call(this, key, value);
      },
    );

    await submitRegistration(user);

    expect(screen.getByRole('alert')).toHaveTextContent(
      STORAGE_ERROR_MESSAGE,
    );
    expect(
      JSON.parse(
        window.localStorage.getItem(USERS_STORAGE_KEY),
      ),
    ).toEqual([]);
    expect(
      window.localStorage.getItem(SESSION_STORAGE_KEY),
    ).toBeNull();
    expect(
      screen.getByRole('heading', {
        name: 'Create your account',
      }),
    ).toBeInTheDocument();
  });

  it('shows the storage error when UUID generation fails', async () => {
    const user = userEvent.setup();

    vi.spyOn(globalThis.crypto, 'randomUUID').mockImplementation(() => {
      throw new DOMException('UUID unavailable', 'NotSupportedError');
    });

    renderRegisterPage();
    await submitRegistration(user);

    expect(screen.getByRole('alert')).toHaveTextContent(
      STORAGE_ERROR_MESSAGE,
    );
    expect(
      JSON.parse(
        window.localStorage.getItem(USERS_STORAGE_KEY),
      ),
    ).toEqual([]);
    expect(
      window.localStorage.getItem(SESSION_STORAGE_KEY),
    ).toBeNull();
  });

  it('links guests to login and displays the demo credential notice', () => {
    renderRegisterPage();

    expect(
      screen.getByRole('link', {
        name: 'Login',
      }),
    ).toHaveAttribute('href', LOGIN_ROUTE);
    expect(
      screen.getByText(
        'Demo only: credentials are stored as plain text in this browser. Do not use real credentials.',
      ),
    ).toBeInTheDocument();
  });

  it('redirects an already-authenticated Admin to the Admin page', async () => {
    setStoredSession(
      createSession({
        userId: 'admin',
        username: 'admin',
        displayName: 'Demo Admin',
        role: ADMIN_ROLE,
      }),
    );

    renderRegisterPage();

    expect(
      await screen.findByRole('heading', {
        name: 'Admin page',
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {
        name: 'Create your account',
      }),
    ).not.toBeInTheDocument();
  });

  it('redirects an already-authenticated local user to the blogs page', async () => {
    setStoredSession(createSession());

    renderRegisterPage();

    expect(
      await screen.findByRole('heading', {
        name: 'Blogs page',
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {
        name: 'Create your account',
      }),
    ).not.toBeInTheDocument();
  });

  it('renders the registration form when the stored session is malformed', () => {
    setStoredSession({
      userId: 'user-1',
      username: 'demo_writer',
      displayName: 'Demo Writer',
      role: 'owner',
    });

    renderRegisterPage();

    expect(
      screen.getByRole('heading', {
        name: 'Create your account',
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