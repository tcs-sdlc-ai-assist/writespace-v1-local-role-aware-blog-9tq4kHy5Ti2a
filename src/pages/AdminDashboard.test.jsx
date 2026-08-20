import { render, screen, within } from '@testing-library/react';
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
  useParams,
} from 'react-router-dom';
import {
  ADMIN_ROLE,
  ADMIN_ROUTE,
  BLOGS_ROUTE,
  POSTS_STORAGE_KEY,
  SEED_STORAGE_KEY,
  SEED_VERSION,
  SESSION_STORAGE_KEY,
  STORAGE_ERROR_MESSAGE,
  UI_MESSAGES,
  USERS_ROUTE,
  USERS_STORAGE_KEY,
  USER_ROLE,
  WRITE_ROUTE,
} from '../constants';
import AdminDashboard from './AdminDashboard';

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

function createAdminSession() {
  return {
    userId: 'admin',
    username: 'admin',
    displayName: 'Demo Admin',
    role: ADMIN_ROLE,
  };
}

function setStoredPosts(posts) {
  window.localStorage.setItem(
    POSTS_STORAGE_KEY,
    JSON.stringify(posts),
  );
}

function setStoredUsers(users) {
  window.localStorage.setItem(
    USERS_STORAGE_KEY,
    JSON.stringify(users),
  );
}

function setStoredSession(session) {
  window.localStorage.setItem(
    SESSION_STORAGE_KEY,
    JSON.stringify(session),
  );
}

function EditDestination() {
  const { id } = useParams();

  return <h1>{`Edit page: ${id}`}</h1>;
}

function renderAdminDashboard() {
  return render(
    <MemoryRouter initialEntries={[ADMIN_ROUTE]}>
      <Routes>
        <Route path={ADMIN_ROUTE} element={<AdminDashboard />} />
        <Route path={BLOGS_ROUTE} element={<h1>Blogs page</h1>} />
        <Route path={WRITE_ROUTE} element={<h1>Write page</h1>} />
        <Route path={USERS_ROUTE} element={<h1>Users page</h1>} />
        <Route path="/blog/:id" element={<h1>Read page</h1>} />
        <Route path="/edit/:id" element={<EditDestination />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('AdminDashboard', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
    window.localStorage.setItem(SEED_STORAGE_KEY, SEED_VERSION);
    setStoredPosts([]);
    setStoredUsers([]);
    setStoredSession(createAdminSession());
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('renders all four derived statistics including only non-Admin posts in the user post count', () => {
    setStoredUsers([
      createUser(),
      createUser({
        id: 'user-2',
        displayName: 'Second Demo Writer',
        username: 'second_demo_writer',
      }),
      createUser({
        id: 'admin-2',
        displayName: 'Demo Moderator',
        username: 'demo_moderator',
        role: ADMIN_ROLE,
      }),
    ]);
    setStoredPosts([
      createPost({
        id: 'user-post-1',
        title: 'First User Story',
      }),
      createPost({
        id: 'user-post-2',
        title: 'Second User Story',
        authorId: 'user-2',
        authorName: 'Second Demo Writer',
      }),
      createPost({
        id: 'admin-post-1',
        title: 'Default Admin Story',
        authorId: 'admin',
        authorName: 'Demo Admin',
        authorRole: ADMIN_ROLE,
      }),
      createPost({
        id: 'admin-post-2',
        title: 'Moderator Story',
        authorId: 'admin-2',
        authorName: 'Demo Moderator',
        authorRole: ADMIN_ROLE,
      }),
    ]);

    renderAdminDashboard();

    const statistics = screen.getByRole('region', {
      name: 'Dashboard statistics',
    });

    expect(
      within(statistics).getByRole('article', {
        name: 'Total Posts: 4',
      }),
    ).toBeInTheDocument();
    expect(
      within(statistics).getByRole('article', {
        name: 'Total Users: 4',
      }),
    ).toBeInTheDocument();
    expect(
      within(statistics).getByRole('article', {
        name: 'Total Admins: 2',
      }),
    ).toBeInTheDocument();
    expect(
      within(statistics).getByRole('article', {
        name: "Users' Posts: 2",
      }),
    ).toBeInTheDocument();
  });

  it('renders only the five newest posts in descending creation order', () => {
    setStoredPosts([
      createPost({
        id: 'oldest-post',
        title: 'Oldest Story',
        createdAt: '2026-08-15T12:00:00.000Z',
      }),
      createPost({
        id: 'fourth-post',
        title: 'Fourth Newest Story',
        createdAt: '2026-08-17T12:00:00.000Z',
      }),
      createPost({
        id: 'newest-post',
        title: 'Newest Story',
        createdAt: '2026-08-20T12:00:00.000Z',
      }),
      createPost({
        id: 'fifth-post',
        title: 'Fifth Newest Story',
        createdAt: '2026-08-16T12:00:00.000Z',
      }),
      createPost({
        id: 'second-post',
        title: 'Second Newest Story',
        createdAt: '2026-08-19T12:00:00.000Z',
      }),
      createPost({
        id: 'third-post',
        title: 'Third Newest Story',
        createdAt: '2026-08-18T12:00:00.000Z',
      }),
    ]);

    renderAdminDashboard();

    const recentPosts = screen.getByRole('region', {
      name: 'Recent posts',
    });
    const postRows = within(recentPosts).getAllByRole('article');

    expect(postRows).toHaveLength(5);
    expect(
      within(postRows[0]).getByRole('heading', {
        name: 'Newest Story',
      }),
    ).toBeInTheDocument();
    expect(
      within(postRows[1]).getByRole('heading', {
        name: 'Second Newest Story',
      }),
    ).toBeInTheDocument();
    expect(
      within(postRows[2]).getByRole('heading', {
        name: 'Third Newest Story',
      }),
    ).toBeInTheDocument();
    expect(
      within(postRows[3]).getByRole('heading', {
        name: 'Fourth Newest Story',
      }),
    ).toBeInTheDocument();
    expect(
      within(postRows[4]).getByRole('heading', {
        name: 'Fifth Newest Story',
      }),
    ).toBeInTheDocument();
    expect(
      within(recentPosts).queryByRole('heading', {
        name: 'Oldest Story',
      }),
    ).not.toBeInTheDocument();
  });

  it('renders quick actions with the prescribed application routes', () => {
    setStoredPosts([createPost()]);

    renderAdminDashboard();

    const quickActions = screen.getByRole('region', {
      name: 'Quick actions',
    });

    expect(
      within(quickActions).getByRole('link', {
        name: 'Write a post',
      }),
    ).toHaveAttribute('href', WRITE_ROUTE);
    expect(
      within(quickActions).getByRole('link', {
        name: 'Manage users',
      }),
    ).toHaveAttribute('href', USERS_ROUTE);
    expect(
      within(quickActions).getByRole('link', {
        name: 'View all posts',
      }),
    ).toHaveAttribute('href', BLOGS_ROUTE);
  });

  it('provides an inline edit action for a recent post and navigates to its editor', async () => {
    const user = userEvent.setup();

    setStoredPosts([
      createPost({
        id: 'editable-post',
        title: 'Editable Story',
      }),
    ]);

    renderAdminDashboard();

    const editLink = screen.getByRole('link', {
      name: 'Edit Editable Story',
    });

    expect(editLink).toHaveAttribute('href', '/edit/editable-post');

    await user.click(editLink);

    expect(
      await screen.findByRole('heading', {
        name: 'Edit page: editable-post',
      }),
    ).toBeInTheDocument();
  });

  it('keeps a post when confirmed deletion is cancelled', async () => {
    const user = userEvent.setup();
    const post = createPost();
    const confirmSpy = vi
      .spyOn(window, 'confirm')
      .mockReturnValue(false);

    setStoredPosts([post]);
    renderAdminDashboard();

    await user.click(
      screen.getByRole('button', {
        name: 'Delete Local Notes',
      }),
    );

    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(confirmSpy).toHaveBeenCalledWith(
      UI_MESSAGES.deletePostConfirmation,
    );
    expect(
      screen.getByRole('heading', {
        name: 'Local Notes',
      }),
    ).toBeInTheDocument();
    expect(
      JSON.parse(
        window.localStorage.getItem(POSTS_STORAGE_KEY),
      ),
    ).toEqual([post]);
  });

  it('deletes only the selected post after confirmation and updates dashboard statistics', async () => {
    const user = userEvent.setup();
    const deletedPost = createPost();
    const retainedPost = createPost({
      id: 'post-2',
      title: 'Retained Notes',
      authorId: 'admin',
      authorName: 'Demo Admin',
      authorRole: ADMIN_ROLE,
      createdAt: '2026-08-19T12:00:00.000Z',
    });

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    setStoredPosts([deletedPost, retainedPost]);
    renderAdminDashboard();

    expect(
      screen.getByRole('article', {
        name: 'Total Posts: 2',
      }),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', {
        name: 'Delete Local Notes',
      }),
    );

    expect(
      screen.queryByRole('heading', {
        name: 'Local Notes',
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: 'Retained Notes',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('article', {
        name: 'Total Posts: 1',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('article', {
        name: "Users' Posts: 0",
      }),
    ).toBeInTheDocument();
    expect(
      JSON.parse(
        window.localStorage.getItem(POSTS_STORAGE_KEY),
      ),
    ).toEqual([retainedPost]);
  });

  it('shows an inline storage warning and keeps the post when deletion persistence fails', async () => {
    const user = userEvent.setup();
    const post = createPost();

    vi.spyOn(window, 'confirm').mockReturnValue(true);
    setStoredPosts([post]);
    renderAdminDashboard();

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Write failed', 'QuotaExceededError');
    });

    await user.click(
      screen.getByRole('button', {
        name: 'Delete Local Notes',
      }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      STORAGE_ERROR_MESSAGE,
    );
    expect(
      screen.getByRole('heading', {
        name: 'Local Notes',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('article', {
        name: 'Total Posts: 1',
      }),
    ).toBeInTheDocument();
    expect(
      JSON.parse(
        window.localStorage.getItem(POSTS_STORAGE_KEY),
      ),
    ).toEqual([post]);
  });

  it('redirects to the blogs page when deletion is attempted without an Admin session', async () => {
    const user = userEvent.setup();

    setStoredPosts([createPost()]);
    setStoredSession({
      userId: 'user-1',
      username: 'demo_writer',
      displayName: 'Demo Writer',
      role: USER_ROLE,
    });
    renderAdminDashboard();

    await user.click(
      screen.getByRole('button', {
        name: 'Delete Local Notes',
      }),
    );

    expect(
      await screen.findByRole('heading', {
        name: 'Blogs page',
      }),
    ).toBeInTheDocument();
    expect(
      JSON.parse(
        window.localStorage.getItem(POSTS_STORAGE_KEY),
      ),
    ).toEqual([createPost()]);
  });
});